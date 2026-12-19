/* محاسبهٔ درس N06 (توان) — توابع خالص، بدون DOM.
   u: R, shuffle, pick, gcd. فقط پارامترهای تصادفی هر سؤال را می‌سازد؛ متن و TeX در درس ساخته می‌شود. */
window.CALC = window.CALC || {};
window.CALC.N06 = function (u) {
  var R = u.R, shuffle = u.shuffle, pick = u.pick, gcd = u.gcd;
  /* ---- محاسبهٔ دقیق (نسبت‌های صحیح) ---- */
  function simp(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
  function inv(r) { return simp(r.d, r.n); }
  function rpow(a, e) { var k = Math.abs(e), r = simp(Math.pow(a.n, k), Math.pow(a.d, k)); return e >= 0 ? r : inv(r); }
  var Z = function (n) { return { n: n, d: 1 }; };
  /* شمارش عامل‌ها: ضرب (prod) یا تقسیم هم‌پایه‌ها */
  function countQ(prod) { var m = R(2, 6), q = { prod: prod, a: R(2, 9), m: m, n: prod ? R(2, 5) : R(1, m - 1) }; q.ans = prod ? q.m + q.n : q.m - q.n; return q; }
  /* الگوی کوچک‌شونده: ردیف‌های {e, v, blank} برای پایهٔ b */
  function patternQ() {
    var b = [2, 3, 4, 5, 10][R(0, 4)], top = R(3, 4), rows = [], e;
    for (e = top; e >= -2; e--) { rows.push({ e: e, v: rpow(Z(b), e), blank: e <= 0 }); }
    return { b: b, rows: rows };
  }
  /* بازرس خطا: پارامترهای هر یک از ۵ نوع (err = نوع اشتباه) و ترتیب درهم‌شدهٔ نوع‌ها */
  var INSPECT = [
    function () {
      var a, m, n, S, err, t = 0;
      do { a = pick([2, 3, 5]); m = R(2, 4); n = R(2, 4); S = m + n; err = R(0, 2); t++; } while ((m * n === S || (err === 2 && Math.pow(a, S) === a * S)) && t < 200);
      return { a: a, m: m, n: n, S: S, err: err };
    },
    function () {
      var a, m, n, D, err, t = 0;
      do { a = pick([2, 3, 5]); m = R(3, 7); n = R(2, m - 1); D = m - n; err = R(0, 2); t++; } while (err === 2 && Math.pow(a, D) === a * D && t < 200);
      return { a: a, m: m, n: n, D: D, err: err };
    },
    function () { var a = pick([2, 3, 5]), n = R(2, 4), k = n + R(1, 3), err = R(0, 2); return { a: a, n: n, k: k, err: err }; },
    function () {
      var b = pick([2, 3, 4]), n = R(2, 5), ev = n % 2 === 0, errs = ev ? [0, 1, 2] : [1, 2], err = pick(errs);
      return { b: b, n: n, err: err };
    },
    function () {
      var a, m, err, t = 0;
      do { a = pick([2, 3, 5]); m = R(3, 5); err = R(0, 2); t++; } while (err === 2 && Math.pow(a, m) === a * m && t < 200);
      return { a: a, m: m, err: err };
    }
  ];
  function inspectOrder() { return shuffle([0, 1, 2, 3, 4]); }
  function inspectDraw(kind) { return INSPECT[kind](); }
  /* برابری درست/نادرست: پارامترها (bi = شمارهٔ گزینهٔ نادرست برای نوع‌های ۰ و ۱) */
  function stmtDraw(type) {
    var a = pick([2, 3, 4, 5]), n = R(2, 4), m = R(2, 4), k = R(2, 5), t = 0, bi = 0;
    if (type === 0) { bi = pick([0, 1]); }
    else if (type === 1) { bi = pick([0, 1]); }
    else if (type === 2) { while (m * n === m + n && t++ < 50) { n = R(2, 4); m = R(2, 4); } }
    else if (type === 3) { while (m === n) { n = R(1, 4); } }
    else { while (n % 2 !== 0 || false) { n = R(2, 4); } }
    return { a: a, n: n, m: m, k: k, bi: bi };
  }
  /* آزمون پایانی */
  function valueQ() { var a = pick([Z(-2), Z(-3), Z(2), Z(3), Z(-4), simp(1, 2), simp(2, 3), simp(-1, 2)]), n = R(2, 4); return { a: a, n: n }; }
  function productQ() { var a = pick([2, 3, 4, 5]), m, n, t = 0; do { m = R(2, 5); n = R(2, 5); } while ((m * n === m + n || m === n) && t++ < 100); return { a: a, m: m, n: n }; }
  function quotQ() { var a = pick([2, 3, 4, 5]), m = R(1, 6), n = R(1, 6); while (m === n) { n = R(1, 6); } return { a: a, m: m, n: n }; }
  function negQ() { var a = pick([Z(2), Z(3), Z(4), Z(5), Z(10), simp(2, 3), simp(3, 2)]), n = R(1, 3); return { a: a, n: n }; }
  /* «کدام برابری درست است؟»: ty = نوع‌ها، draws[0] برای برابری درست و بقیه برای سه نادرست */
  function whichQ() {
    var ty = shuffle([0, 1, 2, 3, 4]).slice(0, 4), draws = [stmtDraw(ty[0])];
    [1, 2, 3].forEach(function (x) { draws.push(stmtDraw(ty[x])); });
    return { ty: ty, draws: draws };
  }
  return { simp: simp, inv: inv, rpow: rpow, Z: Z, countQ: countQ, patternQ: patternQ, inspectOrder: inspectOrder, inspectDraw: inspectDraw, stmtDraw: stmtDraw, valueQ: valueQ, productQ: productQ, quotQ: quotQ, negQ: negQ, whichQ: whichQ };
};
