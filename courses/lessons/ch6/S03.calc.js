/* محاسبهٔ درس S03 (الگوهای عددی) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده (کسر = {n, d}).
   تصادفی‌بودن فقط از u.R/pick/shuffle/sample و Math.random؛ ترتیب فراخوانی‌ها را تغییر نده (test-flow به آن وابسته است). */
window.CALC = window.CALC || {};
window.CALC.S03 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, sample = u.sample, simp = u.simp, rt = u.rt;

  /* ---------- محاسبهٔ دقیق ---------- */
  var Z = function (n) { return { n: n, d: 1 }; };
  var radd = function (a, b) { return simp(a.n * b.d + b.n * a.d, a.d * b.d); };
  var rmul = function (a, b) { return simp(a.n * b.n, a.d * b.d); };
  var req = function (a, b) { return a.n === b.n && a.d === b.d; };
  var rneg = function (a) { return { n: -a.n, d: a.d }; };
  function genSeq() {                                                            /* t_n = d·n + c  (جملهٔ اول a1) */
    var d = pick([Z(2), Z(3), Z(4), Z(5), Z(6), Z(1), Z(-1), Z(-2), Z(-3), Z(-4), Z(-5), simp(1, 2), simp(3, 2), simp(-1, 2)]), a1 = d.d === 1 ? Z(R(-4, 12)) : simp(R(-6, 14), 2);
    return { d: d, a1: a1, c: radd(a1, rneg(d)) };
  }
  var term = function (s, n) { return radd(s.a1, rmul(Z(n - 1), s.d)); };
  function fm(d, c) {                                                            /* d·n + c به‌صورت TeX */
    var ds = d.n === d.d ? 'n' : (d.n === -d.d ? '-n' : rt(d) + 'n'); if (d.n === d.d) { ds = 'n'; }
    var cs = c.n === 0 ? '' : (c.n > 0 ? '+' + rt(c) : rt(c));
    return ds + cs;
  }
  var seqTex = function (s, k, hole) { var a = [], i; for (i = 1; i <= k; i++) { a.push(i === hole ? '\\square' : rt(term(s, i))); } return a.join(',\\;') + ',\\;\\ldots'; };
  var seqNoDots = function (s, k) { return seqTex(s, k).replace(/,\\;\\ldots$/, ''); };

  /* ---------- گزینه‌های آزمونک ---------- */
  var key = function (r) { return r.n + '/' + r.d; };
  function rvOpts(correct, cands) {                                              /* گزینه‌های متمایز؛ why = کد پیام (متن در درس) */
    var out = [{ val: correct, ok: true }], seen = {}; seen[key(correct)] = 1;
    cands.concat([[radd(correct, Z(1)), 'check'], [radd(correct, Z(-1)), 'check'], [radd(correct, Z(2)), 'check'], [radd(correct, Z(-2)), 'check']]).forEach(function (c) { if (out.length < 4 && !seen[key(c[0])]) { seen[key(c[0])] = 1; out.push({ val: c[0], ok: false, why: c[1] }); } });
    return out;
  }
  var GEN = {
    next: function () {
      var s = genSeq(), a4 = term(s, 4), c = [[a4, 'repeat'], [radd(a4, radd(s.d, Z(1))), 'recalc'], [radd(a4, radd(s.d, Z(-1))), 'recalc'], [radd(a4, rmul(Z(2), s.d)), 'once']];
      return { kind: 'next', s: s, seq: seqTex(s, 4), diff: radd(term(s, 2), rneg(term(s, 1))), t5: term(s, 5), next: radd(a4, s.d), options: rvOpts(term(s, 5), c) };
    },
    tenth: function () {
      var s = genSeq(), t10 = term(s, 10), c = [[radd(s.a1, rmul(Z(10), s.d)), 'nine'], [rmul(Z(10), s.d), 'mulOnly'], [radd(t10, rneg(s.d)), 'ninth']];
      return { kind: 'tenth', s: s, seq: seqTex(s, 4), formula: fm(s.d, s.c), t10: t10, options: rvOpts(t10, c) };
    },
    formula: function () {
      var s = genSeq(), good = fm(s.d, s.c), ops = [{ tex: good, d: s.d, c: s.c, ok: true }], seen = {}, cands = [[s.d, s.a1], [s.c, s.d], [rneg(s.d), s.c], [s.d, rneg(s.c)], [radd(s.d, Z(1)), s.c]];
      seen[good] = 1;
      shuffle(cands).forEach(function (x) {
        var k = fm(x[0], x[1]); if (ops.length >= 4 || seen[k] || x[0].n === 0) { return; } seen[k] = 1;
        var bad = [1, 2, 3, 4].filter(function (n) { return !req(radd(rmul(x[0], Z(n)), x[1]), term(s, n)); })[0];
        ops.push({ tex: k, d: x[0], c: x[1], ok: false, why: bad ? { n: bad, got: radd(rmul(x[0], Z(bad)), x[1]), want: term(s, bad) } : null });
      });
      return { kind: 'formula', s: s, seq: seqTex(s, 4), good: good, t1: term(s, 1), t2: term(s, 2), options: ops };
    },
    missing: function () {
      var s = genSeq(), k = R(2, 4), t = term(s, k), c = [[radd(t, s.d), 'next'], [radd(t, rneg(s.d)), 'prev'], [radd(t, rmul(Z(2), s.d)), 'recalcD']];
      return { kind: 'missing', s: s, k: k, seq: seqTex(s, 5, k), t: t, options: rvOpts(t, c) };
    },
    which: function () {
      var s = genSeq(), good = fm(s.d, s.c), ops = [{ tex: seqNoDots(s, 4), d: s.d, c: s.c, ok: true }], seen = {}, cands = [[s.d, s.a1], [s.c, s.d], [rneg(s.d), s.c], [s.d, rneg(s.c)]];
      seen[ops[0].tex] = 1;
      shuffle(cands).forEach(function (x) {
        if (ops.length >= 4 || x[0].n === 0) { return; } var t = { d: x[0], a1: radd(x[0], x[1]), c: x[1] }, tx = seqNoDots(t, 4); if (seen[tx]) { return; } seen[tx] = 1;
        ops.push({ tex: tx, d: x[0], c: x[1], ok: false, why: { want: term(s, 1), got: t.a1 } });
      });
      return { kind: 'which', s: s, good: good, t1: term(s, 1), t2: term(s, 2), t3: term(s, 3), options: ops };
    }
  };

  return {
    Z: Z, radd: radd, rmul: rmul, req: req, rneg: rneg, genSeq: genSeq, term: term, fm: fm, seqTex: seqTex,
    /* قطار */
    newTrain: function () { var s = genSeq(), pos = [3, 4, 5, 6, 7], b = sample(pos, 3); if (b.indexOf(7) < 0 && b.every(function (x) { return x < 6; })) { b[0] = 7; } return { s: s, blanks: b }; },
    /* vals[k] = مقدار واردشدهٔ واگن blanks[k] (کسر یا null)؛ ru = تغییر هر قدم (کسر یا null) */
    checkTrain: function (s, blanks, vals, ru) {
      var marks = blanks.map(function (i, k) { return !!(vals[k] && req(vals[k], term(s, i))); }), ratio = !!(ru && req(ru, s.d));
      return { marks: marks, ratio: ratio, all: ratio && marks.every(Boolean), hint: ratio ? '' : (ru && req(ru, rneg(s.d)) ? 'sign' : 'sub') };
    },
    /* کاشی‌کار */
    newTile: function () { var a = R(2, 4), b = R(1, 3), nT = R(6, 10); return { a: a, b: b, nT: nT }; },
    tileCount: function (a, b, n) { return a * n + b; },
    tileOptions: function (a, b) {                                               /* [ضریب n، عدد ثابت، درست؟] */
      var c = [[a, b, true], [b, a, false], [a, a + b, false], [a + b, b, false], [a + 1, b, false], [a, b + 1, false]], seen = {}, out = [];
      c.forEach(function (x) { var k = x[0] + ',' + x[1]; if (!seen[k] && out.length < 4) { seen[k] = 1; out.push(x); } });
      return shuffle(out);
    },
    checkTileCount: function (a, b, n, v) { return v && v.d === 1 && v.n === a * n + b ? 'ok' : v && v.n === a * n ? 'forgotRed' : 'wrong'; },
    tileFeedback: function (a, b, o) { return { got: o[0] + o[1], want: a + b, ambiguous: o[0] + o[1] === a + b }; },
    /* ماشین مرموز */
    machineOptions: function (s) {
      var ops = [{ d: s.d, c: s.c, ok: true }], seen = {}, cands = [[s.c, s.d], [s.d, s.a1], [rneg(s.d), s.c], [s.d, rneg(s.c)], [radd(s.d, Z(1)), s.c], [s.d, radd(s.c, Z(1))]];
      seen[fm(s.d, s.c)] = 1;
      shuffle(cands).forEach(function (x) { var k = fm(x[0], x[1]); if (ops.length < 4 && !seen[k] && x[0].n !== 0) { seen[k] = 1; ops.push({ d: x[0], c: x[1], ok: false }); } });
      return shuffle(ops);
    },
    firstMismatch: function (s, o, probes) {
      var n = probes.filter(function (p) { return !req(radd(rmul(o.d, Z(p)), o.c), term(s, p)); })[0];
      return n ? { n: n, got: radd(rmul(o.d, Z(n)), o.c) } : null;
    },
    /* آزمونک: kind یکی از next، tenth، formula، missing، which؛ تا ۴۰ بار دوباره می‌سازد تا ۴ گزینه شود */
    KINDS: ['next', 'tenth', 'formula', 'missing', 'which'],
    finalQ: function (kind) { var d, tries = 0; do { d = GEN[kind](); } while (d.options.length < 4 && tries++ < 40); return d; }
  };
};
