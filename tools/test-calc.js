/* تست محاسبهٔ درس‌ها بدون مرورگر:  node tools/test-calc.js [--only S02] [--n 500]
   فایل‌های courses/lessons/chN/<id>.calc.js را در vm بار می‌کند، Math.random را seed می‌کند و مولدها را بارها اجرا می‌کند. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const N = +(arg('--n') || 500), ONLY = arg('--only');
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* u = کمکی‌های واقعی پروژه: R/shuffle از utils.js و pick/sample/sorted/minus از lessonkit.js (همان کدِ مرورگر) */
function makeU(random) {
  const ctx = { Math: Object.create(Math), console };
  ctx.Math.random = random; ctx.window = ctx;
  const ML = { fa: x => x, esc: x => x, renderRich: x => x };
  const K0 = { df: () => 0, _i: { fb: () => '' } };
  ctx.CourseKit = K0; ctx.MathLite = ML; ctx.document = { getElementById: () => null };
  vm.createContext(ctx);
  for (const f of ['shared/core/utils.js', 'shared/ui/lessonkit.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  const H = K0.lk({ dm: x => x, info: () => '' });
  let Cd = null; try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/ui/coord.js'), 'utf8'), ctx, { filename: 'coord.js' }); Cd = K0.cd({ dm: x => x, info: () => '' }); } catch (e) { /* فقط درس‌های فصل ۴ به coord نیاز دارند */ }
  return { u: { quad: Cd && Cd.quad, rp: Cd && Cd.rp, simp: H.simp, rt: H.rt, R: H.R, pick: H.pick, shuffle: H.shuffle, sample: H.sample, sorted: H.sorted, minus: H.minus, sub: H.sub, same: H.same, setTex: H.setTex }, ctx };
}
function loadCalc(file, random) {
  const { u, ctx } = makeU(random);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  return { u, ctx };
}
const fails = []; let checks = 0;
const ok = (c, msg) => { checks++; if (!c) { if (fails.length < 15) fails.push(msg); else if (fails.length === 15) fails.push('…'); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) => a.length === b.length && a.every(x => b.indexOf(x) >= 0);

const TESTS = {};
TESTS.S02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) r.push(C.newPaintQ(), C.newBuilderQ(), C.makeFinalQ([4, 5], true)); return JSON.stringify(r); },
  check(C) {
    const sub = (S, f) => S.U.filter(x => f(S.A.includes(x), S.B.includes(x)));   /* محاسبهٔ مستقل از کد */
    const F = [(a, b) => a || b, (a, b) => a && b, (a, b) => a && !b, (a, b) => b && !a, (a, b) => !a, (a, b) => !b, (a, b) => !a && b, (a, b) => a && !b, (a, b) => !(a || b), (a, b) => !(a && b), (a, b) => !a || b, (a, b) => a || !b, (a, b) => !a && !b, (a, b) => !a || !b];
    ok(C.tex.length === 14, 'tex length');
    const goodSets = S => { ok(S.A.every(x => S.U.includes(x)) && S.B.every(x => S.U.includes(x)), 'A,B ⊆ U'); ok(S.A.some(x => !S.B.includes(x)) && S.B.some(x => !S.A.includes(x)) && S.A.some(x => S.B.includes(x)) && S.U.some(x => !S.A.includes(x) && !S.B.includes(x)), 'four regions non-empty: ' + JSON.stringify(S)); };
    for (let k = 0; k < N; k++) {
      const p = C.newPaintQ(); goodSets(p.S); ok(p.S.U.length === 8 && p.i >= 0 && p.i < 14, 'paint q range');
      const w = C.regionsOf(p.i), sel = {}; ['a', 'ab', 'b', 'o'].forEach(r => { if (w[r]) sel[r] = true; });
      const c0 = C.checkRegions(p.i, sel); ok(!c0.miss.length && !c0.extra.length, 'paint: exact selection accepted');
      ok(sameSet(C.result(p.S, p.i), sub(p.S, F[p.i])), 'paint result vs independent');
      const sel2 = Object.assign({}, sel); const r0 = ['a', 'ab', 'b', 'o'][k % 4]; sel2[r0] = !sel2[r0];
      const c1 = C.checkRegions(p.i, sel2); ok(c1.miss.length + c1.extra.length === 1, 'paint: one flipped region is detected');
      const b = C.newBuilderQ(); if (b.i === 1 && !b.S.A.some(x => b.S.B.includes(x))) { ok(b.S.A.length === 3 && b.S.B.length === 3, 'builder: disjoint case sizes'); } else { goodSets(b.S); } ok(b.S.U.length === 9 && b.i >= 0 && b.i < 6, 'builder q range');
      ok(sameSet(b.res, sub(b.S, F[b.i])), 'builder res vs independent');
      const cs = {}; b.res.forEach(x => cs[x] = true); const cb = C.checkBuilder(b.S, b.res, cs); ok(!cb.miss.length && !cb.extra.length, 'builder: exact accepted');
      const x = b.S.U[k % 9], cs2 = Object.assign({}, cs); cs2[x] = !cs2[x]; const cb2 = C.checkBuilder(b.S, b.res, cs2); ok(cb2.miss.length + cb2.extra.length === 1, 'builder: one flip detected');
      ok(['a', 'ab', 'b', 'o'].includes(C.zoneOf(b.S, x)), 'zoneOf');
      [[[0], false], [[1], false], [[2, 3], false], [[4, 5], true], [[6, 7, 8, 9, 10, 11, 12, 13], true]].forEach(a => {
        const q = C.makeFinalQ(a[0], a[1]);
        ok(q.S.U.length === (a[1] ? 9 : 8), 'final universe size');
        ok(a[0].includes(q.i), 'final idx in group');
        ok(q.options.length === 4, 'final: 4 options (' + q.options.length + ')');
        ok(q.options.filter(o => o.ok).length === 1 && q.options[0].ok, 'final: exactly one correct, first');
        ok(eq(q.options[0].set, sub(q.S, F[q.i])), 'final: correct set vs independent');
        const keys = q.options.map(o => o.set.join(',')); ok(new Set(keys).size === keys.length, 'final: options unique ' + keys.join('|'));
        q.options.slice(1).forEach(o => { ok(eq(o.set, sub(q.S, F[o.from])) && o.from !== q.i, 'final: distractor matches its source expr'); });
      });
    }
  }
};

