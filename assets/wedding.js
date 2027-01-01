/* welcometo.wedding — wedding site engine.
 * A wedding page sets window.WEDDING (see /riddhi-yash/index.html for the full shape)
 * and loads this file. Text fields may be a plain string or {en:'…', hi:'…'}.
 * The second language is Hindi unless WEDDING.lang2 names another (mr gu bn pa ta te kn ml; text then sits under that
 * code, and /assets/langs.js must load first for the site's own words).
 * Guest links: ?to=Sharma%20Family greets the guest by name.  ?lang=hi (or the site's lang2) opens in that language.
 */
(function () {
  'use strict';
  var W = window.WEDDING;
  if (!W) return;

  var TZ = 'Asia/Kolkata';
  var AB = (window.WTW_BASE || '').replace(/\/$/, '');   // asset base ('' here, the full origin on a couple's own domain)
  var params = new URLSearchParams(location.search);
  var guest = (params.get('to') || '').trim().slice(0, 60);
  // inside a frame (the builder's preview, the homepage demo phone) links to our own site must leave the frame:
  // a new tab from the builder (so the draft stays open), the whole window from the homepage demo
  var FRAMED = false; try { FRAMED = window.top !== window; } catch (e) { FRAMED = true; }
  var OUT = !FRAMED ? '' : window.WTW_PREVIEW ? ' target="_blank" rel="noopener"' : ' target="_top"';
  // keep theme files on the guest's device (sw.js, served at /sw.js on welcometo.wedding and every couple address)
  if (!FRAMED && !window.WTW_PREVIEW && 'serviceWorker' in navigator && (/(^|\.)welcometo\.wedding$/.test(location.hostname) || window.WTW_SW_TEST)) {
    var swReg = function () { try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {} };
    if (document.readyState === 'complete') swReg(); else addEventListener('load', swReg);
  }
  // the second language: [button label, locale, font family, Google Fonts name ('' = already in the page)]
  var LANGS = { hi: ['हिंदी', 'hi-IN', 'Tiro Devanagari Hindi', ''], mr: ['मराठी', 'mr-IN', 'Tiro Devanagari Marathi', 'Tiro+Devanagari+Marathi'],
    gu: ['ગુજરાતી', 'gu-IN', 'Noto Serif Gujarati', 'Noto+Serif+Gujarati:wght@400;600'], bn: ['বাংলা', 'bn-IN', 'Tiro Bangla', 'Tiro+Bangla'],
    pa: ['ਪੰਜਾਬੀ', 'pa-IN', 'Tiro Gurmukhi', 'Tiro+Gurmukhi'], ta: ['தமிழ்', 'ta-IN', 'Tiro Tamil', 'Tiro+Tamil'], te: ['తెలుగు', 'te-IN', 'Tiro Telugu', 'Tiro+Telugu'],
    kn: ['ಕನ್ನಡ', 'kn-IN', 'Tiro Kannada', 'Tiro+Kannada'], ml: ['മലയാളം', 'ml-IN', 'Noto Serif Malayalam', 'Noto+Serif+Malayalam:wght@400;600'] };
  var L2 = LANGS[W.lang2] ? W.lang2 : 'hi';
  var lang = params.get('lang') || get('lang') || W.defaultLang || 'en';
  if (lang !== 'en' && lang !== L2) lang = 'en';
  if (L2 !== 'hi') {   // that language's font, and the script's letters in every font stack
    document.documentElement.style.setProperty('--l2f', "'" + LANGS[L2][2] + "'");
    if (!document.querySelector('link[href*="' + LANGS[L2][3].split(':')[0] + '"]')) { var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=' + LANGS[L2][3] + '&display=swap'; document.head.appendChild(fl); }
  }
  if (W.hindi === false) lang = 'en';   // English-only site
  // plain (shown as "Lite Invitation"): the free theme. Just the details on a clean page: no opening, painted scene,
  // petals, sparkles, music, RSVP, maps, countdown, family contacts or personal greeting
  var PLAIN = W.theme === 'plain';
  // the free Lite Invitation also leaves out maps, the countdown, family contacts and the personal "Dear …" greeting
  if (PLAIN) { W.music = ''; W.ambientPetals = 0; W.skipIntro = true; W.contacts = []; (W.events || []).forEach(function (e) { delete e.map; }); guest = ''; }
  var revealed = PLAIN || get('revealed') === '1';
  var root, cdTimer;

  var UI = {
    en: {
      tap: 'Tap the seal to open', dear: 'Dear', invited: 'you are warmly invited',
      together: 'Together with their families', inviteLine: 'invite you to celebrate their wedding',
      scratch: 'Scratch to reveal the date', days: 'Days', hours: 'Hours', mins: 'Minutes', secs: 'Seconds',
      married: 'Just married!', scroll: 'Scroll', nav: ['Celebrations', 'Our Story', 'Travel', 'RSVP'],
      coupleK: 'The bride & groom', coupleH: 'Two hearts, <em>one</em> journey', playK: 'Celebrate with us', playH: 'Light up <em>our</em> day', ringBell: 'Ring the temple bell',
      daughter: 'Daughter of', son: 'Son of',
      eventsK: 'Save the dates', eventsH: 'The <em>Celebrations</em>',
      eventsLead: 'All times are in Indian Standard Time (IST).',
      day: 'Day', venue: 'Venue', dress: 'Dress code', directions: 'Directions', gcal: 'Google Calendar', ics: 'Apple / Outlook',
      yourTime: 'Your local time:',
      galleryK: 'Moments', galleryH: 'Our <em>story</em> in pictures', photo: 'Photo coming soon',
      travelK: 'For our guests', travelH: 'Travel & <em>Stay</em>',
      rsvpK: 'Kindly reply', rsvpH: 'Can your <em>family</em> join us?', rsvpBy: 'Please reply by',
      name: 'Your name / family name', phone: 'Phone (WhatsApp)', party: 'How many of you are coming?',
      which: 'Which functions will you attend?', msg: 'Your blessings (optional)',
      send: 'Send RSVP', sending: 'Sending…', decline: 'Sorry, we can’t make it',
      needName: 'Please enter your name.', needFn: 'Please choose at least one function.',
      thanks: 'Thank you!', thanksYes: 'We can’t wait to celebrate with you.', thanksNo: 'We’ll miss you. Thank you for your blessings.',
      alsoWa: 'Also send on WhatsApp', change: 'Change my reply',
      contactK: 'Questions?', contactH: 'Call the <em>family</em>', call: 'Call', wa: 'WhatsApp',
      share: 'Share invite', replay: '▶ Replay the opening', made: 'Made with love on', loved: 'Loved this wedding invitation?', yours: 'Create yours for ₹999', inspired: 'Inspired by',
      music: 'Music', live: 'Happening now', next: 'Up next', past: 'Completed', liveBanner: 'is happening now', seeWhere: 'See where',
      streamK: 'Can\u2019t be there?', streamH: 'Watch it <em>live</em>', streamText: 'Join the ceremony from wherever you are.', streamBtn: 'Watch live', streamSoon: 'The live link will appear here on the day',
      wishesK: 'Blessings', wishesH: 'Blessings from our <em>families</em>', addCal: 'Add to calendar', dockEvents: 'Schedule', dockRsvp: 'RSVP', dockCall: 'Family', canJoin: 'Can <b>{g}</b> join us?', guestsN: '{n} guests', guest1: '1 guest', keep: 'Save our family’s wedding card', keepWait: 'Preparing your card…', keepDone: 'Card saved', keepFor: 'at the wedding of', keepTitle: 'Your invitation', soundOn: 'Sound on', soundOff: 'Sound off', wishPending: 'Thank you! Your blessing will appear here once the family has seen it.',
      saveCard: 'Save invitation card', youreInvited: 'You\u2019re invited',
      ring: 'Ring the bell to enter', openInvite: 'Open invitation', enterSite: 'Enter', skipIntro: 'Skip', offer: 'Tap the temple to offer flowers', invitedTo: 'you are warmly invited to the wedding of',
      waRsvp: 'RSVP for', attending: 'Attending', notAttending: 'Not attending', guests: 'Guests', fns: 'Functions'
    },
    hi: {
      loved: 'यह शादी का निमंत्रण पसंद आया?', yours: 'अपना बनाइए ₹999 में',
      tap: 'खोलने के लिए मोहर पर टैप करें', dear: 'आदरणीय', invited: 'आपको सादर आमंत्रित करते हैं',
      together: 'अपने परिवारों के साथ', inviteLine: 'अपने विवाह समारोह में आपको सादर आमंत्रित करते हैं',
      scratch: 'तारीख़ देखने के लिए खुरचें', days: 'दिन', hours: 'घंटे', mins: 'मिनट', secs: 'सेकंड',
      married: 'शुभ विवाह सम्पन्न!', scroll: 'नीचे देखें', nav: ['समारोह', 'हमारी कहानी', 'यात्रा', 'आर.एस.वी.पी.'],
      coupleK: 'वर और वधू', coupleH: 'दो दिल, <em>एक</em> सफ़र', playK: 'हमारे साथ जश्न मनाइए', playH: 'हमारे दिन को <em>रोशन</em> कीजिए', ringBell: 'मंदिर की घंटी बजाएँ',
      daughter: 'सुपुत्री', son: 'सुपुत्र',
      eventsK: 'तारीख़ें याद रखें', eventsH: 'शुभ <em>समारोह</em>',
      eventsLead: 'सभी समय भारतीय मानक समय (IST) में हैं।',
      day: 'दिन', venue: 'स्थान', dress: 'परिधान', directions: 'रास्ता देखें', gcal: 'गूगल कैलेंडर', ics: 'कैलेंडर में जोड़ें',
      yourTime: 'आपके समय अनुसार:',
      galleryK: 'यादें', galleryH: 'तस्वीरों में <em>हमारी कहानी</em>', photo: 'तस्वीर जल्द ही',
      travelK: 'मेहमानों के लिए', travelH: 'यात्रा और <em>ठहराव</em>',
      rsvpK: 'कृपया उत्तर दें', rsvpH: 'क्या आपका <em>परिवार</em> हमारे साथ होगा?', rsvpBy: 'कृपया उत्तर दें, इस तारीख़ तक:',
      name: 'आपका / परिवार का नाम', phone: 'फ़ोन (व्हाट्सऐप)', party: 'आप कितने लोग आ रहे हैं?',
      which: 'आप किन समारोहों में आएँगे?', msg: 'आपका आशीर्वाद (वैकल्पिक)',
      send: 'उत्तर भेजें', sending: 'भेजा जा रहा है…', decline: 'क्षमा करें, हम नहीं आ पाएँगे',
      needName: 'कृपया अपना नाम लिखें।', needFn: 'कृपया कम से कम एक समारोह चुनें।',
      thanks: 'धन्यवाद!', thanksYes: 'आपके साथ जश्न मनाने का इंतज़ार है।', thanksNo: 'आपकी कमी खलेगी। आशीर्वाद के लिए धन्यवाद।',
      alsoWa: 'व्हाट्सऐप पर भी भेजें', change: 'उत्तर बदलें',
      contactK: 'कोई प्रश्न?', contactH: 'परिवार से <em>संपर्क</em>', call: 'कॉल', wa: 'व्हाट्सऐप',
      share: 'निमंत्रण भेजें', replay: '▶ शुरुआत फिर देखें', made: 'प्रेम से बनाया गया', inspired: 'प्रेरणा:',
      music: 'संगीत', live: 'अभी चल रहा है', next: 'अगला समारोह', past: 'सम्पन्न', liveBanner: 'अभी चल रहा है', seeWhere: 'स्थान देखें',
      streamK: 'नहीं आ पा रहे?', streamH: '<em>लाइव</em> देखें', streamText: 'जहाँ भी हों, समारोह से जुड़ें।', streamBtn: 'लाइव देखें', streamSoon: 'लाइव लिंक समारोह के दिन यहाँ दिखेगा',
      wishesK: 'आशीर्वाद', wishesH: 'अपनों के <em>शुभ वचन</em>', addCal: 'कैलेंडर में जोड़ें', dockEvents: 'कार्यक्रम', dockRsvp: 'उत्तर दें', dockCall: 'परिवार', canJoin: 'क्या <b>{g}</b> हमारे साथ होंगे?', guestsN: '{n} मेहमान', guest1: '1 मेहमान', keep: 'परिवार का निमंत्रण कार्ड सहेजें', keepWait: 'कार्ड तैयार हो रहा है…', keepDone: 'कार्ड सहेज लिया', keepFor: 'के शुभ विवाह में', keepTitle: 'आपका निमंत्रण', soundOn: 'संगीत चालू', soundOff: 'संगीत बंद', wishPending: 'धन्यवाद! परिवार के देखने के बाद आपका आशीर्वाद यहाँ दिखेगा।',
      saveCard: 'निमंत्रण कार्ड सहेजें', youreInvited: 'आप सादर आमंत्रित हैं',
      ring: 'प्रवेश के लिए घंटी बजाएँ', openInvite: 'निमंत्रण खोलें', enterSite: 'प्रवेश करें', skipIntro: 'आगे', offer: 'पुष्प अर्पित करने के लिए मंदिर को स्पर्श करें', invitedTo: 'आपको इनके शुभ विवाह में सादर आमंत्रित करते हैं',
      waRsvp: 'आर.एस.वी.पी.', attending: 'आ रहे हैं', notAttending: 'नहीं आ पाएँगे', guests: 'मेहमान', fns: 'समारोह'
    }
  };
  if (L2 !== 'hi') UI[L2] = (window.WTW_LANGS || {})[L2] || {};   // words from /assets/langs.js; English for anything missing

  /* ---------- helpers ---------- */
  function t(v) { if (v == null) return ''; if (typeof v !== 'object') return String(v); return v[lang] || v.en || ''; }
  function u(k) { var d = UI[lang] || {}; return d[k] != null ? d[k] : UI.en[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function te(v) { return esc(t(v)); }
  function key(k) { return 'wtw:' + W.slug + ':' + k; }
  function get(k) { try { return localStorage.getItem(key(k)); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(key(k), v); } catch (e) {} }
  function locale() { return lang === 'en' ? 'en-IN' : LANGS[lang][1] + '-u-nu-latn'; }   // dates in the language, digits as 0-9
  function fmt(d, o, tz) { o = Object.assign({ timeZone: tz || TZ }, o); return new Intl.DateTimeFormat(locale(), o).format(d); }
  function time(d, tz) { return fmt(d, { hour: 'numeric', minute: '2-digit' }, tz); }
  function digits(n) { return lang !== 'en' ? n.toLocaleString(locale(), { useGrouping: false }) : String(n); }
  // an end at or before the start means it runs past midnight (sites published before the builder fixed this)
  function where(ev) { return [t(ev.venue), t(ev.address)].filter(Boolean).join(', '); }
  function endOf(ev) { var s = new Date(ev.start), e = ev.end ? new Date(ev.end) : new Date(s.getTime() + 3 * 36e5); if (e <= s) e = new Date(e.getTime() + 864e5); return e; }
  // wa.me needs the country code: a 10-digit Indian mobile (or 0 + 10 digits) gets 91
  function waNum(x) { var d = String(x || '').replace(/\D/g, ''); if (/^0[6-9]\d{9}$/.test(d)) d = d.slice(1); if (/^[6-9]\d{9}$/.test(d)) d = '91' + d; return d; }
  function wa(num, text) { return 'https://wa.me/' + waNum(num) + '?text=' + encodeURIComponent(text); }
  var localTZ = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return TZ; } })();
  var abroad = localTZ && localTZ !== TZ && localTZ !== 'Asia/Calcutta';
  var bride = W.couple.bride, groom = W.couple.groom;
  var initials = (t(bride.name).charAt(0) || '') + '&' + (t(groom.name).charAt(0) || '');
  var initialsEn = (bride.name.en || bride.name).charAt(0) + ' & ' + (groom.name.en || groom.name).charAt(0);
  var mainDate = new Date(W.date);
  // the main function for the opening card: the one at the wedding's date and time; else the wedding-day one that sounds like the
  // wedding, else the first that day (the wedding time and the function's start time are set separately in the builder)
  function mainEvent() {
    var ev = W.events || [], day = String(W.date).slice(0, 10), same = ev.filter(function (e) { return String(e.start).slice(0, 10) === day; });
    return ev.filter(function (e) { return e.start === W.date; })[0] ||
      same.filter(function (e) { return /wedding|vivah|vivaah|shaadi|shadi|phera|lagan|muhurtham|anand karaj|nikah/i.test(typeof e.name === "object" ? e.name.en : e.name); })[0] || same[0];
  }
  var NOW = params.get('now') && !isNaN(new Date(params.get('now'))) ? new Date(params.get('now')) : null;
  function now() { return NOW || new Date(); }
  function status(ev) { var n = now(), s = new Date(ev.start), e = endOf(ev); return n >= s && n <= e ? 'live' : n > e ? 'past' : 'future'; }
  function liveEvent() { for (var i = 0; i < W.events.length; i++) if (status(W.events[i]) === 'live') return W.events[i]; return null; }

  /* ---------- art ---------- */
  function mandala(cls) {
    var s = '';
    for (var i = 0; i < 12; i++) s += '<ellipse cx="50" cy="27" rx="6" ry="15" transform="rotate(' + i * 30 + ' 50 50)"/>';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + s +
      '<circle cx="50" cy="50" r="7"/><circle cx="50" cy="50" r="45" stroke-dasharray="2 5"/></svg>';
  }
  // painted frame arches (Codex image generation, assets/openings/arch-*.webp); the thin line arch stays as the fallback
  var ARCH_ART = { royal: 'royal', ivory: 'ivory', destination: 'dest', marigold: 'marigold' };
  function arch() {
    var k = ARCH_ART[W.theme];
    if (k) return '<img class="arch-art a-' + k + '" src="' + AB + '/assets/openings/arch-' + k + '.webp" alt="" aria-hidden="true" decoding="async">';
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
  // Destination Wedding: the couple picks a place (?dest=… previews another); its scene, opening walk and ritual follow
  var DESTS = ['goa', 'swiss', 'udaipur', 'kerala', 'rishikesh', 'andaman', 'mussoorie'];
  var destId = DESTS.indexOf(params.get('dest')) > -1 ? params.get('dest') : (DESTS.indexOf(W.destination) > -1 ? W.destination : 'udaipur');
  var SK = W.theme === 'destination' ? destId : W.theme;   // which living scene to show
  var templeId = T ? (T.list[params.get('temple')] ? params.get('temple') : (T.list[W.temple] ? W.temple : 'meenakshi')) : null;
  // built-in temple music only for the temples that have their own track (Kedarnath, Kashi Vishwanath); the others stay silent.
  // Music a couple picked or uploaded themselves (a file address) is never affected.
  if (W.theme === 'temple' && W.music === 'raag' && !W.raag && !(T && T.track && T.track(templeId))) W.music = '';
  function heroArt() {
    if (PLAIN) return '';
    if (W.theme === 'marigold') return arch();
    if (W.theme === 'temple' && T) return templeId === 'golden' ? toran() : bells();   // no bells at a gurdwara
    return arch();
  }

  /* ---------- sections ---------- */
  function navHtml() {
    var n = u('nav');
    return '<nav class="nav"><a class="nav-mono" href="#top" aria-label="Top">' + esc(initials) + '</a>' +
      '<div class="nav-links"><a href="#events">' + n[0] + '</a><a href="#story">' + n[1] + '</a>' +
      (W.travel && W.travel.length ? '<a href="#travel">' + n[2] + '</a>' : '') + (PLAIN ? '' : '<a href="#rsvp">' + n[3] + '</a>') + '</div>' +
      '<div class="nav-tools">' +
      (W.hindi === false ? '' : '<button class="chip" id="lang-btn" lang="' + (lang === 'en' ? L2 : 'en') + '">' + (lang === 'en' ? LANGS[L2][0] : 'English') + '</button>') + '</div></nav>';
  }

  // the living scene (tap, day / night, the theme's little ritual). With a painted opening, the first screen is already
  // the painting, so the scene gets its own section further down instead of repeating a picture straight after it
  function crestHtml() {
    return (W.theme === 'temple' && T ? '<div class="temple-crest">' + T.svg(templeId, 'temple-art') + '</div>' : '') +
      (W.theme !== 'temple' && window.LiveScene && LiveScene.scene(SK) ? '<div class="scene-crest"><img class="scene-art" src="' + LiveScene.scene(SK).base + '.webp" alt=""></div>' : '');
  }
  function bellOn() { return W.theme === 'temple' && T && templeId !== 'golden' && hasScene(); }
  function bellHtml() { return bellOn() ? '<button class="hero-bell" type="button" aria-label="' + esc(u('ringBell')) + '"><img src="' + AB + '/assets/temples/bell.webp" alt="" draggable="false"></button>' : ''; }
  function ring(v) { if (window.TempleFX && TempleFX.bell) TempleFX.bell(v); }
  // temples (not the gurdwara): the bell hangs over the date. The temple bell: a damped pendulum; tap to strike it, and it rings again as it swings fast through the bottom
  function hangBell(b) {
    if (!b) return;
    var img = b.querySelector('img'), a = 0, w = 0, raf = 0, last = 0, lastRing = 0;
    function step(t) {
      var dt = last ? Math.min(.033, (t - last) / 1000) : .016; last = t;
      w += (-28 * Math.sin(a) - 1.4 * w) * dt; a += w * dt;
      img.style.transform = 'rotate(' + (a * 57.2958).toFixed(2) + 'deg)';
      if (Math.abs(a) < .06 && Math.abs(w) > 1.6 && t - lastRing > 300) { lastRing = t; ring(Math.min(.18, .03 + Math.abs(w) * .025)); }
      if (Math.abs(a) > .002 || Math.abs(w) > .01) raf = requestAnimationFrame(step); else { raf = 0; last = 0; img.style.transform = ''; }
    }
    function kick(v) { w += v; if (!raf) raf = requestAnimationFrame(step); }
    b.onclick = function (e) { var r = b.getBoundingClientRect(); kick(((e.clientX || r.left) < r.left + r.width / 2 ? 1 : -1) * (reduced ? 0 : 3.4)); ring(.17); lastRing = performance.now(); };
    if (!reduced) setTimeout(function () { kick(.9); }, 1400);
  }
  function playHtml() {
    if (bellOn()) return '';
    var c = hasScene() ? crestHtml() : ''; if (!c) return '';
    return '<section class="sec play" id="play"><div class="wrap"><p class="kicker">' + u('playK') + '</p><h2 class="h2">' + u('playH') + '</h2>' + c + '</div></section>';
  }
  function heroHtml() {
    var d = mainDate;
    return '<header class="hero" id="top"><div class="hero-art">' + heroArt() + (PLAIN ? '' : dust(18)) + '</div><div class="hero-in">' +
      (hasScene() ? '' : crestHtml()) +
      (W.blessing ? '<p class="blessing">' + te(W.blessing) + '</p>' : '') +
      (guest ? '<p class="dear">' + u('dear') + ' <b>' + esc(guest) + '</b>,</p>' : '') +
      '<p class="kicker">' + u('together') + '</p>' +
      '<h1 class="names"><span>' + te(bride.name) + '</span><span class="amp">&amp;</span><span>' + te(groom.name) + '</span></h1>' +
      '<p class="invite-line">' + u('inviteLine') + '</p>' +
      '<p class="date-line">' + esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + ' \u00b7 ' + te(W.city).split(',')[0] + '</p>' +
      bellHtml() +
      '<div class="scratch-wrap' + (revealed ? ' done' : '') + '"><div class="scratch-date" aria-label="' + esc(fmt(d, { dateStyle: 'full' })) + '">' +
      '<span class="sd-day">' + fmt(d, { day: 'numeric' }) + '</span><span class="sd-month">' + fmt(d, { month: 'long', year: 'numeric' }) + '</span>' +
      '<span class="sd-wk">' + fmt(d, { weekday: 'long' }) + '</span></div>' +
      (revealed ? '' : '<canvas class="scratch" tabindex="0" aria-hidden="true" title="' + esc(u('scratch')) + '"></canvas><span class="scratch-hint" aria-hidden="true"></span>') + '</div>' +
      '<p class="city">' + te(W.city) + '</p>' +
      (PLAIN ? '' : '<div class="countdown" id="countdown" aria-live="off"></div>') +
      (liveEvent() ? '<a class="live-pill" href="#events"><i></i>' + te(liveEvent().name) + ' ' + u('liveBanner') + ' \u00b7 ' + u('seeWhere') + ' \u2192</a>' : '') +
      '<a class="scroll-cue" href="#events">' + u('scroll') + '</a></div>' +
      (W.theme !== 'ivory' && W.theme !== 'destination' && !(W.theme === 'temple' && templeId === 'golden') && !PLAIN ? '<div class="diyas" aria-hidden="true"><i class="diya"></i><i class="diya"></i><i class="diya"></i><i class="diya"></i></div>' : '') + '</header>';
  }

  function personHtml(p, rel) {
    var img = p.photo ? '<img src="' + esc(p.photo) + '" alt="' + te(p.name) + '" loading="lazy">' : '<div class="ph mono"><i aria-hidden="true">' + mandala() + '</i><b>' + esc(t(p.name).charAt(0)) + '</b></div>';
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
      '&dates=' + f(new Date(ev.start)) + '/' + f(endOf(ev)) + '&location=' + encodeURIComponent(where(ev)) +
      '&details=' + encodeURIComponent(location.origin + location.pathname);
  }

  function eventsHtml() {
    var dayKey = function (d) { return fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }); };
    var days = [];
    var nextId = null;
    W.events.some(function (ev) { if (status(ev) === 'future') { nextId = ev.id; return true; } return false; });
    var cards = W.events.map(function (ev, i) {
      var s = new Date(ev.start), e = endOf(ev), k = dayKey(s), st = status(ev);
      var badge = st === 'live' ? '<span class="ev-badge live"><i></i>' + u('live') + '</span>' : st === 'past' ? '<span class="ev-badge past">\u2713 ' + u('past') + '</span>' : ev.id === nextId ? '<span class="ev-badge next">' + u('next') + '</span>' : '';
      var firstOfDay = days.indexOf(k) < 0;
      if (firstOfDay) days.push(k);
      var day = u('day') + ' ' + digits(days.indexOf(k) + 1) + ' · ' + fmt(s, { weekday: 'long' });
      var chapter = W.theme === 'temple' && firstOfDay ? '<p class="walk-day ev-kicker">' + day + '</p>' : '';
      var local = abroad ? '<p class="ev-local">' + u('yourTime') + ' ' + esc(fmt(s, { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }, localTZ)) + '</p>' : '';
      return chapter + '<article class="event reveal ' + st + '" style="--ev:' + esc(ev.color || 'var(--accent)') + '">' +
        '<div class="ev-date"><b>' + fmt(s, { day: 'numeric' }) + '</b><span>' + fmt(s, { month: 'short' }) + '</span></div><div>' +
        (W.theme === 'temple' ? '' : '<p class="ev-kicker">' + day + '</p>') +
        '<h3>' + te(ev.name) + badge + '</h3><div class="ev-meta">' +
        '<p class="ev-time">' + esc(time(s)) + ' – ' + esc(time(e)) + (abroad ? ' <small>IST</small>' : '') + '</p>' + local +
        (t(ev.venue) ? '<p><span class="lbl">' + u('venue') + '</span>' + te(ev.venue) + (ev.address ? ', ' + te(ev.address) : '') + '</p>' : '') +   // no venue yet: no empty "Venue" line
        (ev.dress ? '<p><span class="lbl">' + u('dress') + '</span>' + (ev.dressColors || []).map(function (c) { return '<i class="swatch" style="background:' + esc(c) + '"></i>'; }).join('') + ' ' + te(ev.dress) + '</p>' : '') +
        (ev.note ? '<p class="ev-note">' + te(ev.note) + '</p>' : '') + '</div>' +
        '<div class="ev-actions">' + (ev.map && (t(ev.venue) || !/maps\.google\.com\/\?q=/.test(ev.map)) ? '<a class="chip pri" target="_blank" rel="noopener" href="' + esc(ev.map) + '">↗ ' + u('directions') + '</a>' : '') +
        '<details class="cal"><summary class="chip">+ ' + u('addCal') + '</summary><div class="cal-menu">' +
        '<a class="chip" target="_blank" rel="noopener" href="' + esc(gcalUrl(ev)) + '">' + u('gcal') + '</a>' +
        '<button class="chip" data-ics="' + i + '">' + u('ics') + '</button></div></details></div></div></article>';
    });
    return '<section class="sec" id="events"><div class="wrap"><p class="kicker">' + u('eventsK') + '</p><h2 class="h2">' + u('eventsH') + '</h2>' +
      '<div class="events watch">' + cards.join('') + '</div>' + streamHtml() + '</div></section>';
  }

  function streamHtml() {
    if (!W.livestream) return '';
    var ls = W.livestream, on = !!liveEvent(), url = ls.url;
    if (!url) return '<p class="stream-quiet">\uD83D\uDCFA ' + u('streamSoon') + '</p>';
    return '<div class="stream reveal' + (on && url ? ' on' : '') + '"><div class="stream-ic" aria-hidden="true">' + (on && url ? '<i></i>LIVE' : '\u25B6') + '</div><div>' +
      '<p class="kicker">' + u('streamK') + '</p><h3 class="stream-h">' + u('streamH') + '</h3><p>' + (ls.text ? te(ls.text) : u('streamText')) + '</p>' +
      (url ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(url) + '">' + u('streamBtn') + '</a>' : '<p class="stream-soon">' + u('streamSoon') + '</p>') + '</div></div>';
  }

  function galleryHtml() {
    if (!W.gallery || !W.gallery.length) return '';
    // until the couple adds photos, each frame shows a slowly panning close-up of the theme's painted scene
    var art = W.theme === 'temple' && T ? AB + '/assets/temples/' + templeId : (window.LiveScene && LiveScene.scene(SK) ? LiveScene.scene(SK).base : '');
    var views = W.theme === 'ivory' ? [['18% 10%', 2.6], ['84% 88%', 2.8], ['55% 4%', 2.4], ['12% 90%', 2.7]] : [['30% 40%', 2.4], ['70% 30%', 2.8], ['50% 70%', 2.2], ['20% 75%', 2.6], ['80% 65%', 2.5]];
    var figs = W.gallery.map(function (g, i) {
      var v = views[i % views.length];
      var inner = g.src ? '<img src="' + esc(g.src) + '" alt="' + te(g.caption) + '" loading="lazy">' :
        art ? '<div class="ph vignette" style="--img:url(' + art + (i % 2 ? '-night' : '') + '.webp);--pos:' + v[0] + ';--z:' + v[1] + '" role="img" aria-label="' + te(g.caption) + '"></div>' :
        '<div class="ph">' + mandala() + '<span>' + u('photo') + '</span></div>';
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
    return '<section class="sec alt" id="rsvp"><div class="wrap"><p class="kicker">' + u('rsvpK') + '</p><h2 class="h2">' + (guest ? u('canJoin').replace('{g}', esc(guest)).replace('<b>', '<em>').replace('</b>', '</em>') : u('rsvpH')) + '</h2>' +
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
      (!p.declined && p.events && p.events.length ? '<ul class="rsvp-sum">' + W.events.filter(function (e) { return p.events.indexOf(e.id) > -1; }).map(function (e) {
        return '<li><b>' + te(e.name) + '</b><span>' + esc(fmt(new Date(e.start), { weekday: 'short', day: 'numeric', month: 'short' })) + ' \u00b7 ' + (+p.party === 1 ? u('guest1') : u('guestsN').replace('{n}', digits(p.party))) + '</span></li>'; }).join('') + '</ul>' : '') +
      (p.message && W.rsvp && W.rsvp.endpoint ? '<p class="wish-note">' + u('wishPending') + '</p>' : '') +
      (!p.declined ? '<button class="btn keep-btn" type="button" id="keep-card">\u2728 ' + u('keep') + '</button>' : '') +
      '<div class="rsvp-actions">' + (W.rsvp && W.rsvp.whatsapp ? '<a class="btn ghost" target="_blank" rel="noopener" href="' + esc(wa(W.rsvp.whatsapp, rsvpText(p))) + '">' + u('alsoWa') + '</a>' : '') +
      '<button class="linkbtn" type="button" id="rsvp-change">' + u('change') + '</button></div></div>';
  }

  var fetchedWishes = null;
  function wishList() {
    var mine = savedRsvp(), list = (fetchedWishes || []).concat(W.wishes || []);
    if (mine && mine.message && !(W.rsvp && W.rsvp.endpoint)) list.unshift({ name: mine.name, text: mine.message });
    return list;
  }
  function wishesHtml() {
    var list = wishList();
    if (!list.length) return '';
    var card = function (w) { return '<figure class="wish"><blockquote>\u201C' + te(w.text) + '\u201D</blockquote><figcaption>\u2014 ' + te(w.name) + '</figcaption></figure>'; };
    var half = Math.ceil(list.length / 2), rows = [list.slice(0, half), list.slice(half)].filter(function (r) { return r.length; });
    return '<section class="sec" id="wishes"><div class="wrap"><p class="kicker">' + u('wishesK') + '</p><h2 class="h2">' + u('wishesH') + '</h2></div>' +
      '<div class="wishes">' + rows.map(function (r, i) {
        var inner = r.map(card).join('');
        return '<div class="wish-row' + (i ? ' rev' : '') + '" style="--n:' + r.length + '"><div class="wish-track">' + inner + inner + '</div></div>';
      }).join('') + '</div></section>';
  }
  function loadWishes() {
    var ep = W.rsvp && W.rsvp.endpoint;
    if (!ep || fetchedWishes) return;
    fetchedWishes = [];
    fetch(ep + (ep.indexOf('?') > -1 ? '&' : '?') + 'wishes=1&slug=' + encodeURIComponent(W.slug))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && Array.isArray(d.wishes) && d.wishes.length) { fetchedWishes = d.wishes.slice(0, 40); var y = scrollY; render(); if (document.querySelector('.scene-top')) scene(true, true); scrollTo(0, y); } })
      .catch(function () {});
  }

  function refreshWishes() {
    if (PLAIN) return;
    var tmp = document.createElement('div'); tmp.innerHTML = wishesHtml();
    var node = tmp.firstChild, old = document.getElementById('wishes');
    if (!node) return;
    if (old) old.replaceWith(node); else document.getElementById('rsvp').insertAdjacentElement('afterend', node);
    if (W.theme === 'temple') templeScrollJourney();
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
      '<div class="foot-actions"><button class="btn ghost" id="share-btn">' + u('share') + '</button>' +
      (window.WTW_PREVIEW || PLAIN ? '' : '<button class="btn ghost" id="replay-btn" type="button">' + u('replay') + '</button>') +
      (W.cardImage ? '<a class="btn ghost" href="' + esc(W.cardImage) + '" download="' + esc(W.slug) + '-invitation.jpg">' + u('saveCard') + '</a>' : '') + '</div>' +
      (track() && track().credit ? '<p class="credit">\u266A ' + esc(track().credit) + (track().licenseUrl ? ' \u00B7 <a href="' + esc(track().licenseUrl) + '" target="_blank" rel="noopener">' + esc(track().license) + '</a>' : '') + '</p>' : '') +
      '<p class="made">' + u('made') + ' <a href="' + (AB || '') + '/"' + OUT + '><img class="made-logo" src="' + AB + '/assets/brand/logo.svg" alt="" width="18" height="18">Welcome To Wedding</a></p></footer>' +
      (window.WTW_PREVIEW ? '' : '<div class="wtw-cta"><span>' + u('loved') + '</span> <a href="https://welcometo.wedding/create/?ref=' + encodeURIComponent(W.slug || '') + '"' + OUT + '>' + u('yours') + ' →</a></div>');
  }

  /* ---------- behaviour ---------- */
  function render() {
    document.documentElement.lang = lang;
    clearInterval(cdTimer);
    root.innerHTML = navHtml() + '<main>' + heroHtml() + eventsHtml() + coupleHtml() + galleryHtml() + travelHtml() + playHtml() + (PLAIN ? '' : rsvpHtml() + wishesHtml()) + contactsHtml() + '</main>' + footHtml();
    countdown();
    if (!revealed) scratch(root.querySelector('.scratch'));
    if (!PLAIN) { var prev = savedRsvp(); showRsvp(prev && prev.done ? 'thanks' : 'form', prev); }   // Lite Invitation has no RSVP
    motion();
    if (FX) FX.decorate(root);
    hangBell(root.querySelector('.hero-bell'));
    var sc = root.querySelector('.scene-crest');
    if (sc && !reduced) window.LiveScene.mount(sc, LiveScene.scene(SK), { petals: petals, sparks: sparks });
    if (W.theme === 'temple') templeScrollJourney(); else observe();
    if (root.querySelector('#lang-btn')) root.querySelector('#lang-btn').onclick = function () { lang = lang === 'en' ? L2 : 'en'; set('lang', lang); var y = scrollY; render(); if (document.querySelector('.scene-top')) scene(true, true); scrollTo(0, y); var dk = document.querySelector('.dock'); if (dk) dk.relabel(); };
    root.querySelector('#share-btn').onclick = share;
    var rb = root.querySelector('#replay-btn');
    if (rb) rb.onclick = function () { var q = new URLSearchParams(location.search); q.set('intro', '1'); q.delete('skip'); location.href = location.pathname + '?' + q.toString(); };
    root.querySelectorAll('[data-ics]').forEach(function (b) { b.onclick = function () { downloadIcs(W.events[+b.dataset.ics]); }; });
    loadWishes();
  }

  function countdown() {
    var el = document.getElementById('countdown'), keys = ['days', 'hours', 'mins'], last = [];
    if (!el) return;
    el.innerHTML = keys.map(function (k) { return '<div><span class="num"></span><small>' + u(k) + '</small></div>'; }).join('');
    var nums = el.querySelectorAll('.num');
    function tick() {
      var d = mainDate - new Date();
      if (d <= 0) { el.innerHTML = '<div style="font-size:1.6rem">' + u('married') + '</div>'; clearInterval(cdTimer); return; }
      [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60].forEach(function (v, i) {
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
    var cs = getComputedStyle(W.theme === 'temple' ? c : document.body), a = cs.getPropertyValue('--accent').trim(), a2 = cs.getPropertyValue('--accent2').trim();
    var g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, a); g.addColorStop(.5, a2); g.addColorStop(1, a);
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.globalAlpha = .18; ctx.fillStyle = '#fff';
    for (var i = 0; i < 160; i++) ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.5, 1.5);
    ctx.globalAlpha = 1; ctx.fillStyle = cs.getPropertyValue('--btn-ink').trim() || '#fff';
    ctx.font = '400 13px ' + cs.getPropertyValue('--sans'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦  ' + u('scratch') + '  ✦', r.width / 2, r.height / 2);
    ctx.globalCompositeOperation = 'destination-out';
    // painted foil (Codex image generation) replaces the plain gradient once it has loaded, if nobody has scratched yet
    var FOIL = { royal: ['royal', '#4a0d16'], temple: ['royal', '#4a0d16'], marigold: ['marigold', '#fff'], ivory: ['ivory', '#6e3a40'], destination: ['dest', '#5a3a14'] }[W.theme];
    if (FOIL) {
      var fi = new Image(); fi.crossOrigin = 'anonymous'; fi.decoding = 'async';
      fi.onload = function () {
        if (moves || !c.isConnected) return;
        ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, r.width, r.height);
        var s = Math.max(r.width / fi.width, r.height / fi.height), w = fi.width * s, h = fi.height * s;
        ctx.drawImage(fi, (r.width - w) / 2, (r.height - h) / 2, w, h);
        ctx.fillStyle = FOIL[1]; ctx.shadowColor = FOIL[1] === '#fff' ? 'rgba(90,20,0,.55)' : 'rgba(255,255,255,.55)'; ctx.shadowOffsetY = FOIL[1] === '#fff' ? 1 : 1; ctx.shadowBlur = 2;
        ctx.font = '500 13px ' + cs.getPropertyValue('--sans'); ctx.fillText('✦  ' + u('scratch') + '  ✦', r.width / 2, r.height / 2);
        ctx.shadowColor = 'transparent'; ctx.globalCompositeOperation = 'destination-out';
      };
      fi.src = AB + '/assets/openings/foil-' + FOIL[0] + '.webp';
    }
    function pt(e) { var b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function scrape(e) {
      var p = pt(e); ctx.beginPath(); ctx.arc(p[0], p[1], 24, 0, Math.PI * 2); ctx.fill();
      if (++moves % 8 === 0 && cleared() > .45) done();
    }
    function cleared() {
      var d; try { d = ctx.getImageData(0, 0, c.width, c.height).data; } catch (e) { return moves > 40 ? 1 : 0; }
      var clear = 0, n = 0;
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
    if (view === 'thanks') {
      box.innerHTML = thanksHtml(prev); box.querySelector('#rsvp-change').onclick = function () { showRsvp('form', prev); };
      var kb = box.querySelector('#keep-card'); if (kb) { var card = keepsake(prev); card.then(function (b) { card.value = b || false; }, function () { card.value = false; }); kb.onclick = function () { saveKeepsake(card, prev, kb); }; }
      return;
    }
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
      var r = W.rsvp || {}, finish = function () { if (window.wtwTrack) wtwTrack(declined ? 'rsvp_no' : 'rsvp_yes'); p.done = true; set('rsvp', JSON.stringify(p)); showRsvp('thanks', p); if (p.message && !r.endpoint) refreshWishes(); if (!declined) { petals(60, false); var bx = document.getElementById('rsvp-box').getBoundingClientRect(); sparks(bx.left + bx.width / 2, bx.top + 60, 30); } };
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
      'SUMMARY:' + x(t(ev.name) + ' – ' + t(bride.name) + ' & ' + t(groom.name)), 'LOCATION:' + x(where(ev)),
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

  var audio, fab;
  // temple sites with `music: 'raag'` play the temple's real recording (veena for the South, santoor for the North);
  // `music: 'synth'` always uses the composed raag; any other value is the URL of your own song
  function track() { return W.theme === 'temple' && W.music === 'raag' && !W.raag && window.TEMPLES && window.TEMPLES.track ? window.TEMPLES.track(templeId) : null; }
  function synth() { return (W.music === 'raag' || W.music === 'synth') && !track(); }
  function musicOn() { return synth() ? !!(window.Raag && window.Raag.playing) : !!(audio && !audio.paused); }
  var fadeT;
  function fadeTo(v, done) {
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      var d = v - audio.volume, s = Math.sign(d) * Math.min(Math.abs(d), .06);
      audio.volume = Math.max(0, Math.min(1, audio.volume + s));
      if (Math.abs(d) < .01) { clearInterval(fadeT); if (done) done(); }
    }, 60);
  }
  function toggleMusic(force) {
    var want = typeof force === 'boolean' ? force : !musicOn(), tr = track();
    if (synth()) { if (window.Raag) { if (want) { window.Raag.start(preset()); caption(); } else window.Raag.stop(); } }
    else {
      if (!audio) {
        audio = new Audio(tr ? tr.src : W.music); audio.loop = true; audio.preload = 'auto';
        // if the recording can't load, fall back to the composed raag so guests still hear music
        if (tr) audio.onerror = function () { W.music = 'synth'; audio = null; if (want && window.Raag) { window.Raag.start(preset()); caption(); } };
      }
      if (want) { audio.volume = 0; audio.play().then(function () { fadeTo(.9); if (tr) caption(); }).catch(function () {}); }
      else fadeTo(0, function () { audio.pause(); });
    }
    if (fab) {
      fab.setAttribute('aria-pressed', want ? 'true' : 'false'); fab.classList.toggle('on', want);
      fab.querySelector('.fab-lbl').textContent = u(want ? 'soundOn' : 'soundOff'); fab.setAttribute('aria-label', u(want ? 'soundOn' : 'soundOff'));
      fab.classList.add('say'); clearTimeout(fab.sayT); fab.sayT = setTimeout(function () { fab.classList.remove('say'); }, 2400);
    }
  }
  // which raag: an explicit `raag:` in the config, else the chosen temple's, else Bhoopali
  function preset() { return W.raag || (W.theme === 'temple' && templeId) || 'bhoopali'; }
  var captioned = false;
  function caption() {
    var tr = track(), R = window.Raag && window.Raag.PRESETS[preset()];
    if (captioned || !(tr || R)) return; captioned = true;
    var c = document.createElement('div'); c.className = 'music-cap'; c.setAttribute('role', 'status');
    c.innerHTML = tr ? '<b>\u266A ' + te(tr.title) + '</b><span>' + te(tr.by) + '</span>' : '<b>\u266A ' + te(R.name) + '</b><span>' + te(R.inst) + '</span>';
    document.body.appendChild(c);
    setTimeout(function () { c.classList.add('out'); }, 5200);
    setTimeout(function () { c.remove(); }, 6200);
  }
  function musicFab() {
    if (!W.music || fab) return;
    fab = document.createElement('button'); fab.type = 'button'; fab.className = 'music-fab'; fab.setAttribute('aria-pressed', 'false');
    fab.setAttribute('aria-label', u('music'));
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="w1" d="M15.5 9a4 4 0 0 1 0 6"/><path class="w2" d="M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span class="fab-lbl"></span>';
    fab.onclick = function () { toggleMusic(); };
    document.body.appendChild(fab);
  }

  var PETALS = { royal: ['#e0533f', '#b3122e', '#f0d58c'], marigold: ['#f59e0b', '#fb923c', '#c2185b', '#facc15'], ivory: ['#e8b4ad', '#f3d9cf', '#c9d6c0'], destination: { goa: ['#ffffff', '#f59e0b', '#fb7185'], swiss: ['#ffffff', '#f9c6d0', '#e11d48'], udaipur: ['#f59e0b', '#e0533f', '#fff3d6'], kerala: ['#ffffff', '#f2b51c', '#e07a2a'], rishikesh: ['#f59e0b', '#fb923c', '#fff3d6'], andaman: ['#ffffff', '#fde68a', '#f9a8d4'], mussoorie: ['#ffffff', '#f9c6d0', '#d4e4d0'] }[destId], temple: ['#fffdf5', '#fff7e0', '#f2a900'] }[W.theme] || ['#e8b4ad'];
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
    if (PLAIN) return '';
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
  // Each section carries its own length of brass inlay. Only the section under
  // the reading line needs a new transform. The same frame updates the dock.
  var disposeTempleJourney, measureTempleJourney;
  function templeScrollJourney() {
    if (disposeTempleJourney) disposeTempleJourney();
    var motionOK = matchMedia('(prefers-reduced-motion: no-preference)');
    var io, sizes, frame = 0, readingLine, dockLine, dockEl, dockOn;
    var stops = [], hero = root.querySelector('.hero');
    var animated = !!(window.IntersectionObserver && window.ResizeObserver);
    var lamp = '<svg viewBox="0 0 100 72" focusable="false" aria-hidden="true">' +
      '<g fill="none" stroke="currentColor" stroke-width=".85">' +
      '<path d="M5 61h90M14 56h72M25 52V31Q25 14 50 3Q75 14 75 31v21M30 52V32Q30 18 50 9Q70 18 70 32v20M20 52h60M39 48h22"/>' +
      '<path d="m25 52-9 9m59-9 9 9M38 57h24M44 65h12"/>' +
      '</g><path fill="#d6a257" d="M39 40q11 4 22 0-3 8-11 8t-11-8Z"/>' +
      '<g class="walk-flame"><path fill="#ffc765" d="M50 39c-9-3 1-12 0-18 9 9 7 16 0 18Z"/>' +
      '<path fill="#fff1c7" d="M50 39q-3-3 2-9 3 7-2 9Z"/></g></svg>';
    if (templeId === 'golden') {
      lamp = '<svg viewBox="0 0 100 72" focusable="false" aria-hidden="true"><path fill="none" stroke="currentColor" d="M5 62h90M16 57h68M23 56V32Q23 18 50 4Q77 18 77 32v24M28 56V32Q28 21 50 10Q72 21 72 32v24M50 10v13m-9 7 9-7 9 7-3 16H44Z"/><path class="walk-flame" fill="#ffda8e" d="M44 31h12l-2 12h-8Z"/></svg>';
    }
    // A single light sits at the same viewport coordinate as the filled rail tip.
    var traveller = document.createElement('span');
    traveller.className = 'walk-traveller';
    traveller.setAttribute('aria-hidden', 'true');
    root.appendChild(traveller);
    var painting = document.createElement('div');
    painting.className = 'walk-painting';
    painting.setAttribute('aria-hidden', 'true');
    hero.prepend(painting);
    var heroTop, heroHeight, lastApproach, lightOn, lightY, maxScroll, endGap;
    var cards = Array.from(root.querySelectorAll('.event'), function (el) { return { el: el }; });
    root.classList.toggle('walk-lanterns', templeId === 'golden');
    root.querySelectorAll('main > .sec, .foot').forEach(function (section) {
      if (!section.querySelector('.walk-rail')) {
        section.insertAdjacentHTML('afterbegin', '<div class="walk-rail" aria-hidden="true"><i></i></div>' +
          '<div class="walk-threshold" aria-hidden="true"><div class="walk-window">' + lamp + '</div></div>');
      }
      // The final niche looks back onto the painting through two brass screens.
      var screens = null;
      if (section.classList.contains('foot')) {
        var niche = section.querySelector('.walk-window');
        if (!niche.querySelector('.walk-screen')) {
          niche.insertAdjacentHTML('afterbegin', '<i class="walk-screen"></i><i class="walk-screen"></i>');
        }
        screens = niche.querySelectorAll('.walk-screen');
        if (!niche.parentNode.querySelector('.walk-petals')) {
          niche.insertAdjacentHTML('afterend', '<span class="walk-petals"><i></i><i></i><i></i><i></i><i></i></span>');
        }
      }
      stops.push({ section: section, fill: section.querySelector('.walk-rail i'), screens: screens, niche: niche });
    });

    if (animated) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('walk-lit');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -24% 0px' });
      root.querySelectorAll('.walk-threshold, .event, .walk-day').forEach(function (el) { io.observe(el); });
    }
    function unit(n) { return Math.max(0, Math.min(1, n)); }
    function paint() {
      frame = 0;
      var y = window.scrollY, past = y > dockLine;
      if (dockEl && past !== dockOn) {
        dockOn = past;
        dockEl.classList.toggle('on', past);
        if (petalBox) petalBox.classList.toggle('calm', past);
      }
      if (!animated || !motionOK.matches) return;
      var approach = unit((y - heroTop) / heroHeight);
      if (lastApproach !== approach) {
        lastApproach = approach;
        painting.style.transform = 'translateY(' + (-3 * approach).toFixed(2) + '%) scale(' + (1 + .22 * approach).toFixed(4) + ')';
      }
      // A tall preview may run out of scroll before the rail ends. Let the light
      // leave its reading line over the final half-screen and reach the sill.
      var tip = readingLine + endGap * unit(1 - (maxScroll - y) / readingLine);
      var line = y + tip, end = stops[stops.length - 1];
      if (lightY !== tip) {
        traveller.style.transform = 'translateY(' + tip.toFixed(1) + 'px)';
        lightY = tip;
      }
      var on = line >= stops[0].top && line < end.top + end.height;
      if (on !== lightOn) {
        traveller.style.opacity = on ? '1' : '0';
        lightOn = on;
      }
      cards.forEach(function (card) {
        var lit = Math.abs(card.center - line) <= card.range;
        if (lit !== card.lit) {
          card.lit = lit;
          card.el.classList.toggle('walk-current', lit);
        }
      });
      stops.forEach(function (stop) {
        var amount = unit((line - stop.top) / stop.height);
        if (stop.amount === amount) return;
        stop.amount = amount;
        stop.fill.style.transform = 'scaleY(' + amount.toFixed(4) + ')';
        if (stop.screens) {
          var opening = 'scaleX(' + (1 - .94 * amount).toFixed(4) + ')';
          if (!stop.opened && amount >= .65) {
            stop.opened = true;
            stop.niche.parentNode.classList.add('walk-open');
          }
          stop.niche.style.transform = 'scale(' + (.85 + .15 * amount).toFixed(4) + ')';
          stop.niche.parentNode.style.setProperty('--sanctum-light', amount.toFixed(3));
          stop.screens.forEach(function (screen) { screen.style.transform = opening; });
        }
      });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
    function measure() {
      var y = window.scrollY, h = window.innerHeight;
      var rect = hero.getBoundingClientRect();
      heroTop = y + rect.top;
      heroHeight = Math.max(1, rect.height);
      dockLine = y + rect.bottom - h * .35;
      readingLine = h * .54;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - h);
      cards.forEach(function (card) {
        var bounds = card.el.getBoundingClientRect();
        card.center = y + bounds.top + bounds.height / 2;
        card.range = bounds.height / 2;
      });
      dockEl = document.querySelector('.dock');
      stops.forEach(function (stop) {
        var rect = stop.fill.parentNode.getBoundingClientRect();
        stop.top = y + rect.top;
        stop.height = Math.max(1, rect.height);
      });
      var end = stops[stops.length - 1];
      endGap = Math.max(0, end.top + end.height - maxScroll - readingLine);
      schedule();
    }
    measureTempleJourney = measure;
    if (window.ResizeObserver) {
      sizes = new ResizeObserver(measure);
      sizes.observe(root, { box: 'border-box' });
      sizes.observe(hero);
      stops.forEach(function (stop) { sizes.observe(stop.section); });
    }
    motionOK.addListener(schedule);
    addEventListener('resize', measure);
    addEventListener('scroll', schedule, { passive: true });
    measure();
    root.classList.toggle('walk-active', animated);
    disposeTempleJourney = function () {
      traveller.remove();
      painting.remove();
      motionOK.removeListener(schedule);
      if (io) io.disconnect();
      if (sizes) sizes.disconnect();
      removeEventListener('resize', measure);
      removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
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

  // the opening plays on every visit; only coming back with the browser's Back button (from a map, WhatsApp, a call)
  // skips it, so a guest checking the venue is not made to sit through it again. ?intro=1 always plays it.
  var seenKey = 'wtw-opened:' + (W.slug || location.pathname);
  function seen() {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'back_forward') return false;
    try { return sessionStorage.getItem(seenKey) === '1'; } catch (e) { return false; }
  }
  function markSeen() { try { sessionStorage.setItem(seenKey, '1'); } catch (e) {} }
  // the opening's last frame (the painted scene with the names) stays on as the top of the invitation: it settles in
  // place, scrolling unlocks, and the guest scrolls on down into the card. Skipped or coming back: that frame, still.
  function hasScene() { return !PLAIN && (!!(FX && T) || !!GATES[W.theme]); }
  function scene(still, again) {
    if (FX && T) {
      var main = mainEvent();
      return FX.intro({
        guest: guest, dear: u('dear'), invited: u('invited'), youreInvited: u('youreInvited'),
        open: u('openInvite'), skip: u('skipIntro'), together: u('together'), inviteLine: u('inviteLine'),
        blessing: t(W.blessing), names: t(bride.name) + ' & ' + t(groom.name), monogram: initialsEn.replace(/ /g, ''),
        date: fmt(mainDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        place: (main && main.venue ? t(main.venue) + ' \u00b7 ' : '') + t(W.city).split(',')[0],
        svg: T.svg(templeId, 'tfx-svg', true), silent: templeId === 'golden', door: AB + '/assets/openings/' + (templeId === 'golden' ? 'golden' : 'temple') + '-door.webp',
        scene: templeScene(templeId), majestic: templeId === 'kedarnath', golden: templeId === 'golden', still: still,
        settle: function (el) { settle(el, again); }, onSeen: markSeen,
        onOpen: function () { markSeen(); if (W.music && !AUTO) toggleMusic(true); }, auto: AUTO ? autoOpen : null
      });
    }
    return gate(GATES[W.theme], still, again);
  }
  function settle(el, again) {
    if (el.dataset.settled) return; el.dataset.settled = '1';
    [].forEach.call(document.querySelectorAll('.scene-top'), function (o) { if (o !== el) o.remove(); });
    el.classList.add('scene-top'); el.removeAttribute('role'); el.removeAttribute('aria-label');
    var sk = el.querySelector('.gate-skip,.tfx-skip'); if (sk) sk.remove();
    var cue = document.createElement('a'); cue.className = 'scene-cue'; cue.href = '#events';
    cue.innerHTML = '<span>' + u('scroll') + '</span><i aria-hidden="true"></i>';
    cue.onclick = function (e) { e.preventDefault(); scrollTo({ top: el.offsetHeight, behavior: reduced ? 'auto' : 'smooth' }); };
    el.appendChild(cue);
    sceneSize(true);
    document.body.classList.add('scene-hero'); document.body.classList.remove('locked');
    if (!again) start();
  }
  var sceneW = 0;
  function sceneSize(force) {
    var el = document.querySelector('.scene-top'); if (!el || (!force && innerWidth === sceneW)) return;
    sceneW = innerWidth; var h = document.documentElement.clientHeight || innerHeight; el.style.height = h + 'px'; root.style.paddingTop = h + 'px';
  }
  addEventListener('resize', function () { sceneSize(false); });
  function intro() {
    var still = W.skipIntro || params.has('skip') || (seen() && !params.has('intro'));
    // the opening becomes the top of the page when it ends; make room for it now, while it still covers the screen,
    // so the page underneath never jumps (a full-screen layout shift that browsers count against the site)
    if (hasScene()) { root.style.paddingTop = (document.documentElement.clientHeight || innerHeight) + 'px'; document.body.classList.add('scene-hero'); return scene(still); }
    if (still) return start();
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
      el.classList.add('open'); markSeen();
      var sr = el.querySelector('.env-seal').getBoundingClientRect(); sparks(sr.left + sr.width / 2, sr.top + sr.height / 2, 36);
      if (W.music) toggleMusic(true);
      setTimeout(function () { el.classList.add('done'); document.body.classList.remove('locked'); start(); }, 1700);
      setTimeout(function () { el.remove(); }, 2700);
    };
  }

  /* ---------- painted gateway openings (art made with Codex image generation, assets/openings/) ----------
     royal: palace doors under a sandstone arch swing open; marigold: a curtain of marigold strands parts under a toran;
     ivory: watercolour flower cascades part. Then the names appear in gold, and the site starts. */
  var OA = AB + '/assets/openings/';
  // each temple's walkthrough: its setting and its gateway (wide for computers, tall for phones); water = shimmer band [top, height] wide then tall, in %
  var TEMPLE_SCENES = {
    // vp = where the path meets the temple (x, y as a share of the picture), wide then tall: the point you walk towards
    golden: { bg: 'golden-sarovar', gate: 'golden-gate', water: [40, 22, 42, 17], vp: [.5, .44, .5, .42] },
    kamakhya: { mist: true, vp: [.5, .55, .5, .48] }, kedarnath: { mist: true, vp: [.5, .56, .5, .48] }, jagannath: { vp: [.5, .62, .5, .55] },
    kashi: { water: [83, 17, 83, 17], vp: [.5, .51, .5, .47] }, somnath: { water: [60, 24, 52, 22], vp: [.5, .56, .5, .46] }, meenakshi: { water: [62, 32, 55, 33], vp: [.5, .58, .5, .5] }
  };
  function templeScene(id) {
    var c = TEMPLE_SCENES[id]; if (!c) return null;
    var bg = OA + (c.bg || id + '-scene'), gate = OA + (c.gate || id + '-gate');
    return { wide: bg + '-wide.webp', tall: bg + '-tall.webp', gateWide: gate + '-wide.webp', gateTall: gate + '-tall.webp', water: c.water || null, mist: !!c.mist, vpWide: [c.vp[0], c.vp[1]], vpTall: [c.vp[2], c.vp[3]] };
  }
  var GATES = {
    // royal: through the palace doors, up the Mughal garden past the reflecting pool, to the palace's grand stairway
    royal: { leaf: 'royal-door', top: '<img class="gate-arch" src="' + OA + 'royal-arch.webp" alt="">', walk: { img: 'royal-walk', vp: [.5, .56, .5, .48], near: 'royal-near', nvp: [.5, .47, .5, .5] } },
    // marigold: through the marigold curtain, across the haveli courtyard under strings of marigolds, to its decorated doorway
    marigold: { leaf: 'marigold-curtain', top: '<div class="gate-toran" style="background-image:url(' + OA + 'marigold-toran.webp)"></div>', walk: { img: 'marigold-walk', vp: [.5, .56, .5, .52], near: 'marigold-near', nvp: [.5, .55, .5, .55] } },
    // ivory: after the cascades part, a glide down a petal aisle that dissolves into a close view of the wedding arch by the sea,
    // which settles at its natural size so the last frame is sharp (vp = point to glide towards: x, y wide then tall)
    ivory: { leaf: 'ivory-cascade', top: '', walk: { img: 'ivory-aisle', vp: [.5, .54, .5, .56], near: 'ivory-arch', nvp: [.5, .55, .5, .59] } }
  };
  // destination: an airmail envelope opens, then a walk at the chosen place: Goa beach aisle, Alpine lakeside path,
  // marble jetty across Lake Pichola, backwater path to a Kerala mandapam (vp = point to glide towards: x, y wide then tall)
  var DEST_WALK = {
    goa: { vp: [.5, .42, .5, .52], nvp: [.5, .51, .5, .46] }, swiss: { vp: [.5, .48, .5, .48], nvp: [.5, .48, .5, .51] },
    udaipur: { vp: [.5, .55, .5, .53], nvp: [.5, .48, .5, .47] }, kerala: { vp: [.5, .3, .5, .48], nvp: [.5, .45, .5, .55] },
    rishikesh: { solo: true, vp: [.5, .5, .5, .55] }, andaman: { vp: [.5, .46, .5, .47], nvp: [.5, .5, .5, .55] }, mussoorie: { vp: [.5, .56, .5, .55], nvp: [.5, .5, .5, .55] }
  };
  if (W.theme === 'destination') GATES.destination = { leaf: 'dest-leaf', top: '', walk: DEST_WALK[destId].solo ? { img: destId + '-near', vp: DEST_WALK[destId].vp } :   // solo: one image, glide straight to the mandap
    { img: destId + '-walk', vp: DEST_WALK[destId].vp, near: destId + '-near', nvp: DEST_WALK[destId].nvp } };
  function gate(g, still, again) {
    var main = mainEvent();
    var place = (main && main.venue ? t(main.venue) + ' · ' : '') + t(W.city).split(',')[0];
    var leaf = function (side) { return '<div class="gate-leaf ' + side + '"><i style="background-image:url(' + OA + g.leaf + '.webp)"></i></div>'; };
    var el = document.createElement('div');
    el.className = 'gate g-' + W.theme + (g.walk ? ' walk' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', u('openInvite'));
    el.innerHTML = (g.walk ? '<div class="gate-walk" aria-hidden="true"><div class="gw-bg" style="--w:url(' + OA + g.walk.img + '-wide.webp);--t:url(' + OA + g.walk.img + '-tall.webp)"></div>' +
      (g.walk.near ? '<div class="gw-bg gw-near" style="--w:url(' + OA + g.walk.near + '-wide.webp);--t:url(' + OA + g.walk.near + '-tall.webp)"></div>' : '') + '</div>' : '') +
      '<div class="gate-light"></div>' +
      '<div class="gate-reveal" aria-live="polite"><div class="gate-panel">' + (W.blessing ? '<small style="--i:0">' + te(W.blessing) + '</small>' : '') +
        (guest ? '<p class="gate-hi" style="--i:1">' + u('dear') + ' <b>' + esc(guest) + '</b>,</p>' : '') +
        '<p class="gate-kick" style="--i:1">' + u('together') + '</p>' +
        '<h1 class="gate-names" style="--i:0">' + te(bride.name) + ' <span>&amp;</span> ' + te(groom.name) + '</h1>' +
        '<p class="gate-inv2" style="--i:2">' + u('inviteLine') + '</p>' +
        '<p class="gate-date" style="--i:3">' + esc(fmt(mainDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p>' +
        '<p class="gate-place" style="--i:4">' + esc(place) + '</p></div></div>' +
      '<div class="gate-doors">' + leaf('l') + leaf('r') + '<span class="gate-seam"></span></div>' + g.top +
      '<div class="gate-card">' + (guest ? '<p class="gate-dear">' + u('dear') + ' <b>' + esc(guest) + ',</b></p><p class="gate-inv">' + u('invited') + '</p>' : '<p class="gate-dear"><b>' + u('youreInvited') + '</b></p>') +
        '<button class="gate-seal art" type="button" aria-label="' + esc(u('openInvite')) + '"><b>' + esc(initialsEn.replace(/ /g, '')) + '</b></button>' +
        '<button class="gate-open" type="button">' + u('openInvite') + '</button></div>' +
      '<button class="gate-skip" type="button">' + u('skipIntro') + ' ›</button>' + dust(18);
    document.body.appendChild(el);
    var timers = [], opened = false, done = false;
    var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    function aim() {
      var wk = g.walk ? walkFrom(el.querySelector('.gw-bg'), g.walk.vp) : 0;
      if (g.walk && g.walk.near) walkFrom(el.querySelector('.gw-near'), g.walk.nvp);   // extra time while walking down the aisle
      return wk;
    }
    // jump straight to the last frame (Skip, a tap during the reveal, or a still opening): no transitions, then settle
    function finish() {
      if (done) return; done = true; opened = true; timers.forEach(clearTimeout); if (!still) markSeen();
      el.classList.add('ff'); if (!el.classList.contains('s-open')) aim();
      el.classList.add('s-open', 's-enter', 's-reveal');
      settle(el, again);
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('ff'); }); });
    }
    if (still) return finish();
    document.body.classList.add('locked');
    function open() {
      if (opened) return; opened = true; markSeen();
      var sr = el.querySelector('.gate-seal').getBoundingClientRect(); sparks(sr.left + sr.width / 2, sr.top + sr.height / 2, 40);
      if (W.music && !AUTO) toggleMusic(true);
      var wk = aim();
      el.classList.add('s-open');
      later(1350, function () { el.classList.add('s-enter'); petals(26, false); });
      later(2300 + wk, function () { el.classList.add('s-reveal'); });
      later(4300 + wk, function () { done = true; settle(el); });
    }
    el.querySelector('.gate-seal').onclick = open; el.querySelector('.gate-open').onclick = open;
    el.querySelector('.gate-skip').onclick = function (e) { e.stopPropagation(); finish(); };
    el.addEventListener('click', function (e) { if (!done && el.classList.contains('s-reveal') && !e.target.closest('.gate-skip')) finish(); });
    el.addEventListener('keydown', function (e) { if (!done && e.key === 'Escape') finish(); });
    if (AUTO) { el.querySelector('.gate-skip').remove(); autoOpen(el, open); } else el.querySelector('.gate-open').focus({ preventScroll: true });
  }
  // ?auto=1 (the homepage's phone demo): the opening plays by itself, silently, once the phone is on screen
  var AUTO = params.has('auto') || !!window.WTW_AUTO;   // WTW_AUTO: the builder's quick start plays the couple's opening by itself
  function autoOpen(el, open) {
    var go = function () { setTimeout(open, 1100); };
    if (!window.IntersectionObserver) return go();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: .5 });
    io.observe(el);
  }

  // aim the glide at the point where the aisle meets the arch: the painting is shown like background-size:cover, so map
  // that point from picture to screen and scale evenly around it (an even scale never stretches the painting)
  function walkFrom(bg, vp) {
    if (!bg || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    var r = bg.getBoundingClientRect(), tall = r.height > r.width, A = tall ? 2 / 3 : 3 / 2, R = r.width / r.height;
    var w = R > A ? r.width : r.height * A, h = R > A ? r.width / A : r.height, py = tall ? .5 : .3;
    var x = (r.width - w) * .5 + w * (tall ? vp[2] : vp[0]), y = (r.height - h) * py + h * (tall ? vp[3] : vp[1]);
    bg.style.transformOrigin = x.toFixed(0) + 'px ' + y.toFixed(0) + 'px';
    return 1300;
  }

  /* a small dock (schedule, RSVP, family) once the opening has scrolled away; ambient petals rest at the same time */
  function dock() {
    if (document.querySelector('.dock')) return;
    var d = document.createElement('nav'); d.className = 'dock'; d.setAttribute('aria-label', 'Quick links');
    d.innerHTML = '<a href="#events"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg><span data-k="dockEvents"></span></a>' +
      (PLAIN ? '' : '<a href="#rsvp" class="hot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span data-k="dockRsvp"></span></a>') +
      (W.contacts && W.contacts.length ? '<a href="#contact"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z"/></svg><span data-k="dockCall"></span></a>' : '');
    document.body.appendChild(d);
    var label = function () { d.querySelectorAll('[data-k]').forEach(function (x) { x.textContent = u(x.dataset.k); }); };
    label(); d.relabel = label;
    if (W.theme === 'temple') { measureTempleJourney(); return; }
    var hero = function () { return document.getElementById('top'); };
    function check() {
      var h = hero(); if (!h) return;
      var past = h.getBoundingClientRect().bottom < innerHeight * .35;
      d.classList.toggle('on', past);
      if (petalBox) petalBox.classList.toggle('calm', past);
    }
    addEventListener('scroll', check, { passive: true }); check();
  }

  /* a keepsake card for the household: their name, the functions they chose, in their language */
  function keepsake(p) {
    var c = document.createElement('canvas'), W2 = 1080, H2 = 1350; c.width = W2; c.height = H2;
    var g = c.getContext('2d'), cs = getComputedStyle(document.body), v = function (k, d) { return (cs.getPropertyValue(k) || d).trim() || d; };
    var bg = v('--bg', '#f8f4ee'), ink = v('--ink', '#2f2a26'), acc = v('--accent', '#9b7a5a'), muted = v('--muted', '#7c7067');
    var art = W.theme === 'temple' && T ? AB + '/assets/temples/' + templeId + '.webp' : (window.LiveScene && LiveScene.scene(SK) ? LiveScene.scene(SK).base + '.webp' : '');
    var chosen = W.events.filter(function (e) { return (p.events || []).indexOf(e.id) > -1; });
    var done, ready = new Promise(function (ok) { done = ok; });
    function draw(img) {
      g.fillStyle = bg; g.fillRect(0, 0, W2, H2);
      g.strokeStyle = acc; g.lineWidth = 3; g.strokeRect(40, 40, W2 - 80, H2 - 80); g.lineWidth = 1; g.strokeRect(56, 56, W2 - 112, H2 - 112);
      var list = chosen.slice(0, 6), rowH = list.length > 4 ? 92 : 102, y = 100;
      // the artwork gets whatever height is left once the text and the household's functions fit
      var room = H2 - 150 - y - 330 - list.length * rowH;
      if (img && room > 120) { var ih = Math.min(380, room), iw = Math.min(W2 - 200, ih * img.width / img.height); ih = iw * img.height / img.width; g.drawImage(img, (W2 - iw) / 2, y, iw, ih); y += ih + 46; }
      g.textAlign = 'center'; g.fillStyle = muted; g.font = '500 30px Jost, sans-serif'; g.fillText(u('keepTitle').toUpperCase(), W2 / 2, y); y += 70;
      g.fillStyle = acc; g.font = '64px "Great Vibes", "' + LANGS[L2][2] + '", cursive'; g.fillText(p.invitedAs || p.name, W2 / 2, y); y += 56;
      var forLine = function () { g.fillStyle = muted; g.font = 'italic 34px "Cormorant Garamond", "' + LANGS[L2][2] + '", serif'; g.fillText(u('keepFor'), W2 / 2, y); };
      var names = function () { g.fillStyle = ink; g.font = '600 58px "Cormorant Garamond", "' + LANGS[L2][2] + '", serif'; g.fillText(t(bride.name) + ' & ' + t(groom.name), W2 / 2, y); };
      // English: "at the wedding of Riddhi & Yash"; Hindi: "लक्ष्मी & कार्तिक के शुभ विवाह में"
      if (lang !== 'en') { y += 14; names(); y += 52; forLine(); y += 58; } else { forLine(); y += 70; names(); y += 60; }
      g.strokeStyle = acc; g.beginPath(); g.moveTo(W2 / 2 - 120, y); g.lineTo(W2 / 2 + 120, y); g.stroke(); y += 60;
      list.forEach(function (e) {
        var sd = new Date(e.start);
        g.fillStyle = ink; g.font = '600 38px "Cormorant Garamond", "' + LANGS[L2][2] + '", serif'; g.fillText(t(e.name), W2 / 2, y); y += 40;
        g.fillStyle = muted; g.font = '28px Jost, "Noto Sans Devanagari", sans-serif';
        g.fillText(fmt(sd, { weekday: 'short', day: 'numeric', month: 'short' }) + ' \u00b7 ' + time(sd) + (t(e.venue) ? ' \u00b7 ' + t(e.venue) : ''), W2 / 2, y, W2 - 200); y += rowH - 40;
      });
      g.fillStyle = acc; g.font = '26px Jost, sans-serif'; g.fillText((W.domain || 'welcometo.wedding') + location.pathname, W2 / 2, H2 - 90);
      var blob = function () { c.toBlob(function (b) { done(b); }, 'image/png'); };
      try { blob(); } catch (e) { done(null); }   // a cross-origin picture would block export; the caller redraws without it
    }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      if (!art) return draw(null);
      var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { draw(im); }; im.onerror = function () { draw(null); }; im.src = art;
    });
    return ready.then(function (b) { if (b) return b; art = ''; ready = new Promise(function (ok) { done = ok; }); draw(null); return ready; });
  }
  // Phones: the share sheet (save to Photos, send on WhatsApp). Computers, or if sharing is refused: download the picture.
  function saveKeepsake(card, p, btn) {
    var label = btn.innerHTML, name = (W.slug || 'wedding') + '-' + String(p.invitedAs || p.name).replace(/\W+/g, '-').toLowerCase() + '.png';
    var download = function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    };
    var finish = function () { btn.disabled = false; btn.innerHTML = '\u2713 ' + u('keepDone'); setTimeout(function () { btn.innerHTML = label; }, 2500); };
    var give = function (b) {
      if (!b) { btn.disabled = false; btn.innerHTML = label; return; }
      var file = window.File ? new File([b], name, { type: 'image/png' }) : null;
      var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
      if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: t(bride.name) + ' & ' + t(groom.name) }).then(finish, function (e) {
          if (e && e.name === 'AbortError') { btn.disabled = false; btn.innerHTML = label; return; }   // they closed the share sheet
          download(b); finish();
        });
        return;
      }
      download(b); finish();
    };
    // already drawn (the usual case): share straight from the tap, so the browser allows the share sheet
    if (card.value !== undefined) return give(card.value);
    btn.disabled = true; btn.innerHTML = u('keepWait');
    card.then(give, function () { btn.disabled = false; btn.innerHTML = label; });
  }

  function start() {
    dock();
    document.body.classList.remove('pre');
    if (!reduced) { document.body.classList.add('opening'); setTimeout(function () { document.body.classList.remove('opening'); }, 6000); }
    if (!PLAIN) { petals(30, false); petals(W.ambientPetals == null ? 10 : W.ambientPetals, true); }
  }

  /* ---------- card mode: ?card=og (1200x630 link preview) or ?card=story (1080x1350 card) ---------- */
  function renderCard(kind) {
    document.body.classList.add('card-mode', 'card-' + kind);
    var scn = window.LiveScene && LiveScene.scene(SK);
    var art = W.theme === 'temple' && T ? '<div class="card-crest">' + T.svg(templeId, 'temple-art') + '</div>' : scn ? '<div class="card-crest"><img class="temple-art" src="' + scn.base + '.webp" alt=""></div>' : W.theme === 'marigold' || PLAIN ? '' : '<div class="card-mandala">' + mandala() + '</div>';
    root.innerHTML = '<div class="card-canvas"><div class="hero-art">' + heroArt() + '</div>' +
      '<div class="card-in">' + art + (W.blessing ? '<p class="blessing">' + te(W.blessing) + '</p>' : '') +
      '<p class="kicker">' + u('youreInvited') + '</p><h1 class="names">' + te(bride.name) + ' <span class="amp">&amp;</span> ' + te(groom.name) + '</h1>' +
      '<p class="card-date">' + esc(fmt(mainDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p><p class="city">' + te(W.city) + '</p>' +
      (kind === 'story' ? '<p class="card-url">' + esc((W.domain || 'welcometo.wedding') + location.pathname) + '</p>' : '') + '</div></div>';
  }

  /* ---------- boot ---------- */
  document.body.dataset.theme = W.theme || 'ivory';
  if (W.theme === 'destination') document.body.dataset.dest = destId;
  if (!reduced) document.body.classList.add('pre');
  var FX = W.theme === 'temple' && window.TempleFX && !reduced ? window.TempleFX : null;
  if (FX) FX.init({ petals: petals, sparks: sparks, u: u });
  root = document.getElementById('app') || document.body.appendChild(document.createElement('div'));
  // builder preview: lives only inside the builder (no address); a saved copy opened on its own shows a notice, not the site
  if (window.WTW_PREVIEW) {
    var framed = false; try { framed = window.top !== window; } catch (e) { framed = true; }
    if (!framed) {
      document.body.classList.remove('pre');
      root.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;padding:2rem;text-align:center;font-family:Jost,sans-serif;background:#fbf6ee;color:#2e1a14"><div><p style="font:500 2rem Cormorant Garamond,serif;color:#7a1f2b;margin:0 0 .5rem">This is a preview</p><p style="margin:0 0 1.2rem;color:#7a6457">It only works inside the Welcome To Wedding builder. Publish it there to share your site.</p><a href="https://welcometo.wedding/create/" style="color:#7a1f2b">Open the builder ›</a></div></div>';
      return;
    }
    W.rsvp = Object.assign({}, W.rsvp, { endpoint: '', whatsapp: '' });   // replies in the preview are never sent
    var tag = document.createElement('div'); tag.className = 'pv-tag'; tag.textContent = 'Preview · not published'; tag.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tag);
  }
  if (params.get('card')) { document.body.classList.remove('pre'); renderCard(params.get('card') === 'story' ? 'story' : 'og'); return; }
  if (W.theme === 'temple' && templeId) {
    var painting = AB + '/assets/temples/' + templeId + '-night';
    root.style.setProperty('--temple-painting', 'url("' + painting + '.webp")');
    root.style.setProperty('--temple-painting-sm', 'url("' + painting + '-sm.webp")');
  }
  render();
  musicFab();
  if (location.hash.length > 1) {
    // content is rendered by JS, so the browser's own jump-to-anchor ran too early
    params.set('skip', '1');
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(function () { target.scrollIntoView(); });
  }
  intro();
  if (!reduced) { if (W.theme !== 'temple') scrollFx(); if (!PLAIN) trail(); }
})();
