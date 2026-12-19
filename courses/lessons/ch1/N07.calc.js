/* محاسبهٔ درس N07 (جذر) — توابع خالص، بدون DOM.
   u: R, shuffle, gcd. فقط داده‌های تصادفی؛ متن و TeX در درس ساخته می‌شود. */
window.CALC = window.CALC || {};
window.CALC.N07 = function (u) {
  var R = u.R, shuffle = u.shuffle, gcd = u.gcd, abs = Math.abs;
  var isSq = function (n) { var r = Math.round(Math.sqrt(n)); return r * r === n; };
  /* شکار جذر: N غیرمربع و دو کران آغازین */
  function newHunt() {
    var N, r, lo, hi, low, high;
    do { N = R(15, 90); } while (isSq(N));
    r = Math.sqrt(N); lo = Math.floor(r); hi = Math.ceil(r);
    low = Math.max(0, lo - R(2, 4)); high = hi + R(2, 4);
    return { N: N, low: low, high: high };
  }
  /* جذر عدد کامل‌مربع: گزینه‌ها [{x, ok, half}] درهم‌شده (half = نصفِ عدد، تلهٔ «جذر یعنی نصف‌کردن») */
  function genS1() {
    var n = Math.random() < 0.3 ? R(2, 9) * 10 : R(2, 20), v = n * n;
    var cand = [{ x: n, ok: 1 }, { x: n + 1 }, { x: n - 1 }, { x: v / 2, half: 1 }, { x: v / 10 > 1 && v % 10 === 0 ? v / 10 : n * 2 }];
    var seen = {}; cand = cand.filter(function (c) { var k = c.x; if (seen[k] || c.x < 1) { return false; } seen[k] = 1; return true; });
    for (var extra = n + 3; cand.length < 4; extra++) { if (!seen[extra]) { cand.push({ x: extra }); seen[extra] = 1; } }
    var wr = shuffle(cand.slice(1)).slice(0, 3);
    return { v: v, n: n, opts: shuffle([cand[0]].concat(wr).map(function (c) { return { x: c.x, ok: !!c.ok, half: !!c.half }; })) };
  }
  /* جذر کسر (t=0: a,b و dd = سه مقدار نادرست به‌صورت [صورت، مخرج]) یا اعشاری (t=1: x و v و d = سه مقدار نادرست) */
  function genS2() {
    var t = R(0, 1), a, b, x, v, dd, bump, key = function (p) { return p[0] + '/' + p[1]; }, same;
    if (!t) {
      do { a = R(1, 9); b = R(2, 10); } while (gcd(a, b) !== 1);
      dd = [[a, b * b], [a * a, b], [a, 2 * b]]; bump = 1;
      same = function () { var s = {}; [[a, b]].concat(dd).forEach(function (p) { s[key(p)] = 1; }); return Object.keys(s).length; };
      while (same() !== 4) { dd = [[a, b * b + bump], [a * a + bump, b], [a + bump, b * b]]; bump++; }
      return { t: 0, a: a, b: b, dd: dd };
    }
    x = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.5, 0.05, 0.02, 0.03][R(0, 15)]; v = +(x * x).toFixed(4);
    return { t: 1, x: x, v: v, d: [+(x / 10).toFixed(4), +(x * 10).toFixed(4), +(v / 2).toFixed(4)] };
  }
  /* بین کدام دو عدد صحیح؟ گزینه‌ها [{lo, hi, ok}] درهم‌شده */
  function genS3() {
    var N, k, c;
    do { N = R(2, 99); } while (isSq(N)); k = Math.floor(Math.sqrt(N));
    c = [[k, k + 1, 1], [k + 1, k + 2], [Math.max(1, k - 1), k], [Math.floor(N / 2), Math.floor(N / 2) + 1]];
    var seen = {}; c = c.filter(function (x) { var s = x[0] + ',' + x[1]; if (seen[s]) { return false; } seen[s] = 1; return true; });
    for (var delta = 2; c.length < 4; delta++) { var left = k + delta; if (!seen[left + ',' + (left + 1)]) { c.push([left, left + 1]); seen[left + ',' + (left + 1)] = 1; } }
    return { N: N, k: k, opts: shuffle(c.map(function (x) { return { lo: x[0], hi: x[1], ok: !!x[2], half: x[0] === Math.floor(N / 2) }; })) };
  }
  /* آزمون: مقایسهٔ جذر با عدد؛ c = ‎1 اگر √n > m */
  function compareQ() {
    var n, m, c, base;
    do { n = R(5, 90); } while (isSq(n));
    base = Math.sqrt(n); m = Math.random() < 0.5 ? Math.round(base) : +(Math.round(base * 10) / 10 + [-0.1, 0, 0.1][R(0, 2)]).toFixed(1);
    if (m <= 0 || abs(m * m - n) < 1e-9) { m = Math.round(base) + 1; }
    c = m * m < n ? 1 : -1;
    return { n: n, m: m, c: c };
  }
  /* درست یا نادرست: از nT گزارهٔ درست و nF نادرست؛ خروجی ترتیب نهایی [{ok, i}] و اندیس گزارهٔ درست */
  function trueQ(nT, nF) {
    var ti = R(0, nT - 1), idx = [], i, f, all;
    for (i = 0; i < nF; i++) { idx.push(i); }
    f = shuffle(idx).slice(0, 3);
    all = shuffle([{ ok: true, i: ti }].concat(f.map(function (j) { return { ok: false, i: j }; })));
    return { all: all };
  }
  return { isSq: isSq, newHunt: newHunt, genS1: genS1, genS2: genS2, genS3: genS3, compareQ: compareQ, trueQ: trueQ };
};
