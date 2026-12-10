/* Welcome To Wedding — temple silhouettes for the Temple theme.
 * Stylised line drawings (not architectural copies), all in one 300×640 frame, ground at y=640.
 * window.TEMPLES.svg(id, className) → '<svg …>'.  window.TEMPLES.order lists ids north → south.
 */
(function () {
  'use strict';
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
      // Dravidian gopuram: gateway, 7 receding tiers with niches, barrel-vault shala, kalasams
      var s = p('M30 640V520H270V640', ' stroke-width="2"') + p('M118 640V566Q150 526 182 566V640', ' stroke-width="2"'), tiers = 7, h = 40, i, k;
      for (i = 0; i < tiers; i++) {
        var w0 = 240 - i * 24, w1 = w0 - 24, x0 = 150 - w0 / 2, x1 = 150 - w1 / 2, yb = 520 - i * h, yt = yb - h;
        s += p('M' + x0 + ' ' + yb + 'L' + x1 + ' ' + yt + 'H' + (300 - x1) + 'L' + (300 - x0) + ' ' + yb + 'Z', F);
        var n = Math.max(2, Math.floor(w1 / 24)), gap = w1 / n;
        for (k = 0; k < n; k++) { var cx = x1 + gap * (k + 0.5); s += p('M' + (cx - 5) + ' ' + (yb - 7) + 'V' + (yt + 15) + 'q5 -8 10 0V' + (yb - 7), ' stroke-width="1"'); }
      }
      var top = 520 - tiers * h, half = (240 - (tiers - 1) * 24 - 24) / 2;
      s += p('M' + (150 - half) + ' ' + top + 'Q150 ' + (top - 56) + ' ' + (150 + half) + ' ' + top + 'Z', F2);
      for (k = -2; k <= 2; k++) {
        var kx = 150 + k * (half / 2.6), ky = top - 38 + Math.abs(k) * 6;
        s += p('M' + kx + ' ' + (ky + 10) + 'v-6', ' stroke-width="1.4"') + '<ellipse cx="' + kx + '" cy="' + (ky - 1) + '" rx="3.5" ry="5" fill="currentColor"/>' + p('M' + kx + ' ' + (ky - 6) + 'v-6', ' stroke-width="1.2"');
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
      src: '/assets/music/kaligiyunte-veena.m4a',
      title: { en: 'Kaligiyunte · Tyagaraja', hi: 'कलिगियुंटे · त्यागराज' },
      by: { en: 'Telugu kriti to Lord Rama · veena by Smt. Pushpa Srivatsan', hi: 'भगवान राम को समर्पित तेलुगु कृति · वीणा: श्रीमती पुष्पा श्रीवत्सन' },
      credit: '“Kaligiyunte” (Tyagaraja, raga Kiravani), veena by Smt. Pushpa Srivatsan',
      license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      source: 'https://archive.org/details/9.KaligiyundeKiravani'
    },
    north: {
      src: '/assets/music/santoor-assi-ghat.m4a',
      title: { en: 'Santoor & tabla · Assi Ghat, Kashi', hi: 'संतूर और तबला · अस्सी घाट, काशी' },
      by: { en: 'A morning offering on the Ganga ghats', hi: 'गंगा घाट पर प्रातः की संगीत सेवा' },
      credit: '“Santoor and Tabla at Assi Ghat, Varanasi” by Samuel Corwin (excerpt)',
      license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      source: 'https://freemusicarchive.org/music/Samuel_Corwin/Selected_Field_Recordings_from_India_and_Nepal_Volume_II_Religious_Music/Samuel_Corwin-34-Santoor_and_Tabla_at_Assi_Ghat_Varanasi'
    }
  };
  var REGION = { kedarnath: 'north', kashi: 'north', kamakhya: 'north', jagannath: 'north', somnath: 'north', meenakshi: 'south' };

  window.TEMPLES = {
    order: ['kedarnath', 'golden', 'kashi', 'kamakhya', 'jagannath', 'somnath', 'meenakshi'],
    list: LIST,
    tracks: TRACKS,
    track: function (id) { return TRACKS[REGION[id]] || null; },
    svg: function (id, cls) {
      if (!A[id]) id = 'meenakshi';
      return '<svg class="' + (cls || 'temple-art') + '" data-temple="' + id + '" viewBox="0 110 300 530" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">' + A[id]() + '</svg>';
    }
  };
})();
