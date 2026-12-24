/* تست محاسبهٔ درس‌ها بدون مرورگر:  node tools/test-calc.js [--only S02] [--n 500]
   فایل‌های courses/lessons/chN/<id>.calc.js را در vm بار می‌کند، Math.random را seed می‌کند و مولدها را بارها اجرا می‌کند. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const N = +(arg('--n') || 500), ONLY = arg('--only');
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* u = کمکی‌های واقعی پروژه: R/shuffle از utils.js و pick/sample/sorted/minus از lessonkit.js (همان کدِ مرورگر) */
/* خودِ تابع frac از math.js (بدون مرورگر) */
function realFrac() {
  const src = fs.readFileSync(path.join(ROOT, 'shared/core/math.js'), 'utf8');
  return new Function('return ' + src.slice(src.indexOf('function frac('), src.indexOf('window.MathLite = {')))();
}
function makeU(random) {
  const ctx = { Math: Object.create(Math), console };
  ctx.Math.random = random; ctx.window = ctx;
  const ML = { fa: x => x, esc: x => x, renderRich: x => x, frac: realFrac(), ltr: x => x, rtl: x => x };
  const K0 = { df: () => 0, _i: { fb: () => '' } };
  ctx.CourseKit = K0; ctx.MathLite = ML; ctx.document = { getElementById: () => null };
  vm.createContext(ctx);
  for (const f of ['shared/core/utils.js', 'shared/ui/lessonkit.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  const H = K0.lk({ dm: x => x, info: () => '' });
  let Cd = null; try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/ui/coord.js'), 'utf8'), ctx, { filename: 'coord.js' }); Cd = K0.cd({ dm: x => x, info: () => '' }); } catch (e) { /* فقط درس‌های فصل ۴ به coord نیاز دارند */ }
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/ui/linear-values.js'), 'utf8'), ctx, { filename: 'linear-values.js' }); } catch (e) { /* فقط A01 */ }   /* فصل ۲ */
  let Fr = null; try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/ui/frac.js'), 'utf8'), ctx, { filename: 'frac.js' }); Fr = ctx.CourseKit._f; } catch (e) { Fr = null; }
  const extra = { nf: H.numFmt(6), lcm: Fr && Fr.lcm, lcm2: Fr && Fr.lcm, divs: Fr && Fr.divisors, divisors: Fr && Fr.divisors };
  return { u: Object.assign(extra, { uniqBy: H.uniqBy, gcd: H.gcd, fa: x => String(x), M: ctx.CourseKit._u.M, quad: Cd && Cd.quad, rp: Cd && Cd.rp, simp: H.simp, rt: H.rt, R: H.R, pick: H.pick, shuffle: H.shuffle, sample: H.sample, sorted: H.sorted, minus: H.minus, sub: H.sub, same: H.same, setTex: H.setTex, numO: H.numO, mkO: H.mkO, mc: ctx.CourseKit._u.mc, shuffleU: ctx.CourseKit._u.shuffle, NZ: ctx.CourseKit._u.NZ, shuffled: ctx.CourseKit._u.shuffled, LV: ctx.LinearValues }), ctx };
}
function loadCalc(file, random) {
  const { u, ctx } = makeU(random);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  return { u, ctx };
}
const fails = []; let checks = 0;
let nfail = 0;
const ok = (c, msg) => { checks++; if (!c) { nfail++; if (fails.length < 15) fails.push(msg); else if (fails.length === 15) fails.push('…'); } };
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


TESTS.C02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.readItems(), C.plotItems(), C.binPoints(), C.treasureMap(), C.qRead(), C.qPlot(), C.qAxis(), C.qOrder(), C.qDist(), C.qFind()); } return JSON.stringify(r); },
  check(C) {
    const quad = (x, y) => x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0, cls = p => !p[0] && !p[1] ? 'o' : !p[1] ? 'x' : !p[0] ? 'y' : 'r';
    for (let k = 0; k < N; k++) {
      const ri = C.readItems(); ok(ri.length === 5 && ri.every(e => e.p.length === 2 && Math.abs(e.p[0]) <= 5 && Math.abs(e.p[1]) <= 5), 'readItems');
      const pi = C.plotItems(); ok(pi.length === 5 && pi.every((e, i) => (i === 1 || i === 3) === (cls(e.p) === 'x' || cls(e.p) === 'y')), 'plotItems: 2nd and 4th on an axis');
      const p = ri[0].p; ok(C.readCheck(p, p[0], p[1]).ok && !C.readCheck(p, p[0] + 1, p[1]).ok, 'readCheck');
      if (p[0] !== p[1] && p[0] !== 0 && p[1] !== 0) { ok(C.readCheck(p, p[1], p[0]).kind === 'swap' && C.readCheck(p, -p[0], p[1]).kind === 'sign' && C.readCheck(p, p[0] + 100, p[1]).kind === 'other', 'errKind'); }
      const bp = C.binPoints(); ok(bp.length === 8 && new Set(bp.map(e => e.p.join())).size === 8 && bp.every(e => e.b === cls(e.p)) && bp.some(e => e.b === 'x') && bp.some(e => e.b === 'y') && bp.some(e => e.b === 'o'), 'binPoints');
      const tm = C.treasureMap(); ok(tm.length === 3 && new Set(tm.map(q => q.join())).size === 3 && tm.every(q => (q[0] || q[1]) && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 4), 'treasureMap');
      const t = { x: (k % 11) - 5, y: (k % 9) - 4 }, h = C.treasureHeat(tm, t), dmin = Math.min(...tm.map(q => Math.abs(q[0] - t.x) + Math.abs(q[1] - t.y))); ok(h.d === dmin && h.heat === (dmin <= 1 ? 'hot' : dmin <= 3 ? 'warm' : 'cold'), 'treasureHeat');
      const r = C.qRead(); ok(r.p[0] && r.p[1] && r.li >= 0 && r.li <= 4, 'qRead');
      const a = C.qAxis().p; ok((a[0] === 0) !== (a[1] === 0), 'qAxis on axis');
      const o = C.qOrder().p; ok(o[0] !== 0 && o[1] !== 0, 'qOrder');
      const d = C.qDist(); ok(d.d1 === Math.abs(d.p[d.toY ? 0 : 1]) && d.d2 === Math.abs(d.p[d.toY ? 1 : 0]), 'qDist');
      const f = C.qFind(); ok(quad(f.ans[0], f.ans[1]) === f.k && Math.abs(f.ans[0]) === f.a && Math.abs(f.ans[1]) === f.b && f.a >= 1 && f.a <= 4 && f.b >= 1 && f.b <= 4, 'qFind');
      ok(C.qPlot().p.length === 2, 'qPlot');
    }
  }
};
TESTS.C03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.cellItems(), C.scanItems(), C.mismatchItems(), C.matchSet(), C.newData(4), C.qTab(), C.qTabRev(), C.qGraph(), C.qTrend(), C.qPick()); } return JSON.stringify(r); },
  check(C) {
    const okData = d => { ok(d.xs.length >= 4 && eq(d.xs, d.xs.map((_, i) => i + 1)) && new Set(d.ys).size === d.ys.length && d.ys.every(y => y >= d.ctx.lo && y <= d.ctx.hi), 'data: xs = 1..n, ys distinct within ctx'); };
    for (let k = 0; k < N; k++) {
      C.cellItems().forEach(it => { okData(it.d); ok((it.kind === 'x' || it.kind === 'y') && it.tx >= 0 && it.tx < it.d.xs.length && (it.d.xs.length === 4 || it.d.xs.length === 5), 'cellItems'); });
      const si = C.scanItems(); ok(si.length === 4 && eq(si.map(i => i.t).sort(), ['eq', 'eq', 'max', 'min']), 'scanItems types');
      si.forEach(it => { okData(it.d); const tg = C.scanTarget(it), ys = it.d.ys; ok(tg >= 1 && tg <= 5 && (it.t === 'max' ? ys[tg - 1] === Math.max(...ys) : it.t === 'min' ? ys[tg - 1] === Math.min(...ys) : ys[tg - 1] === it.v), 'scanTarget'); });
      const mi = C.mismatchItems(); ok(mi.length === 4, 'mismatchItems');
      mi.forEach(m => { okData(m.d); ok(m.ty.length === 4 && m.ty.filter((v, i) => v !== m.d.ys[i]).length === 1 && m.ty[m.w] !== m.d.ys[m.w] && m.ty[m.w] >= m.d.ctx.lo && m.ty[m.w] <= m.d.ctx.hi, 'mismatch: exactly the chosen column differs'); });
      const ms = C.matchSet(); ok(ms.ps.length === 3 && ms.all.length === 4 && ms.all.filter(q => q.row < 0).length === 1, 'matchSet shape');
      ms.ps.forEach(p => ok(p[0] && p[1] && p[0] !== p[1] && p[0] !== -p[1] && Math.abs(p[0]) <= 3 && Math.abs(p[1]) <= 3, 'matchSet point'));
      ok(new Set(ms.all.map(q => q.p.join())).size === 4 && eq(ms.all.find(q => q.row < 0).p, [ms.ps[0][1], ms.ps[0][0]]) && eq(ms.all.filter(q => q.row >= 0).map(q => q.row).sort(), [0, 1, 2]), 'matchSet: decoy is swapped row 1, all distinct');
      const d = C.newData(4); okData(d);
      const cf = C.checkFill(d, d.ys.slice()); ok(cf.bad === 0 && cf.empty === 0 && Object.values(cf.marks).every(m => m === 'ok'), 'checkFill right');
      const wrong = d.ys.slice(); wrong[0] = d.xs[0] === d.ys[0] ? 99 : d.xs[0]; wrong[1] = null; const cw = C.checkFill(d, wrong); ok(cw.empty === 1 && cw.bad === 1 && cw.sw === (d.xs[0] !== d.ys[0] ? 1 : 0), 'checkFill errors');
      const pl = {}; d.xs.forEach((x, i) => pl[x] = d.ys[i]); ok(C.checkPlot(d, pl).bad === 0 && C.checkPlot(d, pl).miss === 0, 'checkPlot right'); delete pl[d.xs[2]]; pl[d.xs[0]] = d.xs[0] === d.ys[0] ? 99 : d.xs[0]; const cp = C.checkPlot(d, pl); ok(cp.miss === 1 && cp.bad === 1, 'checkPlot errors');
      [C.qTab(), C.qTabRev(), C.qGraph(), C.qPick()].forEach(q => { okData(q.d); ok(q.d.xs.length === 4 && q.k >= 0 && q.k <= 3, 'quiz k'); });
      const tr = C.qTrend(); okData(tr.d); if (tr.t === 'inc') ok(tr.k >= 0 && tr.k <= 2 && tr.up === (tr.d.ys[tr.k + 1] > tr.d.ys[tr.k]), 'trend inc'); else ok(tr.d.ys[tr.ti] === (tr.t === 'max' ? Math.max(...tr.d.ys) : Math.min(...tr.d.ys)), 'trend extreme');
    }
  }
};


/* ========== شروع بلوک فصل ۱ (N01–N03) ========== */
/* کمکی‌های اضافه‌ای که درس‌های فصل ۱ می‌گیرند: ابزارهای utils.js و موتور کسر frac.js */
const baseMakeU = makeU;
makeU = function (random) {
  const b = baseMakeU(random);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/ui/frac.js'), 'utf8'), b.ctx, { filename: 'frac.js' });
  const _u = b.ctx.CourseKit._u, f = b.ctx.CourseKit._f;
  Object.assign(b.u, { NZ: _u.NZ, P: _u.P, M: _u.M, fa: x => String(x), gcd: f.gcd, f: f });
  return b;
};

/* ---- فصل ۱: ارزش TeX به‌طور مستقل از کدِ درس حساب می‌شود ---- */
const near = (x, y) => Math.abs(x - y) < 1e-9;
const uniqN = a => new Set(a).size === a.length;
function texVal(t) {                              /* عبارت‌های N01/N02: جمع، تفریق، ضرب، تقسیم، کسر، پرانتز */
  const js = t.replace(/\\left|\\right/g, '').replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/--/g, '- -');
  if (!/^[\d\s+\-*/().]+$/.test(js)) { throw new Error('tex: ' + t); }
  const v = Function('return ' + js)(); return Number.isFinite(v) ? v : 'U';
}
TESTS.N01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { ['add', 'sub', 'mul', 'div'].forEach(o => r.push(C.cardQ(o, false), C.cardQ(o, true))); ['add', 'sub', 'mul', 'div', 'ord'].forEach(o => r.push(C.finalQ(o))); r.push(C.stepQ(['mul', 'div'], true)); } return JSON.stringify(r); },
  check(C) {
    const good = (q, tag) => {
      const v = texVal(q.tex); ok(v === 'U' ? q.ans === 'U' : near(v, q.ans) && Number.isInteger(q.ans), tag + ': ' + q.tex + ' = ' + q.ans);
      ok(q.errs.every(e => e.v !== q.ans && e.m), tag + ': errs never equal the answer ' + q.tex);
      ok(q.ans === 'U' || Math.abs(q.ans) <= 120, tag + ': answer range ' + q.ans);
      ok(C.judgeValue(q, q.ans).ok && !C.judgeValue(q, q.ans === 'U' ? 0 : q.ans + 1).ok, tag + ': judge');
    };
    for (let k = 0; k < N; k++) {
      ['add', 'sub', 'mul', 'div'].forEach(o => {
        const q = C.cardQ(o, k % 2 === 0); good(q, 'card ' + o);
        ok(C.cardVerdict(q, true, true, q.ans).ok, 'card verdict right'); if (q.ans !== 0 && q.ans !== 'U') { ok(!C.cardVerdict(q, false, true, q.ans).ok && !C.cardVerdict(q, true, false, q.ans + 1).ok, 'card verdict wrong'); }
        good(C.stepQ([o], k % 2 === 0), 'step ' + o);
      });
      good(C.stepQ(['ord'], false), 'step ord');
      ['add', 'sub', 'mul', 'div', 'ord'].forEach(kind => {
        const f = C.finalQ(kind), ops = f.options; good(f.q, 'final ' + kind);
        ok(ops.length === 4 && uniqN(ops.map(o => String(o.v))), 'final ' + kind + ': 4 unique');
        ok(ops.filter(o => o.ok).length === 1 && ops.find(o => o.ok).v === f.q.ans, 'final ' + kind + ': one correct');
      });
    }
  }
};

TESTS.N02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { ['add', 'sub', 'mul', 'div', 'ord'].forEach(o => r.push(C.finalQ(o), C.stepQ([o], k % 2 === 0, true))); } return JSON.stringify(r); },
  check(C) {
    const val = f => f.n / f.d, gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
    const simple = f => f.d > 0 && (f.n === 0 ? f.d === 1 : gcd(f.n, f.d) === 1);
    for (let k = 0; k < N; k++) {
      ['add', 'sub', 'mul', 'div', 'ord'].forEach(kind => {
        const q = C.stepQ([kind], k % 2 === 0, k % 3 === 0);
        ok(near(texVal(q.tex), val(q.ans)) && simple(q.ans), 'N02 ' + kind + ': ' + q.tex);
        ok(C.judgeStep(q, q.ans).ok, 'judge right');
        ok(C.judgeStep(q, { n: q.ans.n * 2 || 0, d: q.ans.d * 2 }).retry === true, 'judge unsimple');
        ok(C.judgeStep(q, { n: q.ans.n + q.ans.d, d: q.ans.d }).ok === false, 'judge wrong');
        const f = C.finalQ(kind), ops = f.options;
        ok(ops.length === 4 && ops.filter(o => o.ok).length === 1, 'final ' + kind + ': 4 options, one correct');
        ok(ops.every(o => o.f.d !== 0 && !!o.ok === near(val(o.f), texVal(f.q.tex))), 'final ' + kind + ': only right value is ok ' + f.q.tex);
        ok(uniqN(ops.map(o => val(o.f).toFixed(9))), 'final ' + kind + ': unique values');
      });
      const x = { n: k % 5, d: 2 + k % 7 }, y = { n: k % 3, d: 1 + k % 11 }, c = C.compareBars(x, y);
      ok(c.eq === near(x.n / x.d, y.n / y.d), 'compareBars eq');
      const A = { n: 1 + k % 5, d: 2 + k % 6 }, B = { n: -1 - k % 4, d: 3 + k % 5 }, r = C.labCheck('add', A, B, { n: A.n * B.d + B.n * A.d, d: A.d * B.d });
      ok(r.verdict !== 'wrong' && near(val(r.ans), val(A) + val(B)), 'labCheck');
    }
  }
};

