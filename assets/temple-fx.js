/* Welcome To Wedding — cinematic effects for the Temple theme.
 * Loaded after temples.js and before wedding.js on temple pages. The engine calls:
 *   TempleFX.init(ctx)      once at boot (ctx: petals, sparks, u, lang)
 *   TempleFX.intro(scene)   instead of the envelope (scene: guest, names, date, svg, done)
 *   TempleFX.decorate(root) after every render (rays, lanterns, tap-to-offer-flowers)
 * Pure CSS + canvas + WebAudio; no libraries, no media files.
 */
(function () {
  'use strict';
  var ctx = null, ac = null;

  var CSS = [
    '.tfx{position:fixed;inset:0;z-index:100;overflow:hidden;background:#0b1026;perspective:1400px;color:#f6e7c8;-webkit-tap-highlight-color:transparent}',
    '.tfx *{box-sizing:border-box}',
    '.tfx-world{position:absolute;inset:0;transform-origin:50% 62%;transition:transform 7s cubic-bezier(.3,0,.2,1)}',
    '.tfx.zoom .tfx-world{transform:scale(1.1)}',
    '.tfx.leave .tfx-world{transform:scale(2.6);transition:transform 1.3s cubic-bezier(.6,0,.4,1)}',
    '.tfx.leave{opacity:0;transition:opacity 1.1s .25s ease}',
    '.tfx-sky,.tfx-dawn{position:absolute;inset:0}',
    '.tfx-sky{background:linear-gradient(#070b1f,#1a1846 55%,#3b1d3a)}',
    '.tfx-dawn{background:linear-gradient(#f08a4b,#ffc27a 38%,#ffe6b8 70%,#fff3da);opacity:0;transition:opacity 3s ease}',
    '.tfx.dawn .tfx-dawn{opacity:1}',
    '.tfx-stars i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;animation:tfxTw var(--d) ease-in-out infinite}',
    '.tfx.dawn .tfx-stars{opacity:0;transition:opacity 2s}',
    '@keyframes tfxTw{0%,100%{opacity:.15}50%{opacity:1}}',
    '.tfx-sun{position:absolute;left:50%;top:62%;width:120vmax;height:120vmax;margin:-60vmax 0 0 -60vmax;border-radius:50%;background:radial-gradient(circle,rgba(255,244,214,1) 0 4%,rgba(255,206,120,.9) 9%,rgba(255,160,80,.35) 22%,transparent 45%);transform:translateY(30vh) scale(.6);opacity:0;transition:transform 4s cubic-bezier(.2,.7,.2,1),opacity 2.5s}',
    '.tfx.dawn .tfx-sun{transform:none;opacity:1}',
    '.tfx-rays{position:absolute;left:50%;top:62%;width:220vmax;height:220vmax;margin:-110vmax 0 0 -110vmax;background:repeating-conic-gradient(from 0deg,rgba(255,236,190,.38) 0 3deg,transparent 3deg 12deg);-webkit-mask:radial-gradient(circle,#000 0 8%,transparent 42%);mask:radial-gradient(circle,#000 0 8%,transparent 42%);opacity:0;transition:opacity 3s 1s;animation:tfxSpin 70s linear infinite}',
    '.tfx.dawn .tfx-rays{opacity:1}',
    '@keyframes tfxSpin{to{transform:rotate(360deg)}}',
    '.tfx-temple{position:absolute;left:50%;bottom:12vh;height:min(54vh,520px);transform:translateX(-50%);color:#f3c96b;filter:drop-shadow(0 0 0 rgba(255,200,90,0));transition:filter 2.5s,color 2.5s}',
    '.tfx-temple svg{height:100%;width:auto;display:block}',
    '.tfx-temple svg *{stroke-dasharray:1;stroke-dashoffset:1;fill-opacity:0;transition:stroke-dashoffset 2.6s ease,fill-opacity 2s ease 1.6s}',
    '.tfx.draw .tfx-temple svg *{stroke-dashoffset:0;fill-opacity:var(--fo,.2)}',
    '.tfx.dawn .tfx-temple{color:#b5651d;filter:drop-shadow(0 0 22px rgba(255,214,120,.85))}',
    '.tfx-ground{position:absolute;left:0;right:0;bottom:0;height:13vh;background:linear-gradient(#5a2a14,#2a1208);box-shadow:0 -1px 0 #c8962e}',
    '.tfx.dawn .tfx-ground{background:linear-gradient(#b0763c,#6b3a1a)}',
    '.tfx-diyas{position:absolute;left:0;right:0;bottom:calc(13vh - 4px);display:flex;justify-content:space-around;padding:0 4%}',
    '.tfx .diya.off::before{transform:scale(0);animation:none}',
    '.tfx .diya.off::after{opacity:0;animation:none}',
    '.tfx-names{position:absolute;left:0;right:0;top:9vh;z-index:2;text-align:center;padding:1rem 16px;opacity:0;transition:opacity 1s;background:radial-gradient(ellipse 60% 70% at 50% 50%,rgba(255,243,218,.75),transparent 75%)}',
    '.tfx.names .tfx-names{opacity:1}',
    '.tfx-names small{display:block;font:400 .72rem/1.4 Jost,system-ui,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#7a2a12}',
    '.tfx-names b{display:block;font:400 clamp(2.8rem,12vw,4.6rem)/1.1 "Great Vibes","Tiro Devanagari Hindi",cursive;color:#8b1a10;text-shadow:0 0 24px rgba(255,255,255,.7);clip-path:inset(-30% 100% -30% -12%)}',
    '.tfx.names .tfx-names b{animation:tfxWrite 1.8s cubic-bezier(.6,0,.3,1) .2s forwards}',
    '.tfx-names em{display:block;font:italic 1.15rem/1.4 "Cormorant Garamond",Georgia,serif;color:#6b2a12;margin-top:.3rem}',
    '@keyframes tfxWrite{to{clip-path:inset(-30% -12% -30% -12%)}}',
    '.tfx canvas.tfx-petals{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}',
    /* doors */
    '.tfx-gate{position:absolute;inset:0;z-index:5;transform-style:preserve-3d}',
    '.tfx-door{position:absolute;top:0;bottom:0;width:50%;transition:transform 2s cubic-bezier(.55,0,.25,1);backface-visibility:hidden;',
    'background:radial-gradient(circle,#f6d98a 0 3px,#8a5a1a 3.6px,transparent 4.5px) 22px 22px/44px 44px,repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 2px,transparent 2px 30px),linear-gradient(160deg,#7d2414,#4a1008 70%,#2e0904);',
    'box-shadow:inset 0 0 0 8px #c8962e,inset 0 0 0 11px #5a1206,inset 0 0 60px rgba(0,0,0,.6)}',
    '.tfx-door.l{left:0;transform-origin:0 50%}.tfx-door.r{right:0;transform-origin:100% 50%}',
    '.tfx.open .tfx-door.l{transform:rotateY(-112deg)}.tfx.open .tfx-door.r{transform:rotateY(112deg)}',
    '.tfx-door::before{content:"";position:absolute;left:14%;right:14%;top:18%;bottom:8%;border:2px solid #c8962e;border-radius:60% 60% 6px 6px/22% 22% 6px 6px;box-shadow:inset 0 0 0 6px rgba(200,150,46,.18)}',
    '.tfx-door svg{position:absolute;left:50%;top:52%;width:58%;transform:translate(-50%,-50%);color:#e9c46a;opacity:.9}',
    '.tfx-knock{position:absolute;top:56%;width:34px;height:34px;border:4px solid #e9c46a;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.5)}',
    '.tfx-door.l .tfx-knock{right:12px}.tfx-door.r .tfx-knock{left:12px}',
    '.tfx-lintel{position:absolute;left:0;right:0;top:0;height:92px;z-index:7;pointer-events:none;background:linear-gradient(#3a0b05,#5a1408);box-shadow:0 4px 0 #c8962e,0 10px 20px rgba(0,0,0,.5);transition:transform 1.4s cubic-bezier(.6,0,.3,1) .5s}',
    '.tfx.open .tfx-lintel{transform:translateY(-110%)}',
    '.tfx-lintel::after{content:"";position:absolute;left:0;right:0;bottom:-16px;height:16px;background:radial-gradient(circle at 50% 0,#f59e0b 7px,#d97706 7.5px,transparent 8.5px) 0 0/18px 16px repeat-x}',
    '.tfx-bell{position:absolute;top:92px;width:30px;transform-origin:50% -40px;z-index:8;pointer-events:none;transition:transform 1.4s cubic-bezier(.6,0,.3,1) .5s}',
    '.tfx-bell::before{content:"";position:absolute;left:50%;top:-40px;width:2px;height:40px;background:#8a5a1a}',
    '.tfx-bell span{display:block;width:30px;height:30px;background:linear-gradient(90deg,#8a5a1a,#f6d98a 40%,#c8962e 60%,#8a5a1a);clip-path:path("M15 0C6 0 5 10 4 18L0 26H30L26 18C25 10 24 0 15 0Z")}',
    '.tfx-bell i{position:absolute;left:50%;bottom:-6px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#8a5a1a}',
    '.tfx-bell{animation:tfxSwing 3s ease-in-out infinite}',
    '.tfx-bell.big{width:52px;margin-left:-26px;left:50%;transform-origin:50% -40px;pointer-events:auto;cursor:pointer}',
    '.tfx-bell.big span{width:52px;height:52px;clip-path:path("M26 0C10 0 9 17 7 31L0 45H52L45 31C43 17 42 0 26 0Z")}',
    '.tfx.ring .tfx-bell{animation:tfxRing 1.2s ease-in-out}',
    '.tfx.open .tfx-bell{transform:translateY(-260px)}',
    '@keyframes tfxSwing{0%,100%{rotate:-4deg}50%{rotate:4deg}}',
    '@keyframes tfxRing{0%{rotate:0}15%{rotate:-26deg}35%{rotate:22deg}55%{rotate:-14deg}75%{rotate:8deg}100%{rotate:0}}',
    '.tfx-copy{position:absolute;left:0;right:0;top:calc(92px + 12vh);z-index:7;text-align:center;padding:0 22px;pointer-events:none;transition:opacity .5s,transform .5s}',
    '.tfx.ring .tfx-copy{opacity:0;transform:translateY(-14px)}',
    '.tfx-copy p{font:400 1.2rem/1.5 "Cormorant Garamond",Georgia,serif;color:#f6e7c8;text-shadow:0 2px 8px rgba(0,0,0,.7)}',
    '.tfx-copy p b{color:#f6d98a;font-weight:600}',
    '.tfx-copy .n{font:400 clamp(2.6rem,11vw,4rem)/1.15 "Great Vibes","Tiro Devanagari Hindi",cursive;color:#f6d98a;margin:.6rem 0;text-shadow:0 0 18px rgba(246,217,138,.45),0 2px 8px rgba(0,0,0,.8)}',
    '.tfx-hint{position:absolute;left:50%;bottom:9vh;z-index:7;transform:translateX(-50%);white-space:nowrap;border:1px solid rgba(246,217,138,.7);background:rgba(46,9,4,.6);color:#f6d98a;border-radius:99px;padding:.7rem 1.4rem;font:400 .78rem/1 Jost,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;animation:tfxPulse 2s ease-in-out infinite}',
    '.tfx.ring .tfx-hint{opacity:0;transition:opacity .3s}',
    '@keyframes tfxPulse{0%,100%{box-shadow:0 0 0 0 rgba(246,217,138,.5)}50%{box-shadow:0 0 0 12px rgba(246,217,138,0)}}',
    '.tfx-skip{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9;border:0;background:rgba(0,0,0,.35);color:#fff;font:400 .75rem/1 Jost,system-ui,sans-serif;letter-spacing:.15em;text-transform:uppercase;padding:.55rem .9rem;border-radius:99px;cursor:pointer}',
    '.tfx-shake{animation:tfxShake .5s}',
    '@keyframes tfxShake{20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,1px)}80%{transform:translate(2px,0)}}',
    '.tfx-flash{position:absolute;inset:0;z-index:8;pointer-events:none;background:radial-gradient(circle at 50% 60%,rgba(255,240,200,.95),rgba(255,200,120,.4) 40%,transparent 70%);opacity:0}',
    '.tfx.open .tfx-flash{animation:tfxFlash 1.6s ease-out .3s}',
    '@keyframes tfxFlash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}',
    /* on-site extras */
    'body[data-theme=temple] .temple-crest{position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    'body[data-theme=temple] .temple-crest::before{content:"";position:absolute;left:50%;top:55%;width:440px;height:440px;margin:-220px 0 0 -220px;z-index:-1;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(200,150,46,.28) 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 0 10%,transparent 62%);mask:radial-gradient(circle,#000 0 10%,transparent 62%);animation:tfxSpin 60s linear infinite}',
    'body[data-theme=temple] .temple-crest::after{content:"";position:absolute;left:50%;top:58%;width:260px;height:260px;margin:-130px 0 0 -130px;z-index:-1;border-radius:50%;background:radial-gradient(circle,rgba(255,210,120,.45),transparent 65%);animation:glow 3.2s ease-in-out infinite;pointer-events:none}',
    'body[data-theme=temple] .temple-crest:active .temple-art{transform:scale(.97)}',
    '.temple-art{transition:transform .2s}',
    '.tfx-offer{display:block;margin:-.2rem auto .8rem;border:0;background:none;font:italic .95rem "Cormorant Garamond",Georgia,serif;color:var(--muted);cursor:pointer;animation:tfxPulseT 2.6s ease-in-out infinite}',
    'html[lang=hi] .tfx-offer{font-style:normal}',
    '@keyframes tfxPulseT{0%,100%{opacity:.6}50%{opacity:1}}',
    '.tfx-lanterns{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
    '.tfx-lantern{position:absolute;bottom:-60px;width:22px;height:30px;border-radius:40% 40% 20% 20%;background:linear-gradient(#ffd27a,#f08a24);box-shadow:0 0 18px 6px rgba(255,170,60,.45);opacity:.85;animation:tfxRise var(--d) linear var(--dl) infinite}',
    '.tfx-lantern::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:8px;margin-left:-3px;border-radius:50%;background:#fff6c8;filter:blur(1px)}',
    '@keyframes tfxRise{0%{transform:translate(0,0) scale(.9);opacity:0}10%{opacity:.9}50%{transform:translate(var(--sx),-55vh) scale(.75)}100%{transform:translate(0,-115vh) scale(.5);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){.tfx-lanterns,body[data-theme=temple] .temple-crest::before{display:none}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('tfx-css')) return;
    var st = document.createElement('style'); st.id = 'tfx-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------- sound: a temple bell, synthesised (inharmonic partials, long decay) ---------- */
  function bell(vol) {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = ac || new C(); if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, out = ac.createGain();
      out.gain.value = vol == null ? 0.22 : vol; out.connect(ac.destination);
      [[1, 1, 4.2], [2.0, .55, 3.2], [2.76, .4, 2.4], [5.4, .22, 1.4], [8.93, .12, .8], [1.006, .6, 4.2]].forEach(function (pt) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = 523 * pt[0];
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pt[1], t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + pt[2]);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + pt[2] + 0.1);
      });
    } catch (e) {}
  }

  /* ---------- petal shower on a canvas (3D flutter via scaleX) ---------- */
  function shower(canvas, seconds, rate) {
    var c2 = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), W, H, ps = [], t0 = performance.now(), raf;
    var cols = ['#f59e0b', '#fb923c', '#facc15', '#e0533f', '#b3122e', '#fffdf5', '#f472b6'];
    function size() { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    function spawn() {
      ps.push({ x: Math.random() * W, y: -20 - Math.random() * 60, vx: (Math.random() - .5) * 0.6, vy: 1.2 + Math.random() * 2.2,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * 0.12, s: 6 + Math.random() * 8, c: cols[Math.floor(Math.random() * cols.length)],
        ph: Math.random() * 6.28, vp: 0.05 + Math.random() * 0.08, sw: 0.6 + Math.random() * 1.4 });
    }
    function frame(now) {
      var el = (now - t0) / 1000;
      if (el < seconds) { var n = rate * (1 - el / seconds) + 1; for (var i = 0; i < n; i++) spawn(); }
      c2.clearRect(0, 0, W, H);
      for (var j = ps.length - 1; j >= 0; j--) {
        var p = ps[j];
        p.ph += p.vp; p.x += p.vx + Math.sin(p.ph) * p.sw; p.y += p.vy; p.r += p.vr;
        if (p.y > H + 30) { ps.splice(j, 1); continue; }
        c2.save(); c2.translate(p.x, p.y); c2.rotate(p.r); c2.scale(Math.cos(p.ph * 1.3), 1);
        c2.fillStyle = p.c; c2.beginPath(); c2.ellipse(0, 0, p.s * .45, p.s, 0, 0, 6.283); c2.fill();
        c2.fillStyle = 'rgba(0,0,0,.12)'; c2.fillRect(-.5, -p.s * .8, 1, p.s * 1.6);
        c2.restore();
      }
      if (el < seconds || ps.length) raf = requestAnimationFrame(frame); else canvas.remove();
    }
    raf = requestAnimationFrame(frame);
    return function stop() { cancelAnimationFrame(raf); canvas.remove(); };
  }

  function lotus() {
    var s = '';
    for (var i = 0; i < 8; i++) s += '<path d="M50 50C40 34 44 16 50 6C56 16 60 34 50 50Z" transform="rotate(' + i * 45 + ' 50 50)"/>';
    return '<svg viewBox="0 0 100 100" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + s + '<circle cx="50" cy="50" r="8"/><circle cx="50" cy="50" r="46" fill="none" stroke-dasharray="2 4"/></svg>';
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- the darshan intro ---------- */
  function intro(sc) {
    injectCss();
    var el = document.createElement('div'), stars = '', i;
    for (i = 0; i < 60; i++) stars += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 60).toFixed(1) + '%;--d:' + (2 + Math.random() * 3).toFixed(1) + 's"></i>';
    var smallBells = ''; [12, 30, 70, 88].forEach(function (x, k) { smallBells += '<div class="tfx-bell" style="left:' + x + '%;margin-left:-15px;animation-delay:-' + k * .7 + 's"><span></span><i></i></div>'; });
    el.className = 'tfx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', sc.ring);
    el.innerHTML =
      '<div class="tfx-world">' +
        '<div class="tfx-sky"></div><div class="tfx-stars">' + stars + '</div><div class="tfx-dawn"></div>' +
        '<div class="tfx-sun"></div><div class="tfx-rays"></div>' +
        '<div class="tfx-names"><small>' + esc(sc.blessing || '') + '</small><b>' + esc(sc.names) + '</b><em>' + esc(sc.date) + '</em></div>' +
        '<div class="tfx-temple">' + sc.svg + '</div>' +
        '<div class="tfx-ground"></div><div class="tfx-diyas">' + new Array(8).join('<i class="diya off"></i>') + '</div>' +
      '</div>' +
      '<div class="tfx-flash"></div>' +
      '<div class="tfx-gate"><div class="tfx-door l">' + lotus() + '<span class="tfx-knock"></span></div><div class="tfx-door r">' + lotus() + '<span class="tfx-knock"></span></div></div>' +
      '<div class="tfx-lintel"></div>' + smallBells +
      '<div class="tfx-bell big" role="button" tabindex="0" aria-label="' + esc(sc.ring) + '"><span></span><i></i></div>' +
      '<div class="tfx-copy">' + (sc.guest ? '<p>' + esc(sc.dear) + ' <b>' + esc(sc.guest) + '</b>,</p>' : '') +
        '<p>' + esc(sc.invitedTo) + '</p><div class="n">' + esc(sc.names) + '</div><p>' + esc(sc.date) + '</p></div>' +
      '<button class="tfx-hint" type="button">🔔 ' + esc(sc.ring) + '</button>' +
      '<button class="tfx-skip" type="button">' + esc(sc.skip) + ' ›</button>';
    // fills keep each shape's own opacity once drawn
    [].forEach.call(el.querySelectorAll('.tfx-temple svg *'), function (n) {
      n.setAttribute('pathLength', '1');
      var fo = n.getAttribute('fill-opacity') || (n.getAttribute('fill') === 'currentColor' ? '1' : '0');
      n.style.setProperty('--fo', fo); n.removeAttribute('fill-opacity');
    });
    document.body.appendChild(el); document.body.classList.add('locked');
    var timers = [], stopShower = null, started = false, finished = false;
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function finish() {
      if (finished) return; finished = true;
      timers.forEach(clearTimeout);
      el.classList.add('leave');
      setTimeout(function () { if (stopShower) stopShower(); el.remove(); document.body.classList.remove('locked'); sc.done(); }, 1250);
    }
    function go() {
      if (started) return; started = true;
      bell(); el.classList.add('ring'); if (sc.onRing) sc.onRing();
      el.querySelector('.tfx-world').classList.add('tfx-shake');
      later(550, function () { el.classList.add('open'); });
      var diyas = el.querySelectorAll('.tfx-diyas .diya');
      [].forEach.call(diyas, function (d, k) {
        later(1300 + k * 160, function () {
          d.classList.remove('off');
          var r = d.getBoundingClientRect(); if (ctx && ctx.sparks) ctx.sparks(r.left + r.width / 2, r.top, 5);
        });
      });
      later(1500, function () { el.classList.add('draw'); });
      later(2300, function () { el.classList.add('dawn'); bell(0.12); });
      later(3000, function () {
        var cv = document.createElement('canvas'); cv.className = 'tfx-petals';
        var world = el.querySelector('.tfx-world'); world.insertBefore(cv, world.querySelector('.tfx-names'));
        stopShower = shower(cv, 4.5, 4);
      });
      later(3300, function () { el.classList.add('names', 'zoom'); });
      later(8200, finish);
    }
    el.querySelector('.tfx-bell.big').addEventListener('click', go);
    el.querySelector('.tfx-hint').addEventListener('click', go);
    el.querySelector('.tfx-gate').addEventListener('click', go);
    el.querySelector('.tfx-bell.big').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    el.querySelector('.tfx-skip').addEventListener('click', function (e) { e.stopPropagation(); started = true; finish(); });
    el.querySelector('.tfx-hint').focus({ preventScroll: true });
    return true;
  }

  /* ---------- extras on the site ---------- */
  function decorate(root) {
    injectCss();
    var crest = root.querySelector('.temple-crest'), hero = root.querySelector('.hero');
    if (crest && !crest.dataset.fx) {
      crest.dataset.fx = '1';
      crest.setAttribute('role', 'button'); crest.setAttribute('tabindex', '0');
      crest.setAttribute('aria-label', ctx.u('offer'));
      var offer = document.createElement('button'); offer.type = 'button'; offer.className = 'tfx-offer'; offer.textContent = '🌼 ' + ctx.u('offer');
      crest.insertAdjacentElement('afterend', offer);
      var pray = function () {
        bell(0.16);
        var r = crest.getBoundingClientRect();
        if (ctx.sparks) ctx.sparks(r.left + r.width / 2, r.top + r.height * .45, 22);
        if (ctx.petals) ctx.petals(36, false);
      };
      crest.addEventListener('click', pray); offer.addEventListener('click', pray);
      crest.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pray(); } });
    }
    if (hero && !hero.querySelector('.tfx-lanterns')) {
      var lw = document.createElement('div'); lw.className = 'tfx-lanterns'; lw.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 7; i++) {
        var l = document.createElement('i'); l.className = 'tfx-lantern';
        l.style.left = (6 + Math.random() * 88).toFixed(1) + '%';
        l.style.setProperty('--d', (14 + Math.random() * 10).toFixed(1) + 's');
        l.style.setProperty('--dl', (-Math.random() * 20).toFixed(1) + 's');
        l.style.setProperty('--sx', (Math.random() * 80 - 40).toFixed(0) + 'px');
        l.style.transform = 'scale(' + (.6 + Math.random() * .6).toFixed(2) + ')';
        lw.appendChild(l);
      }
      hero.insertBefore(lw, hero.firstChild.nextSibling);
    }
  }

  window.TempleFX = {
    init: function (c) { ctx = c; injectCss(); },
    intro: intro,
    decorate: decorate,
    bell: bell
  };
})();
