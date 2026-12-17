/* محاسبهٔ درس S01 (عضویت، زیرمجموعه، برابری) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   تصادفی‌بودن فقط از u.R/pick/shuffle/sample و Math.random؛ ترتیب فراخوانی‌ها را تغییر نده (test-flow به آن وابسته است). */
window.CALC = window.CALC || {};
window.CALC.S01 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, sample = u.sample, sorted = u.sorted, minus = u.minus, sub = u.sub, same = u.same, setTex = u.setTex;
  var POOL = [1, 2, 3, 4, 5, 6, 7, 8, 9], BIG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var outside = function (A) { return BIG.filter(function (x) { return A.indexOf(x) < 0; }); };

  function genPair() {                                                           /* sub, sup, ov, dj */
    var type = pick(['sub', 'sup', 'ov', 'dj']), A, B, v, t;
    if (type === 'sub' || type === 'sup') { B = sample(POOL, R(4, 6)); A = sample(B, R(1, B.length - 1)); if (type === 'sup') { t = A; A = B; B = t; } }
    else if (type === 'ov') { v = sample(POOL, 7); var c = v.slice(0, R(1, 2)); A = c.concat(v.slice(2, 2 + R(1, 2))); B = c.concat(v.slice(5, 5 + R(1, 2))); }
    else { v = sample(POOL, 6); A = v.slice(0, R(2, 3)); B = v.slice(3, 3 + R(2, 3)); }
    return { A: sorted(A), B: sorted(B) };
  }
  function relOf(A, B) { return sub(A, B) && !same(A, B) ? 'sub' : sub(B, A) && !same(A, B) ? 'sup' : 'none'; }

  /* ---- سؤال‌های آزمونک: هر کدام { options:[{tex|set, ok, why}] } ؛ why = [کد، عدد] برای متن توضیح در درس ---- */
  var GEN = {
    member: function () {
      var A = sorted(sample(BIG, R(3, 5))), nonm = outside(A), m = pick(A), m2 = pick(A.filter(function (x) { return x !== m; })), n = pick(nonm), n2 = pick(nonm.filter(function (x) { return x !== n; }));
      var goodIn = Math.random() < 0.5;
      Math.random();                                                              /* سکهٔ گزینهٔ چهارم در نسخهٔ قبلی مصرف می‌شد؛ برای حفظ ترتیب تصادفی نگه داشته شد */
      return { kind: 'member', A: A, options: [
        { tex: goodIn ? m + '\\in A' : n + '\\notin A', ok: true },
        { tex: n + '\\in A', ok: false, why: ['notIn', n] },
        { tex: m2 + '\\notin A', ok: false, why: ['in', m2] },
        goodIn ? { tex: n2 + '\\in A', ok: false, why: ['notIn2', n2] } : { tex: m + '\\notin A', ok: false, why: ['in2', m] }
      ] };
    },
    subset: function () {
      var A = sorted(sample(BIG, R(3, 5))), nonm = outside(A), good = sample(A, R(1, A.length - 1)), ops = [{ set: shuffle(good.slice()), ok: true }];
      [0, 1, 2].forEach(function (k) {
        var bad = sample(A, R(1, A.length - 1)), e = pick(nonm); if (k === 0) { bad = bad.concat([e]); } else { bad[R(0, bad.length - 1)] = e; }
        ops.push({ set: shuffle(bad.slice()), ok: false, why: ['out', e] });
      });
      return { kind: 'subset', A: A, options: ops };
    },
    equal: function () {
      var A = sorted(sample(BIG, R(3, 4))), nonm = outside(A), dupl = A.concat([pick(A)]), ops = [{ set: shuffle(dupl), ok: true }];
      var miss = A.slice(); var dropped = miss.splice(R(0, miss.length - 1), 1)[0]; var extra = A.concat([pick(nonm)]), repl = A.slice(); var gone = repl[R(0, repl.length - 1)]; repl[repl.indexOf(gone)] = pick(nonm);
      ops.push({ set: shuffle(miss), ok: false, why: ['dropped', dropped] }, { set: shuffle(extra), ok: false, why: ['extra'] }, { set: shuffle(repl), ok: false, why: ['swapped', gone] });
      return { kind: 'equal', A: A, options: ops };
    },
    symbol: function () {
      var A = sorted(sample(BIG, R(3, 5))), x = pick(A), v = Math.random() < 0.5, S = '\\{' + x + '\\}';
      var ops = v ? [{ tex: x + '\\in A', ok: true }, { tex: S + '\\in A', ok: false, why: ['setNotMember', x] }, { tex: x + '\\subseteq A', ok: false, why: ['numNotSet', x] }, { tex: x + '\\notin A', ok: false, why: ['isMember', x] }]
        : [{ tex: S + '\\subseteq A', ok: true }, { tex: S + '\\in A', ok: false, why: ['setNotMember', x] }, { tex: x + '\\subseteq A', ok: false, why: ['numNotSet', x] }, { tex: S + '\\not\\subseteq A', ok: false, why: ['isSubset', x] }];
      return { kind: 'symbol', A: A, x: x, options: ops };
    },
    venn: function () {
      var p = genPair(), rel = relOf(p.A, p.B);
      return { kind: 'venn', A: p.A, B: p.B, rel: rel, options: [{ key: 'sub', ok: rel === 'sub' }, { key: 'sup', ok: rel === 'sup' }, { key: 'eq', ok: false }, { key: 'none', ok: rel === 'none' }] };
    }
  };
  var optKey = function (o) { return o.key !== undefined ? 'k:' + o.key : o.set !== undefined ? 's:' + setTex(o.set) : 't:' + o.tex; };
  var hasDup = function (ops) { var seen = {}; return ops.some(function (o) { var k = optKey(o); if (seen[k]) { return true; } seen[k] = 1; return false; }); };

  return {
    POOL: POOL.slice(), BIG: BIG.slice(),
    genPair: genPair, relOf: relOf,
    onlyIn: function (p) { return { ab: minus(p.A, p.B), ba: minus(p.B, p.A) }; },
    /* دروازه‌بان */
    newRound: function () {
      var A = sorted(sample(BIG, R(5, 6))), mem = sample(A, Math.min(A.length, 4)), non = sample(outside(A), 8 - mem.length);
      return { A: A, q: shuffle(mem.concat(non)) };
    },
    newFastSet: function () { return sorted(sample(BIG, R(5, 6))); },
    nextGuest: function (A, prev) {
      var g, isMem = Math.random() < 0.5;
      do { g = isMem ? pick(A) : pick(outside(A)); } while (g === prev);
      return { g: g, isMem: isMem };
    },
    isMember: function (A, x) { return A.indexOf(x) >= 0; },
    judge: function (isMem, saidMember) { return saidMember === isMem; },
    fastScore: function (right, wrong) { return right - wrong; },
    uniqueMistakes: function (bad) { var seen = {}; return bad.filter(function (m) { if (seen[m.g]) { return false; } seen[m.g] = 1; return true; }); },
    /* جفت‌یابی */
    newPairs: function () {
      var b0, b1, b2, b3, bases, t = 0, ok, cards = [];
      function rep(arr, dup) { var a = shuffle(arr.slice()); if (dup) { a.splice(R(0, a.length), 0, pick(arr)); } return a; }
      do {
        b0 = sample(POOL, R(3, 4)); b1 = b0.slice(); b1[R(0, b1.length - 1)] = pick(POOL.filter(function (x) { return b0.indexOf(x) < 0; }));
        b2 = sample(POOL, R(2, 3)); b3 = b2.concat(sample(POOL.filter(function (x) { return b2.indexOf(x) < 0; }), 1)); bases = [b0, b1, b2, b3]; ok = true;
        bases.forEach(function (x, i) { bases.forEach(function (y, j) { if (i < j && same(x, y)) { ok = false; } }); });
      } while (!ok && t++ < 200);
      bases.forEach(function (b, id) { [0, 1].forEach(function (k) { var a = rep(b, k === 1 || Math.random() < 0.4); cards.push({ id: id, a: a, set: b }); }); });
      return shuffle(cards);
    },
    pairCheck: function (c1, c2) {
      if (c1.id === c2.id) { return { same: true }; }
      var d1 = minus(c1.set, c2.set), d2 = minus(c2.set, c1.set);
      return { same: false, first: d1.length > 0, x: d1.length ? d1[0] : d2[0] };
    },
    /* آزمونک: kind یکی از member، subset، equal، symbol، venn؛ در صورت گزینهٔ تکراری حداکثر ۴۰ بار دوباره می‌سازد */
    KINDS: ['member', 'subset', 'equal', 'symbol', 'venn'],
    finalQ: function (kind) { var d, tries = 0; do { d = GEN[kind](); } while (hasDup(d.options) && tries++ < 40); return d; },
    hasDup: hasDup
  };
};