const sub = (a, b) => a.every(x => b.includes(x)), same = (a, b) => sub(a, b) && sub(b, a);
TESTS.S01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newRound(), C.newFastSet(), C.nextGuest([1, 2, 3], 2), C.genPair(), C.newPairs()); C.KINDS.forEach(x => r.push(C.finalQ(x))); } return JSON.stringify(r); },
  check(C) {
    const BIG = C.BIG, POOL = C.POOL, tf = (x, A) => A.includes(x);
    for (let k = 0; k < N; k++) {
      const r = C.newRound(); ok(r.A.length >= 5 && r.A.length <= 6 && r.A.every(x => BIG.includes(x)) && eq(r.A, r.A.slice().sort((a, b) => a - b)), 'gate: A');
      ok(r.q.length === 8 && new Set(r.q).size === 8 && r.q.every(x => BIG.includes(x)), 'gate: 8 distinct guests');
      ok(r.q.filter(x => r.A.includes(x)).length === 4, 'gate: exactly 4 members');
      const fs = C.newFastSet(); ok(fs.length >= 5 && fs.length <= 6, 'fast set');
      const prev = fs[k % fs.length], g = C.nextGuest(fs, prev); ok(g.g !== prev && fs.includes(g.g) === g.isMem && BIG.includes(g.g), 'nextGuest');
      ok(C.judge(true, true) && C.judge(false, false) && !C.judge(true, false) && !C.judge(false, true), 'judge');
      ok(C.fastScore(5, 2) === 3 && eq(C.uniqueMistakes([{ g: 1 }, { g: 2 }, { g: 1 }]).map(m => m.g), [1, 2]), 'score/unique');
      const p = C.genPair(); ok(p.A.length && p.B.length && p.A.concat(p.B).every(x => POOL.includes(x)) && new Set(p.A).size === p.A.length && new Set(p.B).size === p.B.length, 'pair sets');
      const rel = sub(p.A, p.B) && !same(p.A, p.B) ? 'sub' : sub(p.B, p.A) && !same(p.A, p.B) ? 'sup' : 'none'; ok(C.relOf(p.A, p.B) === rel, 'relOf independent');
      const oi = C.onlyIn(p); ok(oi.ab.every(x => p.A.includes(x) && !p.B.includes(x)) && oi.ba.every(x => p.B.includes(x) && !p.A.includes(x)), 'onlyIn');
      const cards = C.newPairs(); ok(cards.length === 8, 'pairs: 8 cards');
      for (let id = 0; id < 4; id++) ok(cards.filter(c => c.id === id).length === 2, 'pairs: two per id');
      cards.forEach(c => { ok(same(c.a, c.set) && c.a.length >= c.set.length, 'pairs: card shows its set'); });
      cards.forEach(c1 => cards.forEach(c2 => { if (c1 !== c2) { const pc = C.pairCheck(c1, c2); ok(pc.same === (c1.id === c2.id), 'pairCheck same'); if (!pc.same) { const inFirst = c1.set.includes(pc.x), inSecond = c2.set.includes(pc.x); ok(pc.first ? inFirst && !inSecond : inSecond && !inFirst, 'pairCheck witness'); } ok(c1.id === c2.id || !same(c1.set, c2.set), 'pairs: different ids differ'); } }));
      C.KINDS.forEach(kind => {
        const q = C.finalQ(kind), ops = q.options;
        ok(ops.length === 4, kind + ': 4 options'); ok(ops.filter(o => o.ok).length === 1, kind + ': exactly one correct'); ok(!C.hasDup(ops), kind + ': options unique');
        const A = q.A;
        if (kind === 'member' || kind === 'symbol') {
          ops.forEach(o => {
            let m, truth;
            if ((m = /^(\d+)\\(not)?in A$/.exec(o.tex))) truth = tf(+m[1], A) !== !!m[2];
            else if ((m = /^\\\{(\d+)\\\}\\subseteq A$/.exec(o.tex))) truth = tf(+m[1], A);
            else if ((m = /^\\\{(\d+)\\\}\\not\\subseteq A$/.exec(o.tex))) truth = !tf(+m[1], A);
            else truth = false;                                              /* {x}∈A و x⊆A بی‌معنی/نادرستند */
            ok(truth === o.ok, kind + ': truth of ' + o.tex + ' in ' + JSON.stringify(A));
          });
        } else if (kind === 'subset') {
          ops.forEach(o => ok(sub(o.set, A) === o.ok && (o.ok || !o.set.every(x => A.includes(x))) && (o.ok || !A.includes(o.why[1])), 'subset truth'));
        } else if (kind === 'equal') {
          ops.forEach(o => ok(same(o.set, A) === o.ok, 'equal truth'));
        } else {
          const rel2 = sub(q.A, q.B) && !same(q.A, q.B) ? 'sub' : sub(q.B, q.A) && !same(q.A, q.B) ? 'sup' : 'none';
          ok(q.rel === rel2 && ops.every(o => o.ok === (o.key === rel2)), 'venn truth');
        }
      });
    }
  }
};


