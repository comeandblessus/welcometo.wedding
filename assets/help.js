/* Welcome To Wedding: "Chat on WhatsApp" help, for our own pages (home, builder, My sites, contact). Never on couples' sites.
 *  - <a data-wa="message"> links get a wa.me address with that message ready to send (nothing personal is put in it)
 *  - <body data-wa-fab="message"> also shows a floating green button in the corner
 * Clicks are counted by metrics.js (it already counts wa.me links) and reported to ads.js as 'whatsapp_chat'.
 */
(function () {
  'use strict';
  var NUMBER = '18145493412';            // +1 (814) 549-3412
  window.WTW_WA_DISPLAY = '+1 (814) 549-3412';
  function href(msg) { return 'https://wa.me/' + NUMBER + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  window.wtwWa = href;
  var ICON = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.5c0 2.4.7 4.7 1.9 6.6L3 29l7.1-2.2c1.8 1 3.8 1.5 5.9 1.5 7 0 12.7-5.6 12.7-12.5S23 3 16 3zm0 22.9c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.2 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.3 9.8 10.1 5.1 16 5.1s10.7 4.7 10.7 10.4S21.9 25.9 16 25.9zm5.9-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';
  window.WTW_WA_ICON = ICON;

  function wire(a) {
    if (a.dataset.waDone) return; a.dataset.waDone = '1';
    a.href = href(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { if (window.wtwGoal) wtwGoal('whatsapp_chat', {}); });
  }
  function run() {
    document.querySelectorAll('a[data-wa]').forEach(wire);
    var msg = document.body && document.body.getAttribute('data-wa-fab');
    if (msg != null && !document.getElementById('wa-fab')) {
      var st = document.createElement('style');
      st.textContent = '.wa-fab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:inline-flex;align-items:center;gap:.5rem;min-height:52px;padding:0 1.1rem 0 .95rem;border-radius:99px;background:#1f9e55;color:#fff;font:500 .92rem/1 var(--sans,system-ui,sans-serif);text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.22);transition:transform .2s,box-shadow .2s}'
        + '.wa-fab:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(0,0,0,.26)}.wa-fab:focus-visible{outline:3px solid #fbefd9;outline-offset:2px}'
        + '@media (max-width:560px){.wa-fab{width:54px;height:54px;padding:0;justify-content:center}.wa-fab span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.wa-fab svg{width:28px;height:28px}}'
        + '@media print{.wa-fab{display:none}}';
      document.head.appendChild(st);
      var a = document.createElement('a');
      a.id = 'wa-fab'; a.className = 'wa-fab'; a.setAttribute('data-wa', msg);
      a.setAttribute('aria-label', 'Chat with us on WhatsApp');
      a.innerHTML = ICON + '<span>Chat with us</span>';
      document.body.appendChild(a); wire(a);
    }
  }
  window.wtwWaWire = run;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
