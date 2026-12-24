/* محاسبهٔ درس E03 (نامعادلهٔ خطی و تغییر جهت علامت) — توابع خالص، بدون DOM.
   ورودی/خروجی فقط داده‌های ساده است (عدد، متن، آرایه، آبجکت). تصادفی‌بودن فقط از u.R و u.shuffle (و Math.random زیر آن‌ها) می‌آید.
   u: { R, M, shuffle, mc } از shared/core/utils.js (K0._u). */
window.CALC = window.CALC || {};
window.CALC.E03 = function (u) {
    var R = u.R, shuffle = u.shuffle, mc = u.mc;
    var choose = function (a) { return a[R(0, a.length - 1)]; };
    var nz = function (a, b) { var v = 0; while (v === 0) { v = R(a, b); } return v; };
    var sgn = function (n) { return n < 0 ? '-' + (-n) : '+' + n; };
    var coef = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
    var ax = function (a) { return coef(a) + 'x'; };
    var lin = function (a, b) { var s = ax(a); if (b > 0) { s += '+' + b; } else if (b < 0) { s += '-' + (-b); } return s; };
    var fm = function (n) { return n < 0 ? '(' + n + ')' : String(n); };
    var REL = { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' }, RELT = { lt: '<', gt: '>', le: '≤', ge: '≥' };
    var flipRel = function (r) { return { lt: 'gt', gt: 'lt', le: 'ge', ge: 'le' }[r]; };
    var RELS = ['lt', 'gt', 'le', 'ge'];
    function ba(b, a) { var s = String(b); if (a < 0) { s += '-' + (a === -1 ? '' : -a) + 'x'; } else { s += '+' + (a === 1 ? '' : a) + 'x'; } return s; }   // b + ax (مثل ‎7-3x‎)
    function iq(kind) {
      var a, b, x0 = nz(-6, 7), rel = choose(RELS), c, L;
      if (kind === 'A') { a = 1; b = nz(-8, 8); L = 'x' + sgn(b); }
      else if (kind === 'B') { a = nz(-5, 5); while (a === 1 || a === -1) { a = nz(-5, 5); } if (a > 0) { a = -a; } b = 0; L = ax(a); }
      else if (kind === 'C') { a = -R(2, 5); b = nz(-9, 9); L = ba(b, a); }
      else { a = choose([2, 3, 4, 5]); b = nz(-9, 9); L = lin(a, b); }
      c = a * x0 + b;
      return { kind: kind, a: a, b: b, x0: x0, rel: rel, c: c, L: L, tex: L + REL[rel] + c, rel2: a < 0 ? flipRel(rel) : rel };
    }
    var sol = function (q) { return 'x' + REL[q.rel2] + q.x0; };
    var inSol = function (q, x) { var v = q.a * x + q.b; return q.rel === 'lt' ? v < q.c : q.rel === 'gt' ? v > q.c : q.rel === 'le' ? v <= q.c : v >= q.c; };
    var OPS = [{ l: '+3', f: function (v) { return v + 3; }, neg: 0 }, { l: '-4', f: function (v) { return v - 4; }, neg: 0 }, { l: '\\times 2', f: function (v) { return v * 2; }, neg: 0 }, { l: '\\times 3', f: function (v) { return v * 3; }, neg: 0 }, { l: '\\div 2', f: function (v) { return v / 2; }, neg: 0, d: 2 }, { l: '\\div 3', f: function (v) { return v / 3; }, neg: 0, d: 3 }, { l: '\\times(-1)', f: function (v) { return -v; }, neg: 1 }, { l: '\\times(-2)', f: function (v) { return -2 * v; }, neg: 1 }, { l: '\\div(-2)', f: function (v) { return -v / 2; }, neg: 1, d: 2 }, { l: '\\div(-3)', f: function (v) { return -v / 3; }, neg: 1, d: 3 }];
    /* ترازوی کج: دو عدد تازه (کوچک‌تر اول) */
    function tiltPair() { var p = shuffle([-18, -12, -6, 6, 12, 18]).slice(0, 2).sort(function (x, y) { return x - y; }); return [p[0], p[1]]; }
    /* اجرای عملیات شمارهٔ oi روی هر دو عدد؛ flip یعنی ترتیب برعکس شد */
    function tiltMove(a, b, oi) { var o = OPS[oi], na = o.f(a), nb = o.f(b); return { a: na, b: nb, flip: (a < b) !== (na < nb) }; }
    /* آیینهٔ صفر: دو عدد تازه */
    function mirrorPair() { var p = shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 2).sort(function (x, y) { return x - y; }); if (p[1] - p[0] < 2) { p = [-3, 2]; } return [p[0], p[1]]; }
    /* سنجشگر عدد: نامعادلهٔ تازه */
    function newTestQ() { return iq(choose(['D', 'C', 'D'])); }
    function lineOpts(correct, wrongs) { return mc({ t: correct }, wrongs); }
    function genSolve() {
      var kind = choose(['A', 'B', 'C', 'D', 'C', 'B']), q = iq(kind), r = q.rel, r2 = q.rel2, steps = [], n;
      if (kind === 'A') {
        steps.push({ ask: 'برای تنها‌کردن $x$ ، عدد ' + '$' + String(q.b) + '$' + ' را از هر دو طرف حذف می‌کنیم. خط بعدی کدام است؟', opts: lineOpts('x' + REL[r] + q.x0, [{ t: 'x' + REL[r] + (q.c + q.b), m: 'جمع یا کم‌کردن را درست انتخاب نکرده‌ای؛ برای حذف ' + '$' + sgn(q.b) + '$' + ' باید ' + (q.b > 0 ? 'کم' : 'اضافه') + ' کنی.' }, { t: 'x' + REL[flipRel(r)] + q.x0, m: 'جمع و تفریق جهت را برعکس نمی‌کنند.' }, { t: 'x' + REL[r] + (-q.x0), m: 'علامت عدد طرف راست را اشتباه کرده‌ای.' }]), line: 'x' + REL[r] + q.x0, why: 'جمع و تفریق در دو طرف، جهت علامت را نگه می‌دارد.' });
      } else if (kind === 'D') {
        steps.push({ ask: 'ابتدا عدد ثابت را حذف می‌کنیم. خط بعدی کدام است؟', opts: lineOpts(ax(q.a) + REL[r] + (q.c - q.b), [{ t: ax(q.a) + REL[r] + (q.c + q.b), m: 'برای حذف ' + '$' + sgn(q.b) + '$' + ' باید ' + (q.b > 0 ? 'کم' : 'اضافه') + ' کنی.' }, { t: ax(q.a) + REL[flipRel(r)] + (q.c - q.b), m: 'جمع و تفریق جهت را برعکس نمی‌کنند.' }, { t: 'x' + REL[r] + (q.c - q.b), m: 'ضریب ' + '$' + String(q.a) + '$' + ' را هم باید در نظر بگیری؛ هنوز بر آن تقسیم نکرده‌ایم.' }]), line: ax(q.a) + REL[r] + (q.c - q.b), why: 'جملهٔ ثابت حذف شد و جهت ماند.' });
        steps.push({ ask: 'حالا دو طرف را بر ' + '$' + String(q.a) + '$' + ' (عددی مثبت) تقسیم می‌کنیم. جهت علامت چه می‌شود؟', opts: lineOpts('x' + REL[r] + q.x0, [{ t: 'x' + REL[flipRel(r)] + q.x0, m: 'تقسیم بر عددِ مثبت جهت را برعکس نمی‌کند.' }, { t: 'x' + REL[r] + (q.c - q.b), m: 'باید طرف راست را هم بر ' + '$' + String(q.a) + '$' + ' تقسیم کنی.' }, { t: 'x' + REL[flipRel(r)] + (q.c - q.b), m: 'هم تقسیم را فراموش کرده‌ای و هم جهت را بی‌دلیل برعکس کرده‌ای.' }]), line: 'x' + REL[r] + q.x0, why: 'تقسیم بر عددِ مثبت، جهت را نگه می‌دارد.' });
      } else if (kind === 'B') {
        steps.push({ ask: 'دو طرف را بر ' + '$' + String(q.a) + '$' + ' (عددی منفی) تقسیم می‌کنیم. خط بعدی کدام است؟', opts: lineOpts('x' + REL[r2] + q.x0, [{ t: 'x' + REL[r] + q.x0, m: 'تقسیم بر عددِ منفی جهت را برعکس می‌کند؛ این‌جا جهت را همان نگه داشته‌ای.' }, { t: 'x' + REL[r2] + (-q.x0), m: 'علامت جواب را اشتباه کرده‌ای: ' + '$' + (fm(q.c) + '\\div' + fm(q.a) + '=' + q.x0) + '$' + ' است.' }, { t: 'x' + REL[r] + (-q.x0), m: 'هم علامت عدد و هم جهت را اشتباه کرده‌ای.' }]), line: 'x' + REL[r2] + q.x0, why: 'تقسیم بر عددِ منفی، جهت را برعکس می‌کند.' });
      } else {
        steps.push({ ask: 'ابتدا عدد ' + '$' + String(q.b) + '$' + ' را از طرف چپ حذف می‌کنیم. خط بعدی کدام است؟', opts: lineOpts(ax(q.a) + REL[r] + (q.c - q.b), [{ t: ax(q.a) + REL[r] + (q.c + q.b), m: 'برای حذف ' + '$' + sgn(q.b) + '$' + ' باید ' + (q.b > 0 ? 'کم' : 'اضافه') + ' کنی.' }, { t: ax(-q.a) + REL[r] + (q.c - q.b), m: 'علامت جملهٔ x را بی‌دلیل عوض کرده‌ای.' }, { t: ax(q.a) + REL[flipRel(r)] + (q.c - q.b), m: 'جمع و تفریق جهت را برعکس نمی‌کنند.' }]), line: ax(q.a) + REL[r] + (q.c - q.b), why: 'جملهٔ ثابت حذف شد و جهت ماند.' });
        steps.push({ ask: 'دو طرف را بر ' + '$' + String(q.a) + '$' + ' (عددی منفی) تقسیم می‌کنیم. خط بعدی کدام است؟', opts: lineOpts('x' + REL[r2] + q.x0, [{ t: 'x' + REL[r] + q.x0, m: 'تقسیم بر عددِ منفی جهت را برعکس می‌کند.' }, { t: 'x' + REL[r2] + (-q.x0), m: 'علامت عدد طرف راست را اشتباه کرده‌ای.' }, { t: 'x' + REL[r] + (-q.x0), m: 'هم جهت و هم علامت اشتباه است.' }]), line: 'x' + REL[r2] + q.x0, why: 'تقسیم بر عددِ منفی، جهت را برعکس می‌کند.' });
      }
      return { tex: q.tex, steps: steps, end: 'جواب: ' + '$' + sol(q) + '$' };
    }
    /* کارآگاه علامت */
    function genDetect() {
        var kind = choose(['flip', 'const', 'over', 'flip']), q, l1, l2, l3, bad, why;
        if (kind === 'flip') { q = iq('C'); l1 = q.tex; l2 = ax(q.a) + REL[q.rel] + (q.c - q.b); l3 = 'x' + REL[q.rel] + q.x0; bad = 2; why = 'f'; }
        else if (kind === 'const') { q = iq('D'); l1 = q.tex; l2 = ax(q.a) + REL[q.rel] + (q.c + q.b); l3 = 'x' + REL[q.rel] + ((q.c + q.b) / q.a); bad = 1; why = 'c'; if ((q.c + q.b) % q.a !== 0) { return genDetect(); } }
        else if (kind === 'over') { q = iq('D'); l1 = q.tex; l2 = ax(q.a) + REL[q.rel] + (q.c - q.b); l3 = 'x' + REL[flipRel(q.rel)] + q.x0; bad = 2; why = 'o'; }
        return { lines: [l1, l2, l3], bad: bad, why: why };
      }
    /* آزمون پایانی: داده‌ی هر پرسش (سطرهای راه‌حل در mkE6 با کلید lines می‌آید؛ HTML آن در درس ساخته می‌شود) */
    function mkE1() { var q = iq('A'); return { type: 'mc', ask: 'جواب نامعادلهٔ ' + '$' + q.tex + '$' + ' کدام است؟', opts: mc({ t: sol(q) }, [{ t: 'x' + REL[flipRel(q.rel)] + q.x0, m: 'جمع و تفریق جهت را برعکس نمی‌کنند.' }, { t: 'x' + REL[q.rel] + (q.c + q.b), m: 'برای حذف عدد ثابت باید عمل وارون را انجام دهی.' }, { t: 'x' + REL[flipRel(q.rel)] + (q.c + q.b), m: 'هم جمع‌وتفریق و هم جهت اشتباه است.' }]), why: 'جمع یا تفریق یک عدد از دو طرف، جهت علامت را عوض نمی‌کند: ' + '$' + sol(q) + '$' + '.' }; }
    function mkE2() { var q = iq('B'); return { type: 'mc', ask: 'جواب نامعادلهٔ ' + '$' + q.tex + '$' + ' کدام است؟', opts: mc({ t: sol(q) }, [{ t: 'x' + REL[q.rel] + q.x0, m: 'تقسیم بر عددِ منفی جهت را برعکس می‌کند.' }, { t: 'x' + REL[q.rel2] + (-q.x0), m: 'علامت عدد را اشتباه کرده‌ای.' }, { t: 'x' + REL[q.rel] + (-q.x0), m: 'هم جهت و هم علامت اشتباه است.' }]), why: 'تقسیم دو طرف بر ' + '$' + String(q.a) + '$' + ' (منفی) جهت را برعکس می‌کند: ' + '$' + sol(q) + '$' + '.' }; }
    function mkE3() {
      var k = R(2, 5), good = choose([{ h: 'ضرب دو طرف در ' + '$' + '-' + k + '$' }, { h: 'تقسیم دو طرف بر ' + '$' + '-' + k + '$' }]),
        bads = shuffle([{ h: 'کم‌کردن عددی مثبت از دو طرف' }, { h: 'افزودن عددی منفی به دو طرف' }, { h: 'ضرب دو طرف در ' + '$' + String(k) + '$' }, { h: 'تقسیم دو طرف بر ' + '$' + String(k) + '$' }]).slice(0, 3);
      return { type: 'mc', ask: 'کدام کار، جهتِ علامتِ نامعادله را برعکس می‌کند؟', opts: shuffle([{ h: good.h, ok: true }].concat(bads.map(function (w) { return { h: w.h, ok: false }; }))), why: 'فقط ضرب یا تقسیم دو طرف در عددِ منفی جهت را برعکس می‌کند. جمع، تفریق و ضرب یا تقسیم در عددِ مثبت جهت را نگه می‌دارند.' };
    }
    function mkE4() { var q = iq('C'); return { type: 'mc', ask: 'جواب نامعادلهٔ ' + '$' + q.tex + '$' + ' کدام است؟', opts: mc({ t: sol(q) }, [{ t: 'x' + REL[q.rel] + q.x0, m: 'در تقسیم بر ' + '$' + String(q.a) + '$' + ' (منفی) جهت باید برعکس شود.' }, { t: 'x' + REL[q.rel2] + (-q.x0), m: 'علامت عدد را اشتباه کرده‌ای.' }, { t: 'x' + REL[q.rel] + (-q.x0), m: 'جهت و علامت هر دو اشتباه‌اند.' }]), why: 'اول ' + '$' + String(q.b) + '$' + ' را به طرف دیگر ببر: ' + '$' + (ax(q.a) + REL[q.rel] + (q.c - q.b)) + '$' + '؛ بعد تقسیم بر عددِ منفی جهت را برعکس می‌کند: ' + '$' + sol(q) + '$' + '.' }; }
    function mkE5() {
      var q = iq(choose(['D', 'C'])), vals = [], good = [], bad = [], b = q.x0, i;
      for (i = -3; i <= 3; i++) { var v = b + i; if (inSol(q, v)) { good.push(v); } else { bad.push(v); } }
      var t = choose(good), ws = shuffle(bad).slice(0, 3); if (good.length === 0 || ws.length < 3) { return mkE5(); }
      return { type: 'mc', ask: 'کدام عدد جوابِ نامعادلهٔ ' + '$' + q.tex + '$' + ' است؟ (با جایگذاری بسنج)', opts: shuffle([t].concat(ws)).map(function (v) { return { h: '$' + String(v) + '$', ok: v === t }; }), why: 'جواب نامعادله ' + '$' + sol(q) + '$' + ' است' + (q.rel2 === 'ge' || q.rel2 === 'le' ? ' (عددِ مرزی هم جزو جواب است)' : ' (عددِ مرزی جزو جواب نیست)') + '؛ عدد ' + '$' + String(t) + '$' + ' در آن می‌گنجد.' };
    }
    function mkE6() {
      var kind = R(0, 3), q = iq(kind === 0 ? 'C' : 'D'), lines, bad;
      if (kind === 0) { lines = [q.tex, ax(q.a) + REL[q.rel] + (q.c - q.b), 'x' + REL[q.rel] + q.x0]; bad = 2; }
      else if (kind === 1) { lines = [q.tex, ax(q.a) + REL[q.rel] + (q.c + q.b), 'x' + REL[q.rel] + ((q.c + q.b) / q.a)]; bad = 1; if ((q.c + q.b) % q.a !== 0) { return mkE6(); } }
      else if (kind === 2) { lines = [q.tex, ax(q.a) + REL[q.rel] + (q.c - q.b), 'x' + REL[flipRel(q.rel)] + q.x0]; bad = 2; }
      else { lines = [q.tex, ax(q.a) + REL[q.rel] + (q.c - q.b), 'x' + REL[q.rel2] + q.x0]; bad = -1; }
      var txt = bad < 0 ? 'همهٔ سطرها درست‌اند؛ هیچ خطایی وجود ندارد.' : 'نخستین خطا در سطر ' + '$' + String(bad + 1) + '$' + ' است: ' + (kind === 1 ? 'جمع و تفریق برای حذف عدد ثابت اشتباه انتخاب شده.' : kind === 0 ? 'تقسیم بر عددِ منفی جهت را برعکس نکرده.' : 'تقسیم بر عددِ مثبت جهت را نباید برعکس کند.');
      return { type: 'mc', ask: 'نامعادلهٔ ' + '$' + lines[0] + '$' + ' به این صورت حل شده است. کدام گزینه درست است؟', lines: lines, opts: [{ h: 'سطر $2$ نادرست است', ok: bad === 1 }, { h: 'سطر $3$ نادرست است', ok: bad === 2 }, { h: 'همهٔ سطرها درست‌اند', ok: bad < 0 }, { h: 'هر دو سطر $2$ و $3$ نادرست‌اند', ok: false }], why: txt };
    }

    return {
      REL: REL, RELT: RELT, RELS: RELS, OPS: OPS.map(function (o) { return { l: o.l, neg: o.neg, d: o.d }; }),
      choose: choose, nz: nz, sgn: sgn, coef: coef, ax: ax, lin: lin, fm: fm, flipRel: flipRel,
      iq: iq, sol: sol, inSol: inSol,
      tiltPair: tiltPair, tiltMove: tiltMove, mirrorPair: mirrorPair, newTestQ: newTestQ,
      genSolve: genSolve, genDetect: genDetect,
      mkE1: mkE1, mkE2: mkE2, mkE3: mkE3, mkE4: mkE4, mkE5: mkE5, mkE6: mkE6
    };
};
