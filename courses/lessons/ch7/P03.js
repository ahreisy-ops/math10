/* درس مهارت P03 — شناخت، سازمان‌دهی و نمایش داده‌ها (فصل ۷) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.P03 = { css: true, calc: true,   /* منطق محاسبه در P03.calc.js (window.CALC.P03) */
  needs: ['utils', 'kit', 'binsort'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0);   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس
    var H = K0.lk(K);
    var refs = H.refs, uniqBy = H.uniqBy, pick = H.pick, fig1 = H.fig1;  /* ابزارهای مشترک: lessonkit.js */
    var T = String.raw;
    var tg = function (label, inner) { return '<div class="nleq vd"><span class="tg">' + label + '</span>' + inner + '</div>'; };
    var cards2 = H.cards2;
    var cards3 = H.cards3;
    var nf = H.numFmt(4);
    var CA = window.CALC.P03({ R: R, pick: pick, shuffle: shuffle, uniqBy: uniqBy, fa: fa, M: M });
    /* جدول فراوانی/داده جمع‌وجور؛ rows: آرایهٔ ردیف‌ها (ردیف اول سرستون) — hl: اندیس ستون برجسته */
    function ftab(rows, o) {
      o = o || {}; var h = '<div class="tw"><table class="ftt">';
      rows.forEach(function (r, i) { h += '<tr>' + r.map(function (c, j) { var th = (i === 0 && !o.noHead); return '<' + (th ? 'th' : 'td') + (o.hl !== undefined && j === o.hl && !th ? ' class="hl"' : '') + '>' + c + '</' + (th ? 'th' : 'td') + '>'; }).join('') + '</tr>'; });
      return h + '</table></div>';
    }
    /* نمودار ستونی SVG: o={labels,vals,max,step,w,h,hi(اندیس برجسته),showVals,ylab,title,interactive} */
    function barSVG(o) {
      var W = o.w || 340, H = o.h || 230, L = 44, Rr = 12, Tp = o.title ? 34 : 16, B = 40, pw = W - L - Rr, ph = H - Tp - B, n = o.labels.length, slot = pw / n, bw = Math.min(46, slot * 0.56), s, v, i, py = function (x) { return Tp + ph - x / o.max * ph; };
      s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:100%;height:auto;display:block;margin:6px auto;direction:ltr" role="img">';
      if (o.title) { s += '<text x="' + W / 2 + '" y="18" text-anchor="middle" font-size="13.5" font-weight="bold" fill="#14213d" font-family="Tahoma,sans-serif">' + o.title + '</text>'; }
      if (o.ylab) { s += '<text x="' + (L + 4) + '" y="' + (Tp - 5) + '" text-anchor="start" font-size="12" fill="#5a6a85" font-family="Tahoma,sans-serif">' + o.ylab + '</text>'; }
      for (v = 0; v <= o.max + 1e-9; v += o.step) { s += '<line x1="' + L + '" y1="' + py(v) + '" x2="' + (W - Rr) + '" y2="' + py(v) + '" stroke="' + (v === 0 ? '#14213d' : '#d5dde8') + '" stroke-width="' + (v === 0 ? 2.2 : 1) + '"/>' + (Math.round(v / o.step) % (o.labEvery || 1) === 0 ? '<text x="' + (L - 6) + '" y="' + (py(v) + 4) + '" text-anchor="end" font-size="12" fill="#14213d" font-family="Tahoma,sans-serif">' + fa(nf(v)) + '</text>' : ''); }
      s += '<line x1="' + L + '" y1="' + Tp + '" x2="' + L + '" y2="' + py(0) + '" stroke="#14213d" stroke-width="2.2"/>';
      for (i = 0; i < n; i++) {
        var x = L + i * slot + (slot - bw) / 2, hh = o.vals[i] / o.max * ph, hi = o.hi !== undefined && (o.hi === i || (o.hi.indexOf && o.hi.indexOf(i) > -1));
        s += '<rect class="bar" data-i="' + i + '" x="' + x + '" y="' + (Tp + ph - hh) + '" width="' + bw + '" height="' + hh + '" rx="3" fill="' + (hi ? '#ffc233' : (o.colors ? o.colors[i % o.colors.length] : '#0e8f7e')) + '" stroke="#14213d" stroke-width="1.8" style="' + (o.interactive ? 'cursor:pointer' : '') + '"/>';
        s += '<text x="' + (x + bw / 2) + '" y="' + (py(0) + 16) + '" text-anchor="middle" font-size="12.5" fill="#14213d" font-family="Tahoma,sans-serif">' + o.labels[i] + '</text>';
        if (o.guide === i) { s += '<line x1="' + L + '" y1="' + py(o.vals[i]) + '" x2="' + x + '" y2="' + py(o.vals[i]) + '" stroke="#d6457a" stroke-width="2" stroke-dasharray="5 4"/>'; }
        if (o.showVals || (o.showAt === i)) { s += '<text x="' + (x + bw / 2) + '" y="' + (Tp + ph - hh - 5) + '" text-anchor="middle" font-size="12" font-weight="bold" fill="#14213d" font-family="Tahoma,sans-serif">' + fa(nf(o.vals[i])) + '</text>'; }
      }
      return s + '</svg>';
    }

    /* ---- شکل‌های نمودار ---- */
    function pieSVG(vals, labs, cols, sz) {
      var tot = vals.reduce(function (a, b) { return a + b; }, 0), a0 = -Math.PI / 2, s = '<svg viewBox="0 0 220 220" style="max-width:' + (sz || 220) + 'px;display:block;margin:6px auto" aria-hidden="true">';
      vals.forEach(function (v, k) { var a1 = a0 + v / tot * 2 * Math.PI, x0 = 110 + 96 * Math.cos(a0), y0 = 110 + 96 * Math.sin(a0), x1 = 110 + 96 * Math.cos(a1), y1 = 110 + 96 * Math.sin(a1), big = (a1 - a0) > Math.PI ? 1 : 0, am = (a0 + a1) / 2; s += '<path d="M110 110 L' + x0 + ' ' + y0 + ' A96 96 0 ' + big + ' 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[k % cols.length] + '" stroke="#14213d" stroke-width="2.5" stroke-linejoin="round"/>' + (labs ? '<text x="' + (110 + 60 * Math.cos(am)) + '" y="' + (110 + 60 * Math.sin(am) + 4) + '" text-anchor="middle" font-size="12" font-weight="bold" font-family="Tahoma" fill="#14213d">' + labs[k] + '</text>' : ''); a0 = a1; });
      return s + '</svg>';
    }
    function lineSVG(labels, vals, o) {
      o = o || {}; var W = 340, H = 200, L = 40, Rr = 14, Tp = 18, B = 36, max = o.max, step = o.step, n = labels.length, x = function (i) { return L + (i + 0.5) / n * (W - L - Rr); }, y = function (v) { return Tp + (1 - v / max) * (H - Tp - B); }, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:100%;display:block;margin:6px auto;direction:ltr" aria-hidden="true">', v, i, pts = [];
      for (v = 0; v <= max + 1e-9; v += step) { s += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - Rr) + '" y2="' + y(v) + '" stroke="' + (v === 0 ? '#14213d' : '#d5dde8') + '" stroke-width="' + (v === 0 ? 2.2 : 1) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" font-family="Tahoma" fill="#14213d">' + fa(v) + '</text>'; }
      s += '<line x1="' + L + '" y1="' + Tp + '" x2="' + L + '" y2="' + y(0) + '" stroke="#14213d" stroke-width="2.2"/>';
      vals.forEach(function (q, k) { pts.push(x(k) + ',' + y(q)); });
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#d6457a" stroke-width="3" stroke-linejoin="round"/>';
      vals.forEach(function (q, k) { s += '<circle cx="' + x(k) + '" cy="' + y(q) + '" r="4.5" fill="#ffc233" stroke="#14213d" stroke-width="2"/><text x="' + x(k) + '" y="' + (y(0) + 16) + '" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#14213d">' + labels[k] + '</text>'; });
      return s + '</svg>';
    }
    var tallyHTML = function (n) { var h = '', g = Math.floor(n / 5), r = n % 5, i; for (i = 0; i < g; i++) { h += '<span class="g5">||||</span>'; } return '<span class="tally">' + h + new Array(r + 1).join('|') + '</span>'; };
    var COLS5 = ['#7fd0c3', '#f2a6c0', '#9fb0ff', '#ffd27a', '#bfe8e0'];

    /* ---- دسته‌بند داده‌ها ---- */
    K.dataSort = function (host) {
      K.binSort(host, {
        ask: 'کارت را بکش و در سبدِ درستش رها کن؛ یا آن را انتخاب کن و روی سبد بزن:', again: 'دست جدید',
        bins: [{ id: 'n', t: 'عددی', s: 'جمع و میانگینش معنی دارد' }, { id: 'c', t: 'دسته‌ای', s: 'نام یا برچسب' }],
        items: function () { return CA.dtItems(); },
        wrong: function (it) { return 'این‌جا نیست. ' + it.w; },
        tail: '<p class="legend">قاعدهٔ ساده: بپرس «جمع‌کردن یا میانگین‌گرفتنِ این داده معنی دارد؟» اگر بله، عددی؛ اگر نه، دسته‌ای.</p>'
      });
    };

    /* ---- شمردن و ساختن جدول فراوانی ---- */
    K.tallyLab = function (host) {
      var CATS = ['فوتبال', 'والیبال', 'شنا', 'پینگ‌پنگ'], raw, i, cnt, msg, flash;
      function nw() { raw = CA.tallyRaw().map(function (c) { return CATS[c]; }); i = 0; cnt = [0, 0, 0, 0]; msg = ''; flash = -1; }
      function paint() {
        var done = i >= raw.length, h = '<p class="ask">ورزش مورد علاقهٔ ' + fa(raw.length) + ' دانش‌آموز پرسیده شده. داده‌ها را یکی‌یکی بشمار: روی ردیفِ درستِ جدول بزن.</p><div class="rawrow">' + raw.map(function (r, k) { return '<span class="dpill' + (k === i ? ' cur' : k < i ? ' dn' : '') + '">' + r + '</span>'; }).join('') + '</div>';
        h += '<div class="tw"><table class="ftt"><tr><th>ورزش</th><th>شمارش</th><th>فراوانی</th></tr>' + CATS.map(function (c, k) { return '<tr class="' + (done ? '' : 'pickr') + (flash === k ? ' flash' : '') + '" data-c="' + k + '"><td>' + c + '</td><td class="tt">' + tallyHTML(cnt[k]) + '</td><td>' + fa(cnt[k]) + '</td></tr>'; }).join('') + '<tr class="tot"><td colspan="2">جمع</td><td>' + fa(cnt.reduce(function (a, b) { return a + b; })) + '</td></tr></table></div>';
        if (!done) { h += '<p class="legend" style="font-size:.92rem;color:var(--ink)">' + (msg || 'داده‌ای که زرد شده «' + raw[i] + '» است.') + '</p>'; }
        else { h += '<div class="fb ok"><b>تمام شد!</b> جمع فراوانی‌ها ' + fa(raw.length) + ' شد؛ برابر با تعداد همهٔ داده‌ها. (اگر برابر نبود یعنی جایی غلط شمرده‌ای.)</div>' + barSVG({ labels: CATS, vals: cnt, max: Math.max(4, Math.ceil(Math.max.apply(null, cnt) / 2) * 2), step: 2, title: 'ورزش مورد علاقه', ylab: 'تعداد', showVals: true, colors: ['#0e8f7e', '#d6457a', '#4c5fd5', '#e08a00'] }) + '<p class="legend">از روی جدول، یک نمودار ساختیم؛ این شکل «نمودار ستونی» نام دارد. در بخش بعد با آن و دو نمودار دیگر آشنا می‌شویم.</p><div class="opts ops-row"><button type="button" class="btn primary" data-nw="1" data-scroll>داده‌های دیگر</button></div>'; }
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var tr = e.target.closest('tr.pickr'), b = e.target.closest('button'), k;
        if (tr && i < raw.length) { k = +tr.dataset.c; if (CATS[k] === raw[i]) { cnt[k]++; i++; msg = ''; flash = k; } else { msg = 'این داده «' + raw[i] + '» است، نه «' + CATS[k] + '». ردیف دیگری را امتحان کن.'; flash = -1; } paint(); }
        else if (b && b.dataset.nw) { nw(); paint(); }
      }); nw(); paint();
    };

    /* ---- کدام نمودار؟ ---- */
    K.chartPick = function (host) {
      K.binSort(host, {
        ask: 'کارت را بکش و در سبدِ نمودارِ مناسبش رها کن؛ یا آن را انتخاب کن و روی سبد بزن:', again: 'دست جدید',
        bins: [{ id: '0', t: 'ستونی', s: 'مقایسهٔ چند دسته' }, { id: '1', t: 'دایره‌ای', s: 'سهم هر بخش از کل' }, { id: '2', t: 'خطی', s: 'تغییر در طول زمان' }],
        items: function () { return CA.scItems(); },
        wrong: function (it) { return 'این‌جا نیست. ' + it.w; }
      });
    };

    /* ================= تولید سؤال ================= */
    /* گزینه‌های محاسبه‌شده ({t: TeX} یا {x: متن}) ← گزینه‌های نمایشی */
    function showOpts(a) { return a.map(function (o) { var z = { h: o.x !== undefined ? o.x : M(o.t), ok: o.ok, m: o.m }; return z; }); }
    function genD1() {
      var q = CA.qD1();
      return { ask: 'داده‌ای مثل «' + q.t + '» از چه نوعی است؟', fig: '', cq: '', cls: 'm2', opts: showOpts(q.opts), expl: function () { return '<p>' + q.w + '</p>'; } };
    }
    function genD2() {
      var d = CA.qD2(), cats = d.cats, raw = d.raw, cnt = d.cnt, n = d.n, t = d.t, ti = d.ti, mxi = d.mxi;
      var ask = t === 0 ? 'در دادهٔ زیر، فراوانی «' + cats[ti] + '» چند است؟' : 'در دادهٔ زیر، کدام مقدار بیشترین فراوانی را دارد؟';
      var fig = '<div class="rawrow">' + raw.map(function (r) { return '<span class="dpill">' + r + '</span>'; }).join('') + '</div>';
      return { ask: ask, fig: fig, cq: '', cls: 'm2', opts: showOpts(d.opts), expl: function () { return ftab([['مقدار'].concat(cats), ['فراوانی'].concat(cnt.map(fa))], { hl: t === 0 ? ti + 1 : mxi + 1 }) + '<p>جمع فراوانی‌ها ' + fa(n) + ' است، برابر تعداد کلِ داده‌ها.</p>'; } };
    }
    function genD3() {
      var q = CA.qD3();
      return { ask: 'برای نمایش «' + q.t + '» کدام نمودار مناسب‌تر است؟', fig: '', cq: '', cls: 'm1', opts: showOpts(q.opts), expl: function () { return '<p>' + q.w + '</p>'; } };
    }
    var TFP = [
      { h: 'شمارهٔ دانش‌آموزی داده‌ای عددی است، چون با رقم نوشته می‌شود.', ok: 0, e: '<p>شماره فقط برچسب است و میانگین‌گرفتن از آن معنی ندارد؛ پس داده‌ای دسته‌ای است.</p>' },
      { h: 'در جدول فراوانی، جمع فراوانی‌ها برابر تعداد کلِ داده‌هاست.', ok: 1, e: '<p>هر داده دقیقاً یک‌بار شمرده می‌شود.</p>' },
      { h: 'برای نشان‌دادن تغییر دمای یک شهر در طول هفته، نمودار خطی مناسب است.', ok: 1, e: '<p>نمودار خطی تغییر در زمان را خوب نشان می‌دهد.</p>' },
      { h: 'نمودار دایره‌ای برای مقایسهٔ تغییر وزن یک نوزاد در ماه‌های مختلف مناسب است.', ok: 0, e: '<p>نمودار دایره‌ای «سهم از کل» را نشان می‌دهد، نه تغییر در زمان.</p>' },
      { h: 'رنگ چشم، داده‌ای دسته‌ای است.', ok: 1, e: '<p>رنگ را نمی‌شود جمع زد یا میانگین گرفت.</p>' },
      { h: 'در نمودار ستونی، ستون‌ها باید عرض برابر داشته باشند و محور عمودی از صفر شروع شود.', ok: 1, e: '<p>عرض نابرابر یا شروعِ محور از عددی غیر از صفر، مقایسه را گمراه‌کننده می‌کند.</p>' },
      { h: 'اگر در ' + fa(20) + ' داده، جمع فراوانی‌ها ' + fa(19) + ' شد، جدول درست است.', ok: 0, e: '<p>جمع باید ' + fa(20) + ' شود؛ یعنی یک داده جا افتاده است.</p>' },
      { h: 'تعداد خواهر و برادرهای دانش‌آموزان داده‌ای عددی است.', ok: 1, e: '<p>شمارش است و میانگین‌اش معنی دارد.</p>' },
      { h: 'نمودار ستونی برای مقایسهٔ چند دستهٔ جدا (مثل چهار مدرسه) مناسب است.', ok: 1, e: '<p>ارتفاع ستون‌ها مقایسه را آسان می‌کند.</p>' },
      { h: 'علامت شمارش «||||» با خط مورب، نمایندهٔ ' + fa(5) + ' داده است.', ok: 1, e: '<p>چهار خط و یک خط مورب: پنج‌تایی.</p>' }
    ];
    return {
      html: function () {
        var names = ['فوتبال', 'والیبال', 'شنا', 'پینگ‌پنگ'], vals = [8, 5, 4, 3];
        return [
          '<div class="lesson-bridge"><span class="lesson-bridge-title">از پیش‌بینی تا داده</span><p>تا اینجا شانس رخ‌دادن را پیش‌بینی می‌کردی. حالا سراغ کاری می‌رویم که بعد از رخ‌دادن انجام می‌دهیم: اطلاعات را جمع کنیم، مرتب کنیم و نشان بدهیم. حتی نتیجهٔ ' + M('100') + ' بار پرتاب سکه هم یک مجموعه «داده» است که می‌شود شمرد و در جدول نوشت.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>نوع داده</span><i aria-hidden="true">←</i><span>جدول فراوانی</span><i aria-hidden="true">←</i><span>انتخاب نمودار</span><i aria-hidden="true">←</i><span>ساختن نمودار</span></div></div>',
          K.sn('۱', 'داده‌ها چه جور چیزی‌اند؟'),
          '<p>به هر اطلاعاتی که جمع می‌کنیم (قد، رنگ، نمره، ...) «داده» می‌گوییم. داده‌ها دو دستهٔ اصلی دارند:</p>',
          cards2([{ c: 'p', t: 'عددی', r: 'اندازه یا شمارش است و جمع و میانگینش معنی دارد.', e: '152,\\ 160,\\ 171' }, { c: 'n', t: 'دسته‌ای', r: 'نام یا برچسب است و جمع و میانگینش معنی ندارد.' }]),
          K.box('note', 'یک آزمون ساده', '<p>از خودت بپرس: «جمع یا میانگینِ این داده معنی دارد؟» اگر بله، عددی؛ اگر نه، دسته‌ای. به همین دلیل «شمارهٔ دانش‌آموزی» با اینکه عدد است، داده‌ای دسته‌ای است.</p>'),
          '<p>خودت امتحان کن. هر داده را در دستهٔ درستش بگذار:</p><div class="cover p7-act" id="ds" style="animation:none"></div>',

          K.sn('۲', 'شمردن و جدول فراوانی'),
          '<p>وقتی داده‌ها زیاد باشند، نمی‌شود فقط با نگاه‌کردن به آن‌ها فهمید هر مقدار چند بار آمده است. هر مقدار را یک‌بار می‌شماریم و نتیجه را در «جدول فراوانی» می‌نویسیم. <b>فراوانی</b> یعنی چند بار آمدنِ یک مقدار. برای شمردن بدون اشتباه، علامت شمارش می‌گذاریم: چهار خط و یک خط مورب، یعنی ' + fa(5) + ' تا.</p>',
          '<p>خودت جدول را بساز. هر داده را در ردیف درستش بشمار:</p><div class="cover p7-act" id="tl" style="animation:none"></div>',
          K.box('note', 'وارسی جمع', '<p>جمع فراوانی‌ها باید برابر تعداد کلِ داده‌ها باشد. اگر نشد، یا داده‌ای جا افتاده یا دوبار شمرده شده.</p>'),

          K.sn('۳', 'کدام نمودار؟'),
          '<p>همهٔ نمودارها یکی نیستند. انتخابِ نمودار به نوعِ پیامی بستگی دارد که می‌خواهیم برسانیم:</p>',
          cards3([{ c: 'p', h: 'ستونی', t: 'مقایسهٔ چند دسته' }, { c: 'n', h: 'دایره‌ای', t: 'سهمِ هر بخش از کل' }, { c: 'r3', h: 'خطی', t: 'تغییر در گذر زمان' }]),
          '<div class="figs"><figure>' + barSVG({ labels: names, vals: vals, max: 10, step: 2, w: 300, h: 190, colors: ['#0e8f7e', '#d6457a', '#4c5fd5', '#e08a00'] }) + '<figcaption>ستونی: ورزش‌های دانش‌آموزان</figcaption></figure><figure>' + pieSVG(vals, vals.map(fa), COLS5) + '<figcaption>دایره‌ای: سهم هر ورزش از کل</figcaption></figure></div>',
          fig1(lineSVG(['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'], [12, 14, 13, 17, 19, 18, 21], { max: 24, step: 6 }), 'خطی: تغییر دمای یک شهر در هفت روز'),
          '<p>برای انتخاب، به داده نگاه کن و از خودت بپرس:</p><ul><li><b>«چند دستهٔ جدا داریم و می‌خواهیم اندازه‌شان را کنار هم ببینیم؟»</b> ← ستونی؛ هر دسته یک ستون دارد و ستونِ بلندتر یعنی بیشتر.</li><li><b>«یک کل داریم و می‌خواهیم ببینیم هر تکه چقدرش را برداشته؟»</b> ← دایره‌ای؛ مثل برش‌های یک پیتزا.</li><li><b>«یک مقدار روزبه‌روز عوض می‌شود؟»</b> ← خطی؛ نقطه‌ها به ترتیبِ زمان به هم وصل می‌شوند.</li></ul>',
          '<div class="cover p7-act" id="cp" style="animation:none"></div>',

          K.sn('۴', 'ساختن یک نمودار ستونی درست'),
          '<p>برای اینکه نمودار ستونی خوانا و درست باشد، این پنج چیز را رعایت کن:</p>',
          refs([{ c: 'r1', t: 'عنوان', r: 'نمودار دربارهٔ چیست؟', e: '\\text{?}' }, { c: 'r2', t: 'برچسب محورها', r: 'محور افقی و عمودی چه چیزی را نشان می‌دهند؟', e: 'x,\\ y' }, { c: 'r3', t: 'مقیاس برابر', r: 'فاصلهٔ همهٔ خط‌های محور عمودی یکی باشد.', e: '0,\\ 2,\\ 4,\\ 6' }, { c: 'r4', t: 'شروع از صفر', r: 'محور عمودی نمودار ستونی از ۰ شروع شود.', e: '0\\to' }, { c: 'r1', t: 'ستون‌های برابر', r: 'عرض ستون‌ها و فاصله‌هایشان یکسان باشد.', e: '\\blacksquare\\ \\blacksquare\\ \\blacksquare' }]),
          K.box('err', '⚠ تلهٔ محور عمودی', '<p>این دو نمودار داده‌های یکسانی دارند. در نمودار سمت چپ محور از ' + fa(0) + ' شروع شده و در سمت راست از ' + fa(40) + '. نمودار راست تفاوت را خیلی بزرگ‌تر از آنچه هست نشان می‌دهد:</p><div class="figs" style="direction: ltr;"><figure>' + barSVG({ labels: ['الف', 'ب'], vals: [42, 46], max: 50, step: 10, w: 190, h: 180, showVals: true, colors: ['#0e8f7e', '#d6457a'] }) + '<figcaption>از صفر: تفاوت کم</figcaption></figure><figure>' + barSVG({ labels: ['الف', 'ب'], vals: [2, 6], max: 10, step: 2, w: 190, h: 180, showVals: false, colors: ['#0e8f7e', '#d6457a'] }).replace(/>(۰|۲|۴|۶|۸|۱۰)</g, function (m, d) { var map = { '۰': '۴۰', '۲': '۴۲', '۴': '۴۴', '۶': '۴۶', '۸': '۴۸', '۱۰': '۵۰' }; return '>' + map[d] + '<'; }) + '<figcaption>از ۴۰: تفاوت گمراه‌کننده</figcaption></figure></div>'),

          K.sn('۵', 'کارت مرجع'),
          refs([{ c: 'r1', t: 'نوع داده', r: 'جمع و میانگینش معنی دارد؟ عددی؛ وگرنه دسته‌ای.', e: '152,\\ 160' }, { c: 'r2', t: 'فراوانی', r: 'تعداد دفعاتِ یک مقدار؛ جمعشان برابر کل داده‌ها.', e: '8+5+4+3=20' }, { c: 'r3', t: 'علامت شمارش', r: 'چهار خط و یک خط مورب = ۵.', e: '5=4+1' }, { c: 'r4', t: 'ستونی', r: 'مقایسهٔ چند دسته.', e: '\\square\\ \\blacksquare\\ \\square' }, { c: 'r1', t: 'دایره‌ای', r: 'سهم از کل.', e: '\\dfrac{8}{20}' }, { c: 'r3', t: 'خطی', r: 'تغییر در زمان.', e: '\\nearrow' }]),

          K.sn('۶', 'نوع داده و جدول'),
          '<p>هر مرحله دو سؤال دارد. بعد از هر پاسخ، دلیلش را می‌بینی.</p><div class="cover p7-act" id="ss" style="animation:none"></div>',
          K.sn('۷', 'درست یا نادرست؟'),
          '<p>شش جمله را بسنج. به تله‌ها دقت کن.</p><div class="cover p7-act" id="tf" style="animation:none"></div>',
          K.sn('۸', 'تمرین پایانی'),
          '<p>پنج سؤال با داده‌های تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover p7-act" id="fn" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>داده‌های عددی و دسته‌ای را از هم تشخیص بدهی.</li><li>داده‌ها را بشماری و جدول فراوانی بسازی و جمع را وارسی کنی.</li><li>نمودار مناسب (ستونی، دایره‌ای یا خطی) را انتخاب کنی.</li><li>یک نمودار ستونی درست با عنوان، محور برچسب‌دار و مقیاس برابر بسازی.</li></ul><p>این مهارت پایهٔ خواندن جدول و نمودار آماری است.</p>`)
        ].join('');
      },
      init: function (panel) {
        K.dataSort(panel.querySelector('#ds')); K.tallyLab(panel.querySelector('#tl')); K.chartPick(panel.querySelector('#cp'));
        var GS = [genD1, genD2, genD3];
        H.stages(panel.querySelector('#ss'), {
          names: ['نوع داده', 'فراوانی', 'انتخاب نمودار'],
          make: function (si) { var q = GS[si](); return { ask: q.ask, fig: q.fig, cq: q.cq, cont: 'mc ' + (q.cls || 'm2'), opts: q.opts, expl: q.expl }; }
        });
        H.tf(panel.querySelector('#tf'), TFP);
        H.final(panel.querySelector('#fn'), [genD1, genD2, genD2, genD3, genD3]);
      }
    };

  }
};
