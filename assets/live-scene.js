/* Welcome To Wedding — living scenes for every theme's hero.
 * The artwork is generated (day + lit-night scene and props in /assets/temples and /assets/scenes);
 * everything that moves is animated here, live, in the guest's browser:
 *
 *   all themes  lamps light up in a wave (day <-> night, night follows the time in India; ?night=1|0),
 *               3D tilt by mouse or by tilting the phone, a slow gold shimmer, tap ripples with flowers,
 *               day wildlife (birds / pigeons / butterflies / gulls), night lamps twinkling and fireflies,
 *               a hanging prop with pendulum physics (temple bell, brass lantern, shell wind chime) or a dhol
 *   temple      perform aarti: circle the thali around the temple; it lights up tier by tier
 *   royal       release sky lanterns into the night; each one lights the palace further
 *   marigold    play the dhol: tap it, or start a bhangra chaal; petals and lights pulse on the beat
 *   ivory       release white doves from the wedding arch over the sea
 *   destination Goa: lanterns over the sea · Switzerland: light up the chalet · Udaipur: diyas on Lake Pichola · Kerala: light the nilavilakku
 *               Rishikesh: diyas in the Ganga · Andaman: light the jetty lanterns · Mussoorie: fairy lights in the deodars
 *
 * LiveScene.mount(hostEl, cfg, ctx)   cfg from LiveScene.scene(theme) or LiveScene.temple(id)
 * TempleLive.mount(crestEl, templeId, ctx) is kept for the Temple theme.
 */