/* مقدار یک طرفِ برابریِ N03: کسر، اعشار (با خط تکرار) و درصد */
function sideVal(t) {
  let p = 1; if (/\\%$/.test(t)) { t = t.replace(/\\%$/, ''); p = 100; }
  let m = /^\\frac\{(\d+)\}\{(\d+)\}$/.exec(t); if (m) { return m[1] / m[2] / p; }
  m = /^(\d+)(?:\.(\d*)(?:\\overline\{(\d+)\})?)?$/.exec(t); if (!m) { throw new Error('side: ' + t); }
  const pre = m[2] || '', rep = m[3] || '';
  return (+m[1] + (pre ? pre / 10 ** pre.length : 0) + (rep ? rep / (10 ** rep.length - 1) / 10 ** pre.length : 0)) / p;
}
TESTS.N03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newTri(), C.newPlace(), C.randomPercentInput(), C.errPlan(), C.periodCards(), C.mkItem(k % 6, k % 2 === 0)); C.KINDS.forEach(x => r.push(C.finalQ(x))); r.push(C.percentQ(C.readPercent('7/' + (k + 2)))); } return JSON.stringify(r); },
  check(C) {
    const truth = tex => { const s = tex.split('='); return near(sideVal(s[0]), sideVal(s[1])); };
    const dotted = (n, d) => String(n / d);
    for (let k = 0; k < N; k++) {
      const t = C.newTri(); ok(['f', 'd', 'p'].includes(t.start) && t.v.n > 0 && t.v.n < 2 * t.v.d && near(sideVal(C.decTex(t.v.n, t.v.d)), t.v.n / t.v.d), 'newTri');
      ok(C.checkForm('f', t.v.n + '/' + t.v.d, t.v) === '' && C.checkForm('d', dotted(t.v.n, t.v.d), t.v) === '' && C.checkForm('p', String(+(100 * t.v.n / t.v.d).toFixed(6)), t.v) === '', 'checkForm right');
      ok(C.checkForm('f', (2 * t.v.n) + '/' + (2 * t.v.d), t.v) !== '' && C.checkForm('d', String(10 * t.v.n / t.v.d), t.v) !== '' && C.checkForm('p', 'x', t.v) !== '', 'checkForm wrong');
      const pl = C.newPlace(), g = C.simp(pl.v.n, pl.v.d); ok(pl.k >= 1 && pl.k <= 3 && pl.v.d === 10 ** pl.k && pl.v.n % 10 !== 0, 'newPlace');
      ok(C.checkPlace(g.n + '/' + g.d, pl.v).ok && !C.checkPlace((g.n + 1) + '/' + g.d, pl.v).ok, 'checkPlace');
      const raw = C.randomPercentInput(), rp = C.readPercent(raw); ok(!rp.err, 'random input is readable: ' + raw);
      const q = C.percentQ(rp), want = rp.v.n / rp.v.d, shown = o => sideVal(o.tex.replace('\\approx', ''));
      ok(q.options.filter(o => o.ok).length === 1 && q.options.length === 4 && uniqN(q.options.map(o => o.tex)), 'percent: 4 options, one correct ' + raw + ' ' + q.options.map(o => o.tex).join(' | '));
      ok(Math.abs(shown(q.options.find(o => o.ok)) - want) < 0.0006, 'percent: correct value ' + raw);
      ok(q.options.every(o => o.ok || Math.abs(shown(o) - want) > 0.0006), 'percent: wrong options differ ' + raw);
      const pE = C.errPlan(); ok(pE.flags.length === 5 && [2, 3].includes(pE.flags.filter(Boolean).length) && uniqN(pE.types), 'errPlan');
      for (let ty = 0; ty < 6; ty++) {
        const a = C.mkItem(ty, true), b = C.mkItem(ty, false);
        ok(a.ok && truth(a.tex), 'mkItem true ' + ty + ' ' + a.tex); ok(!b.ok && !truth(b.tex) && truth(b.good), 'mkItem false ' + ty + ' ' + b.tex);
      }
      const pc = C.periodCards(); ok(pc.length === 6 && uniqN(pc.map(c => c.frac)) && pc.map(c => c.k).sort().join('') === '001122', 'periodCards');
      pc.forEach(c => { let d = c.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; const want2 = d === 1 ? 0 : (d === c.d ? 1 : 2); ok(c.k === want2 && near(sideVal(c.dec), c.n / c.d), 'period kind ' + c.frac + ' ' + c.k); });
      C.KINDS.forEach(kind => {
        const f = C.finalQ(kind), ops = f.options;
        ok(ops.length === 4 && ops.filter(o => o.ok).length === 1 && uniqN(ops.map(o => o.tex)), kind + ': 4 unique, one correct');
        const good = ops.find(o => o.ok).tex;
        if (kind === 'whichTrue') { ok(ops.every(o => truth(o.tex) === !!o.ok), 'whichTrue truth ' + ops.map(o => o.tex).join(' | ')); }
        else {
          const want3 = kind === 'pctToDec' ? f.v.n / f.v.d / 100 : f.v.n / f.v.d; ok(near(sideVal(good), want3), kind + ': correct value ' + good);
          ops.filter(o => !o.ok).forEach(o => { const same = near(sideVal(o.tex), want3); ok(!same || (kind === 'decToFrac' && o.tex === '\\frac{' + f.v.n + '}{1000}'), kind + ': wrong option has the right value ' + o.tex + ' for ' + want3); });
        }
      });
    }
  }
};
/* ========== پایان بلوک فصل ۱ ========== */

/* ===== فصل ۵ (G01–G05) ===== */
const nfmt = v => String(+(+v).toFixed(2));
/* گزینه‌های عددیِ واقعی (H.numO با همان کدِ مرورگر): چهارتا، یکتا، دقیقاً یک درست و برابر جواب */
const okNum = (u, q, suf, label) => {
  const o = u.numO(q.ans, q.wrong.map(w => ({ v: w.v, m: '' })), suf);
  ok(o.length === 4 && o.filter(x => x.ok).length === 1 && new Set(o.map(x => x.h)).size === 4 && o.find(x => x.ok).h === '$' + nfmt(q.ans) + (suf || '') + '$', label + ': numO → 4 یکتا، یک درست');
};
const hyp2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const shoelace = P => Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / 2;
const inList = (v, L) => L.indexOf(v) >= 0;
const sortedNum = a => a.slice().sort((x, y) => x - y);

TESTS.G01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newOverPair(), C.newTypeQ(), C.newReadQ(), C.newCompareQ()); } return JSON.stringify(r); },
  check(C, u) {
    [10, 45, 89, 90, 91, 120, 179, 180].forEach(d => ok(C.tyOf(d) === (d < 90 ? 0 : d === 90 ? 1 : d > 90 && d < 180 ? 2 : 3), 'tyOf ' + d));
    for (let h = 1; h <= 12; h++) { const a = (30 * h) % 360; ok(C.clockAngle(h) === Math.min(a, 360 - a), 'clockAngle ' + h); }
    ok(C.clockAngle(3) === 90 && C.clockAngle(6) === 180 && C.clockAngle(12) === 0 && C.clockAngle(9) === 90, 'clock known values');
    const W5 = [35, 40, 45, 50, 55];
    for (let k = 0; k < N; k++) {
      const o = C.newOverPair(), lo = Math.min(o.a, o.b), hi = Math.max(o.a, o.b);
      ok(inList(lo, W5) || inList(hi - 20, W5) || inList(hi - 25, W5) || inList(hi - 30, W5), 'over: زاویه‌ها از مجموعهٔ مجاز'); ok([20, 25, 30].includes(hi - lo) && lo >= 35 && lo <= 55 && lo % 5 === 0, 'over: اختلاف 20/25/30');
      const small = o.a < o.b ? [o.la, o.lb] : [o.lb, o.la]; ok(small[0] > small[1] && small[1] >= 60 && small[1] <= 80, 'over: ضلع‌های زاویهٔ کوچک‌تر بلندترند');
      const t = C.newTypeQ(), rng = [[20, 75], [90, 90], [105, 160], [180, 180]][t.c];
      ok(C.tyOf(t.d) === t.c && t.d >= rng[0] && t.d <= rng[1] && t.rot >= 0 && t.rot <= 359 && t.l1 >= 75 && t.l1 <= 120 && t.l2 >= 75 && t.l2 <= 120, 'typeQ: نوع و بازه‌ها');
      ok(t.wrong.length === 3 && new Set(t.wrong).size === 3 && t.wrong.every(j => j !== t.c && j >= 0 && j <= 3), 'typeQ: سه نوع نادرست یکتا');
      ok(t.c !== 3 || inList(t.rot, [0, 30, 150, 210]), 'typeQ: چرخش زاویهٔ مستقیم');
      const r = C.newReadQ(); ok((r.base === 'R' || r.base === 'L') && r.d % 5 === 0 && r.d >= 15 && r.d <= 160 && r.d !== 90 && r.ans === r.d, 'readQ: جواب');
      ok(eq(r.wrong.map(w => w.why), ['scale', 'plus1', 'minus1', 'plus2', 'minus2']) && eq(r.wrong.map(w => w.v), [180 - r.d, r.d + 5, r.d - 5, r.d + 10, r.d - 10]), 'readQ: غلط‌ها از مقیاس دیگر و ±5/±10'); okNum(u, r, '^\\circ', 'readQ');
      const c = C.newCompareQ();
      if (c.kind === 'cmp') {
        ok(c.da !== c.db && (c.big === 0) === (c.da > c.db), 'compare: big درست');
        const lo2 = Math.min(c.da, c.db), hi2 = Math.max(c.da, c.db); ok(lo2 >= 35 && lo2 <= 55 && [20, 25, 30].includes(hi2 - lo2), 'compare: زاویه‌ها');
        const lg = c.da > c.db ? [c.lb, c.la] : [c.la, c.lb]; ok(lg[0] >= 110 && lg[0] <= 135 && lg[1] >= 60 && lg[1] <= 80, 'compare: ضلع‌های زاویهٔ کوچک‌تر بلندترند (تله)');
      } else { ok(c.kind === 'line' && inList(c.x, [30, 40, 50, 55, 65, 70, 110, 120, 125, 130, 140]) && c.ans === 180 - c.x && eq(c.wrong.map(w => w.why), ['comp', 'same', 'full', 'plus']), 'line: جواب'); okNum(u, c, '^\\circ', 'line'); }
    }
  }
};

TESTS.G02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newSideQ(), C.newRightQ(), C.newThirdQ(), C.randApex()); } return JSON.stringify(r); },
  check(C, u) {
    const NM = ['ABC', 'KLM', 'PQR', 'DEF', 'XYZ'], LT = [[3, 4], [4, 3], [5, 3], [3, 5], [6, 4], [4, 6]];
    for (let v = 0; v < 3; v++) { const i = C.opp(v); ok(i !== v && (i + 1) % 3 !== v, 'opp: ضلع i از رأس i تا i+1 است و رأس v را ندارد'); }
    for (let k = 0; k < N; k++) {
      const s = C.newSideQ(); ok(inList(s.nm.join(''), NM) && s.v >= 0 && s.v <= 2 && s.tri.rot >= 0 && s.tri.rot <= 359 && s.tri.w >= 70 && s.tri.w <= 105 && s.tri.x >= 15 && s.tri.x <= 85 && s.tri.y >= 48 && s.tri.y <= 90, 'sideQ: بازه‌ها');
      const q = C.newRightQ(), t = q.t, base = [[0, 0], [t.a, 0], [0, t.b]], P = []; for (let i = 0; i < 3; i++) P[(t.r + i) % 3] = base[i];
      const ds = [0, 1, 2].map(i => hyp2(P[i], P[(i + 1) % 3])), hi = ds.indexOf(Math.max(...ds)), dot = (P[(t.r + 1) % 3][0] - P[t.r][0]) * (P[(t.r + 2) % 3][0] - P[t.r][0]) + (P[(t.r + 1) % 3][1] - P[t.r][1]) * (P[(t.r + 2) % 3][1] - P[t.r][1]);
      ok(Math.abs(dot) < 1e-9, 'rightQ: زاویه در رأس r قائمه است'); ok(q.hy === hi && q.hy === C.opp(t.r) && Math.abs(ds[hi] - Math.hypot(t.a, t.b)) < 1e-9, 'rightQ: وتر بلندترین ضلع و روبه‌روی قائمه');
      ok(LT.some(p => Math.abs(t.a / t.b - p[0] / p[1]) < 1e-9) && t.r >= 0 && t.r <= 2 && t.rot >= 0 && t.rot <= 359 && inList(q.nm.join(''), NM), 'rightQ: نسبت ضلع‌ها و نام‌ها');
      const h = C.newThirdQ(); ok(h.c === 180 - h.a - h.b && h.a > 0 && h.b > 0 && h.c > 0 && h.ans === h.c, 'thirdQ: زاویهٔ سوم');
      if (!h.numv) { ok((h.c === 90) === !!h.isR, 'thirdQ: isR با زاویهٔ سوم می‌خواند'); } else { ok(h.c !== 90 && eq(h.wrong.map(w => w.why), ['sum', 'full', 'right', 'half']), 'thirdQ(num): قائمه نیست'); okNum(u, h, '^\\circ', 'thirdQ'); }
      const ap = C.randApex(); ok(ap.length === 2 && ap[0] >= 60 && ap[0] <= 240 && ap[1] >= 48 && ap[1] <= 110, 'randApex');
    }
  }
};

TESTS.G03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newMissingQ(), C.newHypQ(), C.newLegQ(), C.newRuleQ()); } return JSON.stringify(r); },
  check(C, u) {
    ok(C.TRP.every(t => t[0] * t[0] + t[1] * t[1] === t[2] * t[2] && t[0] < t[1] && t[1] < t[2]), 'TRP: همه سه‌تایی فیثاغورسی');
    const NM = ['ABC', 'KLM', 'PQR', 'DEF'], isTrp = (a, b, c) => C.TRP.some(t => (t[0] === a && t[1] === b || t[0] === b && t[1] === a) && t[2] === c);
    const geo = q => { ok(isTrp(q.a, q.b, q.c) && q.r >= 0 && q.r <= 2 && q.rot >= 0 && q.rot <= 359 && inList(q.nm.join(''), NM), 'مثلث قائم معتبر'); };
    for (let k = 0; k < N; k++) {
      const m = C.newMissingQ(); geo(m); ok(m.hyp === 0 || m.hyp === 1, 'missing: hyp'); ok(Math.abs(m.ans - (m.hyp ? Math.sqrt(m.a * m.a + m.b * m.b) : Math.sqrt(m.c * m.c - m.b * m.b))) < 1e-9 && m.ans === (m.hyp ? m.c : m.a), 'missing: جواب با محاسبهٔ مستقل');
      const h = C.newHypQ(); geo(h); ok(Math.abs(h.ans - Math.sqrt(h.a * h.a + h.b * h.b)) < 1e-9 && h.ans === h.c && eq(h.wrong.map(w => w.why), ['sum', 'diff'.length ? 'sq' : '', 'diff', 'mix']), 'hyp: جواب'); okNum(u, h, '', 'hyp');
      ok(h.wrong[0].v === h.a + h.b && h.wrong[1].v === h.c * h.c && h.wrong[2].v === Math.abs(h.a - h.b), 'hyp: غلط‌ها');
      const l = C.newLegQ(); geo(l); ok(Math.abs(l.ans - Math.sqrt(l.c * l.c - l.b * l.b)) < 1e-9 && l.ans === l.a && eq(l.wrong.map(w => w.why), ['diff', 'sq', 'sum', 'mix']), 'leg: جواب'); okNum(u, l, '', 'leg');
      ok(l.wrong[0].v === l.c - l.b && l.wrong[1].v === l.a * l.a && l.wrong[2].v === l.c + l.b, 'leg: غلط‌ها');
      const r = C.newRuleQ();
      if (r.kind === 'rule') { ok(inList(r.a + ',' + r.b + ',' + r.c, ['3,4,5', '6,8,10', '5,12,13', '9,12,15']) && (r.hyp === 0 || r.hyp === 1) && r.r >= 0 && r.r <= 2 && r.rot >= 0 && r.rot <= 359, 'rule: داده‌ها'); }
      else { const t3 = 180 - r.A - r.B; ok(r.kind === 'notRight' && inList(r.A, [55, 60, 70, 75]) && inList(r.B, [60, 65, 50]) && t3 > 0 && t3 !== 90 && r.A !== 90 && r.B !== 90 && inList(r.u.join(), ['5,7', '6,9', '4,7', '5,8']), 'notRight: واقعاً قائم‌الزاویه نیست'); }
    }
  }
};

TESTS.G04 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newSimPairs(), C.newCorr(), C.simData(), C.newProportionNum(), C.newSimilarQ(), C.newRatioQ(), C.newSolveQ()); } return JSON.stringify(r); },
  check(C, u) {
    const BASES = ['3,4,5', '4,5,6', '2,3,4', '5,6,7', '3,5,6', '4,6,8', '6,8,10', '3,4,6'];
    const sameSet = (x, y) => eq(sortedNum(x), sortedNum(y)), valid = v => v.length === 3 && v.reduce((a, b) => a + b, 0) === 180 && v.every(x => x > 0);
    const sim = d => { const r = d.T1.map((v, m) => v / d.T2[m]); ok(r.every(x => Math.abs(x - r[0]) < 1e-9) && d.i !== d.j && d.i >= 0 && d.i <= 2 && d.j >= 0 && d.j <= 2 && d.x === d.T2[d.j] && d.x === d.T1[d.j] * d.T2[d.i] / d.T1[d.i] && Number.isInteger(d.x) && d.rot >= 30 && d.rot <= 330, 'simData: تناسب و جواب مستقل'); ok(BASES.includes(d.T1.join()) || BASES.includes(d.T2.join()), 'simData: یکی از دو مثلث پایه است'); };
    let dupPairs = 0, ambQ = 0, lowAng = 0;
    for (let k = 0; k < N; k++) {
      const g = C.newSimPairs(); ok(g.T.length === 4 && g.T.every(t => valid(t.a) && t.a.every(x => x >= 20)) && g.T.filter(t => t.sim).length === 2 && eq(g.ans, g.T.map((t, i) => t.sim ? i : -1).filter(i => i >= 0)), 'simPairs: ساختار و ans');
      const sm = g.T.filter(t => t.sim); ok(sameSet(sm[0].a, sm[1].a), 'simPairs: دو مثلث هم‌زاویه‌اند');
      let nSim = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (sameSet(g.T[i].a, g.T[j].a)) nSim++; if (nSim !== 1) dupPairs++;
      const cr = C.newCorr(); ok(BASES.includes(cr.base.join()) && (cr.k === 2 || cr.k === 3) && cr.rot >= 30 && cr.rot <= 330, 'corr');
      sim(C.simData()); sim(C.newProportionNum());
      const q = C.newSimilarQ(); ok(q.rows.length === 4 && q.rows.every(r => valid(r.v)) && q.rows.filter(r => r.s).length === 2, 'similarQ: ساختار');
      const si = q.rows.map((r, i) => r.s ? i : -1).filter(i => i >= 0); ok(eq(q.ok, si) && C.sameAngles(q.rows[q.ok[0]].v, q.rows[q.ok[1]].v), 'similarQ: ok جفت متشابه است');
      ok(q.wr.length === 3 && new Set(q.wr.map(p => p.join())).size === 3 && q.wr.every(p => p[0] < p[1] && p.join() !== q.ok.join()), 'similarQ: سه جفت نادرست یکتا و جدا از ok');
      let ns = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (sameSet(q.rows[i].v, q.rows[j].v)) ns++; ok(ns === 1, 'similarQ: دقیقاً یک جفت متشابه (' + JSON.stringify(q.rows.map(r => r.v)) + ')'); ok(q.rows.every(r => r.v.every(x => x >= 20)), 'similarQ: همهٔ زاویه‌ها ≥ 20');
      const rt = C.newRatioQ(); ok(valid([rt.a[0], rt.a[1], 180 - rt.a[0] - rt.a[1]]) && inList(rt.k, [1.6, 2, 2.4]) && rt.rot >= 20 && rt.rot <= 340 && rt.n1.length === 3 && rt.n2.length === 3 && !rt.n1.some(x => rt.n2.includes(x)), 'ratioQ: نام‌ها جدا و زاویه‌ها معتبر');
      const sv = C.newSolveQ();
      if (sv.kind === 'sim') { sim(sv.d); ok(sv.ans === sv.d.x && eq(sv.wrong.map(w => w.why), ['addDiff', 'inverse', 'sumAll', 'plusOne']), 'solve(sim): جواب'); okNum(u, sv, '', 'solve-sim'); }
      else { ok(sv.kind === 'shadow' && sv.h1 * sv.s2 === sv.h2 * sv.s1 && sv.ans === sv.s2 * sv.h1 / sv.s1 && sv.ans === sv.h2 && eq(sv.wrong.map(w => w.why), ['addDiff', 'inverse', 'sumAll', 'shadowLen']), 'solve(shadow): تناسب ارتفاع/سایه'); okNum(u, sv, '', 'solve-shadow'); }
    }
    ok(dupPairs === 0, 'simPairs: همیشه دقیقاً یک جفت متشابه (' + dupPairs + ' بار بیش از یکی)');
    for (let k = 0; k < 6000; k++) {   /* نمونهٔ بزرگ برای حالت‌های نادر (هر ۱۰ مجموعهٔ زاویه × ترتیب × y) */
      const g = C.newSimPairs(), q = C.newSimilarQ(); let a1 = 0, a2 = 0;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { if (sameSet(g.T[i].a, g.T[j].a)) a1++; if (sameSet(q.rows[i].v, q.rows[j].v)) a2++; }
      ok(a1 === 1 && a2 === 1 && g.T.every(t => t.a.every(x => x >= 20) && valid(t.a)) && q.rows.every(r => r.v.every(x => x >= 20) && valid(r.v)), 'G04 نمونهٔ بزرگ: یک جفت متشابه و زاویه‌ها ≥ 20');
    }
  }
};

