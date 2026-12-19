/* محاسبهٔ درس N10 (ب.م.م و ک.م.م) — توابع خالص، بدون DOM.
   u: R, shuffle, gcd, lcm, divs. هر گزینه {v, ok, k}: k برچسب نوع اشتباه است (متن پیام در درس). */
window.CALC = window.CALC || {};
window.CALC.N10 = function (u) {
  var R = u.R, shuffle = u.shuffle, gcd = u.gcd, lcm = u.lcm, divs = u.divs;
  var pf = function (n) { var o = [], p = 2; while (n > 1) { while (n % p === 0) { o.push(p); n /= p; } p++; } return o; };
  var uniq = function (arr) { var s = {}; return arr.filter(function (x) { var k = String(x.v); if (s[k]) { return false; } s[k] = 1; return true; }); };
  /* دو عدد با ب.م.م بزرگ‌تر از ۱؛ r1 = گاهی یکی مضرب دیگری */
  function genPair(r1) {
    var g = [2, 3, 4, 5, 6, 8, 9, 10, 12][R(0, 8)], r, s;
    if (r1 && Math.random() < 0.15) { return [g, g * R(2, 6)]; }
    do { r = R(2, 9); s = R(2, 9); } while (gcd(r, s) !== 1 || r === s);
    return [g * r, g * s];
  }
  /* درخت تجزیه: عدد آغازین */
  var NS = [12, 18, 20, 24, 28, 30, 36, 40, 45, 48, 50, 60, 72, 84, 90, 100, 126, 150];
  function newTree() { return NS[R(0, NS.length - 1)]; }
  /* دقیقاً چهار گزینهٔ متمایز؛ cand[0] درست است. خروجی درهم: [{v, ok, k}] (k='fill' برای گزینهٔ پرکننده) */
  function mkOpts(cand) {
    var valid = [], seen = {}, correct = cand[0].v, delta = 1;
    cand.forEach(function (z) { var key = String(z.v); if (!seen[key]) { seen[key] = true; valid.push(z); } });
    while (valid.length < 4) {
      var candidate = Number(correct) + delta;
      if (candidate > 0 && !seen[String(candidate)]) { seen[String(candidate)] = true; valid.push({ v: candidate, k: 'fill' }); }
      delta++;
    }
    return shuffle([valid[0]].concat(shuffle(valid.slice(1)).slice(0, 3)).map(function (z) { return { v: z.v, ok: !!z.ok, k: z.k || '' }; }));
  }
  /* S1: t=0 مضرب k (opts)، t=1 عدد اول (opts: [{x, ok, d}] d = کوچک‌ترین مقسوم‌علیه اول)، t=2 «مقسوم‌علیه نیست» (opts: [{x, ok}]) */
  function genS1() {
    var t = R(0, 2), k, c, n, i;
    if (t === 0) {
      k = [3, 4, 6, 7, 8, 9][R(0, 5)]; c = k * R(3, 9);
      return { t: 0, k: k, c: c, opts: mkOpts(uniq([{ v: c, ok: 1 }, { v: c + 1, k: 'nm' }, { v: c - 1, k: 'nm' }, { v: c + 2, k: 'nm' }, { v: c - 2, k: 'nm' }])) };
    }
    if (t === 1) {
      var pr = [11, 13, 17, 19, 23, 29, 31, 37][R(0, 7)], cp = shuffle([21, 27, 33, 35, 39, 49, 51, 57, 63, 77, 91]).slice(0, 3);
      return { t: 1, pr: pr, opts: shuffle([{ x: pr, ok: true, d: 0 }].concat(cp.map(function (x) { return { x: x, ok: false, d: pf(x)[0] }; }))) };
    }
    n = [24, 36, 48, 60, 72][R(0, 4)]; var dv = divs(n), nd = []; for (i = 2; i < n; i++) { if (n % i) { nd.push(i); } }
    var bad = nd[R(0, nd.length - 1)];
    return { t: 2, n: n, bad: bad, dv: dv, opts: shuffle([{ x: bad, ok: true }].concat(shuffle(dv.filter(function (x) { return x > 1 && x < n; })).slice(0, 3).map(function (x) { return { x: x, ok: false }; }))) };
  }
  /* S2 (ب.م.م): kها 'l' 'half' 'min' 'dbl' */
  function genS2() {
    var p = genPair(true), a = p[0], b = p[1], g = gcd(a, b), l = lcm(a, b), sd = pf(g)[0];
    var c = uniq([{ v: g, ok: 1 }, { v: l, k: 'l' }, { v: g / sd, k: 'half' }, { v: Math.min(a, b), k: 'min' }, { v: g * 2, k: 'dbl' }].filter(function (z) { return z.v >= 1; }));
    return { a: a, b: b, g: g, l: l, opts: mkOpts(c) };
  }
  /* S3 (ک.م.م): kها 'prod' 'g' 'max' 'plus' */
  function genS3() {
    var p = genPair(true), a = p[0], b = p[1], g = gcd(a, b), l = lcm(a, b);
    var c = uniq([{ v: l, ok: 1 }, { v: a * b, k: 'prod' }, { v: g, k: 'g' }, { v: Math.max(a, b), k: 'max' }, { v: l + Math.max(a, b), k: 'plus' }]);
    return { a: a, b: b, g: g, l: l, opts: mkOpts(c) };
  }
  /* S4 (کوچک‌ترین مخرج مشترک): کسرهای n1/b و n2/d؛ kها 'prod' 'g' 'max' */
  function genS4() {
    var p = genPair(), b = p[0], d = p[1], n1, n2, l, g, cand;
    b = Math.min(b, 36); d = Math.min(d, 36); if (b === d) { d = b + 2; }
    do { n1 = R(1, b - 1); } while (gcd(n1, b) !== 1); do { n2 = R(1, d - 1); } while (gcd(n2, d) !== 1);
    l = lcm(b, d); g = gcd(b, d);
    cand = uniq([{ v: l, ok: 1 }, { v: b * d, k: 'prod' }, { v: g, k: 'g' }, { v: Math.max(b, d), k: 'max' }]);
    return { b: b, d: d, n1: n1, n2: n2, l: l, g: g, k1: l / b, k2: l / d, opts: mkOpts(cand) };
  }
  /* آزمون: ساده‌کردن کسر a/b = (g·r)/(g·s)؛ گزینه‌ها [{f:[صورت، مخرج], ok, k}]، k = 'again' | 'num' | 'den' */
  function qSimp() {
    var g = [4, 6, 8, 9, 10, 12][R(0, 5)], r, s, a, b, ps, p, cand;
    do { r = R(1, 8); s = R(2, 9); } while (gcd(r, s) !== 1 || r >= s);
    a = g * r; b = g * s; ps = pf(g); p = ps[0];
    cand = uniq([{ v: r + '/' + s, ok: 1, f: [r, s] }, { v: (a / p) + '/' + (b / p), k: 'again', f: [a / p, b / p] }, { v: r + '/' + b, k: 'num', f: [r, b] }, { v: a + '/' + s, k: 'den', f: [a, s] }]);
    if (g === p) { cand = cand.filter(function (z) { return z.v !== (a / p) + '/' + (b / p) || z.ok; }); }
    return { g: g, r: r, s: s, a: a, b: b, opts: shuffle(cand.slice(0, 4).map(function (z) { return { f: z.f, ok: !!z.ok, k: z.k || '' }; })) };
  }
  /* آزمون: مسئلهٔ کلامی؛ lights=true (چراغ‌ها، ک.م.م؛ kها 'g' 'prod' 'sum') وگرنه کاشی (ب.م.م؛ kها 'l' 'min' 'half') */
  function qWord() {
    var p = genPair(), a = p[0], b = p[1], g = gcd(a, b), l = lcm(a, b), lights = Math.random() < 0.5, cand;
    if (lights) { cand = uniq([{ v: l, ok: 1 }, { v: g, k: 'g' }, { v: a * b, k: 'prod' }, { v: a + b, k: 'sum' }]); return { lights: true, a: a, b: b, g: g, l: l, opts: mkOpts(cand) }; }
    cand = uniq([{ v: g, ok: 1 }, { v: l, k: 'l' }, { v: Math.min(a, b), k: 'min' }, { v: g / pf(g)[0], k: 'half' }].filter(function (z) { return z.v >= 1; }));
    return { lights: false, a: a, b: b, g: g, l: l, opts: mkOpts(cand) };
  }
  return { pf: pf, uniq: uniq, genPair: genPair, newTree: newTree, mkOpts: mkOpts, genS1: genS1, genS2: genS2, genS3: genS3, genS4: genS4, qSimp: qSimp, qWord: qWord };
};
