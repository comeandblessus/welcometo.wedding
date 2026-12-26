/* Welcome To Wedding: privacy-friendly metrics (no cookies, nothing stored on the device).
 *   pv   one page view (host, path, referrer host, viewport width, time zone, language)
 *   end  when the page is hidden: Core Web Vitals (LCP, FCP, INP, CLS, TTFB), time visible, how far they scrolled
 *   ev   key actions: RSVP, music, rituals, calendar, directions, keepsake, calls, WhatsApp, builder publish/download
 *   err  JavaScript errors and failed images/scripts (max 5 per page)
 * Off on local hosts, inside the builder preview, and when the browser asks not to be tracked (GPC / Do Not Track).
 * Call window.wtwTrack('name') to count a custom action.
 */
(function () {
  'use strict';
  if (window.wtwTrack) return;
  window.wtwTrack = function () {};
  var API = 'https://2kpjr35oq6w4e7mfw2gxctajna0tsedx.lambda-url.us-east-2.on.aws/m';
  var host = location.hostname.replace(/^www\./, '');
  var local = !host || /^(localhost|127\.|0\.0\.0\.0|\[|192\.168\.|10\.)/.test(host) || /\.(local|localhost|test)$/.test(host);
  if ((local && !window.WTW_METRICS_TEST) || location.protocol === 'file:' || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /wtw-e2e/.test(navigator.userAgent)) return;   // our own automated tests are not visitors
  if (local) host = 'test.local';
  var path = location.pathname.replace(/index\.html$/, '') || '/';

  function send(o) {
    o.h = host; o.p = path;
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(API, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }); } catch (e) {}
  }

  // page view
  var ref = '';
  try { var r = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ''); if (r && r !== host) ref = r; } catch (e) {}
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  send({ t: 'pv', r: ref, w: innerWidth, tz: tz, l: navigator.language || '' });

  // actions
  var seen = {};
  window.wtwTrack = function (name, once) { if (once && seen[name]) return; seen[name] = 1; send({ t: 'ev', n: String(name).slice(0, 30) }); };
  var ACT = [
    ['.tlv-act', 'ritual'], ['.music-fab', 'music'], ['details.cal > summary', 'calendar'], ['.chip.pri', 'directions'],
    ['.keep-btn', 'keepsake'], ['a[href^="tel:"]', 'call'], ['a[href*="wa.me"]', 'whatsapp'], ['#lang-btn', 'language'],
    ['#publish', 'publish'], ['#dl-zip', 'download_zip'], ['a[href^="/create"]', 'cta_create'], ['[data-plan]', 'pricing']
  ];
  document.addEventListener('click', function (e) {
    var t = e.target;
    for (var i = 0; i < ACT.length; i++) { if (t.closest && t.closest(ACT[i][0])) { wtwTrack(ACT[i][1]); return; } }
  }, true);

  // errors
  var nerr = 0;
  addEventListener('error', function (e) {
    if (nerr++ >= 5) return;
    var el = e.target;
    if (el && el !== window && (el.src || el.href)) send({ t: 'err', m: 'failed to load <' + el.tagName.toLowerCase() + '>', src: String(el.src || el.href).slice(0, 200) });
    else send({ t: 'err', m: String(e.message || 'error').slice(0, 300), src: String(e.filename || '').slice(0, 200), ln: (e.lineno || '') + ':' + (e.colno || '') });
  }, true);
  addEventListener('unhandledrejection', function (e) {
    if (nerr++ >= 5) return;
    var r = e.reason; send({ t: 'err', m: 'promise: ' + String((r && (r.message || r)) || 'rejected').slice(0, 280) });
  });

  // web vitals + engagement, reported once when the page is hidden
  var v = {}, visible = 0, since = document.visibilityState === 'visible' ? performance.now() : 0, scroll = 0, done = false;
  function obs(type, cb, opts) { try { var o = new PerformanceObserver(function (l) { l.getEntries().forEach(cb); }); o.observe(Object.assign({ type: type, buffered: true }, opts || {})); } catch (e) {} }
  obs('largest-contentful-paint', function (en) { v.lcp = Math.round(en.startTime); });
  obs('paint', function (en) { if (en.name === 'first-contentful-paint') v.fcp = Math.round(en.startTime); });
  obs('layout-shift', function (en) { if (!en.hadRecentInput) v.cls = Math.round(((v.cls || 0) + en.value) * 1000) / 1000; });
  obs('event', function (en) { if (en.interactionId) v.inp = Math.max(v.inp || 0, Math.round(en.duration)); }, { durationThreshold: 40 });
  obs('first-input', function (en) { v.inp = Math.max(v.inp || 0, Math.round(en.processingStart - en.startTime)); });
  try { var nav = performance.getEntriesByType('navigation')[0]; if (nav) v.ttfb = Math.round(nav.responseStart); } catch (e) {}
  addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) scroll = Math.max(scroll, Math.round(scrollY / h * 100));
  }, { passive: true });
  function report() {
    if (since) { visible += performance.now() - since; since = 0; }
    if (done) return; done = true;
    var o = { t: 'end', vis: Math.round(visible), sc: document.documentElement.scrollHeight - innerHeight > 50 ? scroll : 100 };
    for (var k in v) o[k] = v[k];
    send(o);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') report(); else since = performance.now();
  });
  addEventListener('pagehide', report);
})();
