/* Welcome To Wedding: Google Ads tag for our own pages (home, builder, My sites, contact, demo invitations), so paid
 * ads can be judged by sales. Never on couples' wedding sites (their own addresses never load this file, and it also
 * refuses to run anywhere but welcometo.wedding), never inside a frame (the homepage demo phone, the builder preview),
 * and never when the browser sends Global Privacy Control / Do Not Track.
 *
 * Events (window.wtwGoal(name, params, once)):
 *   builder_started        first real edit in the builder (not the page load)          once per browser
 *   sign_in_completed      Google sign-in finished
 *   publish_step_reached   reached the Publish step                                    once per browser
 *   checkout_started       the Razorpay payment window opened (amount)
 *   free_site_published    a site went live without a payment (Lite, free account, full coupon)
 *   whatsapp_chat          tapped a "Chat on WhatsApp" button
 *   purchase               the server verified a payment (amount, Razorpay payment ID); once per payment ID, ever
 * Nothing personal is sent: no names, emails, phone numbers or wedding details. Page addresses are cleaned first
 * (guest names in ?to=, passcodes in #k= and everything else are dropped; only theme/temple/dest and ad-click IDs stay).
 * If Google's script is blocked, gtag() just queues into dataLayer and nothing on the page is affected.
 */
(function () {
  'use strict';
  if (window.wtwGoal) return;
  window.wtwGoal = function () {};

  var CONFIG = {
    tag: 'AW-18645517488',               // Google Ads tag ID
    labels: {                            // conversion labels: the part after the slash in send_to; '' = plain event only
      builder_started: '',
      sign_in_completed: '',
      publish_step_reached: '',
      checkout_started: '',
      free_site_published: '',
      whatsapp_chat: '',
      purchase: '-1J_CIPWq9AdELCJ8LpF'   // 'Purchase' conversion
    }
  };

  var test = window.WTW_ADS_TEST;   // set by tests only: true (real IDs on a local host) or { tag, labels }
  if (test && typeof test === 'object') { CONFIG = { tag: test.tag || '', labels: test.labels || CONFIG.labels }; }
  var host = location.hostname;
  var ours = host === 'welcometo.wedding' || host === 'www.welcometo.wedding' || (test && /^(localhost|127\.0\.0\.1)$/.test(host));
  var framed = true; try { framed = window.top !== window; } catch (e) {}
  if (!ours || framed || !CONFIG.tag || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || (!test && /wtw-e2e/.test(navigator.userAgent))) return;

  // only these address parts may reach Google
  var KEEP = /^(theme|temple|dest|gclid|gbraid|wbraid|gad_source|utm_(source|medium|campaign|term|content))$/;
  function clean(href) {
    try {
      var u = new URL(href), q = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (KEEP.test(k)) q.append(k, v); });
      var s = q.toString();
      return u.origin + u.pathname + (s ? '?' + s : '');
    } catch (e) { return location.origin + location.pathname; }
  }
  function cleanRef(r) {
    try {
      var u = new URL(r);
      if (/\.welcometo\.wedding$/.test(u.hostname) && !/^www\./.test(u.hostname)) return 'https://welcometo.wedding/';   // a couple's site: never its address
      return u.origin + '/';
    } catch (e) { return ''; }
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  try {
    gtag('js', new Date());
    gtag('config', CONFIG.tag, { page_location: clean(location.href), page_referrer: document.referrer ? cleanRef(document.referrer) : '' });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.tag);
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { return; }

  function done(k) { try { return localStorage.getItem('wtw-goal-' + k) === '1'; } catch (e) { return false; } }
  function mark(k) { try { localStorage.setItem('wtw-goal-' + k, '1'); } catch (e) {} }
  var PASS = { value: 1, currency: 1, transaction_id: 1, items: 1 };   // the only parameters ever passed on

  window.wtwGoal = function (name, params, once) {
    try {
      if (!CONFIG.labels.hasOwnProperty(name)) return;
      var p = {}, k;
      for (k in (params || {})) if (PASS[k]) p[k] = params[k];
      if (name === 'purchase') {
        if (!p.transaction_id || done('tx-' + p.transaction_id)) return;   // one purchase per payment, even after a refresh
        mark('tx-' + p.transaction_id);
      }
      if (once) { if (done(name)) return; mark(name); }
      if (p.value != null && !p.currency) p.currency = 'INR';
      p.transport_type = 'beacon';   // still delivered if the page is left straight away
      gtag('event', name, p);
      var label = CONFIG.labels[name];
      if (label) {
        var c = { send_to: CONFIG.tag + '/' + label, transport_type: 'beacon' };
        if (p.value != null) { c.value = p.value; c.currency = p.currency; }
        if (p.transaction_id) c.transaction_id = p.transaction_id;
        gtag('event', 'conversion', c);
      }
    } catch (e) {}
  };
})();
