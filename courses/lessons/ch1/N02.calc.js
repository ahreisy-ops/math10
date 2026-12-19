/* محاسبهٔ درس N02 (چهار عمل روی کسرها) — توابع خالص، بدون DOM.
   موتور کسر (F, gen2, xplain, judge) در shared/ui/frac.js است و از u.f می‌آید. */
window.CALC = window.CALC || {};
window.CALC.N02 = function (u) {
  var R = u.R, NZ = u.NZ, shuffle = u.shuffle, f = u.f, F = f.F, feq = f.feq;
  return {
    /* دو نوار کسری {n, d}: ساده‌شده‌ها، برابری، و ضریب مخرج بزرگ‌تر به کوچک‌تر (۰ اگر مضرب نباشد) */
    compareBars: function (x, y) {
      var a = F(x.n, x.d), b = F(y.n, y.d), lo = y.d >= x.d ? x : y, hi = y.d >= x.d ? y : x;
      return { a: a, b: b, eq: feq(a, b), factor: hi.d % lo.d === 0 ? hi.d / lo.d : 0 };
    },
    /* آزمایشگاه: verdict = 'ok' | 'unsimple' | 'wrong' */
    labCheck: function (op, A, B, ans) {
      var x = f.xplain(op, A, B), j = f.judge({ ans: x.ans, errs: [] }, ans);
      return { verdict: j === 'ok' || j === 'unsimple' ? j : 'wrong', ans: x.ans, t: x.t };
    },
    stepQ: function (kinds, easy, neg) { return f.gen2(kinds[R(0, kinds.length - 1)], easy, neg); },
    judgeStep: function (q, ans) {
      var j = f.judge(q, ans);
      if (j === 'ok') { return { ok: true }; }
      if (j === 'unsimple') { return { retry: true, m: 'مقدارش درست است، ولی کسر ساده نشده؛ ساده‌ترش کن. (این بار اشتباه حساب نمی‌شود.)' }; }
      return { ok: false, m: j.m || 'جواب درست نیست؛ دوباره محاسبه کن.' };
    },
    /* آزمون پایانی: سؤال + گزینه‌های درهم‌شده {f: {n, d}, ok, m} */
    finalQ: function (kind) {
      var q = f.gen2(kind, false, true), opts = [{ f: q.ans, ok: true }], t, tt = 0;
      q.errs.forEach(function (e) { if (opts.length < 4 && !opts.some(function (o) { return feq(o.f, e.f); })) { opts.push({ f: e.f, m: e.m }); } });
      while (opts.length < 4 && tt++ < 60) { t = Math.random() < 0.5 ? F(q.ans.n + NZ(-3, 3), q.ans.d) : F(q.ans.n, q.ans.d + R(1, 3)); if (!opts.some(function (o) { return feq(o.f, t); })) { opts.push({ f: t }); } }
      return { q: q, options: shuffle(opts) };
    }
  };
};
