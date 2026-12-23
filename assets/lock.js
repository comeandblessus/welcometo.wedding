/* welcometo.wedding — private sites.
 * A private site ships its details encrypted (window.WTW_LOCKED: AES-GCM, key from the passcode via PBKDF2-SHA256)
 * instead of window.WEDDING. This file unlocks it with the passcode from the link (#k=…), from this device's memory,
 * or typed by the guest, then loads the site's own scripts (window.WTW_SCRIPTS) in order.
 */
(function () {
  'use strict';
  var L = window.WTW_LOCKED;
  if (!L || window.WEDDING) return;
  var MEM = 'wtw-k-' + location.host + location.pathname;
  var app = document.getElementById('app');

  function bytes(b64) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function norm(c) { return String(c || '').trim().toLowerCase().replace(/\s+/g, ''); }
  function mem(v) { try { if (v === undefined) return localStorage.getItem(MEM) || ''; if (v) localStorage.setItem(MEM, v); else localStorage.removeItem(MEM); } catch (e) { return ''; } }

  function open(code) {
    var c = window.crypto && crypto.subtle;
    if (!c || !norm(code)) return Promise.reject(new Error('no'));
    return c.importKey('raw', new TextEncoder().encode(norm(code)), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) { return c.deriveKey({ name: 'PBKDF2', salt: bytes(L.salt), iterations: L.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (key) { return c.decrypt({ name: 'AES-GCM', iv: bytes(L.iv) }, key, bytes(L.data)); })
      .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }

  function start(cfg, code) {
    mem(norm(code));
    var gate = document.getElementById('wtw-gate'); if (gate) gate.remove();
    document.body.classList.remove('wtw-locked');
    window.WEDDING = cfg;
    (window.WTW_SCRIPTS || []).forEach(function (src) { var s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s); });
  }

  function gate(wrong) {
    document.body.classList.add('wtw-locked');
    var st = document.createElement('style');
    st.textContent = '#wtw-gate{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:1.5rem;background:radial-gradient(ellipse at top,#fff8ec,#f3e4c8);font-family:Jost,system-ui,sans-serif;color:#3b1408}' +
      '#wtw-gate form{width:100%;max-width:22rem;text-align:center;background:#fffdf8;border:1px solid #ead9b8;border-radius:22px;padding:2.2rem 1.6rem;box-shadow:0 18px 50px rgba(59,20,8,.12)}' +
      '#wtw-gate .seal{width:58px;height:58px;margin:0 auto 1rem;border-radius:50%;display:grid;place-items:center;background:#7a1f2b;color:#f1c869;font-size:1.5rem}' +
      '#wtw-gate h1{font:400 2.1rem "Great Vibes",cursive;margin:0 0 .3rem;color:#7a1f2b}#wtw-gate p{margin:0 0 1.2rem;color:#6b5040;font-size:.95rem;line-height:1.5}' +
      '#wtw-gate input{width:100%;box-sizing:border-box;font:inherit;font-size:1.1rem;text-align:center;letter-spacing:.06em;padding:.8rem 1rem;border:1px solid #d9c39a;border-radius:12px;background:#fff;color:#3b1408}' +
      '#wtw-gate input:focus{outline:2px solid #c8962e;outline-offset:2px}#wtw-gate button{margin-top:.8rem;width:100%;min-height:48px;border:0;border-radius:99px;background:#7a1f2b;color:#fbf3e2;font:500 .85rem Jost,sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}' +
      '#wtw-gate button[disabled]{opacity:.6}#wtw-gate .err{min-height:1.3em;margin:.7rem 0 0;color:#a3262f;font-size:.88rem}';
    document.head.appendChild(st);
    var g = document.createElement('div'); g.id = 'wtw-gate';
    g.innerHTML = '<form novalidate><div class="seal" aria-hidden="true">✉</div><h1>You’re invited</h1>' +
      '<p>This invitation is private. Enter the passcode the couple shared with you.</p>' +
      '<label><span style="position:absolute;left:-9999px">Passcode</span><input name="k" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" required></label>' +
      '<button type="submit">Open invitation</button><p class="err" role="alert"></p></form>';
    (app || document.body).before(g);
    var f = g.querySelector('form'), inp = f.k, btn = f.querySelector('button'), err = f.querySelector('.err');
    if (wrong) err.textContent = 'This passcode has changed. Ask the couple for the new one.';
    f.onsubmit = function (e) {
      e.preventDefault(); if (!norm(inp.value)) { inp.focus(); return; }
      btn.disabled = true; btn.textContent = 'Opening…'; err.textContent = '';
      open(inp.value).then(function (cfg) { start(cfg, inp.value); }, function () {
        btn.disabled = false; btn.textContent = 'Open invitation';
        err.textContent = window.crypto && crypto.subtle ? 'That passcode doesn’t match. Check the message from the couple.' : 'Please open this link in Chrome or Safari.';
        inp.select();
      });
    };
    setTimeout(function () { inp.focus(); }, 50);
  }

  // the passcode can ride in the link (#k=…); it never reaches a server, and we tidy it out of the address bar
  var fromLink = '';
  var m = location.hash.match(/^#k=([^&]*)/);
  if (m) { try { fromLink = decodeURIComponent(m[1]); } catch (e) { fromLink = m[1]; } history.replaceState(null, '', location.pathname + location.search); }
  var saved = mem();
  open(fromLink || saved).then(function (cfg) { start(cfg, fromLink || saved); }, function () {
    if (fromLink && saved && saved !== norm(fromLink)) return open(saved).then(function (cfg) { start(cfg, saved); }, function () { mem(''); gate(true); });
    var had = !!(fromLink || saved); mem(''); gate(had);
  });
})();