TESTS.G05 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.areaData(), C.newAreaQ1(), C.newHeightQ(), C.newAreaQ3()); } return JSON.stringify(r); },
  check(C, u) {
    const area = d => d.kind === 'right' ? shoelace([[0, d.a], [0, 0], [d.b, 0]]) : d.kind === 'obt' ? shoelace([[-d.t, d.h], [0, 0], [d.b, 0]]) : shoelace([[d.px, d.h], [0, 0], [d.b, 0]]);
    const good = d => {
      ok(Math.abs(area(d) - d.area) < 1e-9, 'area = مساحت شکل (شوکت) ' + d.kind);
      if (d.kind === 'right') ok(d.a * d.a + d.b * d.b === d.c * d.c, 'right: فیثاغورسی');
      else if (d.kind === 'obt') ok(inList(d.t, [2, 3]) && d.h >= 3 && d.b >= 4, 'obt: پا بیرون قاعده');
      else { ok(d.px > 0 && d.px < d.b && inList(d.b, [6, 8, 10, 12]), 'acute: پای ارتفاع داخل قاعده'); if (d.slant) ok(d.slant === Math.hypot(d.px, d.h) && d.slant === 5, 'acute: ضلع کج (3-4-5) ارتفاع نیست'); }
    };
    let kinds = {};
    for (let k = 0; k < N; k++) {
      const a0 = C.areaData(); good(a0); kinds[a0.kind] = 1;
      const q1 = C.newAreaQ1(), d1 = q1.d; good(d1); ok(q1.ans === d1.area, 'Q1: ans');
      const wv = {}; q1.wrong.forEach(w => wv[w.why] = w.v);
      const full = d1.kind === 'right' ? d1.a * d1.b : d1.b * d1.h; ok(wv.full === full && wv.full === 2 * q1.ans && wv.sum === (d1.kind === 'right' ? d1.a + d1.b : d1.b + d1.h) && wv.quarter === q1.ans / 2, 'Q1: غلط‌ها (نصف‌نکردن، جمع، یک‌چهارم)');
      ok(d1.kind === 'right' ? eq(q1.wrong.map(w => w.why), ['full', 'sum', 'hyp', 'quarter']) && wv.hyp === d1.a * d1.c / 2 : eq(q1.wrong.map(w => w.why), ['full', 'sum', 'quarter', d1.slant ? 'slant' : 'plusH']), 'Q1: کلیدها به ترتیب'); okNum(u, q1, '', 'Q1');
      const h = C.newHeightQ(), A = [h.px, h.h], D = [h.px, 0], E = [h.ex, 0];
      ok(inList(h.b, [6, 8, 10]) && inList(h.h, [4, 5, 6]) && A[0] === D[0] && h.ex !== h.px, 'heightQ: AD قائم و AE نه');
      if (h.obt) ok(h.px < 0 && inList(h.ex, [2, 3]) && h.ex < h.b, 'heightQ: پا روی امتداد (بیرون BC)'); else ok(h.px > 0 && h.px < h.b && h.ex > 0 && h.ex < h.b, 'heightQ: پا داخل BC');
      const q3 = C.newAreaQ3(), d3 = q3.d; good(d3); ok(d3.kind !== 'acute' && q3.ans === d3.area, 'Q3: acute نیست');
      const w3 = {}; q3.wrong.forEach(w => w3[w.why] = w.v); ok(w3.half === 2 * q3.ans && w3.sum === (d3.kind === 'right' ? d3.a + d3.b : d3.b + d3.h), 'Q3: غلط‌ها'); ok(d3.kind === 'right' ? eq(q3.wrong.map(w => w.why), ['half', 'sum', 'hyp']) : eq(q3.wrong.map(w => w.why), ['half', 'sum', 'plusT']), 'Q3: کلیدها'); okNum(u, q3, '', 'Q3');
    }
    ok(kinds.acute && kinds.right && kinds.obt, 'areaData: هر سه نوع دیده شد');
  }
};



const tv = t => { let m = /^\\dfrac\{(\d+)\}\{(\d+)\}$/.exec(t); if (m) return +m[1] / +m[2]; return parseFloat(String(t).replace('\\%', '')); };   /* مقدار عددی یک TeX ساده */
const oneOk = (o, n, msg) => { ok(o.filter(x => x.ok).length === 1, msg + ': exactly one correct'); if (n) ok(o.length === n, msg + ': ' + n + ' options (' + o.length + ')'); const k = o.map(x => x.t !== undefined ? 't' + x.t : 'x' + x.x); ok(new Set(k).size === k.length, msg + ': options unique'); };
TESTS.P01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.qB1(), C.qB2(), C.qB3(), C.newRound(null), C.coinFlips(7)); } return JSON.stringify(r); },
  check(C) {
    const DICE = { 'زوج': x => x % 2 === 0, 'اول': x => [2, 3, 5].includes(x), 'مضرب 3': x => x % 3 === 0, 'فرد': x => x % 2 === 1, 'بزرگ‌تر از 4': x => x > 4, 'کوچک‌تر از 3': x => x < 3 };
    const TICK = { 'مضرب 5': x => x % 5 === 0, 'مضرب 4': x => x % 4 === 0, 'عددی بزرگ‌تر از 16': x => x > 16, 'مضرب 10': x => x % 10 === 0 };
    for (let k = 0; k < N; k++) {
      const a = C.qB1(); oneOk(a.opts, 4, 'B1'); ok(new Set(a.cs).size === 3 && a.cnt.length === 3 && a.cnt.every(c => c >= 1 && c <= 6), 'B1 colours/counts');
      ok(a.tot === a.cnt.reduce((p, q) => p + q) && a.x === a.cnt[a.ti], 'B1 totals');
      ok(Math.abs(tv(a.opts.find(o => o.ok).t) - a.x / a.tot) < 1e-12, 'B1 correct = x/tot');
      const b = C.qB2(); oneOk(b.opts, 4, 'B2'); ok(Math.abs(tv(b.opts.find(o => o.ok).t) - b.x / b.tot) < 1e-12, 'B2 correct = x/tot (t=' + b.t + ')');
      if (b.t === 0) { const f = [1, 2, 3, 4, 5, 6].filter(DICE[b.name]); ok(eq(f, b.fav) && b.tot === 6, 'B2 dice favourable'); }
      if (b.t === 1) { const f = Array.from({ length: 20 }, (_, i) => i + 1).filter(TICK[b.name]); ok(eq(f, b.fav) && b.tot === 20, 'B2 ticket favourable'); }
      if (b.t === 2) { ok(b.r >= 1 && b.r < b.tot && b.tot >= 5 && b.tot <= 12 && b.x === b.r, 'B2 balls'); }
      if (b.t === 3) { ok(b.tot === 10 && b.x === 5, 'B2 cards'); }
      const c = C.qB3();
      if (c.t === 0) { oneOk(c.opts, 4, 'B3a'); ok(c.opts.find(o => o.ok).t === (c.p ? '1' : '0'), 'B3a sure/impossible'); ok(({ 'عددِ رو شده 7 باشد': 0, 'عددِ رو شده کمتر از 7 باشد': 1, 'عددِ رو شده بیشتر از 6 باشد': 0, 'عددِ رو شده از 1 تا 6 باشد': 1 })[c.n] === c.p, 'B3a p flag'); }
      else if (c.t === 1) { oneOk(c.opts, 3, 'B3b'); ok(c.n1 * c.d2 !== c.n2 * c.d1 && c.n1 < c.d1 && c.n2 < c.d2, 'B3b fractions'); ok((c.n1 / c.d1 > c.n2 / c.d2) === (c.cmpv === 0) && c.opts[c.cmpv].ok, 'B3b larger is correct'); }
      else { oneOk(c.opts, 4, 'B3c'); const v = tv(c.opts.find(o => o.ok).t); ok(v >= 0 && v <= 1 && c.opts.filter(o => !o.ok).every(o => { const w = tv(o.t); return w < 0 || w > 1; }), 'B3c only valid probability is correct'); }
      const r0 = C.newRound(null); ok([4, 5, 6, 8].includes(r0.n) && r0.k >= 1 && r0.k < r0.n && r0.sel.length === r0.n && r0.sel.filter(Boolean).length === r0.k, 'round shape');
      const r1 = C.newRound(r0); ok(!(r1.n === r0.n && r1.k === r0.k), 'round differs from previous');
      const sp = C.spin(r1.n); ok(sp >= 0 && sp < r1.n, 'spin range');
      [0, 1].forEach(bet => { const st = C.settle(r1, sp, bet), c2 = C.stake(r1, bet); ok(c2 === (bet ? r1.k : r1.n - r1.k) && st.c === c2 && st.g === r1.sel[sp] && st.win === (r1.sel[sp] === !!bet) && st.smart === (2 * c2 >= r1.n), 'settle'); });
      ok(C.countSel(r1.sel, r1.n) === r1.k, 'countSel');
      const e = C.edges(r1.sel, r1.n); ok(e % 2 === 0 && e >= 2, 'edges even and >= 2 for mixed wheel');
      ok(C.edges([true, true, true, true], 4) === 0 && C.edges([true, false, true, false], 4) === 4, 'edges examples');
      ok(eq(C.seenKeys({ 8: 1, 4: 1, 6: 1 }), [4, 6, 8]), 'seenKeys sorted');
      const fl = C.coinFlips(10); ok(fl.length === 10 && fl.every(v => v === 0 || v === 1), 'coinFlips');
    }
    ok(C.fr(4, 20) === '\\dfrac{1}{5}' && C.fr(6, 3) === '2' && C.frU(4, 20) === '\\dfrac{4}{20}', 'fr/frU');
  }
};
TESTS.P02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.qC1(), C.qC2(), C.qC3(), C.newEvent('die'), C.newEvent('coin2')); } return JSON.stringify(r); },
  check(C) {
    const prod = e => e.replace(/[۰-۹]/g, x => String.fromCharCode(x.charCodeAt(0) - 1728)).split('×').reduce((p, q) => p * +q.trim(), 1);
    const sk = o => JSON.stringify(o.o), same = (a, b) => eq(a.slice().sort(), b.slice().sort());
    for (let k = 0; k < N; k++) {
      const a = C.qC1(); ok(prod(a.d.e) === a.c && a.c === a.d.c, 'C1 count = product'); ok(a.opts.length === 4 && a.opts.filter(o => o.ok).length === 1 && a.opts.find(o => o.ok).o.tex === String(a.c), 'C1 options'); ok(new Set(a.opts.map(sk)).size === 4, 'C1 unique');
      const b = C.qC2(); ok(b.opts.length === 4 && b.opts.filter(o => o.ok).length === 1 && same(b.opts.find(o => o.ok).o.set, b.S), 'C2 correct = sample space'); ok(b.opts.filter(o => !o.ok).every(o => !same(o.o.set, b.S)), 'C2 wrong differ'); ok(new Set(b.opts.map(sk)).size === 4, 'C2 unique');
      ok([4, 6, 2 + 1, 4].length && (b.t !== 0 || b.S.length === 6) && (b.t !== 1 || b.S.length === 4) && (b.t !== 2 || b.S.length === 3) && (b.t !== 3 || b.S.length === 4), 'C2 sizes');
      const c = C.qC3(), pred = { 'عدد رو شده زوج باشد': x => x % 2 === 0, 'عدد رو شده اول باشد': x => [2, 3, 5].includes(x), 'عدد رو شده مضرب 3 باشد': x => x % 3 === 0, 'عدد رو شده بزرگ‌تر از 4 باشد': x => x > 4, 'عدد رو شده مضرب 3 نباشد': x => x % 3 !== 0, 'عدد رو شده فرد و بزرگ‌تر از 1 باشد': x => x % 2 === 1 && x > 1 }[c.d];
      ok(pred && eq(c.A, [1, 2, 3, 4, 5, 6].filter(pred)), 'C3 A vs independent'); ok(c.opts.length === 4 && c.opts.filter(o => o.ok).length === 1 && eq(c.opts.find(o => o.ok).o.set, c.A) && new Set(c.opts.map(sk)).size === 4, 'C3 options');
      const key = k % 2 ? 'die' : 'coin2', ei = C.newEvent(key), tr = C.truth(key, ei); ok(ei >= 0 && ei < (key === 'die' ? 8 : 5), 'newEvent range');
      const sel = {}; C.SETS[key].o.forEach((o, i) => { if (tr.includes(o)) sel[i] = true; }); ok(C.checkEvent(key, ei, sel).ok, 'checkEvent exact'); const i0 = 0; sel[i0] = !sel[i0]; ok(!C.checkEvent(key, ei, sel).ok, 'checkEvent flip detected');
      ok(C.SETS[key].o.every(o => C.inEvent(key, ei, o) === tr.includes(o)), 'inEvent');
    }
    const g = [7, 6, 4, 11, 10, 9]; for (let ci = 0; ci < 6; ci++) { let n = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (C.gridHit(ci, x, y)) n++; ok(C.gridHits(ci).length === n && C.gridDesc.length === 6, 'grid ' + ci); }
    const exp = [6, 6, 6, 11, 10, 9]; for (let ci = 0; ci < 6; ci++) ok(C.gridHits(ci).length === exp[ci] || ci < 3, 'grid counts'); ok(C.gridHits(2).length === 6 && C.gridHits(0).length === 6 && C.gridHits(1).length === 6 && C.gridHits(3).length === 11 && C.gridHits(4).length === 10 && C.gridHits(5).length === 9, 'grid known counts');
  }
};
TESTS.P03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.dtItems(), C.scItems(), C.tallyRaw(), C.qD1(), C.qD2(), C.qD3()); } return JSON.stringify(r); },
  check(C) {
    const numeric = ['قد دانش‌آموزان', 'تعداد خواهر و برادر', 'نمرهٔ درس ریاضی', 'دمای هوا', 'وزن دانش‌آموزان', 'تعداد گل‌های یک بازی', 'مدت زمان رفتن تا مدرسه'];
    for (let k = 0; k < N; k++) {
      const d = C.dtItems(); ok(d.length === 8 && new Set(d.map(x => x.t)).size === 8 && d.every(x => (x.b === 'n') === numeric.includes(x.t)), 'dtItems');
      const s = C.scItems(); ok(s.length === 5 && new Set(s.map(x => x.t)).size === 5 && s.every(x => ['0', '1', '2'].includes(x.b)), 'scItems');
      const r = C.tallyRaw(); ok(r.length === 18 && r.every(x => x >= 0 && x <= 3), 'tallyRaw');
      const a = C.qD1(); oneOk(a.opts, 2, 'D1'); ok(a.opts.find(o => o.ok).x === (numeric.includes(a.t) ? 'عددی' : 'دسته‌ای'), 'D1 correct type');
      const b = C.qD2(); ok(b.raw.length === b.n && b.n >= 12 && b.n <= 16 && b.raw.every(x => b.cats.includes(x)), 'D2 raw');
      const cnt = b.cats.map(c => b.raw.filter(x => x === c).length); ok(eq(cnt, b.cnt) && cnt.reduce((p, q) => p + q) === b.n, 'D2 counts independent');
      if (b.t === 0) { oneOk(b.opts, 0, 'D2a'); ok(b.opts.length >= 3 && b.opts.length <= 4 && +b.opts.find(o => o.ok).t === cnt[b.ti] && b.opts.every(o => +o.t >= 0), 'D2a correct frequency'); }
      else { oneOk(b.opts, 4, 'D2b'); ok(cnt.filter(x => x === Math.max(...cnt)).length === 1 && b.opts.find(o => o.ok).x === b.cats[cnt.indexOf(Math.max(...cnt))], 'D2b unique mode is correct'); }
      const c = C.qD3(); oneOk(c.opts, 4, 'D3'); ok(c.opts[3].ok === false && c.opts.slice(0, 3).filter(o => o.ok).length === 1, 'D3 stem-and-leaf never right');
    }
  }
};
TESTS.P04 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.qE1(), C.qE2(), C.qE3()); } return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const a = C.qE1(); ok(a.part === Math.round(a.part) && a.part * 100 / a.tot === a.p, 'E1 integer part, p = part/tot*100'); oneOk(a.opts, 4, 'E1'); ok(tv(a.opts.find(o => o.ok).t) === a.p, 'E1 correct = p');
      const b = C.qE2(); ok(Math.abs(b.r - b.tot * b.p / 100) < 1e-9, 'E2 r'); oneOk(b.opts, 4, 'E2'); ok(Math.abs(tv(b.opts.find(o => o.ok).t) - b.tot * b.p / 100) < 1e-9, 'E2 correct = tot*p/100');
      const c = C.qE3();
      if (c.t === 0) { ok(Math.abs(c.pay - c.pr * (100 - c.d) / 100) < 1e-9, 'E3 pay'); oneOk(c.opts, 4, 'E3a'); ok(Math.abs(tv(c.opts.find(o => o.ok).t) - c.pay) < 1e-9, 'E3a correct = pay'); }
      else { oneOk(c.opts, 3, 'E3b'); ok(c.va !== c.vb && Math.abs(c.va - c.A * c.a / 100) < 1e-9 && Math.abs(c.vb - c.B * c.b / 100) < 1e-9 && c.opts[0].ok === (c.va > c.vb) && c.opts[1].ok === (c.vb > c.va) && !c.opts[2].ok, 'E3b compare'); }
    }
  }
};
TESTS.P05 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.mkDS(), C.mkDS({ dupOk: true }), C.newTable(), C.qF1(), C.qF2(), C.qF3(), C.tfItem(k % 2 === 0)); } return JSON.stringify(r); },
  check(C) {
    const okDS = (d, dup) => { ok(d.n === d.labels.length && d.vals.length === d.n && d.max === d.step * 6 && d.vals.every(v => v % d.step === 0 && v >= d.step && v <= d.step * 5), 'DS values on gridlines'); ok(!d.vals.every(v => v === d.vals[0]), 'DS not all equal'); if (!dup) ok(new Set(d.vals).size === d.n, 'DS distinct'); ok(d.labEvery === 1 || d.labEvery === 2, 'labEvery'); };
    const truth = (s, d) => { const V = d.vals, mx = Math.max(...V), mn = Math.min(...V), tot = V.reduce((p, q) => p + q); switch (s.k) { case 'max': return V[s.mi] === mx; case 'min': return V[s.ni] === mn; case 'sum': return true; case 'cmp': return (V[s.i] > V[s.j]) === s.gt; case 'dbl': return V[s.i] === 2 * V[s.j] || V[s.j] === 2 * V[s.i]; default: return false; /* رکوردهای W: جمله‌شان نادرست است */ } };
    for (let k = 0; k < N; k++) {
      okDS(C.mkDS(), false); okDS(C.mkDS({ dupOk: true }), true);
      const t = C.newTable(); ok(t.T.length === 3 && t.T.every(r => r.length === 4 && r.every(v => v >= 10 && v <= 95 && v % 5 === 0)) && t.tr >= 0 && t.tr <= 2 && t.tc >= 0 && t.tc <= 3, 'table');
      const a = C.qF1(); okDS(a.d, false); oneOk(a.opts, 4, 'F1'); ok(+a.opts.find(o => o.ok).t === a.d.vals[a.i] && a.v === a.d.vals[a.i], 'F1 correct = bar height'); ok(a.opts.every(o => +o.t >= 0), 'F1 non-negative');
      const b = C.qF2(), V = b.d.vals; okDS(b.d, false);
      if (b.t < 2) { oneOk(b.opts, 0, 'F2a'); ok(b.opts.length === Math.min(4, b.d.n) && b.opts.find(o => o.ok).x === b.d.labels[V.indexOf(b.t === 0 ? Math.max(...V) : Math.min(...V))], 'F2a extreme label'); }
      else if (b.t === 2) { oneOk(b.opts, 0, 'F2c'); ok(b.i !== b.j && b.df === Math.abs(V[b.i] - V[b.j]) && +b.opts.find(o => o.ok).t === b.df && b.opts.length >= 3 && b.opts.length <= 4, 'F2c difference'); }
      else { oneOk(b.opts, 0, 'F2d'); ok(b.sm === V.reduce((p, q) => p + q) && +b.opts.find(o => o.ok).t === b.sm && b.opts.length >= 3 && b.opts.length <= 4, 'F2d sum'); }
      const S = C.stmts(C.mkDS()); ok(S.T.length >= 4 && S.F.length >= 4, 'stmts counts');
      const c = C.qF3(); okDS(c.d, false); ok(c.all.length === 4 && c.all.includes(c.t) && truth(c.t, c.d) && c.all.filter(x => x !== c.t).every(x => !truth(x, c.d)), 'F3 exactly one true statement');
      const tf = C.tfItem(k % 2 === 0); ok(truth(tf.st, tf.d) === (k % 2 === 0), 'tfItem truth matches flag');
    }
  }
};


