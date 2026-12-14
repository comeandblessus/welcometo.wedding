// Welcome To Wedding hosting API (AWS Lambda, Node 22, function URL).
//
//   GET  /check?slug=riya-arjun            is this free address available?
//   POST /publish {slug, token?}           claim the address (first time) or prove ownership; returns S3 upload forms
//   POST /done    {slug, token}            after uploading: refresh the CDN, mark the site live
//   POST /unpublish {slug, token}          take the site down (files removed, address kept for the owner)
//   POST /rsvp?site=slug   (text/plain)    a guest's reply, sent by the wedding page (same body as the Google Sheet script)
//   GET  /rsvp?site=slug&wishes=1          approved blessings for the site's wall
//   POST /replies {slug, token}            the couple's list of replies
//   POST /approve {slug, token, id, show}  show / hide a blessing on the wall
//   POST /m  (text/plain)                  privacy-friendly metrics beacon from every page (see assets/metrics.js)
//   POST /stats {key, h?, days?}           owner dashboard data (admin key); without h: list of sites
//
// The owner token is created on first publish and returned once; only its SHA-256 is stored.
import crypto from 'node:crypto';
import { DynamoDBClient, GetItemCommand, PutItemCommand, UpdateItemCommand, QueryCommand } from '@aws-sdk/client-dynamodb';
import { S3Client, HeadObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';

const { TABLE, BUCKET, DIST_ID, ZONE = 'welcometo.wedding', ADMIN_KEY = '', SALT = '' } = process.env;
const REGION = process.env.AWS_REGION;
const ddb = new DynamoDBClient({});
const s3 = new S3Client({});
const cf = new CloudFrontClient({});

const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/; // 3–40 chars, a valid DNS label
const RESERVED = new Set(['www', 'api', 'app', 'admin', 'mail', 'email', 'smtp', 'ftp', 'create', 'help', 'support', 'blog', 'static', 'assets', 'cdn',
  'dev', 'staging', 'test', 'demo', 'status', 'login', 'account', 'billing', 'hello', 'team', 'about', 'docs', 'ns1', 'ns2', 'root', 'host', 'hosting']);
const FILES = {
  'index.html': { type: 'text/html; charset=utf-8', max: 15e6, cache: 'public, max-age=60' },
  'og.jpg': { type: 'image/jpeg', max: 2e6, cache: 'public, max-age=300' }
};

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const out = (code, body) => ({ statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) });
const S = (v) => ({ S: String(v) });
const pk = (slug) => S('SITE#' + slug);
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);

function okSlug(slug) {
  if (!SLUG.test(slug || '')) return 'Use 3–40 letters, numbers or hyphens.';
  if (RESERVED.has(slug) || slug.startsWith('xn--')) return 'That address is reserved. Try another.';
  return '';
}

async function site(slug) {
  const r = await ddb.send(new GetItemCommand({ TableName: TABLE, Key: { pk: pk(slug), sk: S('META') } }));
  return r.Item || null;
}

