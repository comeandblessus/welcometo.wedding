// Welcome To Wedding: invitation video server (AWS Lambda, Node 20, x86_64).
//
// wtw-api starts a job (POST /video): it saves the job to S3 (videos/jobs/<id>.json) and invokes this function
// asynchronously with { id }. We open our own renderer page (assets/render.html, which loads assets/video.js) in
// headless Chrome, draw every frame there exactly as the builder would, pipe the frames to ffmpeg (H.264) with the
// site's song (AAC), and upload the MP4 to S3 (videos/<id>.mp4). The job's row in DynamoDB says when it is ready.
// Videos and jobs are deleted after 30 days (an S3 lifecycle rule and the row's ttl).
//
// Local test: node backend/video/local-test.mjs (uses your Chrome and a local ffmpeg).
import { spawn } from 'node:child_process';
import { writeFile, readFile, unlink } from 'node:fs/promises';

const RENDER_URL = process.env.RENDER_URL || 'https://welcometo.wedding/assets/render.html';
const { TABLE, BUCKET } = process.env;
const BATCH = 15;
const PAR = Math.max(1, +(process.env.RENDER_PAR || 2));   // Chrome processes drawing frames at once (one per core)

// only our own music: the tracks on welcometo.wedding and couples' songs on <slug>.welcometo.wedding
function musicOk(u) {
  try { const x = new URL(u); return x.protocol === 'https:' && (x.hostname === 'welcometo.wedding' || x.hostname.endsWith('.welcometo.wedding')); } catch { return false; }
}

async function browser() {
  if (process.env.CHROME) {   // local test
    const puppeteer = (await import('puppeteer-core')).default;
    return puppeteer.launch({ executablePath: process.env.CHROME, headless: true, args: ['--no-sandbox'] });
  }
  const chromium = (await import('@sparticuz/chromium')).default;
  const puppeteer = (await import('puppeteer-core')).default;
  chromium.setGraphicsMode = false;   // 2D canvas only: no WebGL needed
  exe = exe || chromium.executablePath();   // unpacked once: two launches unpacking at the same time fail (ETXTBSY)
  return puppeteer.launch({ executablePath: await exe, headless: chromium.headless, args: chromium.args.concat(['--disable-accelerated-2d-canvas', '--disable-gpu-rasterization']), defaultViewport: { width: 720, height: 1280 } });
}
let exe = null;

async function ffmpegBin() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  return (await import('ffmpeg-static')).default;
}

