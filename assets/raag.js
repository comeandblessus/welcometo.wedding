/* Welcome To Wedding — generative wedding music, composed live in the browser (WebAudio).
 * A tanpura drone (Pa–Sa'–Sa'–Sa) under a lead instrument improvising in a raag.
 * Each temple has its own raag, instrument and percussion; other themes use Bhoopali on bansuri.
 * No audio files, nothing to license, and it never repeats exactly.
 *
 *   Raag.start('meenakshi')   // preset id (temple id or raag id); must run from a user gesture (tap)
 *   Raag.stop()
 *   Raag.playing / Raag.current / Raag.PRESETS
 */
(function () {
  'use strict';
  var PRESETS = {
    //            scale = semitones from Sa (Pa below … upper Pa), lead instrument, tempo (note-length factor), percussion
    bhoopali:    { name: { en: 'Raag Bhoopali', hi: 'राग भूपाली' }, lead: 'flute', inst: { en: 'bansuri', hi: 'बाँसुरी' }, scale: [-5, -3, 0, 2, 4, 7, 9, 12, 14, 16, 19], tempo: 1, sa: 146.83 },
    kedarnath:   { name: { en: 'Raag Bhairav', hi: 'राग भैरव' }, lead: 'flute', inst: { en: 'bansuri, damru & temple bells', hi: 'बाँसुरी, डमरू और घंटियाँ' }, scale: [-5, -4, -1, 0, 1, 4, 5, 7, 8, 11, 12, 13, 16], tempo: 1.35, sa: 138.59, drum: 'damru', bells: true },
    golden:      { name: { en: 'Raag Asa', hi: 'राग आसा' }, lead: 'harmonium', inst: { en: 'harmonium, in the kirtan style', hi: 'हारमोनियम, कीर्तन शैली में' }, scale: [-5, -3, 0, 2, 5, 7, 9, 12, 14, 17], tempo: 1.25, sa: 146.83 },
    kashi:       { name: { en: 'Raag Bhairavi', hi: 'राग भैरवी' }, lead: 'shehnai', inst: { en: 'shehnai, as in Banaras', hi: 'शहनाई, बनारस की तरह' }, scale: [-5, -4, -2, 0, 1, 3, 5, 7, 8, 10, 12, 13, 15], tempo: 1.1, sa: 155.56, drum: 'damru' },
    kamakhya:    { name: { en: 'Raag Durga', hi: 'राग दुर्गा' }, lead: 'flute', inst: { en: 'bansuri & temple bells', hi: 'बाँसुरी और घंटियाँ' }, scale: [-5, -3, 0, 2, 5, 7, 9, 12, 14, 17, 19], tempo: 1, sa: 146.83, bells: true },
    jagannath:   { name: { en: 'Raag Yaman', hi: 'राग यमन' }, lead: 'flute', inst: { en: 'bansuri, Krishna’s flute', hi: 'बाँसुरी, कृष्ण की बंसी' }, scale: [-5, -3, -1, 0, 2, 4, 6, 7, 9, 11, 12, 14, 16], tempo: 1.1, sa: 146.83, bells: true },
    somnath:     { name: { en: 'Raag Shivranjani', hi: 'राग शिवरंजनी' }, lead: 'santoor', inst: { en: 'santoor & damru', hi: 'संतूर और डमरू' }, scale: [-5, -3, 0, 2, 3, 7, 9, 12, 14, 15, 19], tempo: 1.2, sa: 146.83, drum: 'damru' },
    meenakshi:   { name: { en: 'Raag Mohanam', hi: 'राग मोहनम' }, lead: 'nadaswaram', inst: { en: 'nadaswaram & thavil', hi: 'नादस्वरम और तविल' }, scale: [-5, -3, 0, 2, 4, 7, 9, 12, 14, 16, 19], tempo: 0.85, sa: 146.83, drum: 'thavil' }
  };

  var ac, master, dry, verb, timer, playing = false, current = null, P = PRESETS.bhoopali;
  var nextCycle = 0, nextNote = 0, nextDrum = 0, nextBell = 0, idx = 2, lastF = 0;
  function hz(semi, oct) { return P.sa * (oct || 1) * Math.pow(2, semi / 12); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function setup() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    dry = ac.createGain(); dry.gain.value = 0.75; dry.connect(master);
    verb = ac.createConvolver();
    var len = ac.sampleRate * 3, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = buf; var wet = ac.createGain(); wet.gain.value = 0.45; verb.connect(wet); wet.connect(master);
    return true;
  }
  function out(node, verbOnly) { if (!verbOnly) node.connect(dry); node.connect(verb); }
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + (hold || 0) + rel);
  }
  function osc(type, f, t, stop) { var o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }
  function glide(o, f, t, time) { if (lastF) { o.frequency.setValueAtTime(lastF, t); o.frequency.exponentialRampToValueAtTime(f, t + time); } }
  function vibrato(o, f, t, rate, depth, delay) {
    var v = ac.createOscillator(), g = ac.createGain();
    v.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * depth, t + delay);
    v.connect(g); g.connect(o.frequency); v.start(t); v.stop(t + 8);
  }

  /* ---------- drone ---------- */
  function pluck(f, t, vol) {
    var o = osc('sawtooth', f, t, t + 3.7), o2 = osc('sawtooth', f * 1.003, t, t + 3.7), lp = ac.createBiquadFilter(), g = ac.createGain();
    lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(380, t + 2.6);
    env(g, t, 0.02, vol, 0, 3.5);
    o.connect(lp); o2.connect(lp); lp.connect(g); out(g);
  }
  function reedDrone(t, len) {
    // harmonium bellows holding Sa + Pa underneath kirtan
    [0, 7, 12].forEach(function (s, k) {
      var o = osc('sawtooth', hz(s) / (k === 2 ? 1 : 2), t, t + len + 0.6), lp = ac.createBiquadFilter(), g = ac.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.018, t + 0.6); g.gain.setValueAtTime(0.018, t + len - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.5);
      o.connect(lp); lp.connect(g); out(g);
    });
  }

  /* ---------- lead instruments ---------- */
  var VOICES = {
    flute: function (f, t, dur, vol) {           // bansuri: breathy triangle, delayed vibrato, gentle meend
      var o = osc('triangle', f, t, t + dur + 0.5), o2 = osc('sine', f * 2, t, t + dur + 0.5), lp = ac.createBiquadFilter(), g = ac.createGain(), g2 = ac.createGain();
      glide(o, f, t, 0.12); vibrato(o, f, t, 5.2, 0.006, Math.min(0.5, dur * 0.6));
      lp.type = 'lowpass'; lp.frequency.value = 2400; g2.gain.value = 0.18;
      env(g, t, 0.09, vol, dur * 0.6, 0.45);
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); out(g);
    },
    shehnai: function (f, t, dur, vol, bright) {  // double reed: nasal sawtooth through a formant, fast vibrato, wide glides
      f *= 2;
      var o = osc('sawtooth', f, t, t + dur + 0.5), bp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
      glide(o, f, t, 0.18); vibrato(o, f, t, 6.4, 0.009, 0.25);
      bp.type = 'peaking'; bp.frequency.value = bright ? 1700 : 1250; bp.Q.value = 2.2; bp.gain.value = 9;
      lp.type = 'lowpass'; lp.frequency.value = bright ? 4200 : 3200;
      env(g, t, 0.05, vol * (bright ? 0.42 : 0.36), dur * 0.75, 0.3);
      o.connect(bp); bp.connect(lp); lp.connect(g); out(g);
    },
    nadaswaram: function (f, t, dur, vol) { VOICES.shehnai(f, t, dur, vol, true); },
    harmonium: function (f, t, dur, vol) {      // two detuned reeds, square-ish, steady (no vibrato)
      var lp = ac.createBiquadFilter(), g = ac.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 2100;
      [1, 1.004].forEach(function (d) { var o = osc('square', f * 2 * d, t, t + dur + 0.4); glide(o, f * 2 * d, t, 0.05); o.connect(lp); });
      env(g, t, 0.06, vol * 0.22, dur * 0.8, 0.22);
      lp.connect(g); out(g);
    },
    santoor: function (f, t, dur, vol) {        // hammered strings: quick tremolo strikes that ring and fade
      f *= 2;
      var n = dur > 0.6 ? 4 : 2;
      for (var k = 0; k < n; k++) {
        var tt = t + k * 0.085, o = osc('triangle', f, tt, tt + 1.3), o2 = osc('sine', f * 3.01, tt, tt + 0.6), g = ac.createGain(), g2 = ac.createGain();
        g2.gain.value = 0.25; env(g, tt, 0.004, vol * (k ? 0.55 : 0.9), 0, 1.1);
        o.connect(g); o2.connect(g2); g2.connect(g); out(g);
      }
    }
  };

  /* ---------- percussion & bells ---------- */
  function hit(f0, f1, t, len, vol, noise) {
    var o = osc('sine', f0, t, t + len + 0.05), g = ac.createGain();
    o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.8);
    env(g, t, 0.003, vol, 0, len); o.connect(g); out(g);
    if (noise) {
      var nb = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate), d = nb.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      var src = ac.createBufferSource(), hp = ac.createBiquadFilter(), ng = ac.createGain();
      src.buffer = nb; hp.type = 'highpass'; hp.frequency.value = noise; ng.gain.value = vol * 0.6;
      src.connect(hp); hp.connect(ng); out(ng); src.start(t);
    }
  }
  function drums(t) {
    if (P.drum === 'thavil') {                    // thavil: deep thom + sharp ta, a lively 8-beat cycle
      var beat = 0.22 * P.tempo;
      [[0, 'D'], [2, 't'], [3, 't'], [4, 'D'], [5, 't'], [6, 'D'], [7, 't']].forEach(function (b) {
        if (b[1] === 'D') hit(110, 55, t + b[0] * beat, 0.35, 0.22, 0); else hit(420, 260, t + b[0] * beat, 0.08, 0.1, 2500);
      });
      return t + 8 * beat;
    }
    if (P.drum === 'damru') {                     // damru: a rattle of quick double-strikes, then silence
      var n = 6 + Math.floor(Math.random() * 6);
      for (var i = 0; i < n; i++) hit(330 + (i % 2) * 40, 220, t + i * 0.085, 0.07, 0.07, 1800);
      return t + 4 + Math.random() * 5;
    }
    return Infinity;
  }
  function bell(t, vol) {
    [[1, 1, 3.6], [2, .5, 2.6], [2.76, .35, 2], [5.4, .18, 1.2]].forEach(function (pt) {
      var o = osc('sine', 880 * pt[0], t, t + pt[2] + 0.1), g = ac.createGain();
      env(g, t, 0.004, pt[1] * vol, 0, pt[2]); o.connect(g); out(g, true);
    });
  }

  /* ---------- melody ---------- */
  function homes() { var h = []; P.scale.forEach(function (s, i) { if (s === 0 || s === 7 || s === 12) h.push(i); }); return h; }
  function phrase(t) {
    var n = 3 + Math.floor(Math.random() * 5), tt = t, voice = VOICES[P.lead] || VOICES.flute, H = homes();
    for (var i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(P.scale.length - 1, idx + pick([-2, -1, -1, 1, 1, 2])));
      var dur = pick([0.35, 0.5, 0.7, 1.0]) * P.tempo;
      if (i === n - 1) { idx = pick(H); dur = 1.6 * P.tempo; }
      voice(hz(P.scale[idx]), tt, dur, 0.16);
      tt += dur * 0.92;
    }
    lastF = 0;
    return tt + (0.8 + Math.random() * 1.6) * P.tempo;
  }

  function schedule() {
    var ahead = ac.currentTime + 1.2;
    while (nextCycle < ahead) {
      var cyc = 3.2 * Math.max(1, P.tempo * 0.9);
      pluck(hz(-5), nextCycle, 0.07); pluck(hz(0), nextCycle + cyc / 4, 0.06);
      pluck(hz(0), nextCycle + cyc / 2, 0.06); pluck(hz(-12), nextCycle + cyc * 3 / 4, 0.08);
      if (P.lead === 'harmonium') reedDrone(nextCycle, cyc);
      nextCycle += cyc;
    }
    while (nextNote < ahead) nextNote = phrase(nextNote);
    while (nextDrum < ahead) nextDrum = drums(nextDrum);
    if (P.bells) while (nextBell < ahead) { bell(nextBell, 0.05); nextBell += 9 + Math.random() * 8; }
  }

  window.Raag = {
    PRESETS: PRESETS,
    get playing() { return playing; },
    get current() { return current; },
    start: function (preset) {
      if (!ac && !setup()) return;
      if (ac.state === 'suspended') ac.resume();
      var id = PRESETS[preset] ? preset : 'bhoopali';
      if (playing && id === current) return;
      if (playing) this.stop(true);
      P = PRESETS[id]; current = id; playing = true;
      idx = P.scale.indexOf(0); lastF = 0;
      var t = ac.currentTime + 0.05;
      nextCycle = t + 0.1; nextNote = t + 2.2; nextDrum = P.drum ? t + 1.2 : Infinity; nextBell = t + 0.3;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.55, t + 2.5);
      clearInterval(timer); schedule(); timer = setInterval(schedule, 300);
    },
    stop: function (quick) {
      if (!ac || !playing) return; playing = false;
      clearInterval(timer);
      var t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + (quick ? 0.15 : 0.8));
    }
  };
})();
