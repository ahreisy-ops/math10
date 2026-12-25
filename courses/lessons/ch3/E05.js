/* درس مهارت E05 — معادله‌های دارای کسر و عبارت جبری (فصل ۳) */
window.LESSONS = window.LESSONS || {};
window.LESSONS.E05 = {
  css: true,
  calc: true,   /* منطق محاسبه در E05.calc.js (window.CALC.E05) */
  needs: ['utils', 'gslider', 'exsteps', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, F = ML.fa, rr = ML.renderRich, abs = Math.abs, _u = K0._u, R = _u.R, shuffle = _u.shuffle;
    var K = Object.create(K0), H = K0.lk(K), T = String.raw;
    var REFRESH = H.REFRESH, intro = H.intro, head = H.head, mark = H.mark, activity = H.activity;   /* قالب مشترک: lessonkit.js */
    var ltr = function (h) { return '<bdi style="direction:ltr;unicode-bidi:isolate">' + h + '</bdi>'; };
    var C = window.CALC.E05({ R: R, shuffle: shuffle, mc: _u.mc, gcd: H.gcd });   /* فقط نمایش اینجا؛ محاسبه در E05.calc.js */
    var sgn = C.sgn, fm = C.fm, dfr = C.dfr, eqs = C.eqs, xs = C.xs, genFrac = C.genFrac, genMix = C.genMix, genMachine = C.genMachine, mkG1 = C.mkG1, mkG2 = C.mkG2, mkG3 = C.mkG3, mkG4 = C.mkG4, mkG5 = C.mkG5, mkG6 = C.mkG6;
    var uniqBy = _u.uniqBy, mc = _u.mc;








    function more(label) { return '<div class="opts g-ops"><button type="button" class="btn primary" data-fresh data-scroll=".e02-problem-head" data-scroll-offset="100">' + label + '</button></div>'; }
    /* ---------- کارگاه گام‌به‌گام (انتخاب خط درست در هر گام؛ گام‌ها پشت‌سرهم می‌آیند) ----------
       gen() → {tex, steps:[{ask, opts:[{h,ok,m}], line, why}], end}؛ o.log=true → «مسیر ساخته‌شده» نمایش داده می‌شود */
    K.guide = H.guide;

    /* ---------- آزمون پایانی چندشکلی ----------
       makers: آرایه‌ای از تابع‌ها؛ هر تابع آیتمی مثل
       {type:'mc'|'multi'|'num'|'match', ask, fig?, opts:[{h,ok}], ans(num), left/right/key(match), why} برمی‌گرداند */


    /* ================= ابزارهای معادلهٔ کسری و پرانتزی ================= */
    var gcd = H.gcd;
    /* گام‌ها برای کسر و پرانتز: خروجی همان قالب K.guide */
    /* ---------- کارگاه: مخرج صفر ---------- */
    function zeroLab(root) {
      var st = root.querySelector('[data-stage]'), k = 3, x = 0, c = 1, a = 0, sw = false, den = 'x-3';
      var MIN = -4, MAX = 8, TOTAL = MAX - MIN;
      function nw() {
        var z = C.zeroPick(); k = z.k; c = z.c; a = z.a; x = 0; sw = z.sw; den = z.den;
      }
      function pv(v) { return v < 0 ? '(' + v + ')' : String(v); }
      function sg(v) { return v === 0 ? '' : (v > 0 ? '+' : '-') + abs(v); }
      function sides() {
        var kk = c * k + a, w = [
          { tag: (c === 1 ? '' : c) + 'x' + sg(a), sub: function (v) { return (c === 1 ? '' : c + '\\cdot ') + pv(v) + sg(a); }, num: function (v) { return c * v + a; } },
          { tag: String(kk), sub: function () { return String(kk); }, num: function () { return kk; } }
        ];
        return sw ? [w[1], w[0]] : w;
      }
      function texNum(v) { return String(Math.round(v * 100) / 100); }
      function draw() {
        var S = sides();
        st.innerHTML = rr(
          '<div class="e02-problem-head"><span class="e02-problem-chip">' + '$' + (dfr(sides()[0].tag, den) + '=' + dfr(sides()[1].tag, den)) + '$' + '</span><button type="button" class="btn btn-ic primary e01-station-refresh" data-fresh title="عدد دیگر" aria-label="عدد دیگر">' + REFRESH + '</button></div>' +
          '<div id="z-gs"></div><div id="z-note"></div>'
        );
        GSlider.build(st.querySelector('#z-gs'), {
          min: MIN, max: MAX, value: x, target: k, label: 'عدد آزمایشی $x$', aria: 'عدد آزمایشی',
          cards: [{ name: 'سمت چپ', tag: '$' + dfr(S[0].tag, den) + '$' }, { name: 'سمت راست', tag: '$' + dfr(S[1].tag, den) + '$' }],
          paint: upd
        });
      }
      function upd(x2) {
        var d = x2 - k, bad = d === 0, S = sides(), dn = pv(x2) + (k > 0 ? '-' + k : '+' + (-k));
        x = x2;
        st.querySelector('#z-note').innerHTML = bad ? rr(
          '<div class="fb bad" role="status">مخرج برابر صفر است؛ این عدد قابل‌قبول نیست.</div>' +
          '<div class="ex">اگر دو طرف را در ' + '$' + den + '$' + ' ضرب کنیم به ' + '$' + 'x=' + k + '$' + ' می‌رسیم، اما همین مقدار مخرج را صفر می‌کند؛ پس معادله <b>جواب ندارد</b>. همیشه بعد از حل، جواب را در مخرج‌ها بررسی کن.</div>'
        ) : rr('<div class="e3-row"><span class="e3-pill bad">سمت چپ و راست برابر نیستند؛ پس این عدد جواب نیست.</span></div>');
        return {
          cards: S.map(function (q) {
            var nv = q.num(x2);
            return {
              ev: bad ? '<span class="gs-undef">تعریف‌نشده</span>' : rr('$' + (dfr(q.sub(x2), dn) + '=' + dfr(nv, d) + '=' + texNum(nv / d)) + '$'),
              status: bad ? 'مخرج صفر است' : 'با جایگذاری ' + '$' + 'x=' + x2 + '$',
              state: bad ? 'bad' : ''
            };
          })
        };
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); draw(); }
      });
      nw(); draw();
    }

    /* ---------- کارگاه: پرانتزبازکن ---------- */
    function distLab(root) {
      var st = root.querySelector('[data-stage]'), p, done;
      function nw() { var d = C.distPick(); p = { a: d.a, b: d.b, c: d.c, done: [false, false] }; done = false; }
      function paint() {
        var a = p.a, b = p.b, c = p.c, A = a * 1, B = a * b, ex = (a === -1 ? '-' : a) + '(x' + sgn(b) + ')', res = [xs(a), (B < 0 ? '' : '+') + B];
        var inner = '<span class="e3-pill ' + (p.done[0] ? 'ok' : '') + '">' + '$' + xs(a) + '$' + '</span><span class="e3-pill ' + (p.done[1] ? 'ok' : '') + '">' + '$' + ((B < 0 ? '' : '+') + B) + '$' + '</span>';
        st.innerHTML = rr('<div class="e02-problem-head"><span class="e02-problem-chip">' + '$' + ex + '$' + '</span><button type="button" class="btn btn-ic primary e01-station-refresh" data-fresh title="عبارت جدید" aria-label="عبارت جدید">' + REFRESH + '</button></div><p class="e3-note">عددِ ' + '$' + String(a) + '$' + ' بیرونِ پرانتز است. آن را در هر جملهٔ داخل پرانتز ضرب کن (روی هر دکمه بزن):</p><div class="e3-row"><button type="button" class="e3-op' + (p.done[0] ? ' is-on' : '') + '" data-t="0">' + '$' + (fm(a) + '\\times x') + '$' + '</button><button type="button" class="e3-op' + (p.done[1] ? ' is-on' : '') + '" data-t="1">' + '$' + (fm(a) + '\\times(' + b + ')') + '$' + '</button></div><div class="e3-eq" style="font-size:1.2rem">' + '$' + (ex + '=' + (p.done[0] ? xs(a) : '?') + (p.done[1] ? (B < 0 ? '' : '+') + B : '+\\,?')) + '$' + '</div>' + (p.done[0] && p.done[1] ? mark(true, '✓ هر دو جمله را ضرب کردی: ' + '$' + (ex + '=' + xs(a) + (B < 0 ? '' : '+') + B) + '$' + '. توجه: ' + (a < 0 ? 'ضرب در عددِ منفی علامتِ جمله‌ها را عوض می‌کند.' : 'علامتِ جملهٔ دوم به علامتِ ' + b + ' بستگی دارد.')) : (p.done[0] !== p.done[1] ? mark(false, 'فقط یک جمله را ضرب کرده‌ای؛ پرانتز دو جمله دارد و عدد بیرون باید در هر دو ضرب شود.') : '')));
      }
      root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) { return; } if (b.hasAttribute('data-fresh')) { nw(); paint(); } else if (b.hasAttribute('data-t')) { p.done[+b.dataset.t] = true; paint(); } });
      nw(); paint();
    }
    /* ================= آزمون پایانی ================= */
    /* ---------- جایگاه هر بخش در مسیر چهارمرحله‌ای حل ---------- */
    var STAGES = ['باز کردن پرانتز', 'حذف مخرج', 'حل معادلهٔ خطی', 'سنجش جواب'];
    function stageTag(i) { return '<div class="e5-tag" style="--sc:' + SC[i] + '" aria-label="جایگاه این بخش در مسیر حل">' + STAGES.map(function (s, k) { return '<span class="' + (k === i ? 'on' : '') + '">' + F(k + 1) + '. ' + s + '</span>'; }).join('<i aria-hidden="true">←</i>') + '</div>'; }
    /* ---------- کارت‌های قاعده: معادله به‌جای توصیف ---------- */
    var SC = ['#d6457a', '#4c5fd5', '#0e8f7e', '#b8860b'];
    function rules(rows, st) { return '<div class="e5-rules" style="--sc:' + SC[st || 0] + '">' + rows.map(function (r) { return '<div class="e5-rule"><div class="eq" dir="ltr">' + '$' + r[1] + '$' + '</div><p>' + r[0] + '</p></div>'; }).join('') + '</div>'; }
    function errPair(w, wt, r, rt) { function row(c, mk, t, q) { return '<div class="e5-er ' + c + '"><div class="what">' + t + '</div><div class="line"><span class="mk">' + mk + '</span><div class="eq" dir="ltr">' + '$' + q + '$' + '</div></div></div>'; } return '<div class="e5-err">' + row('bad', '✗', w, wt) + row('ok', '✓', r, rt) + '</div>'; }

    /* ---------- ماشین مرحله‌ها: تشخیص بده معادله از کدام مرحله‌ها می‌گذرد ---------- */
    function machine(root) {
      var st = root.querySelector('[data-stage]'), p, ans, ran, msg;
      function nw() { p = genMachine(); ans = [null, null]; ran = false; msg = ''; }
      function paint() {
        var h = head(p.tex), i;
        h += '<p class="ask e3-ask">کدام مرحله‌ها برای این معادله لازم‌اند؟</p><div class="e5-mach">';
        for (i = 0; i < 2; i++) {
          h += '<div class=\"e5-stn\" style=\"--sc:' + SC[i] + '\"><div class=\"e5-stn-h\"><i>' + F(i + 1) + '</i><span>' + STAGES[i] + '</span></div><div class=\"e5-stn-c\"><button type=\"button\" class=\"btn' + (ans[i] === 1 ? ' on' : '') + '\" data-ch=\"' + i + ':1\"' + (ran ? ' disabled' : '') + '>لازم است</button><button type=\"button\" class=\"btn' + (ans[i] === 0 ? ' on' : '') + '\" data-ch=\"' + i + ':0\"' + (ran ? ' disabled' : '') + '>لازم نیست</button></div></div>';
        }
        h += '</div><div class=\"e5-always\"><span>این دو مرحله در هر معادله کار می‌کنند:</span><b style=\"--sc:' + SC[2] + '\">' + F(3) + '. ' + STAGES[2] + '</b><i aria-hidden=\"true\">←</i><b style=\"--sc:' + SC[3] + '\">' + F(4) + '. ' + STAGES[3] + '</b></div>';
        if (!ran) { h += '<div class="opts g-ops"><button type="button" class="btn primary" data-run' + (ans[0] === null || ans[1] === null ? ' disabled' : '') + '>ماشین را روشن کن</button></div>' + msg; }
        else {
          h += '<div class="e5-belt"><div class="e5-belt-in"><span>ورودی</span><div dir="ltr">' + '$' + p.tex + '$' + '</div></div>';
          for (i = 0; i < 4; i++) {
            var on = i >= 2 || p.need[i];
            h += '<div class="e5-belt-row ' + (on ? 'on' : 'off') + '" style="--sc:' + SC[i] + ';animation-delay:' + (i * 0.18).toFixed(2) + 's"><span class="n">' + F(i + 1) + '</span><b>' + STAGES[i] + '</b><div class="eqs">' + (on ? p.st[i].map(function (q) { return '<div dir="ltr">' + '$' + q + '$' + '</div>'; }).join('') : '<small>بدون کار</small>') + '</div></div>';
          }
          h += '</div>' + mark(true, '<b>درست تشخیص دادی.</b> فقط مرحله‌های لازم کار کردند.') + more('معادلهٔ دیگر');
        }
        st.innerHTML = rr(h);
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'), w, bad = []; if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); paint(); return; }
        if (b.hasAttribute('data-ch')) { w = b.dataset.ch.split(':'); ans[+w[0]] = +w[1]; msg = ''; paint(); return; }
        if (b.hasAttribute('data-run')) {
          if (ans[0] !== (p.need[0] ? 1 : 0)) { bad.push(p.need[0] ? 'در این معادله پرانتز هست؛ تا باز نشود، جمله‌های x جمع نمی‌شوند.' : 'این معادله پرانتز ندارد؛ مرحله 1 کاری ندارد.'); }
          if (ans[1] !== (p.need[1] ? 1 : 0)) { bad.push(p.need[1] ? 'در این معادله کسر هست؛ مخرج‌ها باید حذف شوند.' : 'این معادله کسر ندارد؛ مرحله 2 کاری ندارد.'); }
          if (bad.length) { msg = mark(false, bad.join('<br>')); } else { ran = true; msg = ''; }
          paint();
        }
      });
      nw(); paint();
    }

    /* ---------- دیالوگ «مراحل حل این مسئله» (آیکون i) ---------- */
    return {
      html: function () {
        var h = '<div class="e01-lesson e02-lesson e3x">';
        h += intro('کسرها و پرانتزها را از سر راه برداریم', 'معادله‌ای که پرانتز یا کسر دارد، با چند حرکتِ مشخص به همان معادلهٔ خطیِ آشنا تبدیل می‌شود. فقط یک تله هست: جوابی که مخرج را صفر کند، جواب نیست.', ['باز کردن پرانتز', 'حذف مخرج', 'مخرج صفر', 'ماشین مرحله‌ها']);
        h += '<p>حل این معادله‌ها تا چهار گام دارد: باز کردن پرانتز، حذف مخرج، حل معادلهٔ خطی و سنجش جواب. نوارِ زیر عنوان بخش‌ها نشان می‌دهد در کدام گام هستی.</p>';
        h += K.sn('1', 'باز کردن پرانتز') + stageTag(0);
        h += '<p>پرانتز مثل یک بسته است: عددی که جلوی آن ایستاده باید به همهٔ چیزهای داخلش برسد. تا بسته باز نشود، جمله‌های $x$ نمی‌توانند با هم جمع شوند؛ پس باز کردن پرانتز یعنی رساندنِ عددِ بیرون به تک‌تکِ جمله‌های داخل.</p>';
        h += K.exampleSteps.html('e05-example-dist', 3, 'حل کامل معادلهٔ پرانتزی', null, 'steps');
        h += '<p>در مثال دیدی عددِ بیرون به هر دو جمله رسید و منفیِ جلوی پرانتز علامت‌ها را برگرداند. حالا خودت با عبارت‌های تازه امتحانش کن.</p>';
        h += activity('کارگاه پرانتزبازکن', 'e05-dist', 'عددِ بیرون را به هر دو جمله برسان؛ روی هر دو ضرب بزن.');
        h += K.box('err', '⚠ خطای رایج: ضرب فقط در جملهٔ اول', '<p>معادلهٔ اصلی: ' + ltr('$2(x-3)=x+4$') + '</p>' + errPair('عدد 2 فقط به جملهٔ اول رسید', '2x\\textcolor{firebrick}{-3}=x+4\\ \\Rightarrow\\ x=7', 'عدد 2 به هر دو جملهٔ پرانتز می‌رسد', '2x\\textcolor{seagreen}{-6}=x+4\\ \\Rightarrow\\ x=10') + '<p>راه تشخیص: جواب را در معادلهٔ اصلی بگذار. طرف چپ ' + ltr('$2(7-3)=8$') + ' می‌شود ولی طرف راست ' + ltr('$7+4=11$') + '؛ پس ' + ltr('$x=7$') + ' جواب نیست.</p>');
        h += K.sn('2', 'حذف مخرج') + stageTag(1);
        h += '<p>پرانتزها که رفتند، نوبت کسرهاست. کسر یعنی تقسیم و جمع‌کردنش دردسر دارد؛ اما اگر دو طرف را در عددی ضرب کنیم که همهٔ مخرج‌ها آن را بشمارند (ک.م.م)، کسرها یک‌جا ناپدید می‌شوند و همان معادلهٔ خطیِ آشنا می‌ماند.</p>';
        h += K.exampleSteps.html('e05-example-steps', 3, 'حل کامل معادلهٔ کسری', null, 'steps');
        h += '<p>در مثال، ضرب در ک.م.م به همهٔ جمله‌ها رسید، حتی به عددِ تنها. حالا خودت امتحان کن.</p>';
        h += activity('کارگاه حذف مخرج', 'e05-frac', 'سه شکل معادله می‌آید: کسرِ تنها با عددی کنارش، کسر با صورتِ دوجمله‌ای، و دو کسر با مخرج‌های متفاوت. در هر گام خط درست را انتخاب کن.');
        h += K.exampleSteps.dialogHtml('e05-sd-frac', 'راه‌حل کامل این مسئله');
        h += K.box('err', '⚠ خطای رایج: جا انداختنِ عددِ تنها', '<p>معادلهٔ اصلی: ' + ltr('$' + (dfr('x', 2) + '+' + dfr('x', 3) + '=5') + '$') + '</p>' + errPair('عددِ $5$ ضرب نشد', '5x=\\textcolor{firebrick}{5}\\ \\Rightarrow\\ x=1', 'همهٔ جمله‌ها ضرب می‌شوند', '5x=\\textcolor{seagreen}{30}\\ \\Rightarrow\\ x=6') + '<p>سنجش: با ' + ltr('$x=1$') + ' طرف چپ ' + ltr('$' + (dfr('1', 2) + '+' + dfr('1', 3) + '=' + dfr(5, 6)) + '$') + ' می‌شود ولی طرف راست $5$ است.</p>');
        h += K.sn('3', 'خطرِ مخرجِ صفر') + stageTag(3);
        h += '<p>کسرها که رفتند، یک نگرانی می‌ماند: ضرب در مخرج یعنی ضرب در عبارتی که ممکن است صفر شود. وقتی $x$ در مخرج است، جوابی که مخرج را صفر کند قابل‌قبول نیست.</p>';
        h += rules([['ضرب در $x-3$', dfr('x', 'x-3') + '=' + dfr(3, 'x-3') + '\\ \\Rightarrow\\ x=3'], ['$x=3$ مخرج را صفر می‌کند؛ پس جواب نیست', 'x-3=3-3=0']], 3);
        h += '<p>پس همیشه باید دید جواب، مخرج را صفر می‌کند یا نه.</p>';
        h += activity('کارگاه مخرج صفر', 'e05-zero', 'نوار را حرکت بده و مقدار دو طرف را ببین؛ عددی را پیدا کن که مخرج را صفر می‌کند. همان‌جا دو طرف «تعریف‌نشده» می‌شوند و دلیلش ظاهر می‌شود.');
        h += K.box('note', 'همیشه بسنج', '<p>پس از حل معادله‌ای که مخرجِ شاملِ $x$ دارد، جواب را در همهٔ مخرج‌ها بگذار. اگر مخرجی صفر شد، آن جواب قابل‌قبول نیست.</p>');
        h += K.sn('4', 'ماشین مرحله‌ها');
        h += '<p>هر معادله را با چهار کار پشت‌سرهم حل می‌کنیم (همان چهار کار نوارِ بالای هر بخش). اما همهٔ معادله‌ها به هر چهار کار نیاز ندارند: اگر پرانتز یا کسر نباشد، دو کار اول لازم نیست.</p>';
        h += activity('ماشین مرحله‌ها', 'e05-machine', 'برای هر معادله مشخص کن کدام‌یک از دو مرحلهٔ اول لازم است (مرحلهٔ 3 و 4 همیشه انجام می‌شوند)، بعد «ماشین را روشن کن» را بزن تا ببینی معادله از چه مسیری حل می‌شود.');
        h += activity('کارگاه مسیر حل', 'e05-solve', 'حالا خودت یک معادله را از ابتدا تا انتها حل کن: در هر گام خط درست را انتخاب کن.');
        h += K.exampleSteps.dialogHtml('e05-sd-solve', 'راه‌حل کامل این مسئله');
        h += K.sn('5', 'آزمون پایانی');
        h += '<p>در آزمون پایانی، معادله‌های کسری، پرانتزی و مخرج‌صفر سنجیده می‌شوند. شش سؤال در قالب‌های گوناگون، با عددهای تازه در هر دور.</p>';
        h += '<div id="e05-final" class="e01-interaction e01-final" aria-label="آزمون پایانی" data-activity></div>';
        h += K.box('sum', 'بعد از این درس باید بتوانی', '<ul><li>پرانتز را با توزیع کامل باز کنی و مراقب علامتِ منفیِ پشت پرانتز باشی.</li><li>معادلهٔ دارای کسر را با ضرب در ک.م.م (روی همهٔ جمله‌ها) حل کنی.</li><li>بدانی جوابی که مخرج را صفر کند قابل‌قبول نیست و در مخرج‌ها بسنجی.</li><li>نخستین سطر نادرستِ یک راه‌حل را پیدا کنی.</li></ul>');
        return h + '</div>';
      },
      init: function () {
        var $ = function (id) { return document.getElementById(id); };
        K.guide($('e05-frac'), genFrac, { log: false }); distLab($('e05-dist')); zeroLab($('e05-zero')); K.guide($('e05-solve'), genMix, { log: true }); machine($('e05-machine')); K.exampleSteps.bindDialog('e05-sd-frac', $('e05-frac'), function () { return K.exampleSteps.problemSteps($('e05-frac').getProblem()); }); K.exampleSteps.bindDialog('e05-sd-solve', $('e05-solve'), function () { return K.exampleSteps.problemSteps($('e05-solve').getProblem()); });
        K.exampleSteps.bind('e05-example-steps', [
          { title: 'مخرج مشترک', lines: ['\\dfrac{x}{2}+\\dfrac{x}{3}=5', '@ک.م.م $2$ و $3$ برابر $6$ است'], note: 'کوچک‌ترین عددی که 2 و 3 هر دو آن را می‌شمارند، 6 است.' },
          { title: 'ضرب در 6', lines: ['6\\times\\dfrac{x}{2}+6\\times\\dfrac{x}{3}=6\\times5', '3x+2x=30', '5x=30'], note: 'همهٔ جمله‌ها، از جمله 5 طرف راست، در 6 ضرب می‌شوند.' },
          { title: 'حل و آزمایش', lines: ['x=\\dfrac{30}{5}=6', '\\dfrac{6}{2}+\\dfrac{6}{3}=3+2=5\\ \\color{teal}{\\checkmark}'], note: 'جواب را جایگذاری می‌کنیم؛ دو طرف برابرند.' }
        ], 'steps');
        K.exampleSteps.bind('e05-example-dist', [
          { title: 'باز کردن پرانتزها', lines: ['2(x-3)-(x-4)=9', '2x-6-x+4=9'], note: 'عدد 2 در هر دو جملهٔ پرانتز اول ضرب می‌شود. علامت منفیِ پشت پرانتز دوم، علامت هر دو جمله را عوض می‌کند: $-(x-4)=-x+4$.' },
          { title: 'جمع جمله‌های مشابه', lines: ['2x-x-6+4=9', 'x-2=9'], note: 'جمله‌های $x$ را با هم و عددها را با هم جمع می‌کنیم.' },
          { title: 'حل و آزمایش', lines: ['x=11', '2(11-3)-(11-4)=16-7=9\\ \\color{teal}{\\checkmark}'], note: 'جواب را جایگذاری می‌کنیم؛ دو طرف برابرند.' }
        ], 'steps');
        H.final($('e05-final'), [mkG1, mkG2, mkG3, mkG4, mkG5, mkG6]);
      }
    };

  }
};
