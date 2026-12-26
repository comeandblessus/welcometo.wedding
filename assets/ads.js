/* Welcome To Wedding: Google tag for our own pages (homepage, builder, dashboard), so paid ads can be judged by sales.
 * Reports three steps:
 *   builder_start    the first time someone edits a site in the builder (once per browser)
 *   publish_reached  the first time they reach the Publish step (once per browser)
 *   purchase         a verified payment (value in rupees, Razorpay payment id as the transaction id)
 * Never runs on couples' invitation sites, inside a frame, on local hosts, or when the browser sends
 * Global Privacy Control / Do Not Track. Does nothing until an ID is filled in below.
 * Call window.wtwGoal(name, params, once) from page code.
 */
(function () {
  'use strict';
  if (window.wtwGoal) return;
  window.wtwGoal = function () {};

  var GA = '';    // Google Analytics 4 measurement ID, e.g. 'G-ABC123XYZ9'
  var ADS = 'AW-18645517488';   // Google Ads tag ID
  var LABEL = {   // Google Ads conversion labels (the part after the slash in send_to 'AW-123456789/AbC-dEfGhIj')
    builder_start: '',
    publish_reached: '',
    purchase: '-1J_CIPWq9AdELCJ8LpF'   // 'Purchase' conversion
  };

  var test = window.WTW_ADS_TEST;   // set by tests only: true (real IDs on a local host) or { ga, ads, label }
  if (test && typeof test === 'object') { GA = test.ga || ''; ADS = test.ads || ''; LABEL = test.label || LABEL; }
  var host = location.hostname;
  var ours = host === 'welcometo.wedding' || host === 'www.welcometo.wedding' || (test && /^(localhost|127\.0\.0\.1)$/.test(host));
  var framed = true; try { framed = window.top !== window; } catch (e) {}
  if (!ours || framed || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /wtw-e2e/.test(navigator.userAgent) || (!GA && !ADS)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  if (GA) gtag('config', GA);
  if (ADS) gtag('config', ADS);
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA || ADS);
  document.head.appendChild(s);

  function done(name) { try { return localStorage.getItem('wtw-goal-' + name) === '1'; } catch (e) { return false; } }
  function mark(name) { try { localStorage.setItem('wtw-goal-' + name, '1'); } catch (e) {} }

  window.wtwGoal = function (name, params, once) {
    if (once && done(name)) return;
    if (once) mark(name);
    var p = params || {};
    gtag('event', name, p);
    if (ADS && LABEL[name]) {
      var c = { send_to: ADS + '/' + LABEL[name] };
      if (p.value != null) { c.value = p.value; c.currency = p.currency || 'INR'; }
      if (p.transaction_id) c.transaction_id = p.transaction_id;
      gtag('event', 'conversion', c);
    }
  };
})();