TESTS.S03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.genSeq(), C.newTrain(), C.newTile(), C.tileOptions(3, 2)); const s = C.genSeq(); r.push(C.machineOptions(s)); C.KINDS.forEach(x => r.push(C.finalQ(x))); } return JSON.stringify(r); },
  check(C) {
    const val = r => r.n / r.d, ev = (d, c, n) => val(d) * n + val(c), near = (x, y) => Math.abs(x - y) < 1e-9, norm = r => r.d > 0 && Math.abs(r.n) % 1 === 0 && gcd(Math.abs(r.n), r.d) === 1;
    const gcd = (a, b) => b ? gcd(b, a % b) : a; let minMach = 9;
    for (let k = 0; k < N; k++) {
      const s = C.genSeq(); ok(val(s.d) !== 0 && norm(s.d) && norm(s.a1) && norm(s.c), 'seq: normalized, d ≠ 0');
      ok(near(val(C.term(s, 1)), val(s.a1)), 'term 1 = a1');
      for (let n = 1; n <= 10; n++) { ok(near(val(C.term(s, n)), ev(s.d, s.c, n)), 'term n = d·n + c'); }
      const tr = C.newTrain(); ok(tr.blanks.length === 3 && new Set(tr.blanks).size === 3 && tr.blanks.every(x => x >= 3 && x <= 7) && (tr.blanks.includes(7) || tr.blanks.some(x => x >= 6)), 'train blanks');
      const right = tr.blanks.map(i => C.term(tr.s, i)), c1 = C.checkTrain(tr.s, tr.blanks, right, tr.s.d); ok(c1.all && c1.marks.every(Boolean) && c1.ratio && c1.hint === '', 'train: correct accepted');
      const c2 = C.checkTrain(tr.s, tr.blanks, [null, right[1], right[2]], tr.s.d); ok(!c2.all && !c2.marks[0] && c2.marks[1], 'train: one blank missing');
      const c3 = C.checkTrain(tr.s, tr.blanks, right, C.rneg(tr.s.d)); ok(!c3.all && c3.hint === 'sign', 'train: sign hint');
      const c4 = C.checkTrain(tr.s, tr.blanks, right, C.radd(tr.s.d, C.Z(7))); ok(!c4.all && c4.hint === 'sub', 'train: subtract hint');
      const t = C.newTile(); ok(t.a >= 2 && t.a <= 4 && t.b >= 1 && t.b <= 3 && t.nT >= 6 && t.nT <= 10, 'tile ranges');
      const to = C.tileOptions(t.a, t.b), tk = to.map(o => o[0] + ',' + o[1]); ok(to.length === 4 && new Set(tk).size === 4 && to.filter(o => o[2]).length === 1 && to.every(o => o[2] === (o[0] === t.a && o[1] === t.b)), 'tile options');
      ok(C.tileCount(t.a, t.b, 1) === t.a + t.b && C.tileCount(t.a, t.b, t.nT) === t.a * t.nT + t.b, 'tileCount');
      ok(C.checkTileCount(t.a, t.b, t.nT, { n: t.a * t.nT + t.b, d: 1 }) === 'ok' && C.checkTileCount(t.a, t.b, t.nT, { n: t.a * t.nT, d: 1 }) === 'forgotRed' && C.checkTileCount(t.a, t.b, t.nT, null) === 'wrong', 'checkTileCount');
      to.filter(o => !o[2]).forEach(o => { const f = C.tileFeedback(t.a, t.b, o); ok(f.got === o[0] + o[1] && f.want === t.a + t.b && f.ambiguous === (f.got === f.want), 'tileFeedback'); });
      const mo = C.machineOptions(s); minMach = Math.min(minMach, mo.length);
      ok(mo.length >= 2 && mo.length <= 4 && mo.filter(o => o.ok).length === 1 && new Set(mo.map(o => C.fm(o.d, o.c))).size === mo.length && mo.every(o => val(o.d) !== 0), 'machine options');
      mo.forEach(o => { const m = C.firstMismatch(s, o, [1, 2, 3, 4, 5, 6]); if (o.ok) ok(m === null && near(ev(o.d, o.c, 3), val(C.term(s, 3))), 'machine: right option never mismatches'); else { ok(m !== null && !near(ev(o.d, o.c, m.n), val(C.term(s, m.n))) && near(val(m.got), ev(o.d, o.c, m.n)), 'machine: wrong option mismatch is genuine'); } });
      C.KINDS.forEach(kind => {
        const q = C.finalQ(kind), ops = q.options, S = q.s;
        ok(ops.length === 4 && ops.filter(o => o.ok).length === 1 && ops[0].ok, kind + ': 4 options, one correct (first)');
        if (kind === 'next') { ok(near(val(q.t5), ev(S.d, S.c, 5)) && near(val(q.next), val(q.t5)) && near(val(q.diff), val(S.d)), 'next value'); }
        if (kind === 'tenth') { ok(near(val(q.t10), ev(S.d, S.c, 10)), 'tenth value'); }
        if (kind === 'missing') { ok(q.k >= 2 && q.k <= 4 && near(val(q.t), ev(S.d, S.c, q.k)) && q.seq.includes('\\square'), 'missing value'); }
        if (kind === 'next' || kind === 'tenth' || kind === 'missing') {
          const want = kind === 'next' ? q.t5 : kind === 'tenth' ? q.t10 : q.t;
          ok(ops.every(o => o.ok === near(val(o.val), val(want))) && new Set(ops.map(o => o.val.n + '/' + o.val.d)).size === 4, kind + ': only the right value is ok; values unique');
        } else if (kind === 'formula') {
          ops.forEach(o => { const all4 = [1, 2, 3, 4].every(n => near(ev(o.d, o.c, n), val(C.term(S, n)))); ok(all4 === o.ok, 'formula option truth ' + o.tex); if (!o.ok && o.why) ok(!near(ev(o.d, o.c, o.why.n), val(o.why.want)) && near(val(o.why.got), ev(o.d, o.c, o.why.n)), 'formula why genuine'); });
          ok(new Set(ops.map(o => o.tex)).size === 4 && ops.every(o => val(o.d) !== 0), 'formula unique, d ≠ 0');
        } else {
          ok(new Set(ops.map(o => o.tex)).size === 4, 'which: unique sequences');
          ops.forEach(o => { const a1 = ev(o.d, o.c, 1); ok((near(a1, val(C.term(S, 1))) && near(ev(o.d, o.c, 2), val(C.term(S, 2)))) === o.ok, 'which truth'); if (!o.ok) ok(near(val(o.why.got), a1) && near(val(o.why.want), val(C.term(S, 1))), 'which why genuine'); });
        }
      });
    }
    if (minMach < 4) console.log('  (ماشین: کمترین تعداد گزینه ' + minMach + ' — رفتار نسخهٔ قبلی)');
  }
};


