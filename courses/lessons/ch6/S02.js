/* درس S02 — اجتماع، اشتراک، تفاضل و متمم
   تمام تمرین‌ها اعداد تصادفی می‌سازند و پاسخ را با محاسبهٔ دقیق می‌سنجند. */
window.LESSONS = window.LESSONS || {};
window.LESSONS.S02 = {
  needs: ['utils', 'inputs', 'kit'],
  calc: true,   /* منطق محاسبه در S02.calc.js (window.CALC.S02) */
  /* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
  setup: function (K0) {
    var K = Object.create(K0), H = K0.lk(K);
    var fa = H.fa, R = H.R, shuffle = H.shuffle, fb = H.fb, T = H.T, M = H.M, AL = H.AL, rr = H.rr, fix = H.fix, pick = H.pick, setTex = H.setTex, sorted = H.sorted, sample = H.sample;
    var C = window.CALC.S02(H);
    var MARK = 'var(--mark)', REGN = { a: 'فقط A', ab: 'اشتراک', b: 'فقط B', o: 'بیرون از هر دو' };
        var defTex = function (S, withU) { return '\\begin{aligned}A&=' + setTex(S.A) + '\\\\B&=' + setTex(S.B) + (withU ? '\\\\U&=' + setTex(S.U) : '') + '\\end{aligned}'; };
    var shaded = function (S, i, big) { var w = C.regionsOf(i), fl = {};['a', 'ab', 'b', 'o'].forEach(function (r) { if (w[r]) { fl[r] = MARK; } }); return H.venn({ A: S.A, B: S.B, U: S.U, fill: fl, big: big }); };

    /* ============ ۱) رنگ‌آمیزی نمودار ون ============ */
    K.paint = function (host) {
      var S, ex, sel, msg, solved;
      function newQ() { var q = C.newPaintQ(); S = q.S; ex = q.i; sel = {}; msg = ''; solved = false; paint(); }
      function paint() {
        var h = '<p class="ask">ناحیه‌هایی را که نمایندهٔ ' + M(C.tex[ex]) + ' هستند، با کلیک رنگ کن:</p>' + K.dm(defTex(S, true));
        var fl = {}; Object.keys(sel).forEach(function (r) { if (sel[r]) { fl[r] = MARK; } });
        h += H.venn({ A: S.A, B: S.B, U: S.U, fill: fl, reg: !solved, big: true });
        if (solved) { h += fb(true, 'درست است! ✓') + K.dm(C.tex[ex] + '=' + setTex(C.result(S, ex))); }
        else { h += '<div class="lk-cap">' + msg + '</div><div class="opts"><button type="button" class="btn" data-ck="1">بررسی</button><button type="button" class="btn" data-cl="1">بازنشانی</button></div>'; }
        h += '<div class="opts"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (solved ? 'عبارت بعدی' : 'عبارت دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      function check() {
        var c = C.checkRegions(ex, sel), miss = c.miss.map(function (r) { return REGN[r]; }), extra = c.extra.map(function (r) { return REGN[r]; });
        if (!miss.length && !extra.length) { solved = true; msg = ''; } else { msg = '<span class="lk-bad">' + (extra.length ? 'ناحیهٔ «' + extra[0] + '» جزو این عبارت نیست. ' : '') + (miss.length ? 'ناحیهٔ «' + miss[0] + '» را هم باید رنگ کنی.' : '') + '</span>'; }
        paint();
      }
      host.addEventListener('click', function (e) {
        var t = e.target, reg = t.getAttribute && t.getAttribute('data-reg'), b = t.closest && t.closest('button');
        if (reg && !solved) { sel[reg] = !sel[reg]; msg = ''; paint(); return; }
        if (!b) { return; }
        if (b.dataset.ck) { check(); } else if (b.dataset.cl) { sel = {}; msg = ''; paint(); } else if (b.dataset.nx) { newQ(); }
      });
      host.dataset.ready = '1'; newQ();
    };

    /* ============ نمودار ون با توضیح هر ناحیه ============ */
    K.zones = function (host) {
      var A = [1, 2, 3, 4], B = [3, 4, 5], U = [1, 2, 3, 4, 5, 6, 7], sel = '';
      var TX = {
        a: 'فقط در ' + M('A') + ': عددهایی که در ' + M('A') + ' هستند ولی در ' + M('B') + ' نیستند، یعنی ' + M(setTex([1, 2])) + '.',
        ab: 'اشتراک: عددهایی که هم در ' + M('A') + ' هستند و هم در ' + M('B') + '، یعنی ' + M(setTex([3, 4])) + '.',
        b: 'فقط در ' + M('B') + ': عددهایی که در ' + M('B') + ' هستند ولی در ' + M('A') + ' نیستند، یعنی ' + M(setTex([5])) + '.',
        o: 'بیرون از هر دو: عددهایی از مجموعهٔ مرجع ' + M('U') + ' که نه در ' + M('A') + ' هستند و نه در ' + M('B') + '، یعنی ' + M(setTex([6, 7])) + '.'
      };
      function paint() {
        var fl = {}; if (sel) { fl[sel] = MARK; }
        host.innerHTML = rr('<p class="ask">روی هر ناحیهٔ نمودار بزن تا ببینی چه عددهایی در آن قرار دارند:</p>' + H.venn({ A: A, B: B, U: U, fill: fl, reg: true, big: true }) + '<p class="lk-cap">' + (sel ? TX[sel] : 'نام و اعضای ناحیهٔ انتخاب‌شده در همین‌جا نمایش داده می‌شود.') + '</p>');
      }
      host.addEventListener('click', function (e) { var r = e.target.getAttribute && e.target.getAttribute('data-reg'); if (r) { sel = sel === r ? '' : r; paint(); } });

      host.dataset.ready = '1'; paint();
    };

    /* ============ ۲) فهرست‌ساز: حاصل عملیات را با انتخاب عضوها بساز ============ */
    K.builder = function (host) {
      var S, ex, sel, msg, solved, res;
      function newQ() {
        var q = C.newBuilderQ(); ex = q.i; S = q.S; res = q.res; sel = {}; msg = ''; solved = false; paint();
      }
      function paint() {
        var h = '<p class="ask">حاصل ' + M(C.tex[ex]) + ' را بساز: عددهایی را که عضو حاصل‌اند انتخاب کن (اگر حاصل تهی است، هیچ عددی انتخاب نکن).</p>' + K.dm(defTex(S, C.tex[ex].indexOf("'") >= 0));
        h += '<div class="lk-line">' + S.U.map(function (x) { return '<button type="button" class="lk-chip' + (sel[x] ? ' sel' : '') + '" data-x="' + x + '"' + (solved ? ' disabled' : '') + '>' + fa(x) + '</button>'; }).join('') + '</div>';
        h += '<div class="lk-cap">' + (solved ? '' : 'انتخابِ تو: ' + M(setTex(S.U.filter(function (x) { return sel[x]; })))) + '</div>';
        if (solved) { h += fb(true, 'درست است! ✓') + K.dm(C.tex[ex] + '=' + setTex(res)); } else { h += '<div class="lk-cap">' + msg + '</div>'; }
        h += '<div class="opts"><button type="button" class="btn" data-ck="1">بررسی</button><button type="button" class="btn primary" data-nx="1" data-scroll>' + (solved ? 'مثال بعدی' : 'مثال دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      function check() {
        var c = C.checkBuilder(S, res, sel), miss = c.miss, extra = c.extra;
        if (!miss.length && !extra.length) { solved = true; msg = ''; }
        else {
          var why = function (x, yes) { var z = C.zoneOf(S, x); return M('' + x) + (z === 'ab' ? ' در هر دو مجموعه است' : z === 'a' ? ' فقط در ' + M('A') + ' است' : z === 'b' ? ' فقط در ' + M('B') + ' است' : ' در هیچ‌کدام از دو مجموعه نیست') + '، پس ' + (yes ? 'باید' : 'نباید') + ' در ' + M(C.tex[ex]) + ' باشد.'; };
          msg = '<span class="lk-bad">' + (extra.length ? why(extra[0], false) + ' ' : '') + (miss.length ? why(miss[0], true) : '') + '</span>';
        }
        paint();
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.x) { sel[b.dataset.x] = !sel[b.dataset.x]; msg = ''; paint(); } else if (b.dataset.ck) { check(); } else if (b.dataset.nx) { newQ(); }
      });
      host.dataset.ready = '1'; newQ();
    };

    /* ============ آزمونک پایانی (۵ سؤال تصادفی) ============ */
    K.finalS02 = function (host) {
      function mk(idxs, withU) {
        var f = C.makeFinalQ(idxs, withU), S = f.S, tex = C.tex[f.i], good = f.options[0].set;
        var ops = f.options.map(function (o) { return o.ok ? { h: M(setTex(o.set)), ok: true } : { h: M(setTex(o.set)), m: 'این مجموعه حاصلِ ' + M(C.tex[o.from]) + ' است، نه ' + M(tex) + '.' }; });
        return { ask: 'اگر مجموعه‌های زیر را داشته باشیم، حاصل ' + M(tex) + ' کدام است؟', fig: K.dm(defTex(S, withU)), opts: ops, expl: function () { return '<p>' + M(tex + '=' + setTex(good)) + '</p>'; } };
      }
      H.final(host, [[[0], false], [[1], false], [[2, 3], false], [[4, 5], true], [[6, 7, 8, 9, 10, 11, 12, 13], true]].map(function (a) {
        return function () { var q = mk(a[0], a[1]); q.opts = shuffle(q.opts); return q; };
      }));
    };

    var UTIP = '<p>همهٔ چیزهایی که در یک مسئله مطرح‌اند را در یک مجموعهٔ بزرگ‌تر جمع می‌کنیم و آن را «مجموعهٔ مرجع» می‌نامیم و با $U$ نشان می‌دهیم. همهٔ مجموعه‌های آن مسئله زیرمجموعهٔ $U$ هستند. در نمودار ون، مجموعهٔ مرجع را با یک مستطیل نشان می‌دهیم.</p>';
    var DTIP = '<p>عبارتِ $A\\cap B^{\\prime}$ یعنی اعضایی که در $A$ هستند و در $B$ نیستند؛ این همان تعریف تفاضل است:</p><div class="dm">$A-B=A\\cap B^{\\prime}$</div>';
    var grid = function (S) { return '<div class="s2-vg">' + [['اجتماع', 'A\\cup B', 0], ['اشتراک', 'A\\cap B', 1], ['تفاضل', 'A-B', 2], ['متمم', "A'", 4]].map(function (x) { return '<div>' + shaded(S, x[2], true) + '<div class="lk-cap"><b>' + x[0] + '</b> ' + M(x[1]) + '</div></div>'; }).join('') + '</div>'; };

    return {
      html: function () {
        H.tip('s2-u', 'مجموعهٔ مرجع', UTIP); H.tip('s2-d', 'تفاضل با کمک متمم', DTIP);
        var host = H.host, S0 = { A: [1, 2, 3, 4], B: [3, 4, 5], U: [1, 2, 3, 4, 5, 6, 7] };
        var one = function (i) { return '<div style="max-width:440px;margin:auto">' + shaded(S0, i, true) + '</div>'; };
        return fix([
          K.sn('۱', 'دو مجموعه کنار هم'),
          '<p>در درس قبل با مجموعه‌ها آشنا شدی. حالا می‌خواهیم دو مجموعه را با هم ترکیب کنیم. در این درس، همیشه دو مجموعهٔ زیر را برای مثال‌ها به کار می‌بریم:</p>', K.dm(T`A=\{1,2,3,4\},\qquad B=\{3,4,5\}`),
          '<p>همهٔ عددهایی را که در بحث هستند، در یک «مجموعهٔ مرجع» جمع می‌کنیم؛ مثلاً ' + M('U=\\{1,2,3,4,5,6,7\\}') + ' ' + H.tip('s2-u', 'مجموعهٔ مرجع', UTIP) + '. در نمودار ون، هر عدد در یکی از چهار ناحیه قرار می‌گیرد: فقط در A، فقط در B، در هر دو، یا در هیچ‌کدام:</p>',
          host('s2z'),
          '<p>پس یک عدد می‌تواند «فقط در ' + M('A') + '»، «در هر دو (اشتراک)»، «فقط در ' + M('B') + '» یا «بیرون از هر دو» باشد. هر عملیات روی مجموعه‌ها یعنی انتخابِ یک یا چند ناحیه از همین چهار ناحیه. در بخش‌های بعد می‌بینیم اجتماع، اشتراک، تفاضل و متمم هر کدام، کدام ناحیه‌ها را انتخاب می‌کنند.</p>',

          K.sn('۲', 'اجتماع: ∪'),
          '<p>اجتماعِ دو مجموعه یعنی مجموعهٔ همهٔ اعضایی که در ' + M('A') + ' یا در ' + M('B') + ' (یا هر دو) هستند. عضوهای مشترک را فقط یک بار می‌نویسیم:</p>', K.dm(T`A\cup B=\{1,2,3,4,5\}`), one(0),
          '<p>ناحیه‌های رنگی نشان می‌دهند اجتماع کجاست: هر دو دایره.</p>',

          K.sn('۳', 'اشتراک: ∩'),
          '<p>اشتراکِ دو مجموعه یعنی اعضایی که هم در ' + M('A') + ' و هم در ' + M('B') + ' هستند:</p>', K.dm(T`A\cap B=\{3,4\}`), one(1),
          '<p>اگر هیچ عضو مشترکی نباشد، اشتراک تهی است و می‌گوییم دو مجموعه «جدا از هم» هستند:</p>', K.dm(T`\{1,2\}\cap\{5,6\}=\varnothing`),

          K.sn('۴', 'تفاضل: A − B'),
          '<p>تفاضلِ ' + M('A-B') + ' یعنی اعضایی که در ' + M('A') + ' هستند، اما در ' + M('B') + ' نیستند:</p>', AL([T`A-B&=\{1,2\}`, T`B-A&=\{5\}`]), one(2),
          K.box('err', '⚠ اشتباه رایج', T`<p>ترتیب در تفاضل مهم است: $A-B$ و $B-A$ یکی نیستند. در مثال بالا $A-B=\{1,2\}$ ولی $B-A=\{5\}$. همیشه «اولی منهای دومی» را بخوان.</p>`),

          K.sn('۵', 'متمم: A′'),
          '<p>متممِ ' + M("A'") + ' یعنی اعضای مجموعهٔ مرجع که در ' + M('A') + ' نیستند. برای ساختنِ آن به ' + M('U') + ' نیاز داریم:</p>', K.dm(T`A'=\{5,6,7\}`), one(4),
          K.box('note', 'نکتهٔ جالب', T`<p>هر عدد یا در $A$ است یا در $A'$، و هیچ عددی در هر دو نیست. پس:</p><center>$A\cup A'=U$ و $A\cap A'=\varnothing$</center>`),
          '<h4>خلاصهٔ تصویری</h4>', grid(S0),
          '<h4>فهرست‌ساز</h4><p>یک عملیات و دو مجموعه می‌بینی. عددهای حاصل را انتخاب کن:</p>', host('s2a'),

          K.sn('۶', 'ترکیب عملیات'),
          '<p>گاهی چند عملیات را با هم داریم. ترتیب را پرانتز مشخص می‌کند: اول کارِ داخل پرانتز را انجام بده؛ متمم (′) هم فقط به مجموعه یا پرانتزِ چسبیده به خودش اثر می‌کند. با همان ' + M('A') + ' و ' + M('B') + ' و ' + M('U=\\{1,\\dots,7\\}') + '، دو مثال را ببین. در مثال اول، اول متمم ' + M('B') + ' را می‌سازیم و بعد با ' + M('A') + ' اشتراک می‌گیریم:</p>',
          AL([T`B'&=\{1,2,6,7\}`, T`A\cap B'&=\{1,2\}`]), '<p>و در این مثال:</p>', AL([T`A\cup B&=\{1,2,3,4,5\}`, T`(A\cup B)'&=\{6,7\}`]),
          K.box('note', 'تفاضل با کمک متمم', T`<p>$A\cap B'=\{1,2\}$ همان $A-B$ است ${H.tip('s2-d', 'تفاضل با کمک متمم', DTIP)}. این دو عبارت همیشه یک ناحیه را رنگ می‌کنند.</p>`),
          K.box('note', 'برای کنجکاوها', T`<p>$(A\cup B)'$ و $A'\cap B'$ همیشه حاصل یکسان دارند، و $(A\cap B)'$ با $A'\cup B'$ برابر است. تمرینِ زیر کمکت می‌کند این را خودت ببینی.</p>`),
          '<h4>رنگ‌آمیزی نمودار ون</h4><p>یک عبارت می‌بینی. ناحیه‌های درست را رنگ کن؛ بعد «بررسی» را بزن:</p>', host('s2b'),

          K.sn('۷', 'آزمون پایانی'),
          '<p>پنج سؤال با مجموعه‌های تصادفی. هر بار که از اول شروع کنی، سؤال‌ها عوض می‌شوند.</p>', host('s2c'),
          K.box('sum', 'جمع‌بندی', T`<ul><li>$A\cup B$: اعضای $A$ یا $B$ (یا هر دو)، بدون تکرار.</li><li>$A\cap B$: اعضای مشترک؛ اگر نباشد، تهی است.</li><li>$A-B$: اعضای $A$ که در $B$ نیستند؛ ترتیب مهم است.</li><li>$A'$: اعضای مجموعهٔ مرجع که در $A$ نیستند.</li><li>در عبارت‌های ترکیبی اول داخل پرانتز را حساب کن.</li></ul><p>در درس بعد (الگوها) از اعداد به‌جای مجموعه‌ها استفاده می‌کنیم و قاعدهٔ تغییرشان را پیدا می‌کنیم.</p>`)
        ].join(''));
      },
      init: function (panel) { K.builder(panel.querySelector('#s2a')); K.paint(panel.querySelector('#s2b')); K.finalS02(panel.querySelector('#s2c')); K.zones(panel.querySelector('#s2z')); }
    };
  }
};
