/* درس مهارت N10 — مضرب مشترک و مخرج مشترک کسرها (فصل ۱) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.N10 = {
  css: true,
  calc: true,   /* منطق محاسبه در N10.calc.js (window.CALC.N10) */
  needs: ['utils', 'frac', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var gcd = K0._f.gcd, lcm = K0._f.lcm, divs = K0._f.divisors;
    var K = Object.create(K0), H = K0.lk(K);   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس؛ H = ابزار مشترک (kit)
    var refs = H.refs;  /* ابزارهای مشترک: lessonkit.js */

    /* ================= ابزارهای مشترک ================= */
    var AL = H.AL;
    var CL = ['var(--accent)', 'var(--pink)', '#4c5fd5', '#e08a00', 'var(--mark)'];
    var PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
    var C = window.CALC.N10({ R: R, shuffle: shuffle, gcd: gcd, lcm: lcm, divs: divs });   /* فقط نمایش اینجا؛ محاسبه در N10.calc.js */
    var pf = C.pf;
    var pfm = function (n) { var m = {}; pf(n).forEach(function (p) { m[p] = (m[p] || 0) + 1; }); return m; };
    var fexp = function (n) { var m = pfm(n), k = Object.keys(m).map(Number).sort(function (a, b) { return a - b; }); return k.map(function (p) { return m[p] > 1 ? p + '^{' + m[p] + '}' : String(p); }).join('\\times'); };
    var fprod = function (n) { return pf(n).join('\\times'); };
    var tg = function (label, inner) { return '<div class="nleq vd"><span class="tg">' + label + '</span>' + inner + '</div>'; };
    var gv = function (a, b, g) { return tg('ب.م.م', '<i class="dpill">$(' + a + ',\\,' + b + ')$</i><i class="dpill is-mark">$=$</i><i class="dpill is-accent">$' + g + '$</i>'); };
    var lv = function (a, b, l) { return tg('ک.م.م', '<i class="dpill">$[' + a + ',\\,' + b + ']$</i><i class="dpill is-mark">$=$</i><i class="dpill is-pink">$' + l + '$</i>'); };
    var genPair = C.genPair;
    /* نوارهای مخرج مشترک */
    function bars(a, b) {
      var L = lcm(a[1], b[1]), W = 288, w = W / L, n1 = a[0] * L / a[1], n2 = b[0] * L / b[1], s = '', rows = [[a, n1, '#7fd0c3', 14], [b, n2, '#f2a6c0', 78]], i;
      rows.forEach(function (rw) {
        var x = rw[0], nn = rw[1], y = rw[3], step = L / x[1], label = MathLite.rtl('از ' + fa(L) + ' قسمت، ' + fa(nn) + ' قسمت');
        s += '<text x="146" y="' + (y - 4) + '" text-anchor="middle" direction="rtl" unicode-bidi="bidi-override" font-size="13" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + label + '</text><rect x="2" y="' + y + '" width="' + (nn * w) + '" height="38" fill="' + rw[2] + '"/>';
        for (i = 0; i <= L; i++) { s += '<line x1="' + (2 + i * w) + '" y1="' + y + '" x2="' + (2 + i * w) + '" y2="' + (y + 38) + '" stroke="#14213d" stroke-width="' + (i % step === 0 ? 2.6 : 1) + '" ' + (i % step === 0 ? '' : 'stroke-opacity=".45"') + '/>'; }
        s += '<rect x="2" y="' + y + '" width="' + W + '" height="38" fill="none" stroke="#14213d" stroke-width="2.5"/>';
      });
      return '<div class="figs one"><figure><svg viewBox="0 0 296 130" aria-hidden="true">' + s + '</svg><figcaption>خط‌های پررنگ، تقسیم‌بندی اصلی است؛ با تکه‌های ' + M('\\dfrac{1}{' + L + '}') + ' هر دو نوار را می‌شماریم.</figcaption></figure></div>';
    }

    /* ---- تجزیه: عددی را با تقسیم بر عددهای اول بشکن ---- */
    K.factorTree = function (host) {
      var n, cur, steps, msg;
      function nw() { n = C.newTree(); cur = n; steps = []; msg = ''; }
      function divisionBox(before, divisor, after) {
        return '<div class="dbox">' + M(String(before) + '\\div' + divisor + '=' + after) + '</div>';
      }
      function paint() {
        var h = '<p class="ask">عدد ' + M(String(n)) + ' را با تقسیم بر عددهای اول بشکن:</p><div class="ftr">', i, done = cur === 1, prev = n;
        for (i = 0; i < steps.length; i++) {
          if (i > 0) { h += '<div class="stepTag" aria-hidden="true">↓</div>'; }
          h += divisionBox(prev, steps[i].p, steps[i].r);
          prev = steps[i].r;
        }
        h += '</div>';
        if (!done) {
          h += '<div class="pk">' + PR.slice(0, 5).map(function (p) { return '<button type="button" class="chip" data-p="' + p + '">' + M(String(p)) + '</button>'; }).join('') + '</div>';
          h += '<p class="legend" style="font-size:.92rem;color:var(--ink)">' + (msg || 'یک عدد اول انتخاب کن که ' + M(String(cur)) + ' بر آن بخش‌پذیر باشد.') + '</p>';
        } else {
          h += '<div class="fb ok"><b>✓ درست تجزیه کردی!</b> تمام عامل‌های اولِ ' + M(String(n)) + ' پیدا شدند.</div>' + '<div class="ex" style="border-style:dashed">' + K.dm(n + '=' + fprod(n) + '=' + fexp(n)) + '</div>';
        }
        h += '<div class="opts n10-fact-actions">' + (steps.length && !done ? '<button type="button" class="btn" data-un="1">یک قدم عقب</button>' : '') + '<button type="button" class="btn primary" data-nw="1" data-scroll>' + (done ? 'عدد بعدی' : 'عدد دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.p) { var p = +b.dataset.p; if (cur % p === 0) { cur /= p; steps.push({ p: p, r: cur }); msg = ''; } else { msg = M(String(cur)) + ' بر ' + M(String(p)) + ' بخش‌پذیر نیست؛ عدد اول دیگری را امتحان کن.'; } paint(); }
        else if (b.dataset.nw) { nw(); paint(); } else if (b.dataset.un) { var st = steps.pop(); if (st) { cur *= st.p; } msg = ''; paint(); }
      }); nw(); paint();
    };


    /* ---- کاشی‌کاری: بزرگ‌ترین کاشی مربعی = ب.م.م ---- */
    K.tileDemo = function (host) {
      var P = [[12, 18], [8, 12], [15, 20], [9, 12], [12, 16], [10, 15]], pi = 0, s = 3;
      function paint() {
        var a = P[pi][0], b = P[pi][1], g = gcd(a, b), unit = Math.min(300 / b, 200 / a), W = b * unit, H = a * unit, svg, i, j, fw = Math.floor(b / s) * s, fh = Math.floor(a / s) * s, ok = a % s === 0 && b % s === 0, h, opts = [];
        svg = '<svg viewBox="-4 -4 ' + (W + 8) + ' ' + (H + 8) + '" style="max-width:360px;width:100%" aria-hidden="true"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fde7ef"/>';
        for (i = 0; i < Math.floor(a / s); i++) { for (j = 0; j < Math.floor(b / s); j++) { svg += '<rect x="' + j * s * unit + '" y="' + i * s * unit + '" width="' + s * unit + '" height="' + s * unit + '" fill="' + (ok ? '#bfe8e0' : '#ffe8a3') + '" stroke="#14213d" stroke-width="1.6"/>'; } }
        svg += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="none" stroke="#14213d" stroke-width="3"/></svg>';
        for (i = 1; i <= Math.min(a, b, 12); i++) { opts.push('<button type="button" class="chip' + (i === s - 2 ? ' on' : '') + (i === g ? ' star' : '') + '" data-s="' + i + '">' + fa(i) + '</button>'); }
        h = '<p class="ask" style="text-align:center">ابعاد زمین را انتخاب کن:</p><div class="chips">' + P.map(function (p, k) { return '<button type="button" class="chip' + (k === pi ? ' on' : '') + '" data-p="' + k + '"><span dir="ltr">' + fa(p[0]) + '×' + fa(p[1]) + '</span></button>'; }).join('') + '</div>';
        h += '<div class="figs one"><figure>' + svg + '<figcaption>زمین ' + fa(a) + ' در ' + fa(b) + '</figcaption></figure></div><p class="ask" style="text-align:center;margin-top:16px">ضلع کاشی مربعی را انتخاب کن:</p><div class="chips">' + opts.join('') + '</div>';
        h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok
          ? '✓ درست است؛ کاشی ' + M(s + '\\times' + s) + ' زمین را کامل می‌پوشاند. تعداد کاشی‌ها: ' + M(String(a / s * (b / s))) + '.' + (s === g ? ' این بزرگ‌ترین کاشیِ ممکن است و ضلع آن ' + M(String(g)) + ' (ب.م.م ' + M(String(a)) + ' و ' + M(String(b)) + ') است.' : ' اما کاشی بزرگ‌تری هم ممکن است؛ کاشی ' + M(g + '\\times' + g) + ' نیز جا می‌شود.')
          : 'کاشی ' + M(s + '\\times' + s) + ' بدون برش جا نمی‌شود؛ ' + (a % s ? M(String(a % s)) + ' واحد از طول ' : '') + (b % s ? M(String(b % s)) + ' واحد از عرض ' : '') + 'باقی می‌ماند (قسمت صورتی).') + '</div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) { return; } if (c.dataset.p !== undefined) { pi = +c.dataset.p; s = Math.min(s, Math.min(P[pi][0], P[pi][1], 12)); } else { s = +c.dataset.s; } paint(); });
      paint();
    };

    /* ---- چراغ‌های چشمک‌زن: اولین هم‌زمانی = ک.م.م ---- */
    K.lightsDemo = function (host) {
      var P = [[4, 6], [6, 9], [8, 12], [3, 5], [6, 8], [10, 15]], pi = 0;
      function paint() {
        var p = P[pi][0], q = P[pi][1], l = lcm(p, q), T = Math.max(36, l * 2), x = function (t) { return 18 + t / T * 324; }, svg, t, com = [], h;
        svg = '<svg viewBox="0 0 360 126" style="width:100%;max-width:400px" aria-hidden="true"><line x1="10" y1="92" x2="352" y2="92" stroke="#14213d" stroke-width="2.5"/>';
        for (t = 0; t <= T; t++) { if (t % Math.max(1, Math.round(T / 12)) === 0) { svg += '<line x1="' + x(t) + '" y1="88" x2="' + x(t) + '" y2="96" stroke="#14213d" stroke-width="2"/><text x="' + x(t) + '" y="114" text-anchor="middle" font-size="19" font-family="Vazirmatn" fill="#14213d">' + fa(t) + '</text>'; } }
        for (t = p; t <= T; t += p) { svg += '<circle cx="' + x(t) + '" cy="32" r="6" fill="#0e8f7e" stroke="#14213d" stroke-width="2"/>'; }
        for (t = q; t <= T; t += q) { svg += '<circle cx="' + x(t) + '" cy="62" r="6" fill="#d6457a" stroke="#14213d" stroke-width="2"/>'; }
        for (t = l; t <= T; t += l) { com.push(t); svg += '<line x1="' + x(t) + '" y1="22" x2="' + x(t) + '" y2="92" stroke="#ffc233" stroke-width="5" stroke-opacity=".75"/><circle cx="' + x(t) + '" cy="32" r="6" fill="#0e8f7e" stroke="#14213d" stroke-width="2"/><circle cx="' + x(t) + '" cy="62" r="6" fill="#d6457a" stroke="#14213d" stroke-width="2"/>'; }
        svg += '</svg>';
        h = '<p class="ask" style="text-align:center">فاصلهٔ زمانی چشمک‌زدن دو چراغ را انتخاب کن:</p><div class="chips">' + P.map(function (c, k) { return '<button type="button" class="chip' + (k === pi ? ' on' : '') + '" data-p="' + k + '"><span dir="ltr">(' + fa(c[0]) + '، ' + fa(c[1]) + ')</span></button>'; }).join('') + '</div>';
        h += '<div class="figs one"><figure>' + svg + '<figcaption>ردیف بالا (سبز): هر ' + fa(p) + ' ثانیه. ردیف پایین (صورتی): هر ' + fa(q) + ' ثانیه. نوار زرد: هم‌زمانی.</figcaption></figure></div>';
        h += '<div class="fb ok">اولین هم‌زمانی در ثانیهٔ ' + fa(l) + ' است؛ بعد از آن در ' + com.slice(1, 3).map(fa).join(' و ') + '، یعنی مضرب‌های ' + fa(l) + '.</div>' + lv(p, q, l);
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) { pi = +c.dataset.p; paint(); } });
      paint();
    };

    /* ---- نردبان تقسیم: هر دو عدد را با هم بشکن ---- */
    K.divLadder = function (host) {
      var a, b, rows, used, msg;
      function nw() { var p = genPair(); do { p = genPair(); } while (p[0] > 90 || p[1] > 90 || gcd(p[0], p[1]) < 4); a = p[0]; b = p[1]; rows = []; used = []; msg = ''; }
      function cur() { return rows.length ? rows[rows.length - 1] : [a, b]; }
      function paint() {
        var c = cur(), done = gcd(c[0], c[1]) === 1, h = '<p class="ask">یک عدد اول انتخاب کن که هر دو عدد بر آن بخش‌پذیر باشند. سپس هر دو را بر آن تقسیم کن.</p><div class="dv"><span class="p"></span><span class="vl"></span><span class="nn"><span>' + fa(a) + '</span><span>' + fa(b) + '</span></span>', g = 1, i;
        rows.forEach(function (r, k) { g *= used[k]; h += '<span class="ln"></span><span class="p">' + fa(used[k]) + '</span><span class="vl"></span><span class="nn"><span>' + fa(r[0]) + '</span><span>' + fa(r[1]) + '</span></span>'; });
        h += '</div>';
        if (!done) { h += '<div class="pk">' + PR.slice(0, 6).map(function (p) { return '<button type="button" class="chip" data-p="' + p + '">' + fa(p) + '</button>'; }).join('') + '</div><p class="legend" style="font-size:.92rem;color:var(--ink)">' + (msg || 'عددهای ردیف آخر: ' + M(c[0] + ',\\ ' + c[1])) + '</p>'; }
        else {
          var redFactors = used.length ? used.map(function (x) { return M('\\color{crimson}{' + x + '}'); }).join(' و ') : M('1');
          h += '<div class="fb ok">✓ <b>درست انجام دادی!</b> دو عدد ردیف آخر دیگر عامل مشترکی ندارند.</div>';
          h += '<div class="ex n10-ladder-explanation">';
          h += '<p>ب.م.م برابر حاصل‌ضرب عددهای اولِ ستون کناری (یعنی ' + redFactors + ') است؛ لذا:</p>' + gv(a, b, g);
          h += '<p>ک.م.م را هم با ضرب‌کردنِ آن در دو عدد ردیف آخر (یعنی ' + M(String(c[0])) + ' و ' + M(String(c[1])) + ') می‌گیریم:</p>' + lv(a, b, g * c[0] * c[1]);
          h += '</div>';
        }
        h += '<div class="opts n10-ladder-actions">' + (rows.length && !done ? '<button type="button" class="btn" data-un="1">یک قدم عقب</button>' : '') + '<button type="button" class="btn primary" data-nw="1" data-scroll>' + (done ? 'دو عدد بعدی' : 'دو عدد دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b2 = e.target.closest('button'); if (!b2) { return; }
        if (b2.dataset.p) {
          var p = +b2.dataset.p, c = cur();
          if (c[0] % p === 0 && c[1] % p === 0) { rows.push([c[0] / p, c[1] / p]); used.push(p); msg = ''; }
          else if (c[0] % p === 0 || c[1] % p === 0) { msg = M(String(p)) + ' فقط یکی از دو عدد را می‌شمارد؛ در این روش باید هر دو را بشمارد.'; }
          else { msg = M(String(p)) + ' هیچ‌کدام را نمی‌شمارد.'; }
          paint();
        } else if (b2.dataset.nw) { nw(); paint(); } else if (b2.dataset.un) { rows.pop(); used.pop(); msg = ''; paint(); }
      }); nw(); paint();
    };
    /* ================= تولید سؤال و توضیح ================= */
    var minE = function (a, b) { var A = pfm(a), B = pfm(b), o = [], g = 1; Object.keys(A).map(Number).sort(function (x, y) { return x - y; }).forEach(function (p) { if (B[p]) { var e = Math.min(A[p], B[p]); o.push(e > 1 ? p + '^{' + e + '}' : String(p)); g *= Math.pow(p, e); } }); return { t: o.join('\\times') || '1', v: g }; };
    var maxE = function (a, b) { var A = pfm(a), B = pfm(b), ps = {}, o = [], l = 1; Object.keys(A).concat(Object.keys(B)).forEach(function (p) { ps[p] = 1; }); Object.keys(ps).map(Number).sort(function (x, y) { return x - y; }).forEach(function (p) { var e = Math.max(A[p] || 0, B[p] || 0); o.push(e > 1 ? p + '^{' + e + '}' : String(p)); l *= Math.pow(p, e); }); return { t: o.join('\\times'), v: l }; };
    function exGcd(a, b) {
      var m = minE(a, b);
      return '<p>هر دو عدد را به عامل‌های اول می‌شکنیم:</p>' + AL([a + '&=' + fexp(a), b + '&=' + fexp(b)]) + '<p>از هر عاملِ مشترک، توانِ کوچک‌تر را برمی‌داریم:</p>' + K.dm(m.t + '=' + m.v) + gv(a, b, m.v);
    }
    function exLcm(a, b) {
      var m = maxE(a, b), g = gcd(a, b);
      return '<p>هر دو عدد را به عامل‌های اول می‌شکنیم:</p>' + AL([a + '&=' + fexp(a), b + '&=' + fexp(b)]) + '<p>از هر عامل (مشترک یا غیرمشترک)، توانِ بزرگ‌تر را برمی‌داریم:</p>' + K.dm(m.t + '=' + m.v) + '<p>برای وارسی: حاصل‌ضرب دو عدد برابر حاصل‌ضرب ب.م.م و ک.م.م آن‌هاست، پس ک.م.م = حاصل‌ضرب ÷ ب.م.م:</p>' + K.dm('\\dfrac{' + a + '\\times' + b + '}{' + g + '}=' + a * b / g) + lv(a, b, m.v);
    }
    var FILL = 'این مقدار پاسخ درست نیست؛ شرط مسئله را دوباره بررسی کن.';
    function mkOpt(opts, MSG) {   /* {v, ok, k} ← گزینه‌های calc + پیام هر نوع اشتباه */
      MSG.fill = FILL;
      return opts.map(function (z) { return { h: M(String(z.v)), ok: z.ok, m: (z.k && MSG[z.k]) || 'این گزینه درست نیست.' }; });
    }
    function genS1() {
      var d = C.genS1(), k, c, n, pr, dv, bad;
      if (d.t === 0) {
        k = d.k; c = d.c;
        return { ask: 'کدام عدد مضرب ' + fa(k) + ' است؟', cq: '', opts: mkOpt(d.opts, { nm: 'این عدد مضرب ' + fa(k) + ' نیست؛ باقی‌ماندهٔ تقسیمش بر ' + fa(k) + ' صفر نمی‌شود.' }), expl: function () { return '<p>مضرب‌های ' + M(String(k)) + ' از ضرب‌کردن آن در ' + M('1,\\ 2,\\ 3,\\ \\ldots') + ' به دست می‌آیند:</p>' + K.dm(k + '\\times' + c / k + '=' + c); } };
      }
      if (d.t === 1) {
        pr = d.pr;
        return { ask: 'کدام عدد اول است؟', cq: '', opts: d.opts.map(function (z) { return { h: M(String(z.x)), ok: z.ok, m: z.ok ? '' : M(String(z.x)) + ' بر ' + M(String(z.d)) + ' بخش‌پذیر است؛ پس اول نیست.' }; }), expl: function () { return '<p>عدد اول فقط دو مقسوم‌علیه دارد: ' + M('1') + ' و خودش. ' + M(String(pr)) + ' بر هیچ عدد اولِ کوچک‌تر از ' + M('\\sqrt{' + pr + '}') + ' بخش‌پذیر نیست؛ پس اول است.</p>' + K.dm(pr + '=1\\times' + pr); } };
      }
      n = d.n; dv = d.dv; bad = d.bad;
      return { ask: 'کدام عدد مقسوم‌علیه ' + fa(n) + ' نیست؟', cq: '', opts: d.opts.map(function (z) { return { h: M(String(z.x)), ok: z.ok, m: z.ok ? '' : M(String(z.x)) + ' مقسوم‌علیه ' + M(String(n)) + ' است: ' + M(String(n) + '\\div' + z.x + '=' + n / z.x) + '.' }; }), expl: function () { return '<p>مقسوم‌علیه‌های ' + M(String(n)) + ':</p>' + K.dm(dv.join(',\\ ')) + '<p>' + M(String(bad)) + ' در این فهرست نیست.</p>'; } };
    }
    function genS2() {
      var d = C.genS2(), a = d.a, b = d.b, g = d.g;
      return { a: a, b: b, ask: 'ب.م.م دو عدد زیر چند است؟', cq: M('(' + a + ',\\,' + b + ')'), opts: mkOpt(d.opts, { l: 'این ک.م.م است؛ ب.م.م باید دو عدد را بشمارد و از هر دو کوچک‌تر (یا مساوی) باشد.', half: 'این یک شمارندهٔ مشترک است، اما بزرگ‌ترین نیست.', min: 'باید هر دو عدد را بشمارد.', dbl: M(String(g * 2)) + ' هر دو عدد را نمی‌شمارد.' }), expl: function () { return exGcd(a, b); } };
    }
    function genS3() {
      var d = C.genS3(), a = d.a, b = d.b, g = d.g;
      return { a: a, b: b, ask: 'ک.م.م دو عدد زیر چند است؟', cq: M('[' + a + ',\\,' + b + ']'), opts: mkOpt(d.opts, { prod: 'حاصل‌ضرب همیشه کوچک‌ترین مضرب مشترک نیست؛ ب.م.م این دو عدد ' + fa(g) + ' است و باید بر آن تقسیم شود.', g: 'این ب.م.م است؛ ک.م.م باید مضرب هر دو عدد باشد.', max: 'باید مضرب هر دو عدد باشد.', plus: 'این یک مضرب مشترک است، اما کوچک‌ترین نیست.' }), expl: function () { return exLcm(a, b); } };
    }
    function genS4() {
      var d = C.genS4(), b = d.b, dd = d.d, n1 = d.n1, n2 = d.n2, l = d.l, k1 = d.k1, k2 = d.k2;
      return {
        ask: 'کوچک‌ترین مخرج مشترکِ این دو کسر چند است؟', cq: M('\\dfrac{' + n1 + '}{' + b + '}') + ' و ' + M('\\dfrac{' + n2 + '}{' + dd + '}'), opts: mkOpt(d.opts, { prod: 'این هم یک مخرج مشترک است و کار می‌کند، اما کوچک‌ترین نیست؛ محاسبه‌ها را بزرگ می‌کند.', g: 'این ب.م.م مخرج‌هاست؛ مخرج مشترک باید مضرب هر دو مخرج باشد.', max: 'این عدد مضرب مخرجِ دیگر نیست.' }),
        expl: function () { var cc = function (n, dn, k) { var c = '{\\color{crimson}\\scriptsize\\times' + k + '}'; return '\\dfrac{' + n + c + '}{' + dn + c + '}'; }; return '<p>ک.م.م دو مخرج را می‌گیریم:</p>' + lv(b, dd, l) + '<p>هر کسر را طوری بزرگ می‌کنیم که مخرجش ' + M(String(l)) + ' شود:</p>' + AL([cc(n1, b, k1) + '&=\\dfrac{' + n1 * k1 + '}{' + l + '}', cc(n2, dd, k2) + '&=\\dfrac{' + n2 * k2 + '}{' + l + '}']) + (l <= 24 ? bars([n1, b], [n2, dd]) : ''); }
      };
    }
    var G = [genS1, genS2, genS3, genS4];

    /* ---- تمرین مرحله‌ای ---- */
    K.gcmSteps = function (host) {
      H.stages(host, {
        names: ['مضرب و مقسوم‌علیه', 'ب.م.م', 'ک.م.م', 'مخرج مشترک'],
        make: function (si) { return G[si](); }
      });
    };

    /* ---- درست یا نادرست؟ ---- */
    var TF = [
      { h: 'ب.م.م ' + M('12') + ' و ' + M('18') + ' برابر ' + M('6') + ' است.', ok: 1, e: '<p>' + M('12=2^2\\times3') + ' و ' + M('18=2\\times3^2') + '؛ عاملِ مشترک با کمترین توان ' + M('2\\times3=6') + '.</p>' },
      { h: 'ک.م.م ' + M('6') + ' و ' + M('10') + ' برابر ' + M('60') + ' است.', ok: 0, e: '<p>' + M('60=6\\times10') + ' یک مضرب مشترک است، اما کوچک‌ترین نیست: ' + M('30') + ' هم مضرب ' + M('6') + ' است و هم مضرب ' + M('10') + '.</p>' },
      { h: 'ک.م.م دو عدد همیشه برابر حاصل‌ضرب آن دو است.', ok: 0, e: '<p>فقط وقتی که ب.م.م آن‌ها ' + M('1') + ' باشد. مثلاً ' + M('[4,\\,6]=12') + ' است، نه ' + M('24') + '.</p>' },
      { h: 'حاصل‌ضرب دو عدد برابر حاصل‌ضرب ب.م.م و ک.م.م آن‌هاست.', ok: 1, e: '<p>' + M('12\\times18=216') + ' و ' + M('6\\times36=216') + '.</p>' },
      { h: 'ب.م.م دو عدد از هر دوی آن‌ها بزرگ‌تر است.', ok: 0, e: '<p>ب.م.م باید هر دو را بشمارد؛ پس از هر دو کوچک‌تر یا مساوی است.</p>' },
      { h: 'ک.م.م دو عدد از هر دوی آن‌ها کوچک‌تر است.', ok: 0, e: '<p>ک.م.م مضرب هر دو است؛ پس از هر دو بزرگ‌تر یا مساوی است.</p>' },
      { h: 'اگر یک عدد مضرب عدد دیگر باشد، ک.م.م آن‌ها همان عدد بزرگ‌تر است.', ok: 1, e: '<p>مثلاً ' + M('[6,\\,18]=18') + '؛ چون ' + M('18') + ' مضرب ' + M('6') + ' است.</p>' },
      { h: 'ب.م.م ' + M('8') + ' و ' + M('15') + ' برابر ' + M('1') + ' است.', ok: 1, e: '<p>' + M('8=2^3') + ' و ' + M('15=3\\times5') + ' عامل مشترک ندارند.</p>' },
      { h: 'عدد ' + M('1') + ' عددی اول است.', ok: 0, e: '<p>عدد اول دو مقسوم‌علیهٔ متفاوت دارد؛ ' + M('1') + ' فقط یکی دارد.</p>' },
      { h: 'عدد ' + M('2') + ' تنها عدد اولِ زوج است.', ok: 1, e: '<p>هر عدد زوجِ دیگر بر ' + M('2') + ' بخش‌پذیر است و اول نیست.</p>' },
      { h: 'تجزیهٔ ' + M('36') + ' برابر ' + M('2\\times18') + ' است.', ok: 0, e: '<p>' + M('18') + ' اول نیست. تجزیهٔ درست: ' + M('36=2^2\\times3^2') + '.</p>' },
      { h: 'کسر ' + M('\\dfrac{18}{24}') + ' با تقسیم صورت و مخرج بر ' + M('6') + ' به ' + M('\\dfrac{3}{4}') + ' ساده می‌شود.', ok: 1, e: '<p>ب.م.م ' + M('18') + ' و ' + M('24') + ' برابر ' + M('6') + ' است.</p>' },
      { h: 'برای هم‌مخرج‌کردن ' + M('\\dfrac{1}{4}') + ' و ' + M('\\dfrac{1}{6}') + ' فقط ' + M('24') + ' می‌تواند مخرج مشترک باشد.', ok: 0, e: '<p>' + M('24') + ' کار می‌کند، اما ' + M('12') + ' کوچک‌ترین مخرج مشترک است.</p>' },
      { h: 'ب.م.م ' + M('24') + ' و ' + M('36') + ' برابر ' + M('12') + ' و ک.م.م‌شان ' + M('72') + ' است.', ok: 1, e: '<p>' + M('12\\times72=864=24\\times36') + '.</p>' }
    ];
    K.tfGcm = function (host) { H.tf(host, TF); };

    /* ---- آزمون پایانی ---- */
    function qSimp() {
      var d = C.qSimp(), g = d.g, r = d.r, s = d.s, a = d.a, b = d.b, MSG = { again: 'هنوز می‌شود ساده‌ترش کرد؛ باید بر ب.م.م (' + fa(g) + ') تقسیم کنی.', num: 'صورت و مخرج را باید بر یک عدد تقسیم کنی، نه فقط صورت را.', den: 'صورت و مخرج را باید بر یک عدد تقسیم کنی، نه فقط مخرج را.' };
      return { ask: 'کسر ' + M('\\dfrac{' + a + '}{' + b + '}') + ' را کاملاً ساده کن:', cls: 'm2', cq: '', opts: d.opts.map(function (z) { return { h: M('\\dfrac{' + z.f[0] + '}{' + z.f[1] + '}'), ok: z.ok, m: z.ok ? '' : MSG[z.k] }; }), expl: function () { return exGcd(a, b) + '<p>صورت و مخرج را بر ' + M(String(g)) + ' تقسیم می‌کنیم:</p>' + K.dm('\\dfrac{' + a + '{\\color{crimson}\\div' + g + '}}{' + b + '{\\color{crimson}\\div' + g + '}}=\\dfrac{' + r + '}{' + s + '}'); } };
    }
    function qWord() {
      var d = C.qWord(), a = d.a, b = d.b;
      if (d.lights) { return { ask: 'دو چراغ هر ' + fa(a) + ' و هر ' + fa(b) + ' ثانیه یک‌بار چشمک می‌زنند و همین حالا با هم زده‌اند. بعد از چند ثانیه دوباره هم‌زمان می‌زنند؟', cls: 'm2', cq: '', opts: mkOpt(d.opts, { g: 'دنبال اولین زمانی هستیم که هر دو هم‌زمان بزنند؛ باید مضرب مشترک بگیری، نه شمارندهٔ مشترک.', prod: 'این عدد درست است که یک زمان هم‌زمانی است، اما اولین نیست؛ ک.م.م کوچک‌تر است.', sum: 'جمع دو زمان معنایی ندارد؛ باید ک.م.م را بگیری.' }), expl: function () { return exLcm(a, b); } }; }
      return { ask: 'زمینی ' + fa(a) + ' در ' + fa(b) + ' متر را می‌خواهیم با کاشی‌های مربعی هم‌اندازه، بدون برش، فرش کنیم. ضلع بزرگ‌ترین کاشیِ ممکن چند متر است؟', cls: 'm2', cq: '', opts: mkOpt(d.opts, { l: 'کاشی نمی‌تواند از خودِ زمین بزرگ‌تر باشد؛ باید ب.م.م را بگیری.', min: 'این عدد ضلعِ دیگر را نمی‌شمارد و کاشی دقیقاً جا نمی‌شود.', half: 'این کاشی هم جا می‌شود، اما بزرگ‌ترین نیست.' }), expl: function () { return exGcd(a, b); } };
    }
    K.gcmFinal = function (host) {
      function mkq(g) {
        var q = g(), ask = q.ask;
        if (q.cq) {
          if (ask.indexOf('دو عدد زیر') >= 0) {
            ask = ask.replace('دو عدد زیر', 'دو عدد ' + q.cq);
          } else if (ask.indexOf('این دو کسر') >= 0) {
            ask = ask.replace('این دو کسر', 'دو کسر ' + q.cq);
          } else {
            ask += ' ' + q.cq;
          }
        }
        return { ask: ask, cls: 'm2', cq: '', opts: q.opts, expl: q.expl };
      }
      H.final(host, [function () { return mkq(genS2); }, function () { return mkq(genS3); }, qSimp, function () { return mkq(genS4); }, qWord]);
    };
    var cards2 = H.cards2;
    var primeChips = function () { return '<div class="nleq wrap">' + PR.map(function (p) { return '<i class="dpill">$' + p + '$</i>'; }).join('') + '</div>'; };

    return {
      html: function () {
        var T = String.raw;
        return [
          '<div class="lesson-bridge"><span class="lesson-bridge-title">از هم‌مخرج‌کردن تا کشف ک.م.م</span><p>در درس کسرها برای جمع و تفریق، مخرج مشترک پیدا می‌کردی؛ گاهی هم با امتحان‌کردن چند عدد. اینجا یاد می‌گیری چگونه آن را <b>روشمند</b> و تا حد امکان کوچک انتخاب کنی. در کنار ک.م.م، ب.م.م هم به تو کمک می‌کند کسرها را دقیق‌تر ساده کنی.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>مضرب و شمارنده</span><i aria-hidden="true">←</i><span>عامل‌های اول</span><i aria-hidden="true">←</i><span>ب.م.م و ک.م.م</span><i aria-hidden="true">←</i><span>کاربرد در کسرها</span></div></div>',
          K.sn('۱', 'مضرب‌ها، مقسوم‌علیه‌ها و عددهای اول'),
          '<p>این درس با دو واژه شروع می‌شود. هر دو را دقیق بشناس؛ بقیهٔ درس روی آن‌ها سوار است:</p>',
          cards2([{ c: 'p', t: 'مضرب', r: 'عدد را در ۱، ۲، ۳، … ضرب می‌کنیم.', e: '6,\\ 12,\\ 18,\\ 24,\\ \\ldots' }, { c: 'n', t: 'مقسوم‌علیه (شمارنده)', r: 'عددهایی که بدون باقی‌مانده بر آن بخش می‌شوند.', e: '1,\\ 2,\\ 3,\\ 4,\\ 6,\\ 12' }]),
          '<p>سمت راست، چند مضربِ ' + M('6') + ' است و سمت چپ همهٔ مقسوم‌علیه‌های ' + M('12') + '. برای پیداکردن مقسوم‌علیه‌ها، جفت‌جفت فکر کن: هر ضربی که ' + M('12') + ' بدهد، دو مقسوم‌علیه می‌دهد:</p>', K.dm('12=1\\times12=2\\times6=3\\times4'),
          '<h4>قاعده‌های سریع بخش‌پذیری</h4><p>برای اینکه نیازی به تقسیم‌کردنِ کامل نباشد:</p>',
          refs([{ c: 'r1', t: 'بخش‌پذیری بر ۲', r: 'رقم یکان زوج باشد.', e: '138\\to8' }, { c: 'r2', t: 'بخش‌پذیری بر ۳', r: 'جمع رقم‌ها بر ۳ بخش‌پذیر باشد.', e: '1+3+8=12' }, { c: 'r3', t: 'بخش‌پذیری بر ۵', r: 'رقم یکان ۰ یا ۵ باشد.', e: '745\\to5' }, { c: 'r4', t: 'بخش‌پذیری بر ۹', r: 'جمع رقم‌ها بر ۹ بخش‌پذیر باشد.', e: '4+5+9=18' }, { c: 'r1', t: 'بخش‌پذیری بر ۴', r: 'دو رقم آخر بر ۴ بخش‌پذیر باشد.', e: '316\\to16=4\\times4' }, { c: 'r3', t: 'بخش‌پذیری بر ۱۰', r: 'رقم یکان ۰ باشد.', e: '380\\to0' }]),
          '<h4>عدد اول</h4><p>عدد اول، عددی بزرگ‌تر از ' + M('1') + ' است که فقط دو مقسوم‌علیه دارد: ' + M('1') + ' و خودش. اولین عددهای اول:</p>', primeChips(),
          K.box('note', 'دو نکته', T`<ul><li>عدد $1$ اول نیست؛ فقط یک مقسوم‌علیه دارد.</li><li>$2$ تنها عدد اولِ زوج است.</li></ul>`),

          K.sn('۲', 'تجزیه به عامل‌های اول'),
          '<p>هر عدد بزرگ‌تر از ' + M('1') + ' را می‌توان به صورت حاصل‌ضرب عددهای اول نوشت، و این نوشتن (جدا از ترتیب) یکتاست. برای تجزیه، عدد را به‌ترتیب بر کوچک‌ترین عددهای اولِ ممکن تقسیم می‌کنیم تا به ' + M('1') + ' برسیم:</p>',
          AL(['36\\div{\\color{red}{2}}&=18', '18\\div{\\color{blue}{2}}&=9', '9\\div{\\color{green}{3}}&=3', '3\\div{\\color{purple}{3}}&=1']), '<p>پس:</p>', K.dm('36={\\color{red}{2}}\\times{\\color{blue}{2}}\\times{\\color{green}{3}}\\times{\\color{purple}{3}}=2^2\\times3^2'),
          '<p>توان یعنی تعداد دفعاتی که یک عامل تکرار شده. یک مثال بزرگ‌تر:</p>', '<div class="n10-factor-example"><div class="n10-factor-example-desktop">' + K.dm('180=2\\times2\\times3\\times3\\times5=2^2\\times3^2\\times5') + '</div><div class="n10-factor-example-mobile">' + K.dm('180=2\\times2\\times3\\times3\\times5') + K.dm('=2^2\\times3^2\\times5') + '</div></div>',
          '<p>خودت امتحان کن. عددها را با تقسیم بر عددهای اول بشکن:</p><div class="cover" id="ft" style="animation:none"></div>',

          K.sn('۳', 'ب.م.م: بزرگ‌ترین شمارندهٔ مشترک'),
          '<p>می‌خواهیم زمینی به اندازهٔ ' + M('12') + ' متر در ' + M('18') + ' متر را با کاشی‌های مربعیِ هم‌اندازه و بدون برش فرش کنیم. کدام اندازه‌های کاشی مناسب‌اند؟ بزرگ‌ترین اندازهٔ ممکن کدام است؟</p><p>ابتدا همین زمین را بررسی کن. سپس با انتخاب ابعاد دیگر، ببین پاسخ چگونه تغییر می‌کند.</p><div class="cover" id="td" style="animation:none"></div>',
          K.box('note', 'تعریف', '<p><b>ب.م.م</b> (بزرگ‌ترین مقسوم‌علیه مشترک) دو عدد، بزرگ‌ترین عددی است که هر دو عدد را بشمارد؛ یعنی هر دو بر آن بخش‌پذیر باشند. آن را با ' + M('(a,\\,b)') + ' نشان می‌دهیم. در مثال کاشی، ' + M('(12,\\,18)=6') + ' است.</p>'),
          '<h4>روش اول: فهرست مقسوم‌علیه‌ها</h4><p>مقسوم‌علیه‌های هر عدد را می‌نویسیم و بزرگ‌ترین عضوِ مشترک را برمی‌داریم:</p>', AL(['12&:\\ 1,\\ 2,\\ 3,\\ 4,\\ 6,\\ 12', '18&:\\ 1,\\ 2,\\ 3,\\ 6,\\ 9,\\ 18']), '<p>مشترک‌ها ' + M('1,\\ 2,\\ 3,\\ 6') + ' هستند و بزرگ‌ترینشان ' + M('6') + ':</p>', gv(12, 18, 6),
          '<h4>روش دوم: تجزیهٔ عامل‌های اول</h4><p>هر دو عدد را تجزیه می‌کنیم و از هر عاملِ مشترک، توانِ <b>کوچک‌تر</b> را برمی‌داریم:</p>', AL(['12&=2^2\\times3^1', '18&=2^1\\times3^2']), K.dm('2^{1}\\times3^{1}=6'),
          '<p>این روش برای عددهای بزرگ بهتر از فهرست‌کردن است. مثلاً ' + M('(60,\\,84)') + ':</p>', AL(['60&=2^2\\times3^1\\times5^1', '84&=2^2\\times3^1\\times7^1']), K.dm('2^2\\times3=12'), gv(60, 84, 12),
          K.box('note', 'ویژگی‌های ب.م.م', T`<ul><li>ب.م.م از هر دو عدد کوچک‌تر یا مساوی است.</li><li>اگر یک عدد مضرب دیگری باشد، ب.م.م همان عدد کوچک‌تر است: $(6,\,18)=6$.</li><li>اگر ب.م.م دو عدد $1$ باشد، آن‌ها را «نسبت به هم اول» می‌نامیم: $(8,\,15)=1$.</li></ul>`),

          K.sn('۴', 'ک.م.م: کوچک‌ترین مضرب مشترک'),
          '<p>دو چراغ، یکی هر ' + M('4') + ' ثانیه و دیگری هر ' + M('6') + ' ثانیه یک‌بار چشمک می‌زنند و در ثانیهٔ صفر با هم روشن شده‌اند. کِی دوباره با هم می‌زنند؟ زمان‌ها را ببین (نوار زرد = هم‌زمانی):</p><p>ابتدا همین دو چراغ را بررسی کن. سپس با انتخاب زمان‌های دیگر، ببین اولین هم‌زمانی چگونه تغییر می‌کند.</p><div class="cover" id="lt" style="animation:none"></div>',
          K.box('note', 'تعریف', '<p><b>ک.م.م</b> (کوچک‌ترین مضرب مشترک) دو عدد، کوچک‌ترین عدد مثبتی است که مضرب هر دو باشد. آن را با ' + M('[a,\\,b]') + ' نشان می‌دهیم. در مثال چراغ‌ها ' + M('[4,\\,6]=12') + ' است.</p>'),
          '<h4>روش اول: فهرست مضرب‌ها</h4><p>مضرب‌های هر عدد را می‌نویسیم تا به اولین عضوِ مشترک برسیم:</p>', AL(['4&:\\ 4,\\ 8,\\ \\underline{12},\\ 16,\\ 20,\\ 24', '6&:\\ 6,\\ \\underline{12},\\ 18,\\ 24']), lv(4, 6, 12),
          '<h4>روش دوم: تجزیهٔ عامل‌های اول</h4><p>از هر عامل (چه مشترک و چه غیرمشترک)، توانِ <b>بزرگ‌تر</b> را برمی‌داریم:</p>', AL(['12&=2^2\\times3', '18&=2\\times3^2']), K.dm('2^2\\times3^2=36'), lv(12, 18, 36),
          '<h4>رابطهٔ ب.م.م و ک.م.م</h4><p>حاصل‌ضرب دو عدد برابر حاصل‌ضرب ب.م.م و ک.م.م آن‌هاست. پس با دانستنِ ب.م.م، ک.م.م را هم داریم:</p>', K.dm('(a,\\,b)\\times[a,\\,b]=a\\times b'), K.dm('[12,\\,18]=\\dfrac{12\\times18}{(12,\\,18)}=\\dfrac{216}{6}=36'),
          K.box('note', 'ویژگی‌های ک.م.م', T`<ul><li>ک.م.م از هر دو عدد بزرگ‌تر یا مساوی است.</li><li>اگر یک عدد مضرب دیگری باشد، ک.م.م همان عدد بزرگ‌تر است: $[6,\,18]=18$.</li><li>اگر دو عدد نسبت به هم اول باشند، ک.م.م برابر حاصل‌ضرب آن‌هاست: $[8,\,15]=120$. در حالت کلی این‌طور نیست: $[4,\,6]=12$ و $4\times6=24$.</li></ul>`),

          K.sn('۵', 'نردبان تقسیم: هر دو عدد با هم'),
          '<p>روش سوم هر دو را یک‌جا می‌دهد. هر دو عدد را کنار هم می‌نویسیم و هر بار بر یک عدد اولی که <b>هر دو</b> را بشمارد، تقسیم می‌کنیم؛ این‌قدر ادامه می‌دهیم تا دو عددِ آخر عامل مشترکی نداشته باشند:</p>',
          '<p>ب.م.م برابر حاصل‌ضرب عددهای اولِ ستون کناری است. ک.م.م را هم با ضرب‌کردنِ ب.م.م در دو عددِ باقی‌ماندهٔ ردیف آخر به دست می‌آوریم. خودت امتحان کن:</p><div class="cover" id="dl" style="animation:none"></div>',

          K.sn('۶', 'ب.م.م بزنم یا ک.م.م؟'),
          '<p>در مسئله‌های کلامی، واژه‌ها راهنمایت‌اند:</p>',
          cards2([{ c: 'p', t: 'ب.م.م', r: '«بزرگ‌ترین»، «حداکثر اندازه»، «تقسیم به تکه‌های مساوی و بزرگ»، «بدون برش». جواب از هر دو عدد کوچک‌تر یا مساوی است.', e: '(12,\\,18)=6' }, { c: 'n', t: 'ک.م.م', r: '«اولین بار هم‌زمان»، «دوباره با هم»، «کوچک‌ترین مضرب»، «مخرج مشترک». جواب از هر دو عدد بزرگ‌تر یا مساوی است.', e: '[4,\\,6]=12' }]),

          K.sn('۷', 'ساده‌کردن کسر با ب.م.م'),
          '<p>یک کسر وقتی «کاملاً ساده» است که صورت و مخرجش عامل مشترکی نداشته باشند، یعنی ب.م.م آن‌ها ' + M('1') + ' باشد. برای ساده‌کردن، صورت و مخرج را بر ب.م.م تقسیم می‌کنیم. مثلاً ' + M('\\dfrac{18}{24}') + ':</p>', K.dm('(18,\\,24)=6'), K.dm('\\dfrac{18{\\color{crimson}\\div6}}{24{\\color{crimson}\\div6}}=\\dfrac{3}{4}'),
          '<p>اگر بر عددی کوچک‌تر از ب.م.م تقسیم کنی هم درست است، اما باید دوباره ساده کنی. مثلاً ' + M('\\dfrac{45}{60}') + ' (ب.م.م ' + M('15') + ' است):</p>', K.dm('\\dfrac{45}{60}=\\dfrac{9}{12}=\\dfrac{3}{4}'), '<p>با تقسیم بر ' + M('15') + ' همان ' + M('\\dfrac{3}{4}') + ' را یک‌جا می‌گیریم.</p>',

          K.sn('۸', 'مخرج مشترک با ک.م.م'),
          '<p>برای جمع، تفریق یا مقایسهٔ دو کسر باید مخرج‌هایشان برابر باشد. بهترین مخرج مشترک، ک.م.م مخرج‌هاست. مثلاً ' + M('\\dfrac{1}{4}') + ' و ' + M('\\dfrac{1}{6}') + ':</p>', K.dm('[4,\\,6]=12'), bars([1, 4], [1, 6]),
          '<p>هر کسر را طوری بزرگ می‌کنیم که مخرجش ' + M('12') + ' شود:</p>', AL(['\\dfrac{1{\\color{crimson}\\times3}}{4{\\color{crimson}\\times3}}&=\\dfrac{3}{12}', '\\dfrac{1{\\color{crimson}\\times2}}{6{\\color{crimson}\\times2}}&=\\dfrac{2}{12}']), '<p>حالا جمعشان آسان است:</p>', K.dm('\\dfrac{1}{4}+\\dfrac{1}{6}=\\dfrac{3}{12}+\\dfrac{2}{12}=\\dfrac{5}{12}'),
          '<h4>مقایسه با مخرج مشترک</h4><p>کدام بزرگ‌تر است: ' + M('\\dfrac{5}{6}') + ' یا ' + M('\\dfrac{7}{9}') + '؟ می‌دانیم ' + M('[6,\\,9]=18') + ':</p>', K.dm('\\dfrac{5{\\color{crimson}\\times3}}{6{\\color{crimson}\\times3}}=\\dfrac{15}{18}\\; ,\\; \\dfrac{7{\\color{crimson}\\times2}}{9{\\color{crimson}\\times2}}=\\dfrac{14}{18}'), '<p>چون ' + M('15\\gt14') + ' است:</p>', K.dm('\\dfrac{5}{6}\\gt\\dfrac{7}{9}'),
          K.box('note', 'چرا کوچک‌ترین؟', '<p>حاصل‌ضرب مخرج‌ها (در مثال بالا ' + M('4\\times6=24') + ') هم مخرج مشترک است و کار می‌کند، اما عددها را بزرگ می‌کند و بعداً باید دوباره ساده کنی:</p>' + K.dm('\\dfrac{1{\\color{crimson}\\times6}}{4{\\color{crimson}\\times6}}+\\dfrac{1{\\color{crimson}\\times4}}{6{\\color{crimson}\\times4}}=\\dfrac{6}{24}+\\dfrac{4}{24}=\\dfrac{10}{24}=\\dfrac{10{\\color{crimson}\\div2}}{24{\\color{crimson}\\div2}}=\\dfrac{5}{12}') + '<p>ک.م.م از اول کار را کوچک نگه می‌دارد.</p>'),

          K.sn('۹', 'راهنمای سریع ب.م.م و ک.م.م'),
          refs([{ c: 'r1', t: 'تجزیه', r: 'عدد را بر عددهای اول بشکن.', e: '36=2^2\\times3^2' }, { c: 'r2', t: 'ب.م.م', r: 'عاملِ مشترک، توانِ کوچک‌تر.', e: '(12,\\,18)=2\\times3=6' }, { c: 'r3', t: 'ک.م.م', r: 'همهٔ عامل‌ها، توانِ بزرگ‌تر.', e: '[12,\\,18]=2^2\\times3^2=36' }, { c: 'r4', t: 'رابطه', r: 'ک.م.م را از ب.م.م هم می‌توان گرفت.', e: '(a,b)\\times[a,b]=a\\times b' }, { c: 'r1', t: 'ساده‌کردن', r: 'صورت و مخرج را بر ب.م.م تقسیم کن.', e: '\\dfrac{18}{24}=\\dfrac{3}{4}' }, { c: 'r3', t: 'مخرج مشترک', r: 'ک.م.م مخرج‌ها را بگیر.', e: '[4,\\,6]=12' }]),

          K.sn('۱۰', 'تمرین مرحله‌ای'),
          '<p>هر مرحله با دو پاسخ درست تمام می‌شود. بعد از هر پاسخ، دلیلش را می‌بینی.</p><div class="cover" id="gs" style="animation:none"></div>',
          K.sn('۱۱', 'درست یا نادرست؟'),
          '<p>شش جمله را بسنج. به تله‌ها دقت کن.</p><div class="cover" id="tg" style="animation:none"></div>',
          K.sn('۱۲', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover" id="gf" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>مضرب، مقسوم‌علیه و عدد اول را تشخیص بدهی و عددی را به عامل‌های اول بشکنی.</li><li>ب.م.م دو عدد را با فهرست مقسوم‌علیه‌ها، تجزیه یا نردبان تقسیم پیدا کنی.</li><li>ک.م.م دو عدد را با فهرست مضرب‌ها، تجزیه، نردبان یا رابطهٔ $(a,b)\times[a,b]=a\times b$ پیدا کنی.</li><li>مسئله‌های کلامی را درست به ب.م.م یا ک.م.م ربط بدهی.</li><li>کسر را با ب.م.م ساده کنی و کسرها را با ک.م.م هم‌مخرج کنی.</li></ul>`)
        ].join('');
      },
      init: function (panel) {
        panel.classList.add('standard-n6-10');
        K.factorTree(panel.querySelector('#ft')); K.tileDemo(panel.querySelector('#td')); K.lightsDemo(panel.querySelector('#lt')); K.divLadder(panel.querySelector('#dl')); K.gcmSteps(panel.querySelector('#gs')); K.tfGcm(panel.querySelector('#tg')); K.gcmFinal(panel.querySelector('#gf'));
      }
    };
  }
};