function owns(item, token) {
  if (!item || !token) return false;
  const a = Buffer.from(item.tokenHash.S, 'hex'), b = Buffer.from(sha(token), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Browser upload form straight to S3 (SigV4 POST policy), so big pages never pass through Lambda.
function uploadForm(key, f) {
  const amz = new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''), day = amz.slice(0, 8);
  const fields = {
    key, 'Content-Type': f.type, 'Cache-Control': f.cache,
    'x-amz-algorithm': 'AWS4-HMAC-SHA256',
    'x-amz-credential': `${process.env.AWS_ACCESS_KEY_ID}/${day}/${REGION}/s3/aws4_request`,
    'x-amz-date': amz
  };
  if (process.env.AWS_SESSION_TOKEN) fields['x-amz-security-token'] = process.env.AWS_SESSION_TOKEN;
  const policy = {
    expiration: new Date(Date.now() + 15 * 60e3).toISOString(),
    conditions: [{ bucket: BUCKET }, ...Object.entries(fields).map(([k, v]) => ({ [k]: v })), ['content-length-range', 1, f.max]]
  };
  const p64 = Buffer.from(JSON.stringify(policy)).toString('base64');
  const h = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
  const kSig = h(h(h(h('AWS4' + process.env.AWS_SECRET_ACCESS_KEY, day), REGION), 's3'), 'aws4_request');
  return { url: `https://${BUCKET}.s3.${REGION}.amazonaws.com/`, fields: { ...fields, Policy: p64, 'x-amz-signature': crypto.createHmac('sha256', kSig).update(p64).digest('hex') } };
}

const live = (slug) => `https://${slug}.${ZONE}/`;
const forms = (slug) => Object.fromEntries(Object.entries(FILES).map(([n, f]) => [n, uploadForm(`sites/${slug}/${n}`, f)]));
const refresh = (slug) => cf.send(new CreateInvalidationCommand({
  DistributionId: DIST_ID,
  InvalidationBatch: { CallerReference: `${slug}-${Date.now()}`, Paths: { Quantity: 1, Items: [`/sites/${slug}/*`] } }
}));

async function publish(b) {
  const slug = String(b.slug || '').toLowerCase(), bad = okSlug(slug);
  if (bad) return out(400, { error: bad });
  const now = new Date().toISOString();
  const item = await site(slug);
  if (item) {
    if (!owns(item, b.token)) return out(409, { error: 'That address is taken. Try another.' });
    return out(200, { slug, url: live(slug), uploads: forms(slug) });
  }
  const token = crypto.randomBytes(24).toString('base64url');
  try {
    await ddb.send(new PutItemCommand({
      TableName: TABLE, ConditionExpression: 'attribute_not_exists(pk)',
      Item: { pk: pk(slug), sk: S('META'), tokenHash: S(sha(token)), created: S(now), status: S('draft') }
    }));
  } catch (e) {
    if (e.name === 'ConditionalCheckFailedException') return out(409, { error: 'That address was just taken. Try another.' });
    throw e;
  }
  return out(200, { slug, token, url: live(slug), uploads: forms(slug) });
}

async function done(b) {
  const slug = String(b.slug || ''), item = await site(slug);
  if (!owns(item, b.token)) return out(403, { error: 'Not your site.' });
  try { await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: `sites/${slug}/index.html` })); }
  catch { return out(400, { error: 'The page did not upload. Please try again.' }); }
  await ddb.send(new UpdateItemCommand({
    TableName: TABLE, Key: { pk: pk(slug), sk: S('META') },
    UpdateExpression: 'SET #s = :s, updated = :u', ExpressionAttributeNames: { '#s': 'status' },
    ExpressionAttributeValues: { ':s': S('live'), ':u': S(new Date().toISOString()) }
  }));
  await refresh(slug);
  return out(200, { slug, url: live(slug) });
}

async function unpublish(b) {
  const slug = String(b.slug || ''), item = await site(slug);
  if (!owns(item, b.token)) return out(403, { error: 'Not your site.' });
  await s3.send(new DeleteObjectsCommand({ Bucket: BUCKET, Delete: { Objects: Object.keys(FILES).map((n) => ({ Key: `sites/${slug}/${n}` })) } }));
  await ddb.send(new UpdateItemCommand({
    TableName: TABLE, Key: { pk: pk(slug), sk: S('META') }, UpdateExpression: 'SET #s = :s', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':s': S('offline') }
  }));
  await refresh(slug);
  return out(200, { slug, status: 'offline' });
}