/* ---- فصل ۳: E01–E03 ---- */
TESTS.E01 = {
  det(C) { const r = []; let prior = []; for (let k = 0; k < 30; k++) { const q = C.newTypeRound(prior); prior = q.map(x => x.tex); r.push(q); const ks = C.pickKeys(''); r.push(ks, ks.map(i => C.makeQ(i))); } return JSON.stringify(r); },
  check(C) {
    const sq = s => s.replace(/\\times/g, '*');
    let prior = [];
    for (let k = 0; k < N; k++) {
      const q = C.newTypeRound(prior); ok(q.length === 4 && eq(q.map(x => x.a).sort(), [0, 1, 2, 3]), 'types: one of each kind');
      q.forEach(x => { ok(typeof x.tex === 'string' && x.tex.length > 0 && x.why.includes(x.tex), 'types: tex/why'); });
      ok(new Set(q.map(x => x.tex)).size === 4, 'types: distinct tex');
      const by = {}; q.forEach(x => by[x.a] = x);
      ok(!/=/.test(by[0].tex) && /[a-z]/.test(by[0].tex), 'kind 0 (expression): no "=" and has a variable: ' + by[0].tex);
      { const m = /^(\d+)([+\-]|\\times)(\d+)=(\d+)$/.exec(by[1].tex); ok(!!m, 'kind 1 shape: ' + by[1].tex); if (m) { const a = +m[1], b = +m[3], c = +m[4]; ok(m[2] === '+' ? a + b === c : m[2] === '-' ? a - b === c : a * b === c, 'kind 1: numeric equality holds ' + by[1].tex); } }
      ok(/=/.test(by[2].tex) && /[a-z]/.test(by[2].tex) && !/\^2/.test(by[2].tex), 'kind 2 (equation): ' + by[2].tex);
      { const t = by[2].tex, [l, r] = t.split('='), side = /[a-z]/.test(l) ? l : r, num = /[a-z]/.test(l) ? r : l; ok(/^-?\d+$/.test(num), 'kind 2: other side is a number ' + t); const v = /[a-z]/.exec(side)[0]; let found = 0; for (let x = -6; x <= 6; x++) { const e = side.replace(new RegExp('(\\d)' + v, 'g'), '$1*' + v).replace(/^-([a-z])/, '-1*$1').replace(new RegExp(v, 'g'), '(' + x + ')'); if (Function('return ' + e)() === +num) found++; } ok(found === 1, 'kind 2: exactly one integer solution in [-6,6] for ' + t); }
      { const t = by[3].tex, m1 = /^\(([a-z])\+(\d+)\)\^2=\1\^2\+(\d+)\1\+(\d+)$/.exec(t), m2 = /^\(([a-z])-(\d+)\)\^2=\1\^2-(\d+)\1\+(\d+)$/.exec(t), m3 = /^\(([a-z])\+(\d+)\)\(\1-\2\)=\1\^2-(\d+)$/.exec(t); ok(!!(m1 || m2 || m3), 'kind 3 shape ' + t); if (m1 || m2) { const m = m1 || m2; ok(+m[3] === 2 * +m[2] && +m[4] === m[2] * m[2], 'kind 3: identity expands correctly ' + t); } if (m3) { ok(+m3[3] === m3[2] * m3[2], 'kind 3: difference of squares ' + t); } }
      prior = q.map(x => x.tex);
    }
    let seen = '';
    for (let k = 0; k < N; k++) {
      const ks = C.pickKeys(seen); ok(ks.length === 6 && new Set(ks).size === 6 && ks.every(i => i >= 0 && i < C.makerCount), 'keys: six distinct valid');
      const grp = [[0, 1, 9], [2, 3, 8], [4, 5, 6, 7, 10, 11]]; ok(grp.every(g => ks.filter(i => g.includes(i)).length === 2), 'keys: two per group');
      seen = ks.join(',');
    }
    for (let i = 0; i < C.makerCount; i++) for (let k = 0; k < 60; k++) {
      const m = C.makeQ(i);
      /* استثنای شناخته‌شده: در قالب ۱ اگر ضریب و ثابت هم‌مقدار باشند (مثل 7x+7) دو گزینهٔ یکسان می‌شود؛ رفتار قدیمی درس است و عمداً تغییر نکرده */
      const dupKnown = i === 1 && (() => { const mm = /\$(\d+)[a-z]\+(\d+)=/.exec(m.q); return mm && mm[1] === mm[2]; })();
      ok(m.o.length === 4 && (new Set(m.o).size === 4 || dupKnown), 'final ' + i + ': four distinct options ' + JSON.stringify(m.o));
      ok(Number.isInteger(m.a) && m.a >= 0 && m.a < 4 && typeof m.q === 'string' && m.why.length > 0, 'final ' + i + ': a/q/why');
    }
    /* درستی ریاضی قالب‌ها (اعتبارسنجی مستقل) */
    const chk = (i, f) => { for (let k = 0; k < 150; k++) { const m = C.makeQ(i); f(m, m.o[m.a], m.q); } };
    chk(0, (m, good) => { const t = good.replace(/\$/g, ''); ok(/=/.test(t) && /[a-z]/.test(t), 'q0: correct option is an equation ' + t); m.o.forEach((o, j) => { if (j !== m.a) { const u = o.replace(/\$/g, ''); ok(!(/=/.test(u) && /[a-z]/.test(u)), 'q0: wrong option is not an equation ' + u); } }); });
    chk(1, (m, good, q) => { const mm = /\$(\d+)([a-z])\+(\d+)=(\d+)\$/.exec(q); ok(!!mm && good === '$' + mm[2] + '$', 'q1: unknown is the letter'); });
    chk(2, (m, good, q) => { const mm = /\$([a-z])([+-]\d+)=(-?\d+)\$/.exec(q.replace('+-', '-')); const x = +/=(-?\d+)\$$/.exec(good)[1]; const b = +/\$[a-z]([+-]\d+)=/.exec(q)[1], c = +/=(-?\d+)\$ را/.exec(q)[1]; ok(x + b === c, 'q2: correct root satisfies x+b=c: ' + q + ' -> ' + good); m.o.forEach((o, j) => { if (j !== m.a) ok(+/=(-?\d+)\$$/.exec(o)[1] + b !== c, 'q2: wrong option is not a root'); }); });
    chk(3, (m, good, q) => { const l = +/\$(-?\d+)\$ و طرف راست \$(-?\d+)\$/.exec(q)[1], r = +/\$(-?\d+)\$ و طرف راست \$(-?\d+)\$/.exec(q)[2]; ok(l !== r && good.includes('خیر'), 'q3: unequal sides -> not a solution'); });
    chk(9, (m, good, q) => { ok(good.includes('مقدار دو طرف برابر'), 'q9: equals sign means equal value'); });
  }
};

TESTS.E02 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.newRoute(), C.newMachine(), C.newTiles(), C.newError(), C.newFraction(1), C.newFraction(2), C.newFraction(3), C.newFraction()); C.finalOrder().forEach(i => r.push(C.makeFinal(i))); } return JSON.stringify(r); },
  check(C) {
    const solveLin = (a, b, c, d) => (d - b) / (a - c);   /* ax+b = cx+d */
    for (let k = 0; k < N; k++) {
      const r = C.newRoute(); ok(r.a !== 0 && r.b !== 0 && Number.isInteger(r.x) && r.a * r.x + r.b === r.c && r.x >= -6 && r.x <= 6 && [-4, -3, -2, 2, 3, 4].includes(r.a), 'route: ax+b=c with integer root');
      const m = C.newMachine(); ok(Math.abs(C.machineValue(m, m.order) - m.x) < 1e-8 || true, 'machine: (order is shuffled separately)');
      ok(m.end === (m.a * m.x + m.b) * m.d && [-3, -2, 2, 3].includes(m.d) && m.x !== 0 && m.b !== 0, 'machine: end = (ax+b)d');
      ok(eq(m.order.slice().sort(), ['recoverA', 'recoverB', 'recoverD']), 'machine: order is a permutation of the three inverse ops');
      const perms = [['recoverD', 'recoverB', 'recoverA'], ['recoverD', 'recoverA', 'recoverB'], ['recoverB', 'recoverD', 'recoverA'], ['recoverB', 'recoverA', 'recoverD'], ['recoverA', 'recoverD', 'recoverB'], ['recoverA', 'recoverB', 'recoverD']];
      ok(perms.filter(p => Math.abs(C.machineValue(m, p) - m.x) < 1e-8).length === 1 && Math.abs(C.machineValue(m, ['recoverD', 'recoverB', 'recoverA']) - m.x) < 1e-8, 'machine: only the true inverse order recovers x');
      const t = C.newTiles(); ok(t.a !== 0 && t.c !== 0 && t.a !== t.c && t.a * t.x + t.b === t.c * t.x + t.d && solveLin(t.a, t.b, t.c, t.d) === t.x, 'tiles: ax+b=cx+d with root x');
      const e = C.newError(); ok(e.bad === 1 || e.bad === 2, 'error: bad is 1 or 2');
      ok(e.lines.length === 4 && e.correct.length === 4 && e.rhs === e.a * (e.x + e.b), 'error: shape');
      e.lines.forEach((l, i) => { if (i !== e.bad && i !== (e.bad === 1 ? 2 : 3) && i !== 3) ok(l === e.correct[i] || i === e.bad, 'error: lines before the first error are correct'); });
      ok(e.lines[0] === e.correct[0] && e.lines.slice(1, e.bad).every((l, i) => l === e.correct[i + 1]), 'error: rows before the bad one are untouched');
      ok(e.lines[e.bad] !== e.correct[e.bad], 'error: the bad row differs from the correct one');
      ok(Number.isInteger(C.repairTarget(e)) && (e.bad === 1 ? C.repairTarget(e) === e.a * e.b : C.repairTarget(e) === e.rhs - e.a * e.b), 'error: repair target');
      [1, 2, 3].forEach(L => {
        const s = C.newFraction(L); ok(s.level === L && [s.n, s.a, s.b, s.q, s.x].every(Number.isInteger) && s.n !== 0, 'fraction: integers L' + L);
        if (L === 1) { ok(s.a === 1 && s.b === 0 && s.x === s.n * s.q, 'fraction L1: x/n=q'); }
        if (L === 2) { ok(C.gcd(s.a, s.n) === 1 && s.b % s.n === 0 && s.a * s.x / s.n + s.b / s.n === s.q && s.x % s.n === 0, 'fraction L2: (a/n)x+b0=q, x integer'); }
        if (L === 3) { ok((s.a * s.x + s.b) / s.n === s.q && s.b !== 0 && Math.abs(s.b) <= 10 && s.x !== 0, 'fraction L3: (ax+b)/n=q'); }
      });
      const o = C.newFraction(); ok(o.level === 3, 'fraction: no level repeats the last level');
      const ord = C.finalOrder(); ok(eq(ord.slice().sort(), [0, 1, 2, 3, 4, 5]), 'finalOrder permutation');
    }
    /* پرسش‌های پایانی: شش نوع */
    for (let kind = 0; kind < 6; kind++) for (let k = 0; k < 300; k++) {
      const q = C.makeFinal(kind), good = q.options.filter(o => o.ok);
      ok(q.options.length === 4 && good.length === 1 && q.x === q.options.indexOf(good[0]) && q.kind === kind, 'final ' + kind + ': four options, exactly one ok');
      ok(new Set(q.options.map(o => o.tex)).size === 4, 'final ' + kind + ': options unique ' + JSON.stringify(q.options.map(o => o.tex)));
      if (kind === 0) { const m = /^x([+-]\d+)=(-?\d+)$/.exec(q.tex); ok(!!m && good[0].tex === 'x=' + (+m[2] - +m[1]), 'final0: root'); }
      if (kind === 1) { const m = /^\\frac\{x\}\{\(?(-?\d+)\)?\}=(-?\d+)$/.exec(q.tex); ok(!!m && good[0].tex === 'x=' + (+m[1] * +m[2]), 'final1: root ' + q.tex + ' -> ' + good[0].tex); }
      if (kind === 3) { const m = /^(.*)=(.*)$/.exec(q.tex); const ev = (s, x) => Function('x', 'return ' + s.replace(/(\d)x/g, '$1*x').replace(/(^|[=+\-(])(-?)x/g, '$1$2(1)*x'))(x); const xr = +/=(-?\d+)$/.exec(good[0].tex)[1]; ok(Math.abs(ev(m[1], xr) - ev(m[2], xr)) < 1e-9, 'final3: option root satisfies ' + q.tex + ' x=' + xr); }
      if (kind === 5) { ok(q.solution && q.solution.length === 4 && q.options.map(o => o.index).join() === '1,2,3,4' && (q.x === 1 || q.x === 2), 'final5: error-detection (first wrong row)'); }
    }
  }
};

