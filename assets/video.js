/* Welcome To Wedding: invitation video maker.
 * Draws a vertical (9:16) video of a couple's invitation on a <canvas> in their own browser and records it.
 * Nothing is uploaded: names, dates and photos never leave the device.
 *   wtwVideo.supported()  -> 'mp4' | 'webm' | ''   (what this browser can save)
 *   wtwVideo.make(cfg, { canvas, music, link, onProgress })  -> Promise<{ blob, ext, seconds }>
 *        cfg: the wedding config the site engine reads (names, date, city, events, theme)
 *        music: an audio URL (our own tracks, or their song) or '' for none;  link: their site address for the last screen
 *   wtwVideo.cancel()
 */
(function () {
  'use strict';
  var AB = (/(^|\.)welcometo\.wedding$/.test(location.hostname) ? 'https://welcometo.wedding' : location.origin) + '/assets/';
  var W = 720, H = 1280, FPS = 30;
  var TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  function pickType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < TYPES.length; i++) if (MediaRecorder.isTypeSupported(TYPES[i])) return TYPES[i];
    return '';
  }
  function supported() {
    var c = document.createElement('canvas'); if (!c.captureStream) return '';
    var t = pickType(); return t ? (/mp4/.test(t) ? 'mp4' : 'webm') : '';
  }

  /* ---------- looks: the painted scenes each theme already uses ---------- */
  var DARK = { text: '#fff4e0', soft: 'rgba(255,240,215,.88)', gold: '#f3d58a', scrim: '24,6,4', card: 'rgba(30,9,6,.66)', line: 'rgba(243,213,138,.6)', shadow: 'rgba(0,0,0,.6)' };
  var LIGHT = { text: '#3a2118', soft: 'rgba(58,33,24,.84)', gold: '#95642a', scrim: '255,248,242', card: 'rgba(255,250,245,.88)', line: 'rgba(149,100,42,.45)', shadow: 'rgba(255,255,255,.7)' };
  var PLAIN = { text: '#222222', soft: 'rgba(34,34,34,.78)', gold: '#555555', scrim: '', card: '#f6f6f4', line: '#dddddd', shadow: '' };
  var SEAL_INK = { royal: '#f3d58a', marigold: '#ffe8b0', ivory: '#f8e9d2', dest: '#fbecd2' };
  var TEMPLES = { kedarnath: 1, kashi: 1, kamakhya: 1, jagannath: 1, somnath: 1, meenakshi: 1 };
  var WALKS = { goa: 1, swiss: 1, udaipur: 1, kerala: 1, andaman: 1, mussoorie: 1 };
  function look(cfg) {
    var th = cfg.theme;
    if (th === 'royal') return { a: 'royal-near-tall', b: 'royal-walk-tall', seal: 'royal', petal: ['#e0533f', '#c2185b'], ink: DARK };
    if (th === 'marigold') return { a: 'marigold-near-tall', b: 'marigold-walk-tall', seal: 'marigold', petal: ['#f59e0b', '#e8590c'], ink: DARK };
    if (th === 'ivory') return { a: 'ivory-arch-tall', b: 'ivory-aisle-tall', seal: 'ivory', petal: ['#e8b4ad', '#f3cfc6'], ink: LIGHT };
    if (th === 'destination') { var d = cfg.destination || 'udaipur'; return { a: d + '-near-tall', b: WALKS[d] ? d + '-walk-tall' : null, seal: 'dest', petal: ['#f59e0b', '#e8590c'], ink: DARK }; }
    if (th === 'temple') {
      var t = cfg.temple || 'kedarnath';
      if (t === 'golden') return { a: 'golden-sarovar-tall', gate: 'golden-gate-tall', seal: 'royal', petal: ['#fffdf5', '#f6d67a'], ink: DARK };
      if (TEMPLES[t]) return { a: t + '-scene-tall', gate: t + '-gate-tall', seal: 'royal', petal: ['#fffdf5', '#f6d67a'], ink: DARK };
      return { a: 'royal-near-tall', b: 'royal-walk-tall', seal: 'royal', petal: ['#fffdf5', '#f6d67a'], ink: DARK };
    }
    return { plain: true, petal: [], ink: PLAIN };
  }

  /* ---------- words ---------- */
  function en(x) { return x && typeof x === 'object' ? (x.en || '') : String(x || ''); }
  function l2(x) { if (!x || typeof x !== 'object') return ''; for (var k in x) if (k !== 'en' && x[k]) return x[k]; return ''; }
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function parts(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(iso || ''); if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    return { y: y, mo: mo, d: d, wd: new Date(Date.UTC(y, mo - 1, d)).getUTCDay(), h: m[4] == null ? null : +m[4], mi: +m[5] || 0 };
  }
  function clock(p) { if (!p || p.h == null) return ''; var h = p.h % 12 || 12; return h + ':' + (p.mi < 10 ? '0' : '') + p.mi + ' ' + (p.h < 12 ? 'AM' : 'PM'); }

  /* ---------- loading ---------- */
  var FONTS = [
    ['wv-script', 'great-vibes-latin.woff2', {}], ['wv-script', 'great-vibes-latin-ext.woff2', { unicodeRange: 'U+0100-02AF,U+1E00-1EFF' }],
    ['wv-display', 'cormorant-latin.woff2', {}], ['wv-display', 'cormorant-latin-ext.woff2', { unicodeRange: 'U+0100-02AF,U+1E00-1EFF' }],
    ['wv-display', 'cormorant-italic-latin.woff2', { style: 'italic' }],
    ['wv-sans', 'jost-latin.woff2', {}], ['wv-l2', 'tiro-hindi-devanagari.woff2', {}]
  ];
  var fontsP = null;
  function loadFonts() {
    if (fontsP) return fontsP;
    if (!window.FontFace || !document.fonts) return (fontsP = Promise.resolve());
    fontsP = Promise.all(FONTS.map(function (f) {
      var ff = new FontFace(f[0], 'url(' + AB + 'fonts/' + f[1] + ')', f[2]);
      return ff.load().then(function (x) { document.fonts.add(x); }, function () {});
    }));
    return fontsP;
  }
  function img(src) {
    return new Promise(function (ok) {
      if (!src) return ok(null);
      var i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async';
      i.onload = function () { ok(i); }; i.onerror = function () { ok(null); };   // a photo that isn't ours to draw is left out rather than spoiling the video
      i.src = src;
    });
  }
  function art(name) { return name ? img(AB + 'openings/' + name + '.webp') : Promise.resolve(null); }
  function audio(ac, url) {
    if (!ac || !url) return Promise.resolve(null);
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { var p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); })
      .then(null, function () { return null; });
  }
  function within(p, ms) { return Promise.race([p, new Promise(function (ok) { setTimeout(function () { ok(null); }, ms); })]); }
  function prepare(cfg, lk, ac, music) {
    var c = cfg.couple || {}, bp = c.bride && c.bride.photo, gp = c.groom && c.groom.photo;
    return Promise.all([
      within(loadFonts(), 8000), within(art(lk.a), 12000), within(art(lk.b), 12000), within(art(lk.gate), 12000),
      within(art(lk.seal ? 'seal-' + lk.seal : ''), 8000), within(art(lk.plain ? '' : 'diya'), 8000),
      within(bp && gp ? img(bp) : Promise.resolve(null), 8000), within(bp && gp ? img(gp) : Promise.resolve(null), 8000),
      within(audio(ac, music), 15000)
    ]).then(function (r) { return { a: r[1], b: r[2] || r[1], gate: r[3], seal: r[4], diya: r[5], pb: r[6], pg: r[7], audio: r[8], musicWanted: !!music }; });
  }

  /* ---------- the story: opening, save the date, each function, see you there ---------- */
  function plan(cfg) {
    var evs = (cfg.events || []).slice(0, 6), s = [], t = 0, ed = evs.length > 4 ? 2.5 : 2.9;
    function add(k, d, x) { s.push({ k: k, t0: t, d: d, x: x || {} }); t += d; }
    add('open', 6.2); add('date', 4.6);
    evs.forEach(function (e, i) { add('event', ed, { e: e, i: i, n: evs.length, more: i === evs.length - 1 ? (cfg.events.length - evs.length) : 0 }); });
    add('end', 5.4);
    return { scenes: s, D: t, evStart: evs.length ? s[2].t0 : -1, evEnd: evs.length ? s[s.length - 1].t0 : -1 };
  }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function inout(x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function renderer(ctx, cfg, lk, pl, R, link) {
    var ink = lk.ink, c = cfg.couple || {};
    var bride = en(c.bride && c.bride.name) || 'Bride', groom = en(c.groom && c.groom.name) || 'Groom';
    var bride2 = l2(c.bride && c.bride.name), groom2 = l2(c.groom && c.groom.name);
    var dp = parts(cfg.date), city = en(cfg.city);
    var SCRIPT = 'wv-script, "Great Vibes", wv-l2, cursive', DISPLAY = 'wv-display, "Cormorant Garamond", wv-l2, Georgia, serif', SANS = 'wv-sans, Jost, wv-l2, system-ui, sans-serif';
    if (lk.plain) SCRIPT = DISPLAY;
    var spacing = 'letterSpacing' in ctx;
    var r = rnd(7), petals = [], sparks = [];
    for (var i = 0; i < (lk.plain ? 0 : 26); i++) petals.push({ x: r() * W, y: r() * H, s: 10 + r() * 12, v: 38 + r() * 46, sw: 18 + r() * 30, f: .4 + r() * .9, ph: r() * 6.3, rot: r() * 6.3, c: lk.petal[i % lk.petal.length] });
    for (i = 0; i < (lk.plain ? 0 : 34); i++) sparks.push({ x: r() * W, y: r() * H * .8, s: 1.2 + r() * 2.4, ph: r() * 6.3, f: .8 + r() * 1.6 });

    function font(px, fam, st) { return (st ? st + ' ' : '') + Math.round(px) + 'px ' + fam; }
    // one line of text, centred, shrunk to fit; a: opacity, rise: pixels it still has to travel up
    function txt(s, y, px, fam, color, a, o) {
      o = o || {}; if (!s || a <= 0) return;
      var sp = o.sp || 0, maxW = o.maxW || W - 110;
      ctx.save();
      ctx.globalAlpha = clamp(a); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
      ctx.font = font(px, fam, o.st);
      if (spacing) ctx.letterSpacing = sp ? sp + 'px' : '0px';
      else if (sp) s = s.split('').join(' ');
      var w = ctx.measureText(s).width; if (w > maxW) { px *= maxW / w; ctx.font = font(px, fam, o.st); }
      if (ink.shadow) { ctx.shadowColor = ink.shadow; ctx.shadowBlur = o.blur == null ? 16 : o.blur; }
      ctx.fillText(s, W / 2 + (o.dx || 0), y + (o.rise || 0));
      ctx.restore();
    }
    function wrap(s, px, fam, st, maxW, lines) {
      ctx.font = font(px, fam, st); var words = String(s).split(/\s+/), out = [], line = '';
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
      if (line) out.push(line);
      if (out.length > lines) { out = out.slice(0, lines); out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, '') + '…'; }
      return out;
    }
    function cover(im, z, fx, fy, a) {
      if (!im || a <= 0) return;
      var s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s;
      ctx.globalAlpha = clamp(a); ctx.drawImage(im, W * fx - w * fx, H * fy - h * fy, w, h); ctx.globalAlpha = 1;
    }
    function scrim(y0, y1, a, down) {
      if (!ink.scrim || a <= 0) return;
      var g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(down ? 1 : 0, 'rgba(' + ink.scrim + ',' + a + ')'); g.addColorStop(down ? 0 : 1, 'rgba(' + ink.scrim + ',0)');
      ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
    }
    function veil(color, a) { if (a <= 0) return; ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    function rule(y, w, a) { if (a <= 0) return; ctx.globalAlpha = clamp(a); ctx.fillStyle = ink.line; ctx.fillRect(W / 2 - w / 2, y, w, 1.5); ctx.beginPath(); ctx.arc(W / 2, y + .75, 3.2, 0, 7); ctx.fillStyle = ink.gold; ctx.fill(); ctx.globalAlpha = 1; }
    function rr(x, y, w, h, rad) { ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad); ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath(); }

    function background(t) {
      if (lk.plain) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 1.5; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.strokeRect(44, 44, W - 88, H - 88);
        return;
      }
      ctx.fillStyle = ink === LIGHT ? '#f6e9e0' : '#2a0a0c'; ctx.fillRect(0, 0, W, H);
      var dS = pl.scenes[1].t0, eS = pl.scenes[pl.scenes.length - 1].t0;
      var toB = clamp((t - dS) / .9), back = clamp((t - eS) / .9), onB = R.b !== R.a;
      // A: slow push in towards the doorway; B: walking down the aisle; then A again, pulled back, for the last screen
      var za = t < eS ? 1 + .16 * inout(t / (eS + 1)) : 1.08 + .05 * inout((t - eS) / (pl.D - eS));
      var zb = 1.02 + .2 * inout((t - dS) / (eS - dS + 1));
      if (!onB) { cover(R.a, t < eS ? 1 + .22 * inout(t / eS) : 1.12 + .04 * inout((t - eS) / (pl.D - eS)), .5, .56, 1); }
      else {
        if (toB < 1 || back > 0) cover(R.a, za, .5, .56, 1);
        if (toB > 0 && back < 1) cover(R.b, zb, .5, .6, toB * (1 - back));
      }
      if (R.gate) {   // temples: walk in through the gate
        var g = inout((t - .6) / 4.6);
        cover(R.gate, 1 + 1.5 * g, .5, .55, 1 - clamp((t - 3.4) / 1.6));
      }
    }
    function drift(t) {
      if (lk.plain) return;
      sparks.forEach(function (p) {
        var a = .35 + .65 * Math.max(0, Math.sin(t * p.f * 2 + p.ph)); ctx.globalAlpha = a * .8;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4); g.addColorStop(0, 'rgba(255,236,180,.95)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = g; ctx.fillRect(p.x - p.s * 4, p.y - p.s * 4, p.s * 8, p.s * 8);
      });
      ctx.globalAlpha = 1;
      petals.forEach(function (p) {
        var y = (p.y + t * p.v) % (H + 60) - 30, x = p.x + Math.sin(t * p.f + p.ph) * p.sw;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + t * p.f * .9); ctx.scale(1, .55 + .45 * Math.sin(t * p.f * 1.7 + p.ph));
        ctx.globalAlpha = .9; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s * .55, p.s, 0, 0, 7); ctx.fill();
        ctx.globalAlpha = .25; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-p.s * .15, -p.s * .2, p.s * .18, p.s * .5, 0, 0, 7); ctx.fill();
        ctx.restore();
      });
    }
    function diyas(t, a) {
      if (!R.diya || a <= 0) return;
      var n = 5, w = 96, h = w * R.diya.height / R.diya.width, y = H - h - 46;
      for (var i = 0; i < n; i++) {
        var x = W / 2 + (i - (n - 1) / 2) * 128 - w / 2, fl = .85 + .15 * Math.sin(t * 9 + i * 2.1) + .05 * Math.sin(t * 23 + i);
        ctx.globalAlpha = clamp(a);
        var cx = x + w / 2, cy = y + h * .12;
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 * fl); g.addColorStop(0, 'rgba(255,200,90,.55)'); g.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = g; ctx.fillRect(cx - 70, cy - 70, 140, 140);
        ctx.drawImage(R.diya, x, y, w, h);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(fl, fl);
        var f = ctx.createLinearGradient(0, -30, 0, 4); f.addColorStop(0, '#fff6c8'); f.addColorStop(.6, '#ffc24a'); f.addColorStop(1, '#ff7a1a');
        ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(9, -14, 9, 2, 0, 4); ctx.bezierCurveTo(-9, 2, -9, -14, 0, -30); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    function seal(t) {
      var cx = W / 2, cy = H * .42, inA = ease((t - .5) / .8), out = inout((t - 2.1) / .8);
      if (inA <= 0 || out >= 1) return;
      var s = (.6 + .4 * inA) * (1 + .7 * out), a = inA * (1 - out), size = 250 * s;
      ctx.save(); ctx.globalAlpha = a;
      var glow = ctx.createRadialGradient(cx, cy, size * .3, cx, cy, size * 1.1); glow.addColorStop(0, 'rgba(255,220,150,' + (.45 + .35 * out) + ')'); glow.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = glow; ctx.fillRect(cx - size * 1.2, cy - size * 1.2, size * 2.4, size * 2.4);
      if (R.seal) ctx.drawImage(R.seal, cx - size / 2, cy - size / 2 * R.seal.height / R.seal.width, size, size * R.seal.height / R.seal.width);
      else { ctx.beginPath(); ctx.arc(cx, cy, size * .42, 0, 7); ctx.strokeStyle = ink.text; ctx.lineWidth = 2; ctx.stroke(); }
      var mono = (bride.charAt(0) + ' ' + groom.charAt(0)).toUpperCase();
      ctx.font = font(size * .3, DISPLAY, '600'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillText(mono, cx + 2, cy + 3);
      ctx.fillStyle = R.seal ? SEAL_INK[lk.seal] : ink.text; ctx.fillText(mono, cx, cy);
      ctx.restore();
    }
    function photos(t, y) {
      if (!R.pb || !R.pg) return;
      var a = ease((t - 4.3) / .8);
      [[R.pb, -1], [R.pg, 1]].forEach(function (p) {
        var rad = 74, cx = W / 2 + p[1] * 92, cy = y + (1 - a) * 30, im = p[0], s = Math.max(rad * 2 / im.width, rad * 2 / im.height);
        ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.closePath(); ctx.save(); ctx.clip();
        ctx.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); ctx.restore();
        ctx.lineWidth = 4; ctx.strokeStyle = ink.gold; ctx.stroke(); ctx.restore();
      });
    }

    function open(u, s) {
      scrim(0, 940, .74 * ease((u - 1.8) / 1), false);
      if (ink.scrim) { var hz = ctx.createRadialGradient(W / 2, 500, 40, W / 2, 500, 420); hz.addColorStop(0, 'rgba(' + ink.scrim + ',' + (.42 * ease((u - 2.4) / 1)) + ')'); hz.addColorStop(1, 'rgba(' + ink.scrim + ',0)'); ctx.fillStyle = hz; ctx.fillRect(0, 60, W, 900); }
      seal(u);
      var k = function (at) { return ease((u - at) / .9); }, up = function (at) { return (1 - k(at)) * 26; };
      txt('TOGETHER WITH THEIR FAMILIES', 250, 24, SANS, ink.soft, k(2.5), { sp: 5, rise: up(2.5) });
      txt(bride, 400, 118, SCRIPT, ink.text, k(2.9), { rise: up(2.9) });
      txt('&', 490, 64, SCRIPT, ink.gold, k(3.3), { rise: up(3.3) });
      txt(groom, 600, 118, SCRIPT, ink.text, k(3.6), { rise: up(3.6) });
      if (bride2 && groom2) txt(bride2 + ' & ' + groom2, 680, 38, DISPLAY, ink.soft, k(4.1), { rise: up(4.1) });
      txt('ARE GETTING MARRIED', bride2 ? 745 : 700, 26, SANS, ink.gold, k(4.4), { sp: 6, rise: up(4.4) });
      photos(u, 900);
    }
    function date(u, s) {
      scrim(0, 980, .74, false);
      var k = function (at) { return ease((u - at) / .8) * (1 - ease((u - s.d + .35) / .35)); }, up = function (at) { return (1 - ease((u - at) / .8)) * 24; };
      txt('SAVE THE DATE', 230, 26, SANS, ink.gold, k(.3), { sp: 7, rise: up(.3) });
      if (dp) {
        txt(DAY[dp.wd], 318, 46, DISPLAY, ink.soft, k(.5), { st: 'italic', rise: up(.5) });
        txt(String(dp.d), 510, 200, DISPLAY, ink.text, k(.7), { st: '500', rise: up(.7), blur: 24 });
        txt(MON[dp.mo - 1].toUpperCase() + '  ' + dp.y, 590, 40, DISPLAY, ink.text, k(.9), { sp: 6, rise: up(.9) });
      }
      rule(640, 180, k(1.1));
      if (city) txt(city.toUpperCase(), 712, 30, SANS, ink.soft, k(1.2), { sp: 6, rise: up(1.2) });
      diyas(u, ease((u - .4) / .8) * (1 - ease((u - s.d + .3) / .3)));
    }
    function header(t) {   // stays put while the functions go by
      var a = ease((t - pl.evStart) / .6) * (1 - ease((t - pl.evEnd + .4) / .4));
      if (a <= 0) return;
      scrim(0, 560, .7 * a, false);
      txt('THE CELEBRATIONS', 200, 24, SANS, ink.gold, a, { sp: 7 });
      txt(bride + ' & ' + groom, 290, 66, SCRIPT, ink.text, a);
    }
    function event(u, s) {
      var e = s.x.e, p = parts(e.start), inA = ease(u / .55), outA = ease((u - s.d + .4) / .4), a = inA * (1 - outA);
      if (a <= 0) return;
      // position dots
      for (var i = 0; i < s.x.n; i++) { ctx.globalAlpha = a * (i === s.x.i ? 1 : .4); ctx.fillStyle = i === s.x.i ? ink.gold : ink.soft; ctx.beginPath(); ctx.arc(W / 2 + (i - (s.x.n - 1) / 2) * 22, 338, i === s.x.i ? 5 : 3.5, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      var name = en(e.name), name2 = l2(e.name), venue = e.venue ? wrap(e.venue, 34, DISPLAY, 'italic', W - 200, 2) : [];
      var when = p ? DAY[p.wd].slice(0, 3) + ', ' + p.d + ' ' + MON[p.mo - 1].slice(0, 3) + ' ' + p.y + (clock(p) ? '  ·  ' + clock(p) : '') : '';
      var h = 96 + 60 + (name2 ? 44 : 0) + (when ? 52 : 0) + venue.length * 44 + (s.x.more ? 50 : 0) + 30;
      var x = 60, y = 830 - h / 2 + (1 - inA) * 70 - outA * 40, w = W - 120;
      ctx.save(); ctx.globalAlpha = a;
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
      rr(x, y, w, h, 26); ctx.fillStyle = ink.card; ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.5; ctx.strokeStyle = ink.line; ctx.stroke();
      ctx.fillStyle = e.color || ink.gold; rr(W / 2 - 40, y + 30, 80, 6, 3); ctx.fill();
      ctx.restore();
      var yy = y + 120, sh = ink.shadow; ink.shadow = ink === DARK ? 'rgba(0,0,0,.35)' : '';
      txt(name, yy, 68, DISPLAY, ink.text, a, { st: '500', maxW: w - 60 }); yy += 50;
      if (name2) { txt(name2, yy, 34, DISPLAY, ink.soft, a, { maxW: w - 60 }); yy += 44; }
      if (when) { txt(when, yy + 8, 28, SANS, ink.gold, a, { sp: 1.5, maxW: w - 60 }); yy += 52; }
      venue.forEach(function (l) { txt(l, yy + 8, 34, DISPLAY, ink.soft, a, { st: 'italic', maxW: w - 60 }); yy += 44; });
      if (s.x.more) txt('+ ' + s.x.more + ' more on our website', yy + 14, 24, SANS, ink.soft, a, { sp: 2 });
      ink.shadow = sh;
    }
    function end(u, s) {
      var dim = ease(u / 1); veil(ink === LIGHT ? 'rgba(255,248,242,1)' : 'rgba(22,6,5,1)', (lk.plain ? 0 : ink === LIGHT ? .55 : .5) * dim);
      var k = function (at) { return ease((u - at) / .9); }, up = function (at) { return (1 - k(at)) * 24; };
      txt('PLEASE JOIN US', 330, 26, SANS, ink.gold, k(.4), { sp: 7, rise: up(.4) });
      txt(bride + ' & ' + groom, 460, 92, SCRIPT, ink.text, k(.7), { rise: up(.7) });
      if (dp) txt(dp.d + ' ' + MON[dp.mo - 1] + ' ' + dp.y + (city ? '  ·  ' + city : ''), 545, 32, DISPLAY, ink.soft, k(1), { rise: up(1) });
      rule(600, 160, k(1.2));
      if (link) {
        txt('ALL THE DETAILS & RSVP', 700, 22, SANS, ink.soft, k(1.5), { sp: 5, rise: up(1.5) });
        txt(link, 752, 36, SANS, ink.gold, k(1.7), { rise: up(1.7) });
      } else txt('All the details are on our wedding website', 720, 30, DISPLAY, ink.soft, k(1.5), { st: 'italic', rise: up(1.5) });
      diyas(u, ease((u - .6) / .8));
      txt('Made on welcometo.wedding', H - 24, 18, SANS, ink.soft, .7 * k(2), { sp: 1.5, blur: 6 });
    }

    var DRAW = { open: open, date: date, event: event, end: end };
    return function (t) {
      ctx.save(); ctx.clearRect(0, 0, W, H);
      background(t);
      if (pl.evStart >= 0 && t >= pl.evStart - .1 && t < pl.evEnd) header(t);
      pl.scenes.forEach(function (s) { if (t >= s.t0 && t < s.t0 + s.d + (s.k === 'end' ? 1 : 0)) DRAW[s.k](t - s.t0, s); });
      drift(t);
      veil('#000', 1 - ease(t / .8));                       // fade in from black
      veil('#000', ease((t - pl.D + .7) / .7));              // and out at the end
      ctx.restore();
    };
  }

  /* ---------- recording ---------- */
  var job = null;
  function cancel() { if (job) { job.stop = true; if (job.finish) job.finish(); } }
  function make(cfg, o) {
    o = o || {};
    var type = pickType();
    if (!type) return Promise.reject(new Error('unsupported'));
    var AC = window.AudioContext || window.webkitAudioContext, ac = o.music && AC ? new AC() : null;   // made inside the tap, so the browser lets it play
    if (ac && ac.resume) { var rp = ac.resume(); if (rp && rp.catch) rp.catch(function () {}); }
    var canvas = o.canvas || document.createElement('canvas'); canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d'), lk = look(cfg), pl = plan(cfg), me = job = { stop: false };
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    function abort() { var e = new Error('cancelled'); e.cancelled = true; return e; }
    function done() { if (ac && ac.close && ac.state !== 'closed') ac.close().catch(function () {}); ac = null; if (job === me) job = null; }
    return prepare(cfg, lk, ac, o.music).then(function (res) {
      if (me.stop) { done(); throw abort(); }
      var draw = renderer(ctx, cfg, lk, pl, res, o.link);
      draw(0);
      var tracks = canvas.captureStream(FPS).getVideoTracks(), src = null, gain = null;
      if (res.audio && ac.state !== 'running') res.audio = null;   // audio the browser won't play would stall the recording: make it silent instead
      if (res.audio) {
        var dst = ac.createMediaStreamDestination(); gain = ac.createGain(); src = ac.createBufferSource();
        src.buffer = res.audio; src.loop = res.audio.duration < pl.D + 1;
        src.connect(gain); gain.connect(dst); gain.connect(ac.destination);   // heard while it records, too
        tracks = tracks.concat(dst.stream.getAudioTracks());
      }
      var rec, chunks = [], hadAudio = !!res.audio;
      try { rec = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: 3.5e6, audioBitsPerSecond: 128e3 }); }
      catch (e) { rec = new MediaRecorder(new MediaStream(tracks)); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      return new Promise(function (resolve, reject) {
        var t0;
        rec.onstop = function () {
          tracks.forEach(function (t) { t.stop(); }); if (src) try { src.stop(); } catch (e) {}
          done();
          if (me.stop) return reject(abort());
          var mime = (rec.mimeType || type).split(';')[0];
          resolve({ blob: new Blob(chunks, { type: mime }), ext: /mp4/.test(mime) ? 'mp4' : 'webm', seconds: Math.round(pl.D), music: res.musicWanted ? hadAudio : null });
        };
        rec.onerror = function (e) { done(); reject(e.error || new Error('recording failed')); };
        function frame() {
          if (me.stop) return;
          var t = (performance.now() - t0) / 1000;
          draw(Math.min(t, pl.D));
          if (o.onProgress) o.onProgress(Math.min(1, t / pl.D));
          if (t >= pl.D + .2) { me.finish(); return; }
          me.raf = requestAnimationFrame(frame);
        }
        me.finish = function () { cancelAnimationFrame(me.raf); if (rec.state !== 'inactive') rec.stop(); };
        rec.start(1000);
        t0 = performance.now();
        if (src) {
          var n = ac.currentTime; gain.gain.setValueAtTime(0, n); gain.gain.linearRampToValueAtTime(.9, n + 1.2);
          gain.gain.setValueAtTime(.9, n + pl.D - 2.4); gain.gain.linearRampToValueAtTime(0, n + pl.D);
          src.start(n);
        }
        me.raf = requestAnimationFrame(frame);
      });
    }, function (e) { done(); throw e; });
  }
  // draws one moment without recording (for tests and thumbnails)
  function still(cfg, canvas, t) {
    var lk = look(cfg), pl = plan(cfg); canvas.width = W; canvas.height = H;
    return prepare(cfg, lk, null, '').then(function (res) { renderer(canvas.getContext('2d'), cfg, lk, pl, res, canvas.dataset.link || '')(t == null ? 3 : t); return pl.D; });
  }

  window.wtwVideo = { supported: supported, make: make, cancel: cancel, still: still, plan: function (cfg) { return plan(cfg).D; } };
})();