async function rsvp(slug, body) {
  if (okSlug(slug)) return out(400, { error: 'bad site' });
  const item = await site(slug);
  if (!item || item.status?.S !== 'live') return out(404, { error: 'no such site' });
  let p; try { p = JSON.parse(body); } catch { return out(400, { error: 'bad body' }); }
  const at = new Date().toISOString(), id = at + '#' + crypto.randomBytes(4).toString('hex');
  await ddb.send(new PutItemCommand({
    TableName: TABLE,
    Item: {
      pk: pk(slug), sk: S('RSVP#' + id), at: S(at),
      name: S(clip(p.name, 80) || '—'), phone: S(clip(p.phone, 30)), party: { N: String(Math.min(50, Math.max(0, parseInt(p.party, 10) || 0))) },
      declined: { BOOL: !!p.declined }, events: S(clip((Array.isArray(p.events) ? p.events : []).join(', '), 400)),
      message: S(clip(p.message, 1000)), invitedAs: S(clip(p.invitedAs, 80)), lang: S(clip(p.lang, 8)), show: { BOOL: false }
    }
  }));
  return out(200, { ok: true });
}

async function rsvpRows(slug) {
  const rows = []; let k;
  do {
    const r = await ddb.send(new QueryCommand({
      TableName: TABLE, KeyConditionExpression: 'pk = :p AND begins_with(sk, :r)',
      ExpressionAttributeValues: { ':p': pk(slug), ':r': S('RSVP#') }, ScanIndexForward: false, ExclusiveStartKey: k
    }));
    rows.push(...r.Items); k = r.LastEvaluatedKey;
  } while (k && rows.length < 5000);
  return rows.map((i) => ({
    id: i.sk.S.slice(5), at: i.at.S, name: i.name.S, phone: i.phone?.S || '', party: +(i.party?.N || 0), declined: !!i.declined?.BOOL,
    events: i.events?.S || '', message: i.message?.S || '', invitedAs: i.invitedAs?.S || '', lang: i.lang?.S || '', show: !!i.show?.BOOL
  }));
}

async function wishes(slug) {
  if (okSlug(slug)) return out(200, { wishes: [] });
  const w = (await rsvpRows(slug)).filter((r) => r.show && r.message).slice(0, 40).map((r) => ({ name: r.name.slice(0, 60), text: r.message.slice(0, 280) }));
  return { ...out(200, { wishes: w }), headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } };
}

async function replies(b) {
  const slug = String(b.slug || ''), item = await site(slug);
  if (!owns(item, b.token)) return out(403, { error: 'Not your site.' });
  const days = await statRows(`${slug}.${ZONE}`, 120);
  const sum = (k) => days.reduce((n, d) => n + (d[k] || 0), 0);
  return out(200, { slug, status: item.status?.S, replies: await rsvpRows(slug), visits: { views: sum('views'), visitors: sum('visitors') } });
}

async function approve(b) {
  const slug = String(b.slug || ''), item = await site(slug);
  if (!owns(item, b.token)) return out(403, { error: 'Not your site.' });
  try {
    await ddb.send(new UpdateItemCommand({
      TableName: TABLE, Key: { pk: pk(slug), sk: S('RSVP#' + String(b.id || '')) }, ConditionExpression: 'attribute_exists(pk)',
      UpdateExpression: 'SET #v = :v', ExpressionAttributeNames: { '#v': 'show' }, ExpressionAttributeValues: { ':v': { BOOL: !!b.show } }
    }));
  } catch (e) { if (e.name === 'ConditionalCheckFailedException') return out(404, { error: 'No such reply.' }); throw e; }
  return out(200, { ok: true });
}

/* ---------------- metrics ---------------- */
// Counters per host per day (IST). Visitors are counted with a daily-rotating hash of IP + browser: no cookies, nothing stored on the device.
const istDay = (t = Date.now()) => new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10);
const key = (v, n = 60) => String(v || '').toLowerCase().replace(/[^a-z0-9._/:+-]/g, '').slice(0, n) || '-';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|node-fetch/i;
const VITALS = { lcp: [2500, 4000], fcp: [1800, 3000], inp: [200, 500], ttfb: [800, 1800], cls: [0.1, 0.25] };

