/* welcometo.wedding — wedding site engine.
 * A wedding page sets window.WEDDING (see /riya-arjun/index.html for the full shape)
 * and loads this file. Text fields may be a plain string or {en:'…', hi:'…'}.
 * Guest links: ?to=Sharma%20Family greets the guest by name.  ?lang=hi opens in Hindi.
 */
(function () {
  'use strict';
  var W = window.WEDDING;
  if (!W) return;

  var TZ = 'Asia/Kolkata';
  var params = new URLSearchParams(location.search);
  var guest = (params.get('to') || '').trim().slice(0, 60);
  var lang = params.get('lang') || get('lang') || W.defaultLang || 'en';
  if (lang !== 'en' && lang !== 'hi') lang = 'en';
  var revealed = get('revealed') === '1';
  var root, cdTimer;

  var UI = {
    en: {
      tap: 'Tap the seal to open', dear: 'Dear', invited: 'you are warmly invited',
      together: 'Together with their families', inviteLine: 'invite you to celebrate their wedding',
      scratch: 'Scratch to reveal the date', days: 'Days', hours: 'Hours', mins: 'Minutes', secs: 'Seconds',
      married: 'Just married!', scroll: 'Scroll', nav: ['Celebrations', 'Our Story', 'Travel', 'RSVP'],
      coupleK: 'The bride & groom', coupleH: 'Two hearts, <em>one</em> journey',
      daughter: 'Daughter of', son: 'Son of',
      eventsK: 'Save the dates', eventsH: 'The <em>Celebrations</em>',
      eventsLead: 'All times are in Indian Standard Time (IST).',
      day: 'Day', venue: 'Venue', dress: 'Dress code', directions: 'Directions', gcal: 'Google Calendar', ics: 'Apple / Outlook',
      yourTime: 'Your local time:',
      galleryK: 'Moments', galleryH: 'Our <em>story</em> in pictures', photo: 'Photo coming soon',
      travelK: 'For our guests', travelH: 'Travel & <em>Stay</em>',
      rsvpK: 'Kindly reply', rsvpH: 'Will you <em>bless</em> us?', rsvpBy: 'Please reply by',
      name: 'Your name / family name', phone: 'Phone (WhatsApp)', party: 'How many of you are coming?',
      which: 'Which functions will you attend?', msg: 'Your blessings (optional)',
      send: 'Send RSVP', sending: 'Sending…', decline: 'Sorry, we can’t make it',
      needName: 'Please enter your name.', needFn: 'Please choose at least one function.',
      thanks: 'Thank you!', thanksYes: 'We can’t wait to celebrate with you.', thanksNo: 'We’ll miss you. Thank you for your blessings.',
      alsoWa: 'Also send on WhatsApp', change: 'Change my reply',
      contactK: 'Questions?', contactH: 'Call the <em>family</em>', call: 'Call', wa: 'WhatsApp',
      share: 'Share invite', made: 'Made with love on', inspired: 'Inspired by',
      ring: 'Ring the bell to enter', skipIntro: 'Skip', offer: 'Tap the temple to offer flowers', invitedTo: 'you are warmly invited to the wedding of',
      waRsvp: 'RSVP for', attending: 'Attending', notAttending: 'Not attending', guests: 'Guests', fns: 'Functions'
    },
    hi: {
      tap: 'खोलने के लिए मोहर पर टैप करें', dear: 'आदरणीय', invited: 'आपको सादर आमंत्रित करते हैं',
      together: 'अपने परिवारों के साथ', inviteLine: 'अपने विवाह समारोह में आपको सादर आमंत्रित करते हैं',
      scratch: 'तारीख़ देखने के लिए खुरचें', days: 'दिन', hours: 'घंटे', mins: 'मिनट', secs: 'सेकंड',
      married: 'शुभ विवाह सम्पन्न!', scroll: 'नीचे देखें', nav: ['समारोह', 'हमारी कहानी', 'यात्रा', 'आर.एस.वी.पी.'],
      coupleK: 'वर और वधू', coupleH: 'दो दिल, <em>एक</em> सफ़र',
      daughter: 'सुपुत्री', son: 'सुपुत्र',
      eventsK: 'तारीख़ें याद रखें', eventsH: 'शुभ <em>समारोह</em>',
      eventsLead: 'सभी समय भारतीय मानक समय (IST) में हैं।',
      day: 'दिन', venue: 'स्थान', dress: 'परिधान', directions: 'रास्ता देखें', gcal: 'गूगल कैलेंडर', ics: 'कैलेंडर में जोड़ें',
      yourTime: 'आपके समय अनुसार:',
      galleryK: 'यादें', galleryH: 'तस्वीरों में <em>हमारी कहानी</em>', photo: 'तस्वीर जल्द ही',
      travelK: 'मेहमानों के लिए', travelH: 'यात्रा और <em>ठहराव</em>',
      rsvpK: 'कृपया उत्तर दें', rsvpH: 'क्या आप <em>आशीर्वाद</em> देने आएँगे?', rsvpBy: 'कृपया उत्तर दें, इस तारीख़ तक:',
      name: 'आपका / परिवार का नाम', phone: 'फ़ोन (व्हाट्सऐप)', party: 'आप कितने लोग आ रहे हैं?',
      which: 'आप किन समारोहों में आएँगे?', msg: 'आपका आशीर्वाद (वैकल्पिक)',
      send: 'उत्तर भेजें', sending: 'भेजा जा रहा है…', decline: 'क्षमा करें, हम नहीं आ पाएँगे',
      needName: 'कृपया अपना नाम लिखें।', needFn: 'कृपया कम से कम एक समारोह चुनें।',
      thanks: 'धन्यवाद!', thanksYes: 'आपके साथ जश्न मनाने का इंतज़ार है।', thanksNo: 'आपकी कमी खलेगी। आशीर्वाद के लिए धन्यवाद।',
      alsoWa: 'व्हाट्सऐप पर भी भेजें', change: 'उत्तर बदलें',
      contactK: 'कोई प्रश्न?', contactH: 'परिवार से <em>संपर्क</em>', call: 'कॉल', wa: 'व्हाट्सऐप',
      share: 'निमंत्रण भेजें', made: 'प्रेम से बनाया गया', inspired: 'प्रेरणा:',
      ring: 'प्रवेश के लिए घंटी बजाएँ', skipIntro: 'आगे', offer: 'पुष्प अर्पित करने के लिए मंदिर को स्पर्श करें', invitedTo: 'आपको इनके शुभ विवाह में सादर आमंत्रित करते हैं',
      waRsvp: 'आर.एस.वी.पी.', attending: 'आ रहे हैं', notAttending: 'नहीं आ पाएँगे', guests: 'मेहमान', fns: 'समारोह'
    }
  };

  /* ---------- helpers ---------- */
  function t(v) { if (v == null) return ''; if (typeof v !== 'object') return String(v); return v[lang] || v.en || ''; }
  function u(k) { return UI[lang][k] != null ? UI[lang][k] : UI.en[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function te(v) { return esc(t(v)); }
  function key(k) { return 'wtw:' + W.slug + ':' + k; }
  function get(k) { try { return localStorage.getItem(key(k)); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(key(k), v); } catch (e) {} }
  function locale() { return lang === 'hi' ? 'hi-IN' : 'en-IN'; }
  function fmt(d, o, tz) { o = Object.assign({ timeZone: tz || TZ }, o); return new Intl.DateTimeFormat(locale(), o).format(d); }
  function time(d, tz) { return fmt(d, { hour: 'numeric', minute: '2-digit' }, tz); }
  function digits(n) { return lang === 'hi' ? n.toLocaleString('hi-IN', { useGrouping: false }) : String(n); }
  function endOf(ev) { return ev.end ? new Date(ev.end) : new Date(new Date(ev.start).getTime() + 3 * 36e5); }
  function wa(num, text) { return 'https://wa.me/' + (num ? String(num).replace(/\D/g, '') : '') + '?text=' + encodeURIComponent(text); }
  var localTZ = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return TZ; } })();
  var abroad = localTZ && localTZ !== TZ && localTZ !== 'Asia/Calcutta';
  var bride = W.couple.bride, groom = W.couple.groom;
  var initials = (t(bride.name).charAt(0) || '') + '&' + (t(groom.name).charAt(0) || '');
  var initialsEn = (bride.name.en || bride.name).charAt(0) + ' & ' + (groom.name.en || groom.name).charAt(0);
  var mainDate = new Date(W.date);

  /* ---------- art ---------- */
  function mandala(cls) {
    var s = '';
    for (var i = 0; i < 12; i++) s += '<ellipse cx="50" cy="27" rx="6" ry="15" transform="rotate(' + i * 30 + ' 50 50)"/>';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + s +
      '<circle cx="50" cy="50" r="7"/><circle cx="50" cy="50" r="45" stroke-dasharray="2 5"/></svg>';
  }
  function arch() {
    var outer = 'M24 900V330C24 210 110 150 170 118C205 98 225 70 230 20C235 70 255 98 290 118C350 150 436 210 436 330V900';
    var inner = 'M44 900V336C44 226 124 172 180 140C210 122 225 100 230 64C235 100 250 122 280 140C336 172 416 226 416 336V900';
    return '<svg class="arch" viewBox="0 0 460 900" fill="none" stroke="currentColor" aria-hidden="true">' +
      '<path d="' + outer + '" stroke-width="2"/><path d="' + inner + '" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round"/>' +
      '<circle cx="230" cy="14" r="6" fill="currentColor"/></svg>';
  }
  // garlands are seamless tiles repeated across the top, so they keep their size on wide screens
  function tile(cls, w, h, body) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>';
    return '<div class="' + cls + '" aria-hidden="true" style="background-image:url(&quot;data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27') + '&quot;)"></div>';
  }
  function toran() {
    var s = '', i, x, y;
    for (x = 6.5; x < 208; x += 13) {
      y = 10 + Math.sin(((x % 104) / 104) * Math.PI) * 14;
      s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="8" fill="#f59e0b"/><circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="3.5" fill="#d97706"/>';
    }
    for (x = 52; x < 208; x += 104) {
      for (i = 0; i < 4; i++) s += '<circle cx="' + x + '" cy="' + (30 + i * 13) + '" r="' + (i % 2 ? 6 : 7) + '" fill="' + (i % 2 ? '#c2185b' : '#f59e0b') + '"/>';
      s += '<path d="M' + x + ' 82q-7 9 0 20q7-11 0-20z" fill="#3f7d3a"/>';
    }
    for (x = 0; x < 208; x += 104) s += '<path d="M' + (x + 4) + ' 6q-10 8-6 22q12-6 6-22z" fill="#4d8b3f"/>';
    return tile('toran', 208, 110, s);
  }
  function bells() {
    // temple bells on a cord, strung with marigolds; a seamless 120px tile
    var s = '<path d="M0 5H120" stroke="#8a5a1a" stroke-width="2"/>', i, x, len;
    for (i = 0; i < 2; i++) {
      x = 30 + i * 60; len = i ? 30 : 16;
      s += '<path d="M' + x + ' 5V' + (5 + len) + '" stroke="#8a5a1a" stroke-width="1.2"/>' +
        '<path d="M' + (x - 9) + ' ' + (len + 19) + 'Q' + (x - 9) + ' ' + (len + 5) + ' ' + x + ' ' + (len + 5) + 'Q' + (x + 9) + ' ' + (len + 5) + ' ' + (x + 9) + ' ' + (len + 19) + 'L' + (x + 12) + ' ' + (len + 23) + 'H' + (x - 12) + 'Z" fill="#c8962e" stroke="#8a5a1a" stroke-width=".8"/>' +
        '<circle cx="' + x + '" cy="' + (len + 26) + '" r="2.6" fill="#8a5a1a"/>';
    }
    for (x = 0; x < 120; x += 15) if (x % 30) s += '<circle cx="' + x + '" cy="6" r="4.2" fill="#f59e0b"/><circle cx="' + x + '" cy="6" r="1.8" fill="#d97706"/>';
    return tile('bells', 120, 62, s);
  }
  var T = window.TEMPLES;
  var templeId = T ? (T.list[params.get('temple')] ? params.get('temple') : (T.list[W.temple] ? W.temple : 'meenakshi')) : null;
  function heroArt() {
    if (W.theme === 'marigold') return toran();
    if (W.theme === 'temple' && T) return bells();
    return arch();
  }

  /* ---------- sections ---------- */
  function navHtml() {
    var n = u('nav');
    return '<nav class="nav"><a class="nav-mono" href="#top" aria-label="Top">' + esc(initials) + '</a>' +
      '<div class="nav-links"><a href="#events">' + n[0] + '</a><a href="#story">' + n[1] + '</a>' +
      (W.travel && W.travel.length ? '<a href="#travel">' + n[2] + '</a>' : '') + '<a href="#rsvp">' + n[3] + '</a></div>' +
      '<div class="nav-tools">' + (W.music ? '<button class="chip" id="music-btn" aria-pressed="false">♫</button>' : '') +
      '<button class="chip" id="lang-btn" lang="' + (lang === 'en' ? 'hi' : 'en') + '">' + (lang === 'en' ? 'हिंदी' : 'English') + '</button></div></nav>';
  }

  function heroHtml() {
    var d = mainDate;
    return '<header class="hero" id="top"><div class="hero-art">' + heroArt() + dust(18) + '</div><div class="hero-in">' +
      (W.theme === 'temple' && T ? '<div class="temple-crest">' + T.svg(templeId, 'temple-art') + '</div>' : '') +
      (W.blessing ? '<p class="blessing">' + te(W.blessing) + '</p>' : '') +
      (guest ? '<p class="dear">' + u('dear') + ' <b>' + esc(guest) + '</b>,</p>' : '') +
      '<p class="kicker">' + u('together') + '</p>' +
      '<h1 class="names"><span>' + te(bride.name) + '</span><span class="amp">&amp;</span><span>' + te(groom.name) + '</span></h1>' +
      '<p class="invite-line">' + u('inviteLine') + '</p>' +
      '<div class="scratch-wrap' + (revealed ? ' done' : '') + '"><div class="scratch-date" aria-label="' + esc(fmt(d, { dateStyle: 'full' })) + '">' +
      '<span class="sd-day">' + fmt(d, { day: 'numeric' }) + '</span><span class="sd-month">' + fmt(d, { month: 'long', year: 'numeric' }) + '</span>' +
      '<span class="sd-wk">' + fmt(d, { weekday: 'long' }) + '</span></div>' +
      (revealed ? '' : '<canvas class="scratch" tabindex="0" aria-hidden="true" title="' + esc(u('scratch')) + '"></canvas><span class="scratch-hint" aria-hidden="true"></span>') + '</div>' +
      '<p class="city">' + te(W.city) + '</p>' +
      (W.theme === 'temple' && T ? '<p class="temple-cap">' + u('inspired') + ' ' + te(T.list[templeId].name) + ', ' + te(T.list[templeId].place) + '</p>' : '') +
      '<div class="countdown" id="countdown" aria-live="off"></div>' +
      '<a class="scroll-cue" href="#events">' + u('scroll') + '</a></div>' +
      (W.theme !== 'ivory' ? '<div class="diyas" aria-hidden="true"><i class="diya"></i><i class="diya"></i><i class="diya"></i><i class="diya"></i></div>' : '') + '</header>';
  }

  function personHtml(p, rel) {
    var img = p.photo ? '<img src="' + esc(p.photo) + '" alt="' + te(p.name) + '" loading="lazy">' : '<div class="ph">' + esc(t(p.name).charAt(0)) + '</div>';
    return '<div class="person reveal"><div class="portrait">' + img + '</div><h3>' + te(p.name) + '</h3>' +
      (p.parents ? '<p>' + rel + '<br>' + te(p.parents) + '</p>' : '') + '</div>';
  }

  function coupleHtml() {
    return '<section class="sec alt" id="story"><div class="wrap"><p class="kicker">' + u('coupleK') + '</p><h2 class="h2">' + u('coupleH') + '</h2>' +
      '<div class="couple">' + personHtml(bride, u('daughter')) + '<div class="couple-amp">&amp;</div>' + personHtml(groom, u('son')) + '</div>' +
      (W.story ? '<div class="divider watch">' + mandala() + '</div><p class="story reveal">' + te(W.story) + '</p>' : '') + '</div></section>';
  }

  function gcalUrl(ev) {
    var f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t(ev.name) + ' – ' + t(bride.name) + ' & ' + t(groom.name)) +
      '&dates=' + f(new Date(ev.start)) + '/' + f(endOf(ev)) + '&location=' + encodeURIComponent(t(ev.venue) + ', ' + t(ev.address)) +
      '&details=' + encodeURIComponent(location.origin + location.pathname);
  }

  function eventsHtml() {
    var dayKey = function (d) { return fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }); };
    var days = [];
    var cards = W.events.map(function (ev, i) {
      var s = new Date(ev.start), e = endOf(ev), k = dayKey(s);
      if (days.indexOf(k) < 0) days.push(k);
      var local = abroad ? '<p class="ev-local">' + u('yourTime') + ' ' + esc(fmt(s, { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }, localTZ)) + '</p>' : '';
      return '<article class="event reveal" style="--ev:' + esc(ev.color || 'var(--accent)') + '">' +
        '<div class="ev-date"><b>' + fmt(s, { day: 'numeric' }) + '</b><span>' + fmt(s, { month: 'short' }) + '</span></div><div>' +
        '<p class="ev-kicker">' + u('day') + ' ' + digits(days.indexOf(k) + 1) + ' · ' + fmt(s, { weekday: 'long' }) + '</p>' +
        '<h3>' + te(ev.name) + '</h3><div class="ev-meta">' +
        '<p>' + esc(time(s)) + ' – ' + esc(time(e)) + ' IST</p>' + local +
        '<p><span class="lbl">' + u('venue') + '</span>' + te(ev.venue) + (ev.address ? ', ' + te(ev.address) : '') + '</p>' +
        (ev.dress ? '<p><span class="lbl">' + u('dress') + '</span>' + (ev.dressColors || []).map(function (c) { return '<i class="swatch" style="background:' + esc(c) + '"></i>'; }).join('') + ' ' + te(ev.dress) + '</p>' : '') +
        (ev.note ? '<p class="ev-note">' + te(ev.note) + '</p>' : '') + '</div>' +
        '<div class="ev-actions">' + (ev.map ? '<a class="chip" target="_blank" rel="noopener" href="' + esc(ev.map) + '">↗ ' + u('directions') + '</a>' : '') +
        '<a class="chip" target="_blank" rel="noopener" href="' + esc(gcalUrl(ev)) + '">+ ' + u('gcal') + '</a>' +
        '<button class="chip" data-ics="' + i + '">+ ' + u('ics') + '</button></div></div></article>';
    });
    return '<section class="sec" id="events"><div class="wrap"><p class="kicker">' + u('eventsK') + '</p><h2 class="h2">' + u('eventsH') + '</h2>' +
      '<p class="lead">' + u('eventsLead') + '</p><div class="events watch">' + cards.join('') + '</div></div></section>';
  }

  function galleryHtml() {
    if (!W.gallery || !W.gallery.length) return '';
    var figs = W.gallery.map(function (g) {
      var inner = g.src ? '<img src="' + esc(g.src) + '" alt="' + te(g.caption) + '" loading="lazy">' : '<div class="ph">' + mandala() + '<span>' + u('photo') + '</span></div>';
      return '<figure><div class="frame">' + inner + '</div>' + (g.caption ? '<figcaption>' + te(g.caption) + '</figcaption>' : '') + '</figure>';
    });
    return '<section class="sec alt" id="gallery"><div class="wrap"><p class="kicker">' + u('galleryK') + '</p><h2 class="h2">' + u('galleryH') + '</h2>' +
      '<div class="gallery">' + figs.join('') + '</div></div></section>';
  }

  function travelHtml() {
    if (!W.travel || !W.travel.length) return '';
    return '<section class="sec" id="travel"><div class="wrap"><p class="kicker">' + u('travelK') + '</p><h2 class="h2">' + u('travelH') + '</h2>' +
      '<div class="cards">' + W.travel.map(function (c) {
        return '<div class="card reveal"><h3>' + te(c.title) + '</h3><p>' + te(c.text) + '</p>' +
          (c.link ? '<div class="ev-actions"><a class="chip" target="_blank" rel="noopener" href="' + esc(c.link) + '">↗ ' + te(c.linkText || u('directions')) + '</a></div>' : '') + '</div>';
      }).join('') + '</div></div></section>';
  }

  function rsvpHtml() {
    var r = W.rsvp || {};
    return '<section class="sec alt" id="rsvp"><div class="wrap"><p class="kicker">' + u('rsvpK') + '</p><h2 class="h2">' + u('rsvpH') + '</h2>' +
      (r.deadline ? '<p class="lead">' + u('rsvpBy') + ' ' + esc(fmt(new Date(r.deadline + 'T12:00:00+05:30'), { day: 'numeric', month: 'long', year: 'numeric' })) + '</p>' : '') +
      '<div class="rsvp" id="rsvp-box"></div></div></section>';
  }

  function rsvpForm(prev) {
    prev = prev || {};
    var chosen = prev.events || W.events.map(function (e) { return e.id; });
    return '<form id="rsvp-form" novalidate>' +
      '<label class="field"><span>' + u('name') + '</span><input name="name" autocomplete="name" required value="' + esc(prev.name || guest) + '"></label>' +
      '<label class="field"><span>' + u('phone') + '</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(prev.phone || '') + '"></label>' +
      '<div class="field"><span>' + u('party') + '</span><div class="stepper"><button type="button" data-step="-1" aria-label="−">−</button>' +
      '<output id="party">' + (prev.party || 1) + '</output><button type="button" data-step="1" aria-label="+">+</button></div></div>' +
      '<fieldset class="field" style="border:0"><span>' + u('which') + '</span><div class="fn-list">' + W.events.map(function (ev) {
        return '<label class="fn"><input type="checkbox" name="ev" value="' + esc(ev.id) + '"' + (chosen.indexOf(ev.id) > -1 ? ' checked' : '') + '><span>' + te(ev.name) +
          '<small>' + esc(fmt(new Date(ev.start), { weekday: 'short', day: 'numeric', month: 'short' })) + '</small></span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="field"><span>' + u('msg') + '</span><textarea name="message" rows="3">' + esc(prev.message || '') + '</textarea></label>' +
      '<p class="err" id="rsvp-err" role="alert"></p>' +
      '<div class="rsvp-actions"><button class="btn" type="submit">' + u('send') + '</button>' +
      '<button class="linkbtn" type="button" id="decline">' + u('decline') + '</button></div></form>';
  }

  function thanksHtml(p) {
    return '<div class="thanks"><svg class="check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" pathLength="1"/><path d="M15 27l7 7 15-16" pathLength="1"/></svg><p class="script">' + u('thanks') + '</p><p>' + (p.declined ? u('thanksNo') : u('thanksYes')) + '</p>' +
      '<div class="rsvp-actions">' + (W.rsvp && W.rsvp.whatsapp ? '<a class="btn ghost" target="_blank" rel="noopener" href="' + esc(wa(W.rsvp.whatsapp, rsvpText(p))) + '">' + u('alsoWa') + '</a>' : '') +
      '<button class="linkbtn" type="button" id="rsvp-change">' + u('change') + '</button></div></div>';
  }

  function contactsHtml() {
    if (!W.contacts || !W.contacts.length) return '';
    return '<section class="sec" id="contact"><div class="wrap"><p class="kicker">' + u('contactK') + '</p><h2 class="h2">' + u('contactH') + '</h2>' +
      '<div class="cards">' + W.contacts.map(function (c) {
        var n = String(c.phone).replace(/[^\d+]/g, '');
        return '<div class="card reveal"><h3>' + te(c.name) + '</h3><p>' + te(c.role) + '</p><p>' + esc(c.phone) + '</p><div class="ev-actions">' +
          '<a class="chip" href="tel:' + esc(n) + '">' + u('call') + '</a><a class="chip" target="_blank" rel="noopener" href="' + esc(wa(n, '')) + '">' + u('wa') + '</a></div></div>';
      }).join('') + '</div></div></section>';
  }

  function footHtml() {
    return '<footer class="foot"><div class="divider">' + mandala() + '</div><p class="names-sm">' + te(bride.name) + ' &amp; ' + te(groom.name) + '</p>' +
      (W.hashtag ? '<p class="tag">' + esc(W.hashtag) + '</p>' : '') +
      '<button class="btn ghost" id="share-btn">' + u('share') + '</button>' +
      '<p class="made">' + u('made') + ' <a href="/">Welcome To Wedding</a></p></footer>';
  }

  /* ---------- behaviour ---------- */
  function render() {
    document.documentElement.lang = lang;
    clearInterval(cdTimer);
    root.innerHTML = navHtml() + '<main>' + heroHtml() + eventsHtml() + coupleHtml() + galleryHtml() + travelHtml() + rsvpHtml() + contactsHtml() + '</main>' + footHtml();
    countdown();
    if (!revealed) scratch(root.querySelector('.scratch'));
    var prev = savedRsvp();
    showRsvp(prev && prev.done ? 'thanks' : 'form', prev);
    motion();
    if (FX) FX.decorate(root);
    observe();
    root.querySelector('#lang-btn').onclick = function () { lang = lang === 'en' ? 'hi' : 'en'; set('lang', lang); var y = scrollY; render(); scrollTo(0, y); };
    root.querySelector('#share-btn').onclick = share;
    root.querySelectorAll('[data-ics]').forEach(function (b) { b.onclick = function () { downloadIcs(W.events[+b.dataset.ics]); }; });
    var mb = root.querySelector('#music-btn');
    if (mb) { mb.onclick = toggleMusic; mb.setAttribute('aria-pressed', audio && !audio.paused ? 'true' : 'false'); }
  }

  function countdown() {
    var el = document.getElementById('countdown'), keys = ['days', 'hours', 'mins', 'secs'], last = [];
    el.innerHTML = keys.map(function (k) { return '<div><span class="num"></span><small>' + u(k) + '</small></div>'; }).join('');
    var nums = el.querySelectorAll('.num');
    function tick() {
      var d = mainDate - new Date();
      if (d <= 0) { el.innerHTML = '<div style="font-size:1.6rem">' + u('married') + '</div>'; clearInterval(cdTimer); return; }
      [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60].forEach(function (v, i) {
        if (v === last[i]) return;
        last[i] = v; nums[i].textContent = digits(v);
        nums[i].classList.remove('flip'); void nums[i].offsetWidth; nums[i].classList.add('flip');
      });
    }
    tick(); cdTimer = setInterval(tick, 1000);
  }

  function scratch(c) {
    if (!c) return;
    var ctx = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), moves = 0, down = false;
    var r = c.getBoundingClientRect();
    c.width = r.width * dpr; c.height = r.height * dpr; ctx.scale(dpr, dpr);
    var cs = getComputedStyle(document.body), a = cs.getPropertyValue('--accent').trim(), a2 = cs.getPropertyValue('--accent2').trim();
    var g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, a); g.addColorStop(.5, a2); g.addColorStop(1, a);
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.globalAlpha = .18; ctx.fillStyle = '#fff';
    for (var i = 0; i < 160; i++) ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.5, 1.5);
    ctx.globalAlpha = 1; ctx.fillStyle = cs.getPropertyValue('--btn-ink').trim() || '#fff';
    ctx.font = '400 13px ' + cs.getPropertyValue('--sans'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦  ' + u('scratch') + '  ✦', r.width / 2, r.height / 2);
    ctx.globalCompositeOperation = 'destination-out';
    function pt(e) { var b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function scrape(e) {
      var p = pt(e); ctx.beginPath(); ctx.arc(p[0], p[1], 24, 0, Math.PI * 2); ctx.fill();
      if (++moves % 8 === 0 && cleared() > .45) done();
    }
    function cleared() {
      var d = ctx.getImageData(0, 0, c.width, c.height).data, clear = 0, n = 0;
      for (var j = 3; j < d.length; j += 64) { n++; if (d[j] < 30) clear++; }
      return clear / n;
    }
    function done() {
      if (revealed) return; revealed = true; set('revealed', '1');
      var wrap = c.parentNode, b = wrap.getBoundingClientRect();
      wrap.classList.add('done', 'pop');
      c.classList.add('gone'); setTimeout(function () { c.remove(); }, 900);
      petals(40, false); sparks(b.left + b.width / 2, b.top + b.height / 2, 28);
    }
    c.addEventListener('pointerdown', function (e) { down = true; c.parentNode.classList.add('touched'); c.setPointerCapture(e.pointerId); scrape(e); });
    c.addEventListener('pointermove', function (e) { if (down) scrape(e); });
    c.addEventListener('pointerup', function () { down = false; });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } });
  }

  function observe() {
    var els = root.querySelectorAll('.reveal, .watch');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  function savedRsvp() { try { return JSON.parse(get('rsvp') || 'null'); } catch (e) { return null; } }

  function rsvpText(p) {
    var names = W.events.filter(function (e) { return p.events.indexOf(e.id) > -1; }).map(function (e) { return t(e.name); });
    return u('waRsvp') + ' ' + t(bride.name) + ' & ' + t(groom.name) + '\n' + p.name + (p.phone ? ' (' + p.phone + ')' : '') + '\n' +
      (p.declined ? u('notAttending') : u('attending') + ' — ' + u('guests') + ': ' + p.party + '\n' + u('fns') + ': ' + names.join(', ')) +
      (p.message ? '\n\n' + p.message : '');
  }

  function showRsvp(view, prev) {
    var box = document.getElementById('rsvp-box');
    if (view === 'thanks') { box.innerHTML = thanksHtml(prev); box.querySelector('#rsvp-change').onclick = function () { showRsvp('form', prev); }; return; }
    box.innerHTML = rsvpForm(prev);
    var f = box.querySelector('form'), out = f.querySelector('#party'), err = f.querySelector('#rsvp-err');
    f.querySelectorAll('[data-step]').forEach(function (b) {
      b.onclick = function () { out.value = out.textContent = Math.max(1, Math.min(20, +out.textContent + +b.dataset.step)); };
    });
    function submit(declined) {
      var p = {
        slug: W.slug, name: f.name.value.trim(), phone: f.phone.value.trim(), party: declined ? 0 : +out.textContent,
        events: declined ? [] : [].slice.call(f.querySelectorAll('input[name=ev]:checked')).map(function (i) { return i.value; }),
        message: f.message.value.trim(), declined: declined, invitedAs: guest, lang: lang, at: new Date().toISOString()
      };
      err.textContent = '';
      if (!p.name) { err.textContent = u('needName'); f.name.focus(); return; }
      if (!declined && !p.events.length) { err.textContent = u('needFn'); return; }
      var btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = u('sending');
      var r = W.rsvp || {}, finish = function () { p.done = true; set('rsvp', JSON.stringify(p)); showRsvp('thanks', p); if (!declined) { petals(60, false); var bx = document.getElementById('rsvp-box').getBoundingClientRect(); sparks(bx.left + bx.width / 2, bx.top + 60, 30); } };
      if (r.endpoint) {
        // Google Apps Script / Formspree style endpoint. no-cors: we can't read the reply, so assume delivered.
        fetch(r.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) })
          .then(finish, function () { open(wa(r.whatsapp, rsvpText(p)), '_blank'); finish(); });
      } else {
        if (r.whatsapp) open(wa(r.whatsapp, rsvpText(p)), '_blank');
        finish();
      }
    }
    f.onsubmit = function (e) { e.preventDefault(); submit(false); };
    f.querySelector('#decline').onclick = function () { submit(true); };
  }

  function downloadIcs(ev) {
    var f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var x = function (s) { return String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//welcometo.wedding//EN', 'BEGIN:VEVENT',
      'UID:' + W.slug + '-' + ev.id + '@welcometo.wedding', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(new Date(ev.start)), 'DTEND:' + f(endOf(ev)),
      'SUMMARY:' + x(t(ev.name) + ' – ' + t(bride.name) + ' & ' + t(groom.name)), 'LOCATION:' + x(t(ev.venue) + ', ' + t(ev.address)),
      'DESCRIPTION:' + x(location.origin + location.pathname), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = W.slug + '-' + ev.id + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function share() {
    var url = location.origin + location.pathname, text = t(bride.name) + ' & ' + t(groom.name) + ' — ' + fmt(mainDate, { day: 'numeric', month: 'long', year: 'numeric' });
    if (navigator.share) navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
    else open(wa('', text + '\n' + url), '_blank');
  }

  var audio;
  function toggleMusic() {
    if (!audio) { audio = new Audio(W.music); audio.loop = true; }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    var b = document.getElementById('music-btn'); if (b) b.setAttribute('aria-pressed', audio.paused ? 'false' : 'true');
  }

  var PETALS = { royal: ['#e0533f', '#b3122e', '#f0d58c'], marigold: ['#f59e0b', '#fb923c', '#c2185b', '#facc15'], ivory: ['#e8b4ad', '#f3d9cf', '#c9d6c0'], temple: ['#fffdf5', '#fff7e0', '#f2a900'] }[W.theme] || ['#e8b4ad'];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var petalBox;
  function petals(n, loop) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!petalBox) { petalBox = document.createElement('div'); petalBox.className = 'petals'; petalBox.setAttribute('aria-hidden', 'true'); document.body.appendChild(petalBox); }
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span'), dur = (loop ? 9 : 4) + Math.random() * (loop ? 8 : 3);
      p.className = 'petal' + (loop ? ' loop' : '');
      p.style.background = PETALS[Math.floor(Math.random() * PETALS.length)];
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = dur + 's';
      p.style.animationDelay = (loop ? Math.random() * 12 : Math.random() * 1.2) + 's';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.transform = 'scale(' + (.6 + Math.random() * .7) + ')';
      if (!loop) p.addEventListener('animationend', function () { this.remove(); });
      petalBox.appendChild(p);
    }
  }

  /* ---------- motion ---------- */
  function dust(n) {
    var s = '<div class="dust" aria-hidden="true">';
    for (var i = 0; i < n; i++) s += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (3 + Math.random() * 4).toFixed(1) + 's;--dl:' + (Math.random() * 5).toFixed(1) + 's"></i>';
    return s + '</div>';
  }
  function motion() {
    // stagger the hero, let headings and story reveal on scroll, prepare SVGs to draw themselves
    [].forEach.call(root.querySelectorAll('.hero-in > *'), function (el, i) { el.style.setProperty('--i', i); });
    root.querySelectorAll('.sec .kicker, .sec .h2, .sec .lead').forEach(function (el) { el.classList.add('reveal'); });
    root.querySelectorAll('.hero-art .arch *, .temple-art *, .divider svg *').forEach(function (el) { el.setAttribute('pathLength', '1'); });
  }
  function sparks(x, y, n) {
    if (reduced) return;
    for (var i = 0; i < n; i++) {
      var sp = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      sp.className = 'spark'; sp.style.left = x + 'px'; sp.style.top = y + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); sp.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
      sp.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      sp.addEventListener('animationend', function () { this.remove(); });
      document.body.appendChild(sp);
    }
  }
  function scrollFx() {
    var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    var ticking = false;
    function update() {
      ticking = false;
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0).toFixed(4) + ')';
      var art = root.querySelector('.hero-art'), hero = root.querySelector('.hero');
      if (art && hero && scrollY < hero.offsetHeight) art.style.transform = 'translateY(' + (scrollY * 0.3).toFixed(1) + 'px)';
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
  function trail() {
    // gold sparkle trail for mouse users
    if (!matchMedia('(pointer: fine)').matches) return;
    var lastT = 0;
    addEventListener('pointermove', function (e) {
      var now = performance.now(); if (now - lastT < 45) return; lastT = now;
      var sp = document.createElement('i'); sp.className = 'spark trail';
      sp.style.left = e.clientX + 'px'; sp.style.top = e.clientY + 'px';
      sp.style.setProperty('--dx', (Math.random() * 30 - 15).toFixed(0) + 'px'); sp.style.setProperty('--dy', (20 + Math.random() * 30).toFixed(0) + 'px');
      sp.addEventListener('animationend', function () { this.remove(); });
      document.body.appendChild(sp);
    }, { passive: true });
  }

  function intro() {
    if (params.has('skip')) return start();
    if (FX && T) {
      return FX.intro({
        guest: guest, dear: u('dear'), invitedTo: u('invitedTo'), ring: u('ring'), skip: u('skipIntro'),
        blessing: t(W.blessing), names: t(bride.name) + ' & ' + t(groom.name),
        date: fmt(mainDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' \u00b7 ' + t(W.city),
        svg: T.svg(templeId, 'tfx-svg'), done: start
      });
    }
    var el = document.createElement('div');
    el.className = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', u('tap'));
    el.innerHTML = (guest ? '<p class="intro-dear">' + u('dear') + ' <b>' + esc(guest) + '</b>,<br>' + u('invited') + '</p>' : '') +
      '<button class="env" type="button" aria-label="' + esc(u('tap')) + '"><span class="env-back"></span>' +
      '<span class="env-card"><small>' + esc(fmt(mainDate, { day: 'numeric', month: 'long', year: 'numeric' })) + '</small><span class="script">' + te(bride.name) + ' &amp; ' + te(groom.name) + '</span><small>' + te(W.city) + '</small></span>' +
      '<span class="env-front"></span><span class="env-flap"></span><span class="env-seal">' + esc(initialsEn) + '</span></button>' +
      '<p class="intro-hint">' + u('tap') + '</p>' + dust(26);
    document.body.appendChild(el); document.body.classList.add('locked');
    var b = el.querySelector('.env'); b.focus({ preventScroll: true });
    b.onclick = function () {
      if (el.classList.contains('open')) return;
      el.classList.add('open');
      var sr = el.querySelector('.env-seal').getBoundingClientRect(); sparks(sr.left + sr.width / 2, sr.top + sr.height / 2, 36);
      if (W.music) toggleMusic();
      setTimeout(function () { el.classList.add('done'); document.body.classList.remove('locked'); start(); }, 1700);
      setTimeout(function () { el.remove(); }, 2700);
    };
  }

  function start() {
    document.body.classList.remove('pre');
    if (!reduced) { document.body.classList.add('opening'); setTimeout(function () { document.body.classList.remove('opening'); }, 6000); }
    petals(30, false); petals(W.ambientPetals == null ? 10 : W.ambientPetals, true);
  }

  /* ---------- boot ---------- */
  document.body.dataset.theme = W.theme || 'ivory';
  if (!reduced) document.body.classList.add('pre');
  var FX = W.theme === 'temple' && window.TempleFX && !reduced ? window.TempleFX : null;
  if (FX) FX.init({ petals: petals, sparks: sparks, u: u });
  root = document.getElementById('app') || document.body.appendChild(document.createElement('div'));
  render();
  if (location.hash.length > 1) {
    // content is rendered by JS, so the browser's own jump-to-anchor ran too early
    params.set('skip', '1');
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(function () { target.scrollIntoView(); });
  }
  intro();
  if (!reduced) { scrollFx(); trail(); }
})();
