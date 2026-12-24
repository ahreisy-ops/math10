/* محاسبهٔ درس E05 (معادلهٔ کسری و پرانتزی) — توابع خالص، بدون DOM.
   فقط داده‌های ساده؛ تصادفی‌بودن فقط از u.R و u.shuffle. نمایش در E05.js است.
   u: { R, M, shuffle, mc, gcd } */
window.CALC = window.CALC || {};
window.CALC.E05 = function (u) {
    var R = u.R, shuffle = u.shuffle, mc = u.mc, gcd = u.gcd, abs = Math.abs;
    var choose = function (a) { return a[R(0, a.length - 1)]; };
    var nz = function (a, b) { var v = 0; while (v === 0) { v = R(a, b); } return v; };
    var sgn = function (n) { return n < 0 ? '-' + (-n) : '+' + n; };
    var coef = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
    var ax = function (a) { return coef(a) + 'x'; };
    var lin = function (a, b) { var s = ax(a); if (b > 0) { s += '+' + b; } else if (b < 0) { s += '-' + (-b); } return s; };
    var fm = function (n) { return n < 0 ? '(' + n + ')' : String(n); };
    var REL = { lt: '\\lt ', gt: '\\gt ', le: '\\leq ', ge: '\\geq ' }, RELT = { lt: '<', gt: '>', le: '≤', ge: '≥' };
    var RELS = ['lt', 'gt', 'le', 'ge'];
    var lcm = function (a, b) { return a * b / gcd(a, b); };
    var dfr = function (n, d) { return '\\dfrac{' + n + '}{' + d + '}'; };
    function rat(n, d) { var g = gcd(n, d) || 1, s = (n < 0) !== (d < 0) ? -1 : 1; n = abs(n) / g; d = abs(d) / g; return d === 1 ? String(s * n) : (s < 0 ? '-' : '') + dfr(n, d); }
    function eqs(l, r) { return l + '=' + r; }
    function xs(a) { return ax(a); }   // ضریب x
    function pairOpts(correct, wrongs) { return mc({ t: correct }, wrongs); }
    /* گام‌ها برای کسر و پرانتز: خروجی همان قالب K.guide */
    function genFrac() {
      var kind = choose(['two', 'one', 'cross', 'two']), steps = [], tex, x0;
      if (kind === 'one') {
        var a = choose([2, 3, 4, 5]), b = nz(-6, 8), c;
        x0 = a * nz(-5, 8); c = x0 / a + b; tex = dfr('x', a) + (b > 0 ? '+' : '-') + abs(b) + '=' + c;
        steps.push({ ask: 'ابتدا عدد ' + '$' + String(b) + '$' + ' را از دو طرف حذف می‌کنیم. خط بعدی کدام است؟', opts: pairOpts(eqs(dfr('x', a), c - b), [{ t: eqs(dfr('x', a), c + b), m: 'برای حذف ' + (b > 0 ? '+' : '-') + abs(b) + ' باید ' + (b > 0 ? 'کم' : 'اضافه') + ' کنی.' }, { t: eqs('x', c - b), m: 'x/' + a + ' با x فرق دارد؛ هنوز بر ' + a + ' تقسیم شده است.' }, { t: eqs(dfr('x', a), b - c), m: 'علامت طرف راست اشتباه شد.' }]), line: eqs(dfr('x', a), c - b), why: 'جملهٔ ثابت حذف شد.' });
        steps.push({ ask: 'برای حذف مخرج ' + '$' + String(a) + '$' + '، دو طرف را در ' + '$' + String(a) + '$' + ' ضرب می‌کنیم. جواب کدام است؟', opts: pairOpts(eqs('x', a * (c - b)), [{ t: eqs('x', rat(c - b, a)), m: 'باید ضرب کنی، نه تقسیم.' }, { t: eqs('x', c - b), m: 'طرف راست را هم در ' + a + ' ضرب کن.' }, { t: eqs('x', a * c - b), m: 'عدد ' + b + ' قبلاً حذف شده؛ کل طرف راست را در ' + a + ' ضرب کن.' }]), line: eqs('x', a * (c - b)), why: 'ضرب در مخرج، کسر را حذف می‌کند.' });
      } else if (kind === 'cross') {
        var a2 = choose([2, 3, 4, 5]), p = nz(-6, 6), q2 = nz(-4, 5); x0 = a2 * q2 - p; tex = dfr('x' + sgn(p), a2) + '=' + q2;
        steps.push({ ask: 'دو طرف را در ' + '$' + String(a2) + '$' + ' ضرب می‌کنیم تا مخرج حذف شود. خط بعدی کدام است؟', opts: pairOpts(eqs('x' + sgn(p), a2 * q2), [{ t: eqs('x' + sgn(p), q2), m: 'طرف راست را هم باید در ' + a2 + ' ضرب کنی.' }, { t: eqs('x' + sgn(p), rat(q2, a2)), m: 'باید ضرب کنی، نه تقسیم.' }, { t: eqs('x', a2 * q2), m: 'عدد ' + p + ' داخل صورت را هنوز حذف نکرده‌ایم.' }]), line: eqs('x' + sgn(p), a2 * q2), why: 'مخرج حذف شد.' });
        steps.push({ ask: 'حالا ' + '$' + String(p) + '$' + ' را به طرف دیگر می‌بریم. جواب کدام است؟', opts: pairOpts(eqs('x', x0), [{ t: eqs('x', a2 * q2 + p), m: 'هنگام حذف ' + sgn(p) + ' باید عملِ وارون انجام شود.' }, { t: eqs('x', q2 - p), m: 'اول باید طرف راست را در ' + a2 + ' ضرب می‌کردی.' }, { t: eqs('x', -x0), m: 'علامت جواب اشتباه شد.' }]), line: eqs('x', x0), why: 'جواب به دست آمد.' });
      } else {
        var d1 = choose([2, 3, 4, 5, 6]), d2 = choose([2, 3, 4, 5, 6]); while (d2 === d1) { d2 = choose([2, 3, 4, 5, 6]); }
        var L = lcm(d1, d2), k = R(1, 3), c3, pp = L / d1, qq = L / d2;
        x0 = L * k; c3 = x0 / d1 + x0 / d2; tex = dfr('x', d1) + '+' + dfr('x', d2) + '=' + c3;
        steps.push({ ask: 'برای حذف مخرج‌ها، دو طرف را در چه عددی ضرب کنیم؟ (کوچک‌ترین عدد ممکن)', opts: pairOpts('\\times ' + L, [{ t: '\\times ' + d1 * d2, m: d1 * d2 === L ? '' : 'با ضرب در ' + d1 * d2 + ' هم مخرج‌ها حذف می‌شوند، ولی عدد بزرگ‌تر از لازم است. کوچک‌ترین مضرب مشترک (ک.م.م) ' + L + ' است.' }, { t: '\\times ' + d1, m: 'مخرج ' + d2 + ' با این ضرب حذف نمی‌شود.' }, { t: '\\times ' + d2, m: 'مخرج ' + d1 + ' با این ضرب حذف نمی‌شود.' }, { t: '\\times ' + (d1 + d2), m: 'مجموع مخرج‌ها ربطی به مخرج مشترک ندارد.' }]), line: '\\times ' + L, why: 'ک.م.م مخرج‌ها ' + L + ' است.' });
        steps.push({ ask: 'همهٔ جمله‌ها (حتی عدد طرف راست) را در ' + '$' + String(L) + '$' + ' ضرب می‌کنیم. خط بعدی کدام است؟', opts: pairOpts(eqs(xs(pp) + '+' + xs(qq), L * c3), [{ t: eqs(xs(pp) + '+' + xs(qq), c3), m: 'عدد طرف راست را هم باید در ' + L + ' ضرب کنی.' }, { t: eqs(xs(pp) + '+' + xs(qq), L + c3), m: 'ضرب را با جمع قاطی کرده‌ای.' }, { t: eqs(xs(pp) + '+' + dfr('x', d2), L * c3), m: 'جملهٔ دوم را هم باید در ' + L + ' ضرب کنی.' }]), line: eqs(xs(pp) + '+' + xs(qq), L * c3), why: 'همهٔ جمله‌ها در ' + L + ' ضرب شدند.' });
        steps.push({ ask: 'جمله‌های $x$ را جمع کن و $x$ را پیدا کن.', opts: pairOpts(eqs('x', x0), [{ t: eqs('x', L * c3), m: 'باید بر ضریب ' + (pp + qq) + ' تقسیم کنی.' }, { t: eqs('x', c3), m: 'طرف راست پس از ضرب ' + L * c3 + ' است، نه ' + c3 + '.' }, { t: eqs('x', x0 + L), m: 'محاسبه را دوباره بررسی کن: ' + L * c3 + '÷' + (pp + qq) + '.' }]), line: eqs('x', x0), why: '$' + (xs(pp) + '+' + xs(qq) + '=' + (pp + qq) + 'x') + '$' + ' و ' + '$' + eqs(L * c3, (pp + qq) + '\\times ' + x0) + '$' + '.' });
      }
      return { tex: tex, steps: steps, end: 'جواب: ' + '$' + 'x=' + x0 + '$', ov: { one: 'کسر تنهاست؛ پس اول عددِ کنارش را کنار می‌گذاریم تا کسر تنها بماند، و بعد ضرب در مخرج آن را از بین می‌برد.', cross: 'صورتِ کسر دو جمله دارد و مخرج فقط یک عدد است؛ ضرب در همان عدد مخرج را برمی‌دارد و یک معادلهٔ خطیِ ساده می‌ماند.', two: 'دو کسر با مخرج‌های متفاوت داریم؛ ک.م.م مخرج‌ها هر دو را یک‌جا از بین می‌برد.' }[kind] };
    }
    function genParen() {
      var kind = choose(['p1', 'p1', 'neg']), steps = [], tex, x0;
      if (kind === 'p1') {
        var a = choose([2, 3, 4]), b = nz(-6, 6), c = choose([1, 2, 3, 5].filter(function (z) { return z !== a; })), d; x0 = nz(-6, 8); d = a * (x0 + b) - c * x0;
        var m = a - c, ab = a * b;
        tex = a + '(x' + sgn(b) + ')=' + lin(c, d);
        steps.push({ ask: 'پرانتز را باز می‌کنیم: ' + '$' + String(a) + '$' + ' را در هر دو جملهٔ داخل پرانتز ضرب کن. خط بعدی کدام است؟', opts: pairOpts(eqs(xs(a) + sgn(ab), lin(c, d)), [{ t: eqs(xs(a) + sgn(b), lin(c, d)), m: 'عدد ' + a + ' را فقط در x ضرب کرده‌ای؛ جملهٔ دوم هم باید ضرب شود.' }, { t: eqs(xs(a) + sgn(-ab), lin(c, d)), m: 'علامت جملهٔ دوم پس از ضرب را اشتباه کرده‌ای.' }, { t: eqs('x' + sgn(ab), lin(c, d)), m: 'ضریب x هم باید در ' + a + ' ضرب شود.' }]), line: eqs(xs(a) + sgn(ab), lin(c, d)), why: 'عدد بیرون پرانتز در همهٔ جمله‌های داخل پرانتز ضرب شد.' });
        steps.push({ ask: 'جمله‌های $x$ را به یک طرف و عددها را به طرف دیگر ببر. خط بعدی کدام است؟', opts: pairOpts(eqs(xs(m), d - ab), [{ t: eqs(xs(m), d + ab), m: 'جملهٔ ' + sgn(ab) + ' با جابه‌جایی علامتش عوض می‌شود.' }, { t: eqs(xs(a + c), d - ab), m: 'x ها را باید کم کنی، نه جمع.' }, { t: eqs(xs(m), ab - d), m: 'علامت طرف راست اشتباه شد.' }]), line: eqs(xs(m), d - ab), why: 'جمله‌ها با تغییر علامت جابه‌جا شدند.' });
        steps.push({ ask: 'دو طرف را بر ضریب $x$ تقسیم کن. جواب کدام است؟', opts: pairOpts(eqs('x', x0), [{ t: eqs('x', d - ab), m: 'باید بر ضریب ' + m + ' تقسیم کنی.' }, { t: eqs('x', -x0), m: 'علامت جواب اشتباه شد.' }, { t: eqs('x', rat(d - ab, a + c)), m: 'ضریب x برابر ' + m + ' است، نه ' + (a + c) + '.' }]), line: eqs('x', x0), why: 'جواب به دست آمد.' });
      } else {
        var a3 = nz(1, 9), p = nz(-6, 6); x0 = nz(-6, 8); var c3 = a3 - (x0 - p);
        tex = a3 + '-(x' + sgn(-p) + ')=' + c3;
        steps.push({ ask: 'پرانتز با علامتِ منفیِ پشتش باز می‌شود: علامتِ هر دو جملهٔ داخل را عوض کن. خط بعدی کدام است؟', opts: pairOpts(eqs(a3 + '-x' + sgn(p), c3), [{ t: eqs(a3 + '-x' + sgn(-p), c3), m: 'علامتِ منفی باید علامت جملهٔ دوم را هم عوض کند.' }, { t: eqs(a3 + '+x' + sgn(-p), c3), m: 'علامت جملهٔ اول داخل پرانتز را هم عوض کن (x به −x تبدیل می‌شود).' }, { t: eqs(a3 + '-x' + sgn(p) + '+' + '0', c3 + 1), m: 'خط را دوباره از اول بنویس.' }]), line: eqs(a3 + '-x' + sgn(p), c3), why: 'منفیِ بیرون پرانتز، علامتِ تک‌تکِ جمله‌ها را عوض کرد.' });
        steps.push({ ask: 'اعداد را به طرف راست ببر. خط بعدی کدام است؟', opts: pairOpts(eqs('-x', c3 - a3 - p), [{ t: eqs('-x', c3 - a3 + p), m: 'علامت ' + sgn(p) + ' با جابه‌جایی عوض می‌شود.' }, { t: eqs('x', c3 - a3 - p), m: 'علامتِ منفیِ x را از دست داده‌ای.' }, { t: eqs('-x', c3 + a3 - p), m: 'علامت ' + a3 + ' با جابه‌جایی عوض می‌شود.' }]), line: eqs('-x', c3 - a3 - p), why: 'اعداد به طرف راست رفتند.' });
        steps.push({ ask: 'دو طرف را در $-1$ ضرب کن (یا بر $-1$ تقسیم). جواب کدام است؟', opts: pairOpts(eqs('x', x0), [{ t: eqs('x', c3 - a3 - p), m: 'باید علامتِ عدد طرف راست هم عوض شود.' }, { t: eqs('x', -x0), m: 'علامت جواب اشتباه شد.' }, { t: eqs('x', a3 + p + c3), m: 'محاسبه را دوباره بررسی کن.' }]), line: eqs('x', x0), why: 'علامتِ دو طرف عوض شد.' });
      }
      return { tex: tex, steps: steps, end: 'جواب: ' + '$' + 'x=' + x0 + '$', ov: { p1: 'پرانتز جلوی جمله‌های x را گرفته است؛ پس اول باز می‌شود، و بعد x‌ها یک طرف و عددها طرف دیگر می‌روند.', neg: 'منفیِ جلوی پرانتز علامتِ هر دو جمله‌ی داخلش را برمی‌گرداند؛ بعد از بازشدن، معادله یک معادلهٔ خطیِ معمولی است.' }[kind] };
    }
    function genMix() { return R(0, 1) ? genFrac() : genParen(); }
    /* مخرج صفر: عددهای تازهٔ کارگاه */
    function zeroPick() {
      var k = nz(-3, 5), c = choose([1, 1, 2, 3]), a = R(-3, 3), sw = R(0, 1) === 1;
      if (c * k + a === 0) { a = a === 3 ? 2 : a + 1; }
      return { k: k, c: c, a: a, sw: sw, den: 'x' + (k > 0 ? '-' + k : '+' + (-k)) };
    }
    /* پرانتزبازکن: ضریب و ثابت تازه */
    function distPick() { var a = choose([2, 3, 4, -1, -2, -3]), b = nz(-6, 6), c = nz(-5, 7); while (c === 0) { c = nz(-5, 7); } return { a: a, b: b, c: c }; }
    /* آزمون پایانی */
    function mkG1() { var a = choose([2, 3, 4, 5]), b = nz(-6, 8), x0 = a * nz(-5, 8), c = x0 / a + b; return { type: 'num', ask: 'معادلهٔ ' + '$' + (dfr('x', a) + (b > 0 ? '+' : '-') + abs(b) + '=' + c) + '$' + ' را حل کن و مقدارِ $x$ را بنویس.', lbl: 'x=', ans: x0, show: '$' + String(x0) + '$', why: 'اول ' + '$' + String(b) + '$' + ' را حذف کن: ' + '$' + eqs(dfr('x', a), c - b) + '$' + '؛ بعد دو طرف را در ' + '$' + String(a) + '$' + ' ضرب کن: ' + '$' + 'x=' + x0 + '$' + '.' }; }
    function mkG2() {
      var d1 = choose([2, 3, 4, 5]), d2 = choose([2, 3, 4, 5, 6]); while (d2 === d1) { d2 = choose([2, 3, 4, 5, 6]); }
      var L = lcm(d1, d2), x0 = L * R(1, 3), c = x0 / d1 + x0 / d2, pp = L / d1, qq = L / d2;
      return { type: 'mc', ask: 'جواب معادلهٔ ' + '$' + (dfr('x', d1) + '+' + dfr('x', d2) + '=' + c) + '$' + ' کدام است؟', opts: mc({ t: 'x=' + x0 }, [{ t: 'x=' + L * c, m: 'پس از ضرب در ' + L + ' باید بر ' + (pp + qq) + ' تقسیم کنی.' }, { t: 'x=' + rat(c, 2), m: 'باید مخرج‌ها را حذف کنی، نه اینکه عدد را نصف کنی.' }, { t: 'x=' + (x0 + L), m: 'محاسبه را بررسی کن.' }, { t: 'x=' + c, m: 'طرف راست را هم در ' + L + ' ضرب کن.' }]), why: 'مخرج مشترک ' + '$' + String(L) + '$' + ' است: ' + '$' + eqs(xs(pp) + '+' + xs(qq), L * c) + '$' + '، پس ' + '$' + 'x=' + x0 + '$' + '.' };
    }
    function mkG3() {
      var a = choose([2, 3, 4]), b = nz(-6, 6), c = choose([1, 2, 3, 5].filter(function (z) { return z !== a; })), x0 = nz(-6, 8), d = a * (x0 + b) - c * x0, ab = a * b, m = a - c;
      return { type: 'mc', ask: 'جواب معادلهٔ ' + '$' + (a + '(x' + sgn(b) + ')=' + lin(c, d)) + '$' + ' کدام است؟', opts: mc({ t: 'x=' + x0 }, [{ t: 'x=' + rat(d + b, a - c), m: 'عدد ' + a + ' را فقط در x ضرب کرده‌ای؛ باید در ' + b + ' هم ضرب شود.' }, { t: 'x=' + -x0, m: 'علامت جواب اشتباه شد.' }, { t: 'x=' + rat(d + ab, m), m: 'علامت ' + sgn(ab) + ' را هنگام جابه‌جایی عوض نکرده‌ای.' }, { t: 'x=' + (d - ab), m: 'باید بر ضریب ' + m + ' تقسیم کنی.' }]), why: 'پرانتز را باز کن: ' + '$' + eqs(xs(a) + sgn(ab), lin(c, d)) + '$' + '؛ جمله‌ها را جابه‌جا کن: ' + '$' + eqs(xs(m), d - ab) + '$' + '؛ پس ' + '$' + 'x=' + x0 + '$' + '.' };
    }
    function mkG4() {
      var k = R(2, 6), m, n;
      if (R(0, 1)) {
        return { type: 'mc', ask: 'جواب معادلهٔ زیر کدام است؟<div class="e3-eq" style="margin-top:6px">' + '$' + (dfr('x', 'x-' + k) + '=' + dfr(k, 'x-' + k)) + '$' + '</div>', opts: shuffle([{ h: '$' + 'x=' + k + '$', ok: false }, { h: 'هر عددی به‌جز ' + '$' + String(k) + '$', ok: false }, { h: '$x=0$', ok: false }, { h: 'معادله جواب ندارد', ok: true }]), why: 'اگر دو طرف را در ' + '$' + 'x-' + k + '$' + ' ضرب کنیم، به ' + '$' + 'x=' + k + '$' + ' می‌رسیم؛ ولی ' + '$' + 'x=' + k + '$' + ' مخرج را صفر می‌کند و قابل‌قبول نیست؛ پس معادله جواب ندارد.' };
      }
      m = choose([2, 3, 4]); n = choose([1, 2]);
      return { type: 'mc', ask: 'جواب معادلهٔ زیر کدام است؟<div class="e3-eq" style="margin-top:6px">' + '$' + (dfr(m * n, 'x-' + k) + '=' + m) + '$' + '</div>', opts: shuffle([{ h: '$' + 'x=' + (k + n) + '$', ok: true }, { h: '$' + 'x=' + k + '$', ok: false }, { h: '$' + 'x=' + (n === k ? k + n + 1 : n) + '$', ok: false }, { h: 'معادله جواب ندارد', ok: false }]), why: 'دو طرف را در ' + '$' + 'x-' + k + '$' + ' ضرب کن: ' + '$' + (m * n + '=' + m + '(x-' + k + ')') + '$' + '، پس ' + '$' + 'x-' + k + '=' + n + '$' + ' و ' + '$' + 'x=' + (k + n) + '$' + '. این عدد مخرج را صفر نمی‌کند (مخرج می‌شود ' + '$' + String(n) + '$' + ')، پس قابل‌قبول است.' };
    }
    function mkG5() {
      var a = choose([2, 3, 4]), b = nz(-6, 6), c = choose([1, 2, 3, 5].filter(function (z) { return z !== a; })), x0 = nz(-6, 8), d = a * (x0 + b) - c * x0;
      var d1 = choose([2, 3, 4]), d2 = choose([5, 6]), L = lcm(d1, d2), x1 = L * R(1, 3), c2 = x1 / d1 + x1 / d2, k = R(2, 6);
      var right = ['باز کردن پرانتز', 'ضرب در ک.م.م مخرج‌های عددی', 'ضرب در مخرجِ دارای x، و سنجش جواب در پایان'], order = shuffle([0, 1, 2]);
      return { type: 'match', ask: 'هر معادله را به نخستین کاری که لازم دارد وصل کن.', left: ['$' + (a + '(x' + sgn(b) + ')=' + lin(c, d)) + '$', '$' + (dfr('x', d1) + '+' + dfr('x', d2) + '=' + c2) + '$', '$' + (dfr('x', 'x-' + k) + '+1=' + dfr(k, 'x-' + k)) + '$'], right: order.map(function (i) { return right[i]; }), key: [0, 1, 2].map(function (i) { return order.indexOf(i); }), show: 'معادلهٔ پرانتزی ← باز کردن پرانتز؛ کسرهای عددی ← ضرب در ک.م.م؛ مخرجِ دارای x ← ضرب در آن مخرج و سنجش در پایان', why: 'پرانتز جلوی جمع‌شدنِ x‌ها را می‌گیرد؛ مخرج‌های عددی با ک.م.م از بین می‌روند؛ و مخرجی که x دارد ممکن است صفر شود، پس جواب را باید در پایان سنجید.' };
    }
    function mkG6p() {
      var a = choose([2, 3, 4]), b = nz(-6, 6), c = choose([1, 2, 3, 5].filter(function (z) { return z !== a; })), x0 = nz(-6, 8), d = a * (x0 + b) - c * x0, ab = a * b, m = a - c, kind = R(0, 2), L1 = a + '(x' + sgn(b) + ')=' + lin(c, d), L2, L3, bad, txt;
      if (kind === 0) { L2 = eqs(xs(a) + sgn(b), lin(c, d)); L3 = eqs(xs(m), d - b); bad = 1; txt = 'سطر 2 نادرست است: عدد ' + a + ' باید در جملهٔ دوم پرانتز هم ضرب شود (' + '$' + sgn(ab) + '$' + ' نه ' + '$' + sgn(b) + '$' + ').'; }
      else if (kind === 1) { L2 = eqs(xs(a) + sgn(ab), lin(c, d)); L3 = eqs(xs(m), d + ab); bad = 2; txt = 'سطر 3 نادرست است: ' + '$' + sgn(ab) + '$' + ' با جابه‌جایی باید علامتش عوض شود و ' + '$' + String(d - ab) + '$' + ' بشود.'; }
      else { L2 = eqs(xs(a) + sgn(ab), lin(c, d)); L3 = eqs(xs(m), d - ab); bad = -1; txt = 'همهٔ سطرها درست‌اند: پرانتز کامل باز شده و جمله‌ها با تغییر علامت جابه‌جا شده‌اند.'; }
      return { type: 'mc', ask: 'معادلهٔ ' + '$' + L1 + '$' + ' به این صورت حل شده است:<ol class="e3-final-lines"><li>' + '$' + L1 + '$' + '</li><li>' + '$' + L2 + '$' + '</li><li>' + '$' + L3 + '$' + '</li></ol>کدام گزینه درست است؟', opts: [{ h: 'سطر 2 نادرست است', ok: bad === 1 }, { h: 'سطر 3 نادرست است', ok: bad === 2 }, { h: 'همهٔ سطرها درست‌اند', ok: bad < 0 }, { h: 'سطر 1 نادرست است', ok: false }], why: txt };
    }
    function mkG6f() {
      var d1 = choose([2, 3, 4, 5]), d2 = choose([2, 3, 4, 5, 6]); while (d2 === d1) { d2 = choose([2, 3, 4, 5, 6]); }
      var L = lcm(d1, d2), x0 = L * R(1, 3), c = x0 / d1 + x0 / d2, pp = L / d1, qq = L / d2, kind = R(0, 2), L1 = dfr('x', d1) + '+' + dfr('x', d2) + '=' + c, L2, L3, bad, txt;
      if (kind === 0) { L2 = eqs(xs(pp) + '+' + xs(qq), c); L3 = eqs('x', rat(c, pp + qq)); bad = 1; txt = 'سطر 2 نادرست است: ضرب در ' + L + ' باید به عدد طرف راست هم برسد؛ درستش ' + '$' + eqs(xs(pp) + '+' + xs(qq), L * c) + '$' + ' است.'; }
      else if (kind === 1) { L2 = eqs(xs(pp) + '+' + xs(qq), L * c); L3 = eqs('x', L * c); bad = 2; txt = 'سطر 3 نادرست است: ' + '$' + (xs(pp) + '+' + xs(qq) + '=' + xs(pp + qq)) + '$' + ' و باید بر ' + (pp + qq) + ' تقسیم کنی؛ درستش ' + '$' + 'x=' + x0 + '$' + ' است.'; }
      else { L2 = eqs(xs(pp) + '+' + xs(qq), L * c); L3 = eqs('x', x0); bad = -1; txt = 'همهٔ سطرها درست‌اند: ضرب در ' + L + ' روی همهٔ جمله‌ها انجام شده و بعد بر ' + (pp + qq) + ' تقسیم شده است.'; }
      return { type: 'mc', ask: 'معادلهٔ ' + '$' + L1 + '$' + ' به این صورت حل شده است:<ol class="e3-final-lines"><li>' + '$' + L1 + '$' + '</li><li>' + '$' + L2 + '$' + '</li><li>' + '$' + L3 + '$' + '</li></ol>کدام گزینه درست است؟', opts: [{ h: 'سطر 2 نادرست است', ok: bad === 1 }, { h: 'سطر 3 نادرست است', ok: bad === 2 }, { h: 'همهٔ سطرها درست‌اند', ok: bad < 0 }, { h: 'سطر 1 نادرست است', ok: false }], why: txt };
    }
    function mkG6() { return R(0, 1) ? mkG6p() : mkG6f(); }
    var addc = function (n) { return n === 0 ? '' : n > 0 ? '+' + n : '-' + (-n); };
    function genMachine() {
      var kind = choose(['paren', 'frac', 'both', 'lin']), r = { need: [kind === 'paren' || kind === 'both', kind === 'frac' || kind === 'both'] }, x0, V, a, b, c, d, ab;
      if (kind === 'paren') {
        a = choose([2, 3, 4]); b = nz(-6, 6); c = choose([1, 2, 3, 5].filter(function (z) { return z !== a; })); x0 = nz(-6, 8); d = a * (x0 + b) - c * x0; ab = a * b; V = a * (x0 + b);
        r.tex = a + '(x' + sgn(b) + ')=' + lin(c, d);
        r.st = [[eqs(xs(a) + sgn(ab), lin(c, d))], null, [eqs(xs(a - c), d - ab), 'x=' + x0], [a + '(' + x0 + sgn(b) + ')=' + V, c + '\\times' + fm(x0) + addc(d) + '=' + V]];
      } else if (kind === 'frac') {
        var d1 = choose([2, 3, 4, 5]), d2 = choose([2, 3, 4, 5, 6]); while (d2 === d1) { d2 = choose([2, 3, 4, 5, 6]); }
        var L = lcm(d1, d2), pp = L / d1, qq = L / d2; x0 = L * R(1, 3); c = x0 / d1 + x0 / d2;
        r.tex = dfr('x', d1) + '+' + dfr('x', d2) + '=' + c;
        r.st = [null, [eqs(xs(pp) + '+' + xs(qq), L * c)], [eqs(xs(pp + qq), L * c), 'x=' + x0], [dfr(x0, d1) + '+' + dfr(x0, d2) + '=' + c]];
      } else if (kind === 'both') {
        d = choose([2, 3, 4]); var k = nz(-3, 4); x0 = d * k; a = choose([2, 3]); b = nz(-4, 4); var e = a * (x0 + b) - k; ab = a * b; V = a * (x0 + b);
        r.tex = a + '(x' + sgn(b) + ')=' + dfr('x', d) + addc(e);
        r.st = [[eqs(xs(a) + sgn(ab), dfr('x', d) + addc(e))], [eqs(xs(d * a) + sgn(d * ab), 'x' + addc(d * e))], [eqs(xs(d * a - 1), d * e - d * ab), 'x=' + x0], [a + '(' + x0 + sgn(b) + ')=' + V, dfr(x0, d) + addc(e) + '=' + V]];
      } else {
        a = choose([3, 4, 5]); c = choose([1, 2]); b = nz(-6, 6); x0 = nz(-6, 8); d = a * x0 + b - c * x0; V = a * x0 + b;
        r.tex = lin(a, b) + '=' + lin(c, d);
        r.st = [null, null, [eqs(xs(a - c), d - b), 'x=' + x0], [a + '\\times' + fm(x0) + addc(b) + '=' + V, c + '\\times' + fm(x0) + addc(d) + '=' + V]];
      }
      return r;
    }
    return {
      choose: choose, nz: nz, sgn: sgn, coef: coef, ax: ax, lin: lin, fm: fm, REL: REL, RELT: RELT, RELS: RELS,
      lcm: lcm, dfr: dfr, rat: rat, eqs: eqs, xs: xs, addc: addc,
      genFrac: genFrac, genParen: genParen, genMix: genMix, zeroPick: zeroPick, distPick: distPick, genMachine: genMachine,
      mkG1: mkG1, mkG2: mkG2, mkG3: mkG3, mkG4: mkG4, mkG5: mkG5, mkG6p: mkG6p, mkG6f: mkG6f, mkG6: mkG6
    };
};
