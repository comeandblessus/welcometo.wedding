/* welcometo.wedding: keeps theme files (paintings, scripts, styles, fonts, icons) on the guest's device.
 * GitHub Pages lets browsers keep files for only 10 minutes, so without this every return visit re-checks every
 * painting and script. Pages themselves always come from the network, so wedding details are never stale.
 *
 *  - versioned files (?v=…): cache first; a new version has a new address, so it is fetched fresh.
 *  - other theme files (paintings, icons, fonts): served from the device at once and refreshed in the background.
 *  - never touched: pages, the API, payments, Google sign-in, audio (range requests), anything that is not GET.
 */
var CACHE = 'wtw-theme-v1';
var MAX = 160;   // files kept; oldest are dropped first

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('wtw-theme-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

var ASSET = /\.(?:js|css|webp|jpe?g|png|svg|gif|ico|woff2?|ttf|otf|json)$/i;
function kind(req) {
  if (req.method !== 'GET' || req.headers.has('range')) return '';
  var u = new URL(req.url);
  if (u.hostname === 'fonts.gstatic.com') return 'pinned';                      // font files never change at an address
  if (u.hostname === 'fonts.googleapis.com') return 'fresh';                    // font stylesheet
  if (u.hostname === 'cdnjs.cloudflare.com') return 'pinned';                   // versioned library addresses (CORS *)
  var ours = u.hostname === 'welcometo.wedding' || u.hostname === 'www.welcometo.wedding' || u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  if (!ours || u.pathname.indexOf('/assets/') !== 0 || !ASSET.test(u.pathname)) return '';
  if (/\/assets\/(?:metrics|lock|ads|cache)\.js$/.test(u.pathname)) return '';           // tiny, and must always be current
  return u.searchParams.has('v') ? 'pinned' : 'fresh';
}

// only complete, readable answers are kept (an opaque one would cost ~7 MB of the guest's storage quota each)
function keep(cache, key, res) {
  if (res && res.ok && res.type !== 'opaque') cache.put(key, res.clone()).then(trim).catch(function () {});
  return res;
}
function trim() {
  return caches.open(CACHE).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= MAX) return;
      return Promise.all(keys.slice(0, keys.length - MAX).map(function (k) { return c.delete(k); }));
    });
  });
}

self.addEventListener('fetch', function (e) {
  var k = kind(e.request);
  if (!k) return;
  var key = e.request.url;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(key).then(function (hit) {
      // our files and fonts allow any site to read them (CORS *), so fetch readable copies, even for a couple's
      // own address, where images are requested without CORS
      var net = function () { return fetch(key, { mode: 'cors', credentials: 'omit' }).then(function (res) { return keep(cache, key, res); }, function () { return fetch(e.request); }); };
      if (hit) {
        if (k === 'fresh') e.waitUntil(net().catch(function () {}));   // refresh quietly for next time
        return hit;
      }
      return net();
    });
  }).catch(function () { return fetch(e.request); }));
});

// the home page asks for the default theme to be saved ahead of time; only files kind() would keep, one at a time, skipping ones already here
self.addEventListener('message', function (e) {
  var list = e.data && e.data.warm; if (!Array.isArray(list)) return;
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return list.slice(0, 40).reduce(function (p, url) {
      return p.then(function () {
        var u; try { u = new URL(url); } catch (x) { return; }
        if (u.origin !== self.location.origin || kind(new Request(u.href)) === '') return;
        return cache.match(u.href).then(function (hit) {
          if (hit) return;
          return fetch(u.href, { mode: 'cors', credentials: 'omit' }).then(function (res) { return keep(cache, u.href, res); }).catch(function () {});
        });
      });
    }, Promise.resolve());
  }));
});