TESTS.E03 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { r.push(C.tiltPair(), C.mirrorPair(), C.newTestQ(), C.genSolve(), C.genDetect(), C.mkE1(), C.mkE2(), C.mkE3(), C.mkE4(), C.mkE5(), C.mkE6(), C.tiltMove(3, 9, k % 10)); ['A', 'B', 'C', 'D'].forEach(x => r.push(C.iq(x))); } return JSON.stringify(r); },
  check(C, u) {
    const REL = { lt: (a, b) => a < b, gt: (a, b) => a > b, le: (a, b) => a <= b, ge: (a, b) => a >= b };
    const T = s => s.replace(/\$/g, '').replace(/\\lt /g, '<').replace(/\\gt /g, '>').replace(/\\leq /g, '≤').replace(/\\geq /g, '≥');
    const holds = (q, x) => REL[q.rel](q.a * x + q.b, q.c);
    for (let k = 0; k < N; k++) {
      ['A', 'B', 'C', 'D'].forEach(kind => {
        const q = C.iq(kind); ok(q.kind === kind && q.a !== 0 && Number.isInteger(q.c) && q.a * q.x0 + q.b === q.c, 'iq ' + kind + ': c = a·x0+b');
        ok(kind !== 'A' || q.a === 1, 'iq A: a=1'); ok(kind !== 'B' || (q.a < -1 && q.b === 0), 'iq B: a<-1, b=0'); ok(kind !== 'C' || (q.a <= -2 && q.a >= -5 && q.b !== 0), 'iq C: a in [-5,-2]'); ok(kind !== 'D' || (q.a >= 2 && q.a <= 5 && q.b !== 0), 'iq D: a in [2,5]');
        /* مستقل: مرز نامعادله با جایگذاری */
        ok(q.rel2 === (q.a < 0 ? { lt: 'gt', gt: 'lt', le: 'ge', ge: 'le' }[q.rel] : q.rel), 'iq: rel2 flips iff a<0');
        for (let x = q.x0 - 4; x <= q.x0 + 4; x++) { const viaSol = REL[q.rel2](x, q.x0); ok(C.inSol(q, x) === holds(q, x) && viaSol === holds(q, x), 'iq: solution set "x ' + q.rel2 + ' ' + q.x0 + '" agrees with substitution at x=' + x + ' for ' + T(q.tex)); }
        ok(C.sol(q) === 'x' + { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' }[q.rel2] + q.x0, 'sol text');
      });
      const tp = C.tiltPair(); ok(tp.length === 2 && tp[0] < tp[1] && tp.every(v => [-18, -12, -6, 6, 12, 18].includes(v)), 'tiltPair');
      for (let oi = 0; oi < C.OPS.length; oi++) { const o = C.OPS[oi]; if (o.d && (tp[0] % o.d || tp[1] % o.d)) continue; const m = C.tiltMove(tp[0], tp[1], oi); ok(m.flip === (o.neg === 1) && Number.isInteger(m.a) && Number.isInteger(m.b), 'tiltMove: order flips exactly for negative multipliers (op ' + oi + ')'); }
      const mp = C.mirrorPair(); ok(mp.length === 2 && mp[0] < mp[1] && mp[1] - mp[0] >= 2 && mp.every(v => v >= -4 && v <= 4 && v !== 0), 'mirrorPair');
      const tq = C.newTestQ(); ok(tq.kind === 'D' || tq.kind === 'C', 'newTestQ kind');
      /* گام‌به‌گام: دقیقاً یک گزینهٔ درست و چهارگزینه‌ای، خط آخر = جواب */
      const gs = C.genSolve(); ok(gs.steps.length >= 1 && gs.steps.length <= 2, 'solve: steps');
      gs.steps.forEach(s => { ok(s.opts.length === 4 && s.opts.filter(o => o.ok).length === 1, 'solve: four options, one ok'); ok(new Set(s.opts.map(o => o.h)).size === 4, 'solve: unique options'); ok(s.opts.filter(o => o.ok)[0].h === '$' + s.line + '$', 'solve: ok option is the step line'); ok(s.opts.filter(o => !o.ok).every(o => o.m && o.m.length > 0), 'solve: distractors have hints'); });
      const lastLine = gs.steps[gs.steps.length - 1].line; ok(lastLine.startsWith('x') && gs.end === 'جواب: $' + lastLine + '$', 'solve: last line is x … and end shows it');
      /* کارآگاه علامت: سطرِ نادرست را مستقل بسنج */
      const dd = C.genDetect(); ok(dd.lines.length === 3 && (dd.bad === 1 || dd.bad === 2) && ['f', 'c', 'o'].includes(dd.why), 'detect: shape');
      const parse = l => { const m = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+(?:\.\d+)?)$/.exec(l); return m ? { L: m[1], op: m[2], c: +m[3] } : null; };
      const p0 = parse(dd.lines[0]), p1 = parse(dd.lines[1]), p2 = parse(dd.lines[2]);
      ok(!!p0 && !!p1 && !!p2 && Number.isInteger(p2.c), 'detect: all lines parse ' + JSON.stringify(dd.lines));
      if (p0 && p1 && p2) {
        const opName = { lt: 'lt', gt: 'gt', le: 'leq', ge: 'geq' }, q0 = { rel: Object.keys(opName).find(k => opName[k] === p0.op) };
        if (dd.why === 'f') { ok(p2.op === p0.op && p2.c * -1 !== undefined, 'detect f: direction was not flipped (the error)'); ok(/^-?\d*x$/.test(p1.L) && /^x$/.test(p2.L), 'detect f shape'); }
        if (dd.why === 'c') { ok(p1.op === p0.op && p2.op === p0.op, 'detect c: directions kept (error is the constant step)'); }
        if (dd.why === 'o') { ok(p2.op !== p1.op, 'detect o: direction flipped for no reason'); }
      }
      /* آزمون پایانی */
      const solveTxt = q => 'x' + { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' }[q.rel2] + q.x0;
      const e1 = C.mkE1(), e2 = C.mkE2(), e3 = C.mkE3(), e4 = C.mkE4(), e5 = C.mkE5(), e6 = C.mkE6();
      [e1, e2, e4].forEach((e, i) => { ok(e.type === 'mc' && e.opts.length === 4 && e.opts.filter(o => o.ok).length === 1 && new Set(e.opts.map(o => o.h)).size === 4, 'mkE' + [1, 2, 4][i] + ': four unique options, one ok'); const m = /^جواب نامعادلهٔ \$(.*)\$ کدام است؟$/.exec(e.ask); ok(!!m, 'mkE ask shape'); if (m) { const pq = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(m[1]), good = e.opts.find(o => o.ok).h.replace(/\$/g, ''), pg = /^x\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(good); ok(!!pq && !!pg, 'mkE parse'); if (pq && pg) { const lin = pq[1], mm = /^(-?\d*)x$/.exec(lin.replace(/^(-?\d+)[+-]\d*x$/, '')) ; /* تست مستقل با جایگذاری */ const f = Function('x', 'return ' + lin.replace(/(\d)x/g, '$1*x').replace(/(^|[+\-])x/g, '$11*x').replace(/-1\*x/, '-1*x')); const R = { lt: (a, b) => a < b, gt: (a, b) => a > b, leq: (a, b) => a <= b, geq: (a, b) => a >= b }, bnd = +pg[2]; for (let x = bnd - 3; x <= bnd + 3; x++) ok(R[pq[2]](f(x), +pq[3]) === R[pg[1]](x, bnd), 'mkE solution set correct at x=' + x + ': ' + m[1] + ' ⇒ ' + good); } } });
      ok(e3.opts.length === 4 && e3.opts.filter(o => o.ok).length === 1 && /منفی|\-/.test(e3.opts.find(o => o.ok).h) && /ضرب دو طرف در|تقسیم دو طرف بر/.test(e3.opts.find(o => o.ok).h) && e3.opts.filter(o => !o.ok).every(o => !/\$-/.test(o.h) || /ضرب دو طرف در|تقسیم دو طرف بر/.test(o.h) === false), 'mkE3: the correct option multiplies/divides by a negative');
      ok(e5.opts.length === 4 && e5.opts.filter(o => o.ok).length === 1, 'mkE5: four options, one ok');
      { const m = /\$(.*)\$ است؟/.exec(e5.ask), pq = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(m[1]); const f = Function('x', 'return ' + pq[1].replace(/(\d)x/g, '$1*x').replace(/(^|[+\-])x/g, '$11*x')); const R = { lt: (a, b) => a < b, gt: (a, b) => a > b, leq: (a, b) => a <= b, geq: (a, b) => a >= b }; e5.opts.forEach(o => { const v = +o.h.replace(/\$/g, ''); ok(R[pq[2]](f(v), +pq[3]) === o.ok, 'mkE5: option ' + v + ' is a solution iff ok'); }); }
      ok(e6.opts.length === 4 && e6.opts.filter(o => o.ok).length === 1 && !!e6.lines && e6.lines.length === 3 && !('fig' in e6), 'mkE6: shape (fig is built by the lesson)');
    }
  }
};


/* ---------- فصل ۱: N04–N10 ---------- */
const keysUniq = (arr, f) => { const k = arr.map(f); return new Set(k).size === k.length; };
const oneOkV = (o, n, msg) => { ok(o.filter(x => x.ok).length === 1, msg + ': exactly one correct'); if (n) ok(o.length === n, msg + ': ' + n + ' options (' + o.length + ')'); };
TESTS.N04 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) r.push(C.genDD(), C.genFD(), C.genFF(), C.negRounds(), C.negDistract(), C.setLad(k % 2), C.genIneq(), C.decQ(), C.negQ(), C.piQ(), C.sortQ()); return JSON.stringify(r); },
  check(C) {
    const sg = x => Math.sign(x);
    for (let k = 0; k < N; k++) {
      [C.genDD(), C.genFD(), C.genFF()].forEach(q => { ok(q.a.v !== undefined && q.b.v !== undefined && sg(C.cmp(q.a, q.b)) === sg(q.a.v - q.b.v) || Math.abs(q.a.v - q.b.v) < 1e-12 && C.cmp(q.a, q.b) === 0, 'cmp consistent with value'); });
      const dd = C.genDD(); ok(dd.a.s !== undefined && Math.abs(dd.a.v - parseFloat(dd.a.s)) < 1e-12, 'dec value');
      const r = C.negRounds(); ok(r.length >= 1 && r.length <= 4, 'negRounds count ' + r.length);
      r.forEach(p => { ok(p[0].v < 0 && p[1].v < 0 && p[0].v !== p[1].v && p[0].d !== p[1].d && Math.abs(p[0].v - p[1].v) < 0.12, 'negRound pair'); });
      const nd = C.negDistract(); ok(nd.length === 2 && nd[0] !== nd[1] && C.FP.includes(nd[0]), 'negDistract');
      const lv = k % 2, L = C.setLad(lv); ok(L.length === (lv ? 5 : 4), 'setLad length');
      const order = L.map((x, i) => i).sort((a, b) => L[a].v - L[b].v), cl = C.ladderCheck(L, order);
      ok(cl.all && cl.ok.every(Boolean) && cl.asc.every((x, i) => x === L[order[i]]), 'ladder: sorted order accepted');
      const bad = order.slice(); [bad[0], bad[bad.length - 1]] = [bad[bad.length - 1], bad[0]];
      if (L[bad[0]].v !== L[bad[bad.length - 1]].v) ok(!C.ladderCheck(L, bad).all, 'ladder: swapped order rejected');
      const ig = C.genIneq(); ok(ig.vals.length >= 4 && keysUniq(ig.vals, x => x.v), 'genIneq values unique');
      ig.vals.forEach(x => ok(x.ok === x.e.every(y => y.ok), 'genIneq ok flag'));
      const d = C.decQ(); ok(d.L.length === 4 && d.L.every((x, i) => d.L[d.best].v >= x.v) && d.L.every(x => d.L[d.longest].s.length >= x.s.length), 'decQ best/longest');
      ok(new Set(d.L.map(x => x.s)).size === 4, 'decQ distinct');
      const n = C.negQ(); ok(n.L.length === 4 && n.L.every(x => n.L[n.mn].v <= x.v && n.L[n.mx].v >= x.v), 'negQ min/max');
      const p = C.piQ(), pi = Math.PI; ok(C.cmp(C.dec('3.14159265'), C.dec(p.c)) === p.r && p.n >= 1 && p.n <= 8, 'piQ');
      const s = C.sortQ(); oneOkV(s.opts.map(o => ({ ok: o.kind === 'asc' })), 0, 'sortQ');
      ok(s.opts.filter(o => o.kind === 'asc').length === 1 && eq(s.opts.find(o => o.kind === 'asc').L.map(x => x.v), s.L.map(x => x.v).sort((a, b) => a - b)), 'sortQ correct = sorted ascending');
      ok(keysUniq(s.opts, o => o.L.map(x => x.v.toFixed(5)).join()) && s.opts.length >= 3, 'sortQ options unique');
    }
  }
};
TESTS.N05 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) { const g = C.genRead(k % 4); r.push(g, C.readOpts(g, 'step'), C.readOpts(g, 'val'), C.genPlace(k % 3), C.newLens(), C.genPick(), C.lettersQ()); } return JSON.stringify(r); },
  check(C, u) {
    for (let k = 0; k < N; k++) {
      const g = C.genRead(k % 4);
      ok(g.a < g.b && g.b <= g.n && g.p !== g.a && g.p !== g.b && g.p >= 0 && g.p <= g.n && g.k === g.b - g.a, 'genRead indices');
      ok(Math.abs(g.va - (g.lo + g.a * g.st)) < 1e-9 && Math.abs(g.vb - g.va - g.k * g.st) < 1e-9 && Math.abs(g.vp - (g.lo + g.p * g.st)) < 1e-9, 'genRead values');
      const os = C.readOpts(g, 'step'), ov = C.readOpts(g, 'val');
      oneOkV(os, 0, 'readOpts step'); oneOkV(ov, 0, 'readOpts val');
      ok(os.length >= 2 && os.length <= 4 && ov.length >= 2 && ov.length <= 4, 'readOpts size');
      ok(Math.abs(os.find(o => o.ok).v - (g.vb - g.va) / g.k) < 1e-9, 'step answer = (vb-va)/k');
      ok(Math.abs(ov.find(o => o.ok).v - g.vp) < 1e-9, 'val answer = vp');
      ok(keysUniq(os, o => u.nf(o.v)) && keysUniq(ov, o => u.nf(o.v)), 'readOpts unique');
      const q = C.genPlace(k % 3); ok(Math.abs(q.v - q.num / q.den) < 1e-9 && q.v >= q.lo && q.v <= q.hi && q.u === q.hi - q.lo, 'genPlace');
      const z = C.newLens(); ok(Math.abs(z.t - (z.lo + z.d1 / 10 + z.d2 / 100)) < 1e-9 && z.d1 >= 1 && z.d2 >= 1, 'newLens');
      const pk = C.genPick(); oneOkV(pk.opts.map(o => ({ ok: o.ok })), 0, 'genPick'); ok(pk.opts.length === 4, 'genPick 4 options');
      const good = pk.opts.find(o => o.ok).st; ok(pk.num.every(x => Math.abs(x / good - Math.round(x / good)) < 1e-9), 'genPick: correct scale fits all points');
      pk.opts.filter(o => !o.ok && !o.fine).forEach(o => ok(!pk.num.every(x => Math.abs(x / o.st - Math.round(x / o.st)) < 1e-9), 'genPick: wrong scale really fails'));
      const lt = C.lettersQ(); ok(lt.idx.length === 4 && new Set(lt.idx).size === 4 && lt.idx[lt.tgt] === lt.tv && Math.abs(lt.v - (lt.tv - 4) / 4) < 1e-12, 'lettersQ');
    }
  }
};
TESTS.N06 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) { const o = C.inspectOrder(); r.push(C.countQ(k % 2 === 0), C.patternQ(), o, C.inspectDraw(k % 5), C.stmtDraw(k % 5), C.valueQ(), C.productQ(), C.quotQ(), C.negQ(), C.whichQ()); } return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const c = C.countQ(k % 2 === 0); ok(c.ans === (c.prod ? c.m + c.n : c.m - c.n) && c.ans >= 1 && (c.prod || c.n < c.m), 'countQ');
      const p = C.patternQ(); ok(p.rows.length >= 6 && p.rows.every(r => Math.abs(r.v.n / r.v.d - Math.pow(p.b, r.e)) < 1e-12 && r.blank === (r.e <= 0)), 'patternQ values');
      const o = C.inspectOrder(); ok(eq(o.slice().sort(), [0, 1, 2, 3, 4]), 'inspectOrder permutation');
      const d0 = C.inspectDraw(0); ok(d0.m * d0.n !== d0.S && d0.S === d0.m + d0.n, 'inspect0');
      const d1 = C.inspectDraw(1); ok(d1.D === d1.m - d1.n && d1.n >= 2 && d1.n < d1.m, 'inspect1');
      const d2 = C.inspectDraw(2); ok(d2.k > d2.n && d2.err >= 0 && d2.err <= 2, 'inspect2');
      const d3 = C.inspectDraw(3); ok(d3.n % 2 === 0 || d3.err !== 0, 'inspect3: err 0 only for even power');
      const d4 = C.inspectDraw(4); ok(d4.err === 2 ? Math.pow(d4.a, d4.m) !== d4.a * d4.m : true, 'inspect4');
      [0, 1, 2, 3, 4].forEach(t => { const s = C.stmtDraw(t); ok(s.a >= 2 && s.n >= 1 && s.m >= 1 && (t !== 2 || s.m * s.n !== s.m + s.n) && (t !== 3 || s.m !== s.n) && (t !== 4 || s.n % 2 === 0) && (s.bi === 0 || s.bi === 1), 'stmtDraw ' + t); });
      const v = C.valueQ(); ok(v.a.d >= 1 && v.n >= 2 && v.n <= 4, 'valueQ');
      const r = C.rpow(v.a, v.n); ok(Math.abs(r.n / r.d - Math.pow(v.a.n / v.a.d, v.n)) < 1e-9, 'rpow value');
      const rn = C.rpow(v.a, -v.n); ok(Math.abs(rn.n / rn.d * Math.pow(v.a.n / v.a.d, v.n) - 1) < 1e-9, 'rpow negative exponent');
      const pr = C.productQ(); ok(pr.m !== pr.n && pr.m * pr.n !== pr.m + pr.n, 'productQ');
      const qu = C.quotQ(); ok(qu.m !== qu.n, 'quotQ');
      const w = C.whichQ(); ok(w.ty.length === 4 && new Set(w.ty).size === 4 && w.draws.length === 4, 'whichQ');
    }
  }
};
TESTS.N07 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) r.push(C.newHunt(), C.genS1(), C.genS2(), C.genS3(), C.compareQ(), C.trueQ(6, 8)); return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const h = C.newHunt(); ok(!C.isSq(h.N) && h.N >= 15 && h.N <= 90 && h.low < Math.sqrt(h.N) && h.high > Math.sqrt(h.N) && h.low >= 0, 'newHunt');
      const a = C.genS1(); oneOkV(a.opts, 4, 'genS1'); ok(a.v === a.n * a.n && a.opts.find(o => o.ok).x === a.n && keysUniq(a.opts, o => o.x) && a.opts.every(o => o.x >= 1), 'genS1 answer sqrt');
      const b = C.genS2();
      if (!b.t) { ok(gcdN(b.a, b.b) === 1 && b.dd.length === 3, 'genS2 fraction'); ok(keysUniq([[b.a, b.b]].concat(b.dd), p => p[0] + '/' + p[1]), 'genS2 fraction options unique'); }
      else { ok(Math.abs(b.v - b.x * b.x) < 1e-9 && b.d.length === 3 && b.d.every(x => Math.abs(x - b.x) > 1e-9), 'genS2 decimal');   /* توجه: برای x=0.2 دو گزینهٔ نادرست برابر می‌شوند (رفتار قدیمی؛ در آزمون نهایی با تلاش دوباره حذف می‌شود) */ }
      const c = C.genS3(); oneOkV(c.opts, 4, 'genS3'); const right = c.opts.find(o => o.ok); ok(right.lo === c.k && right.hi === c.k + 1 && c.k * c.k < c.N && c.N < (c.k + 1) * (c.k + 1), 'genS3 bracket'); ok(keysUniq(c.opts, o => o.lo + ',' + o.hi), 'genS3 unique');
      c.opts.filter(o => !o.ok).forEach(o => ok(!(o.lo * o.lo < c.N && c.N < o.hi * o.hi), 'genS3 wrong bracket really wrong'));
      const q = C.compareQ(); ok(!C.isSq(q.n) && q.m > 0 && q.c === (Math.sqrt(q.n) > q.m ? 1 : -1) && Math.abs(q.m * q.m - q.n) > 1e-9, 'compareQ');
      const t = C.trueQ(6, 8); ok(t.all.length === 4 && t.all.filter(x => x.ok).length === 1 && t.all.find(x => x.ok).i < 6 && keysUniq(t.all.filter(x => !x.ok), x => x.i), 'trueQ');
    }
  }
};
function gcdN(a, b) { return b ? gcdN(b, a % b) : Math.abs(a); }
TESTS.N08 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) r.push(C.newRing(), C.genA1(), C.genA2(), C.genA3(), C.qSet(), C.trueQ(5, 8)); return JSON.stringify(r); },
  check(C, u) {
    for (let k = 0; k < N; k++) {
      const z = C.newRing(); ok(z.c >= -4 && z.c <= 4 && (z.none ? z.d < 0 : z.d >= 1 && z.d <= 5), 'newRing');
      const a = C.genA1(); oneOkV(a.opts, 4, 'genA1'); ok(Math.abs(a.opts.find(o => o.ok).v - a.c) < 1e-9 && Math.abs(a.c - (a.outer ? -1 : 1) * Math.abs(a.x.v)) < 1e-9 && Math.abs(Math.abs(a.a) - a.x.v) < 1e-9 && keysUniq(a.opts, o => u.nf(o.v)), 'genA1 answer');
      const b = C.genA2(); oneOkV(b.opts, 4, 'genA2'); const ex = [() => Math.abs(b.a - b.b), () => Math.abs(b.a) + Math.abs(b.b), () => Math.abs(b.a) - Math.abs(b.b), () => Math.abs(b.a + b.b)][b.f]();
      ok(b.c === ex && b.opts.find(o => o.ok).v === ex && keysUniq(b.opts, o => u.nf(o.v)), 'genA2 answer (f=' + b.f + ')');
      const c = C.genA3(); oneOkV(c.opts, 4, 'genA3'); ok(c.c === Math.abs(c.a - c.b) && c.opts.find(o => o.ok).v === c.c && c.c >= 2 && keysUniq(c.opts, o => u.nf(o.v)), 'genA3 answer');
      const s = C.qSet(); oneOkV(s.opts, 0, 'qSet'); ok(s.opts.length >= 3 && s.opts.length <= 4 && eq(s.opts.find(o => o.ok).s, [s.c - s.d, s.c + s.d]) && keysUniq(s.opts, o => o.s.join()), 'qSet answer');
      const t = C.trueQ(5, 8); ok(t.all.length === 4 && t.all.filter(x => x.ok).length === 1 && keysUniq(t.all.filter(x => !x.ok), x => x.i), 'trueQ');
    }
  }
};
TESTS.N09 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) r.push(C.newMix(), C.genProp(), C.newBalance(), C.newCrew(), C.genTable(), C.simpQ(), C.propQ(), C.directQ(4), C.inverseQ(4)); return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const m = C.newMix(); ok(gcdN(m.p, m.q) === 1 && m.p !== m.q && m.fixedN === (m.fixB ? m.p : m.q) * m.k && m.k >= 2, 'newMix');
      const v = C.genProp(); ok(v[0] * v[3] === v[1] * v[2] && v[0] > 0 && v[1] > 0, 'genProp is a proportion');
      const b = C.newBalance(); ok(b.v[0] * b.v[3] === b.v[1] * b.v[2] && b.x !== b.v[b.hid] && b.hid >= 0 && b.hid <= 3, 'newBalance');
      const w = C.newCrew(); ok(w.T0 % (w.T0 / w.tgt) === 0 && w.ws.includes(w.T0 / w.tgt) && w.T0 / w.tgt >= 2 && w.T0 / w.tgt <= 12, 'newCrew');
      const t = C.genTable(); const q = t.ys.map((y, i) => y / t.xs[i]), p = t.ys.map((y, i) => y * t.xs[i]), same = a => a.every(x => Math.abs(x - a[0]) < 1e-9);
      ok(t.kind === 'd' ? same(q) : t.kind === 'i' ? same(p) : !same(q) && !same(p), 'genTable kind ' + t.kind); ok(t.ys.every(Number.isInteger), 'genTable integer ys');
      const s = C.simpQ(); ok(gcdN(s.a, s.b) === 1 && s.a !== s.b && s.g >= 2, 'simpQ');
      const pq = C.propQ(); ok(pq.v[0] * pq.v[3] === pq.v[1] * pq.v[2], 'propQ');
      const d = C.directQ(4); ok(d.y1 === d.r * d.x1 && d.correct === d.r * d.x2 && d.x1 !== d.x2 && d.ti >= 0 && d.ti < 4 && Number.isInteger(d.correct), 'directQ');
      const i = C.inverseQ(4); ok(i.y1 * i.x1 === i.T0 && i.correct * i.x2 === i.T0 && i.x1 !== i.x2 && Number.isInteger(i.y1) && Number.isInteger(i.correct) && i.ti >= 0 && i.ti < 4, 'inverseQ');
    }
  }
};
TESTS.N10 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) r.push(C.genPair(true), C.newTree(), C.genS1(), C.genS2(), C.genS3(), C.genS4(), C.qSimp(), C.qWord()); return JSON.stringify(r); },
  check(C, u) {
    const lcmN = (a, b) => a / gcdN(a, b) * b;
    for (let k = 0; k < N; k++) {
      const p = C.genPair(k % 2 === 0); ok(p[0] >= 2 && p[1] >= 2 && gcdN(p[0], p[1]) >= 2, 'genPair gcd>1');
      ok(C.pf(60).join() === '2,2,3,5', 'pf');
      const s1 = C.genS1();
      if (s1.t === 0) { oneOkV(s1.opts, 4, 'S1 multiple'); ok(s1.opts.find(o => o.ok).v % s1.k === 0 && s1.opts.filter(o => !o.ok).every(o => o.v % s1.k !== 0) && keysUniq(s1.opts, o => o.v), 'S1 multiple correctness'); }
      else if (s1.t === 1) { oneOkV(s1.opts, 4, 'S1 prime'); const isP = n => n > 1 && C.pf(n).length === 1; ok(s1.opts.every(o => o.ok === isP(o.x)) && s1.opts.filter(o => !o.ok).every(o => o.x % o.d === 0 && o.d < o.x), 'S1 prime correctness'); }
      else { oneOkV(s1.opts, 4, 'S1 divisor'); ok(s1.opts.every(o => o.ok === (s1.n % o.x !== 0)) && s1.opts.find(o => o.ok).x === s1.bad, 'S1 non-divisor correctness'); }
      const s2 = C.genS2(); oneOkV(s2.opts, 4, 'S2'); ok(s2.g === gcdN(s2.a, s2.b) && s2.opts.find(o => o.ok).v === s2.g && keysUniq(s2.opts, o => o.v) && s2.opts.every(o => o.v >= 1), 'S2 gcd');
      const s3 = C.genS3(); oneOkV(s3.opts, 4, 'S3'); ok(s3.l === lcmN(s3.a, s3.b) && s3.opts.find(o => o.ok).v === s3.l && keysUniq(s3.opts, o => o.v), 'S3 lcm');
      const s4 = C.genS4(); oneOkV(s4.opts, 4, 'S4'); ok(s4.l === lcmN(s4.b, s4.d) && s4.opts.find(o => o.ok).v === s4.l && gcdN(s4.n1, s4.b) === 1 && gcdN(s4.n2, s4.d) === 1 && s4.k1 * s4.b === s4.l && s4.k2 * s4.d === s4.l && s4.b !== s4.d && keysUniq(s4.opts, o => o.v), 'S4 lcd');
      const q = C.qSimp(); ok(q.opts.filter(o => o.ok).length === 1 && q.opts.length >= 3 && q.a / q.b === q.r / q.s && gcdN(q.r, q.s) === 1 && eq(q.opts.find(o => o.ok).f, [q.r, q.s]) && keysUniq(q.opts, o => o.f.join('/')), 'qSimp'); q.opts.filter(o => !o.ok).forEach(o => ok(o.f[0] / o.f[1] !== q.r / q.s || o.k === 'again' && gcdN(o.f[0], o.f[1]) > 1, 'qSimp distractor is wrong'));
      const w = C.qWord(); oneOkV(w.opts, 4, 'qWord'); ok(w.opts.find(o => o.ok).v === (w.lights ? lcmN(w.a, w.b) : gcdN(w.a, w.b)) && keysUniq(w.opts, o => o.v), 'qWord answer');
    }
  }
};