TESTS.C01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.nameItems(), C.signItems(), C.qSign(), C.qRegion(), C.qFigure(), C.qSwap(), C.qName(), C.qAxis(), C.qPick()); } return JSON.stringify(r); },
  check(C) {
    const quad = (x, y) => x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0, S = C.SIGN;
    for (let k = 1; k <= 4; k++) ok(quad(S[k][0], S[k][1]) === k, 'SIGN table of region ' + k);
    for (let k = 0; k < N; k++) {
      const ni = C.nameItems(); ok(ni.length === 7 && eq(ni.map(e => e.t).sort(), ['o', 'q1', 'q2', 'q3', 'q4', 'x', 'y']) && ni.every(e => e.t !== 'x' && e.t !== 'y' || e.alt === 0 || e.alt === 1), 'nameItems: 7 distinct targets');
      const si = C.signItems(); ok(si.length === 6 && si.filter(e => e.m === 'A').length === 3 && si.filter(e => e.m === 'B').length === 3, 'signItems: 3 A + 3 B');
      ok([1, 2, 3, 4].every(q => si.some(e => e.q === q)), 'signItems: every region appears');
      si.forEach(e => { if (e.m === 'B') { ok(e.pt && e.pt.every(v => v !== 0 && Math.abs(v) <= 4) && quad(e.pt[0], e.pt[1]) === e.q, 'signItems: pt in its region'); const s = C.signsOf(e.pt); ok(S[e.q][0] === s.x && S[e.q][1] === s.y, 'signsOf = region signs'); ok(C.checkSigns(e.pt, s).ok && !C.checkSigns(e.pt, { x: -s.x, y: s.y }).ok && C.checkSigns(e.pt, { x: -s.x, y: s.y }).xBad && !C.checkSigns(e.pt, { x: -s.x, y: s.y }).yBad, 'checkSigns'); } else ok(e.pt === null, 'A has no pt'); });
      for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const c = C.classify(x, y); ok(c === (x === 0 && y === 0 ? 'o' : y === 0 ? 'x' : x === 0 ? 'y' : 'q' + quad(x, y)), 'classify'); }
      [C.qSign().k, C.qRegion().k, C.qPick().k].forEach(q => ok([1, 2, 3, 4].includes(q), 'k in 1..4'));
      const f = C.qFigure(); ok(f.pts.length === 4 && eq(f.pts.map(p => p.q).sort(), [1, 2, 3, 4]) && f.pts.every(p => quad(p.x, p.y) === p.q) && [1, 2, 3, 4].includes(f.k), 'qFigure: one point per region');
      const w = C.qSwap(); ok(quad(w.a, w.b) === w.k && quad(w.b, w.a) === w.t && Math.abs(w.a) <= 5 && Math.abs(w.b) <= 5, 'qSwap: swapped point region (independent)');
      ok([0, 1, 2].includes(C.qName().v), 'qName v');
      const a = C.qAxis(); ok((a.p[0] === 0) !== (a.p[1] === 0) && a.onX === (a.p[1] === 0) && quad(a.p[0], a.p[1]) === 0 && Math.abs(a.p[0]) <= 5 && Math.abs(a.p[1]) <= 5, 'qAxis: on exactly one axis');
    }
  }
};

