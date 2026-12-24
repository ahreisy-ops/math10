/* درس مهارت N01 — چهار عمل روی اعداد صحیح (فصل ۱) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.N01 = {
  needs: ['utils', 'inputs', 'numberline', 'kit'],
  calc: true,   /* منطق محاسبه در N01.calc.js (window.CALC.N01) */
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, esc = ML.esc, rr = ML.renderRich, abs = Math.abs, df = K0.df, NS = 'http://www.w3.org/2000/svg', $ = function (id) { return document.getElementById(id); };
    var _u = K0._u, SG = _u.SG, parse = _u.parse;
    var Calc = window.CALC.N01(_u);   /* فقط نمایش اینجا؛ محاسبه در N01.calc.js */
    var _i = K0._i, NUMIN = _i.NUMIN, wireInput = _i.wireInput, fb = _i.fb;
    var K = Object.create(K0), H = K0.lk(K);   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس

    K.signs = function (cells) {   // cells: [{c:'p'|'n', t, r, e}]
      return '<div class="sg">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + c.t + '</b><span>' + c.r + '</span>' + K.dm(c.e) + '</div>'; }).join('') + '</div>';
    };;
    var stepMath = function (s) { return String(s).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/−/g, '-'); };

    /* الگوی پلکانی: rows=[[a,op,b,r],...]  col: ستونی که کم/زیاد می‌شود (0 یا 2)  neg: از کدام ردیف زرد شود  d:[تغییر ستون، تغییر جواب] */
    K.ladder = function (c) {
      var hd = ['', '', '', '', ''], h = '', i;
      hd[c.col] = c.hx; hd[4] = c.hr;
      h = '<div class="tw"><table class="lad" dir="ltr"><tr>' + hd.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>';
      c.rows.forEach(function (r, k) {
        if (k) { h += '<tr class="cn"><td></td><td></td><td>' + (c.col === 2 ? '<span class="pl">↓ $' + stepMath(c.d[0]) + '$</span>' : '') + '</td><td></td><td><span class="pl g">↓ $' + stepMath(c.d[1]) + '$</span></td></tr>'; }
        h += '<tr class="r' + (k >= c.neg ? ' neg' : '') + '">';
        for (i = 0; i < 3; i++) {
          h += '<td' + (i === c.col ? ' class="chg"' : '') + '>$' + r[i] + '$</td>';
          if (i === 1 && c.col === 0) { }
        }
        h += '<td>$=$</td><td class="res">$' + r[3] + '$</td></tr>';
      });
      return h + '</table></div>';
    };;

    /* ---- کارت‌های چهار عمل: پیش‌بینی علامت، بعد مقدار ---- */
    K.cards = function (host) {
      var KS = [['add', 'جمع', '+'], ['sub', 'تفریق', '\u2212'], ['mul', 'ضرب', '\u00d7'], ['div', 'تقسیم', '\u00f7']], cur, q, step, pick, wrap, grid, cover;
      host.innerHTML = '<div class="cards"><div class="cgrid">' + KS.map(function (k) { return '<button type="button" class="cd" data-scroll=".cards" data-k="' + k[0] + '"><span class="cs">' + k[2] + '</span><b>' + k[1] + '</b><small>یک مثال بیاور و پیش‌بینی کن</small></button>'; }).join('') + '</div><div class="cover" hidden></div></div>';
      wrap = host.querySelector('.cards'); grid = wrap.querySelector('.cgrid'); cover = wrap.querySelector('.cover');
      function fresh(easy) {
        q = Calc.cardQ(cur, easy);
        step = 'sign'; pick = null; paint();
      }
      function paint(res) {
        var name = KS.filter(function (k) { return k[0] === cur; })[0][1], h = '<div class="ch"><button type="button" class="x" aria-label="بستن">✕</button></div><div class="cards-title"><b>کارت ' + name + '</b></div><div class="dm k">' + '$' + q.tex + '$' + '</div>';
        if (step === 'sign') { h += '<p class="ask">علامت جواب چیست؟</p><div class="opts"><button type="button" class="btn" style="box-shadow:2px 2px 0 var(--ink)" data-s="p">مثبت</button><button type="button" class="btn" style="box-shadow:2px 2px 0 var(--ink)" data-s="n">منفی</button>' + (cur === 'div' ? '<button type="button" class="btn" style="box-shadow:2px 2px 0 var(--ink)" data-s="U">تعریف‌نشده</button>' : '') + '</div>'; }
        else if (step === 'val') { h += '<p class="ask">پیش‌بینی‌ات: <b>' + (pick === 'p' ? 'مثبت' : 'منفی') + '</b>. حالا مقدار جواب را بنویس:</p>' + NUMIN() + '<div class="opts"><button type="button" class="btn primary" data-go="1">ثبت</button></div>'; }
        else { h += res.html + '<div class="opts">' + (res.ok ? '<button type="button" class="btn primary" data-new="1" data-scroll=".cards">مثال جدید</button>' : '<button type="button" class="btn primary" data-easy="1" data-scroll=".cards">مثال ساده‌تر</button><button type="button" class="btn" data-again="1" data-scroll=".cards">همین مثال دوباره</button>') + '</div>'; }
        cover.innerHTML = rr(h); if (step === 'val') { wireInput(cover, check); }
      }
      function done(sOk, vOk, v) {
        var r = Calc.cardVerdict(q, sOk, vOk, v);
        step = 'done';
        // Zero has no positive/negative sign: show a single green explanatory message.
        if (q.ans === 0) { paint({ ok: true, html: fb(true, r.msg) }); return; }
        paint({ ok: r.ok, html: fb(r.ok, r.msg) + '<p class="ex">' + q.expl + '</p>' });
      }
      function check() {
        var v = parse(cover.querySelector('.numin').value);
        if (v === null) { cover.querySelector('.numin').focus(); return; }
        done(pick === (q.ans > 0 ? 'p' : 'n'), v === q.ans, v);
      }
      wrap.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.classList.contains('cd')) { cur = b.dataset.k; grid.hidden = true; cover.hidden = false; cover.style.minHeight = grid.dataset.h + 'px'; fresh(false); return; }
        if (b.classList.contains('x')) { cover.hidden = true; grid.hidden = false; return; }
        if (b.dataset.s) { pick = b.dataset.s; if (pick === 'U') { done(q.ans === 'U', q.ans === 'U', null); } else if (q.ans === 'U' || q.ans === 0) { done(false, false, null); } else { step = 'val'; paint(); } }
        else if (b.dataset.go) { check(); } else if (b.dataset.new) { fresh(false); } else if (b.dataset.easy) { fresh(true); } else if (b.dataset.again) { step = 'sign'; pick = null; paint(); }
      });
      grid.dataset.h = Math.max(grid.offsetHeight, 300);
    };


    /* ---- تمرین مرحله‌ای با تشخیص نوع خطا ---- */
    K.steps = function (host) {
      var ST = [['جمع', ['add']], ['تفریق', ['sub']], ['ضرب و تقسیم', ['mul', 'div']], ['عبارت ترکیبی', ['ord']]];
      H.stages(host, {
        names: ST.map(function (s) { return s[0]; }),
        make: function (si) {
          var q = Calc.stepQ(ST[si][1], si === 0);
          return {
            ask: 'حاصل را حساب کن:', fig: '<div class="dm k">' + '$' + q.tex + '$' + '</div>', expl: q.expl,
            input: {
              html: NUMIN, wire: wireInput, bad: 'یک عدد صحیح بنویس؛ مثلاً ' + SG(-4) + ' یا ' + SG(12) + '.',
              raw: function (r) { return r.querySelector('.numin').value; },
              read: function (r) { return parse(r.querySelector('.numin').value); },
              judge: function (v) { return Calc.judgeValue(q, v); },
              fill: function (r, v, lock) { r.querySelector('.numin').value = v; if (lock) { [].forEach.call(r.querySelectorAll('.numin,.ngpm'), function (e) { e.disabled = true; }); } },
              correct: 'جواب درست: <b>' + SG(q.ans) + '</b>'
            }
          };
        }
      });
    };


    /* ---- آزمون پایانی ۵ سؤالی، چهارگزینه‌ای با اعداد تصادفی ---- */
    K.final = function (host) {
      H.final(host, ['add', 'sub', 'mul', 'div', 'ord'].map(function (k) {
        return function () {
          var f = Calc.finalQ(k), q = f.q;
          return { ask: 'حاصل کدام است؟', fig: K.dm(q.tex, 1), expl: function () { return q.expl; }, opts: f.options.map(function (o) { return { h: '<bdi dir="ltr">' + SG(o.v) + '</bdi>', ok: o.ok, m: o.m }; }) };
        };
      }));
    };


    return {
      html: function () {
        var T = String.raw;
        return [
          K.sn('1', 'اعداد صحیح را بشناسیم'),
          '<p>اعداد صحیح شامل عددهای منفی، صفر و عددهای مثبت‌اند:</p>', K.dm(T`\ldots,-3,-2,-1,0,1,2,3,\ldots`),
          T`<p>برای مثال، دمای 3 درجه بالای صفر را با $+3$ و دمای 3 درجه زیر صفر را با $-3$ نشان می‌دهیم. عددهای مثبت و منفیِ هم‌اندازه، مثل $5$ و $-5$، قرینهٔ یکدیگرند.</p>`,
          K.box('note', 'نکته', T`<p>منظور از «اندازهٔ عدد» مقدار آن بدون در نظر گرفتن علامت است؛ برای مثال، اندازهٔ $-7$ برابر 7 است. این مفهوم را در درس قدرمطلق همین فصل دقیق‌تر می‌خوانیم.</p>`),
          '<h4>نمایش روی محور اعداد</h4><p>روی محور، هرچه به راست برویم عدد بزرگ‌تر و هرچه به چپ برویم عدد کوچک‌تر می‌شود. خودت امتحان کن:</p><div class="nl" id="nl1"></div>',

          K.sn('2', 'جمع اعداد صحیح'),
          '<h4>حالت اول: جمع دو عدد مثبت</h4>', T`<p>برای $3+4$، از صفر 3 واحد به راست می‌رویم (عدد اول) و سپس 4 واحد دیگر به راست ادامه می‌دهیم (عدد دوم)؛ به $7$ می‌رسیم:</p>`, K.dm(T`3+4=7`),
          '<h4>حالت دوم: جمع دو عدد منفی</h4>', T`<p>برای $(-3)+(-4)$، از صفر 3 واحد به چپ می‌رویم (عدد اول) و سپس 4 واحد دیگر به چپ ادامه می‌دهیم (عدد دوم)؛ به $-7$ می‌رسیم. یعنی اندازه‌ها جمع می‌شوند و علامت منفی می‌ماند:</p>`, K.dm(T`(-3)+(-4)=-7`),
          '<h4>حالت سوم: جمع دو عدد با علامت مخالف</h4>',
          T`<p>مثلاً $(-7)+4$: از صفر 7 واحد به چپ می‌رویم و سپس 4 واحد به راست برمی‌گردیم؛ در نهایت به $-3$ می‌رسیم:</p>`, K.dm(T`(-7)+4=-3`),
          '<p>برای محاسبهٔ این نوع جمع، اندازهٔ دو عدد را مقایسه می‌کنیم:</p>', K.dm(T`7-4=3`),
          '<p>چون عدد منفی از نظر اندازه بزرگ‌تر است، جواب منفی می‌شود. مثال دیگر:</p>', K.dm(T`(-3)+8=5`),
          T`<p>زیرا $8-3=5$ و عدد مثبت اندازهٔ بزرگ‌تری دارد.</p>`,
          '<h4>جمع یک عدد با صفر</h4><p>جمع هر عدد با صفر، همان عدد را می‌دهد:</p>', K.dm(T`-6+0=-6`),
          K.box('sum', 'خلاصهٔ جمع', '<ul><li><b>هم‌علامت:</b> اندازه‌ها را جمع کن و همان علامت را نگه دار.</li><li><b>مخالف‌علامت:</b> اندازهٔ کوچک‌تر را از بزرگ‌تر کم کن و علامت عددی را نگه دار که اندازهٔ بزرگ‌تری دارد.</li><li><b>وجود صفر:</b> عدد دیگر بدون تغییر باقی می‌ماند.</li></ul>'),

          K.sn('3', 'تفریق اعداد صحیح'),
          T`<p>اگر عدد کوچک‌تر را از بزرگ‌تر کم کنیم مشکلی نیست؛ اما در $7-10$ از صفر هم پایین‌تر می‌رویم. روی محور از 7 شروع می‌کنیم و 10 واحد به چپ می‌رویم:</p>`, K.dm(T`7-10=-3`),
          '<h4>وقتی عددی منفی را کم می‌کنیم</h4><p>این الگو را از بالا به پایین بخوان: در هر ردیف، عددِ کم‌شونده یک واحد کمتر می‌شود و جواب یک واحد بیشتر.</p>',
          K.ladder({ col: 2, neg: 4, hx: 'عدد کم‌شونده', hr: 'جواب', d: ['−1', '+1'], rows: [['5', '-', '3', '2'], ['5', '-', '2', '3'], ['5', '-', '1', '4'], ['5', '-', '0', '5'], ['5', '-', '(-1)', '6'], ['5', '-', '(-2)', '7']] }),
          '<p class="ladcap">ردیف‌های زردرنگ: کم‌کردن عدد منفی؛ همان الگو ادامه پیدا می‌کند.</p>',
          T`<p>مدل بدهی هم همین را می‌گوید: اگر 5 تومان از بدهی‌ات را ببخشند (کم‌کردنِ یک مقدار منفی)، 5 تومان ثروتمندتر می‌شوی. پس کم‌کردن یک عدد منفی مثل جمع‌کردن همان عدد با علامت مثبت است:</p>`, K.dm(T`5-(-4)=5+4=9`),
          K.box('err', '⚠ خطای رایج', T`<p>در $-3-(-6)$ سه علامت منفی داریم: علامتِ خودِ عدد $-3$، علامتِ عمل تفریق، و علامتِ عدد $-6$ داخل پرانتز. اگر علامت داخل پرانتز را نادیده بگیری، به‌اشتباه $-9$ به‌دست می‌آید؛ جواب درست $3$ است.</p>`),
          '<h4>قاعدهٔ عمومی تفریق</h4><p>تفریق یک عدد، با جمع‌کردن قرینهٔ آن عدد معادل است:</p>', K.dm(T`a-b=a+(-b)`),
          '<p>برای مثال:</p>', K.dm(T`\begin{aligned}7-10&=7+(-10)=-3\\5-(-4)&=5+4=9\\-3-6&=-3+(-6)=-9\\-3-(-6)&=-3+6=3\end{aligned}`),
          '<p>این قاعده باعث می‌شود جمع و تفریق را با یک روش واحد انجام دهیم.</p>',

          K.sn('4', 'ضرب اعداد صحیح'),
          '<p>ضرب در یک عدد مثبت یعنی جمع تکراری:</p>', '<div class="n01-repeat-mul"><div class="n01-repeat-mul-desktop">' + K.dm(T`\begin{aligned}3\times4&=4+4+4=12\\3\times(-4)&=(-4)+(-4)+(-4)=-12\end{aligned}`) + '</div><div class="n01-repeat-mul-mobile">' + K.dm(T`3\times4=4+4+4=12`) + K.dm(T`3\times(-4)=(-4)+(-4)+(-4)`) + K.dm(T`=-12`) + '</div></div>',
          T`<p>برای $(-4)\times3$ از جابه‌جایی استفاده می‌کنیم: جواب همان $-12$ است.</p>`,
          '<h4>چرا منفی در منفی، مثبت می‌شود؟</h4><p>این الگو را از بالا به پایین بخوان: در هر ردیف، عامل اول یک واحد کمتر می‌شود و حاصل‌ضرب 4 واحد بیشتر.</p>',
          K.ladder({ col: 0, neg: 4, hx: 'عامل اول', hr: 'حاصل‌ضرب', d: ['−1', '+4'], rows: [['3', T`\times`, '(-4)', '-12'], ['2', T`\times`, '(-4)', '-8'], ['1', T`\times`, '(-4)', '-4'], ['0', T`\times`, '(-4)', '0'], ['(-1)', T`\times`, '(-4)', '4'], ['(-2)', T`\times`, '(-4)', '8']] }),
          '<p class="ladcap">ردیف‌های زردرنگ: ادامهٔ همان الگو.</p>',
          '<p>ادامهٔ الگو نشان می‌دهد چرا حاصل‌ضرب دو عدد منفی، مثبت است.</p>',
          '<h4>جدول قواعد علامت در ضرب</h4>',
          K.signs([{ c: 'p', t: 'مثبت × مثبت', r: 'حاصل مثبت', e: T`4\times3=12` }, { c: 'p', t: 'منفی × منفی', r: 'حاصل مثبت', e: T`(-4)\times(-3)=12` }, { c: 'n', t: 'مثبت × منفی', r: 'حاصل منفی', e: T`4\times(-3)=-12` }, { c: 'n', t: 'منفی × مثبت', r: 'حاصل منفی', e: T`(-4)\times3=-12` }]),
          K.box('sum', 'برای ضرب دو عدد صحیح', '<ol><li>اندازهٔ دو عدد را در هم ضرب می‌کنیم.</li><li>اگر علامت‌ها یکسان باشند، حاصل مثبت است؛ اگر متفاوت باشند، حاصل منفی است.</li><li>ضرب هر عدد در صفر برابر صفر است.</li></ol>'),

          K.sn('5', 'تقسیم اعداد صحیح'),
          '<p>تقسیم عمل وارون ضرب است؛ پس هر تقسیم را با یک ضرب می‌توانیم بررسی کنیم:</p>', K.dm(T`6\times4=24\;\Rightarrow\;24\div6=4`),
          '<p>همین فکر، قاعدهٔ علامت را هم می‌سازد:</p>', '<div class="n01-sign-logic"><div class="n01-sign-logic-desktop">' + K.dm(T`\begin{aligned}4\times(-6)=-24&\;\Rightarrow\;(-24)\div(-6)=4\\(-4)\times(-6)=24&\;\Rightarrow\;24\div(-6)=-4\end{aligned}`) + '</div><div class="n01-sign-logic-mobile">' + K.dm(T`4\times(-6)=-24`) + K.dm(T`\Rightarrow\;(-24)\div(-6)=4`) + K.dm(T`(-4)\times(-6)=24`) + K.dm(T`\Rightarrow\;24\div(-6)=-4`) + '</div></div>',
          '<h4>جدول قواعد علامت در تقسیم</h4>',
          K.signs([{ c: 'p', t: 'مثبت ÷ مثبت', r: 'حاصل مثبت', e: T`12\div3=4` }, { c: 'p', t: 'منفی ÷ منفی', r: 'حاصل مثبت', e: T`(-12)\div(-3)=4` }, { c: 'n', t: 'مثبت ÷ منفی', r: 'حاصل منفی', e: T`12\div(-3)=-4` }, { c: 'n', t: 'منفی ÷ مثبت', r: 'حاصل منفی', e: T`(-12)\div3=-4` }]),
          '<p>ابتدا اندازهٔ عددها را تقسیم می‌کنیم و سپس علامت حاصل را تعیین می‌کنیم.</p>',
          K.box('note', 'چهار نکتهٔ مهم', T`<ul><li><b>صفر تقسیم بر عدد غیرصفر</b> برابر صفر است: $0\div5=0$.</li><li><b>تقسیم بر صفر تعریف نشده است:</b> برای $5\div0$ هیچ عددی نیست که ضربش در صفر 5 شود؛ و $0\div0$ هم جواب یکتا ندارد.</li><li><b>خط کسری همان علامت تقسیم است</b> و این دو یکی‌اند: $\dfrac{a}{b}=a\div b$ (با $b\neq0$). مثلاً $\dfrac{12}{3}=12\div3=4$.</li><li><b>تقسیم دو عدد صحیح همیشه عدد صحیح نمی‌شود:</b> $7\div2=\dfrac{7}{2}=3.5$. این موضوع را در درس کسرها بیشتر می‌بینیم.</li></ul>`),

          K.sn('6', 'مرجع سریع چهار عمل اصلی'),
          K.tbl(['عمل', 'قاعدهٔ اصلی', 'نمونه'], [
            ['جمع هم‌علامت', 'اندازه‌ها را جمع کن؛ علامت مشترک را نگه دار.', T`$(-3)+(-5)=-8$`],
            ['جمع مخالف‌علامت', 'اندازه‌ها را تفریق کن؛ علامت عددی را نگه دار که اندازهٔ بزرگ‌تری دارد.', T`$(-8)+5=-3$`],
            ['تفریق', 'عدد دوم را به قرینه‌اش تبدیل کن و جمع بزن.', T`$4-(-3)=7$`],
            ['ضرب', 'اندازه‌ها را ضرب کن؛ علامت‌های یکسان مثبت و متفاوت منفی.', T`$(-4)\times(-3)=12$`],
            ['تقسیم', 'اندازه‌ها را تقسیم کن؛ قواعد علامت مانند ضرب است.', T`$(-12)\div3=-4$`]], ['', 'l', '']),

          K.sn('7', 'ترتیب انجام عملیات'),
          '<p>در عبارت‌هایی که چند عمل دارند، رعایت ترتیب عملیات ضروری است:</p><ol><li>پرانتزها</li><li>توان‌ها، در صورت وجود</li><li>ضرب و تقسیم، از چپ به راست</li><li>جمع و تفریق، از چپ به راست</li></ol>',
          '<p>در مثال زیر، برچسب‌ها نشان می‌دهند هر بخش در کدام مرحله حساب می‌شود. ضرب و تقسیم از چپ به راست انجام می‌شوند، پس اول تقسیم و بعد ضرب، و در آخر جمع:</p>',
          K.ord([[{ t: T`18\div(-3)`, l: 'اول: تقسیم', c: 'b' }, '+', { t: T`2\times(-4)`, l: 'دوم: ضرب', c: 'r' }], ['=', { t: T`(-6)+(-8)`, l: 'سوم: جمع', c: 'g' }], ['=', '-14']]),
          '<p>با پرانتز هم همین‌طور؛ ابتدا داخل پرانتز، بعد ضرب:</p>',
          K.ord([[T`2\times`, { t: '(3-7)', l: 'اول: پرانتز', c: 'b' }], ['=', { t: T`2\times(-4)`, l: 'دوم: ضرب', c: 'r' }], ['=', '-8']]),
          '<p>در جمع و تفریق متوالی، عملیات از چپ به راست انجام می‌شوند:</p>',
          K.ord([[{ t: '-7+12', l: 'اول', c: 'b' }, '-9'], ['=', { t: '5-9', l: 'دوم', c: 'r' }], ['=', '-4']]),
          K.sn('8', 'با کارت‌ها پیش‌بینی کن'),
          '<p>یکی از چهار کارت را باز کن. اول علامت جواب را پیش‌بینی می‌کنی، بعد مقدارش را می‌نویسی. اگر اشتباه کنی، مثال ساده‌تری هم می‌گیری.</p><div id="cards1"></div>',
          K.sn('9', 'تمرین مرحله‌ای'),
          '<p>هر مرحله با دو پاسخ درست تمام می‌شود. اگر اشتباه کنی، نوع اشتباه را به تو می‌گوییم.</p><div class="cover" id="steps1" style="animation:none"></div>',
          K.sn('10', 'آزمون پایانی'),
          '<p>پنج سؤال با اعداد تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover" id="final1" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', '<ul><li>اعداد صحیح را روی محور نشان دهی و حرکت روی محور را به جمع و تفریق ربط دهی.</li><li>دو عدد صحیح را با هر علامتی جمع کنی.</li><li>هر تفریق را به جمعِ قرینه تبدیل کنی، به‌ویژه وقتی عدد منفی کم می‌شود.</li><li>علامت و مقدار حاصل‌ضرب و حاصل‌تقسیم را درست پیدا کنی.</li><li>توضیح بدهی چرا تقسیم بر صفر تعریف‌نشده است.</li><li>عبارت‌های چندعملی را با رعایت ترتیب عملیات حساب کنی.</li></ul>')
        ].join('');
      },
      init: function (panel) { K.numberLine(panel.querySelector('#nl1')); K.cards(panel.querySelector('#cards1')); K.steps(panel.querySelector('#steps1')); K.final(panel.querySelector('#final1')); }
    };
  }
};
