/* محاسبهٔ درس P05 (خواندن جدول و نمودار) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle, uniqBy, fa }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده.
   دادهٔ نمودار d = { labels, vals, step, max, title, n, labEvery }. جمله‌های درست/نادرست به‌صورت رکورد {k, …} داده می‌شوند و متنشان را درس می‌سازد.
   گزینه‌ها: { t: TeX } یا { x: متن ساده } همراه با ok و m. */
window.CALC = window.CALC || {};
window.CALC.P05 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, uniqBy = u.uniqBy, fa = u.fa;
  var SETS = [{ n: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'], t: 'تعداد بازدیدکنندگان یک موزه' }, { n: ['فوتبال', 'والیبال', 'شنا', 'دو', 'پینگ‌پنگ'], t: 'ورزش مورد علاقهٔ دانش‌آموزان' }, { n: ['الف', 'ب', 'ج', 'د', 'ه'], t: 'فروش پنج فروشگاه (عدد)' }, { n: ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد'], t: 'کتاب‌های امانت‌داده‌شده در کتابخانه' }, { n: ['کلاس 1', 'کلاس 2', 'کلاس 3', 'کلاس 4'], t: 'تعداد دانش‌آموزان هر کلاس' }];
  function mkDS(opt) {
    opt = opt || {}; var S = pick(SETS), n = S.n.length, s = pick([2, 5, 10, 20]), vals = [], i, max;
    do { vals = []; for (i = 0; i < n; i++) { vals.push(s * R(1, 5)); } } while (vals.every(function (v) { return v === vals[0]; }) || (!opt.dupOk && uniqBy(vals.map(function (v) { return { v: v }; }), function (x) { return x.v; }).length < n));
    max = s * 6;
    return { labels: S.n, vals: vals, step: s, max: max, title: S.t, n: n, labEvery: (s !== 5 && Math.random() < 0.5) ? 2 : 1 };
  }
  /* یک گزینهٔ درست + حداکثر سه نادرستِ یکتا و نامنفی، درهم */
  function mkO(correct, wrongs) {
    var list = uniqBy([{ v: correct, ok: 1, m: '' }].concat(wrongs.filter(function (w) { return w.v >= 0 && w.v !== correct; })), function (x) { return x.v; }), w = shuffle(list.slice(1)).slice(0, 3);
    return shuffle([list[0]].concat(w).map(function (z) { return { t: String(z.v), ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
  }
  function cut4(o) { var keep, ok; if (o.length <= 4) { return o; } ok = o.filter(function (x) { return x.ok; })[0]; keep = [ok].concat(shuffle(o.filter(function (x) { return !x.ok; })).slice(0, 3)); return o.filter(function (x) { return keep.indexOf(x) > -1; }); }
  /* جمله‌های درست (T) و نادرست (F) دربارهٔ یک نمودار؛ k: نوعِ جمله */
  function stmts(d) {
    var mx = Math.max.apply(null, d.vals), mn = Math.min.apply(null, d.vals), mi = d.vals.indexOf(mx), ni = d.vals.indexOf(mn), i, j, T = [], F = [], other, wi;
    do { i = R(0, d.n - 1); j = R(0, d.n - 1); } while (i === j);
    var gt = d.vals[i] > d.vals[j];
    T.push({ k: 'max', mi: mi }); T.push({ k: 'min', ni: ni }); T.push({ k: 'sum', i: i, j: j }); T.push({ k: 'cmp', i: i, j: j, gt: gt });
    other = d.labels.filter(function (l, q) { return q !== mi; }); wi = d.labels.indexOf(pick(other));
    F.push({ k: 'maxW', mi: mi, wi: wi }); F.push({ k: 'sumW', i: i, j: j }); F.push({ k: 'cmpW', i: i, j: j, gt: gt }); F.push({ k: 'totW' });
    if (d.vals[i] === d.vals[j] * 2 || d.vals[j] === d.vals[i] * 2) { T.push({ k: 'dbl', i: i, j: j }); }
    else { F.push({ k: 'dblW', i: i, j: j }); }
    return { T: T, F: F };
  }
  return {
    mkDS: mkDS,
    newTable: function () {                                                          /* جدول ۳×۴ فروش + خانهٔ هدف */
      var T = [], i, j, tr, tc; for (i = 0; i < 3; i++) { T.push([]); for (j = 0; j < 4; j++) { T[i].push(R(2, 19) * 5); } } tr = R(0, 2); tc = R(0, 3);
      return { T: T, tr: tr, tc: tc };
    },
    stmts: stmts,
    tfItem: function (ok) { var d = mkDS(), S = stmts(d), st = pick(ok ? S.T : S.F); return { d: d, st: st }; },
    qF1: function () {                                                               /* ارتفاع ستون هدف */
      var d = mkDS(), i = R(0, d.n - 1), v = d.vals[i], s = d.step;
      return { d: d, i: i, v: v, s: s, opts: mkO(v, [{ v: v + s, m: 'یک خط بالاتر خوانده‌ای؛ ستون به این خط نمی‌رسد.' }, { v: v - s, m: 'یک خط پایین‌تر خوانده‌ای؛ ستون از این خط بالاتر است.' }, { v: i + 1, m: 'شمارهٔ ستون را به‌جای مقدار خوانده‌ای.' }, { v: v / 2 === Math.round(v / 2) ? v / 2 : v + 2 * s, m: 'قدم محور را درست نگرفته‌ای؛ هر خط ' + fa(s) + ' واحد است.' }, { v: v + 2 * s, m: 'دو خط بالاتر خوانده‌ای.' }]) };
    },
    qF2: function () {                                                               /* t: ۰ بیشترین، ۱ کمترین، ۲ اختلاف، ۳ مجموع */
      var d = mkDS(), t = R(0, 3), mx = Math.max.apply(null, d.vals), mn = Math.min.apply(null, d.vals), i, j, opts, df, sm;
      var lab = function (l, k, okIdx) { return { x: l, ok: k === okIdx, m: 'مقدار «' + l + '» برابر ' + fa(d.vals[k]) + ' است؛ ارتفاع ستون‌ها را مقایسه کن.' }; };
      if (t === 0) { i = d.vals.indexOf(mx); opts = d.labels.map(function (l, k) { return lab(l, k, i); }); }
      else if (t === 1) { i = d.vals.indexOf(mn); opts = d.labels.map(function (l, k) { return lab(l, k, i); }); }
      else if (t === 2) { do { i = R(0, d.n - 1); j = R(0, d.n - 1); } while (i === j); df = Math.abs(d.vals[i] - d.vals[j]); opts = mkO(df, [{ v: d.vals[i] + d.vals[j], m: 'این جمع است؛ اختلاف یعنی تفریق.' }, { v: df + d.step, m: 'یک خط را بیشتر یا کمتر خوانده‌ای.' }, { v: Math.max(0, df - d.step), m: 'یک خط را بیشتر یا کمتر خوانده‌ای.' }, { v: d.vals[i], m: 'این خودِ مقدارِ یکی از ستون‌هاست.' }]); }
      else { sm = d.vals.reduce(function (a, b) { return a + b; }); opts = mkO(sm, [{ v: sm - d.step, m: 'یکی از مقدارها را کم‌تر خوانده‌ای.' }, { v: sm + d.step, m: 'یکی از مقدارها را بیشتر خوانده‌ای.' }, { v: mx, m: 'این بزرگ‌ترین مقدار است، نه مجموع.' }, { v: sm - d.vals[0], m: 'یک ستون را جا انداخته‌ای.' }]); }
      return { d: d, t: t, i: i, j: j, mx: mx, mn: mn, df: df, sm: sm, opts: cut4(opts) };
    },
    qF3: function () {                                                               /* کدام جمله دربارهٔ نمودار درست است؟ */
      var d = mkDS(), S = stmts(d), t = pick(S.T), f = shuffle(S.F.slice()).slice(0, 3), all = shuffle([t].concat(f));
      return { d: d, t: t, all: all };
    }
  };
};
