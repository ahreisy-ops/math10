/* محاسبهٔ درس C01 (دستگاه مختصات و ناحیه‌ها) — بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle, quad, rp } (quad و rp از shared/ui/coord.js). ترتیب فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.C01 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, quad = u.quad, rp = u.rp;
  var SIGN = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] };
  var swapQ = { 1: 1, 2: 4, 3: 3, 4: 2 };                                         /* ناحیهٔ (b,a) وقتی (a,b) در ناحیهٔ k است */
  var K4 = function () { return pick([1, 2, 3, 4]); };
  return {
    SIGN: SIGN,
    classify: function (x, y) { return x === 0 && y === 0 ? 'o' : y === 0 ? 'x' : x === 0 ? 'y' : 'q' + quad(x, y); },
    signsOf: function (pt) { return { x: pt[0] > 0 ? 1 : -1, y: pt[1] > 0 ? 1 : -1 }; },
    /* tg = علامت‌های انتخاب‌شده {x, y}؛ نتیجه شامل علامت درست هر مؤلفه است */
    checkSigns: function (pt, tg) {
      var sx = pt[0] > 0 ? 1 : -1, sy = pt[1] > 0 ? 1 : -1;
      return { ok: tg.x === sx && tg.y === sy, sx: sx, sy: sy, xBad: tg.x !== sx, yBad: tg.y !== sy };
    },
    /* «نام را بشنو»: alt = ۰ یا ۱ (کدام نامِ محور نمایش داده شود) */
    nameItems: function () { return shuffle([{ t: 'x', alt: pick([0, 1]) }, { t: 'y', alt: pick([0, 1]) }, { t: 'o' }, { t: 'q1' }, { t: 'q2' }, { t: 'q3' }, { t: 'q4' }]); },
    /* «علامت ← ناحیه»: ۶ مورد؛ m='A' (لمس ناحیه) یا 'B' (انتخاب علامت‌ها با نقطهٔ pt) */
    signItems: function () {
      var ms = shuffle(['A', 'A', 'A', 'B', 'B', 'B']), qs = shuffle([1, 2, 3, 4, K4(), K4()]);
      return ms.map(function (m, k) { return { m: m, q: qs[k], pt: m === 'B' ? rp(4, { q: qs[k] }) : null }; });
    },
    /* آزمونک */
    qSign: function () { return { k: K4() }; },
    qRegion: function () { return { k: K4() }; },
    qFigure: function () {
      var k = K4(), ord = shuffle([1, 2, 3, 4]), pts = ord.map(function (q) { var p = rp(4, { q: q }); return { x: p[0], y: p[1], q: q }; });
      return { k: k, pts: pts };
    },
    qSwap: function () { var k = K4(), a = R(1, 5) * SIGN[k][0], b = R(1, 5) * SIGN[k][1]; return { k: k, a: a, b: b, t: swapQ[k] }; },
    qName: function () { return { v: pick([0, 1, 2]) }; },
    qAxis: function () { var p = pick([[R(1, 5) * pick([-1, 1]), 0], [0, R(1, 4) * pick([-1, 1])]]); return { p: p, onX: p[1] === 0 }; },
    qPick: function () { return { k: K4() }; }
  };
};
