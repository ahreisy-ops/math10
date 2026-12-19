/* محاسبهٔ درس C02 (مختصات یک نقطه) — بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, quad, rp } (quad و rp از shared/ui/coord.js). ترتیب فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.C02 = function (u) {
  var R = u.R, pick = u.pick, quad = u.quad, rp = u.rp;
  /* نقطهٔ تصادفی: مؤلفه‌ها برابر (یا قرینه) نباشند تا جابه‌جایی قابل تشخیص باشد */
  function rpt(axis) { var p, t = 0; do { p = axis ? rp(4, { axis: true, not: [[0, 0]] }) : rp(4); } while (!axis && (p[0] === p[1] || p[0] === -p[1]) && t++ < 60); return p; }
  function errKind(sx, sy, p) {                                                      /* نوع خطای نقطهٔ انتخابی */
    if (sx === p[1] && sy === p[0] && p[0] !== p[1]) { return 'swap'; }
    if ((sx === -p[0] && sy === p[1]) || (sx === p[0] && sy === -p[1]) || (sx === -p[0] && sy === -p[1])) { return 'sign'; }
    return 'other';
  }
  function classify(p) { return p[0] === 0 && p[1] === 0 ? 'o' : p[1] === 0 ? 'x' : p[0] === 0 ? 'y' : 'r'; }
  return {
    errKind: errKind, classify: classify,
    /* خواندن مختصات: ۵ نقطه */
    readItems: function () { var l = []; while (l.length < 5) { l.push({ p: rpt(Math.random() < 0.2) }); } return l; },
    /* رسم نقطه: ۵ نقطه (دومی و چهارمی روی محور) */
    plotItems: function () { var l = [], k; for (k = 0; k < 5; k++) { l.push({ p: rpt(k === 1 || k === 3) }); } return l; },
    readCheck: function (p, x, y) { return x === p[0] && y === p[1] ? { ok: true } : { ok: false, kind: errKind(x, y, p) }; },
    /* دسته‌بندی: ۸ نقطه با دستهٔ درست */
    binPoints: function () {
      var list = [], seen = {}, add = function (p) { var k = p.join(); if (!seen[k]) { seen[k] = 1; list.push(p); } };
      add([0, 0]); while (list.length < 3) { add(rp(4, { axis: true, not: [[0, 0]] })); }
      while (list.length < 5) { var a = rp(4, { axis: true, not: [[0, 0]] }); add(a); }
      while (list.length < 8) { add(rp(4)); }
      if (!list.some(function (p) { return classify(p) === 'x'; })) { list[1] = [R(1, 4) * pick([-1, 1]), 0]; }
      if (!list.some(function (p) { return classify(p) === 'y'; })) { list[2] = [0, R(1, 4) * pick([-1, 1])]; }
      return list.map(function (p) { return { p: p, b: classify(p) }; });
    },
    /* گنج‌یابی */
    treasureMap: function () {
      var seen = {}, list = [];
      while (list.length < 3) { var p = [R(-5, 5), R(-4, 4)]; if (!seen[p.join()] && (p[0] || p[1])) { seen[p.join()] = 1; list.push(p); } }
      return list;
    },
    treasureHeat: function (remaining, t) {                                          /* t = {x, y}؛ remaining = گنج‌های پیدانشده */
      var d = Math.min.apply(null, remaining.map(function (p) { return Math.abs(p[0] - t.x) + Math.abs(p[1] - t.y); }));
      return { d: d, heat: d <= 1 ? 'hot' : d <= 3 ? 'warm' : 'cold' };
    },
    /* آزمونک */
    qRead: function () { var p = rpt(false), li = pick([0, 1, 2, 3, 4]); return { p: p, li: li }; },
    qPlot: function () { return { p: rpt(Math.random() < 0.3) }; },
    qAxis: function () { return { p: rpt(true) }; },
    qOrder: function () { return { p: rpt(false) }; },
    qDist: function () { var p = rpt(false), toY = Math.random() < 0.5, d1 = toY ? Math.abs(p[0]) : Math.abs(p[1]), d2 = toY ? Math.abs(p[1]) : Math.abs(p[0]); return { p: p, toY: toY, d1: d1, d2: d2 }; },
    qFind: function () { var k = pick([1, 2, 3, 4]), sx = k === 1 || k === 4 ? 1 : -1, sy = k <= 2 ? 1 : -1, a = R(1, 4), b = R(1, 4); return { k: k, sx: sx, sy: sy, a: a, b: b, ans: [sx * a, sy * b] }; }
  };
};
