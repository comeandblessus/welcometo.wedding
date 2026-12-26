/* Welcome To Wedding: turns on /sw.js (keeps theme files on the device) for our own pages, and on the home page
 * quietly saves the Kedarnath theme (the builder's default) once the page is idle, so "Create your site" and the demo
 * open instantly. Skipped on Data Saver / 2G, inside frames, and on local hosts (unless a test asks for it).
 */
(function () {
  'use strict';
  var V = '20261226d';   // same as the ?v= on the theme files (bumped with them)
  if (!('serviceWorker' in navigator) || !window.caches) return;
  var h = location.hostname;
  if (!(h === 'welcometo.wedding' || h === 'www.welcometo.wedding' || (window.WTW_SW_TEST && /^(localhost|127\.0\.0\.1)$/.test(h)))) return;
  try { if (window.top !== window) return; } catch (e) { return; }
  var reg = navigator.serviceWorker.register('/sw.js').catch(function () {});
  var me = document.currentScript;
  if (!me || me.getAttribute('data-warm') !== 'kedarnath') return;

  function warm() {
    var c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;
    var tall = innerHeight > innerWidth && innerWidth < 900, A = location.origin + '/assets/';
    var list = ['wedding.css?v=' + V, 'wedding.js?v=' + V, 'temple-fx.js?v=' + V, 'live-scene.js?v=' + V, 'temples.js', 'motion.js', 'raag.js',
      'openings/temple-door.webp', 'temples/bell.webp', 'brand/logo.svg',
      'openings/kedarnath-scene-tall.webp', 'openings/kedarnath-gate-tall.webp', 'temples/kedarnath-night-sm.webp'];
    // the builder's preview is a phone-shaped frame (tall art); a computer also shows the full-size art
    if (!tall) list.push('openings/kedarnath-scene-wide.webp', 'openings/kedarnath-gate-wide.webp', 'temples/kedarnath-night.webp');
    reg.then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
      if (r && r.active) r.active.postMessage({ warm: list.map(function (p) { return A + p; }) });
    }).catch(function () {});
  }
  function idle() { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(warm, { timeout: 5000 }); }
  if (document.readyState === 'complete') idle(); else addEventListener('load', function () { setTimeout(idle, 1200); });
})();
