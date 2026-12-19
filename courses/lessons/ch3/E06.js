/* درس مهارت E06 — معادلهٔ حاصل‌ضربی (فصل ۳) */
window.LESSONS = window.LESSONS || {};
window.LESSONS.E06 = {
  calc: true,   /* منطق محاسبه در E06.calc.js (window.CALC.E06) */
  needs: ['utils', 'gslider', 'exsteps', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, F = ML.fa, rr = ML.renderRich, abs = Math.abs, _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0), H = K0.lk(K), T = String.raw;
    var REFRESH = H.REFRESH, intro = H.intro, head = H.head, mark = H.mark, activity = H.activity;   /* قالب مشترک: lessonkit.js */
    var ltr = function (h) { return '<bdi style="direction:ltr;unicode-bidi:isolate">' + h + '</bdi>'; };
    var C = window.CALC.E06({ R: R, M: M, shuffle: shuffle, mc: _u.mc });   /* فقط نمایش اینجا؛ محاسبه در E06.calc.js */
    var OR = C.OR, pv = C.pv, pairRoots = C.pairRoots, eqTex = C.eqTex, rootsTex = C.rootsTex, sorted2 = C.sorted2, genFact = C.genFact, genRoot = C.genRoot, mkH1 = C.mkH1, mkH2 = C.mkH2, mkH3 = C.mkH3, mkH4 = C.mkH4, mkH5 = C.mkH5, mkH6 = C.mkH6;
    var uniqBy = _u.uniqBy, mc = _u.mc;
    
    
    
    
    



    function more(label) { return '<div class="opts g-ops"><button type="button" class="btn primary" data-fresh data-scroll=".e02-problem-head" data-scroll-offset="100">' + label + '</button></div>'; }
    /* ---------- کارگاه گام‌به‌گام (انتخاب خط درست در هر گام؛ گام‌ها پشت‌سرهم می‌آیند) ----------
       gen() → {tex, steps:[{ask, opts:[{h,ok,m}], line, why}], end}؛ o.log=true → «مسیر ساخته‌شده» نمایش داده می‌شود */
    K.guide = H.guide;

    /* ---------- آزمون پایانی چندشکلی ----------
       makers: آرایه‌ای از تابع‌ها؛ هر تابع آیتمی مثل
       {type:'mc'|'multi'|'num'|'match', ask, fig?, opts:[{h,ok}], ans(num), left/right/key(match), why} برمی‌گرداند */

    var SC = ['#d6457a', '#4c5fd5', '#0e8f7e'];
    /* ---------- کارت‌های قاعده: معادله به‌جای توصیف (رنگ: st برای کل کارت‌ها یا r[2] برای هر ردیف) ---------- */
    function rules(rows, st) { return '<div class="e5-rules" style="--sc:' + SC[st || 0] + '">' + rows.map(function (r) { return '<div class="e5-rule"' + (r[2] !== undefined ? ' style="--sc:' + SC[r[2]] + '"' : '') + '><div class="eq" dir="ltr">' + M(r[1]) + '</div><p>' + r[0] + '</p></div>'; }).join('') + '</div>'; }
    function errPair(w, wt, r, rt) { function row(c, mk, t, q) { return '<div class="e5-er ' + c + '"><div class="what">' + t + '</div><div class="line"><span class="mk">' + mk + '</span><div class="eq" dir="ltr">' + M(q) + '</div></div></div>'; } return '<div class="e5-err">' + row('bad', '✗', w, wt) + row('ok', '✓', r, rt) + '</div>'; }
    /* ================= ابزارهای معادلهٔ حاصل‌ضربی ================= */
    /* ---------- کارگاه ۱: قانون ضرب صفر ---------- */
    function zeroLab(root) {
      var st = root.querySelector('[data-stage]'), p, found, MIN = -6, MAX = 6, TOTAL = MAX - MIN;
      function nw() { p = pairRoots(true, 5); found = []; draw(); }
      function draw() {
        st.innerHTML = rr(head(eqTex(p)) + '<div id="zl-gs"></div><div id="zl-live"></div>');
        GSlider.build(st.querySelector('#zl-gs'), {
          min: MIN, max: MAX, value: 0, label: 'عدد آزمایشی ' + M('x'), aria: 'عدد آزمایشی',
          cards: [{ name: 'عامل اول', tag: M(p.f1) }, { name: 'عامل دوم', tag: M(p.f2) }],
          paint: upd
        });
      }
      function upd(x) {
        var fs = [p.b1, p.b2], vals = [], cards = [], pr, zero, h, sorted = sorted2(p);
        fs.forEach(function (b) {
          var v = x + b; vals.push(v);
          cards.push({
            ev: rr(M(pv(x) + (b < 0 ? '-' + (-b) : '+' + b) + '=' + v)),
            status: v === 0 ? 'این عامل صفر شد' : rr('با جایگذاری ' + M('x=' + x)),
            state: v === 0 ? 'ok' : ''
          });
        });
        pr = vals[0] * vals[1]; zero = pr === 0;
        if (zero && found.indexOf(x) < 0) { found.push(x); }
        h = '<div class="e3-row"><span class="e3-pill ' + (zero ? 'ok' : 'bad') + '">حاصل‌ضرب: ' + M(pv(vals[0]) + '\\times' + pv(vals[1]) + '=' + pr) + '</span></div>';
        h += '<div class="e3-row"><span>جواب‌های پیداشده:</span>' + sorted.map(function (r) { return found.indexOf(r) > -1 ? '<span class="e3-pill ok">' + M('x=' + r) + '</span>' : '<span class="e3-pill">' + M('x=?') + '</span>'; }).join('') + '</div>';
        h += '<p class="e3-note">' + (zero ? 'یکی از عامل‌ها صفر شد؛ پس حاصل‌ضرب صفر است و این ' + M('x') + ' یک جواب معادله است.' : 'هیچ‌کدام از دو عامل صفر نیست؛ پس حاصل‌ضرب هم صفر نمی‌شود.') + '</p>';
        if (found.length === 2) { h += mark(true, '✓ هر دو جواب را پیدا کردی. اما نوار برای عددهای بزرگ یا کسری کند است؛ در بخش بعد جواب‌ها را مستقیم با محاسبه به دست می‌آوریم.'); }
        st.querySelector('#zl-live').innerHTML = rr(h);
        return { cards: cards };
      }
      root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled && b.hasAttribute('data-fresh')) { nw(); } });
      nw();
    }
    /* ---------- کارگاه ۲: ریشه‌یاب (دو ورودی) ---------- */
    function rootsLab(root) {
      var st = root.querySelector('[data-stage]'), p, tries, done, fbh;
      function parse(v) { v = (v || '').replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }).replace(/[−–—]/g, '-').replace(/\s/g, ''); return /^-?\d+$/.test(v) ? +v : null; }
      function nw() { p = pairRoots(false); tries = 0; done = false; fbh = ''; paint(); }
      function paint(v1, v2) {
        var ex = '<div class="ex"><p>هر عامل را جداگانه برابر صفر بگذار:</p>' + K.dm(p.f1 + '=0\\ \\Rightarrow\\ x=' + p.r1) + K.dm(p.f2 + '=0\\ \\Rightarrow\\ x=' + p.r2) + '</div>';
        st.innerHTML = rr('<div class="e02-problem-head"><span class="e02-problem-chip">' + M(eqTex(p)) + '</span><button type="button" class="btn btn-ic primary e01-station-refresh" data-fresh title="معادلهٔ جدید" aria-label="معادلهٔ جدید">' + REFRESH + '</button></div><p class="ask e3-ask">دو جواب معادله را بنویس (به هر ترتیب).</p><div class="e3-numrow"><span class="lbl">' + M('x_1=') + '</span><input class="numin" id="r-1" type="text" inputmode="numeric" autocomplete="off" aria-label="جواب اول"' + (done ? ' disabled' : '') + 'placeholder="؟"><span class="lbl">' + M('x_2=') + '</span><input class="numin" id="r-2" type="text" inputmode="numeric" autocomplete="off" aria-label="جواب دوم"' + (done ? ' disabled' : '') + 'placeholder="؟"></div>' + fbh + (done ? ex + '' + more('مسئلهٔ دیگر') : '<div class="opts g-pair"><button type="button" class="btn" data-go>بررسی</button></div>'));
        if (v1 !== undefined) { st.querySelector('#r-1').value = v1; st.querySelector('#r-2').value = v2; }
      }
      function check() {
        var i1 = st.querySelector('#r-1'), i2 = st.querySelector('#r-2'), a = parse(i1.value), b = parse(i2.value);
        if (a === null || b === null) { fbh = '<div class="fb bad">هر دو جواب را به‌صورت عددِ صحیح بنویس.</div>'; paint(i1.value, i2.value); return; }
        tries++;
        var got = [a, b].sort(function (x, y) { return x - y; }), want = sorted2(p), ok = got[0] === want[0] && got[1] === want[1], neg = got[0] === -want[1] && got[1] === -want[0];
        if (ok) { done = true; fbh = '<div class="fb ok">✓ درست است: ' + M(rootsTex(p)) + '.</div>'; }
        else if (tries >= 2) { done = true; fbh = '<div class="fb bad">پاسخ درست ' + M(rootsTex(p)) + ' است؛ راه‌حل را ببین.</div>'; }
        else { fbh = '<div class="fb bad">' + (neg ? 'علامت‌ها را عوض کرده‌ای: از ' + M(p.f2 + '=0') + ' می‌رسیم به ' + M('x=' + p.r2) + '، نه ' + M('x=' + -p.r2) + '.' : 'درست نیست. هر عامل را جداگانه برابر صفر بگذار و علامتِ عدد را موقع جابه‌جایی عوض کن.') + '</div>'; }
        paint(i1.value, i2.value);
      }
      root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) { return; } if (b.hasAttribute('data-fresh')) { nw(); } else if (b.hasAttribute('data-go')) { check(); } });
      root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.target.id === 'r-1' || e.target.id === 'r-2') && !done) { e.preventDefault(); check(); } });
      nw();
    }
    /* ---------- گام‌ها: عامل‌گیری و ضرب صفر ---------- */
    /* ================= آزمون پایانی ================= */
    return {
      html: function () {
        var h = '<div class="e01-lesson e02-lesson e3x">';
        h += intro('وقتی حاصل‌ضرب صفر می‌شود', 'تا اینجا برای حل معادله، ' + M('x') + ' را تنها می‌کردی. اما در ' + M('x^2-5x=0') + ' دو جملهٔ ناهم‌نوع داریم و نمی‌شود آن‌ها را جمع کرد. راهش یک حقیقتِ ساده است: اگر حاصل‌ضربِ چند عدد صفر شود، دست‌کم یکی‌شان صفر است. با این حقیقت، چنین معادله‌ای به چند معادلهٔ خطیِ آشنا شکسته می‌شود.', ['قانون ضرب صفر', 'حل هر عامل', 'عامل مشترک', 'مسیر کامل']);
        h += K.sn('۱', 'قانون ضرب صفر');
        h += '<p>هر عددی را در ' + M('0') + ' ضرب کنی صفر می‌شود، و برعکس: اگر حاصل‌ضرب دو عدد صفر باشد، یکی از آن‌ها حتماً صفر بوده است. حاصل‌ضرب مثل دری است که با یک کلید صفر باز می‌شود؛ کافی است یکی از عامل‌ها صفر باشد. همین حقیقت را برای عبارت‌های جبری هم به کار می‌بریم:</p>';
        h += rules([['اگر حاصل‌ضرب صفر باشد، دست‌کم یک عامل صفر است', 'A\\times B=0\\ \\Rightarrow\\ A=0' + OR + 'B=0'], ['نمونه: هر عامل را جداگانه صفر می‌گذاریم', '(x-2)(x+5)=0\\ \\Rightarrow\\ x-2=0' + OR + 'x+5=0']], 1);
        h += '<p>طبق این قانون، جواب‌های ' + M('(x-2)(x+5)=0') + ' همان عددهایی‌اند که یکی از دو عامل را صفر می‌کنند. بیا این را خودت پیدا کنی: در کارگاه زیر یک معادلهٔ مشابه داری؛ عدد آزمایشی را عوض کن و ببین حاصل‌ضرب چه موقع صفر می‌شود.</p>';
        h += activity('کارگاه ضرب صفر', 'e06-zero', 'عدد آزمایشی را با نوار حرکت بده. هر وقت یکی از دو عامل صفر شود، حاصل‌ضرب صفر می‌شود و آن عدد به فهرست جواب‌ها اضافه می‌شود.');
        h += '<p>دیدی که حاصل‌ضرب فقط وقتی صفر است که یکی از عامل‌ها صفر باشد. برای هیچ عدد دیگری این نتیجه برقرار نیست: بی‌شمار جفت عدد حاصل‌ضربشان ' + M('6') + ' است.</p>';
        h += K.box('note', 'شرط قانون: طرف دیگر صفر باشد', '<p>از ' + M('A\\times B=6') + ' نمی‌شود نتیجه گرفت ' + M('A=2') + ' یا ' + M('B=3') + '. این قانون فقط برای حاصل‌ضربِ برابر صفر کار می‌کند.</p>');
        h += K.sn('۲', 'حل هر عامل');
        h += '<p>قانون می‌گوید معادله به دو معادلهٔ جدا تبدیل می‌شود، و هر کدام یک معادلهٔ خطی ساده است. مثال زیر را گام‌به‌گام ببین و مراقب ضریب ' + M('x') + ' و علامت باش:</p>';
        h += K.exampleSteps.html('e06-example-steps', 3, 'حل کامل معادلهٔ حاصل‌ضربی', null, 'steps');
        h += '<p>در مثال دیدی هر عامل جدا حل می‌شود و جواب‌ها در معادلهٔ اصلی صدق می‌کنند. حالا خودت با معادله‌های تازه امتحانش کن.</p>';
        h += activity('کارگاه ریشه‌یاب', 'e06-roots', 'دو جواب را بنویس (به هر ترتیب). اگر علامت‌ها را عوض کنی، پیام راهنما می‌بینی. برای معادلهٔ تازه، دکمهٔ چرخان را بزن.');
        h += K.box('err', '⚠ خطای رایج: علامتِ جواب', '<p>معادلهٔ عامل: ' + ltr(M('x+5=0')) + '</p>' + errPair('علامتِ ' + M('5') + ' عوض نشد', 'x+5=0\\ \\Rightarrow\\ x=\\textcolor{firebrick}{5}', 'عدد با جابه‌جایی علامتش را عوض می‌کند', 'x+5=0\\ \\Rightarrow\\ x=\\textcolor{seagreen}{-5}') + '<p>راه تشخیص: جواب را در عامل بگذار. ' + ltr(M('5+5=10')) + ' صفر نیست، ولی ' + ltr(M('-5+5=0')) + '.</p>');
        h += '<p>تا اینجا معادله از اول به شکل «حاصل‌ضرب = صفر» بود. اگر نباشد چه؟ مثل ' + M('x^2-5x=0') + '؛ اگر بتوانیم آن را به حاصل‌ضرب تبدیل کنیم، همین دو بخش کارش را راه می‌اندازند.</p>';
        h += K.sn('۳', 'ساختنِ حاصل‌ضرب با عامل مشترک');
        h += '<p>در ' + M('x^2-5x=0') + ' هر دو جمله ' + M('x') + ' دارند. وقتی ' + M('x') + ' را بیرون بکشیم، حاصل‌ضرب ساخته می‌شود و قانون ضرب صفر کارش را شروع می‌کند. مثال زیر را گام‌به‌گام ببین:</p>';
        h += K.exampleSteps.html('e06-example-factor', 3, 'حل کامل با عامل مشترک', null, 'steps');
        h += '<p>در مثال، ' + M('x=0') + ' هم یکی از جواب‌ها بود. حالا خودت امتحان کن؛ گام آخر نشان می‌دهد تقسیم بر ' + M('x') + ' چه چیزی را از دست می‌دهد.</p>';
        h += activity('کارگاه عامل مشترک', 'e06-factor', 'در هر گام خط درست را انتخاب کن.');
        h += K.exampleSteps.dialogHtml('e06-sd-factor', 'راه‌حل کامل این مسئله');
        h += K.box('err', '⚠ خطای رایج: تقسیم بر x', '<p>معادلهٔ اصلی: ' + ltr(M('x^2-5x=0')) + '</p>' + errPair('دو طرف بر ' + M('x') + ' تقسیم شد', 'x^2-5x=0\\ \\Rightarrow\\ \\textcolor{firebrick}{x-5=0}\\ \\Rightarrow\\ x=5', 'عامل مشترک گرفته شد', 'x(x-5)=0\\ \\Rightarrow\\ x=\\textcolor{seagreen}{0}' + OR + 'x=5') + '<p>راه تشخیص: ' + ltr(M('x=0')) + ' را در معادلهٔ اصلی بگذار؛ ' + ltr(M('0^2-5\\times0=0')) + ' برقرار است، پس ۰ هم جواب است و تقسیم آن را گم کرده بود.</p>');
        h += K.sn('۴', 'مسیر کامل');
        h += '<p>حالا هر سه تکه را داری. مسیر کامل همان سه مرحلهٔ نوارِ بالای هر بخش است؛ گاهی معادله از اول حاصل‌ضرب است و مرحلهٔ اول لازم نیست:</p>';
        h += rules([['۱. عامل مشترک بگیر (به همراه ضریب) تا «حاصل‌ضرب برابر با صفر» بسازی', '3x^2+12x=0\\ \\Rightarrow\\ 3x(x+4)=0', 0], ['۲. هر عامل را جدا برابر صفر بگذار', '3x=0' + OR + 'x+4=0', 1], ['۳. هر معادله را حل کن', 'x=0' + OR + 'x=-4', 2]]);
        h += activity('کارگاه مسیر حل', 'e06-full', 'مسئله‌ها از چهار نوع‌اند: عامل‌های ساده، عامل با ضریب، عامل مشترک و عامل مشترک با ضریب. خودت یک معادله را از ابتدا تا انتها حل کن: در هر گام خط درست را انتخاب کن.');
        h += K.exampleSteps.dialogHtml('e06-sd-full', 'راه‌حل کامل این مسئله');
        h += K.sn('۵', 'آزمون پایانی');
        h += '<p>در آزمون پایانی، قانون ضرب صفر، حل عامل‌ها، عامل مشترک، انتخاب نخستین کار و پیداکردن اشتباه در یک راه‌حل سنجیده می‌شود. شش سؤال در قالب‌های گوناگون، با عددهای تازه در هر دور.</p>';
        h += '<div id="e06-final" class="e01-interaction e01-final" aria-label="آزمون پایانی" data-activity></div>';
        h += K.box('sum', 'بعد از این درس باید بتوانی', '<ul><li>قانون ضرب صفر را بگویی و بدانی فقط برای حاصل‌ضربِ برابر صفر کار می‌کند.</li><li>هر عامل را صفر بگذاری و جواب را با علامت درست (و با تقسیم بر ضریب) پیدا کنی.</li><li>در معادله‌هایی مثل ' + M('x^2-5x=0') + ' عامل مشترک بگیری و جواب ' + M('x=0') + ' را گم نکنی.</li><li>اشتباه یک راه‌حل را پیدا کنی.</li></ul>');
        return h + '</div>';
      },
      init: function () {
        var $ = function (id) { return document.getElementById(id); };
        zeroLab($('e06-zero')); rootsLab($('e06-roots'));
        K.guide($('e06-factor'), function () { return genFact(1); }, { log: true }); K.guide($('e06-full'), genRoot, { log: true });
        K.exampleSteps.bindDialog('e06-sd-factor', $('e06-factor'), function () { return K.exampleSteps.problemSteps($('e06-factor').getProblem()); }); K.exampleSteps.bindDialog('e06-sd-full', $('e06-full'), function () { return K.exampleSteps.problemSteps($('e06-full').getProblem()); });
        K.exampleSteps.bind('e06-example-steps', [
          { title: 'قانون ضرب صفر', lines: ['(2x-6)(x+1)=0', '2x-6=0' + OR + 'x+1=0'], note: 'حاصل‌ضرب صفر است؛ پس دست‌کم یکی از دو عامل صفر است.' },
          { title: 'حل هر عامل', lines: ['2x-6=0\\ \\Rightarrow\\ 2x=6\\ \\Rightarrow\\ x=3', 'x+1=0\\ \\Rightarrow\\ x=-1'], note: 'در عامل اول، پس از بردنِ ۶ باید بر ۲ تقسیم کنیم.' },
          { title: 'آزمایش جواب‌ها', lines: ['x=3:\\ (2\\times3-6)(3+1)=0\\times4=0\\ \\color{teal}{\\checkmark}', 'x=-1:\\ (2\\times(-1)-6)(-1+1)=(-8)\\times0=0\\ \\color{teal}{\\checkmark}'], note: 'با هر دو جواب، یکی از عامل‌ها صفر می‌شود.' }
        ], 'steps');
        K.exampleSteps.bind('e06-example-factor', [
          { title: 'عامل مشترک', lines: ['x^2-5x=0', 'x(x-5)=0'], note: 'هر دو جمله ' + M('x') + ' دارند. بیرون‌کشیدن آن همان توزیعِ برعکس است: ' + M('x(x-5)=x^2-5x') + '.' },
          { title: 'قانون ضرب صفر', lines: ['x=0' + OR + 'x-5=0', 'x=0' + OR + 'x=5'], note: 'خودِ ' + M('x') + ' هم یک عامل است؛ پس ' + M('x=0') + ' هم جواب است.' },
          { title: 'آزمایش جواب‌ها', lines: ['x=0:\\ 0^2-5\\times0=0\\ \\color{teal}{\\checkmark}', 'x=5:\\ 5^2-5\\times5=25-25=0\\ \\color{teal}{\\checkmark}'], note: 'هر دو جواب در معادلهٔ اصلی صدق می‌کنند.' }
        ], 'steps');
        H.final($('e06-final'), [mkH1, mkH2, mkH3, mkH4, mkH5, mkH6]);
      }
    };

  }
};
