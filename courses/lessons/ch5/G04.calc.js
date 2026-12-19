/* محاسبهٔ درس G04 (تشابه مثلث‌ها) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.G04 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle;
  var BASES = [[3, 4, 5], [4, 5, 6], [2, 3, 4], [5, 6, 7], [3, 5, 6], [4, 6, 8], [6, 8, 10], [3, 4, 6]];
  var ANGS = [[40, 60, 80], [30, 60, 90], [50, 60, 70], [45, 45, 90], [35, 55, 90], [40, 50, 90], [30, 70, 80], [50, 50, 80], [35, 65, 80], [20, 60, 100]];
  function sameAngles(x, y) { return x.slice().sort().join() === y.slice().sort().join(); }
  /* جایگزین‌های «قطعی» (بدون هیچ فراخوانی تصادفیِ تازه) برای وقتی که مثلثِ بدلی خراب می‌شود: زاویهٔ کمتر از ۲۰ یا هم‌زاویه با مثلث دیگر */
  function lowAng(v) { return v.some(function (x) { return x < 20; }); }
  function fixZ1(a, c, d) {
    var ys = [25, 35, 45, 55, 65, 75, 30, 40, 50, 60, 70, 80], i, z;
    for (i = 0; i < ys.length; i++) { z = [a, ys[i], 180 - a - ys[i]]; if (ys[i] !== c && ys[i] !== d && !lowAng(z)) { return z; } }
    return [a, 25, 155 - a];
  }
  function pickZ2(a, c, d, clash) {
    var cs = [[c + 10, d - 10, a], [a + 5, c + 5, d - 10], [c + 5, d - 5, a], [a + 10, c - 5, d - 5], [d + 10, c - 10, a], [a + 5, d + 5, c - 10], [c - 10, d + 10, a]], i;
    for (i = 0; i < cs.length; i++) { if (!lowAng(cs[i]) && !clash(cs[i])) { return cs[i]; } }
    return cs[1];
  }
  /* دو مثلث متشابه با ضریب k: T1 و T2 (ضلع‌ها به ترتیب AB, BC, CA) ؛ در ضلع‌های i و j یکی از آن‌ها مجهول است */
  function simData() {
    var base = pick(BASES), k = pick([2, 3]), flip = R(0, 1), a = base.map(function (v) { return v * k; }), b = base.slice(), i = R(0, 2), j = (i + R(1, 2)) % 3, T1 = flip ? a : b, T2 = flip ? b : a;
    return { T1: T1, T2: T2, i: i, j: j, rot: R(30, 330), x: T2[j] };
  }
  return {
    sameAngles: sameAngles,
    simData: simData,
    /* آزمایشگاه «جفتِ متشابه»: چهار مثلث (a = سه زاویه) که دقیقاً دو‌تایشان (sim) متشابه‌اند؛ ans = اندیس آن دو */
    newSimPairs: function () {
      var b = shuffle(pick(ANGS).slice()), a = b[0], c = b[1], d = b[2], tr = [], used = {}, k = function (z) { return z.slice().sort().join(); };
      used[k(b)] = 1; var s2 = shuffle(b.slice()); tr.push(b, s2);
      var y = pick([30, 35, 40, 45, 50, 55, 60, 65, 70, 75]); var z1 = [a, y, 180 - a - y]; if (used[k(z1)] || y === c || y === d || 180 - a - y < 20) { y = pick([25, 85]); z1 = [a, y, 180 - a - y]; if (y === c || y === d || lowAng(z1)) { z1 = fixZ1(a, c, d); } }
      used[k(z1)] = 1; tr.push(z1);
      var z2 = pickZ2(a, c, d, function (v) { return used[k(v)]; });
      tr.push(z2);
      var T = shuffle(tr.map(function (v, i) { return { a: v, sim: i < 2 }; })), ans = T.map(function (t, i) { return t.sim ? i : -1; }).filter(function (i) { return i >= 0; });
      return { T: T, ans: ans };
    },
    /* آزمایشگاه «ضلعِ متناظر» */
    newCorr: function () { var base = pick(BASES), k = pick([2, 3]), rot = R(30, 330); return { base: base, k: k, rot: rot }; },
    /* تمرین عددی «ضلع گمشده در دو مثلث متشابه»: x = T2[j] */
    newProportionNum: function () { return simData(); },
    /* «تشخیص تشابه»: rows = چهار مثلث {v: زاویه‌ها, s: ۱ اگر از آن دو مثلثِ متشابه است}؛ ok = جفتِ درست؛ wr = سه جفتِ نادرست (اندیس‌ها) */
    newSimilarQ: function () {
      var b = pick(ANGS), a = b[0], c = b[1], d = b[2], sh = shuffle(b.slice()), y = pick([30, 35, 40, 45, 50, 55, 60, 65, 70]);
      var z1 = [a, y, 180 - a - y]; if (y === c || y === d || lowAng(z1)) { z1 = fixZ1(a, c, d); }
      var z2 = pickZ2(a, c, d, function (v) { return sameAngles(v, b) || sameAngles(v, z1); });
      var rows = shuffle([{ v: b, s: 1 }, { v: sh, s: 1 }, { v: z1, s: 0 }, { v: z2, s: 0 }]), sim = rows.map(function (r, i) { return r.s ? i : -1; }).filter(function (i) { return i >= 0; });
      var pairs = [], i, j; for (i = 0; i < 4; i++) { for (j = i + 1; j < 4; j++) { pairs.push([i, j]); } }
      var ok = pairs.filter(function (p) { return p[0] === sim[0] && p[1] === sim[1]; })[0], wr = shuffle(pairs.filter(function (p) { return p !== ok; })).slice(0, 3);
      return { rows: rows, ok: ok, wr: wr };
    },
    /* «نوشتن تناسب»: زاویه‌های دو مثلث (a)، ضریب k، چرخش و نام رأس‌ها */
    newRatioQ: function () {
      var a = pick([[50, 60], [40, 70], [45, 65], [35, 75]]), k = pick([1.6, 2, 2.4]), rot = R(20, 340), n1 = pick([['A', 'B', 'C'], ['K', 'L', 'M']]), n2 = pick([['D', 'E', 'F'], ['P', 'Q', 'R']]);
      return { a: a, k: k, rot: rot, n1: n1, n2: n2 };
    },
    /* «حل تناسب»: kind = 'sim' (دو مثلث؛ d = simData) یا 'shadow' (میله و درخت) */
    newSolveQ: function () {
      if (R(0, 1)) {
        var d = simData(), x = d.T2[d.j], i = d.i, j = d.j, a1 = d.T1[i], a2 = d.T2[i], b1 = d.T1[j];
        return { kind: 'sim', d: d, ans: x, wrong: [{ v: b1 + (a2 - a1), why: 'addDiff' }, { v: Math.round(b1 * a1 / a2), why: 'inverse' }, { v: a1 + a2 + b1 - a1, why: 'sumAll' }, { v: a2 - a1 + b1 + 1, why: 'plusOne' }] };
      }
      var h1 = pick([2, 3, 4]), s1 = pick([3, 4, 5]), k = pick([3, 4, 5]), s2 = s1 * k, h2 = h1 * k;
      return { kind: 'shadow', h1: h1, s1: s1, s2: s2, h2: h2, ans: h2, wrong: [{ v: h1 + (s2 - s1), why: 'addDiff' }, { v: Math.round(s2 * s1 / h1), why: 'inverse' }, { v: s2 + h1, why: 'sumAll' }, { v: s2, why: 'shadowLen' }] };
    }
  };
};