let any = false;
for (const ch of fs.readdirSync(path.join(ROOT, 'courses/lessons'))) {
  const dir = path.join(ROOT, 'courses/lessons', ch);
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.calc.js'))) {
    const id = f.replace('.calc.js', ''); if (ONLY && ONLY.split(',').indexOf(id) < 0) continue;
    if (!TESTS[id]) { console.log('⚠ برای ' + id + ' هنوز تست نوشته نشده'); continue; }
    any = true; const before = fails.length, c0 = checks;
    const get = seed => { const r = rng(seed), L = loadCalc(path.join(dir, f), () => r()); return L.ctx.window.CALC[id](L.u); };
    TESTS[id].check(get(12345));
    const detOf = () => TESTS[id].det(get(42));
    const detA = detOf(), detB = detOf();
    ok(detA === detB, 'determinism with fixed seed');
    ok(!/function/.test(detA), 'outputs are plain data');
    console.log((fails.length === before ? '✓ ' : '✗ ') + id + '  (' + (checks - c0) + ' بررسی)');
  }
}
if (!any) { console.log('هیچ .calc.js برای تست پیدا نشد'); process.exit(1); }
if (fails.length) { console.log('خطاها:\n - ' + fails.join('\n - ')); process.exit(1); }
console.log('همه سبز (' + checks + ' بررسی)');