// render one video to outFile. job: { cfg, preview, link, music }
// job.twin: draw the frames clean and also write a watermarked copy to outFile + '.preview.mp4' (one drawing, two encodes)
export async function render(job, outFile, log = () => {}) {
  const t0 = Date.now();
  let musicFile = '';
  if (job.music && musicOk(job.music)) {
    try {
      const r = await fetch(job.music, { signal: AbortSignal.timeout(15000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok && buf.length > 1000 && buf.length < 15e6) { musicFile = outFile + '.music'; await writeFile(musicFile, buf); }
    } catch (e) { log('music skipped: ' + e.message); }
  }
  // each Chrome draws one stretch of the video; frames go to ffmpeg in order as they arrive
  const browsers = await Promise.all(Array.from({ length: PAR }, () => browser()));
  try {
    const pages = await Promise.all(browsers.map(async (b) => {
      const page = await b.newPage();
      page.on('pageerror', (e) => log('page error: ' + e.message));
      await page.goto(RENDER_URL, { waitUntil: 'load', timeout: 30000 });
      return page;
    }));
    const infos = await Promise.all(pages.map((page) => page.evaluate((cfg, o) => wtwVideo.frames(cfg, o).then((s) => { window.__s = s; return { count: s.count, seconds: s.seconds, fps: s.fps }; }),
      job.cfg, { link: job.link || '', preview: !!job.preview && !job.twin })));
    const info = infos[0];
    log(`frames ${info.count}, ${info.seconds.toFixed(1)}s, ${PAR} renderers ready in ${Date.now() - t0} ms`);
    const D = info.seconds;
    let markFile = '';
    if (job.twin) { markFile = outFile + '.mark.png'; await writeFile(markFile, Buffer.from(await pages[0].evaluate(() => window.__s.watermark()), 'base64')); }
    const args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', 'pipe:0'];
    if (musicFile) args.push('-stream_loop', '-1', '-i', musicFile);
    if (markFile) args.push('-i', markFile);
    args.push('-t', D.toFixed(2));
    const enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-maxrate', '4M', '-bufsize', '8M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(info.fps), '-movflags', '+faststart'];
    const aenc = ['-c:a', 'aac', '-b:a', '128k', '-ac', '2'];
    const afx = `aresample=48000,afade=t=in:st=0:d=1.2,afade=t=out:st=${Math.max(0, D - 2.4).toFixed(2)}:d=2.4,volume=0.9`;
    if (markFile) {
      const mi = musicFile ? 2 : 1;
      let fc = `[0:v]split=2[vc][vm];[vm][${mi}:v]overlay=0:0:eof_action=repeat[vp]`;
      if (musicFile) fc += `;[1:a]${afx},asplit=2[ac][ap]`;
      args.push('-filter_complex', fc);
      args.push('-map', '[vc]', ...(musicFile ? ['-map', '[ac]', ...aenc] : []), ...enc, '-t', D.toFixed(2), outFile);
      args.push('-map', '[vp]', ...(musicFile ? ['-map', '[ap]', ...aenc] : []), ...enc, '-t', D.toFixed(2), outFile + '.preview.mp4');
    } else {
      if (musicFile) args.push('-filter_complex', `[1:a]${afx}[a]`, '-map', '0:v', '-map', '[a]', ...aenc);
      args.push(...enc, outFile);
    }
    const ff = spawn(await ffmpegBin(), args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = ''; ff.stderr.on('data', (d) => { ffErr += d; });
    const done = new Promise((ok, no) => { ff.on('close', (c) => (c === 0 ? ok() : no(new Error('ffmpeg ' + c + ': ' + ffErr.slice(-400))))); ff.on('error', no); });
    const write = (buf) => new Promise((ok) => { if (ff.stdin.write(buf)) ok(); else ff.stdin.once('drain', ok); });
    const n = info.count, frames = new Array(n), waiters = new Map();
    const arrived = (i) => { const w = waiters.get(i); if (w) { waiters.delete(i); w(); } };
    const per = Math.ceil(n / PAR);
    const spent = pages.map(() => ({ draw: 0, wall: 0 }));
    const work = pages.map(async (page, k) => {
      const w0 = Date.now();
      for (let i = k * per; i < Math.min(n, (k + 1) * per); i += BATCH) {
        const got = await page.evaluate((a, z) => { const t = performance.now(); const f = window.__s.batch(a, z, 0.9); return { f, ms: performance.now() - t }; }, i, Math.min(i + BATCH, (k + 1) * per));
        spent[k].draw += got.ms;
        got.f.forEach((f, j) => { frames[i + j] = Buffer.from(f, 'base64'); arrived(i + j); });
      }
      spent[k].wall = Date.now() - w0;
    });
    const failed = Promise.all(work).then(() => null, (e) => e);
    for (let i = 0; i < n; i++) {
      if (!frames[i]) {
        const e = await Promise.race([new Promise((ok) => waiters.set(i, ok)).then(() => null), failed.then((x) => x || new Promise(() => {}))]);
        if (e) throw e;
      }
      await write(frames[i]); frames[i] = null;
    }
    const drawnAt = Date.now() - t0;
    ff.stdin.end();
    await done;
    log(`drawing: ${spent.map((x) => Math.round(x.draw) + ' ms in page / ' + x.wall + ' ms wall').join(', ')}; all frames sent at ${drawnAt} ms; encoded in ${Date.now() - t0} ms`);
    return { seconds: Math.round(D), music: job.music ? !!musicFile : null };
  } finally {
    await Promise.all(browsers.map((b) => b.close().catch(() => {})));
    if (musicFile) await unlink(musicFile).catch(() => {});
    await unlink(outFile + '.mark.png').catch(() => {});
  }
}

export const handler = async (event) => {
  const id = String(event.id || '');
  if (!/^[a-f0-9]{32}$/.test(id)) return { error: 'bad id' };
  const { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
  const { DynamoDBClient, UpdateItemCommand } = await import('@aws-sdk/client-dynamodb');
  const s3 = new S3Client({}), ddb = new DynamoDBClient({});
  const mark = (status, extra = {}) => {
    const names = { '#s': 'status' }, vals = { ':s': { S: status } }; let expr = 'SET #s = :s';
    for (const [k, v] of Object.entries(extra)) { names['#' + k] = k; vals[':' + k] = typeof v === 'number' ? { N: String(v) } : typeof v === 'boolean' ? { BOOL: v } : { S: String(v) }; expr += `, #${k} = :${k}`; }
    return ddb.send(new UpdateItemCommand({ TableName: TABLE, Key: { pk: { S: 'VIDJOB#' + id }, sk: { S: 'META' } }, UpdateExpression: expr, ExpressionAttributeNames: names, ExpressionAttributeValues: vals }));
  };
  const out = `/tmp/${id}.mp4`;
  try {
    await mark('rendering');
    const jobObj = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: `videos/jobs/${id}.json` }));
    const job = JSON.parse(await jobObj.Body.transformToString());
    const r = await render(job, out, (m) => console.log(id, m));
    await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: `videos/${id}.mp4`, Body: await readFile(out), ContentType: 'video/mp4' }));   // the clean video (locked until the site is paid for)
    if (job.twin) await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: `videos/${id}-preview.mp4`, Body: await readFile(out + '.preview.mp4'), ContentType: 'video/mp4' }));
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: `videos/jobs/${id}.json` })).catch(() => {});   // the names and dates are not kept once the video exists
    await mark('done', { seconds: r.seconds, music: r.music === null ? 'none' : r.music ? 'yes' : 'failed' });
    return { ok: true };
  } catch (e) {
    console.error(id, e);
    await mark('failed').catch(() => {});
    return { error: 'failed' };
  } finally {
    await unlink(out).catch(() => {});
    await unlink(out + '.preview.mp4').catch(() => {});
  }
};
