// Generate og.jpg (1200×630 WhatsApp/Instagram link preview) and card.jpg (1080×1350 invitation card)
// for each wedding folder, by screenshotting the page in "card mode" with headless Chrome.
//
//   python3 -m http.server 8765            # in the repo root, in another terminal
//   node tools/make-cards.mjs riddhima-yash sakshi-dev …
//
// Needs Node 22+ (built-in WebSocket) and Google Chrome. Set CHROME=/path/to/chrome if it lives elsewhere.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const slugs = process.argv.slice(2);
if (!slugs.length) { console.error('usage: node tools/make-cards.mjs <slug> [slug…]'); process.exit(1); }

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars', '--user-data-dir=' + mkdtempSync(tmpdir() + '/cards'), 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
let url;
for (let i = 0; i < 60 && !url; i++) {
  try { url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page')?.webSocketDebuggerUrl; } catch {}
  if (!url) await sleep(200);
}
if (!url) { console.error('Could not reach Chrome'); chrome.kill(); process.exit(1); }
ws = new WebSocket(url);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });

for (const slug of slugs) {
  for (const [kind, w, h, file] of [['og', 1200, 630, 'og.jpg'], ['story', 1080, 1350, 'card.jpg']]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/${slug}/?card=${kind}` });
    await sleep(2500); // fonts + art
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => 1)', awaitPromise: true });
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
    writeFileSync(`${slug}/${file}`, Buffer.from(r.result.data, 'base64'));
    console.log(`${slug}/${file}`);
  }
}
chrome.kill();
process.exit(0);