(function () {
  'use strict';
  var AB = (window.WTW_BASE || '').replace(/\/$/, '');   // asset base: '' on welcometo.wedding, the full origin on a couple's own domain
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- words ---------- */
  var STR = {
    en: {
      day: 'Day', night: 'Night', light: 'Lamps', done3: 'Thank you for blessing the couple 🙏',
      temple: { hint: 'Tap the temple to offer flowers · swing the bell', tap: 'Tap to offer flowers', prop: 'Ring the temple bell', act: '🪔 Perform aarti', again: '🪔 Aarti again', go: 'Circle the thali around the temple, or just watch', done: 'Aarti complete. Thank you for blessing the couple 🙏' },
      gurdwara: { hint: 'Tap Darbar Sahib to shower petals · light the deep mala at dusk', tap: 'Tap to shower petals', prop: '', act: '🪔 Light the deep mala', again: '🪔 Light it again', go: 'Lamps are being lit around the sarovar', done: 'Darbar Sahib glows with light. May Waheguru bless the couple 🙏' },
      royal: { hint: 'Tap the palace · swing the lantern', tap: 'Tap to shower flowers', prop: 'Swing the lantern', act: '🏮 Release a sky lantern', again: '🏮 Release another', go: 'Make a wish for the couple as it rises', done: 'Your wishes are among the stars ✨ Thank you for blessing the couple' },
      marigold: { hint: 'Tap the haveli · tap the dhol (left: dhum, right: tak)', tap: 'Tap to shower marigolds', prop: 'Play the dhol', act: '🥁 Play the dhol', again: '🥁 Once more!', go: 'Bhangra time! Tap along on the dhol', done: 'Balle balle! 🎉 Thank you for dancing with us' },
      ivory: { hint: 'Tap the arch · brush the wind chime', tap: 'Tap to scatter petals', prop: 'Ring the wind chime', act: '🕊️ Release a dove', again: '🕊️ Release another', go: 'Make a wish for the couple as it takes flight', done: 'Your wishes have taken wing 🕊️ Thank you for blessing the couple' },
      goa: { hint: 'Tap the mandap · brush the shell chime', tap: 'Tap to scatter petals', prop: 'Ring the shell chime', act: '🏮 Release a lantern over the sea', again: '🏮 Release another', go: 'Make a wish for the couple as it rises over the waves', done: 'Your wishes are among the stars over Goa ✨ Thank you for blessing the couple' },
      swiss: { hint: 'Tap the chalet · ring the bell', tap: 'Tap to scatter alpine flowers', prop: 'Ring the chapel bell', act: '✨ Light up the chalet', again: '✨ Light it again', go: 'The chalet windows are glowing one by one', done: 'The Alps are aglow for the couple ✨ Thank you for blessing them' },
      udaipur: { hint: 'Tap the palace · swing the lantern', tap: 'Tap to shower flowers', prop: 'Swing the lantern', act: '🪔 Float a diya on Lake Pichola', again: '🪔 Float another', go: 'Make a wish as it drifts across the lake', done: 'Your diyas are lighting up Lake Pichola 🪔 Thank you for blessing the couple' },
      kerala: { hint: 'Tap the houseboat · ring the bell', tap: 'Tap to shower jasmine', prop: 'Ring the bell', act: '🪔 Light the nilavilakku', again: '🪔 Light them again', go: 'Lamps are being lit along the backwaters', done: 'The backwaters glow with lamplight 🪔 Thank you for blessing the couple' },
      rishikesh: { hint: 'Tap the ghat · ring the temple bell', tap: 'Tap to shower marigolds', prop: 'Ring the temple bell', act: '🪔 Float a diya in the Ganga', again: '🪔 Float another', go: 'Make a wish as Ganga Maa carries it downstream', done: 'Your diyas are floating down the Ganga 🪔 Thank you for blessing the couple' },
      andaman: { hint: 'Tap the mandap · brush the shell chime', tap: 'Tap to scatter frangipani', prop: 'Ring the shell chime', act: '✨ Light the jetty lanterns', again: '✨ Light them again', go: 'Lanterns are glowing along the jetty', done: 'The lagoon is glowing for the couple ✨ Thank you for blessing them' },
      mussoorie: { hint: 'Tap the cottage · swing the lantern', tap: 'Tap to scatter flowers', prop: 'Swing the lantern', act: '✨ Light the fairy lights', again: '✨ Light them again', go: 'Fairy lights are twinkling through the deodars', done: 'The hills are twinkling for the couple ✨ Thank you for blessing them' }
    },
    hi: {
      day: 'दिन', night: 'रात', light: 'दीप', done3: 'नवदम्पति को आशीर्वाद देने के लिए धन्यवाद 🙏',
      temple: { hint: 'मंदिर को स्पर्श कर पुष्प अर्पित करें · घंटी बजाएँ', tap: 'पुष्प अर्पित करें', prop: 'मंदिर की घंटी बजाएँ', act: '🪔 आरती करें', again: '🪔 फिर से आरती', go: 'थाली को मंदिर के चारों ओर घुमाएँ, या बस देखें', done: 'आरती सम्पन्न। नवदम्पति को आशीर्वाद देने के लिए धन्यवाद 🙏' },
      gurdwara: { hint: 'पंखुड़ियाँ बरसाने के लिए दरबार साहिब को स्पर्श करें · दीपमाला जलाएँ', tap: 'पंखुड़ियाँ बरसाएँ', prop: '', act: '🪔 दीपमाला जलाएँ', again: '🪔 फिर से जलाएँ', go: 'सरोवर के चारों ओर दीप जल रहे हैं', done: 'दरबार साहिब रोशनी से जगमगा उठा। वाहेगुरु नवदम्पति पर कृपा करें 🙏' },
      royal: { hint: 'महल को स्पर्श करें · लालटेन झुलाएँ', tap: 'फूल बरसाएँ', prop: 'लालटेन झुलाएँ', act: '🏮 आकाश दीप छोड़ें', again: '🏮 एक और', go: 'उड़ते दीप के साथ दम्पति के लिए कामना करें', done: 'आपकी शुभकामनाएँ तारों तक पहुँच गईं ✨' },
      marigold: { hint: 'हवेली को स्पर्श करें · ढोल बजाएँ (बाएँ: धम, दाएँ: टक)', tap: 'गेंदे के फूल बरसाएँ', prop: 'ढोल बजाएँ', act: '🥁 ढोल बजाएँ', again: '🥁 एक बार और!', go: 'भांगड़ा हो जाए! ढोल पर साथ दें', done: 'बल्ले बल्ले! 🎉 साथ नाचने के लिए धन्यवाद' },
      ivory: { hint: 'मेहराब को स्पर्श करें · विंड चाइम छुएँ', tap: 'पंखुड़ियाँ बिखेरें', prop: 'विंड चाइम बजाएँ', act: '🕊️ सफ़ेद कबूतर उड़ाएँ', again: '🕊️ एक और उड़ाएँ', go: 'उड़ते कबूतर के साथ दम्पति के लिए कामना करें', done: 'आपकी शुभकामनाएँ पंख लगाकर उड़ चलीं 🕊️ आशीर्वाद के लिए धन्यवाद' },
      goa: { hint: 'मंडप को स्पर्श करें · सीपियों की घंटी छुएँ', tap: 'पंखुड़ियाँ बिखेरें', prop: 'सीपियों की घंटी बजाएँ', act: '🏮 सागर पर दीप छोड़ें', again: '🏮 एक और', go: 'लहरों के ऊपर उड़ते दीप के साथ कामना करें', done: 'आपकी शुभकामनाएँ गोवा के तारों तक पहुँच गईं ✨' },
      swiss: { hint: 'शैले को स्पर्श करें · घंटी बजाएँ', tap: 'पहाड़ी फूल बिखेरें', prop: 'चैपल की घंटी बजाएँ', act: '✨ शैले को रोशन करें', again: '✨ फिर से रोशन करें', go: 'शैले की खिड़कियाँ एक-एक कर जगमगा रही हैं', done: 'आल्प्स नवदम्पति के लिए जगमगा उठे ✨' },
      udaipur: { hint: 'महल को स्पर्श करें · लालटेन झुलाएँ', tap: 'फूल बरसाएँ', prop: 'लालटेन झुलाएँ', act: '🪔 पिछोला झील में दीप बहाएँ', again: '🪔 एक और दीप', go: 'झील पर बहते दीप के साथ कामना करें', done: 'आपके दीपों से पिछोला झील जगमगा उठी 🪔' },
      kerala: { hint: 'हाउसबोट को स्पर्श करें · घंटी बजाएँ', tap: 'चमेली बरसाएँ', prop: 'घंटी बजाएँ', act: '🪔 निलाविलक्कु जलाएँ', again: '🪔 फिर से जलाएँ', go: 'बैकवॉटर के किनारे दीप जल रहे हैं', done: 'बैकवॉटर दीपों से जगमगा उठा 🪔' },
      rishikesh: { hint: 'घाट को स्पर्श करें · मंदिर की घंटी बजाएँ', tap: 'गेंदे के फूल बरसाएँ', prop: 'मंदिर की घंटी बजाएँ', act: '🪔 गंगा में दीप बहाएँ', again: '🪔 एक और दीप', go: 'गंगा मैया के साथ बहते दीप के साथ कामना करें', done: 'आपके दीप गंगा में बह चले 🪔 आशीर्वाद के लिए धन्यवाद' },
      andaman: { hint: 'मंडप को स्पर्श करें · सीपियों की घंटी छुएँ', tap: 'फूल बिखेरें', prop: 'सीपियों की घंटी बजाएँ', act: '✨ जेटी की लालटेन जलाएँ', again: '✨ फिर से जलाएँ', go: 'जेटी पर लालटेन जगमगा रही हैं', done: 'लैगून नवदम्पति के लिए जगमगा उठा ✨' },
      mussoorie: { hint: 'कॉटेज को स्पर्श करें · लालटेन झुलाएँ', tap: 'फूल बिखेरें', prop: 'लालटेन झुलाएँ', act: '✨ परी-रोशनी जलाएँ', again: '✨ फिर से जलाएँ', go: 'देवदारों के बीच रोशनी टिमटिमा रही है', done: 'पहाड़ नवदम्पति के लिए जगमगा उठे ✨' }
    }
  };
  function L() {
    var l = document.documentElement.lang, g = (window.WTW_SCENE || {})[l];
    return STR[l] || (g ? Object.assign(Object.create(STR.en), g) : STR.en);
  }

  /* ---------- scenes ---------- */
  var SCENES = {
    royal: { kind: 'royal', base: AB + '/assets/scenes/royal', ar: 1.4973, name: 'Palace', prop: { src: AB + '/assets/scenes/lantern.webp', type: 'swing', sound: 'tinkle' }, fauna: 'pigeons', glow: '255,206,140' },
    marigold: { kind: 'marigold', base: AB + '/assets/scenes/marigold', ar: 0.8434, name: 'Haveli', prop: { src: AB + '/assets/scenes/dhol.webp', type: 'drum' }, fauna: 'butterflies', glow: '255,190,90' },
    ivory: { kind: 'ivory', base: AB + '/assets/scenes/ivory', ar: 1.0026, name: 'Wedding arch', prop: { src: AB + '/assets/scenes/chime.webp', type: 'swing', sound: 'chime' }, fauna: 'gulls', glow: '255,214,190' },
    // Destination Wedding: one scene per place
    goa: { kind: 'goa', base: AB + '/assets/scenes/goa', ar: 1.5159, name: 'Goa', prop: { src: AB + '/assets/scenes/chime.webp', type: 'swing', sound: 'chime' }, fauna: 'gulls', glow: '255,200,150' },
    swiss: { kind: 'swiss', base: AB + '/assets/scenes/swiss', ar: 1.4985, name: 'Switzerland', prop: { src: AB + '/assets/temples/bell.webp', type: 'swing', sound: 'bell' }, fauna: 'birds', glow: '255,220,180' },
    udaipur: { kind: 'udaipur', base: AB + '/assets/scenes/udaipur', ar: 1.5124, name: 'Udaipur', prop: { src: AB + '/assets/scenes/lantern.webp', type: 'swing', sound: 'tinkle' }, fauna: 'pigeons', glow: '255,206,140' },
    kerala: { kind: 'kerala', base: AB + '/assets/scenes/kerala', ar: 1.4907, name: 'Kerala', prop: { src: AB + '/assets/temples/bell.webp', type: 'swing', sound: 'bell' }, fauna: 'birds', glow: '255,200,120' },
    rishikesh: { kind: 'rishikesh', base: AB + '/assets/scenes/rishikesh', ar: 1.5497, name: 'Rishikesh', prop: { src: AB + '/assets/temples/bell.webp', type: 'swing', sound: 'bell' }, fauna: 'birds', glow: '255,190,100' },
    andaman: { kind: 'andaman', base: AB + '/assets/scenes/andaman', ar: 1.4765, name: 'Andaman', prop: { src: AB + '/assets/scenes/chime.webp', type: 'swing', sound: 'chime' }, fauna: 'gulls', glow: '255,214,180' },
    mussoorie: { kind: 'mussoorie', base: AB + '/assets/scenes/mussoorie', ar: 1.5099, name: 'Mussoorie', prop: { src: AB + '/assets/scenes/lantern.webp', type: 'swing', sound: 'tinkle' }, fauna: 'birds', glow: '255,214,170' }
  };
  function sceneCfg(theme) {
    var s = SCENES[theme]; if (!s) return null;
    var a = window.SCENE_ASPECT && window.SCENE_ASPECT[theme]; if (a) s.ar = a;
    return s;
  }
  function templeCfg(id) {
    var T = window.TEMPLES; if (!T || !T.list[id]) return null;
    // Harmandir Sahib is a gurdwara: no bell, no aarti; its ritual is lighting the deep mala (as on Bandi Chhor Divas)
    if (id === 'golden') return { kind: 'gurdwara', base: AB + '/assets/temples/golden', ar: (T.aspect && T.aspect.golden) || 1.2, name: T.list.golden.name.en, prop: null, fauna: 'pigeons', glow: '255,206,140' };
    return { kind: 'temple', base: AB + '/assets/temples/' + id, ar: (T.aspect && T.aspect[id]) || .66, name: T.list[id].name.en,
      prop: { src: AB + '/assets/temples/bell.webp', type: 'swing', sound: 'bell' }, fauna: 'birds', glow: '255,206,140' };
  }

  /* ---------- sound (WebAudio, synthesised) ---------- */
  var ac = null;
  function A() {
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = ac || window.__wtwAC || new C(); window.__wtwAC = ac; if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; }
  }
  function partials(base, list, vol) {
    var a = A(); if (!a) return; var t = a.currentTime, out = a.createGain(); out.gain.value = vol; out.connect(a.destination);
    list.forEach(function (p) {
      var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = base * p[0];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + p[2]);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + p[2] + .1);
    });
  }
  var SND = {
    bell: function (v) { partials(523, [[1, 1, 4.2], [2, .55, 3.2], [2.76, .4, 2.4], [5.4, .22, 1.4], [8.93, .12, .8], [1.006, .6, 4.2]], v); },
    tinkle: function (v) { partials(1568, [[1, 1, 1.6], [2.41, .4, 1], [3.9, .2, .5]], v * .7); },
    chime: function (v) { var notes = [1318.5, 1568, 1760, 2093, 2349.3]; for (var i = 0; i < 2; i++) (function (f, d) { setTimeout(function () { partials(f, [[1, 1, 2.6], [2.76, .3, 1.2], [5.4, .12, .6]], v * .55); }, d); })(notes[Math.floor(Math.random() * notes.length)], i * (60 + Math.random() * 120)); },
    dhum: function (v) {
      var a = A(); if (!a) return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + .28);
      g.gain.setValueAtTime(v * 1.6, t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .6);
      noise(a, t, .06, 400, v * .5);
    },
    tak: function (v) { var a = A(); if (!a) return; noise(a, a.currentTime, .09, 2600, v * 1.4); partials(820, [[1, .4, .12], [1.5, .2, .08]], v * .5); }
  };
  function noise(a, t, dur, f, v) {
    var n = a.sampleRate * dur, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2; g.gain.value = v;
    s.connect(bp); bp.connect(g); g.connect(a.destination); s.start(t);
  }
  function sound(k, v) { if (SND[k]) SND[k](v); }
  function haptic(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  /* ---------- styles ---------- */
  var CSS = [
    'body[data-theme=temple] .temple-crest.tlv-host::before,body[data-theme=temple] .temple-crest.tlv-host::after{display:none}',
    '.tlv-host{display:flex;justify-content:center;cursor:default;margin:0 auto .4rem}',
    '.tlv{--h:min(clamp(220px,37vh,420px),calc(74vw / var(--ar)));--lit:-16;--p:0;--wave:0;--beat:0;position:relative;height:var(--h);width:calc(var(--h) * var(--ar));perspective:1000px;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '.tlv[data-wide]{--h:min(clamp(230px,40vh,400px),calc(88vw / var(--ar)))}',
    '.tlv[data-wide] .tlv-prop:not(.drum){right:1%;top:-6%}',
    '.tlv-tilt{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}',
    '.tlv-float{position:absolute;inset:0;transform-style:preserve-3d;animation:tlvFloat 7s ease-in-out infinite}',
    '@keyframes tlvFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
    '.tlv-sky{position:absolute;left:-16%;right:-16%;top:-9%;bottom:-1%;border-radius:999px 999px 20px 20px/48% 48% 20px 20px;transform:translateZ(-60px) scale(1.06);pointer-events:none;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent)}',
    '.tlv-sky.d{background:radial-gradient(ellipse 70% 60% at 50% 78%,rgba(var(--glow),.5),rgba(var(--glow),.18) 55%,transparent 75%)}',
    '.tlv-sky.n{opacity:var(--p);background:var(--stars),radial-gradient(ellipse 80% 50% at 50% 100%,rgba(255,160,70,.45),transparent 60%),linear-gradient(#0b0a26,#22163f 55%,#4a2238);box-shadow:inset 0 0 0 1px rgba(233,196,106,.55),0 24px 60px -24px rgba(20,8,40,.7)}',
    '.tlv[data-k=ivory] .tlv-sky.n{background:var(--stars),radial-gradient(ellipse 80% 40% at 50% 100%,rgba(120,170,220,.35),transparent 60%),linear-gradient(#081428,#122a4a 55%,#2a3a5a)}',
    '.tlv-sky.n i{position:absolute;inset:0;border-radius:inherit;background:var(--stars2);animation:tlvTw 3.2s ease-in-out infinite alternate}',
    '@keyframes tlvTw{from{opacity:.15}to{opacity:1}}',
    '.tlv-halo{position:absolute;left:50%;top:55%;width:190%;aspect-ratio:1;transform:translate(-50%,-50%) translateZ(-30px);pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(200,150,46,.2) 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 0 12%,transparent 58%);mask:radial-gradient(circle,#000 0 12%,transparent 58%);animation:tlvSpin 80s linear infinite;opacity:calc(.8 - var(--p) * .5)}',
    '.tlv[data-k=ivory] .tlv-halo{opacity:calc(.45 - var(--p) * .3)}',
    '@keyframes tlvSpin{to{rotate:360deg}}',
    '.tlv-temple{position:absolute;inset:0;cursor:pointer;outline:none;transform:scale(calc(1 + var(--beat) * .018));transform-origin:50% 100%}',
    '.tlv-temple:focus-visible{outline:2px solid #c8962e;outline-offset:6px;border-radius:12px}',
    '.tlv-temple img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}',
    '.tlv-day{filter:drop-shadow(0 10px 18px rgba(120,70,20,.22))}',
    '.tlv-night{-webkit-mask-image:linear-gradient(to top,#000 calc(var(--lit) * 1%),transparent calc(var(--lit) * 1% + 16%));mask-image:linear-gradient(to top,#000 calc(var(--lit) * 1%),transparent calc(var(--lit) * 1% + 16%));filter:drop-shadow(0 0 calc(var(--p) * 22px) rgba(255,190,90,.55)) brightness(calc(1 + var(--beat) * .18))}',
    '.tlv-m{position:absolute;inset:0;pointer-events:none;-webkit-mask:var(--m) center/100% 100% no-repeat;mask:var(--m) center/100% 100% no-repeat;overflow:hidden}',
    '.tlv-wave{opacity:var(--wave);background:linear-gradient(to top,transparent calc(var(--lit) * 1% - 2%),rgba(255,236,170,.95) calc(var(--lit) * 1% + 7%),transparent calc(var(--lit) * 1% + 17%))}',
    '.tlv-shine::before{content:"";position:absolute;top:-10%;bottom:-10%;left:-45%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,250,228,.42),transparent);animation:tlvSweep 9s ease-in-out 2s infinite}',
    '@keyframes tlvSweep{0%,62%{transform:translateX(0) skewX(-8deg)}100%{transform:translateX(420%) skewX(-8deg)}}',
    '.tlv-ripples i{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:radial-gradient(circle,rgba(255,252,235,.95),rgba(255,214,120,.6) 35%,transparent 70%);animation:tlvRip 1.4s cubic-bezier(.2,.7,.3,1) forwards}',
    '@keyframes tlvRip{from{transform:scale(0);opacity:1}to{transform:scale(var(--s));opacity:0}}',
    '.tlv-fx{position:absolute;left:-25%;top:-60%;width:150%;height:178%;pointer-events:none;transform:translateZ(30px)}',
    '.tlv-thali{position:absolute;left:0;top:0;width:clamp(74px,calc(var(--h) * .3),138px);height:auto;transform:translateZ(70px);cursor:grab;touch-action:none;filter:drop-shadow(0 10px 14px rgba(60,25,5,.45));transition:opacity .6s;z-index:3}',
    '.tlv-thali.out{opacity:0;pointer-events:none}',
    '.tlv-fly{position:absolute;left:0;top:0;pointer-events:none;z-index:3;will-change:transform,opacity}',
    '.tlv-prop{position:absolute;top:-2%;right:calc(-1 * clamp(44px,calc(var(--h) * .16),74px));width:clamp(40px,calc(var(--h) * .13),62px);padding:0;border:0;background:none;cursor:pointer;transform-origin:50% 0;touch-action:none;z-index:4;-webkit-tap-highlight-color:transparent}',
    '.tlv-prop.drum{top:auto;bottom:-3%;right:-9%;width:clamp(70px,calc(var(--h) * .28),124px);transform-origin:50% 100%}',
    '.tlv-prop img{width:100%;height:auto;display:block;filter:drop-shadow(0 8px 10px rgba(80,40,10,.35));pointer-events:none}',
    '.tlv-prop:focus-visible{outline:2px solid #c8962e;outline-offset:4px;border-radius:8px}',
    '.tlv-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.55rem .7rem;margin:.2rem auto .3rem;max-width:36rem}',
    '.tlv-hint{flex-basis:100%;text-align:center;font:italic .95rem "Cormorant Garamond",Georgia,serif;color:var(--muted)}',
    'html:not([lang=en]) .tlv-hint{font-style:normal;font-size:.88rem}',
    '.tlv-seg{display:inline-flex;border:1px solid rgba(168,122,28,.45);border-radius:99px;padding:3px;background:rgba(255,250,238,.6)}',
    '.tlv-seg button,.tlv-act{border:0;background:none;font:400 .74rem/1 Jost,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7a5418;padding:.5rem .85rem;min-height:38px;border-radius:99px;cursor:pointer}',
    'html:not([lang=en]) .tlv-seg button,html:not([lang=en]) .tlv-act{letter-spacing:.03em;font-size:.82rem}',
    '.tlv-seg button[aria-pressed=true]{background:#7a1f12;color:#fbefd9}',
    '.tlv-act{--pr:0;position:relative;border:1px solid rgba(168,122,28,.55);background:conic-gradient(rgba(242,169,0,.35) calc(var(--pr) * 1turn),rgba(255,250,238,.6) 0)}',
    '.tlv-act[aria-pressed=true]{color:#3a0b05;border-color:#c8962e}',
    'body[data-theme=royal] .tlv-seg,body[data-theme=royal] .tlv-act{background-color:rgba(40,8,10,.35)}body[data-theme=royal] .tlv-seg button,body[data-theme=royal] .tlv-act{color:#f3d9a0}',
    'body[data-theme=royal] .tlv-act{background:conic-gradient(rgba(242,169,0,.45) calc(var(--pr) * 1turn),rgba(40,8,10,.35) 0)}body[data-theme=royal] .tlv-seg button[aria-pressed=true]{background:#e9c46a;color:#3a0b05}',
    '.tlv-msg{min-height:1.4em;text-align:center;font:italic 1.05rem "Cormorant Garamond",Georgia,serif;color:var(--accent);margin:.1rem 0 .2rem;opacity:0;transition:opacity .8s}',
    '.tlv-msg.on{opacity:1}',
    'html:not([lang=en]) .tlv-msg{font-style:normal}',
    'body.opening .tlv{animation:rise 1.4s .2s both}',
    '@media (prefers-reduced-motion:reduce){.tlv-float,.tlv-halo,.tlv-shine::before,.tlv-sky.n i{animation:none}}'
  ].join('\n');
  function css() { if (document.getElementById('tlv-css')) return; var s = document.createElement('style'); s.id = 'tlv-css'; s.textContent = CSS; document.head.appendChild(s); }

  function stars(n, a) {
    var out = [];
    for (var i = 0; i < n; i++) out.push('radial-gradient(circle at ' + (4 + Math.random() * 92).toFixed(1) + '% ' + (3 + Math.random() * 60).toFixed(1) + '%,rgba(255,250,230,' + (a * (0.5 + Math.random() * 0.5)).toFixed(2) + ') 0 1px,transparent 1.6px)');
    return out.join(',');
  }
  function istHour() {
    try { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) { return new Date().getHours(); }
  }

  /* ---------- shared input: scroll sway and phone tilt ---------- */
  var cur = null, tiltIn = { x: 0, y: 0, src: '' };
  window.addEventListener('scroll', function () {
    if (!cur) return; var y = scrollY, d = y - cur.lastScroll; cur.lastScroll = y; cur.kick(Math.max(-0.9, Math.min(0.9, d * 0.012)), true);
  }, { passive: true });
  function onOrient(e) {
    if (e.gamma == null) return; tiltIn.src = 'gyro';
    tiltIn.x = Math.max(-1, Math.min(1, e.gamma / 28)); tiltIn.y = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30));
  }
  var gyroAsked = false;
  function askGyro() {
    if (gyroAsked || reduced) return; gyroAsked = true;
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') D.requestPermission().then(function (r) { if (r === 'granted') addEventListener('deviceorientation', onOrient); }).catch(function () {});
    else if (D) addEventListener('deviceorientation', onOrient);
  }

  /* ---------- mount ---------- */
  function mount(host, cfg, ctx) {
    if (!cfg) return false;
    css();
    var k = cfg.kind, S = L()[k], q = new URLSearchParams(location.search), base = cfg.base, ar = cfg.ar;
    host.classList.add('tlv-host'); host.removeAttribute('role'); host.removeAttribute('tabindex'); host.removeAttribute('aria-label');
    var el = document.createElement('div'); el.className = 'tlv'; el.dataset.k = k; if (ar > 1.3) el.dataset.wide = '1';
    el.style.setProperty('--ar', ar); el.style.setProperty('--m', 'url("' + base + '.webp")'); el.style.setProperty('--glow', cfg.glow);
    el.style.setProperty('--stars', stars(46, .9)); el.style.setProperty('--stars2', stars(22, 1));
    var drum = !!(cfg.prop && cfg.prop.type === 'drum'), psnd = cfg.prop ? (cfg.prop.sound || 'tinkle') : '';
    el.innerHTML =
      '<div class="tlv-tilt"><div class="tlv-float">' +
        '<div class="tlv-sky d"></div><div class="tlv-sky n"><i></i></div><div class="tlv-halo"></div>' +
        '<div class="tlv-temple" role="button" tabindex="0" aria-label="' + cfg.name + ': ' + S.tap + '">' +
          '<img class="tlv-day" src="' + base + '.webp" alt="' + cfg.name + '" draggable="false">' +
          '<img class="tlv-night" src="' + base + '-night.webp" alt="" aria-hidden="true" draggable="false">' +
          '<div class="tlv-m tlv-wave"></div><div class="tlv-m tlv-shine"></div><div class="tlv-m tlv-ripples"></div>' +
        '</div>' +
        '<canvas class="tlv-fx" aria-hidden="true"></canvas>' +
        (k === 'temple' ? '<img class="tlv-thali out" src="' + AB + '/assets/temples/thali.webp" alt="" draggable="false">' : '') +
      '</div></div>' +
      (cfg.prop ? '<button class="tlv-prop' + (drum ? ' drum' : '') + '" type="button" aria-label="' + S.prop + '"><img src="' + cfg.prop.src + '" alt="" draggable="false"></button>' : '');
    host.innerHTML = ''; host.appendChild(el);
    var bar = document.createElement('div'); bar.className = 'tlv-bar';
    bar.innerHTML = '<p class="tlv-hint">' + S.hint + '</p>' +
      '<span class="tlv-seg" role="group" aria-label="' + L().light + '"><button type="button" data-m="day">☀ ' + L().day + '</button><button type="button" data-m="night">🌙 ' + L().night + '</button></span>' +
      '<button class="tlv-act" type="button" aria-pressed="false">' + S.act + '</button>';
    var msg = document.createElement('p'); msg.className = 'tlv-msg'; msg.setAttribute('aria-live', 'polite');
    host.insertAdjacentElement('afterend', bar); bar.insertAdjacentElement('afterend', msg);

    var tilt = el.querySelector('.tlv-tilt'), float = el.querySelector('.tlv-float'), temple = el.querySelector('.tlv-temple'), cv = el.querySelector('.tlv-fx'), g = cv.getContext('2d');
    var thali = el.querySelector('.tlv-thali'), prop = el.querySelector('.tlv-prop'), ripples = el.querySelector('.tlv-ripples');
    var aBtn = bar.querySelector('.tlv-act'), seg = bar.querySelectorAll('.tlv-seg button');
    var W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), pts = [], hi = [];
    // the canvas reaches well above the scene so lanterns can rise into the sky
    var OX = .25, OY = .6;
    function size() {
      var r = el.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * 1.5 * dpr); cv.height = Math.round(H * 1.78 * dpr);
      g.setTransform(dpr, 0, 0, dpr, W * OX * dpr, H * OY * dpr);
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(el);
    var probe = new Image(); probe.crossOrigin = 'anonymous'; probe.src = base + '.webp';
    probe.onload = function () {
      var c = document.createElement('canvas'), w = 60, h = Math.round(60 / ar); c.width = w; c.height = h;
      var x = c.getContext('2d'); x.drawImage(probe, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h).data;
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 200) { pts.push([i / w, j / h]); if (j < h * .45) hi.push([i / w, j / h]); }
    };
    var msgT;
    function say(s, ms) { clearTimeout(msgT); msg.textContent = s; msg.classList.toggle('on', !!s); if (ms) msgT = setTimeout(function () { msg.classList.remove('on'); }, ms); }
    function celebrate(text) {
      var r = temple.getBoundingClientRect();
      [0, 380, 760].forEach(function (ms) { setTimeout(function () { sound(psnd, .2); }, ms); });
      haptic([20, 60, 20, 60, 40]);
      if (ctx && ctx.petals) ctx.petals(46, false);
      if (ctx && ctx.sparks) { ctx.sparks(r.left + r.width / 2, r.top + r.height * .3, 40); setTimeout(function () { ctx.sparks(r.left + r.width / 2, r.top + r.height * .6, 30); }, 400); }
      say(text, 7000);
    }

    /* ---- light ---- */
    var lit = 0, tw = null, waveA = 0, mode, beat = 0;
    function setLit(to, dur) { tw = { from: lit, to: to, t0: performance.now(), dur: dur }; }
    function setMode(m, instant) {
      mode = m;
      seg.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'); });
      if (instant) { lit = m === 'night' ? 1 : 0; tw = null; } else setLit(m === 'night' ? 1 : 0, 2600);
    }
    var h0 = istHour(), night0 = q.get('night') === '1' || (q.get('night') !== '0' && (h0 >= 18 || h0 < 6));
    setMode(night0 ? 'night' : 'day', true);
    seg.forEach(function (b) { b.onclick = function () { if (mode !== b.dataset.m) { setMode(b.dataset.m); if (b.dataset.m === 'night') sound(psnd, .08); } }; });

    /* ---- tap the scene ---- */
    function offer(x, y) {
      var r = temple.getBoundingClientRect(), lx = x == null ? r.width / 2 : x - r.left, ly = y == null ? r.height * .45 : y - r.top;
      var i = document.createElement('i'); i.style.left = lx + 'px'; i.style.top = ly + 'px'; i.style.setProperty('--s', (Math.max(r.width, r.height) / 4).toFixed(0));
      i.addEventListener('animationend', function () { i.remove(); }); ripples.appendChild(i);
      sound(drum ? 'dhum' : psnd, drum ? .35 : .14); haptic(12);
      if (ctx && ctx.sparks) ctx.sparks(r.left + lx, r.top + ly, 18);
      if (ctx && ctx.petals) ctx.petals(22, false);
      askGyro();
    }
    temple.addEventListener('click', function (e) { if (!(ritual.busy && ritual.busy())) offer(e.clientX, e.clientY); });
    temple.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); offer(); } });

    /* ---- the prop: a damped pendulum (bell / lantern / chime) or a dhol ---- */
    var bA = 0, bW = 0, lastRing = 0, drag = null, drumHit = 0;
    function kick(v, soft) { if (!prop || drum || (reduced && soft)) return; if (soft) { if (Math.abs(bW) < 1) bW = Math.max(-1, Math.min(1, bW + v)); } else bW += v; }
    function strike() { var now = performance.now(), s = Math.abs(bW); if (s > 1.3 && now - lastRing > 220) { lastRing = now; sound(psnd, Math.min(0.26, 0.05 + s * 0.035)); haptic(8); } }
    function hitDrum(side) {
      sound(side === 'L' ? 'dhum' : 'tak', side === 'L' ? .45 : .32); haptic(side === 'L' ? 18 : 8);
      drumHit = 1; beat = 1;
      var r = prop.getBoundingClientRect(); if (ctx && ctx.sparks) ctx.sparks(r.left + r.width * (side === 'L' ? .3 : .7), r.top + r.height * .4, side === 'L' ? 10 : 5);
    }
    if (!prop) { /* no prop for this scene */ }
    else if (drum) {
      prop.addEventListener('pointerdown', function (e) { var r = prop.getBoundingClientRect(); hitDrum(e.clientX < r.left + r.width / 2 ? 'L' : 'R'); askGyro(); });
      prop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hitDrum(e.key === ' ' ? 'R' : 'L'); } });
    } else {
      prop.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, moved: 0 }; prop.setPointerCapture(e.pointerId); askGyro(); });
      prop.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); bW += dx * 0.09; });
      prop.addEventListener('pointerup', function (e) {
        if (drag && drag.moved < 6) { var r = prop.getBoundingClientRect(); bW += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 4.2; }
        drag = null;
      });
      prop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bW += 4.2; } });
      // a wind chime also answers to a breeze: brushing past it with the mouse sets it moving
      if (cfg.prop && cfg.prop.sound === 'chime') prop.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') bW += (Math.random() < .5 ? -1 : 1) * 2.4; });
    }

    /* ---- rituals ---- */
    var flyers = []; // lanterns and diyas in flight: {img, x, y, t0, ...}
    function flyer(src, w) { var im = document.createElement('img'); im.className = 'tlv-fly'; im.src = src; im.alt = ''; im.style.width = w + 'px'; float.appendChild(im); return im; }
    var ritual = {};
    if (k === 'temple') ritual = aartiRitual();
    else if (k === 'gurdwara') ritual = countRitual(null, 'mala');
    else if (k === 'royal') ritual = countRitual(AB + '/assets/scenes/skylantern.webp', 'lantern');
    else if (k === 'ivory') ritual = countRitual(AB + '/assets/scenes/dove.webp', 'dove');
    else if (k === 'marigold') ritual = dholRitual();
    else if (k === 'goa') ritual = countRitual(AB + '/assets/scenes/skylantern.webp', 'lantern');
    else if (k === 'udaipur' || k === 'rishikesh') ritual = countRitual(AB + '/assets/scenes/floatdiya.webp', 'diya');
    else if (k === 'swiss' || k === 'kerala' || k === 'andaman' || k === 'mussoorie') ritual = countRitual(null, 'mala');
    aBtn.onclick = function () { ritual.go(); };

    function countRitual(src, type) {
      var n = 0;
      function launch(x) {
        if (type === 'mala') {
          // each press lights another row of lamps, rising from the sarovar to the domes
          n++; aBtn.style.setProperty('--pr', Math.min(1, n / 3)); haptic(10);
          for (var j = 0; j < 26 && pts.length; j++) { var pp = pts[Math.floor(Math.random() * pts.length)]; if (pp[1] > 1 - Math.min(1, n / 3) - .05) twinkles.push({ x: pp[0] * W, y: pp[1] * H, t0: t + Math.random() * .8, life: 2 + Math.random() * 2, s: 1 + Math.random() }); }
          setLit(Math.min(1, n / 3), 1800);
          if (n === 3) setTimeout(function () { mode = 'night'; seg.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === 'night' ? 'true' : 'false'); }); celebrate(S.done); aBtn.textContent = S.again; n = 0; }, 1900);
          else say(S.go, 3000);
          return;
        }
        var w = type === 'lantern' ? Math.max(34, H * .14) : type === 'dove' ? Math.max(72, H * .34) : Math.max(42, H * .16);
        // doves take off from the arch, alternating sides, and glide away over the sea
        var f = { el: flyer(src, w), w: w, type: type, t0: t, x: x == null ? W * (type === 'dove' ? .5 + (Math.random() - .5) * .12 : .3 + Math.random() * .4) : x, y: type === 'lantern' ? H * .92 : type === 'dove' ? H * .62 : H * 1.02, ph: Math.random() * 6, dir: type === 'dove' ? (n % 2 ? -1 : 1) : Math.random() < .5 ? -1 : 1 };
        if (type === 'dove') f.el.style.filter = 'drop-shadow(0 3px 5px rgba(110,70,50,.38))';   // reads against the pale arch
        flyers.push(f); n++;
        aBtn.style.setProperty('--pr', Math.min(1, n / 3));
        sound(psnd, .1); haptic(10);
        if (type === 'dove') { if (n === 3) setTimeout(function () { celebrate(S.done); aBtn.textContent = S.again; }, 1600); else if (n < 3) say(S.go, 3800); return; }
        if (mode !== 'night' || lit < 1) setLit(Math.min(1, Math.max(lit, n / 3)), 1800);
        if (n === 3) { setTimeout(function () { mode = 'night'; seg.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === 'night' ? 'true' : 'false'); }); celebrate(S.done); aBtn.textContent = S.again; }, 1600); }
        else if (n < 3) say(S.go, 3800);
      }
      // at night, tapping the sky above the scene releases one where you tapped
      el.addEventListener('click', function (e) {
        if (type !== 'lantern' || lit < .5 || e.target.closest('.tlv-temple,.tlv-prop')) return;
        var r = el.getBoundingClientRect(); launch(e.clientX - r.left);
      });
      return { go: function () { launch(); }, busy: function () { return false; } };
    }

    function dholRitual() {
      // bhangra chaal: D . T D | T . D T  (dhum on the left head, tak on the right)
      var pat = ['L', '', 'R', 'L', 'R', '', 'L', 'R'], on = false, step = 0, next = 0, bars = 0;
      return {
        go: function () {
          if (on) { on = false; aBtn.setAttribute('aria-pressed', 'false'); return; }
          on = true; step = 0; bars = 0; next = t; aBtn.setAttribute('aria-pressed', 'true'); say(S.go, 4000);
        },
        busy: function () { return false; },
        tick: function () {
          if (!on) return;
          while (t >= next) {
            var s = pat[step % 8];
            if (s) { hitDrum(s); if (s === 'L' && ctx && ctx.petals && step % 4 === 0) ctx.petals(6, false); }
            step++; next += 60 / 168 / 2;
            if (step % 8 === 0) { bars++; aBtn.style.setProperty('--pr', Math.min(1, bars / 6)); if (bars === 3 && lit < .5) setLit(1, 2000), mode = 'night', seg.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === 'night' ? 'true' : 'false'); }); }
            if (bars >= 6) { on = false; aBtn.setAttribute('aria-pressed', 'false'); aBtn.textContent = S.again; celebrate(S.done); break; }
          }
        }
      };
    }

    function aartiRitual() {
      var a = { on: false, swept: 0, last: null, dragging: false, idle: 0, th: Math.PI / 2, x: 0, y: 0, rounds: 0 };
      function C() { return { x: W * .5, y: H * .56, rx: W * .36, ry: H * .3 }; }
      function place() { var tw2 = thali.offsetWidth || 90, th2 = thali.offsetHeight || 77; thali.style.transform = 'translate(' + (a.x - tw2 / 2).toFixed(1) + 'px,' + (a.y - th2 * .62).toFixed(1) + 'px) translateZ(70px)'; }
      function flame() { var th2 = thali.offsetHeight || 77; return { x: a.x, y: a.y - th2 * .62 + th2 * .246 }; }
      thali.addEventListener('pointerdown', function (e) { if (!a.on) return; a.dragging = true; thali.setPointerCapture(e.pointerId); e.preventDefault(); });
      thali.addEventListener('pointermove', function (e) { if (!a.dragging) return; var r = el.getBoundingClientRect(); a.x = e.clientX - r.left; a.y = e.clientY - r.top + (thali.offsetHeight || 77) * .2; a.idle = 0; place(); });
      thali.addEventListener('pointerup', function () { a.dragging = false; });
      return {
        go: function () {
          if (a.on) { a.on = false; thali.classList.add('out'); aBtn.setAttribute('aria-pressed', 'false'); say(''); return; }
          var c = C(); a.on = true; a.swept = 0; a.rounds = 0; a.last = null; a.idle = .5; a.th = Math.PI / 2;
          a.x = c.x; a.y = c.y + c.ry + H * .25; place();
          thali.classList.remove('out'); aBtn.setAttribute('aria-pressed', 'true'); aBtn.style.setProperty('--pr', 0);
          say(S.go); sound('bell', .1);
          if (mode === 'night') setMode('day', true);
        },
        busy: function () { return a.on; },
        tick: function (dt) {
          if (!a.on) return;
          var c = C();
          if (!a.dragging) {
            a.idle += dt;
            if (a.idle > 1.6) {
              var tgt = Math.atan2((a.y - c.y) / c.ry, (a.x - c.x) / c.rx);
              if (a.idle < 1.7) a.th = tgt;
              a.th += dt * (Math.PI * 2 / 2.8);
              var ex = c.x + c.rx * Math.cos(a.th), ey = c.y + c.ry * Math.sin(a.th), m = Math.min(1, dt * 6);
              a.x += (ex - a.x) * m; a.y += (ey - a.y) * m; place();
            }
          }
          var ang = Math.atan2(a.y - c.y, a.x - c.x), near = Math.hypot((a.x - c.x) / c.rx, (a.y - c.y) / c.ry) < 2.2;
          if (a.last != null && near) { var d = ang - a.last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a.swept += Math.abs(d); }
          a.last = ang;
          var pr = Math.min(1, a.swept / (Math.PI * 6)), rounds = Math.floor(a.swept / (Math.PI * 2));
          aBtn.style.setProperty('--pr', pr.toFixed(3));
          if (rounds > a.rounds && rounds < 3) { a.rounds = rounds; sound('bell', .16); haptic(15); }
          if (!tw && pr > lit) lit += (pr - lit) * Math.min(1, dt * 3);
          var f = flame(); trail.push({ x: f.x, y: f.y, t: t });
          if (pr >= 1) {
            a.on = false; aBtn.setAttribute('aria-pressed', 'false'); aBtn.textContent = S.again; setMode('night');
            [0, 380, 760].forEach(function (ms) { setTimeout(function () { sound('bell', .2); }, ms); });
            celebrate(S.done); setTimeout(function () { thali.classList.add('out'); }, 1400);
          }
        },
        flame: function () { return a.on ? flame() : null; }
      };
    }

    /* ---- mouse tilt ---- */
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || reduced) return;
      var r = el.getBoundingClientRect(); tiltIn.src = 'mouse';
      tiltIn.x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
      tiltIn.y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    });
    el.addEventListener('pointerleave', function () { if (tiltIn.src === 'mouse') { tiltIn.x = 0; tiltIn.y = 0; } });

    /* ---- particles ---- */
    var twinkles = [], flies = [], glint = null, nextGlint = 1.5, fauna = [], trail = [];
    var nF = cfg.fauna === 'butterflies' ? 5 : 3;
    for (var b = 0; b < nF; b++) fauna.push({ ph: b * 2.1, sp: .32 + b * .05, r: .62 + (b % 3) * .12, hy: .1 + (b % 3) * .05, f: Math.random() * 6, hue: ['#e07a2a', '#d23b6a', '#f2b51c', '#7a4bd0', '#2a9a8a'][b % 5], x: Math.random(), y: .3 + Math.random() * .5, vx: 0, vy: 0 });
    function starAt(x, y, s, a, col) {
      var gr = g.createRadialGradient(x, y, 0, x, y, s * 3);
      gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 3, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(255,253,240,' + (a * .9) + ')'; g.lineWidth = .8;
      g.beginPath(); g.moveTo(x - s * 2.4, y); g.lineTo(x + s * 2.4, y); g.moveTo(x, y - s * 2.4); g.lineTo(x, y + s * 2.4); g.stroke();
    }
    function glow(x, y, r, col, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    function drawFauna(dt, day) {
      fauna.forEach(function (bd) {
        if (cfg.fauna === 'butterflies') {
          // wander on a soft random walk around the haveli
          bd.vx += (Math.random() - .5) * dt * 1.2; bd.vy += (Math.random() - .5) * dt * 1.2; bd.vx *= .96; bd.vy *= .96;
          bd.x += bd.vx * dt; bd.y += bd.vy * dt;
          if (bd.x < -.1 || bd.x > 1.1) bd.vx = -bd.vx; if (bd.y < .05 || bd.y > .95) bd.vy = -bd.vy;
          bd.x = Math.max(-.12, Math.min(1.12, bd.x)); bd.y = Math.max(.03, Math.min(.97, bd.y));
          bd.f += dt * 16; var x = bd.x * W, y = bd.y * H, s = 5.5, fl = Math.abs(Math.sin(bd.f));
          g.globalAlpha = day * .9; g.fillStyle = bd.hue;
          g.beginPath(); g.ellipse(x - s * .55 * fl, y - s * .3, s * fl, s * .8, -.5, 0, 6.283); g.fill();
          g.beginPath(); g.ellipse(x + s * .55 * fl, y - s * .3, s * fl, s * .8, .5, 0, 6.283); g.fill();
          g.fillStyle = '#3a2014'; g.fillRect(x - .7, y - s * .8, 1.4, s * 1.4); g.globalAlpha = 1;
          return;
        }
        bd.ph += dt * bd.sp * (cfg.fauna === 'gulls' ? .6 : 1); bd.f += dt * (cfg.fauna === 'gulls' ? 4 : 9 + bd.sp * 6);
        var bx = W * .5 + Math.cos(bd.ph) * W * bd.r, by = H * bd.hy + Math.sin(bd.ph) * H * .06 + Math.sin(bd.ph * 2.3) * H * .02;
        var depth = (Math.sin(bd.ph) + 1) / 2, s = (cfg.fauna === 'gulls' ? 6 : 4) + depth * 5, fl2 = Math.sin(bd.f) * (cfg.fauna === 'gulls' ? .5 : .9);
        var col = cfg.fauna === 'gulls' ? '90,100,120' : cfg.fauna === 'pigeons' ? '80,80,96' : '70,40,24';
        g.strokeStyle = 'rgba(' + col + ',' + ((.35 + depth * .5) * day).toFixed(3) + ')'; g.lineWidth = 1.2 + depth * .6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(bx - s, by - s * fl2 * .6); g.quadraticCurveTo(bx - s * .45, by - s * (.2 + fl2 * .5), bx, by); g.quadraticCurveTo(bx + s * .45, by - s * (.2 + fl2 * .5), bx + s, by - s * fl2 * .6); g.stroke();
      });
    }

    /* ---- frame loop ---- */
    var raf = 0, last = performance.now(), t = 0, visible = true, tx = 0, ty = 0;
    var api = { lastScroll: scrollY, kick: kick };
    cur = api;
    function frame(now) {
      if (!el.isConnected) { cancelAnimationFrame(raf); if (cur === api) cur = null; flyers.forEach(function (f) { f.el.remove(); }); return; }
      var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      if (tw) { var kk = Math.max(0, Math.min(1, (now - tw.t0) / tw.dur)), e = kk < .5 ? 2 * kk * kk : 1 - Math.pow(-2 * kk + 2, 2) / 2; lit = tw.from + (tw.to - tw.from) * e; if (kk >= 1) tw = null; }
      lit = lit > 0 ? Math.min(1, lit) : 0;   // never outside 0..1 (a negative level once crashed the fireflies)
      waveA += ((tw || (ritual.busy && ritual.busy())) ? 1 - waveA : -waveA) * Math.min(1, dt * 4);
      beat = Math.max(0, beat - dt * 6);
      el.style.setProperty('--lit', (-16 + 116 * lit).toFixed(2)); el.style.setProperty('--p', lit.toFixed(3)); el.style.setProperty('--wave', waveA.toFixed(3)); el.style.setProperty('--beat', beat.toFixed(3));
      if (!reduced) {
        var gx = tiltIn.src ? tiltIn.x : Math.sin(t * .35) * .25, gy = tiltIn.src ? tiltIn.y : Math.sin(t * .27) * .15;
        tx += (gx - tx) * Math.min(1, dt * 5); ty += (gy - ty) * Math.min(1, dt * 5);
        tilt.style.transform = 'rotateY(' + (tx * 11).toFixed(2) + 'deg) rotateX(' + (-ty * 8).toFixed(2) + 'deg)';
      }
      if (!prop) { /* nothing to swing */ }
      else if (drum) { drumHit = Math.max(0, drumHit - dt * 7); prop.style.transform = 'scale(' + (1 + drumHit * .06).toFixed(3) + ',' + (1 - drumHit * .05).toFixed(3) + ') rotate(' + (-drumHit * 3).toFixed(2) + 'deg)'; }
      else {
        var pa = bA; bW += (-26 * Math.sin(bA) - 1.1 * bW) * dt; bA += bW * dt; bA = Math.max(-1.1, Math.min(1.1, bA));
        if ((pa > 0) !== (bA > 0)) strike();
        prop.style.transform = 'rotate(' + (bA * 57.3).toFixed(2) + 'deg)';
      }
      if (ritual.tick) ritual.tick(dt);
      // lanterns rise, diyas drift out to sea
      for (var fi = flyers.length - 1; fi >= 0; fi--) {
        var f = flyers[fi], age = t - f.t0, sc, op;
        if (f.type === 'lantern') {
          f.y -= dt * (18 + age * 9); f.x += Math.sin(age * .9 + f.ph) * dt * 14;
          sc = Math.max(.25, 1 - age / 14); op = Math.min(1, age * 2) * Math.max(0, Math.min(1, (f.y + H * .55) / (H * .25)));
          if (op <= 0 && age > 2) { f.el.remove(); flyers.splice(fi, 1); continue; }
        } else if (f.type === 'dove') {
          f.x += f.dir * dt * W * (.06 + age * .035); f.y -= dt * H * (.1 + age * .02); f.ph += dt * (age < 1.2 ? 11 : 6);   // quick wingbeats at take-off, then a glide
          sc = Math.max(.2, 1.05 - age / 7); op = Math.min(1, age * 3) * Math.max(0, 1 - Math.max(0, age - 4.5) / 1.5);
          if (age > 6) { f.el.remove(); flyers.splice(fi, 1); continue; }
          f.el.style.transform = 'translate(' + (f.x - f.w / 2).toFixed(1) + 'px,' + (f.y - f.w / 2).toFixed(1) + 'px) scale(' + (sc * f.dir).toFixed(3) + ',' + (sc * (1 + Math.sin(f.ph) * (age < 1.2 ? .14 : .05))).toFixed(3) + ') rotate(' + (-8 + Math.sin(f.ph * .3) * 4).toFixed(2) + 'deg)';
          f.el.style.opacity = op.toFixed(3); f.sc = sc; f.op = op; continue;
        } else {
          f.x += f.dir * dt * (W * .05); f.y -= dt * H * .018; sc = Math.max(.3, 1 - age / 16); f.ph += dt * 2.2;
          op = Math.min(1, age * 1.5) * Math.max(0, 1 - Math.max(0, age - 11) / 3);
          if (age > 14) { f.el.remove(); flyers.splice(fi, 1); continue; }
        }
        var bob = f.type === 'diya' ? Math.sin(f.ph) * 3 : 0;
        f.el.style.transform = 'translate(' + (f.x - f.w / 2).toFixed(1) + 'px,' + (f.y - f.w / 2 + bob).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ') rotate(' + (f.type === 'diya' ? Math.sin(f.ph * .7) * 4 : Math.sin(age + f.ph) * 3).toFixed(2) + 'deg)';
        f.el.style.opacity = op.toFixed(3); f.sc = sc; f.op = op;
      }
      // canvas
      g.clearRect(-W * OX, -H * OY, W * 1.5, H * 1.78);
      if (visible && !reduced) {
        g.globalCompositeOperation = 'lighter';
        var want = Math.round(70 * lit);
        while (twinkles.length < want && pts.length) { var pp = pts[Math.floor(Math.random() * pts.length)]; twinkles.push({ x: pp[0] * W, y: pp[1] * H, t0: t, life: 1.2 + Math.random() * 2.4, s: .7 + Math.random() * 1.1 }); }
        for (var i = twinkles.length - 1; i >= 0; i--) {
          var w = twinkles[i], a = (t - w.t0) / w.life;
          if (a >= 1 || twinkles.length > want + 4) { twinkles.splice(i, 1); continue; }
          starAt(w.x, w.y, w.s, (Math.sin(a * Math.PI) * .8 * lit * (1 + beat * .6)).toFixed(3), '255,206,110');
        }
        while (flies.length < Math.round(14 * lit)) flies.push({ x: Math.random() * W * 1.3 - W * .15, y: H * (.2 + Math.random() * .8), p: Math.random() * 6, v: .3 + Math.random() * .5 });
        if (flies.length > Math.round(14 * lit)) flies.length = Math.round(14 * lit);
        flies.forEach(function (fl) {
          fl.p += dt * fl.v; fl.x += Math.cos(fl.p * 1.3) * dt * 14; fl.y += Math.sin(fl.p) * dt * 10;
          glow(fl.x, fl.y, 7, '240,255,170', ((.35 + .35 * Math.sin(fl.p * 3)) * lit).toFixed(3));
        });
        nextGlint -= dt;
        if (nextGlint < 0 && hi.length && lit < .5) { var hp = hi[Math.floor(Math.random() * hi.length)]; glint = { x: hp[0] * W, y: hp[1] * H, t0: t }; nextGlint = 2.2 + Math.random() * 2.5; }
        if (glint) { var ga = (t - glint.t0) / .9; if (ga >= 1) glint = null; else starAt(glint.x, glint.y, 1.6, (Math.sin(ga * Math.PI) * (1 - lit)).toFixed(3), '255,248,220'); }
        // warm glow around lanterns and diyas, and the diya's reflection on the water
        flyers.forEach(function (f) {
          if (f.type === 'dove') { glow(f.x, f.y, f.w * .6 * (f.sc || 1), '255,240,225', ((f.op || 0) * .18).toFixed(3)); return; }   // a soft sunlit halo
          var gx2 = f.x, gy2 = f.y + (f.type === 'lantern' ? f.w * .25 : -f.w * .1);
          glow(gx2, gy2, f.w * (f.type === 'lantern' ? 1.1 : .8) * (f.sc || 1), '255,170,70', ((f.op || 0) * .45).toFixed(3));
          if (f.type === 'diya') glow(gx2, f.y + f.w * .45, f.w * .7 * (f.sc || 1), '255,190,100', ((f.op || 0) * .25).toFixed(3));
        });
        // ivory: moonlit / sunlit ripples along the shore
        if (k === 'ivory') {
          g.globalCompositeOperation = 'source-over'; g.lineWidth = 1;
          for (var r2 = 0; r2 < 4; r2++) {
            var yy = H * (1.02 + r2 * .035), amp = 2 + r2;
            g.strokeStyle = 'rgba(' + (lit > .5 ? '200,220,255' : '120,170,200') + ',' + (.35 - r2 * .06).toFixed(2) + ')';
            g.beginPath(); for (var xx = -W * .1; xx <= W * 1.1; xx += 6) { var yv = yy + Math.sin(xx * .05 + t * (1.2 + r2 * .3) + r2) * amp; if (xx === -W * .1) g.moveTo(xx, yv); else g.lineTo(xx, yv); } g.stroke();
          }
          g.globalCompositeOperation = 'lighter';
        }
        var cut = t - .9; while (trail.length && trail[0].t < cut) trail.shift();
        trail.forEach(function (p2) {
          var al = 1 - (t - p2.t) / .9, rr = 4 + 10 * al, gr = g.createRadialGradient(p2.x, p2.y, 0, p2.x, p2.y, rr);
          gr.addColorStop(0, 'rgba(255,214,120,' + (al * .55).toFixed(3) + ')'); gr.addColorStop(.5, 'rgba(255,140,40,' + (al * .25).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,120,30,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(p2.x, p2.y, rr, 0, 6.283); g.fill();
        });
        var fp = ritual.flame && ritual.flame();
        if (fp) glow(fp.x, fp.y, (16 + Math.sin(t * 22) * 2) * 2.4, '255,210,140', .75);
        g.globalCompositeOperation = 'source-over';
        var day = 1 - lit; if (day > .05) drawFauna(dt, day);
      }
      raf = requestAnimationFrame(frame);
    }
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(el);
    raf = requestAnimationFrame(frame);
    return true;
  }

  window.LiveScene = { mount: mount, scene: sceneCfg, temple: templeCfg, sound: sound };
  window.TempleLive = { mount: function (crest, id, ctx) { return mount(crest, templeCfg(id), ctx); } };
})();
