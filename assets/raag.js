/* Welcome To Wedding — generative wedding music, composed live in the browser (WebAudio).
 * A tanpura drone (Pa–Sa'–Sa'–Sa cycle) under a bansuri-like melody that improvises in
 * Raag Bhoopali (Sa Re Ga Pa Dha). No audio files, nothing to license, and it never repeats exactly.
 * window.Raag.start() / .stop() / .playing   — must be started from a user gesture (tap).
 */
(function () {
  'use strict';
  var ac, master, dry, wet, timer, playing = false, nextCycle = 0, nextNote = 0, idx = 5;
  var SA = 146.83;                                    // D3 as Sa
  var SCALE = [-5, -3, 0, 2, 4, 7, 9, 12, 14, 16, 19]; // Pa, Dha (lower) … Sa Re Ga Pa Dha Sa' Re' Ga' Pa'
  function hz(semi) { return SA * Math.pow(2, semi / 12); }

  function setup() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    dry = ac.createGain(); dry.gain.value = 0.75; dry.connect(master);
    var verb = ac.createConvolver(), len = ac.sampleRate * 3, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = buf; wet = ac.createGain(); wet.gain.value = 0.45; verb.connect(wet); wet.connect(master);
    dry.verb = verb;
    return true;
  }
  function out(node) { node.connect(dry); node.connect(dry.verb); }

  // tanpura string: bright sawtooth through a closing low-pass, long decay
  function pluck(f, t, vol) {
    var o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; o2.type = 'sawtooth'; o2.frequency.value = f * 1.003;
    lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(380, t + 2.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    o.connect(lp); o2.connect(lp); lp.connect(g); out(g);
    o.start(t); o2.start(t); o.stop(t + 3.7); o2.stop(t + 3.7);
  }
  // bansuri: triangle + soft octave, breathy attack, delayed vibrato, gentle glide from the previous note
  var lastF = 0;
  function flute(f, t, dur, vol) {
    var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine';
    if (lastF) { o.frequency.setValueAtTime(lastF, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); } else o.frequency.setValueAtTime(f, t);
    o2.frequency.value = f * 2;
    vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.5, dur * 0.6));
    vib.connect(vg); vg.connect(o.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 2400;
    var o2g = ac.createGain(); o2g.gain.value = 0.18;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.09); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    o.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(g); out(g);
    [o, o2, vib].forEach(function (x) { x.start(t); x.stop(t + dur + 0.4); });
    lastF = f;
  }

  function phrase(t) {
    // a short random walk on the scale that leans home to Sa or Pa, then breathes
    var n = 3 + Math.floor(Math.random() * 5), tt = t;
    for (var i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(SCALE.length - 1, idx + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      var dur = [0.35, 0.5, 0.7, 1.0][Math.floor(Math.random() * 4)];
      if (i === n - 1) { idx = [2, 5, 7][Math.floor(Math.random() * 3)]; dur = 1.6; }
      flute(hz(SCALE[idx]), tt, dur, 0.16);
      tt += dur * 0.92;
    }
    lastF = 0;
    return tt + 0.8 + Math.random() * 1.6;
  }

  function schedule() {
    var ahead = ac.currentTime + 1.2;
    while (nextCycle < ahead) {
      // Pa (lower) – Sa' – Sa' – Sa (lower octave): the classic tanpura cycle
      pluck(hz(-5), nextCycle, 0.07);
      pluck(hz(0), nextCycle + 0.8, 0.06);
      pluck(hz(0), nextCycle + 1.6, 0.06);
      pluck(hz(-12), nextCycle + 2.4, 0.08);
      nextCycle += 3.2;
    }
    while (nextNote < ahead) nextNote = phrase(nextNote);
  }

  window.Raag = {
    get playing() { return playing; },
    start: function () {
      if (!ac && !setup()) return;
      if (ac.state === 'suspended') ac.resume();
      if (playing) return; playing = true;
      var t = ac.currentTime;
      nextCycle = t + 0.1; nextNote = t + 2.5;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.55, t + 2.5);
      schedule(); timer = setInterval(schedule, 300);
    },
    stop: function () {
      if (!ac || !playing) return; playing = false;
      clearInterval(timer);
      var t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 0.8);
    }
  };
})();
