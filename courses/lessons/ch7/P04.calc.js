/* محاسبهٔ درس P04 (درصد) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle, uniqBy, fa, M }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده.
   گزینه‌ها: { t: TeX } یا { x: متن ساده } همراه با ok و m. */
window.CALC = window.CALC || {};
window.CALC.P04 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, uniqBy = u.uniqBy, fa = u.fa, M = u.M;
  /* یک گزینهٔ درست + حداکثر سه نادرستِ یکتا (بر اساس مقدار)، درهم؛ t = TeX گزینه (پیش‌فرض: خودِ مقدار) */
  function pctOpts(correct, wrongs) {
    var list = uniqBy([{ v: correct, ok: 1, m: '', t: null }].concat(wrongs), function (x) { return String(x.v); }), w = shuffle(list.slice(1)).slice(0, 3);
    return shuffle([list[0]].concat(w).map(function (z) { return { t: z.t || String(z.v), ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
  }
  function qE1() {                                                       /* چند درصد؟ (بخش از کل) */
    var tot = pick([20, 25, 40, 50, 80, 200, 250]), p = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]), part = tot * p / 100;
    if (part !== Math.round(part)) { return qE1(); }
    return {
      tot: tot, p: p, part: part,
      opts: pctOpts(p, [{ v: part, t: String(part) + '\\%', m: 'این تعداد است، نه درصد؛ باید «بخش ÷ کل» را در ۱۰۰ ضرب کنی.' }, { v: 100 - p, t: String(100 - p) + '\\%', m: 'این درصد افرادِ غیرعینکی است.' }, { v: p / 2, t: String(p / 2) + '\\%', m: 'حساب را دوباره بررسی کن.' }, { v: p + 10, t: String(p + 10) + '\\%', m: 'حساب را دوباره بررسی کن.' }, { v: p - 5, t: String(p - 5) + '\\%', m: 'حساب را دوباره بررسی کن.' }])
    };
  }
  function qE2() {                                                       /* درصدِ یک مقدار */
    var tot = pick([40, 60, 80, 120, 150, 200, 250, 500]), p = pick([10, 20, 25, 30, 50, 75]), r = tot * p / 100;
    if (r !== Math.round(r * 10) / 10) { return qE2(); }
    return {
      tot: tot, p: p, r: r,
      opts: pctOpts(r, [{ v: p, m: 'این خودِ درصد است؛ باید آن را از ' + fa(tot) + ' بگیری.' }, { v: tot - r, m: 'این مقدارِ باقی‌مانده (۱۰۰٪ منهای ' + fa(p) + '٪) است.' }, { v: r * 10, m: 'اعشار را اشتباه جابه‌جا کرده‌ای؛ ' + fa(p) + '٪ یعنی ' + M('\\dfrac{' + p + '}{100}') + '.' }, { v: tot + r, m: 'درصد از یک مقدار، از خودِ آن مقدار بیشتر نمی‌شود (تا ۱۰۰٪).' }])
    };
  }
  function qE3() {                                                       /* t: ۰ تخفیف، ۱ مقایسهٔ دو «درصد از» */
    var t = R(0, 1);
    if (t === 0) {
      var pr = pick([200, 400, 500, 800, 1000]), d = pick([10, 20, 25, 30, 50]), pay = pr * (100 - d) / 100;
      return { t: 0, pr: pr, d: d, pay: pay, opts: pctOpts(pay, [{ v: pr * d / 100, m: 'این مقدار خودِ تخفیف است، نه قیمت بعد از تخفیف.' }, { v: pr - d, m: 'تخفیف درصدی است، نه مقداری؛ ' + fa(d) + ' را مستقیم از قیمت کم نکن.' }, { v: pr + pr * d / 100, m: 'تخفیف قیمت را کم می‌کند، نه زیاد.' }, { v: pay + pr / 10, m: 'حساب را دوباره بررسی کن.' }]) };
    }
    var a = pick([10, 20, 25, 50]), A = pick([40, 80, 200]), b = pick([5, 10, 20, 30]), B = pick([400, 500, 1000]), va = A * a / 100, vb = B * b / 100;
    if (va === vb) { return qE3(); }
    return { t: 1, a: a, A: A, b: b, B: B, va: va, vb: vb, opts: [{ x: 'اولی', ok: va > vb, m: 'درصد بزرگ‌تر لزوماً مقدار بزرگ‌تر نیست؛ کل‌ها فرق دارند. هر دو را حساب کن.' }, { x: 'دومی', ok: vb > va, m: 'هر دو را حساب کن و مقایسه کن.' }, { x: 'برابرند', ok: false, m: 'این دو مقدار برابر نیستند.' }] };
  }
  return { qE1: qE1, qE2: qE2, qE3: qE3 };
};
