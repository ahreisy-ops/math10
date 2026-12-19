/* محاسبهٔ درس N09 (نسبت و تناسب) — توابع خالص، بدون DOM.
   u: R, pick, gcd, divisors, lcm2. متن و TeX در درس ساخته می‌شود. */
window.CALC = window.CALC || {};
window.CALC.N09 = function (u) {
  var R = u.R, pick = u.pick, gcd = u.gcd, divisors = u.divisors, lcm2 = u.lcm2;
  /* رنگ‌ساز: نسبت p:q، ضریب k، و اینکه کدام طرف ثابت است */
  function newMix() {
    var t = 0, p, q, k, fixB, fixedN;
    do { p = R(1, 5); q = R(1, 5); } while ((gcd(p, q) !== 1 || p === q) && t++ < 200);
    k = R(2, 4); fixB = Math.random() < 0.5; fixedN = (fixB ? p : q) * k;
    return { p: p, q: q, k: k, fixB: fixB, fixedN: fixedN };
  }
  /* تناسب A:B = C:D → [A, B, C, D] */
  function genProp() {
    var t = 0, a, b, m1, m2; do { a = R(1, 8); b = R(2, 9); } while ((gcd(a, b) !== 1 || a === b) && t++ < 200);
    m1 = R(1, 3); m2 = R(2, 6); while (m2 === m1) { m2 = R(2, 6); }
    return [a * m1, b * m1, a * m2, b * m2];
  }
  /* ترازو: تناسب، اندیس مجهول و مقدار آغازین x (≠ مقدار درست) */
  function newBalance() { var v = genProp(), hid = R(0, 3), x = R(1, 12); while (x === v[hid]) { x = R(1, 12); } return { v: v, hid: hid, x: x }; }
  /* کارگرها: کار کل T0، مقسوم‌علیه‌های مجاز ws و هدف tgt (روز) */
  function newCrew() {
    var T0 = pick([24, 36, 48, 60, 72]), ws = divisors(T0).filter(function (d) { return d <= 12; }), tgt = T0 / pick(ws.filter(function (d) { return d >= 2; }));
    return { T0: T0, ws: ws, tgt: tgt };
  }
  /* جدول x و y؛ kind = 'd' مستقیم، 'i' وارون، 'n' هیچ‌کدام */
  function genTable() {
    var kind = pick(['d', 'i', 'n']), xs = pick([[1, 2, 3, 4], [2, 3, 4, 6], [1, 2, 4, 8]]), ys, k, KK, a, c;
    if (kind === 'd') { k = R(2, 9); ys = xs.map(function (x) { return k * x; }); }
    else if (kind === 'i') { KK = xs.reduce(lcm2, 1) * R(1, 4); ys = xs.map(function (x) { return KK / x; }); }
    else { a = R(1, 3); c = R(1, 6); ys = xs.map(function (x) { return a * x + c; }); }
    return { kind: kind, xs: xs, ys: ys };
  }
  /* آزمون پایانی */
  function simpQ() { var a, b, t = 0, g; do { a = R(1, 9); b = R(1, 9); } while ((gcd(a, b) !== 1 || a === b) && t++ < 200); g = R(2, 9); return { a: a, b: b, g: g }; }
  function propQ() { var v = genProp(), hid = R(0, 3); return { v: v, hid: hid }; }
  /* nT = تعداد قالب‌های متن؛ ti = قالب انتخاب‌شده */
  function directQ(nT) { var r = R(2, 9), x1 = R(2, 9), x2 = R(2, 12), y1, correct; while (x2 === x1) { x2 = R(2, 12); } y1 = r * x1; correct = r * x2; return { r: r, x1: x1, x2: x2, y1: y1, correct: correct, ti: R(0, nT - 1) }; }
  function inverseQ(nT) {
    var T0 = pick([24, 30, 36, 40, 48, 60, 72]), ds = divisors(T0).filter(function (d) { return d >= 2 && d <= 20; }), x1 = pick(ds), x2 = pick(ds), y1, correct;
    while (x2 === x1) { x2 = pick(ds); }
    y1 = T0 / x1; correct = T0 / x2;
    return { T0: T0, x1: x1, x2: x2, y1: y1, correct: correct, ti: R(0, nT - 1) };
  }
  return { newMix: newMix, genProp: genProp, newBalance: newBalance, newCrew: newCrew, genTable: genTable, simpQ: simpQ, propQ: propQ, directQ: directQ, inverseQ: inverseQ };
};