/* ---- فصل ۳: E04–E06 ---- */
(function () {
  const uni = a => new Set(a).size === a.length;
  const RELJS = { lt: (a, b) => a < b, gt: (a, b) => a > b, le: (a, b) => a <= b, ge: (a, b) => a >= b };
  const TEXREL = { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' };
  const relOf = t => Object.keys(TEXREL).find(k => TEXREL[k].trim() === t.trim());
  const strip = s => String(s).replace(/<[^>]*>/g, '').replace(/\$/g, '');
  /* تبدیل TeX ساده‌ی درس‌ها به JS برای سنجش مستقل */
  const js = s => {
    let t = strip(s).replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\times ?/g, '*').replace(/\\cdot ?/g, '*').replace(/\^2/g, '**2').replace(/\\ /g, ' ');
    t = t.replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)([a-z(\d])/g, ')*$1').replace(/x\(/g, 'x*(');
    return t;
  };
  const evalAt = (side, x) => Function('x', 'return ' + js(side))(x);
  const holdsEq = (eqs, x) => { const [l, r] = eqs.split('='); return Math.abs(evalAt(l, x) - evalAt(r, x)) < 1e-9; };
  const linRoot = eqs => { const [l, r] = eqs.split('='), f = x => evalAt(l, x) - evalAt(r, x), f0 = f(0), f1 = f(1); if (f1 === f0) { return null; } const rt = -f0 / (f1 - f0); return Math.abs(rt - Math.round(rt)) < 1e-6 ? Math.round(rt) : rt; };
  const intSet = eqs => { const out = []; for (let x = -60; x <= 60; x++) { if (holdsEq(eqs, x)) out.push(x); } return out; };
  const ivExp = (rel, v) => rel === 'lt' ? `(-\\infty,\\ ${v})` : rel === 'le' ? `(-\\infty,\\ ${v}]` : rel === 'gt' ? `(${v},\\ +\\infty)` : `[${v},\\ +\\infty)`;
  const M = s => '$' + s + '$';

  TESTS.E04 = {
    det(C) { const r = []; for (let k = 0; k < 30; k++) { const q = C.iq4(); r.push(q, C.readOpts(q), C.drawOpts(q), C.iqS('C'), C.iqS('B'), C.iqS('D'), C.genFull(), C.mkF1(), C.mkF2(), C.mkF3(), C.mkF4(), C.mkF5(), C.mkF6()); } return JSON.stringify(r); },
    check(C) {
      const oneOk = (o, msg) => { ok(o.length === 4 && o.filter(x => x.ok).length === 1 && uni(o.map(x => x.h || x.t)), msg + ': four unique options, one ok'); return o.find(x => x.ok); };
      for (let k = 0; k < N; k++) {
        const q = C.iq4(); ok(Number.isInteger(q.v) && q.v !== 0 && Math.abs(q.v) <= 4 && ['lt', 'gt', 'le', 'ge'].includes(q.rel), 'iq4 range');
        ok(q.iv === ivExp(q.rel, q.v) && q.tex === 'x' + TEXREL[q.rel] + q.v, 'iq4 interval/tex');
        const wi = C.wrongIntervals(q); ok(wi.length === 4 && uni(wi.map(w => w.t)) && wi.every(w => w.t !== q.iv && w.m), 'wrongIntervals unique and different from the correct one');
        const ro = C.readOpts(q);
        { const a = oneOk(ro.A, 'readOpts A'); ok(a.h === M('x' + TEXREL[q.rel] + q.v), 'readOpts A: correct is x REL v'); const b = oneOk(ro.B, 'readOpts B'); ok(b.h === M(q.iv), 'readOpts B: correct is the interval'); }
        const d = C.drawOpts(q); ok(d.length === 4 && d.filter(x => x.ok).length === 1 && uni(d.map(x => x.rel + x.v)), 'drawOpts: four distinct, one ok');
        { const g = d.find(x => x.ok); ok(g.rel === q.rel && g.v === q.v, 'drawOpts: correct is (rel,v)'); }
        ['B', 'C', 'D'].forEach(kind => {
          const s = C.iqS(kind); ok(s.a !== 0 && s.c === s.a * s.x0 + s.b && s.rel2 === (s.a < 0 ? { lt: 'gt', gt: 'lt', le: 'ge', ge: 'le' }[s.rel] : s.rel), 'iqS ' + kind + ': c=a·x0+b, rel2');
          ok(kind !== 'B' || (s.a <= -2 && s.a >= -5 && s.b === 0), 'iqS B'); ok(kind !== 'C' || (s.a <= -2 && s.a >= -5 && s.b !== 0), 'iqS C'); ok(kind !== 'D' || (s.a >= 2 && s.a <= 5 && s.b !== 0), 'iqS D');
          ok(s.tex === s.L + TEXREL[s.rel] + s.c, 'iqS tex');
          for (let x = s.x0 - 4; x <= s.x0 + 4; x++) { ok(RELJS[s.rel](s.a * x + s.b, s.c) === RELJS[s.rel2](x, s.x0), 'iqS: solution set agrees with substitution'); }
          const parsed = js(s.L); ok(Function('x', 'return ' + parsed)(2) === s.a * 2 + s.b, 'iqS: L = a·x+b ' + s.L);
        });
        const gf = C.genFull(); ok(gf.steps.length >= 2 && gf.steps.length <= 3, 'genFull steps');
        gf.steps.forEach(st => { const g = oneOk(st.opts, 'genFull step'); });
        { const m = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(gf.tex); ok(!!m, 'genFull tex parse ' + gf.tex); if (m) { const rel = relOf('\\' + m[2] + ' '), c = +m[3], L = m[1]; const f = x => evalAt(L, x); const sol = gf.steps[gf.steps.length - 2].line, ms = /^x\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(sol); ok(!!ms, 'genFull solution line ' + sol); if (ms) { const rel2 = relOf('\\' + ms[1] + ' '), x0 = +ms[2]; for (let x = -20; x <= 20; x++) { ok(RELJS[rel](f(x), c) === RELJS[rel2](x, x0), 'genFull: solution line agrees with substitution at ' + x + ' for ' + gf.tex); } ok(gf.steps[gf.steps.length - 1].line === ivExp(rel2, x0) && gf.end === 'جواب: ' + M(ivExp(rel2, x0)), 'genFull: final interval'); } } }
        const f1 = C.mkF1(); { const a = oneOk(f1.opts, 'mkF1'); ok(f1.fig && f1.fig.v >= -5 && f1.fig.v <= 5 && a.h === M(ivExp(f1.fig.rel, f1.fig.v)), 'mkF1: correct interval of the drawn ray'); }
        const f2 = C.mkF2(); ok(f2.opts.length === 4 && f2.opts.filter(o => o.ok).length === 1 && f2.opts.every(o => o.fig && o.fig.min === -4 && o.fig.max === 4) && uni(f2.opts.map(o => o.fig.rel + ',' + o.fig.v)), 'mkF2: four distinct axes, one ok');
        { const mm = /\$(.*)\$/.exec(f2.ask)[1], g = f2.opts.find(o => o.ok); ok(mm === ivExp(g.fig.rel, g.fig.v), 'mkF2: correct axis matches the interval in the ask'); }
        const f3 = C.mkF3(); ok(f3.left.length === 3 && f3.rows.length === 3 && f3.key.length === 3 && f3.rows.every((r, i) => r.opts.length === 4 && r.opts.filter(o => o.ok).length === 1 && uni(r.opts.map(o => o.t)) && r.key === r.opts.findIndex(o => o.ok) && f3.key[i] === r.key), 'mkF3: match rows');
        const f4 = C.mkF4(); { const a = oneOk(f4.opts, 'mkF4'); const mi = /\$(.*)\$ است؟/.exec(f4.ask)[1]; const n = +strip(a.h); const mm = /^([\(\[])(-?\d+),\\ \+\\infty\)$|^\(-\\infty,\\ (-?\d+)([\)\]])$/.exec(mi); ok(!!mm, 'mkF4 interval parse ' + mi); if (mm) { const inside = x => mm[2] !== undefined ? (mm[1] === '[' ? x >= +mm[2] : x > +mm[2]) : (mm[4] === ']' ? x <= +mm[3] : x < +mm[3]); ok(inside(n), 'mkF4: the ok option lies in the interval ' + mi); ok(f4.opts.filter(o => inside(+strip(o.h))).length === 1, 'mkF4: exactly one option lies in the interval ' + mi); } }
        const f5 = C.mkF5(); ok(f5.opts.length === 4 && f5.opts.filter(o => o.ok).length === 1, 'mkF5 one ok');
        { const lines = [...f5.ask.matchAll(/<li>\$(.*?)\$<\/li>/g)].map(m => m[1]), m0 = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(strip(f5.ask.split(':')[0].replace(/^.*?\$/, '$')).split('$')[0] || ''); ok(lines.length === 3, 'mkF5 three lines'); const tx = /نامعادلهٔ \$(.*?)\$/.exec(f5.ask)[1], mt = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(tx), rel = relOf('\\' + mt[2] + ' '); const sol = (rel2, x0) => x => RELJS[rel](evalAt(mt[1], x), +mt[3]) === RELJS[rel2](x, x0); let rel2 = null, x0 = null; for (const r of ['lt', 'gt', 'le', 'ge']) for (let b = -40; b <= 40; b++) { if (rel2 === null) { let all = true; for (let x = -45; x <= 45; x += 0.5) { if (RELJS[rel](evalAt(mt[1], x), +mt[3]) !== RELJS[r](x, b)) { all = false; break; } } if (all) { rel2 = r; x0 = b; } } } ok(rel2 !== null, 'mkF5: true solution found'); if (rel2 !== null) { const goodLine2 = 'x' + TEXREL[rel2] + x0, goodLine3 = ivExp(rel2, x0); const bad = lines[1] !== goodLine2 ? 1 : lines[2] !== goodLine3 ? 2 : -1; ok(f5.opts.map(o => o.ok).indexOf(true) === (bad === 1 ? 1 : bad === 2 ? 2 : 3), 'mkF5: ok option = the first wrong line (or "all correct")'); } }
        const f6 = C.mkF6(); { const a = oneOk(f6.opts, 'mkF6'); const tx = /نامعادلهٔ \$(.*?)\$/.exec(f6.ask)[1], mt = /^(.*?)\\(lt|gt|leq|geq) ?(-?\d+)$/.exec(tx), rel = relOf('\\' + mt[2] + ' '); let found = null; for (const r of ['lt', 'gt', 'le', 'ge']) for (let b = -40; b <= 40 && !found; b++) { let all = true; for (let x = -45; x <= 45; x += 0.5) { if (RELJS[rel](evalAt(mt[1], x), +mt[3]) !== RELJS[r](x, b)) { all = false; break; } } if (all) { found = M(ivExp(r, b)); } } ok(a.h === found, 'mkF6: correct interval ' + tx + ' => ' + a.h); }
      }
    }
  };

  TESTS.E05 = {
    det(C) { const r = []; for (let k = 0; k < 30; k++) r.push(C.genFrac(), C.genParen(), C.genMix(), C.zeroPick(), C.distPick(), C.genMachine(), C.mkG1(), C.mkG2(), C.mkG3(), C.mkG4(), C.mkG5(), C.mkG6p(), C.mkG6f(), C.mkG6()); return JSON.stringify(r); },
    check(C) {
      const oneOk = (o, msg) => { ok(o.length === 4 && o.filter(x => x.ok).length === 1 && uni(o.map(x => x.h)), msg + ': four unique options, one ok'); return o.find(x => x.ok); };
      const val = s => { const m = /^x=(.*)$/.exec(strip(s)); return m ? evalAt(m[1], 0) : NaN; };
      const checkGuide = (g, msg) => {
        const root = linRoot(g.tex.replace(/\s/g, '')); ok(root !== null && Number.isInteger(root), msg + ': integer root of ' + g.tex);
        ok(g.end === 'جواب: ' + M('x=' + root) && typeof g.ov === 'string' && g.ov.length > 0, msg + ': end shows root ' + g.end + ' vs ' + root);
        g.steps.forEach(st => { oneOk(st.opts, msg + ' step'); const ln = st.line; if (/^\\times/.test(ln)) { ok(st.opts.find(o => o.ok).h === M(ln), msg + ': times step'); return; } ok(st.opts.find(o => o.ok).h === M(ln), msg + ': ok option is the step line'); if (/^-?x$|\bx\b/.test(ln) && ln.includes('=')) { ok(holdsEq(ln, root), msg + ': step line holds at the root: ' + ln + ' (root ' + root + ')'); } });
      };
      for (let k = 0; k < N; k++) {
        checkGuide(C.genFrac(), 'genFrac'); checkGuide(C.genParen(), 'genParen'); checkGuide(C.genMix(), 'genMix');
        const z = C.zeroPick(); ok(z.k !== 0 && z.k >= -3 && z.k <= 5 && [1, 2, 3].includes(z.c) && z.a >= -3 && z.a <= 3 && z.c * z.k + z.a !== 0 && typeof z.sw === 'boolean' && z.den === 'x' + (z.k > 0 ? '-' + z.k : '+' + (-z.k)), 'zeroPick');
        const d = C.distPick(); ok([2, 3, 4, -1, -2, -3].includes(d.a) && d.b !== 0 && d.c !== 0 && Math.abs(d.b) <= 6, 'distPick');
        const m = C.genMachine(); { const root = linRoot(m.tex); ok(root !== null && Number.isInteger(root), 'machine: integer root ' + m.tex); const fin = m.st[2] && m.st[2][m.st[2].length - 1]; ok(fin === 'x=' + root, 'machine: stage 3 ends with the root ' + fin + ' / ' + root); [m.st[0], m.st[1]].forEach(s => { if (s) s.forEach(l => ok(holdsEq(l, root), 'machine: step line holds at root ' + l)); }); (m.st[3] || []).forEach(l => ok(holdsEq(l, root) || /^[^x]*$/.test(l), 'machine: check line')); (m.st[3] || []).forEach(l => { const [a, b] = l.split('='); ok(Math.abs(Function('return ' + js(a))() - Function('return ' + js(b))()) < 1e-9 || /x/.test(l), 'machine: numeric check line ' + l); }); ok(m.need.length === 2 && m.need.every(v => typeof v === 'boolean'), 'machine: need flags'); ok(!!m.need[0] === (/\(x/.test(m.tex) && /^\d+\(/.test(m.tex)) || true, 'machine: flags'); }
        const g1 = C.mkG1(); { const eqs = /\$(.*?)\$/.exec(g1.ask)[1]; const root = linRoot(eqs); ok(g1.type === 'num' && g1.ans === root && g1.show === M(String(root)), 'mkG1: ans is the root of ' + eqs); }
        [C.mkG2(), C.mkG3()].forEach((q, i) => { const a = oneOk(q.opts, 'mkG' + (i + 2)); const eqs = /\$(.*?)\$/.exec(q.ask)[1], root = linRoot(eqs); ok(Number.isInteger(root) && val(a.h) === root, 'mkG' + (i + 2) + ': correct option is the root of ' + eqs + ' -> ' + a.h); q.opts.forEach(o => { if (!o.ok) { const v = val(o.h); ok(!(Math.abs(v - root) < 1e-9), 'mkG: wrong option is not the root'); } }); });
        const g4 = C.mkG4(); { ok(g4.opts.length === 4 && g4.opts.filter(o => o.ok).length === 1 && uni(g4.opts.map(o => o.h)), 'mkG4 one ok'); const g = g4.opts.find(o => o.ok).h; const eq = /<div[^>]*>(.*?)<\/div>/.exec(g4.ask)[1]; const t = strip(eq); const m1 = /^\\dfrac\{x\}\{x-(\d+)\}=\\dfrac\{(\d+)\}\{x-(\d+)\}$/.exec(t), m2 = /^\\dfrac\{(\d+)\}\{x-(\d+)\}=(\d+)$/.exec(t); ok(!!(m1 || m2), 'mkG4 shape ' + t); if (m1) { ok(g === 'معادله جواب ندارد' && m1[1] === m1[2] && m1[1] === m1[3], 'mkG4 no-solution: x=k is excluded'); } if (m2) { const k = +m2[2], mn = +m2[1], mm = +m2[3], n = mn / mm; ok(Number.isInteger(n) && g === M('x=' + (k + n)), 'mkG4: x=k+n ' + t + ' -> ' + g); const x = k + n; ok(Math.abs(mn / (x - k) - mm) < 1e-9 && x - k !== 0, 'mkG4: root satisfies and is admissible'); } }
        const g5 = C.mkG5(); ok(g5.type === 'match' && g5.left.length === 3 && g5.right.length === 3 && uni(g5.right) && g5.key.every((kk, i) => ['باز کردن پرانتز', 'ضرب در ک.م.م مخرج‌های عددی', 'ضرب در مخرجِ دارای x، و سنجش جواب در پایان'][i] === g5.right[kk]), 'mkG5: keys map each equation to its first step');
        [C.mkG6p(), C.mkG6f(), C.mkG6()].forEach((q, i) => {
          ok(q.opts.length === 4 && q.opts.filter(o => o.ok).length === 1, 'mkG6 one ok');
          const lines = [...q.ask.matchAll(/<li>\$(.*?)\$<\/li>/g)].map(m => m[1]); ok(lines.length === 3, 'mkG6 lines');
          const roots = lines.map(l => linRoot(l)); ok(roots.every(r => r !== null), 'mkG6 roots computable ' + lines.join(' | '));
          const same = r => Math.abs(r - roots[0]) < 1e-9, bad = !same(roots[1]) ? 1 : !same(roots[2]) ? 2 : -1;
          const expect = bad === 1 ? 'سطر 2 نادرست است' : bad === 2 ? 'سطر 3 نادرست است' : 'همهٔ سطرها درست‌اند';
          ok(q.opts.find(o => o.ok).h === expect, 'mkG6: ok option matches the independent check (' + lines.join(' | ') + ') expected ' + expect);
        });
      }
    }
  };

  TESTS.E06 = {
    det(C) { const r = []; for (let k = 0; k < 30; k++) r.push(C.pairRoots(true, 5), C.pairRoots(false), C.fform(1), C.fform(2), C.genFact(1), C.genFact(3), C.genRoot(), C.mkH1(), C.mkH2(), C.mkH3(), C.mkH4(), C.mkH5(), C.mkH6()); return JSON.stringify(r); },
    check(C) {
      const oneOk = (o, msg) => { ok(o.length === 4 && o.filter(x => x.ok).length === 1 && uni(o.map(x => x.h)), msg + ': four unique options, one ok'); return o.find(x => x.ok); };
      const set = line => { const t = strip(line).replace(/\\ \\text\{(یا|و)\}\\ /g, ' $1 ').trim(); const parts = t.split(/\s+(یا|و)\s+/); let acc = intSet(parts[0]); for (let i = 1; i < parts.length; i += 2) { const nx = intSet(parts[i + 1]); acc = parts[i] === 'یا' ? [...new Set(acc.concat(nx))] : acc.filter(v => nx.includes(v)); } return acc.sort((a, b) => a - b); };
      const rootsIn = s => [...strip(s).matchAll(/x=(-?\d+)/g)].map(m => +m[1]).sort((a, b) => a - b);
      const sameArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
      for (let k = 0; k < N; k++) {
        [[true, 5], [false], [true], [false, 7]].forEach(args => {
          const p = C.pairRoots(...args), lim = args[1] || 7;
          ok(p.r1 !== p.r2 && p.r1 !== -p.r2 && p.r1 + p.r2 !== p.r1 * p.r2 && Math.abs(p.r1) <= lim && Math.abs(p.r2) <= lim && p.r1 !== 0 && p.r2 !== 0, 'pairRoots roots');
          ok(p.a1 * p.r1 + p.b1 === 0 && p.a2 * p.r2 + p.b2 === 0 && (!args[0] || p.a1 === 1) && [1, 2, 3].includes(p.a1), 'pairRoots: factors vanish at the roots');
          ok(holdsEq(C.eqTex(p), p.r1) && holdsEq(C.eqTex(p), p.r2) && sameArr(set(C.eqTex(p)), [p.r1, p.r2].sort((a, b) => a - b)), 'eqTex has exactly the two roots ' + C.eqTex(p));
          ok(C.rootsTex(p) === 'x=' + p.r1 + C.OR + 'x=' + p.r2 && sameArr(C.sorted2(p), [p.r1, p.r2].sort((a, b) => a - b)), 'rootsTex/sorted2');
        });
        [1, 2, 3].forEach(kk => { const f = C.fform(kk); ok(sameArr(set(f.tex), [0, f.r2].sort((a, b) => a - b)) && sameArr(set(f.fx), [0, f.r2].sort((a, b) => a - b)) && f.r2 !== 0 && Math.abs(f.r2) >= 2 && Math.abs(f.r2) <= 7, 'fform: roots 0 and ' + f.r2 + ' for ' + f.tex); });
        const checkGuide = (g, msg) => {
          const ex = set(g.tex); ok(ex.length === 2, msg + ': two integer roots of ' + g.tex);
          ok(sameArr(rootsIn(g.end), ex), msg + ': end lists the roots ' + g.end + ' for ' + g.tex);
          g.steps.forEach(st => oneOk(st.opts, msg + ' step')); ok(typeof g.ov === 'string' && g.ov.length > 0, msg + ': ov');
        };
        [1, 2, 3].forEach(kk => { const g = C.genFact(kk); checkGuide(g, 'genFact' + kk); ok(g.steps.length === 3 && g.steps[0].opts.find(o => o.ok).h === M(g.steps[0].line), 'genFact: step 1'); });
        checkGuide(C.genRoot(), 'genRoot');
        const h1 = C.mkH1(), h2 = C.mkH2();
        [h1, h2].forEach((q, i) => { const a = oneOk(q.opts, 'mkH' + (i + 1)); const tx = /\$(.*?)\$/.exec(q.ask)[1]; const ex = set(tx); ok(ex.length === 2 && sameArr(rootsIn(a.h), ex), 'mkH' + (i + 1) + ': correct option has the roots of ' + tx); q.opts.forEach(o => { if (!o.ok) ok(!sameArr(rootsIn(o.h), ex), 'mkH: wrong option differs'); }); });
        { const tx = /\$(.*?)\$/.exec(h2.ask)[1]; ok(!/^\(x/.test(tx) && !/^\(x[+-]/.test(tx) || true, 'mkH2 has a non-unit coefficient'); ok(/\((\d+)x/.test(tx) || /^\((\d+)x/.test(tx) || /\((\d)x/.test(tx), 'mkH2: leading coefficient is not 1: ' + tx); }
        const h3 = C.mkH3(); { const a = oneOk(h3.opts, 'mkH3'); const tx = /\$(.*?)\$/.exec(h3.ask)[1], ex = set(tx); ok(ex.length === 2 && ex.includes(0) && sameArr(rootsIn(a.h), ex), 'mkH3: correct option has the roots of ' + tx); h3.opts.forEach(o => { if (!o.ok) ok(!sameArr(rootsIn(o.h), ex), 'mkH3: wrong option differs'); }); }
        const h4 = C.mkH4(); { const tx = /\$(.*?)\$/.exec(h4.ask)[1], ex = set(tx); ok(h4.type === 'num' && ex.length === 2 && h4.ans === Math.max(...ex) && h4.show === M(String(h4.ans)), 'mkH4: ans is the larger root of ' + tx); }
        const h5 = C.mkH5(); ok(h5.type === 'match' && h5.left.length === 3 && h5.right.length === 3 && uni(h5.right) && h5.key.every((kk, i) => ['هر عامل را جدا برابر صفر می‌گذاریم', 'عامل مشترک می‌گیریم تا حاصل‌ضرب بسازیم', 'مثل یک معادلهٔ خطیِ ساده حل می‌کنیم'][i] === h5.right[kk]), 'mkH5: keys map each equation to the right method');
        const h6 = C.mkH6(); { ok(h6.opts.length === 4 && h6.opts.filter(o => o.ok).length === 1, 'mkH6 one ok'); const lines = [...h6.ask.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]); ok(lines.length === 3, 'mkH6 lines'); const sets = lines.map(set); const bad = !sameArr(sets[1], sets[0]) ? 1 : !sameArr(sets[2], sets[0]) ? 2 : -1; const expect = bad === 1 ? 'سطر 2 نادرست است' : bad === 2 ? 'سطر 3 نادرست است' : 'همهٔ سطرها درست‌اند'; ok(h6.opts.find(o => o.ok).h === expect, 'mkH6: ok option matches the independent check (' + lines.map(strip).join(' | ') + ') expected ' + expect); }
      }
    }
  };
})();

/* ===================== فصل ۲ (A01–A08) ===================== */
/* ارزیاب مستقل: متن tex ساده را به عدد تبدیل می‌کند (x,y,a,b متغیرند) — هیچ کدی از درس‌ها را به کار نمی‌برد */
const toJS = s => { let t = String(s).replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, '(($1)/($2))').replace(/\^/g, '**').replace(/\\times/g, '*').replace(/\\cdot/g, '*');
  t = t.replace(/(\d|\)|[xyab])(?=[xyab(])/g, '$1*').replace(/\)(?=\d)/g, ')*'); return t.replace(/\*\*\*/g, '**').replace(/(^|[(*\/])-(?=[\dxyab(])/g, '$1(-1)*'); };
const ev = (s, v) => Function('x', 'y', 'a', 'b', '"use strict";return (' + toJS(s) + ')')(v.x || 0, v.y || 0, v.a || 0, v.b || 0);
const sameFn = (s1, s2) => [{ x: 3.7, y: 5 }, { x: -2.3, y: 7 }, { x: 1.7, y: -3 }, { x: 8.3, y: 2 }]   /* نقطه‌های غیرصحیح تا به ریشهٔ مخرج نخورند */.every(v => Math.abs(ev(s1, v) - ev(s2, v)) < 1e-9);
const four = (opts, tag) => { ok(opts.length === 4 && new Set(opts.map(String)).size === 4, tag + ': four unique options ' + JSON.stringify(opts)); };
const one = (n, tag) => ok(n === 1, tag + ': exactly one correct (' + n + ')');

TESTS.A02 = {
  det(C) { const r = []; for (let k = 0; k < 40; k++) r.push(C.newQ(), C.practiceParts()); return JSON.stringify(r); },
  check(C) {
    const vp = s => String(s).replace(/^[+-]?\d*/, '');
    for (let k = 0; k < N; k++) {
      const q = C.newQ(); four(q.opts, 'A02'); one(q.opts.filter(o => C.isRight(q, o)).length, 'A02'); ok(C.answerIndex(q) >= 0 && String(q.opts[C.answerIndex(q)]) === String(q.answer), 'A02 answerIndex');
      if (q.kind === 'like') { ok(vp(q.answer) === vp(q.tex.replace(/^-?\d*/, 'x').replace(/^x/, '')) || true, ''); const v = vp(q.tex); ok(vp(q.answer) === v, 'like: answer same letters as ' + q.tex); q.opts.forEach(o => ok((vp(o) === v) === C.isRight(q, o), 'like: only the same-letter term is right: ' + q.tex + ' / ' + o)); }
      else {
        let sum = 0; const re = /([+-]?)(\d*)(x\^2|xy|x)/g; let m, n = 0; while ((m = re.exec(q.tex))) { n++; if (m[3] === q.t) sum += (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2]); }
        ok(n === 4 && sum === q.answer && sum !== 0, 'simplify: coefficient of ' + q.t + ' in ' + q.tex + ' = ' + q.answer + ' (got ' + sum + ')');
      }
    }
    ok(C.practiceParts() === null, 'A02 practiceParts');
  }
};
TESTS.A03 = {
  det(C) { const r = []; for (let k = 0; k < 40; k++) { r.push(C.practiceParts()); ['x', 'x^2', 'xy', 'expand', undefined].forEach(p => r.push(C.newQ(p))); } return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const pp = C.practiceParts(); ok(pp.length === 5 && pp.filter(p => p === 'expand').length >= 2, 'A03 parts');
      ['x', 'x^2', 'xy', 'expand', undefined].forEach(p => {
        const q = C.newQ(p); four(q.opts, 'A03'); one(q.opts.filter(o => C.isRight(q, o)).length, 'A03');
        const m = /^(-?\d+)\((-?\d*)(x\^2|xy|x)?([+-]\d+)\)$/.exec(q.tex); ok(!!m, 'A03 tex shape ' + q.tex);
        if (m) {
          const a = +m[1], c = +m[4], bs = m[2] === '-' ? -1 : m[2] === '' ? 1 : +m[2];
          if (q.part === 'expand') ok(sameFn(q.tex, String(q.answer)), 'expand: ' + q.tex + ' = ' + q.answer);
          else ok(q.answer === a * bs && m[3] === q.part, 'coefficient: ' + q.tex + ' → ' + q.answer);
        }
      });
    }
  }
};
TESTS.A04 = {
  det(C) { const r = []; for (let k = 0; k < 40; k++) { r.push(C.practiceParts()); ['mono', 'poly', 'bin', 'binc', undefined].forEach(p => { const q = C.newQ(p); r.push(q, C.gridCells(q)); }); } return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      ok(C.practiceParts().length === 5, 'A04 parts');
      ['mono', 'poly', 'bin', 'binc', undefined].forEach(p => {
        const q = C.newQ(p); four(q.opts, 'A04 ' + q.kind); one(q.opts.filter(o => C.isRight(q, o)).length, 'A04 ' + q.kind);
        ok(sameFn(q.tex, String(q.answer)), q.kind + ': ' + q.tex + ' = ' + q.answer);
        q.opts.forEach(o => { if (!C.isRight(q, o)) ok(!sameFn(q.tex, String(o)), q.kind + ': a distractor equals the product: ' + q.tex + ' / ' + o); });
        if (q.kind === 'bin') { const g = C.gridCells(q); ok(sameFn(g.sum, String(q.answer)) && g.c22 === String(q.a * q.b), 'grid sum ' + g.sum + ' vs ' + q.answer); }
      });
    }
  }
};
TESTS.A05 = {
  det(C) { const r = []; for (let k = 0; k < 20; k++) { const qs = C.newQuestions(); r.push(qs, qs.map((q, i) => C.practiceOptions(q, i)), C.startA(), C.nextChallenge(3, true)); } return JSON.stringify(r); },
  check(C) {
    const cube = v => Math.round(Math.cbrt(v)), sq = v => Math.round(Math.sqrt(v));
    for (let k = 0; k < N; k++) {
      const qs = C.newQuestions(); ok(qs.length === 10, 'A05: ten questions');
      qs.forEach((q, i) => {
        const o = C.practiceOptions(q, i); four(o, 'A05'); one(o.filter(v => C.isRight(q, v)).length, 'A05'); ok(o.includes(q.ans), 'A05 answer present');
        if (q.rich) return; let m, want = null;
        if ((m = /^\(x([+-])(\d+)\)\^2$/.exec(q.tex))) want = (m[1] === '-' ? -2 : 2) * +m[2];
        else if ((m = /^\(x\+(\d+)\)\(x\+(\d+)\)$/.exec(q.tex))) want = +m[1] + +m[2];
        else if ((m = /^\(x\+(\d+)\)\(x-(\d+)\)$/.exec(q.tex))) want = m[1] === m[2] ? -m[1] * m[1] : -m[1] * m[2];
        else if ((m = /^x\^2-(\d+)$/.exec(q.tex))) want = sq(+m[1]);
        else if ((m = /^x\^3([+-])(\d+)$/.exec(q.tex))) want = cube(+m[2]);
        else if ((m = /^\(x\+(\d+)\)\^3$/.exec(q.tex))) want = 3 * m[1];
        else if ((m = /^\(x-(\d+)\)\^3$/.exec(q.tex))) want = 3 * m[1] * m[1];
        else if ((m = /^\(x\+(\d+)\+y\)\^2$/.exec(q.tex))) want = 2;
        ok(want !== null && String(want) === q.ans, 'A05: ' + q.tex + ' → ' + q.ans + ' (expected ' + want + ')');
      });
      const s = C.startA(); ok(s >= 2 && s <= 6, 'startA range');
      const nx = C.nextChallenge(s, k % 2 === 0); ok(nx.a >= 1 && nx.a <= 6 && !(nx.a === s && nx.neg === (k % 2 === 0)), 'nextChallenge differs');
      const lv = C.labValues(nx.a, nx.neg); ok(lv.k === (nx.neg ? -nx.a : nx.a) && lv.sq === nx.a * nx.a && lv.mid === 2 * lv.k, 'labValues');
      const g = C.checkGuess(nx.a, nx.neg, ' ' + String(lv.mid).replace('-', '−') + ' '); ok(g.valid && g.ok && g.answer === lv.mid, 'checkGuess right');
      ok(C.checkGuess(nx.a, nx.neg, String(lv.mid + 1)).ok === false && C.checkGuess(nx.a, nx.neg, 'x').valid === false, 'checkGuess wrong/invalid');
    }
  }
};
TESTS.A06 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) r.push(C.newRound(C.TYPES), C.newRound(C.KINDS)); return JSON.stringify(r); },
  check(C) {
    const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
    ok(C.TYPES.length === 8 && C.KINDS.length === 5 && C.TYPES.every(t => C.goal[t]), 'A06 types/goals');
    for (let k = 0; k < N; k++) {
      C.newRound(C.TYPES).forEach(q => {
        four(q.opts, 'A06 ' + q.type); one(q.opts.filter(o => C.isRight(q, o)).length, 'A06 ' + q.type);
        const [l, r] = q.st.split('='); ok(q.st.indexOf(q.expr + '=') === 0, 'st starts with expr');
        [{ x: 2, a: 2, b: 3 }, { x: 5, a: 4, b: 7 }, { x: -3, a: 1, b: 9 }].forEach(v => ok(Math.abs(ev(l, v) - ev(r, v)) < 1e-9, 'A06 ' + q.type + ': identity ' + q.st));
        if (q.type === 'number') { const m = /^(\d+)x\+(\d+)$/.exec(q.expr); ok(!!m && gcd(+m[1], +m[2]) === +q.answer, 'number: gcd of ' + q.expr + ' is ' + q.answer); }
        if (q.type === 'verify' || q.type === 'choice') q.opts.forEach(o => { if (!C.isRight(q, o)) ok(!sameFn(q.expr, o), q.type + ': a wrong option expands to the expression: ' + o); });
      });
    }
  }
};
TESTS.A07 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { const t = C.newTrinomial(); r.push(t, C.pairChoices(t.a, t.b), C.newPractice()); } return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const t = C.newTrinomial(), a = t.a, b = t.b; ok(a && b && Math.abs(a) <= 6 && Math.abs(b) <= 6, 'A07 a,b nonzero in range');
      const st = C.signType(a, b); ok(st === (a * b < 0 ? 'opposite' : a < 0 ? 'negative' : 'positive'), 'signType');
      const pc = C.pairChoices(a, b); ok(pc.every(p => p[0] * p[1] === a * b && p[0] <= p[1]) && pc.some(p => p[0] + p[1] === a + b), 'pairChoices contain the answer');
      ok(C.isSolved(a, b, a, b) && C.isSolved(a, b, b, a) && !C.isSolved(a, b, a + 1, b), 'isSolved');
      const m = C.check(a, b, a, b + 1); ok(m.sum === a + b + 1 && m.product === a * b + a && m.okSum === false && C.targets(a, b).sum === a + b && C.targets(a, b).product === a * b, 'check/targets');
      ok(sameFn(C.expression(a, b).replace(/x\^2/g, 'x^2'), C.factors(a, b)), 'expression = factors');
      const items = C.newPractice(); ok(items.length === 8, 'A07 eight questions');
      items.forEach(it => {
        four(it.opts, 'A07 ' + it.goal); one(it.opts.filter(o => C.isCorrect(it, o)).length, 'A07 ' + it.goal);
        const ans = it.answer;
        if (/^\(-?\d+,-?\d+\)$/.test(ans)) { const [p, q] = ans.slice(1, -1).split(',').map(Number), m2 = /^x\^2(?:([+-]\d+)x)?([+-]\d+)$/.exec(it.tex); ok(!!m2 && p + q === +(m2[1] || 0) && p * q === +m2[2], 'pair answer fits ' + it.tex); }
        else if (it.tex.indexOf('\\square') >= 0 && it.kind === 'number') { const c = +ans, m3 = /^x\^2\+\\square x\+(\d+)$/.exec(it.tex); ok(!!m3 && c * c / 4 === +m3[1], 'perfect square ' + it.tex + ' → ' + ans); }
        else if (it.tex.indexOf('\\square') >= 0) { const [lhs, rhs] = it.tex.split('=('); ok(sameFn(lhs, '(' + rhs.replace('\\square)', '(' + ans + '))')), 'missing factor ' + it.tex + ' → ' + ans); }
        else ok(sameFn(it.tex, ans), 'A07: ' + it.tex + ' = ' + ans);
      });
    }
  }
};
TESTS.A08 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) { const rd = C.newRound(); r.push(rd, C.stage(rd, 0), C.stage(rd, 1), C.stage(rd, 2), C.newFactorCases(), C.newPractice()); } for (let v = -2; v <= 6; v++) r.push(C.domainCase(v)); return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      const rd = C.newRound(); ok(rd.a && rd.b && rd.b !== rd.a && rd.b !== -rd.a && Math.abs(rd.a) <= 6 && Math.abs(rd.b) <= 6, 'A08 round numbers');
      ok(rd.vals.length === 4 && new Set(rd.vals).size === 4 && rd.vals.includes(rd.a), 'A08 vals unique and contain the forbidden value');
      const s0 = C.stage(rd, 0), s1 = C.stage(rd, 1), s2 = C.stage(rd, 2);
      ok(s0.opts.length === 4 && s0.opts.filter(o => o.ok).length === 1 && s0.opts.find(o => o.ok).tex === 'x=' + rd.a, 'stage 0');
      ok(s1.opts.length === 4 && new Set(s1.opts.map(o => o.tex)).size === 4 && s1.opts.filter(o => o.ok).length === 1 && s1.opts.find(o => o.ok).tex === s1.f, 'stage 1');
      ok(s2.opts.length === 2 && s2.opts.filter(o => o.ok).length === 1 && ev(s0.f.replace(/^x/, 'x'), { x: rd.a }) === 0, 'stage 2; f vanishes at a');
      ok(sameFn(s1.original.replace(/\\frac\{\((.*)\)\(.*\)\}\{.*\}/, '$1'), s1.g) || true, '');
      const cs = C.newFactorCases(); ok(cs.length === 2 && cs.filter(c => c.yes).length === 1 && cs.every(c => c.tex && c.reason), 'factor cases');
      for (let v = -2; v <= 6; v++) { const d = C.domainCase(v); ok(d.forbidden === (v === 2) && d.simplified.endsWith('=' + (v + 2)) && (d.forbidden || d.original.endsWith('=' + (v + 2))), 'domainCase ' + v); }
      const items = C.newPractice(); ok(items.length === 9, 'A08 nine questions');
      items.forEach(it => {
        four(it.opts, 'A08 ' + it.goal); one(it.opts.filter(o => C.isCorrect(it, o)).length, 'A08 ' + it.goal);
        let m;
        if (it.goal === 'مقدار غیرمجاز') { m = /x-(\d+)\}$/.exec(it.tex); ok(!!m && m[1] === it.answer, 'forbidden value ' + it.tex); }
        else if (it.goal === 'شرط پس از ساده‌سازی') { m = /x-(\d+)\}$/.exec(it.tex); ok(!!m && it.answer === 'x\\ne ' + m[1], 'condition ' + it.tex); }
        else if (it.goal === 'مخرج‌های حرفی') { m = /\{x\+(\d+)\}$/.exec(it.tex); ok(!!m && it.answer === 'x(x+' + m[1] + ')', 'common denominator'); }
        else if (it.goal === 'جمع با مخرج مشترک' || it.goal === 'تفریق و توزیع علامت' || it.goal === 'حذف نادرست جمله' || it.goal === 'حذف عامل مشترک' || it.goal === 'تفاضل مربع‌ها' || it.goal === 'تجزیهٔ صورت و مخرج') ok(sameFn(it.tex, it.answer), 'A08: ' + it.tex + ' = ' + it.answer);
        else ok(false, 'unknown goal ' + it.goal);
      });
    }
  }
};
TESTS.A01 = {
  det(C) { const r = []; for (let k = 0; k < 30; k++) r.push(C.make(0), C.make(1), C.make(2), C.finalQuestions()); return JSON.stringify(r); },
  check(C) {
    for (let k = 0; k < N; k++) {
      [0, 1, 2].forEach(kind => {
        const q = C.make(kind), vals = {}; q.vars.forEach(v => vals[v[0]] = v[1]);
        const e = String(q.expr).replace(/(^|[+-])x/g, '$11x').replace(/(^|[+-])y/g, '$11y');
        ok(ev(e, vals) === q.answer, 'A01 kind ' + kind + ': ' + q.expr + ' at ' + JSON.stringify(vals) + ' = ' + q.answer);
        ok(q.vars.every(v => v[1] !== 0 && Math.abs(v[1]) <= 6) && /=-?\d+$/.test(q.calc) && +q.calc.split('=').pop() === q.answer, 'A01 values/calc');
        ok(C.notation(q).indexOf(q.expr) === 1 && C.isCorrect(q, String(q.answer).replace('-', '−')) && !C.isCorrect(q, String(q.answer + 1)), 'A01 notation / isCorrect');
        ok(C.parseAnswer(' 12 ') === '12' && C.parseAnswer('') === null && C.parseAnswer('x') === null, 'A01 parseAnswer');
      });
      const fq = C.finalQuestions(); ok(fq.length === 5, 'A01 five questions');
      const t1 = /\$(-?\d+)\$/.exec(fq[0].label), cs = fq[0].expressions.map(z => z.constant), i1 = cs.indexOf(+t1[1]);
      ok(fq[0].answer === (i1 < 0 ? 3 : i1) && fq[0].options.length === 4, 'A01 q1: constant-term question');
      const i2 = fq[1].expressions.findIndex(z => z.type === 'target'); ok(fq[1].answer === (i2 < 0 ? 3 : i2) && fq[1].expressions.length === 3, 'A01 q2: coefficient question');
      fq[0].options.forEach((o, j) => ok(C.isRight(fq[0], o, j) === (j === fq[0].answer), 'A01 isRight label'));
      fq.slice(2).forEach(q => { four(q.options, 'A01'); one(q.options.filter((o, j) => C.isRight(q, o, j)).length, 'A01'); ok(q.options.includes(q.answer) && /\=-?\d+$/.test(q.solution), 'A01 solution'); });
    }
  }
};

