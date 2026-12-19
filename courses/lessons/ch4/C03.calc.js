/* محاسبهٔ درس C03 (جدول و نمودار مختصاتی) — بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle }. ترتیب فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.C03 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle;
  /* زمینه‌های داده: xn نام ستون x، yn نام ستون y */
  var CTX = [
    { t: 'دمای هوا در شب', xn: 'ساعت', yn: 'دما', yu: 'دما (درجه)', lo: -3, hi: 4 },
    { t: 'صفحه‌هایی که علی خوانده است', xn: 'روز', yn: 'تعداد صفحه', yu: 'تعداد صفحه', lo: 0, hi: 6 },
    { t: 'رشد یک نهال', xn: 'هفته', yn: 'ارتفاع', yu: 'ارتفاع (سانتی‌متر)', lo: 0, hi: 6 }
  ];
  function mkData(ctx, n) {                                                       /* مقدارهای y متمایز و دو‌به‌دو نابرابر */
    var vals = [], v; for (v = ctx.lo; v <= ctx.hi; v++) { vals.push(v); }
    return { ctx: ctx, xs: Array.apply(null, Array(n)).map(function (_, i) { return i + 1; }), ys: shuffle(vals).slice(0, n) };
  }
  var rctx = function () { return pick(CTX); };
  function matchSet() {                                                           /* ۳ نقطهٔ نامتقارن + نقطهٔ جابه‌جاشدهٔ ردیف اول، برچسب‌نخورده و درهم */
    var seen = {}, ps = [], a;
    while (ps.length < 3) { a = [R(-3, 3), R(-3, 3)]; if (a[0] && a[1] && a[0] !== a[1] && a[0] !== -a[1] && !seen[a.join()] && !seen[[a[1], a[0]].join()]) { seen[a.join()] = 1; ps.push(a); } }
    var dec = [ps[0][1], ps[0][0]];
    return { ps: ps, all: shuffle(ps.map(function (p, k) { return { p: p, row: k }; }).concat([{ p: dec, row: -1 }])) };
  }
  function mismatchOne() {                                                        /* یک ستون جدول عمداً ناهمخوان است */
    var d = mkData(rctx(), 4), w = R(0, 3), ty = d.ys.slice(), v, c = d.ctx; do { v = R(c.lo, c.hi); } while (v === d.ys[w]); ty[w] = v;
    return { d: d, w: w, ty: ty };
  }
  return {
    CTX: CTX, mkData: mkData,
    newData: function (n) { return mkData(rctx(), n); },
    matchSet: matchSet, mismatchOne: mismatchOne,
    cellItems: function () { var l = [], k, d; for (k = 0; k < 5; k++) { d = mkData(rctx(), pick([4, 5])); l.push({ d: d, kind: Math.random() < 0.65 ? 'y' : 'x', tx: R(0, d.xs.length - 1) }); } return l; },
    scanItems: function () { return shuffle(['eq', 'max', 'min', 'eq']).map(function (t) { var d = mkData(rctx(), 5); return { d: d, t: t, v: d.ys[R(0, 4)], x: 1 }; }); },
    scanTarget: function (it) { return it.t === 'max' ? it.d.ys.indexOf(Math.max.apply(null, it.d.ys)) + 1 : it.t === 'min' ? it.d.ys.indexOf(Math.min.apply(null, it.d.ys)) + 1 : it.d.ys.indexOf(it.v) + 1; },
    mismatchItems: function () { var l = [], k; for (k = 0; k < 4; k++) { l.push(mismatchOne()); } return l; },
    /* vs[k] = عدد واردشده برای ستون k (یا null) */
    checkFill: function (d, vs) {
      var bad = 0, sw = 0, empty = 0, marks = {};
      d.xs.forEach(function (x, k) { var v = vs[k]; if (v === null) { empty++; marks[k] = 'no'; } else if (v === d.ys[k]) { marks[k] = 'ok'; } else { marks[k] = 'no'; bad++; if (v === x) { sw++; } } });
      return { marks: marks, bad: bad, sw: sw, empty: empty };
    },
    /* placed[x] = ارتفاعِ نقطهٔ گذاشته‌شده برای ستونِ x (یا undefined) */
    checkPlot: function (d, placed) {
      var miss = 0, bad = 0, sw = 0, marks = {};
      d.xs.forEach(function (x, k) { if (placed[x] === undefined) { miss++; } else if (placed[x] === d.ys[k]) { marks[x] = 'ok'; } else { marks[x] = 'no'; bad++; if (placed[x] === x && d.ys[k] !== x) { sw++; } } });
      return { marks: marks, miss: miss, bad: bad, sw: sw };
    },
    /* آزمونک */
    qTab: function () { var d = mkData(rctx(), 4), k = R(0, 3); return { d: d, k: k }; },
    qTabRev: function () { var d = mkData(rctx(), 4), k = R(0, 3); return { d: d, k: k }; },
    qGraph: function () { var d = mkData(rctx(), 4), k = R(0, 3); return { d: d, k: k }; },
    qTrend: function () {
      var d = mkData(rctx(), 4), t = pick(['max', 'min', 'inc']);
      if (t === 'inc') { var k = R(0, 2); return { d: d, t: t, k: k, up: d.ys[k + 1] > d.ys[k] }; }
      var tg = t === 'max' ? Math.max.apply(null, d.ys) : Math.min.apply(null, d.ys);
      return { d: d, t: t, ti: d.ys.indexOf(tg) };
    },
    qPick: function () { var d = mkData(rctx(), 4), k = R(0, 3); return { d: d, k: k }; }
  };
};
