/* محاسبهٔ درس E06 (معادلهٔ حاصل‌ضربی و عامل‌گیری) — توابع خالص، بدون DOM.
   فقط داده‌های ساده؛ تصادفی‌بودن فقط از u.R و u.shuffle. نمایش در E06.js است.
   u: { R, M, shuffle, mc } */
window.CALC = window.CALC || {};
window.CALC.E06 = function (u) {
    var R = u.R, M = u.M, shuffle = u.shuffle, mc = u.mc;
    var choose = function (a) { return a[R(0, a.length - 1)]; };
    var nz = function (a, b) { var v = 0; while (v === 0) { v = R(a, b); } return v; };
    var coef = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
    var ax = function (a) { return coef(a) + 'x'; };
    var lin = function (a, b) { var s = ax(a); if (b > 0) { s += '+' + b; } else if (b < 0) { s += '-' + (-b); } return s; };
    var OR = '\\ \\text{یا}\\ ', AND = '\\ \\text{و}\\ ';
    var pv = function (v) { return v < 0 ? '(' + v + ')' : String(v); };
    function pairRoots(simple, lim) {
      var Lm = lim || 7, r1, r2, a1 = simple ? 1 : choose([1, 1, 2, 3]);
      do { r1 = nz(-Lm, Lm); r2 = nz(-Lm, Lm); } while (r1 === r2 || r1 === -r2 || r1 + r2 === r1 * r2);
      return { a1: a1, b1: -a1 * r1, a2: 1, b2: -r2, r1: r1, r2: r2, f1: lin(a1, -a1 * r1), f2: lin(1, -r2) };
    }
    var fac = function (s) { return '(' + s + ')'; };
    var eqTex = function (p) { return fac(p.f1) + fac(p.f2) + '=0'; };
    var rootsTex = function (p) { return 'x=' + p.r1 + OR + 'x=' + p.r2; };
    var sorted2 = function (p) { return [p.r1, p.r2].sort(function (a, b) { return a - b; }); };
    /* معادلهٔ kx²±kmx=0 و شکل عامل‌گرفته‌اش */
    function fform(k) {
      var m = R(2, 7), neg = R(0, 1), cf = k === 1 ? '' : String(k), sg = neg ? '+' : '-';
      return { k: k, m: m, neg: neg, cf: cf, sg: sg, r2: neg ? -m : m, fac: 'x' + sg + m, tex: cf + 'x^2' + sg + (k * m) + 'x=0', fx: cf + 'x(x' + sg + m + ')=0' };
    }
    function genFact(k) {
      var f = fform(k), cf = f.cf, rt = 'x=0' + OR + 'x=' + f.r2, flip = f.neg ? '-' : '+', steps = [], dv = k === 1 ? 'x' : 'عبارتِ دارای x';
      var w3 = k === 1
        ? { t: 'x^2(1' + f.sg + f.m + ')=0', m: 'x فقط یک‌بار مشترک است؛ ' + M('x^2') + ' و ' + M('x') + ' توان‌های متفاوت دارند.' }
        : { t: cf + 'x(x' + f.sg + (k * f.m) + ')=0', m: 'عدد ' + M(String(k * f.m)) + ' را هم باید بر ' + M(cf + 'x') + ' تقسیم کنی؛ داخل پرانتز ' + M(String(f.m)) + ' می‌ماند.' };
      steps.push({ ask: 'اول از دو جمله «عامل مشترک» می‌گیریم. خط بعدی کدام است؟', opts: mc({ t: f.fx }, [{ t: f.fac + '=0', m: 'این‌جا دو طرف را بر ' + dv + ' تقسیم کرده‌ای؛ اما تقسیم یک جواب را گم می‌کند. عامل بگیر، تقسیم نکن.' }, { t: cf + 'x(x' + flip + f.m + ')=0', m: 'علامت داخل پرانتز را اشتباه کرده‌ای: ' + M(f.tex) + ' یعنی ' + M(cf + 'x\\times x' + f.sg + cf + 'x\\times ' + f.m) + '.' }, w3]), line: f.fx, why: 'عامل مشترک ' + M(cf + 'x') + ' بیرون آمد.' });
      steps.push({ ask: 'حالا هر عامل را جداگانه برابر صفر می‌گذاریم. جواب‌ها کدام‌اند؟', opts: mc({ t: rt }, [{ t: 'x=' + f.r2, m: 'عاملِ ' + M(cf + 'x') + ' هم صفر می‌شود و ' + M('x=0') + ' هم جواب است.' }, { t: 'x=' + f.r2 + OR + 'x=' + -f.r2, m: 'جواب دوم ' + M('x=' + -f.r2) + ' نیست؛ عامل اول ' + M(cf + 'x=0') + ' را می‌دهد، یعنی ' + M('x=0') + '.' }, { t: 'x=0' + OR + 'x=' + -f.r2, m: 'علامتِ جواب دوم را اشتباه کرده‌ای: ' + M(f.fac + '=0') + ' می‌دهد ' + M('x=' + f.r2) + '.' }]), line: rt, why: 'عامل اول ' + M('x=0') + ' و عامل دوم ' + M('x=' + f.r2) + ' را می‌دهد.' });
      steps.push({ ask: 'اگر دو طرف ' + M(f.tex) + ' را بر ' + M('x') + ' تقسیم می‌کردیم، کدام جواب را از دست می‌دادیم؟', opts: mc({ t: M('x=0') }, [{ t: M('x=' + f.r2), m: 'این جواب باقی می‌ماند: ' + M(f.fac + '=0') + '.' }, { t: 'هیچ‌کدام', m: 'تقسیم بر x جوابِ ' + M('x=0') + ' را از بین می‌برد.' }, { t: 'هر دو جواب', m: 'فقط یکی از دو جواب گم می‌شود.' }], true), line: '\\div x\\ \\Rightarrow\\ x\\neq 0', why: 'تقسیم بر x ریشهٔ صفر را حذف می‌کند؛ برای همین باید عامل بگیری.' });
      return { tex: f.tex, steps: steps, end: 'جواب‌ها: ' + M(rt), ov: 'معادله هنوز حاصل‌ضرب نیست، ولی هر دو جمله‌اش x دارند. پس اول عامل مشترک می‌گیریم تا حاصل‌ضرب بسازیم، و بعد قانون ضرب صفر را به کار می‌بریم. تقسیم بر x جوابِ ' + M('x=0') + ' را گم می‌کند.' };
    }
    function genRoot() {
      var kind = choose(['a', 'b', 'c', 'd']);
      if (kind === 'c') { return genFact(1); }
      if (kind === 'd') { return genFact(choose([2, 3])); }
      var p = pairRoots(kind === 'a'), steps = [], rt = rootsTex(p);
      steps.push({ ask: 'اگر حاصل‌ضرب دو عامل صفر باشد، دست‌کم یکی از آن‌ها صفر است. خط بعدی کدام است؟', opts: mc({ t: p.f1 + '=0' + OR + p.f2 + '=0' }, [{ t: p.f1 + '=0' + AND + p.f2 + '=0', m: 'لازم نیست هر دو عامل با هم صفر شوند؛ «یا» درست است نه «و».' }, { t: p.f1 + '+' + p.f2 + '=0', m: 'حاصل‌ضرب را با جمع قاطی کرده‌ای.' }, { t: p.f1 + '=' + p.f2, m: 'دو عامل لزومی ندارد با هم برابر باشند؛ هر کدام جداگانه صفر می‌شود.' }]), line: p.f1 + '=0' + OR + p.f2 + '=0', why: 'قانون ضرب صفر.' });
      if (kind === 'a') {
        steps.push({ ask: 'هر معادله را حل کن. جواب‌ها کدام‌اند؟', opts: mc({ t: rt }, [{ t: 'x=' + -p.r1 + OR + 'x=' + -p.r2, m: 'علامت‌ها را عوض کرده‌ای: از ' + p.f1 + '=0 باید ' + M('x=' + p.r1) + ' بیاید.' }, { t: 'x=' + (p.r1 + p.r2), m: 'جمع دو ریشه، جواب نیست؛ دو جوابِ جداگانه داریم.' }, { t: 'x=' + p.r1 * p.r2, m: 'حاصل‌ضرب دو ریشه، جواب نیست؛ هر عامل جداگانه صفر می‌شود.' }, { t: 'x=' + -p.r1 + OR + 'x=' + p.r2, m: 'علامتِ یکی از جواب‌ها را اشتباه کرده‌ای.' }]), line: rt, why: 'هر عامل یک جواب داد.' });
      } else {
        var a = p.a1, bb = p.b1;
        steps.push({ ask: 'عامل اول را حل کن: ' + M(p.f1 + '=0') + '. خط بعدی کدام است؟', opts: mc({ t: 'x=' + p.r1 }, [{ t: 'x=' + -bb, m: 'بعد از جابه‌جایی باید بر ضریب ' + a + ' هم تقسیم کنی.' }, { t: 'x=' + -p.r1, m: 'علامت را اشتباه کرده‌ای.' }, { t: 'x=' + bb, m: 'علامت و تقسیم هر دو اشتباه‌اند.' }]), line: 'x=' + p.r1, why: M(ax(a) + '=' + -bb) + ' و ' + M('x=' + p.r1) + '.' });
        steps.push({ ask: 'عامل دوم را حل کن: ' + M(p.f2 + '=0') + '. جواب‌های معادله کدام‌اند؟', opts: mc({ t: rt }, [{ t: 'x=' + p.r1 + OR + 'x=' + -p.r2, m: 'علامتِ جواب دوم را عوض کرده‌ای: از ' + p.f2 + '=0 باید ' + M('x=' + p.r2) + ' بیاید.' }, { t: 'x=' + -bb + OR + 'x=' + p.r2, m: 'جواب اولین عامل ' + M('x=' + p.r1) + ' است.' }, { t: 'x=' + p.r1 }]), line: rt, why: 'هر عامل یک جواب داد.' });
      }
      return { tex: eqTex(p), steps: steps, end: 'جواب‌ها: ' + M(rt), ov: kind === 'a' ? 'معادله از اول حاصل‌ضرب است و ضریب ' + M('x') + ' در هر عامل ۱ است؛ پس هر عامل را جدا صفر می‌گذاریم.' : 'معادله از اول حاصل‌ضرب است، اما یک عامل ضریب دارد؛ بعد از صفر گذاشتنِ هر عامل، بر ضریب تقسیم می‌کنیم.' };
    }
    /* آزمون پایانی */
    function mkH1() { var p = pairRoots(true); return { type: 'mc', ask: 'جواب‌های معادلهٔ ' + M(eqTex(p)) + ' کدام‌اند؟', opts: mc({ t: rootsTex(p) }, [{ t: 'x=' + -p.r1 + OR + 'x=' + -p.r2, m: 'علامت‌ها را عوض کرده‌ای.' }, { t: 'x=' + p.r1 * p.r2, m: 'حاصل‌ضرب دو ریشه جواب نیست.' }, { t: 'x=' + (p.r1 + p.r2), m: 'جمع دو ریشه جواب نیست.' }, { t: 'x=' + -p.r1 + OR + 'x=' + p.r2, m: 'علامتِ یکی از جواب‌ها اشتباه است.' }]), why: 'هر عامل را جداگانه صفر بگذار: ' + M(p.f1 + '=0') + ' و ' + M(p.f2 + '=0') + '؛ پس ' + M(rootsTex(p)) + '.' }; }
    function mkH2() { var p = pairRoots(false); while (p.a1 === 1) { p = pairRoots(false); } return { type: 'mc', ask: 'جواب‌های معادلهٔ ' + M(eqTex(p)) + ' کدام‌اند؟', opts: mc({ t: rootsTex(p) }, [{ t: 'x=' + p.b1 * -1 + OR + 'x=' + p.r2, m: 'بر ضریب ' + p.a1 + ' تقسیم نکرده‌ای.' }, { t: 'x=' + p.r1 + OR + 'x=' + -p.r2, m: 'علامتِ جواب دوم اشتباه است.' }, { t: 'x=' + -p.r1 + OR + 'x=' + -p.r2, m: 'علامت‌ها عوض شده‌اند.' }, { t: 'x=' + p.b1 + OR + 'x=' + -p.r2, m: 'علامت و تقسیم هر دو اشتباه‌اند.' }]), why: M(p.f1 + '=0') + ' می‌دهد ' + M('x=' + p.r1) + ' و ' + M(p.f2 + '=0') + ' می‌دهد ' + M('x=' + p.r2) + '.' }; }
    function mkH3() {
      var k = choose([1, 1, 2, 3]), f = fform(k), r = f.r2, w = function (t) { return M(t); };
      return { type: 'mc', ask: 'جواب‌های معادلهٔ ' + M(f.tex) + ' کدام‌اند؟', opts: mc({ t: M('x=0' + OR + 'x=' + r) }, [{ t: 'فقط ' + M('x=' + r), m: 'این‌جا دو طرف را تقسیم کرده‌ای و جوابِ ' + M('x=0') + ' را گم کرده‌ای.' }, { t: M('x=' + r + OR + 'x=' + -r), m: 'جواب دوم ' + M('x=' + -r) + ' نیست؛ عامل اول ' + M((f.cf) + 'x=0') + ' می‌دهد ' + M('x=0') + '.' }, { t: M('x=0' + OR + 'x=' + -r), m: 'علامتِ جواب دوم اشتباه است.' }], true), why: 'عامل مشترک بگیر: ' + M(f.fx) + '؛ پس ' + M('x=0') + ' یا ' + M('x=' + r) + '. تقسیم بر x جواب ' + M('x=0') + ' را گم می‌کند.' };
    }
    function mkH4() {
      var q, f, big, tex, ex;
      if (R(0, 1)) { q = pairRoots(false); big = Math.max(q.r1, q.r2); tex = eqTex(q); ex = 'جواب‌ها ' + M(rootsTex(q)) + ' هستند؛ بزرگ‌تر ' + M(String(big)) + ' است.'; }
      else { f = fform(choose([1, 2, 3])); big = Math.max(0, f.r2); tex = f.tex; ex = 'عامل مشترک بگیر: ' + M(f.fx) + '؛ جواب‌ها ' + M('x=0' + OR + 'x=' + f.r2) + ' هستند و بزرگ‌تر ' + M(String(big)) + ' است.'; }
      return { type: 'num', ask: 'معادلهٔ ' + M(tex) + ' را حل کن. جوابِ <b>بزرگ‌تر</b> را بنویس.', lbl: 'x=', ans: big, show: M(String(big)), why: ex };
    }
    function mkH5() {
      var p = pairRoots(false), f = fform(choose([1, 2, 3])), a = choose([2, 3, 4, 5]), x0 = nz(-6, 6);
      var right = ['هر عامل را جدا برابر صفر می‌گذاریم', 'عامل مشترک می‌گیریم تا حاصل‌ضرب بسازیم', 'مثل یک معادلهٔ خطیِ ساده حل می‌کنیم'], order = shuffle([0, 1, 2]);
      return { type: 'match', ask: 'هر معادله را به نخستین کاری که لازم دارد وصل کن.', left: [M(eqTex(p)), M(f.tex), M(lin(a, -a * x0) + '=0')], right: order.map(function (i) { return right[i]; }), key: [0, 1, 2].map(function (i) { return order.indexOf(i); }), show: 'حاصل‌ضرب‌شده ← هر عامل را صفر بگذار؛ دو جملهٔ دارای x ← عامل مشترک؛ ' + M('ax+b=0') + ' ← معادلهٔ خطی', why: 'اگر معادله از اول حاصل‌ضرب برابر صفر است، هر عامل را جدا صفر می‌گذاریم؛ اگر حاصل‌ضرب نیست ولی در هر جمله ' + M('x') + ' هست، عامل مشترک می‌گیریم؛ و معادلهٔ خطیِ ساده با همان روش درس‌های قبل حل می‌شود.' };
    }
    function mkH6() {
      var kind = R(0, 2), L1, L2, L3, bad, txt, p, f;
      if (R(0, 1)) {
        p = pairRoots(false); L1 = eqTex(p);
        if (kind === 0) { L2 = p.f1 + '=0' + AND + p.f2 + '=0'; L3 = rootsTex(p); bad = 1; txt = 'سطر ۲ نادرست است: لازم نیست هر دو عامل با هم صفر شوند؛ باید «یا» بنویسی، نه «و».'; }
        else if (kind === 1) { L2 = p.f1 + '=0' + OR + p.f2 + '=0'; L3 = 'x=' + -p.r1 + OR + 'x=' + p.r2; bad = 2; txt = 'سطر ۳ نادرست است: از ' + M(p.f1 + '=0') + ' می‌رسیم به ' + M('x=' + p.r1) + '، نه ' + M('x=' + -p.r1) + '.'; }
        else { L2 = p.f1 + '=0' + OR + p.f2 + '=0'; L3 = rootsTex(p); bad = -1; txt = 'همهٔ سطرها درست‌اند: هر عامل جداگانه صفر شده و علامت‌ها درست جابه‌جا شده‌اند.'; }
      } else {
        f = fform(choose([1, 2, 3])); L1 = f.tex;
        if (kind === 0) { L2 = f.fac + '=0'; L3 = 'x=' + f.r2; bad = 1; txt = 'سطر ۲ نادرست است: دو طرف را تقسیم کرده‌ای و جواب ' + M('x=0') + ' گم شده است. درست‌اش عامل‌گیری است: ' + M(f.fx) + '.'; }
        else if (kind === 1) { L2 = f.fx; L3 = 'x=' + f.r2; bad = 2; txt = 'سطر ۳ نادرست است: عاملِ ' + M(f.cf + 'x') + ' هم صفر می‌شود؛ جواب‌ها ' + M('x=0' + OR + 'x=' + f.r2) + ' هستند.'; }
        else { L2 = f.fx; L3 = 'x=0' + OR + 'x=' + f.r2; bad = -1; txt = 'همهٔ سطرها درست‌اند: عامل مشترک گرفته شده و هر عامل جداگانه صفر شده است.'; }
      }
      return { type: 'mc', ask: 'معادلهٔ ' + M(L1) + ' به این صورت حل شده است:<ol class="e3-final-lines"><li>' + M(L1) + '</li><li>' + M(L2) + '</li><li>' + M(L3) + '</li></ol>کدام گزینه درست است؟', opts: [{ h: 'سطر ۲ نادرست است', ok: bad === 1 }, { h: 'سطر ۳ نادرست است', ok: bad === 2 }, { h: 'همهٔ سطرها درست‌اند', ok: bad < 0 }, { h: 'سطر ۱ نادرست است', ok: false }], why: txt };
    }
    return {
      choose: choose, nz: nz, coef: coef, ax: ax, lin: lin, OR: OR, AND: AND, pv: pv, pairRoots: pairRoots, fac: fac, eqTex: eqTex, rootsTex: rootsTex, sorted2: sorted2, fform: fform,
      genFact: genFact, genRoot: genRoot, mkH1: mkH1, mkH2: mkH2, mkH3: mkH3, mkH4: mkH4, mkH5: mkH5, mkH6: mkH6
    };
};