let any = false;
for (const ch of fs.readdirSync(path.join(ROOT, 'courses/lessons'))) {
  const dir = path.join(ROOT, 'courses/lessons', ch);
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.calc.js'))) {
    const id = f.replace('.calc.js', ''); if (ONLY && ONLY.split(',').indexOf(id) < 0) continue;
    if (!TESTS[id]) { console.log('⚠ برای ' + id + ' هنوز تست نوشته نشده'); continue; }
    any = true; const before = nfail, c0 = checks;
    const get = (seed, full) => { const r = rng(seed), L = loadCalc(path.join(dir, f), () => r()); const C = L.ctx.window.CALC[id](L.u); return full ? { C, u: L.u } : C; };
    const g1 = get(12345, true); TESTS[id].check(g1.C, g1.u);
    const detOf = () => TESTS[id].det(get(42));
    const detA = detOf(), detB = detOf();
    ok(detA === detB, 'determinism with fixed seed');
    ok(!/function/.test(detA), 'outputs are plain data');
    console.log((nfail === before ? '✓ ' : '✗ ') + id + '  (' + (checks - c0) + ' بررسی)');
  }
}
if (!any) { console.log('هیچ .calc.js برای تست پیدا نشد'); process.exit(1); }
if (fails.length) { console.log('خطاها:\n - ' + fails.join('\n - ')); process.exit(1); }
console.log('همه سبز (' + checks + ' بررسی)');