async function bump(h, day, counts, sets) {
  const names = {}, vals = {}, adds = [];
  Object.entries(counts).forEach(([k, v], i) => { if (!v) return; names['#a' + i] = k; vals[':a' + i] = { N: String(v) }; adds.push(`#a${i} :a${i}`); });
  if (!adds.length) return;
  let expr = 'ADD ' + adds.join(', ');
  if (sets) { names['#last'] = 'last'; vals[':last'] = S(new Date().toISOString()); expr += ' SET #last = :last'; }
  await ddb.send(new UpdateItemCommand({ TableName: TABLE, Key: { pk: S('M#' + h), sk: S('D#' + day) }, UpdateExpression: expr, ExpressionAttributeNames: names, ExpressionAttributeValues: vals }));
}

async function metric(event, raw) {
  const ua = event.requestContext?.http?.userAgent || '', ip = event.requestContext?.http?.sourceIp || '';
  if (BOT.test(ua)) return { statusCode: 204 };
  let m; try { m = JSON.parse(raw); } catch { return { statusCode: 400 }; }
  const h = String(m.h || '').toLowerCase().replace(/^www\./, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) || h.length > 80) return { statusCode: 400 };
  const day = istDay(), path = key(m.p, 60), c = {};
  if (m.t === 'pv') {
    const vid = sha(SALT + day + ip + ua).slice(0, 20);
    let fresh = true;
    try {
      await ddb.send(new PutItemCommand({ TableName: TABLE, ConditionExpression: 'attribute_not_exists(pk)',
        Item: { pk: S(`U#${h}#${day}`), sk: S(vid), ttl: { N: String(Math.floor(Date.now() / 1e3) + 3 * 86400) } } }));
    } catch (e) { if (e.name !== 'ConditionalCheckFailedException') throw e; fresh = false; }
    const w = +m.w || 0;
    Object.assign(c, { views: 1, visitors: fresh ? 1 : 0, ['p:' + path]: 1, ['d:' + (w && w < 700 ? 'mobile' : w && w < 1100 ? 'tablet' : 'desktop')]: 1 });
    if (fresh) { c['z:' + key(m.tz, 40)] = 1; c['r:' + (m.r ? key(m.r, 50) : 'direct')] = 1; if (m.l) c['l:' + key(String(m.l).slice(0, 2), 4)] = 1; }
    await bump(h, day, c, true);
    await ddb.send(new UpdateItemCommand({ TableName: TABLE, Key: { pk: S('MSITES'), sk: S(h) }, UpdateExpression: 'ADD #v :o SET #l = :d', ExpressionAttributeNames: { '#v': 'views', '#l': 'last' }, ExpressionAttributeValues: { ':o': { N: '1' }, ':d': S(day) } }));
  } else if (m.t === 'end') {
    for (const [v, [good, poor]] of Object.entries(VITALS)) {
      const x = Number(m[v]); if (!(x >= 0) || x > (v === 'cls' ? 10 : 120000)) continue;
      c[`v:${v}:${x <= good ? 'good' : x <= poor ? 'ni' : 'poor'}`] = 1;
      c[`v:${v}:sum`] = v === 'cls' ? Math.round(x * 1000) : Math.round(x); c[`v:${v}:n`] = 1;
    }
    const vis = Number(m.vis); if (vis > 0 && vis < 4 * 3600e3) { c['t:sum'] = Math.round(vis / 1000); c['t:n'] = 1; }
    const sc = Number(m.sc); if (sc >= 0) c['s:' + (sc >= 90 ? 100 : sc >= 75 ? 75 : sc >= 50 ? 50 : sc >= 25 ? 25 : 0)] = 1;
    await bump(h, day, c);
  } else if (m.t === 'ev') {
    await bump(h, day, { ['e:' + key(m.n, 30)]: 1 });
  } else if (m.t === 'err') {
    await bump(h, day, { errors: 1 });
    await ddb.send(new PutItemCommand({ TableName: TABLE, Item: {
      pk: S('E#' + h), sk: S(new Date().toISOString() + '#' + crypto.randomBytes(3).toString('hex')), p: S(path),
      m: S(clip(m.m, 300)), src: S(clip(m.src, 200)), ln: S(clip(m.ln, 20)), ua: S(clip(ua, 160)), ttl: { N: String(Math.floor(Date.now() / 1e3) + 30 * 86400) } } }));
  } else return { statusCode: 400 };
  return { statusCode: 204 };
}

