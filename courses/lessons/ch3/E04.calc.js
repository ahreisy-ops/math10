/* محاسبهٔ درس E04 (بازه و محور عدد) — توابع خالص، بدون DOM.
   ورودی/خروجی فقط داده‌های ساده؛ ساختن SVG محور (ray) در خود درس است و اینجا فقط مشخصات آن (fig: {min,max,v,rel,…}) برمی‌گردد.
   u: { R, M, shuffle, mc, uniqBy, fa } از K0._u و MathLite. */
window.CALC = window.CALC || {};
window.CALC.E04 = function (u) {
    var R = u.R, shuffle = u.shuffle, mc = u.mc, uniqBy = u.uniqBy, F = u.fa, abs = Math.abs;
    var choose = function (a) { return a[R(0, a.length - 1)]; };
    var nz = function (a, b) { var v = 0; while (v === 0) { v = R(a, b); } return v; };
    var coef = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
    var ax = function (a) { return coef(a) + 'x'; };
    var lin = function (a, b) { var s = ax(a); if (b > 0) { s += '+' + b; } else if (b < 0) { s += '-' + (-b); } return s; };
    var REL = { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' }, RELT = { lt: '<', gt: '>', le: '≤', ge: '≥' };
    var flipRel = function (r) { return { lt: 'gt', gt: 'lt', le: 'ge', ge: 'le' }[r]; };
    var RELS = ['lt', 'gt', 'le', 'ge'];
    var INF = '\\infty';
    // جواب x REL v → بازه (TeX)
    function interval(rel, v) {
      if (rel === 'lt') { return '(-' + INF + ',\\ ' + v + ')'; }
      if (rel === 'le') { return '(-' + INF + ',\\ ' + v + ']'; }
      if (rel === 'gt') { return '(' + v + ',\\ +' + INF + ')'; }
      return '[' + v + ',\\ +' + INF + ')';
    }
    var relTex = function (rel, v) { return 'x' + REL[rel] + v; };
    // بازه به‌صورت متن ساده (برای <option> که HTML/KaTeX نمی‌پذیرد)
    function plainIv(rel, v) { var n = (v < 0 ? '−' : '') + F(abs(v)); return rel === 'lt' ? '(−∞, ' + n + ')' : rel === 'le' ? '(−∞, ' + n + ']' : rel === 'gt' ? '(' + n + ', +∞)' : '[' + n + ', +∞)'; }
    function iq4() { var v = nz(-4, 4), rel = choose(RELS); return { v: v, rel: rel, tex: relTex(rel, v), iv: interval(rel, v) }; }
    function wrongIntervals(q) {
      var v = q.v, r = q.rel, set = [
        { t: interval(r === 'lt' ? 'le' : r === 'le' ? 'lt' : r === 'gt' ? 'ge' : 'gt', v), m: 'نوع پرانتز یا کروشه را اشتباه گرفته‌ای: برای ≤ و ≥ کروشه و برای < و > پرانتز می‌آید.' },
        { t: interval(flipRel(r), v), m: 'جهتِ بازه با جهتِ نامعادله نمی‌خواند (کوچک‌تر از به چپ و بزرگ‌تر از به راست).' },
        { t: interval(r, -v), m: 'علامت عدد مرزی را اشتباه کرده‌ای.' },
        { t: (r === 'gt' || r === 'ge') ? '[' + v + ',\\ +' + INF + ']' : '[-' + INF + ',\\ ' + v + ']', m: 'بی‌نهایت یک عدد نیست و هرگز با کروشه نوشته نمی‌شود.' }
      ];
      return set;
    }
    /* مترجم: گزینه‌های دو مرحلهٔ «محور ← نامعادله» (A) و «نامعادله ← بازه» (B) */
    function readOpts(q) {
      var A, B, wi;
      A = mc({ t: relTex(q.rel, q.v) }, [{ t: relTex(flipRel(q.rel), q.v), m: 'به جهتِ ناحیهٔ سبز نگاه کن.' }, { t: relTex(q.rel === 'lt' || q.rel === 'gt' ? (q.rel === 'lt' ? 'le' : 'ge') : (q.rel === 'le' ? 'lt' : 'gt'), q.v), m: 'دایرهٔ توپر یا توخالی را اشتباه خوانده‌ای.' }, { t: relTex(q.rel, -q.v), m: 'عدد مرزی را اشتباه خوانده‌ای.' }]);
      wi = wrongIntervals(q); B = mc({ t: q.iv }, wi);
      return { A: A, B: B };
    }
    /* کارگاه ۳ (از بازه به محور): چهار مشخصهٔ محور، درهم‌ریخته */
    function drawOpts(q) {
      var cand = [{ rel: q.rel, v: q.v, ok: 1 }, { rel: flipRel(q.rel), v: q.v, ok: 0, m: 'جهت سبز با بازه نمی‌خواند.' }, { rel: (q.rel === 'lt' ? 'le' : q.rel === 'le' ? 'lt' : q.rel === 'gt' ? 'ge' : 'gt'), v: q.v, ok: 0, m: 'دایرهٔ توپر/توخالی با کروشه/پرانتز نمی‌خواند.' }, { rel: q.rel, v: -q.v, ok: 0, m: 'عدد مرزی را اشتباه خوانده‌ای.' }];
      return shuffle(cand);
    }
    function iqS(kind) { // از E03: a x + b rel c
      var a, b, x0 = nz(-6, 6), rel = choose(RELS), c, L;
      if (kind === 'C') { a = -R(2, 5); b = nz(-9, 9); L = String(b) + (a === -1 ? '-x' : '-' + (-a) + 'x'); }
      else if (kind === 'B') { a = -R(2, 5); b = 0; L = ax(a); }
      else { a = choose([2, 3, 4, 5]); b = nz(-9, 9); L = lin(a, b); }
      c = a * x0 + b; return { a: a, b: b, x0: x0, rel: rel, c: c, L: L, tex: L + REL[rel] + c, rel2: a < 0 ? flipRel(rel) : rel };
    }
    function genFull() {
      var kind = choose(['C', 'D', 'B', 'C']), q = iqS(kind), steps = [], mid = ax(q.a) + REL[q.rel] + (q.c - q.b);
      if (kind !== 'B') {
        steps.push({ ask: 'ابتدا عدد ثابت را حذف می‌کنیم. خط بعدی کدام است؟', opts: mc({ t: mid }, [{ t: ax(q.a) + REL[q.rel] + (q.c + q.b), m: 'برای حذف عدد ثابت باید عملِ وارون انجام دهی.' }, { t: ax(q.a) + REL[flipRel(q.rel)] + (q.c - q.b), m: 'جمع و تفریق جهت را برعکس نمی‌کنند.' }, { t: ax(-q.a) + REL[q.rel] + (q.c - q.b), m: 'علامت جملهٔ x را بی‌دلیل عوض کرده‌ای.' }]), line: mid, why: 'جملهٔ ثابت حذف شد و جهت ماند.' });
      }
      steps.push({ ask: 'دو طرف را بر ' + '$' + String(q.a) + '$' + (q.a < 0 ? ' (عددی منفی)' : ' (عددی مثبت)') + ' تقسیم می‌کنیم. جواب نامعادله کدام است؟', opts: mc({ t: 'x' + REL[q.rel2] + q.x0 }, [{ t: 'x' + REL[q.a < 0 ? q.rel : flipRel(q.rel)] + q.x0, m: q.a < 0 ? 'تقسیم بر عددِ منفی جهت را برعکس می‌کند.' : 'تقسیم بر عددِ مثبت جهت را برعکس نمی‌کند.' }, { t: 'x' + REL[q.rel2] + (-q.x0), m: 'علامت عدد را اشتباه کرده‌ای.' }, { t: 'x' + REL[flipRel(q.rel2)] + (-q.x0), m: 'هم جهت و هم علامت اشتباه است.' }]), line: 'x' + REL[q.rel2] + q.x0, why: 'جواب نامعادله به دست آمد.' });
      steps.push({ ask: 'حالا جواب ' + '$' + 'x' + REL[q.rel2] + q.x0 + '$' + ' را به‌صورت بازه بنویس.', opts: mc({ t: interval(q.rel2, q.x0) }, wrongIntervals({ v: q.x0, rel: q.rel2 })), line: interval(q.rel2, q.x0), why: 'کروشه برای ≤ و ≥، پرانتز برای < و >، و بی‌نهایت همیشه پرانتز.' });
      return { tex: q.tex, steps: steps, end: 'جواب: ' + '$' + interval(q.rel2, q.x0) + '$' };
    }
    /* آزمون پایانی: داده‌ی هر پرسش (مشخصهٔ محور در fig؛ SVG آن را درس می‌سازد) */
    function mkF1() {
      var q = iq4(), right = q.rel === 'gt' || q.rel === 'ge', closed = q.rel === 'ge' || q.rel === 'le';
      return { type: 'mc', ask: 'این محور کدام بازه را نشان می‌دهد؟', fig: { min: -5, max: 5, v: q.v, rel: q.rel }, opts: mc({ t: q.iv }, wrongIntervals(q)), why: 'سه پرسش را از محور بپرس: دایره روی ' + '$' + String(q.v) + '$' + ' است؛ دایره ' + (closed ? 'توپر است (کروشه)' : 'توخالی است (پرانتز)') + '؛ ناحیهٔ سبز به سمت ' + (right ? 'راست' : 'چپ') + ' می‌رود (' + '$' + (right ? '+\\infty' : '-\\infty') + '$' + ' با پرانتز). پس ' + '$' + q.iv + '$' + '.' };
    }
    function mkF2() {
      var q = iq4(), right = q.rel === 'gt' || q.rel === 'ge', mk = function (rel, v) { return { min: -4, max: 4, v: v, rel: rel, W: 280, H: 62, mini: 1 }; };
      var v = Math.max(-3, Math.min(3, q.v)); q = { v: v, rel: q.rel, tex: relTex(q.rel, v), iv: interval(q.rel, v) };
      var cand = [{ rel: q.rel, v: q.v, ok: 1 }, { rel: flipRel(q.rel), v: q.v, ok: 0 }, { rel: (q.rel === 'lt' ? 'le' : q.rel === 'le' ? 'lt' : q.rel === 'gt' ? 'ge' : 'gt'), v: q.v, ok: 0 }, { rel: q.rel, v: -q.v, ok: 0 }];
      cand = uniqBy(cand, function (c) { return c.rel + c.v; });
      if (cand.length < 4) { cand.push({ rel: flipRel(q.rel) === 'lt' ? 'le' : 'ge', v: q.v + 1, ok: 0 }); }
      return { type: 'mc', ask: 'بازهٔ ' + '$' + q.iv + '$' + ' روی کدام محور درست نشان داده شده است؟', opts: shuffle(cand).slice(0, 4).map(function (c) { return { fig: mk(c.rel, c.v), ok: !!c.ok }; }), why: 'دایرهٔ ' + (q.rel === 'ge' || q.rel === 'le' ? 'توپر (عدد مرزی جزو جواب است)' : 'توخالی (عدد مرزی جزو جواب نیست)') + ' و ناحیهٔ سبز به سمت ' + (q.rel === 'gt' || q.rel === 'ge' ? 'راست' : 'چپ') + '.' };
    }
    function mkF3() {
      var vs = shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3), rels = shuffle(['lt', 'le', 'ge', 'gt']).slice(0, 3), left = rels.map(function (r, i) { return '$' + relTex(r, vs[i]) + '$'; }), swap = function (r) { return r === 'lt' ? 'le' : r === 'le' ? 'lt' : r === 'gt' ? 'ge' : 'gt'; }, rows;
      rows = rels.map(function (r, i) { var v = vs[i], o = shuffle([{ t: plainIv(r, v), ok: 1 }, { t: plainIv(swap(r), v), ok: 0 }, { t: plainIv(flipRel(r), v), ok: 0 }, { t: plainIv(r, -v), ok: 0 }]); return { opts: o, key: o.findIndex(function (z) { return z.ok; }) }; });
      var key = rows.map(function (r) { return r.key; });
      return { type: 'match', ask: 'برای هر نامعادله، بازهٔ درست را از فهرست انتخاب کن.', left: left, rows: rows, key: key, why: 'کروشه برای ≤ و ≥ و پرانتز برای < و >؛ جهت بازه همان جهت نامعادله است.', show: left.map(function (l, i) { return l + ' ← ' + '$' + interval(rels[i], vs[i]) + '$'; }).join('، ') };
    }
    function mkF4() {
      var q = iq4(), right = q.rel === 'gt' || q.rel === 'ge', closed = q.rel === 'ge' || q.rel === 'le',
        inSet = function (x) { return q.rel === 'lt' ? x < q.v : q.rel === 'gt' ? x > q.v : q.rel === 'le' ? x <= q.v : x >= q.v; },
        dir = right ? 1 : -1,   /* جهت ناحیهٔ جواب؛ دقیقاً یک عدد داخل بازه است: عدد مرزی (بازهٔ بسته) یا اولین عدد بعد از آن (بازهٔ باز) */
        nums = closed ? [q.v, q.v - dir, q.v - 2 * dir, q.v - 3 * dir] : [q.v + dir, q.v, q.v - dir, q.v - 2 * dir],
        correct = nums.filter(inSet)[0];
      return {
        type: 'mc',
        ask: 'کدام عدد جزو جواب بازهٔ ' + '$' + q.iv + '$' + ' است؟',
        opts: shuffle(nums.map(function (n) { return { h: '$' + String(n) + '$', ok: n === correct }; })),
        why: 'عدد مرزی ' + '$' + String(q.v) + '$' + (closed ? ' با کروشه جزو جواب است' : ' با پرانتز جزو جواب نیست') + '؛ عددهای سمتِ ' + (right ? 'راست' : 'چپ') + ' (ناحیهٔ سبز) جواب‌اند.'
      };
    }
    function mkF5() {
      var q = iqS('C'), mid = ax(q.a) + REL[q.rel] + (q.c - q.b), good = 'x' + REL[q.rel2] + q.x0, ivOk = interval(q.rel2, q.x0), kind = R(0, 3), L2 = good, L3 = ivOk, bad = -1, txt, w;
      if (kind === 0) { L2 = 'x' + REL[q.rel] + q.x0; L3 = interval(q.rel, q.x0); bad = 1; txt = 'خط 2 نادرست است: در تقسیم بر ' + '$' + String(q.a) + '$' + ' که منفی است، جهت علامت باید برگردد؛ پس ' + '$' + good + '$' + ' و بازه ' + '$' + ivOk + '$' + ' است.'; }
      else if (kind === 1) { L2 = 'x' + REL[q.rel2] + (-q.x0); L3 = interval(q.rel2, -q.x0); bad = 1; txt = 'خط 2 نادرست است: ' + '$' + String(q.a * q.x0) + '$' + ' تقسیم بر ' + '$' + String(q.a) + '$' + ' برابر ' + '$' + String(q.x0) + '$' + ' است، نه ' + '$' + String(-q.x0) + '$' + '؛ جواب ' + '$' + good + '$' + ' و بازه ' + '$' + ivOk + '$' + ' است.'; }
      else if (kind === 2) { w = choose([wrongIntervals({ v: q.x0, rel: q.rel2 })[0], wrongIntervals({ v: q.x0, rel: q.rel2 })[3]]); L3 = w.t; bad = 2; txt = 'خط 3 نادرست است: ' + w.m + ' درستش ' + '$' + ivOk + '$' + ' است.'; }
      else { txt = 'هر سه خط درست است: جهت پس از تقسیم بر عدد منفی برگشته و بازه با پرانتز و کروشهٔ درست نوشته شده است.'; }
      return { type: 'mc', ask: 'نامعادلهٔ ' + '$' + q.tex + '$' + ' را این‌طور حل کرده و جواب را به بازه نوشته‌اند:<ol class="e3-final-lines"><li>' + '$' + mid + '$' + '</li><li>' + '$' + L2 + '$' + '</li><li>' + '$' + L3 + '$' + '</li></ol>کدام گزینه درست است؟', opts: [{ h: 'خط 1 نادرست است', ok: false }, { h: 'خط 2 نادرست است', ok: bad === 1 }, { h: 'خط 3 نادرست است', ok: bad === 2 }, { h: 'هر سه خط درست است', ok: bad < 0 }], why: txt };
    }
    function mkF6() { var q = iqS(choose(['C', 'D', 'B'])), iv = interval(q.rel2, q.x0); return { type: 'mc', ask: 'جواب نامعادلهٔ ' + '$' + q.tex + '$' + ' را به‌صورت بازه بنویس.', opts: mc({ t: iv }, wrongIntervals({ v: q.x0, rel: q.rel2 }).concat([{ t: interval(q.rel, q.x0), m: q.a < 0 ? 'تقسیم بر عددِ منفی جهت را برعکس می‌کند؛ این‌جا برعکس نشده است.' : 'جهتِ علامت اشتباه شده است.' }])), why: 'اول نامعادله را حل کن: ' + '$' + 'x' + REL[q.rel2] + q.x0 + '$' + '؛ بعد آن را با پرانتز یا کروشهٔ درست به‌صورت بازه بنویس: ' + '$' + iv + '$' + '.' }; }
    return {
      REL: REL, RELT: RELT, RELS: RELS, flipRel: flipRel, ax: ax, lin: lin, interval: interval, relTex: relTex, plainIv: plainIv,
      iq4: iq4, wrongIntervals: wrongIntervals, readOpts: readOpts, drawOpts: drawOpts, iqS: iqS, genFull: genFull,
      mkF1: mkF1, mkF2: mkF2, mkF3: mkF3, mkF4: mkF4, mkF5: mkF5, mkF6: mkF6
    };
};
