/* درس N09 — نسبت و تناسب
   تمام تمرین‌ها اعداد تصادفی می‌سازند و پاسخ را با محاسبهٔ دقیق (کسری) می‌سنجند. */
window.LESSONS = window.LESSONS || {};
window.LESSONS.N09 = {
  css: true,
  calc: true,   /* منطق محاسبه در N09.calc.js (window.CALC.N09) */
  needs: ['utils', 'inputs', 'frac', 'kit', 'pmstep', 'exsteps'],
  /* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr0 = ML.renderRich;
    var _u = K0._u, R = _u.R, shuffle = _u.shuffle;
    var fb = K0._i.fb;
    var gcd = K0._f.gcd, simp = K0._f.F, divisors = K0._f.divisors, lcm2 = K0._f.lcm;
    var K = Object.create(K0), H = K0.lk(K);
    var pick = H.pick;  /* ابزارهای مشترک: lessonkit.js */
    var C = window.CALC.N09({ R: R, pick: pick, gcd: gcd, divisors: divisors, lcm2: lcm2 });   /* فقط نمایش اینجا؛ محاسبه در N09.calc.js */
    var T = String.raw, NL = '\\\\', tm = '\\times', dv = '\\div', CL = '\\mathbin{:}';

    var rr = H.rr, AL = H.AL;
    var tipBtn = function (key, title, html) { return K.info(key, title, (html)); };
    var BL = function (s) { return '{\\color{blue}' + s + '}'; }, CR = function (s) { return '{\\color{crimson}' + s + '}'; }, GR = function (s) { return '{\\color{green}' + s + '}'; };
    var RT = function (a, b) { return a + CL + b; };                                                   /* a:b */
    /* ضرب/تقسیم هر دو جملهٔ نسبت در یک عدد: عدد قرمز و جدا کنار هر جمله (مثل درس کسرها) */
    var RC = function (a, b, op, k) { var c = '{\\color{crimson}\\scriptsize' + op + k + '}'; return a + c + CL + b + c; };
    var rt = function (r) { return r.d === 1 ? '' + r.n : (r.n < 0 ? '-' : '') + '\\frac{' + Math.abs(r.n) + '}{' + r.d + '}'; };

    var EXP = [
      { chip: 'مثال ۱', title: 'آیا این دو نسبت برابرند؟', q: '3 به 4 و 9 به 12؛ سپس 2 به 3 و 5 به 8', lines: [T`3\times12=36,\quad 4\times9=36`, T`2\times8=16,\quad 3\times5=15`], note: 'در جفت اول حاصل‌ضرب‌های ضربدری برابرند، پس تناسب است؛ در جفت دوم برابر نیستند، پس تناسب نیست.' },
      { chip: 'مثال ۲', title: 'پیدا کردن مجهول با ضرب ضربدری', lines: [T`\frac{2}{3}=\frac{x}{12}`, T`2\times12=3\times x`, T`24=3x`, T`x=\frac{24{\color{crimson}\scriptsize\div3}}{3{\color{crimson}\scriptsize\div3}}=8`], note: 'طرفین و وسطین را ضرب می‌کنیم و معادله را حل می‌کنیم.' },
      { chip: 'مثال ۳', title: 'همان مسئله با ضریب تبدیل', lines: [T`\frac{2}{3}=\frac{x}{12}`, T`${RC(2, 3, tm, 4)}=8${CL}12`, T`x=8`], note: 'مخرج از 3 به 12 رسیده، یعنی در 4 ضرب شده؛ پس صورت را هم در 4 ضرب می‌کنیم.' }
    ];

    /* ---------- خواندن پاسخ دانش‌آموز (عدد صحیح، کسر یا اعشار) ---------- */

    /* ---------- آزمون سؤال‌به‌سؤال: «سؤال n از m»، قبلی/بعدی، نتیجه و مجموعهٔ جدید ---------- */

    /* ============ ۱) رنگ‌ساز: نسبت‌های هم‌ارز، رنگِ یکسان ============ */
    function mixColor(b, y) {
      if (b + y === 0) { return '#e5e9ef'; }
      var t = b / (b + y); return 'rgb(' + Math.round(255 * (1 - t)) + ',' + Math.round(210 - 100 * t) + ',' + Math.round(255 * t) + ')';
    }
    var dots = function (n, col) { var s = '', i; for (i = 0; i < n; i++) { s += '<span class="n9-dot" style="background:' + col + '"></span>'; } return s; };
    K.mixer = function (host) {
      var p, q, k, fixB, fixedN, adj, msg;
      var counts = function () { return fixB ? [fixedN, adj] : [adj, fixedN]; };
      function newQ() { var z = C.newMix(); p = z.p; q = z.q; k = z.k; fixB = z.fixB; fixedN = z.fixedN; adj = 0; paint(); }
      function paint() {
        var c = counts(), b = c[0], y = c[1], solved = b > 0 && y > 0 && b * q === y * p, h, hint = '';
        if (!solved && b + y > 0 && b > 0 && y > 0) { hint = b * q > y * p ? 'رنگ تو از رنگ هدف آبی‌تر است.' : 'رنگ تو از رنگ هدف زردتر است.'; }
        h = '<p class="ask">دستور پایهٔ رنگ هدف ' + fa(p) + ' قطرهٔ آبی و ' + fa(q) + ' قطرهٔ زرد است. این بار ' + fa(fixedN) + ' قطرهٔ ' + (fixB ? 'آبی' : 'زرد') + ' داری. تعداد قطره‌های ' + (fixB ? 'زرد' : 'آبی') + ' را طوری تنظیم کن که رنگِ تو دقیقاً با هدف یکی شود:</p>';
        h += '<div class="n9-mixer">';
        h += '<div class="n9-line" dir="rtl"><div><div class="n9-sw" style="background:' + mixColor(p, q) + '"></div><div class="n9-cap">رنگ هدف: ' + fa(p) + ' آبی<br>و ' + fa(q) + ' زرد</div></div><div><div class="n9-sw" style="background:' + mixColor(b, y) + '"></div><div class="n9-cap">رنگ تو: ' + fa(b) + ' آبی<br>و ' + fa(y) + ' زرد</div></div></div>';
        h += '<div class="n9-dots"><div class="n9-dotrow">' + dots(y, '#e8b800') + '</div><div class="n9-dotrow">' + dots(b, 'blue') + '</div></div>';
        h += '<div class="n9-cap" style="font-weight:bold;font-size:1rem;margin:6px 0">قطره‌های ' + (fixB ? 'زرد' : 'آبی') + ':</div>';
        h += '<div class="n9-stp">' + PmStep.btn('data-s="-5"', '$-5$', 'کم کن') + '' + PmStep.btn('data-s="-1"', '$-1$', 'کم کن') + '<b class="n9-cnt">' + '$' + String(adj) + '$' + '</b>' + PmStep.btn('data-s="1"', '$+1$', 'زیاد کن') + '' + PmStep.btn('data-s="5"', '$+5$', 'زیاد کن') + '</div>';
        if (solved) { h += fb(true, 'رنگ‌ها یکی شد! ✓') + K.dm(RC(p, q, tm, k) + '=' + RT(p * k, q * k)) + '<div class="ex"><p>هر دو مقدار را در ' + fa(k) + ' ضرب کردیم؛ پس نسبت همان ماند و رنگ هم همان ماند.</p></div>'; }
        else if (hint) { h += '<p class="n9-cap" style="color:#9b2c2c;font-size:.9rem">' + hint + ' هنوز دقیقاً یکی نیست.</p>'; }
        h += '<div class="n9-next"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (solved ? 'رنگ بعدی' : 'رنگ دیگر') + '</button></div></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var x = e.target.closest('button'); if (!x) { return; }
        if (x.dataset.s) { adj = Math.max(0, Math.min(24, adj + +x.dataset.s)); paint(); } else if (x.dataset.nx) { newQ(); }
      });
      newQ();
    };

    /* ============ ۲) ترازوی تناسب: x را طوری پیدا کن که ترازو تعادل پیدا کند ============ */
    function scaleSvg(L, Rr, labL, labR, xl, bal) {
      var mx = Math.max(L, Rr, 1), ang = L === Rr ? 0 : Math.max(-16, Math.min(16, (L - Rr) / mx * 22));
      var th = -ang * Math.PI / 180, c = Math.cos(th), si = Math.sin(th), cx = 250, cy = 92, half = 148;
      var lx = cx - half * c, ly = cy - half * si, rx = cx + half * c, ry = cy + half * si, col = bal ? 'green' : 'currentColor';
      function pan(x, y, isX) {
        return '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 40) + '" stroke="currentColor" stroke-width="2"/><rect x="' + (x - 62) + '" y="' + (y + 40) + '" width="124" height="52" rx="12" style="fill:' + (isX ? '#fdecec' : '#e9f1fb') + ';stroke:' + (bal ? 'green' : 'currentColor') + '" stroke-width="2"/>';
      }
      function label(x, y, v) {
        return '<span class="n9-bal-lab N04-Ex01-P02" style="left:' + (100 * x / 500) + '%;top:' + ((100 * (y + 51) / 250) + 2) + '%">' + '$' + v + '$' + '</span>';
      }
      return '<div class="n9-bal-svg"><svg viewBox="0 0 500 250" style="width:100%;display:block;font-family:inherit;direction:ltr" role="img" aria-label="ترازو">' +
        '<polygon points="' + (cx - 20) + ',165 ' + (cx + 20) + ',165 ' + cx + ',' + cy + '" style="fill:#c9d1da;stroke:currentColor" stroke-width="2"/><rect x="' + (cx - 50) + '" y="165" width="100" height="10" rx="4" fill="currentColor"/>' +
        '<line x1="' + lx + '" y1="' + ly + '" x2="' + rx + '" y2="' + ry + '" style="stroke:' + col + '" stroke-width="7" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="8" fill="currentColor"/>' +
        pan(lx, ly, xl) + pan(rx, ry, !xl) + '</svg>' +
        label(lx, ly, labL) + label(rx, ry, labR) +
        '<span class="n9-bal-val N04-Ex01-P02" style="left:' + (100 * lx / 500) + '%;top:' + (100 * (ly + 76) / 250) + '%">' + '$' + String(L) + '$' + '</span>' +
        '<span class="n9-bal-val N04-Ex01-P02" style="left:' + (100 * rx / 500) + '%;top:' + (100 * (ry + 76) / 250) + '%">' + '$' + String(Rr) + '$' + '</span></div>';
    }
    var genProp = C.genProp;   /* A:B = C:D با یک مجهول */
    K.balance = function (host) {
      var v, hid, x;
      function newQ() { var z = C.newBalance(); v = z.v; hid = z.hid; x = z.x; paint(); }
      function paint() {
        var c = v.slice(), xl, L, Rr, bal, other, P, X, h, labL, labR, xs = CR('x'), cell = function (i) { return i === hid ? xs : '' + v[i]; };
        c[hid] = x; L = c[0] * c[3]; Rr = c[1] * c[2]; bal = L === Rr; xl = hid === 0 || hid === 3;
        other = hid === 0 ? c[3] : hid === 3 ? c[0] : hid === 1 ? c[2] : c[1];
        labL = (hid === 0 ? xs : String(c[0])) + '\\times ' + (hid === 3 ? xs : String(c[3])); labR = (hid === 1 ? xs : String(c[1])) + '\\times ' + (hid === 2 ? xs : String(c[2]));
        h = '<p class="ask">در تناسبِ زیر، ' + '$' + xs + '$' + ' را طوری پیدا کن که ترازو به تعادل برسد. (ترازو حاصل‌ضرب‌های ضربدری را مقایسه می‌کند.)</p>';
        /*      h += '<div class="n9-bal-single" dir="ltr">' + M('\\dfrac{' + cell(0) + '}{' + cell(1) + '}=\\dfrac{' + cell(2) + '}{' + cell(3) + '}\\;\\Rightarrow');
                h += '<div class="n9-bal-factor">' + M('\\underbrace{' + cell(0) + '\\times ' + cell(3) + '}') + '<span>کفه چپ ترازو</span></div>';
                h += M('=') + '<div class="n9-bal-factor">' + M('\\underbrace{' + cell(1) + '\\times ' + cell(2) + '}') + '<span>کفه راست ترازو</span></div></div>';*/

        h += '<div class="n06-same-base-product"><div class="n06-same-base-product-desktop">';
        h += '<div class="n9-bal-single" dir="ltr">' + '$' + '\\dfrac{' + cell(0) + '}{' + cell(1) + '}=\\dfrac{' + cell(2) + '}{' + cell(3) + '}\\;\\Rightarrow' + '$';
        h += '<div class="n9-bal-factor">' + '$' + '\\underbrace{' + cell(0) + '\\times ' + cell(3) + '}' + '$' + '<span>کفه چپ ترازو</span></div>';
        h += '$=$<div class="n9-bal-factor">' + '$' + '\\underbrace{' + cell(1) + '\\times ' + cell(2) + '}' + '$' + '<span>کفه راست ترازو</span></div></div>';

        h += '</div><div class="n06-same-base-product-mobile">';
        // خط اول: فقط کسرها
        h += '<div class="n9-bal-single" dir="ltr" style="margin-bottom: 10px;">' + '$' + '\\dfrac{' + cell(0) + '}{' + cell(1) + '}=\\dfrac{' + cell(2) + '}{' + cell(3) + '}' + '$' + '</div>';
        // خط دوم: علامت نتیجه، کفه چپ، مساوی و کفه راست
        h += '<div class="n9-bal-single" dir="ltr">';
        h += '<div class="n9-bal-factor">' + '$' + '\\Rightarrow\\underbrace{' + cell(0) + '\\times ' + cell(3) + '}' + '$' + '<span>کفه چپ ترازو</span></div>';
        h += '$=$<div class="n9-bal-factor">' + '$' + '\\underbrace{' + cell(1) + '\\times ' + cell(2) + '}' + '$' + '<span>کفه راست ترازو</span></div></div>';

        h += '</div></div>';


        h += scaleSvg(L, Rr, labL, labR, xl, bal);
        h += '<div class="n9-line n9-bal-ctrl"><span class="n9-stp">' + PmStep.btn('data-s="-5"', '$-5$', 'کم کن') + '' + PmStep.btn('data-s="-1"', '$-1$', 'کم کن') + '<b>' + '$' + 'x=' + x + '$' + '</b>' + PmStep.btn('data-s="1"', '$+1$', 'زیاد کن') + '' + PmStep.btn('data-s="5"', '$+5$', 'زیاد کن') + '</span></div>';
        if (bal) {
          P = xl ? Rr : L; X = x;
          h += fb(true, '✓ تعادل! ' + '$' + 'x=' + x + '$') + '<div class="ex"><p>حاصل‌ضرب‌های ضربدری باید برابر باشند:</p>' + AL([T`${other}\times x&=${P}`, T`x&=${P}${dv}${other}=${CR(X)}`]) + '</div>';
        } else { h += '<p class="n9-cap" style="font-size:.9rem;color:#9b2c2c">' + (((L > Rr) === xl) ? 'کفهٔ x سنگین‌تر است؛ x را کمتر کن.' : 'کفهٔ x سبک‌تر است؛ x را بیشتر کن.') + '</p>'; }
        h += '<div class="opts n9-bal-next"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (bal ? 'تناسب بعدی' : 'تناسب دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.s) { x = Math.max(1, Math.min(99, x + +b.dataset.s)); paint(); } else if (b.dataset.nx) { newQ(); }
      });
      newQ();
    };

    /* ============ ۳) تقویم کار: تناسب وارون (کارگر × روز = کار کل) ============ */
    K.crew = function (host) {
      host.classList.add('n9-crew');
      var T0, ws, tgt, w;
      var COLS = ['#2f9e44', '#3b82c4', '#e8b800'];
      function cal(w, d) {
        var cw = Math.min(16, Math.floor(300 / d)), ch = Math.min(16, Math.floor(150 / w)), W = cw * d, H = ch * w, i, j, s = '<svg class="n9-cal" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="تقویم کار">';
        for (i = 0; i < w; i++) { for (j = 0; j < d; j++) { s += '<rect x="' + (j * cw) + '" y="' + (i * ch) + '" width="' + (cw - 1) + '" height="' + (ch - 1) + '" rx="2" style="fill:' + COLS[i % 3] + '"/>'; } }
        return s + '</svg>';
      }
      function newQ() { var z = C.newCrew(); T0 = z.T0; ws = z.ws; tgt = z.tgt; w = 0; host.dataset.t = T0; host.dataset.tgt = tgt; paint(); }
      function paint() {
        var d = w ? T0 / w : 0, h = '<p class="ask">برای ساختن یک دیوار ' + fa(T0) + ' بخش کار لازم است و هر کارگر در هر روز 1 بخش می‌سازد. دیوار باید در <b>' + fa(tgt) + ' روز</b> تمام شود. تعداد کارگرها را انتخاب کن؛ هر ردیفِ تقویم یک کارگر و هر ستون یک روز است:</p>';
        h += '<div class="n9-line">' + ws.map(function (x) { return '<button type="button" class="chip num' + (x === w ? ' on' : '') + '" data-w="' + x + '">' + fa(x) + '</button>'; }).join('') + '</div>';
        if (w) {
          h += cal(w, d) + '<p class="n9-cap" style="font-size:.95rem">' + fa(w) + ' کارگر ← ' + fa(d) + ' روز</p>';
          if (d === tgt) { h += fb(true, 'دیوار دقیقاً در ' + fa(tgt) + ' روز تمام می‌شود! ✓') + '<div class="ex">' + K.dm(w + tm + d + '=' + T0) + '<p>هر شکلی که تقویم بگیرد، تعداد خانه‌ها (کار کل) ثابت می‌ماند: کارگر بیشتر، روز کمتر.</p></div>'; }
          else { h += '<p class="n9-cap" style="font-size:.9rem;color:#9b2c2c">' + (d > tgt ? 'این‌طور دیرتر از هدف تمام می‌شود؛ کارگر بیشتری لازم داری.' : 'این‌طور زودتر از هدف تمام می‌شود؛ تعداد کمتری کارگر هم کافی است.') + '</p>'; }
        }
        h += '<div class="opts"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (w && T0 / w === tgt ? 'دیوار بعدی' : 'دیوار دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) { return; } if (b.dataset.w) { w = +b.dataset.w; paint(); } else if (b.dataset.nx) { newQ(); } });
      newQ();
    };

    /* ============ ۴) آزمایشگاه ثابت‌ها: مستقیم، وارون یا هیچ‌کدام؟ ============ */
    var genTable = C.genTable;
    function tableHtml(g, showQ, showP) {
      var rows = [['x'].concat(g.xs.map(fa)), ['y'].concat(g.ys.map(fa))];
      if (showQ) { rows.push({ c: 'tool', r: ['$y\\div x$'].concat(g.xs.map(function (x, i) { return '$' + rt(simp(g.ys[i], x)) + '$'; })) }); }
      if (showP) { rows.push({ c: 'tool', r: ['$x\\times y$'].concat(g.xs.map(function (x, i) { return '$' + '' + x * g.ys[i] + '$'; })) }); }
      return TableKit.build(rows, { head: 'row', cls: 'ltr n9-t', wrap: false });
    }
    function tableExplain(g) {
      var q0 = simp(g.ys[0], g.xs[0]), p0 = g.xs[0] * g.ys[0];
      return g.kind === 'd' ? '<p>خارج‌قسمتِ ' + '$' + (T`\frac{y}{x}`) + '$' + ' همه‌جا برابر ' + '$' + rt(q0) + '$' + ' است؛ پس تناسب <b>مستقیم</b> است.</p>'
        : g.kind === 'i' ? '<p>حاصل‌ضرب ' + '$' + (T`x\times y`) + '$' + ' همه‌جا برابر ' + '$' + '' + p0 + '$' + ' است؛ پس تناسب <b>وارون</b> است.</p>'
          : '<p>نه خارج‌قسمتِ ' + '$' + (T`\frac{y}{x}`) + '$' + ' ثابت است و نه حاصل‌ضرب ' + '$' + (T`x\times y`) + '$' + '. هر دو با هم بزرگ می‌شوند، اما این به‌تنهایی تناسب مستقیم نیست؛ پس <b>هیچ‌کدام</b>.</p>';
    }
    K.constLab = function (host) {
      host.classList.add('n9-const');
      var g, showQ, showP, ans;
      function newQ() { g = genTable(); showQ = false; showP = false; ans = null; paint(); host.dataset.kind = g.kind; }
      function paint() {
        var h = '<p class="ask">جدول زیر چه رابطه‌ای بین x و y دارد؟ با ابزارها دو چیز را بسنج و بعد تصمیم بگیر:</p>' + tableHtml(g, showQ || ans !== null, showP || ans !== null);
        h += '<div class="n9-line"><button type="button" class="btn" data-t="q">محاسبهٔ y ÷ x</button><button type="button" class="btn" data-t="p">محاسبهٔ x × y</button></div>';
        h += '<div class="mc"><button type="button" class="btn opt' + (ans ? (g.kind === 'd' ? ' right' : ans === 'd' ? ' wrong' : '') : '') + '" data-a="d"' + (ans ? ' disabled' : '') + '>تناسب مستقیم</button><button type="button" class="btn opt' + (ans ? (g.kind === 'i' ? ' right' : ans === 'i' ? ' wrong' : '') : '') + '" data-a="i"' + (ans ? ' disabled' : '') + '>تناسب وارون</button><button type="button" class="btn opt' + (ans ? (g.kind === 'n' ? ' right' : ans === 'n' ? ' wrong' : '') : '') + '" data-a="n"' + (ans ? ' disabled' : '') + '>هیچ‌کدام</button></div>';
        if (ans) { h += fb(ans === g.kind, ans === g.kind ? '✓ درست است!' : 'این‌طور نیست.') + '<div class="ex">' + tableExplain(g) + '</div>'; }
        h += '<div class="opts n9-lab-next"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (ans ? 'جدول بعدی' : 'جدول دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.t) { if (b.dataset.t === 'q') { showQ = true; } else { showP = true; } paint(); } else if (b.dataset.a) { ans = b.dataset.a; paint(); } else if (b.dataset.nx) { newQ(); }
      });
      newQ();
    };

    /* ============ آزمون پایانی (۵ سؤال تصادفی) ============ */
    var DIRECT = [
      function (x1, y1, x2) { return 'قیمتِ ' + fa(x1) + ' دفتر ' + fa(y1) + ' هزار تومان است. با همین نرخ، قیمتِ ' + fa(x2) + ' دفتر چند هزار تومان است؟'; },
      function (x1, y1, x2) { return 'یک ماشین با سرعت ثابت در ' + fa(x1) + ' ساعت ' + fa(y1) + ' کیلومتر می‌رود. در ' + fa(x2) + ' ساعت چند کیلومتر می‌رود؟'; },
      function (x1, y1, x2) { return 'برای پختن ' + fa(x1) + ' کیک، ' + fa(y1) + ' تخم‌مرغ لازم است. برای ' + fa(x2) + ' کیک چند تخم‌مرغ لازم است؟'; },
      function (x1, y1, x2) { return 'یک چاپگر در ' + fa(x1) + ' دقیقه ' + fa(y1) + ' برگ چاپ می‌کند. در ' + fa(x2) + ' دقیقه چند برگ چاپ می‌کند؟'; }
    ];
    var INVERSE = [
      function (x1, y1, x2) { return fa(x1) + ' کارگر یک دیوار را در ' + fa(y1) + ' روز می‌سازند. اگر ' + fa(x2) + ' کارگر (با همان توان) کار کنند، دیوار در چند روز ساخته می‌شود؟'; },
      function (x1, y1, x2) { return 'یک ماشین با سرعت ' + fa(x1) + ' کیلومتر بر ساعت مسیری را در ' + fa(y1) + ' ساعت می‌رود. با سرعت ' + fa(x2) + ' کیلومتر بر ساعت، همین مسیر چند ساعت طول می‌کشد؟'; },
      function (x1, y1, x2) { return fa(x1) + ' شیر آب یک استخر را در ' + fa(y1) + ' ساعت پر می‌کنند. ' + fa(x2) + ' شیرِ مشابه آن را در چند ساعت پر می‌کنند؟'; },
      function (x1, y1, x2) { return 'خوراک ' + fa(x1) + ' اسب برای ' + fa(y1) + ' روز کافی است. همین خوراک برای ' + fa(x2) + ' اسب چند روز کافی است؟'; }
    ];
    function numOpts(correct, cands) {                                             /* گزینه‌های عددی متمایز و مثبت */
      var out = [{ h: '$' + '' + correct + '$', ok: true }], seen = {}, extra = [[correct + 2, ''], [Math.max(1, correct - 2), ''], [correct * 2, '']];
      seen[correct] = 1;
      cands.concat(extra).forEach(function (c) { var n = c[0]; if (out.length < 4 && n > 0 && n === Math.round(n) && !seen[n]) { seen[n] = 1; out.push({ h: '$' + '' + n + '$', m: c[1] || 'محاسبه‌ات را دوباره بررسی کن.' }); } });
      return out;
    }
    K.finalN09 = function (host) {
      function qSimp() {
        var sd = C.simpQ(), a = sd.a, b = sd.b, g = sd.g;
        var A = a * g, B = b * g, f = 0, i; for (i = 2; i < g; i++) { if (g % i === 0) { f = i; break; } }
        var half = f ? RT(a * (g / f), b * (g / f)) : RT(A, B);
        var opts = [{ h: '$' + RT(a, b) + '$', ok: true }, { h: '$' + RT(b, a) + '$', m: 'ترتیب جمله‌ها را عوض کرده‌ای؛ ' + '$' + RT(A, B) + '$' + ' با ' + '$' + RT(B, A) + '$' + ' فرق دارد.' }, { h: '$' + half + '$', m: 'این نسبت با نسبت اصلی برابر است، اما هنوز ساده‌ترین شکل نیست.' }, { h: '$' + RT(a, B) + '$', m: 'فقط یک جمله را ساده کرده‌ای؛ باید هر دو جمله را بر یک عدد تقسیم کنی.' }];
        return { ask: 'ساده‌ترین شکل نسبت ' + '$' + RT(A, B) + '$' + ' کدام است؟', expl: function () { return '<p>' + '$' + (RC(A, B, dv, g) + '=' + RT(a, b)) + '$' + '</p>'; }, opts: opts };
      }
      function qProp() {
        var pq = C.propQ(), v = pq.v, hid = pq.hid, c = hid, correct = v[hid], add, cell = function (i) { return i === hid ? CR('x') : '' + v[i]; };
        add = hid === 3 ? v[2] + (v[1] - v[0]) : hid === 2 ? v[3] - (v[1] - v[0]) : hid === 1 ? v[0] + (v[3] - v[2]) : v[1] - (v[3] - v[2]);
        var cands = [[add, 'نسبت‌ها را نمی‌شود با جمع و تفریق حفظ کرد؛ باید دو جملهٔ نسبت را در یک عدد ضرب کنیم.']];
        var other = hid === 0 ? v[1] * v[2] / v[3] : hid === 1 ? v[0] * v[3] / v[2] : hid === 2 ? v[0] * v[3] / v[1] : v[1] * v[2] / v[0];
        var P = hid === 0 || hid === 3 ? v[1] * v[2] : v[0] * v[3], f = hid === 0 ? v[3] : hid === 3 ? v[0] : hid === 1 ? v[2] : v[1];
        cands.push([P * f, 'حاصل‌ضرب ضربدری را باید بر عدد دیگر تقسیم کنی، نه اینکه در آن ضرب کنی.']);
        return { ask: 'در تناسب زیر، مقدار ' + '$' + CR('x') + '$' + ' چند است؟', fig: K.dm('\\frac{' + cell(0) + '}{' + cell(1) + '}=\\frac{' + cell(2) + '}{' + cell(3) + '}'), expl: function () { return '<p>' + (hid === 0 || hid === 3 ? '$' + (v[1] + tm + v[2] + '=' + f + tm + ' x') + '$' : '$' + (v[0] + tm + v[3] + '=' + f + tm + ' x') + '$') + '، پس ' + '$' + 'x=' + correct + '$' + '.</p>'; }, opts: numOpts(correct, cands) };
      }
      function qDirect() {
        var dq = C.directQ(DIRECT.length), r = dq.r, x1 = dq.x1, x2 = dq.x2, y1 = dq.y1, correct = dq.correct;
        var cands = [[y1 * x1 / x2, 'این کمیت‌ها هم‌جهت‌اند (یکی زیاد شود، دیگری هم زیاد می‌شود)؛ پس تناسب مستقیم است، نه وارون.'], [y1 + (x2 - x1), 'با جمع نمی‌شود؛ باید نرخ را در تعداد جدید ضرب کنی.'], [r, 'این فقط نرخِ یک واحد است؛ باید آن را در تعداد جدید ضرب کنی.'], [y1 * x2, 'باید بر ' + fa(x1) + ' هم تقسیم کنی.']];
        return { ask: DIRECT[dq.ti](x1, y1, x2), expl: function () { return '<p>' + '$' + '\\frac{' + x1 + '}{' + y1 + '}=\\frac{' + x2 + '}{x}' + '$' + '</p><p>' + '$' + (y1 + '\\div' + x1 + '=' + r + '\\Rightarrow ' + r + tm + x2 + '=' + correct) + '$' + '</p>'; }, opts: numOpts(correct, cands) };
      }
      function qInverse() {
        var iq = C.inverseQ(INVERSE.length), T0 = iq.T0, x1 = iq.x1, x2 = iq.x2, y1 = iq.y1, correct = iq.correct;
        var cands = [[y1 * x2 / x1, 'این کمیت‌ها خلاف‌جهت‌اند (یکی زیاد شود، دیگری کم می‌شود)؛ پس تناسب وارون است، نه مستقیم.'], [y1 - (x2 - x1), 'با تفریق نمی‌شود؛ حاصل‌ضرب دو کمیت ثابت است.'], [T0, 'این همان حاصل‌ضرب (کار کل) است؛ باید آن را بر تعداد جدید تقسیم کنی.'], [y1 * x2, 'در تناسب وارون باید حاصل‌ضرب ثابت بماند و بر تعداد جدید تقسیم شود.']];
        return { ask: INVERSE[iq.ti](x1, y1, x2), expl: function () { return '<p>' + '$' + (x1 + tm + y1 + '=' + T0) + '$' + '، پس ' + '$' + (T0 + dv + x2 + '=' + correct) + '$' + '.</p>'; }, opts: numOpts(correct, cands) };
      }
      function qClass() {
        var g = genTable();
        return { ask: 'جدول زیر چه رابطه‌ای بین x و y دارد؟', fig: tableHtml(g, false, false), expl: function () { return tableExplain(g); }, opts: [{ h: 'تناسب مستقیم', ok: g.kind === 'd', m: 'در تناسب مستقیم ' + '$' + (T`\frac{y}{x}`) + '$' + ' ثابت است؛ این‌جا ثابت نیست.' }, { h: 'تناسب وارون', ok: g.kind === 'i', m: 'در تناسب وارون ' + '$' + (T`x\times y`) + '$' + ' ثابت است؛ این‌جا ثابت نیست.' }, { h: 'هیچ‌کدام', ok: g.kind === 'n', m: 'یکی از این دو مقدار ثابت است؛ آن را پیدا کن.' }, { h: 'هم مستقیم، هم وارون', m: 'در یک جدول، نسبت و حاصل‌ضرب با هم ثابت نمی‌مانند؛ فقط یکی از آن‌ها می‌تواند ثابت باشد.' }] };
      }
      H.final(host, [qSimp, qProp, qDirect, qInverse, qClass].map(function (f) { return function () { var q = f(); if (q.opts.length > 3 || q.opts[0].h.indexOf('$') === 0) { q.opts = shuffle(q.opts); } return (q); }; }));
    };

    /* ---------- محتوای دیالوگ‌های i ---------- */
    var RATIO_TIP = '<p>نسبتِ $a$ به $b$ را «$a$ به $b$» می‌خوانیم و به‌صورت $a:b$ یا $\\frac{a}{b}$ می‌نویسیم. نسبت در واقع همان تقسیمِ $a$ بر $b$ است.</p><p>مثال: نسبتِ 2 به 3 را $2:3$ می‌نویسیم و برابر با کسر $\\frac{2}{3}$ است.</p>';
    var TERMS_TIP = '<p>در تناسبِ $a:b=c:d$ دو جملهٔ <b style="color:blue">بیرونی</b> را «طرفین» و دو جملهٔ <b style="color:green">درونی</b> را «وسطین» می‌نامیم:</p>' +
      '<div class="dm">$' + T`{\color{blue}a}:{\color{green}b}={\color{green}c}:{\color{blue}d}` + '$</div><p>حاصل‌ضربِ طرفین برابر حاصل‌ضربِ وسطین است:</p><div class="dm">$' + T`{\color{blue}a}\times{\color{blue}d}={\color{green}b}\times{\color{green}c}` + '$</div>';

    return {
      html: function () {
        tipBtn('n9-ratio', 'نسبت را چطور بخوانیم و بنویسیم؟', RATIO_TIP); tipBtn('n9-terms', 'طرفین و وسطین', TERMS_TIP);
        var host = function (id) { return '<div class="cover cover-compact n9-w" id="' + id + '" style="animation:none"></div>'; };
        return ([
          '<div class="lesson-bridge"><span class="lesson-bridge-title">از کسر تا نسبت؛ از نسبت تا تناسب</span><p>در درس کسرها با تقسیم و کسرهای معادل کار کردی. این بار همان ابزارها را برای مقایسهٔ <b>دو مقدار</b> به کار می‌بریم. نسبت ممکن است به شکل کسر نوشته شود، اما باید روشن باشد چه چیزی را با چه چیزی مقایسه می‌کنیم؛ سپس می‌فهمیم چه زمانی دو نسبت با هم تناسب دارند.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>مقایسهٔ دو مقدار</span><i aria-hidden="true">←</i><span>نسبت‌های هم‌ارز</span><i aria-hidden="true">←</i><span>تناسب</span><i aria-hidden="true">←</i><span>کاربردها</span></div></div>',
          /* ───────── ۱ ───────── */
          K.sn('1', 'نسبت: مقایسه با تقسیم'),
          '<p>در یک غرفهٔ لیموناد، دستور تهیه این است: 2 لیوان آب‌لیمو و 3 لیوان آب. برای مقایسهٔ این دو مقدار، یکی را بر دیگری تقسیم می‌کنیم و نتیجه را «نسبت» می‌نامیم.</p>',
          T`<p>نسبتِ آب‌لیمو به آب را «2 به 3» می‌خوانیم و به‌صورت $2:3$ یا $\frac{2}{3}$ می‌نویسیم ${tipBtn('n9-ratio', 'نسبت را چطور بخوانیم و بنویسیم؟', RATIO_TIP)}.</p>`,
          K.box('note', 'سه نکتهٔ مهم', T`<ul><li><b>ترتیب مهم است:</b> $2:3$ و $3:2$ یکی نیستند.</li><li><b>واحدها یکی باشند:</b> هر دو مقدار «لیوان» یا هر دو «لیتر».</li><li><b>نسبت واحد ندارد:</b> یک عدد خالص است.</li></ul>`),
          '<h4>نسبتِ جزء به کل</h4><p>کلِ مخلوط ' + '$' + (T`2+3=5`) + '$' + ' لیوان است. پس نسبتِ آب‌لیمو به <em>کل مخلوط</em> برابر 2 به 5 است:</p>', K.dm(T`2:(2+3)\ \ =\ \ 2:5`),
          K.box('err', '⚠ اشتباه رایج', T`<p>اگر بپرسند «نسبتِ آب به آب‌لیمو» چقدر است، جواب $3:2$ است، نه $2:3$. هم ترتیبِ کلمه‌ها در سؤال مهم است و هم اینکه «جزء به جزء» می‌پرسند یا «جزء به کل».</p>`),

          /* ───────── ۲ ───────── */
          K.sn('2', 'نسبت‌های هم‌ارز'),
          '<p>برای دو نفر باید دستور را دو برابر کنی: 4 لیوان آب‌لیمو و 6 لیوان آب. مزهٔ لیموناد عوض نمی‌شود؛ چون هر دو مقدار را در یک عدد ضرب کرده‌ایم (عدد ضرب‌شده قرمز است):</p>',
          AL([T`${RC(2, 3, tm, 2)}&=4${CL}6`, T`${RC(2, 3, tm, 3)}&=6${CL}9`]),
          '<p>نسبت‌هایی که با ضربِ هر دو جمله در یک عدد از هم به دست می‌آیند «هم‌ارز»اند و مقدارِ یکسانی دارند:</p>', K.dm(T`2:3\ \ =\ \ 4:6\ \ =\ \ 6:9\ \ =\ \ 8:12`),
          '<h4>ساده‌کردن نسبت</h4><p>برعکسش هم درست است: هر دو جمله را بر یک عدد تقسیم کنیم. وقتی دو جمله عاملِ مشترکی نداشته باشند، نسبت به ساده‌ترین شکل رسیده است (درست مثل ساده‌کردن کسر در درس کسرها):</p>',
          AL([T`12${CL}18&=${RC(12, 18, dv, 6)}=2${CL}3`, T`15${CL}25&=${RC(15, 25, dv, 5)}=3${CL}5`]),
          '<h4>رنگ‌ساز</h4><p>دو رنگِ آبی و زرد را مثل لیموناد با یک نسبتِ معین مخلوط می‌کنیم. قانون ساده است: نسبت‌های هم‌ارز، رنگِ یکسان می‌دهند. تو هم ثابتش کن:</p>', host('n9a'),

          /* ───────── ۳ ───────── */
          K.sn('3', 'تناسب: وقتی دو نسبت برابرند'),
          '<p>اگر دو نسبت برابر باشند، برابریِ آن‌ها را «تناسب» می‌نامیم:</p>', K.dm(T`2${CL}3\ \ =\ \ 8${CL}12\qquad\left(\frac{2}{3}\ \ =\ \ \frac{8}{12}\right)`),
          T`<p>در تناسبِ $a:b=c:d$ دو جملهٔ بیرونی «طرفین» و دو جملهٔ درونی «وسطین» نام دارند ${tipBtn('n9-terms', 'طرفین و وسطین', TERMS_TIP)}. قانونِ مهمِ تناسب:</p>`,
          K.dm(T`${BL('a')}\times${BL('d')}=${GR('b')}\times${GR('c')}`),
          T`<p class="n9-proof-intro">یعنی <b>حاصل‌ضرب طرفین برابر حاصل‌ضرب وسطین</b> است. دلیلش ساده است: دو طرفِ $\frac{a}{b}=\frac{c}{d}$ را در $b\times d$ ضرب کن:</p>`,
          '<div class="n9-responsive-proof"><div class="n9-proof-desktop">' + K.dm(T`\dfrac{a}{b}=\dfrac{c}{d}\;\Rightarrow\;\dfrac{a\times b\times d}{b}=\dfrac{c\times b\times d}{d}\;\Rightarrow\;ad=bc`) + '</div><div class="n9-proof-mobile">' + K.dm(T`\dfrac{a}{b}=\dfrac{c}{d}`) + K.dm(T`\Rightarrow\;\dfrac{a\times b\times d}{b}=\dfrac{c\times b\times d}{d}`) + K.dm(T`\Rightarrow\;ad=bc`) + '</div></div>',
          '<h4>بررسی تناسب و پیدا کردن مجهول</h4><p>با همین قانون دو کار انجام می‌دهیم: می‌فهمیم دو نسبت برابرند یا نه، و جملهٔ مجهولِ یک تناسب را پیدا می‌کنیم. برای مجهول، دو روش می‌بینی.</p>',
          K.exampleSteps.html('n9-ex', EXP, 'حل هر سه مثال', 'سه مثال از تناسب'),
          '<p>مجهول می‌تواند هر جای تناسب باشد؛ روشِ کار همان است.</p>',
          '<h4>ترازوی تناسب</h4><p>ترازو، حاصل‌ضرب‌های ضربدری را مقایسه می‌کند. مجهول را طوری تنظیم کن که تعادل برقرار شود:</p>', host('n9b'),

          /* ───────── ۴ ───────── */
          K.sn('4', 'تناسب مستقیم'),
          '<p>دفتر می‌خریم و هر دفتر 5 هزار تومان است. ببین وقتی تعداد دفتر چند برابر می‌شود، قیمت چه می‌شود:</p>',
          K.tbl(['تعداد دفتر', 'قیمت (هزار تومان)'], [['1', '5'], ['2', '10'], ['3', '15'], ['4', '20']]),
          '<p>تعداد دو برابر شد، قیمت هم دو برابر شد؛ تعداد سه برابر شد، قیمت هم سه برابر. دو کمیتی که این‌طور با هم تغییر می‌کنند «متناسب مستقیم»‌اند. در این حالت <b>خارج‌قسمت</b> قیمت بر تعداد همیشه ثابت است:</p>',
          '<div class="n9-price-eq" dir="ltr"><span class="n9-fa-frac" dir="rtl"><span>قیمت</span><span>تعداد</span></span><span class="n9-price-colon">:</span>' + '$' + (T`\frac{5}{1}=\frac{10}{2}=\frac{15}{3}=5`) + '$' + '</div>',
          '<h4>مسئله</h4><p>اگر 3 دفتر 12 هزار تومان باشد، 7 دفتر چند هزار تومان است؟ تعداد را در بالا و قیمت را در پایین می‌نویسیم:</p>',
          K.dm(T`\frac{3}{12}=\frac{7}{x}`), AL([T`3\times x&=12\times7`, T`3x&=84`, T`x&=\frac{84{\color{crimson}\scriptsize\div3}}{3{\color{crimson}\scriptsize\div3}}=28`]),
          '<p>روش دیگر، پیدا کردن قیمتِ یک دفتر است:</p>', AL([T`12\div3&=4`, T`4\times7&=28`]),
          K.box('err', '⚠ اشتباه رایج', '<p>اگر 3 دفتر 12 هزار تومان است، 6 دفتر ' + '$' + (T`12+3=15`) + '$' + ' هزار تومان نیست! وقتی تعداد دو برابر می‌شود، قیمت هم باید دو برابر شود: 24 هزار تومان. تناسب را با <b>ضرب</b> حفظ می‌کنیم، نه با جمع.</p>'),

          /* ───────── ۵ ───────── */
          K.sn('5', 'تناسب وارون'),
          '<p>حالا ماجرا برعکس است. 6 کارگر یک دیوار را در 10 روز می‌سازند. کارگرها که بیشتر شوند، دیوار زودتر تمام می‌شود:</p>',
          K.tbl(['تعداد کارگر', 'تعداد روز', 'تعداد کارگر × تعداد روز'], [['3', '20', '$' + (T`3\times20=60`) + '$'], ['6', '10', '$' + (T`6\times10=60`) + '$'], ['12', '5', '$' + (T`12\times5=60`) + '$']]),
          '<p>کارگرها دو برابر شدند، روزها نصف شد. دو کمیتی که این‌طور تغییر می‌کنند «متناسب وارون»اند. این‌جا <b>حاصل‌ضرب</b> همیشه ثابت است؛ همان کار کلِ دیوار:</p>', K.dm(T`3\times20=6\times10=12\times5=60`),
          K.dm(T`x_{1}\times y_{1}=x_{2}\times y_{2}`),
          '<h4>مسئله</h4><p>اگر 6 کارگر دیواری را در 10 روز بسازند، 15 کارگر همان دیوار را در چند روز می‌سازند؟</p>',
          AL([T`6\times10&=15\times x`, T`60&=15x`, T`x&=\frac{60{\color{crimson}\scriptsize\div15}}{15{\color{crimson}\scriptsize\div15}}=4`]),
          K.box('err', '⚠ اشتباه رایج', T`<p>اگر این مسئله را مثل تناسب مستقیم حل کنی، به 25 روز می‌رسی؛ یعنی «کارگر بیشتر، زمانِ بیشتر»: </p>` + K.dm(T`\frac{6}{10}=\frac{15}{x}\;\Rightarrow\;6x=150\;\Rightarrow\;x=25`) + T`<p>قبل از حل بپرس: وقتی یکی زیاد می‌شود، دیگری هم زیاد می‌شود یا کم؟</p>`),
          '<h4>تقویم کار</h4><p>هر ردیف یک کارگر و هر ستون یک روز است. شکلِ تقویم را عوض کن و ببین تعداد خانه‌ها (کار کل) ثابت می‌ماند:</p>', host('n9c'),

          /* ───────── ۶ ───────── */
          K.sn('6', 'مستقیم، وارون یا هیچ‌کدام؟'),
          '<p>برای تشخیص نوع رابطه از روی یک جدول، دو آزمون داریم:</p>',
          K.tbl(['', 'تناسب مستقیم', 'تناسب وارون'], [['چه چیزی ثابت است؟', '$' + (T`\frac{y}{x}`) + '$', '$' + (T`x\times y`) + '$'], ['x دو برابر شود', 'y هم دو برابر می‌شود', 'y نصف می‌شود'], ['مثال', 'تعداد دفتر و قیمت', 'تعداد کارگر و روز']]),
          T`<p>اگر هیچ‌کدام ثابت نبود، رابطه نه مستقیم است و نه وارون. مثلاً در $y=x+3$ هر دو کمیت با هم بزرگ می‌شوند، اما $y\div x$ ثابت نیست. «با هم زیاد شدن» برای تناسب مستقیم کافی نیست.</p>`,
          '<h4>آزمایشگاه ثابت‌ها</h4><p>ابزارها را بزن، ثابت را پیدا کن و نوع رابطه را تعیین کن:</p>', host('n9d'),

          /* ───────── ۷ ───────── */
          K.sn('7', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که از اول شروع کنی، سؤال‌ها عوض می‌شوند.</p>', host('n9e'),
          K.box('sum', 'جمع‌بندی', T`<ul><li>نسبتِ $a$ به $b$ همان $\frac{a}{b}$ است؛ ترتیب و واحدها مهم‌اند.</li><li>نسبت‌های هم‌ارز با ضرب یا تقسیمِ هر دو جمله در یک عدد ساخته می‌شوند.</li><li>تناسب: از $a:b=c:d$ نتیجه می‌شود $a\times d=b\times c$.</li><li>تناسب مستقیم: $y\div x$ ثابت است. تناسب وارون: $x\times y$ ثابت است.</li></ul><p>در درس تشابه مثلث‌ها (فصل هندسه) هم از تناسب استفاده می‌کنیم.</p>`)
        ].join(''));
      },
      init: function (panel) {
        panel.classList.add('standard-n6-10');
        K.exampleSteps.bind('n9-ex', EXP);
        K.mixer(panel.querySelector('#n9a')); K.balance(panel.querySelector('#n9b')); K.crew(panel.querySelector('#n9c'));
        K.constLab(panel.querySelector('#n9d')); K.finalN09(panel.querySelector('#n9e'));
      }
    };
  }
};
