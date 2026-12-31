/* Welcome To Wedding — temple silhouettes for the Temple theme.
 * Line drawings in one 300×640 frame, ground at y=640. Meenakshi is drawn in detail after the South Gopuram.
 * window.TEMPLES.svg(id, className) → '<img …>' of the painted temple; TEMPLES.line(id, className) → the line-drawn '<svg …>'.  window.TEMPLES.order is the display order in pickers.
 */
(function () {
  'use strict';
  var AB = (window.WTW_BASE || '').replace(/\/$/, '');   // asset base: '' on welcometo.wedding, the full origin on a couple's own domain
  var F = ' fill="currentColor" fill-opacity=".16"', F2 = ' fill="currentColor" fill-opacity=".26"';
  function p(d, extra) { return '<path d="' + d + '"' + (extra || '') + '/>'; }
  // curved Nagara spire
  function spire(cx, base, top, w, extra) {
    var mid = base - (base - top) * 0.55, sh = top + (base - top) * 0.12;
    return p('M' + (cx - w) + ' ' + base + 'C' + (cx - w) + ' ' + mid + ' ' + (cx - w * 0.45) + ' ' + sh + ' ' + cx + ' ' + top +
      'C' + (cx + w * 0.45) + ' ' + sh + ' ' + (cx + w) + ' ' + mid + ' ' + (cx + w) + ' ' + base + 'Z', extra === undefined ? F : extra);
  }
  function ribs(cx, base, top, w) { return spire(cx, base, top + 6, w * 0.5, '') + p('M' + cx + ' ' + base + 'V' + (top + 8)); }
  function kalash(cx, y, flag) {
    var s = '<ellipse cx="' + cx + '" cy="' + y + '" rx="22" ry="7"' + F2 + '/>' +
      '<ellipse cx="' + cx + '" cy="' + (y - 14) + '" rx="7" ry="9" fill="currentColor"/>' + p('M' + cx + ' ' + (y - 22) + 'V' + (y - 34));
    if (flag) s += p('M' + cx + ' ' + (y - 34) + 'V' + (y - 70)) + p('M' + cx + ' ' + (y - 70) + 'L' + (cx + 30) + ' ' + (y - 62) + 'L' + cx + ' ' + (y - 52) + 'Z', ' fill="currentColor" fill-opacity=".5"');
    return s;
  }
  function door(cx, base, w, h) { return p('M' + (cx - w) + ' ' + base + 'V' + (base - h + w) + 'Q' + cx + ' ' + (base - h - w * 0.4) + ' ' + (cx + w) + ' ' + (base - h + w) + 'V' + base); }
  function waves(y0, n) {
    var s = '', i, x, d;
    for (i = 0; i < n; i++) { d = 'M0 ' + (y0 + i * 13); for (x = 0; x < 300; x += 30) d += 'q7.5 -6 15 0t15 0'; s += p(d, ' stroke-width="1" opacity=".7"'); }
    return s;
  }

  var A = {
    kedarnath: function () {
      return p('M0 640V430L48 352L78 392L140 240L190 326L222 292L300 410V640', ' stroke-dasharray="3 6" fill="currentColor" fill-opacity=".06"') +
        p('M126 268l14-28 14 26M210 304l12-12 10 14', ' stroke-width="1"') +
        spire(150, 500, 330, 58) + ribs(150, 500, 330, 58) + kalash(150, 330, true) +
        '<rect x="62" y="540" width="176" height="100"' + F + '/>' + p('M50 542L150 466L250 542Z', F2) + p('M150 466V542', ' stroke-width="1"') +
        door(150, 640, 22, 72) + p('M84 640V560M216 640V560', ' stroke-width="1"');
    },
    golden: function () {
      var s = waves(604, 3) + p('M0 588H70M0 598H70', ' stroke-width="1.4"') + p('M18 588V566M44 588V566', ' stroke-width="1"') +
        '<rect x="70" y="440" width="160" height="152"' + F + '/>' + p('M66 440H234', ' stroke-width="2"') +
        '<rect x="100" y="392" width="100" height="48"' + F + '/>' +
        p('M106 392C94 334 138 312 150 256C162 312 206 334 194 392Z', F2) +
        p('M128 392C122 348 142 320 150 262M172 392C178 348 158 320 150 262', ' stroke-width="1"') +
        p('M150 256V226') + '<ellipse cx="150" cy="226" rx="10" ry="3.5" fill="currentColor"/>' + p('M150 222V212');
      [[82, 440, 12], [218, 440, 12], [110, 392, 8], [190, 392, 8]].forEach(function (c) {
        var x = c[0], y = c[1], r = c[2];
        s += p('M' + (x - r) + ' ' + y + 'C' + (x - r - 2) + ' ' + (y - r * 1.6) + ' ' + (x - 3) + ' ' + (y - r * 2.1) + ' ' + x + ' ' + (y - r * 2.8) +
          'C' + (x + 3) + ' ' + (y - r * 2.1) + ' ' + (x + r + 2) + ' ' + (y - r * 1.6) + ' ' + (x + r) + ' ' + y + 'Z', F2);
      });
      for (var i = 0; i < 5; i++) { s += door(90 + i * 30, 530, 8, 50) + door(90 + i * 30, 588, 8, 40); }
      return s;
    },
    kashi: function () {
      return '<rect x="30" y="580" width="240" height="60"' + F + '/>' + '<rect x="52" y="540" width="196" height="40"' + F + '/>' +
        spire(84, 560, 420, 32) + ribs(84, 560, 420, 32) + kalash(84, 420, false) +
        spire(216, 560, 420, 32) + ribs(216, 560, 420, 32) + kalash(216, 420, false) +
        spire(150, 548, 236, 74) + ribs(150, 548, 236, 74) + spire(150, 548, 236, 37, '') +
        p('M92 470H208M100 420H200M110 370H190M122 320H178', ' stroke-width="1" opacity=".6"') + kalash(150, 236, true) +
        door(150, 640, 20, 60);
    },
    kamakhya: function () {
      var s = p('M0 640V480Q150 390 300 480V640', ' stroke-dasharray="3 6" fill="currentColor" fill-opacity=".06"') +
        '<rect x="20" y="584" width="260" height="56"' + F + '/>' +
        '<rect x="28" y="532" width="84" height="52"' + F + '/>' + p('M16 538Q70 498 124 538Z', F2) +
        '<rect x="188" y="532" width="84" height="52"' + F + '/>' + p('M176 538Q230 498 284 538Z', F2) +
        p('M92 584C86 440 118 372 150 348C182 372 214 440 208 584Z', F);
      [-40, -20, 0, 20, 40].forEach(function (k) { s += p('M' + (150 + k) + ' 584Q' + (150 + k * 0.55) + ' 440 150 352', ' stroke-width="1"'); });
      return s + p('M96 520H204M100 470H200', ' stroke-width="1" opacity=".6"') + kalash(150, 348, true) + door(150, 640, 18, 50);
    },
    jagannath: function () {
      var s = '<rect x="10" y="604" width="280" height="36"' + F + '/>' +
        p('M96 604L112 330C116 226 216 226 220 330L236 604Z', F);
      [-48, -26, 0, 26, 48].forEach(function (k) { s += p('M' + (166 + k) + ' 604Q' + (166 + k * 0.72) + ' 420 ' + (166 + k * 0.6) + ' 290', ' stroke-width="1"'); });
      s += p('M104 500H228M110 410H222', ' stroke-width="1" opacity=".6"');
      s += '<ellipse cx="166" cy="236" rx="32" ry="10"' + F2 + '/>' + '<ellipse cx="166" cy="222" rx="9" ry="10" fill="currentColor"/>' +
        '<circle cx="166" cy="190" r="16"/>';
      for (var a = 0; a < 8; a++) { var r = a * Math.PI / 4; s += p('M166 190L' + (166 + 16 * Math.cos(r)).toFixed(1) + ' ' + (190 + 16 * Math.sin(r)).toFixed(1), ' stroke-width="1"'); }
      s += p('M166 174V120') + p('M166 120L200 130L166 142Z', ' fill="currentColor" fill-opacity=".5"');
      for (var i = 0; i < 6; i++) { var y = 604 - i * 22, inset = i * 9; s += p('M' + (16 + inset) + ' ' + y + 'L' + (24 + inset) + ' ' + (y - 18) + 'H' + (116 - inset) + 'L' + (124 - inset) + ' ' + y + 'Z', F2); }
      return s + p('M70 472V452') + '<ellipse cx="70" cy="446" rx="8" ry="8" fill="currentColor"/>' + door(70, 640, 14, 40);
    },
    somnath: function () {
      return waves(612, 3) + '<rect x="14" y="566" width="272" height="40"' + F + '/>' +
        '<rect x="26" y="492" width="108" height="74"' + F + '/>' + p('M18 494Q80 392 142 494Z', F2) +
        p('M34 470H126M52 440H108', ' stroke-width="1" opacity=".6"') + kalash(80, 424, false) +
        spire(196, 566, 440, 86) + spire(196, 566, 360, 64) + spire(196, 566, 286, 44) + spire(196, 566, 224, 26) +
        p('M196 566V230', ' stroke-width="1"') + kalash(196, 224, true) + door(80, 566, 14, 46) + door(196, 566, 16, 56);
    },
    meenakshi: function () {
      // Meenakshi Amman South Gopuram: granite base with a tall doorway, nine painted tiers crowded with
      // sculpture and a central window on each, gently concave sides, a horned barrel-vault crown with kalasams
      var NS = ' style="stroke:none"', s = '', i, k;
      var paint = ['#2f6aa3', '#b8432c', '#3f8a5a', '#e0a83a', '#7a3f8c', '#d0603a', '#2b8a8a'], skin = ['#3e6fb0', '#e3b07c', '#e3b07c', '#4b7fc0', '#e3b07c'];
      function hw(y) { var t = (548 - y) / 310; return 50 + 61 * Math.pow(1 - t, 1.3); }
      function fill(c, o) { return ' fill="' + c + '" fill-opacity="' + (o || 1) + '"'; }
      // granite base: plinth, mouldings, pilasters, niches, cornice
      s += p('M30 640V630H270V640Z', F2) + p('M36 630V552H264V630Z', F) + p('M36 620H264M36 612H264M36 560H264', ' stroke-width="1"');
      [52, 70, 88, 106, 194, 212, 230, 248].forEach(function (x) { s += p('M' + x + ' 612V560', ' stroke-width=".8"'); });
      [61, 239].forEach(function (x) {
        s += p('M' + (x - 7) + ' 606V576Q' + x + ' 566 ' + (x + 7) + ' 576V606Z', fill('#3a1a0e', .55));
        s += figure(x, 604, .95, 0);
      });
      s += p('M31 552H269L265 546H35Z', F2);
      s += p('M120 640V568H180V640', ' stroke-width="1.6"') + p('M128 640V578H172V640Z', fill('#2a1208', .7)) + p('M124 572H176', ' stroke-width="1"');
      function figure(x, foot, sc, n) {
        var h = 21 * sc, yh = foot - h - 2.6 * sc;
        return p('M' + (x - 4 * sc) + ' ' + foot + 'L' + (x - 2.8 * sc) + ' ' + (foot - h) + 'Q' + x + ' ' + (foot - h - 2.6 * sc) + ' ' + (x + 2.8 * sc) + ' ' + (foot - h) + 'L' + (x + 4 * sc) + ' ' + foot + 'Z', fill(paint[n % paint.length], .92) + NS) +
          '<circle cx="' + x + '" cy="' + yh + '" r="' + (2.3 * sc).toFixed(2) + '"' + fill(skin[n % skin.length], .95) + NS + '/>' +
          p('M' + (x - 2 * sc) + ' ' + (yh - 1.6 * sc) + 'L' + x + ' ' + (yh - 5 * sc) + 'L' + (x + 2 * sc) + ' ' + (yh - 1.6 * sc) + 'Z', fill('#e9b949') + NS);
      }
      // nine tiers
      var yb = 548, h = 45.2, n = 0;
      for (i = 0; i < 9; i++) {
        var yt = yb - h, wb = hw(yb) - 2, wt = hw(yt) - 2, sc = h / 45;
        s += p('M' + (150 - wb) + ' ' + yb + 'L' + (150 - wt) + ' ' + yt + 'H' + (150 + wt) + 'L' + (150 + wb) + ' ' + yb + 'Z', fill('#f0d6a4', .6));
        // sculptures standing along the tier, leaving room for the central window
        var win = Math.max(9, wb * .17), cnt = Math.floor((wb - win - 6) / (10 * sc));
        for (k = 0; k < cnt; k++) {
          var off = win + 4 + (k + .5) * ((wb - win - 8) / cnt) * (1 - .05 * k / cnt);
          var off2 = off * (1 - (1 - wt / wb) * 0.35);
          s += figure(150 - off2, yb - 3, sc * .95, n++) + figure(150 + off2, yb - 3, sc * .95, n++);
        }
        // central window with a little gabled pavilion
        var wh = h * .58, ww = win * .62;
        s += p('M' + (150 - ww) + ' ' + (yb - 2) + 'V' + (yb - wh) + 'H' + (150 + ww) + 'V' + (yb - 2) + 'Z', fill('#2a1208', .8));
        s += p('M' + (150 - ww - 3) + ' ' + (yb - wh) + 'Q150 ' + (yb - wh - 9 * sc) + ' ' + (150 + ww + 3) + ' ' + (yb - wh) + 'Z', fill('#e0a83a', .9));
        // projecting cornice with corner pavilions
        var cw = hw(yt) + 2;
        s += p('M' + (150 - cw) + ' ' + (yt + 4) + 'H' + (150 + cw) + 'L' + (150 + cw - 2) + ' ' + yt + 'H' + (150 - cw + 2) + 'Z', fill('#c8962e', .9));
        [-1, 1].forEach(function (sd) {
          var cx = 150 + sd * (cw - 5);
          s += p('M' + (cx - 4) + ' ' + yt + 'V' + (yt - 4) + 'Q' + cx + ' ' + (yt - 9) + ' ' + (cx + 4) + ' ' + (yt - 4) + 'V' + yt + 'Z', fill('#d9a441', .95));
        });
        yb = yt; h *= .93;
      }
      // barrel-vault crown with kirtimukha horns and a row of golden kalasams
      var vy = yb, vw = hw(vy) + 4;
      s += p('M' + (150 - vw) + ' ' + vy + 'V' + (vy - 14) + 'Q' + (150 - vw) + ' ' + (vy - 30) + ' 150 ' + (vy - 31) + 'Q' + (150 + vw) + ' ' + (vy - 30) + ' ' + (150 + vw) + ' ' + (vy - 14) + 'V' + vy + 'Z', fill('#e0a83a', .9));
      s += p('M' + (150 - vw + 8) + ' ' + (vy - 4) + 'V' + (vy - 13) + 'Q' + (150 - vw + 8) + ' ' + (vy - 24) + ' 150 ' + (vy - 25) + 'Q' + (150 + vw - 8) + ' ' + (vy - 24) + ' ' + (150 + vw - 8) + ' ' + (vy - 13) + 'V' + (vy - 4), ' stroke-width=".8"');
      s += '<circle cx="150" cy="' + (vy - 12) + '" r="5"' + fill('#b8432c', .9) + '/>';
      [-1, 1].forEach(function (sd) {
        var x0 = 150 + sd * vw;
        s += p('M' + x0 + ' ' + (vy - 6) + 'C' + (x0 + sd * 14) + ' ' + (vy - 10) + ' ' + (x0 + sd * 16) + ' ' + (vy - 30) + ' ' + (x0 + sd * 8) + ' ' + (vy - 44) +
          'C' + (x0 + sd * 6) + ' ' + (vy - 30) + ' ' + (x0 + sd * 2) + ' ' + (vy - 24) + ' ' + (x0 - sd * 4) + ' ' + (vy - 20) + 'Z', fill('#e0a83a', .9));
      });
      for (k = -5; k <= 5; k++) {
        var kx = 150 + k * (vw - 6) / 5.4, ky = vy - 30 + Math.pow(k / 5, 2) * 13;
        s += '<ellipse cx="' + kx.toFixed(1) + '" cy="' + (ky - 4).toFixed(1) + '" rx="2.8" ry="4"' + fill('#e9b949') + '/>' + p('M' + kx.toFixed(1) + ' ' + (ky - 8).toFixed(1) + 'v-5', ' stroke-width=".9"');
      }
      return s;
    }
  };

  var LIST = {
    kedarnath: { name: { en: 'Kedarnath Temple', hi: 'केदारनाथ मंदिर' }, place: { en: 'Uttarakhand', hi: 'उत्तराखंड' } },
    golden: { name: { en: 'Harmandir Sahib (Golden Temple)', hi: 'हरमंदिर साहिब (स्वर्ण मंदिर)' }, place: { en: 'Amritsar, Punjab', hi: 'अमृतसर, पंजाब' } },
    kashi: { name: { en: 'Kashi Vishwanath Temple', hi: 'काशी विश्वनाथ मंदिर' }, place: { en: 'Varanasi, Uttar Pradesh', hi: 'वाराणसी, उत्तर प्रदेश' } },
    kamakhya: { name: { en: 'Kamakhya Temple', hi: 'कामाख्या मंदिर' }, place: { en: 'Guwahati, Assam', hi: 'गुवाहाटी, असम' } },
    jagannath: { name: { en: 'Jagannath Temple', hi: 'जगन्नाथ मंदिर' }, place: { en: 'Puri, Odisha', hi: 'पुरी, ओडिशा' } },
    somnath: { name: { en: 'Somnath Temple', hi: 'सोमनाथ मंदिर' }, place: { en: 'Prabhas Patan, Gujarat', hi: 'प्रभास पाटन, गुजरात' } },
    meenakshi: { name: { en: 'Meenakshi Amman Temple', hi: 'मीनाक्षी अम्मन मंदिर' }, place: { en: 'Madurai, Tamil Nadu', hi: 'मदुरै, तमिलनाडु' } }
  };

  // Real instrumental recordings, free for commercial use. South temples get a Telugu kriti on veena,
  // North temples a santoor & tabla offering from the ghats of Varanasi. The Golden Temple keeps its
  // composed kirtan-style raag (a Hindu bhajan recording would not suit a gurdwara).
  var TRACKS = {
    south: {
      src: AB + '/assets/music/kaligiyunte-veena.m4a',
      title: { en: 'Kaligiyunte · Tyagaraja', hi: 'कलिगियुंटे · त्यागराज' },
      by: { en: 'Telugu kriti to Lord Rama · veena by Smt. Pushpa Srivatsan', hi: 'भगवान राम को समर्पित तेलुगु कृति · वीणा: श्रीमती पुष्पा श्रीवत्सन' },
      credit: '“Kaligiyunte” (Tyagaraja, raga Kiravani), veena by Smt. Pushpa Srivatsan',
      license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      source: 'https://archive.org/details/9.KaligiyundeKiravani'
    },
    north: {
      src: AB + '/assets/music/santoor-assi-ghat.m4a',
      title: { en: 'Santoor & tabla · Assi Ghat, Kashi', hi: 'संतूर और तबला · अस्सी घाट, काशी' },
      by: { en: 'A morning offering on the Ganga ghats', hi: 'गंगा घाट पर प्रातः की संगीत सेवा' },
      credit: '“Santoor and Tabla at Assi Ghat, Varanasi” by Samuel Corwin (excerpt)',
      license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      source: 'https://freemusicarchive.org/music/Samuel_Corwin/Selected_Field_Recordings_from_India_and_Nepal_Volume_II_Religious_Music/Samuel_Corwin-34-Santoor_and_Tabla_at_Assi_Ghat_Varanasi'
    }
  };
  // Kedarnath and Kashi Vishwanath (both Shiva temples) get their own devotional piano
  TRACKS.shiva = {
    src: AB + '/assets/music/shiva-piano.m4a',
    title: { en: 'Devotional piano · for Mahadev', hi: 'भक्ति पियानो · महादेव के लिए' },
    by: { en: 'Made for Welcome To Wedding', hi: 'वेलकम टू वेडिंग के लिए बनाया गया' },
    // shown in the site footer (sites published earlier always print a credit and a link)
    credit: 'Devotional piano made for Welcome To Wedding', license: 'welcometo.wedding', licenseUrl: 'https://welcometo.wedding/', source: ''
  };
  // only these temples play built-in music; the rest are silent unless the couple chooses their own
  var REGION = { kedarnath: 'shiva', kashi: 'shiva' };

  window.TEMPLES = {
    order: ['kamakhya', 'golden', 'kedarnath', 'jagannath', 'kashi', 'somnath', 'meenakshi'],
    list: LIST,
    tracks: TRACKS,
    track: function (id) { return TRACKS[REGION[id]] || null; },
    // painted illustration of the temple (generated artwork in /assets/temples/<id>.webp, transparent background)
    // width / height of each painted temple (day and night images share the same frame)
    aspect: { kedarnath: 501 / 760, golden: 925 / 760, kashi: 487 / 760, kamakhya: 540 / 760, jagannath: 472 / 760, somnath: 506 / 760, meenakshi: 506 / 760 },
    svg: function (id, cls, night) {
      if (!A[id]) id = 'meenakshi';
      var n = LIST[id].name.en.replace(/"/g, '');
      return '<img class="' + (cls || 'temple-art') + '" data-temple="' + id + '" src="' + AB + '/assets/temples/' + id + (night ? '-night' : '') + '.webp" alt="' + n + '" decoding="async" draggable="false">';
    },
    // the original line drawing, kept as a lightweight fallback
    line: function (id, cls) {
      if (!A[id]) id = 'meenakshi';
      return '<svg class="' + (cls || 'temple-art') + '" data-temple="' + id + '" viewBox="0 110 300 530" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">' + A[id]() + '</svg>';
    }
  };
})();
