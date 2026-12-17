/* محاسبهٔ درس S02 (اجتماع، اشتراک، تفاضل، متمم) — توابع خالص، بدون DOM.
   فقط داده‌های ساده می‌گیرد و برمی‌گرداند. تصادفی‌بودن فقط از u.pick/u.shuffle/u.sample و Math.random می‌آید. */
window.CALC = window.CALC || {};
window.CALC.S02 = function (u) {
  var pick = u.pick, shuffle = u.shuffle, sample = u.sample, sorted = u.sorted, minus = u.minus;
  var U9 = [1, 2, 3, 4, 5, 6, 7, 8, 9], U8 = [1, 2, 3, 4, 5, 6, 7, 8];
  var REG = ['a', 'ab', 'b', 'o'];
  var RIA = { a: [1, 0], ab: [1, 1], b: [0, 1], o: [0, 0] };
  /* عبارت‌ها: tex و تابعِ عضویت (بر حسب «عضو A بودن» و «عضو B بودن») — توابع فقط داخل همین فایل می‌مانند */
  var EXPRS = [
    ['A\\cup B', function (a, b) { return a || b; }], ['A\\cap B', function (a, b) { return a && b; }], ['A-B', function (a, b) { return a && !b; }], ['B-A', function (a, b) { return b && !a; }],
    ["A'", function (a, b) { return !a; }], ["B'", function (a, b) { return !b; }], ["A'\\cap B", function (a, b) { return !a && b; }], ["A\\cap B'", function (a, b) { return a && !b; }],
    ["(A\\cup B)'", function (a, b) { return !(a || b); }], ["(A\\cap B)'", function (a, b) { return !(a && b); }], ["A'\\cup B", function (a, b) { return !a || b; }], ["A\\cup B'", function (a, b) { return a || !b; }],
    ["A'\\cap B'", function (a, b) { return !a && !b; }], ["A'\\cup B'", function (a, b) { return !a || !b; }]
  ];
  var ALL = EXPRS.map(function (e, i) { return i; }), BASIC = [0, 1, 2, 3, 4, 5];
  function genSets(U) {                                                  /* هر چهار ناحیه حداقل یک عضو دارد */
    var sh = shuffle(U.slice()), A = [], B = [];
    sh.forEach(function (x, i) { var r = i < 4 ? REG[i] : pick(REG); if (r === 'a' || r === 'ab') { A.push(x); } if (r === 'b' || r === 'ab') { B.push(x); } });
    return { A: sorted(A), B: sorted(B), U: U.slice() };
  }
  function inSet(S, x) { return [S.A.indexOf(x) >= 0, S.B.indexOf(x) >= 0]; }
  function result(S, i) { var f = EXPRS[i][1]; return S.U.filter(function (x) { var m = inSet(S, x); return f(m[0], m[1]); }); }
  function regionsOf(i) { var w = {}, f = EXPRS[i][1]; REG.forEach(function (r) { w[r] = !!f(!!RIA[r][0], !!RIA[r][1]); }); return w; }
  function sig(i) { var f = EXPRS[i][1]; return [f(true, false), f(true, true), f(false, true), f(false, false)].map(Number).join(''); }
  return {
    tex: EXPRS.map(function (e) { return e[0]; }),
    genSets: genSets, result: result, regionsOf: regionsOf,
    /* تمرین رنگ‌آمیزی: سؤال تازه */
    newPaintQ: function () { var S = genSets(U8), i = pick(ALL); return { S: S, i: i }; },
    /* ناحیه‌های جاافتاده/اضافه (به ترتیب a, ab, b, o) */
    checkRegions: function (i, sel) {
      var w = regionsOf(i), miss = [], extra = [];
      REG.forEach(function (r) { if (w[r] && !sel[r]) { miss.push(r); } if (!w[r] && sel[r]) { extra.push(r); } });
      return { miss: miss, extra: extra };
    },
    /* فهرست‌ساز */
    newBuilderQ: function () {
      var i = pick(BASIC), S = genSets(U9);
      if (EXPRS[i][0] === 'A\\cap B' && Math.random() < 0.25) { var s = sample(U9, 6); S = { A: sorted(s.slice(0, 3)), B: sorted(s.slice(3)), U: U9.slice() }; }
      return { S: S, i: i, res: result(S, i) };
    },
    zoneOf: function (S, x) { var m = inSet(S, x); return m[0] && m[1] ? 'ab' : m[0] ? 'a' : m[1] ? 'b' : 'o'; },
    checkBuilder: function (S, res, sel) {
      var mine = S.U.filter(function (x) { return sel[x]; });
      return { miss: minus(res, mine), extra: minus(mine, res) };
    },
    /* آزمونک پایانی: گزینهٔ اول همیشه درست است؛ from = اندیس عبارتی که مجموعهٔ بدلی حاصل آن است */
    makeFinalQ: function (idxs, withU) {
      var S = genSets(withU ? U9 : U8), i = pick(idxs), good = result(S, i), seen = {}, ops = [{ set: good, ok: true }];
      seen[sig(i)] = 1;
      shuffle(ALL.slice()).forEach(function (j) {
        if (ops.length >= 4 || seen[sig(j)]) { return; } seen[sig(j)] = 1;
        ops.push({ set: result(S, j), ok: false, from: j });
      });
      return { S: S, i: i, options: ops };
    }
  };
};
