/* Welcome To Wedding — site-wide motion layer (landing page and every wedding site).
 *   headings   words rise out of a soft blur, one after another, as they scroll into view
 *   cards      tilt in 3D under the pointer with a moving glare (events, people, blessings, themes, prices…)
 *   buttons    lean towards the pointer (magnetic) and ripple where they are pressed
 *   numbers    prices count up when they appear
 *   pages      moving between pages fades through a warm veil instead of a hard cut
 * Works on content rendered later (the wedding sites re-render on language change). Off for reduced motion.
 */
(function () {
  'use strict';
  // metrics ride along with the motion layer, so every page (and every site already exported) gets them
  try { var me = document.currentScript; if (me && me.src && !window.wtwTrack) { var ms = document.createElement('script'); ms.src = me.src.replace(/motion\.js(\?.*)?$/, 'metrics.js'); ms.defer = true; document.head.appendChild(ms); } } catch (e) {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  var css = [
    '.mo-w{display:inline-block;opacity:0;transform:translateY(.45em) rotateX(35deg);filter:blur(6px);transform-origin:50% 100%;transition:opacity .9s ease,transform 1s cubic-bezier(.2,.7,.2,1),filter .9s ease;transition-delay:calc(var(--i) * 75ms)}',
    '.mo-in .mo-w{opacity:1;transform:none;filter:none}',
    '.mo-tilt.mo-on{box-shadow:0 24px 50px -24px rgba(60,20,10,.45)}',
    '.mo-glare{position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,248,225,.26),transparent 55%);opacity:0;transition:opacity .4s;z-index:3}',
    '.mo-on>.mo-glare{opacity:1}',
    '.mo-btn{transition:transform .35s cubic-bezier(.2,.7,.2,1)}',
    '.mo-rip{position:absolute;border-radius:50%;pointer-events:none;background:currentColor;opacity:.28;transform:scale(0);animation:moRip .7s ease-out forwards}',
    '@keyframes moRip{to{transform:scale(1);opacity:0}}',
    '.mo-veil{position:fixed;inset:0;z-index:200;pointer-events:none;background:radial-gradient(circle at var(--vx,50%) var(--vy,50%),#fff6e3,#f3dfb8 60%,#e9c98d);clip-path:circle(0 at var(--vx,50%) var(--vy,50%));transition:clip-path .55s cubic-bezier(.6,0,.4,1)}',
    '.mo-veil.on{clip-path:circle(150% at var(--vx,50%) var(--vy,50%))}',
    // arrival: a separate cream layer fades away (never animate <body>: a filter/transform there would
    // turn it into the containing block for every position:fixed element on the page)
    '.mo-arrive{position:fixed;inset:0;z-index:199;pointer-events:none;background:#fbf3e4;animation:moArrive .6s ease .05s forwards}',
    '@keyframes moArrive{to{opacity:0;visibility:hidden}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var TILT = '.card,.theme,.feature,.price,.portrait,.wish,.gallery figure,.phone,.step,.stream,.contact';
  var BTN = '.btn,.tlv-act,.chip,.linkbtn';

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('mo-in'); io.unobserve(e.target);
      if (e.target.dataset.moCount) countUp(e.target);
    });
  }, { threshold: .25 });

  function splitHeading(h) {
    if (h.dataset.mo) return; h.dataset.mo = '1';
    var i = 0;
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement('span'); s.className = 'mo-w'; s.style.setProperty('--i', i++); s.textContent = w; frag.appendChild(s);
        });
        h.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') { n.classList.add('mo-w'); n.style.setProperty('--i', i++); }
    });
    io.observe(h);
  }

  function tilt(el) {
    if (el.dataset.mo || !fine) return; el.dataset.mo = '1';
    el.classList.add('mo-tilt');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    var gl = document.createElement('i'); gl.className = 'mo-glare'; gl.setAttribute('aria-hidden', 'true'); el.appendChild(gl);
    var max = el.classList.contains('phone') ? 9 : 6;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('mo-on'); el.style.transition = 'transform .12s linear';
      el.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * max).toFixed(2) + 'deg) rotateY(' + ((x - .5) * max).toFixed(2) + 'deg) translateZ(6px)';
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', function () {
      // ease back, then hand the element's transitions back to its own stylesheet (reveal animations etc.)
      el.classList.remove('mo-on'); el.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)'; el.style.transform = '';
      setTimeout(function () { if (!el.classList.contains('mo-on')) el.style.transition = ''; }, 650);
    });
  }

  function button(b) {
    if (b.dataset.moB) return; b.dataset.moB = '1';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    b.addEventListener('pointerdown', function (e) {
      var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
      s.className = 'mo-rip'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
      s.addEventListener('animationend', function () { s.remove(); }); b.appendChild(s);
    });
    if (!fine) return;
    b.addEventListener('pointermove', function (e) {
      b.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1)';
      var r = b.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      b.style.transform = 'translate(' + (x * .18).toFixed(1) + 'px,' + (y * .25).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  }

  function countUp(el) {
    // animate only the leading text (keeps markup such as a struck-through old price intact)
    if (el.firstChild && el.firstChild.nodeType === 3) el = { get textContent() { return this.n.textContent; }, set textContent(v) { this.n.textContent = v; }, n: el.firstChild };
    var txt = el.textContent, m = txt.match(/[\d,]+/); if (!m) return;
    var to = +m[0].replace(/,/g, ''), t0 = performance.now(), dur = 1100;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = txt.replace(m[0], (e > .985 ? to : Math.ceil(to * e / 10) * 10 - (to % 10 === 9 ? 1 : 0)).toLocaleString('en-IN'));
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    })(t0);
  }

  function scan(root) {
    root = root || document;
    [].forEach.call(root.querySelectorAll('h2,.h2'), splitHeading);
    [].forEach.call(root.querySelectorAll(TILT), tilt);
    [].forEach.call(root.querySelectorAll(BTN), button);
    [].forEach.call(root.querySelectorAll('.amt'), function (a) { if (!a.dataset.moCount) { a.dataset.moCount = '1'; io.observe(a); } });
  }
  scan();
  var pend = 0;
  new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(scan, 80); }).observe(document.body, { childList: true, subtree: true });

  // soft page transitions between the landing page and the wedding sites
  var arrive = document.createElement('div'); arrive.className = 'mo-arrive'; arrive.setAttribute('aria-hidden', 'true'); arrive.style.background = getComputedStyle(document.body).backgroundColor; document.body.appendChild(arrive);
  setTimeout(function () { arrive.remove(); }, 900);
  var veil = document.createElement('div'); veil.className = 'mo-veil'; veil.setAttribute('aria-hidden', 'true'); document.body.appendChild(veil);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || /^(mailto|tel|sms):/.test(a.href)) return;
    e.preventDefault();
    veil.style.setProperty('--vx', e.clientX + 'px'); veil.style.setProperty('--vy', e.clientY + 'px');
    veil.classList.add('on');
    setTimeout(function () { location.href = u.href; }, 520);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) veil.classList.remove('on'); });
})();
