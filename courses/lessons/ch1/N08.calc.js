/* محاسبهٔ درس N08 (قدرمطلق) — توابع خالص، بدون DOM.
   u: R, shuffle, nf. هر گزینه {v, ok, k}: k = برچسب نوع اشتباه (متن پیام در درس)، k='' یعنی پیام عمومی. */
window.CALC = window.CALC || {};
window.CALC.N08 = function (u) {
  var R = u.R, shuffle = u.shuffle, nf = u.nf, abs = Math.abs;
  var VAL = [{ t: '3', v: 3, n: 3, d: 1 }, { t: '7', v: 7, n: 7, d: 1 }, { t: '12', v: 12, n: 12, d: 1 }, { t: '5', v: 5, n: 5, d: 1 }, { t: '9', v: 9, n: 9, d: 1 }, { t: '2.5', v: 2.5, n: 5, d: 2 }, { t: '1.5', v: 1.5, n: 3, d: 2 }, { t: '3.2', v: 3.2, n: 16, d: 5 }, { t: '\\dfrac{2}{3}', v: 2 / 3, n: 2, d: 3 }, { t: '\\dfrac{3}{4}', v: 0.75, n: 3, d: 4 }, { t: '\\dfrac{5}{2}', v: 2.5, n: 5, d: 2 }];
  function uniq(list) { var s = {}; return list.filter(function (x) { var k = nf(x.v); if (s[k]) { return false; } s[k] = 1; return true; }); }
  /* سه گزینهٔ نادرست از میان cand (بعد از اولی که درست است) و درهم‌ریختن */
  function pickOpts(cand) { return shuffle([cand[0]].concat(shuffle(cand.slice(1)).slice(0, 3))); }
  /* رادار: none = جوابی وجود ندارد (فاصلهٔ منفی)؛ مرکز c و فاصلهٔ d */
  function newRing() { var none = Math.random() < 0.2, c = R(-4, 4), d = none ? R(1, 4) * -1 : R(1, 5); return { none: none, c: c, d: d }; }
  /* قدرمطلق یک عدد؛ outer = منفی بیرون از قدرمطلق */
  function genA1() {
    var x = VAL[R(0, VAL.length - 1)], ty = R(0, 3), neg = ty !== 0 && Math.random() < 0.8 || ty === 1, c, cand, v = x.v;
    if (ty === 0) { neg = Math.random() < 0.3 ? false : true; }
    var sgn = neg ? -1 : 1, a = sgn * v, outer = ty === 1 || ty === 3;
    c = (outer ? -1 : 1) * abs(a);
    cand = uniq([{ v: c, ok: 1 }, { v: -c, k: 'negc' }, { v: a, k: 'a' }, { v: -a, k: '' }, { v: c + 1, k: '' }, { v: c - 1, k: '' }, { v: c + 2, k: '' }, { v: c - 2, k: '' }].filter(function (z) { return !(z.v === 0 && c !== 0); }));
    return { x: x, neg: neg, outer: outer, c: c, a: a, opts: pickOpts(cand).map(function (z) { return { v: z.v, ok: !!z.ok, k: z.k || '' }; }) };
  }
  /* محاسبهٔ عبارت؛ f = نوع (۰: |a−b|، ۱: |a|+|b|، ۲: |a|−|b|، ۳: |a+b|)؛ kهای 'w0' و 'w1' پیام‌های ویژهٔ هر نوع */
  function genA2() {
    var f = R(0, 3), a, b, c, wrong = [];
    if (f === 0) { do { a = R(-9, 9); b = R(-9, 9); } while (a >= b || a - b > -3); c = abs(a - b); wrong = [{ v: a - b, k: 'w0' }, { v: abs(a) + abs(b), k: 'w1' }, { v: a + b, k: '' }]; }
    else if (f === 1) { do { a = R(-9, -2); b = R(2, 9); } while (false); c = abs(a) + abs(b); wrong = [{ v: a + b, k: 'w0' }, { v: -abs(a) + abs(b), k: 'w1' }, { v: abs(a) - abs(b), k: '' }]; }
    else if (f === 2) { do { a = R(-9, -1); b = R(-9, 9); } while (abs(a) === abs(b) || b === 0); c = abs(a) - abs(b); wrong = [{ v: a - b, k: 'w0' }, { v: abs(abs(a) - abs(b)), k: 'w1' }, { v: abs(a) + abs(b), k: '' }]; }
    else { do { a = R(-9, -1); b = R(1, 9); } while (abs(a) === b); c = abs(a + b); wrong = [{ v: a + b, k: 'w0' }, { v: abs(a) + abs(b), k: 'w1' }, { v: abs(a) - abs(b), k: '' }]; }
    var cand = uniq([{ v: c, ok: 1 }].concat(wrong));
    var extra = [c + 2, c - 2, c + 1].map(function (v) { return { v: v, k: '' }; });
    cand = uniq(cand.concat(extra));
    return { f: f, a: a, b: b, c: c, opts: pickOpts(cand).map(function (z) { return { v: z.v, ok: !!z.ok, k: z.k || '' }; }) };
  }
  /* فاصلهٔ دو نقطه؛ kها: 'diff' 'sumabs' 'sum' 'absabs' */
  function genA3() {
    var a, b, c, cand;
    do { a = R(-9, 9); b = R(-9, 9); } while (a === b || abs(a - b) < 2);
    c = abs(a - b);
    cand = uniq([{ v: c, ok: 1 }, { v: a - b, k: 'diff' }, { v: abs(a) + abs(b), k: 'sumabs' }, { v: a + b, k: 'sum' }, { v: abs(abs(a) - abs(b)), k: 'absabs' }, { v: c + 1, k: '' }, { v: c - 1, k: '' }, { v: c + 2, k: '' }, { v: c - 2, k: '' }].filter(function (z) { return z.v >= -30; }));
    return { a: a, b: b, c: c, opts: pickOpts(cand).map(function (z) { return { v: z.v, ok: !!z.ok, k: z.k || '' }; }) };
  }
  /* |x−c| = d: گزینه‌ها [{s, ok, k}] درهم‌شده؛ k = 'one' | 'zero' | 'center' */
  function qSet() {
    var c = R(-4, 4), d = R(1, 5), s = [c - d, c + d].sort(function (x, y) { return x - y; }), cand = [{ s: s, ok: 1 }, { s: [c + d], k: 'one' }, { s: [-d, d], k: 'zero' }, { s: [c - d], k: 'one' }, { s: [c, c + d], k: 'center' }], seen = {};
    cand = cand.filter(function (z) { var k = z.s.join(','); if (seen[k]) { return false; } seen[k] = 1; return true; });
    return { c: c, d: d, opts: shuffle(cand.slice(0, 4).map(function (z) { return { s: z.s, ok: !!z.ok, k: z.k || '' }; })) };
  }
  /* درست یا نادرست: ترتیب نهایی [{ok, i}] (i = اندیس در فهرست گزاره‌های درست یا نادرست) */
  function trueQ(nT, nF) {
    var ti = R(0, nT - 1), idx = [], i, f;
    for (i = 0; i < nF; i++) { idx.push(i); }
    f = shuffle(idx).slice(0, 3);
    return { all: shuffle([{ ok: true, i: ti }].concat(f.map(function (j) { return { ok: false, i: j }; }))) };
  }
  return { VAL: VAL, newRing: newRing, genA1: genA1, genA2: genA2, genA3: genA3, qSet: qSet, trueQ: trueQ };
};