async function statRows(h, days) {
  const from = 'D#' + istDay(Date.now() - (days - 1) * 86400e3);
  const r = await ddb.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: 'pk = :p AND sk >= :f', ExpressionAttributeValues: { ':p': S('M#' + h), ':f': S(from) } }));
  return r.Items.map((i) => Object.fromEntries(Object.entries(i).filter(([k]) => k !== 'pk').map(([k, v]) => [k === 'sk' ? 'day' : k, k === 'sk' ? v.S.slice(2) : v.N != null ? +v.N : v.S])));
}

async function stats(b) {
  const a = Buffer.from(sha(ADMIN_KEY), 'hex'), g = Buffer.from(sha(b.key || ''), 'hex');
  if (!ADMIN_KEY || !crypto.timingSafeEqual(a, g)) return out(403, { error: 'Wrong key.' });
  if (!b.h) {
    const r = await ddb.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': S('MSITES') } }));
    return out(200, { sites: r.Items.map((i) => ({ h: i.sk.S, views: +i.views.N, last: i.last?.S })).sort((x, y) => y.views - x.views) });
  }
  const h = String(b.h).toLowerCase(), days = Math.min(365, Math.max(1, +b.days || 30));
  const errs = await ddb.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': S('E#' + h) }, ScanIndexForward: false, Limit: 50 }));
  return out(200, { h, days: await statRows(h, days),
    errors: errs.Items.map((i) => ({ at: i.sk.S.slice(0, 19), p: i.p?.S, m: i.m?.S, src: i.src?.S, ln: i.ln?.S, ua: i.ua?.S })) });
}

export async function handler(event) {
  const method = event.requestContext?.http?.method || 'GET', path = (event.rawPath || '/').replace(/\/+$/, '') || '/';
  const q = event.queryStringParameters || {};
  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (raw.length > 20000) return out(413, { error: 'too large' });
  let b = {};
  if (method === 'POST' && path === '/m') { try { return await metric(event, raw); } catch (e) { console.error(e); return { statusCode: 204 }; } }
  if (method === 'POST' && path !== '/rsvp') { try { b = JSON.parse(raw || '{}'); } catch { return out(400, { error: 'bad json' }); } }
  try {
    if (method === 'GET' && path === '/check') {
      const slug = String(q.slug || '').toLowerCase(), bad = okSlug(slug);
      if (bad) return out(200, { slug, free: false, reason: bad });
      return out(200, { slug, free: !(await site(slug)) });
    }
    if (method === 'POST' && path === '/publish') return await publish(b);
    if (method === 'POST' && path === '/done') return await done(b);
    if (method === 'POST' && path === '/unpublish') return await unpublish(b);
    if (method === 'POST' && path === '/replies') return await replies(b);
    if (method === 'POST' && path === '/approve') return await approve(b);
    if (method === 'POST' && path === '/stats') return await stats(b);
    if (path === '/rsvp') {
      const slug = String(q.site || '').toLowerCase();
      if (method === 'GET') return await wishes(slug);
      if (method === 'POST') return await rsvp(slug, raw);
    }
    if (path === '/') return out(200, { service: 'welcometo.wedding hosting', ok: true });
    return out(404, { error: 'not found' });
  } catch (e) {
    console.error(e);
    return out(500, { error: 'Something went wrong. Please try again.' });
  }
}
