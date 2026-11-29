/* درس مهارت P01 — احتمال ساده در حالت‌های هم‌شانس (فصل ۷) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.P01 = {
  needs: ['utils', 'exsteps', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0);   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس
    var H = K0.lk(K);
    var refs = H.refs, uniqBy = H.uniqBy, pick = H.pick;  /* ابزارهای مشترک: lessonkit.js */
    var T = String.raw;
    function css(id, txt) { if (document.getElementById(id)) { return; } var s = document.createElement('style'); s.id = id; s.textContent = txt; document.head.appendChild(s); }
    var HX = ['#0e8f7e', '#d6457a', '#4c5fd5', '#e08a00', '#ffc233'];
    var gcd = function (a, b) { a = abs(a); b = abs(b); while (b) { var t = a % b; a = b; b = t; } return a; };
    var tg = function (label, inner) { return '<div class="nleq vd"><span class="tg">' + label + '</span>' + inner + '</div>'; };
    var cards3 = function (cells) { return '<div class="sg sg3">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + c.h + '</b><span>' + c.t + '</span></div>'; }).join('') + '</div>'; };
    var fr = function (n, d) { var g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : '\\dfrac{' + n + '}{' + d + '}'; };
    var frU = function (n, d) { return '\\dfrac{' + n + '}{' + d + '}'; };
    var nf = function (v) { var s = String(+(+v).toFixed(4)); return s === '-0' ? '0' : s; };
    /* جدول فراوانی/داده جمع‌وجور؛ rows: آرایهٔ ردیف‌ها (ردیف اول سرستون) — hl: اندیس ستون برجسته */
    /* نمودار ستونی SVG: o={labels,vals,max,step,w,h,hi(اندیس برجسته),showVals,ylab,title,interactive} */

    /* ---- استایل اختصاصی؛ فقط از رنگ‌ها و قالب‌های موجود پروژه ---- */
    css('css-P01', ['.sg.sg3{grid-template-columns:repeat(3,1fr)}.sg.sg3>div{text-align:center;padding:8px 4px}.sg.sg3 b .katex{font-size:1.3em}', '.sg.sg3>div>span{display:block;font-size:.84rem;color:var(--ink-soft);line-height:1.6;margin-top:2px}', '.nleq i{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:3px 11px;line-height:1.3;margin:2px;vertical-align:middle}', '.nleq i.n{background:#fff}.nleq.vd{margin:8px 0 12px}.nleq.sm{font-size:1rem}.nleq.sm i{min-height:32px;padding:2px 8px}', '.nleq.wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 2px}', '.nleq .tg{display:inline-block;font:bold .85rem Tahoma,sans-serif;color:var(--ink-soft);margin:0 6px;direction:rtl;vertical-align:middle}', '.nleq .or{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid var(--line);font:bold .8rem Tahoma,sans-serif;direction:rtl;color:var(--ink-soft);vertical-align:middle}', '.chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:6px 0 4px;direction:ltr}', '.chip{min-width:48px;min-height:42px;border:2px solid var(--ink);border-radius:12px;background:#fff;cursor:pointer;font:inherit;color:var(--ink);padding:2px 10px;box-shadow:2px 2px 0 var(--ink)}', '.chip:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink)}.chip.on{background:var(--mark)}.chip.ok{background:#d2f0e9;border-color:var(--accent)}.chip.no{background:#fbd5d5;border-color:#b23a3a}.chip:disabled{opacity:.55;cursor:default}', '.mc.m1{grid-template-columns:1fr}.mc.m3{grid-template-columns:repeat(3,1fr)}.mc.m2{grid-template-columns:repeat(2,1fr)}', '.opt svg{display:inline-block;width:auto;max-width:none;height:auto}', '.cq{direction:ltr;text-align:center;margin:8px 0}.cq .katex{font-size:1.4em}', '.legend{text-align:center;font-size:.84rem;color:var(--ink-soft);margin:2px 0 8px}', '.sgnrow{display:flex;gap:12px;justify-content:center;margin:10px 0;direction:ltr}.sgnrow .btn{min-width:84px;min-height:54px;font-size:1.1rem;font-weight:bold}', '.sgnrow .btn.right{background:#d2f0e9;border-color:var(--accent)}.sgnrow .btn.wrong{background:#fbd5d5;border-color:#b23a3a}.sgnrow .btn:disabled{opacity:1}', '.snt{display:block;direction:rtl;font-size:1rem;line-height:1.9;text-align:center}.snt .katex{font-size:1.1em}', '.trow{display:flex;gap:10px;align-items:center;justify-content:center;margin:6px 0;direction:ltr}.trow .tm{font:bold 1.1rem Tahoma;flex:none}.trow .tm.oky{color:var(--accent-dark)}.trow .tm.nox{color:#b23a3a}', '.ft{border-collapse:separate;border-spacing:0;margin:8px auto;direction:rtl;font-size:.92rem;max-width:100%}', '.ft th,.ft td{border:2px solid var(--ink);padding:4px 10px;text-align:center;background:#fff;min-width:42px}', '.ft th{background:#e6f6f3;font-weight:bold;color:var(--ink)}.ft td.hl{background:var(--amber)}.ft th.hl{background:var(--mark)}', '.ft tr:first-child th:first-child{border-top-right-radius:10px}.ft tr:first-child th:last-child{border-top-left-radius:10px}.ft tr:last-child td:first-child,.ft tr:last-child th:first-child{border-bottom-right-radius:10px}.ft tr:last-child td:last-child{border-bottom-left-radius:10px}', '.tblw{overflow-x:auto;direction:ltr;text-align:center}', '.ico{display:inline-block;vertical-align:middle}', '@media(max-width:520px){.mc.m3{gap:6px}}', '.pbar{position:relative;height:16px;border:2.5px solid var(--ink);border-radius:10px;background:linear-gradient(90deg,#fde7ef,#e6f6f3);margin:70px 30px 34px;direction:ltr}', '.pbar .pm{position:absolute;bottom:28px;transform:translateX(-50%);background:var(--ink);color:#fff;border-radius:9px;padding:2px 9px;font-weight:bold;white-space:nowrap;line-height:1.3}', '.pbar .pm:after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-top-color:var(--ink);border-bottom:0}', '.pbar .pd{position:absolute;top:-3px;width:16px;height:16px;border-radius:50%;border:2.5px solid var(--ink);transform:translateX(-50%);background:var(--c,var(--mark))}', '.pbar .pe{position:absolute;top:24px;font:bold .74rem Tahoma,sans-serif;color:var(--ink-soft);white-space:nowrap}', '.wheelw{position:relative;width:175px;margin:6px auto}', '.wheelw .ptr{position:absolute;left:50%;top:-6px;margin-left:-11px;width:0;height:0;border:11px solid transparent;border-top:20px solid var(--ink);border-bottom:0;z-index:2}', '.wheelw svg{display:block;width:100%;height:auto}', '.stp{direction:ltr;display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0}.stp .chip{min-width:42px;font-weight:bold}.stp b{min-width:96px;text-align:center}', '.die{display:inline-block;margin:2px}'].join('\n'));
    css('css-P01w', '.pbar .pm{text-align:center}.wheelw .seg{cursor:pointer}.wheelw .seg:focus{outline:none;stroke:#e08a00;stroke-width:5}');
    /* ---- شکل‌ها ---- */
    function dieFace(n, sz, fill) {
      var P = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] }[n], s = '<svg class="ico die" viewBox="0 0 40 40" width="' + sz + '" height="' + sz + '"><rect x="2" y="2" width="36" height="36" rx="7" fill="' + (fill || '#fff') + '" stroke="#14213d" stroke-width="2.5"/>';
      P.forEach(function (p) { s += '<circle cx="' + p[0] * 10 + '" cy="' + p[1] * 10 + '" r="3.6" fill="#14213d"/>'; });
      return s + '</svg>';
    }
    var MCOL = { 'قرمز': '#d6457a', 'آبی': '#4c5fd5', 'سبز': '#0e8f7e', 'زرد': '#ffc233' };
    function marbles(list) {   // list: [{c:'قرمز', n:3}, ...]
      var all = [], s, i, per = 5;
      list.forEach(function (x) { for (i = 0; i < x.n; i++) { all.push(MCOL[x.c]); } });
      var rows = Math.ceil(all.length / per), W = per * 34 + 16, H = rows * 34 + 16;
      s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:240px;display:block;margin:4px auto" aria-hidden="true"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#f3f6fa" stroke="#14213d" stroke-width="2.5"/>';
      all.forEach(function (c, k) { s += '<circle cx="' + (24 + (k % per) * 34) + '" cy="' + (24 + Math.floor(k / per) * 34) + '" r="13" fill="' + c + '" stroke="#14213d" stroke-width="2"/>'; });
      return s + '</svg>';
    }
    function wheelSVG(parts, cols) {   // parts: اندازهٔ نسبی هر قسمت؛ cols: رنگ هر قسمت
      var tot = parts.reduce(function (a, b) { return a + b; }, 0), a0 = -Math.PI / 2, s = '<svg viewBox="0 0 240 240" aria-hidden="true">', i, a1, x0, y0, x1, y1, big;
      if (parts.length === 1) { s += '<circle cx="120" cy="120" r="108" fill="' + cols[0] + '" stroke="#14213d" stroke-width="3"/>'; }
      else {
        parts.forEach(function (p, k) { a1 = a0 + p / tot * 2 * Math.PI; x0 = 120 + 108 * Math.cos(a0); y0 = 120 + 108 * Math.sin(a0); x1 = 120 + 108 * Math.cos(a1); y1 = 120 + 108 * Math.sin(a1); big = (a1 - a0) > Math.PI ? 1 : 0; s += '<path d="M120 120 L' + x0 + ' ' + y0 + ' A108 108 0 ' + big + ' 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[k] + '" stroke="#14213d" stroke-width="3" stroke-linejoin="round"/>'; a0 = a1; });
      }
      return s + '<circle cx="120" cy="120" r="9" fill="#fff" stroke="#14213d" stroke-width="3"/></svg>';
    }
    var pbar = function (marks) {   // marks: [{p, h, c}]
      var h = '<div class="pbar"><span class="pe" style="left:-6px">۰ ناممکن</span><span class="pe" style="left:50%;transform:translateX(-50%)">نصف‌نصف</span><span class="pe" style="right:-6px">۱ قطعی</span>';
      marks.forEach(function (m) { h += '<i class="pd" style="left:' + m.p * 100 + '%;--c:' + (m.c || HX[4]) + '"></i><span class="pm" style="left:' + m.p * 100 + '%">' + m.h + '</span>'; });
      return h + '</div>';
    };

    /* ---- چرخ شانس: اول بساز، بعد روی چرخ‌ها شرط ببند ---- */
    K.probWheel = function (host) {
      var MAXN = 12, ROUNDS = 8, n = 6, sel = [], rot = 0, busy = false, m = 0, seen = {}, refocus = -1;
      var phase = 0, rd = null, ri = 0, wins = 0, smart = 0, res = null, j;   // phase: 0 ساختن، 1 شرط‌بندی، 2 جمع‌بندی
      var bdone = false;
      for (j = 0; j < MAXN; j++) { sel.push(false); }
      function cnt() { var c = 0, i; for (i = 0; i < n; i++) { if (sel[i]) { c++; } } return c; }
      function flips() { var c = 0, i; for (i = 0; i < n; i++) { if (sel[i] !== sel[(i + 1) % n]) { c++; } } return c; }
      function seenKeys() { return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; }); }
      var HALF = M('\\dfrac{1}{2}');
      var MS = [
        {
          ask: 'چرخی بساز که شانسِ سبز آمدنش ' + HALF + ' باشد. بعد تعداد قسمت‌ها را عوض کن و چرخ دیگری هم با شانسِ ' + HALF + ' بساز.',
          ok: function () { return seenKeys().length >= 2; },
          hint: function (k) { var s = seenKeys(); return s.length === 0 ? 'سبزها باید دقیقاً نصفِ چرخ باشند.' : (2 * k === n ? 'این چرخ هم نصفِ سبز است؛ تعداد قسمت‌ها را عوض کن و دوباره بساز.' : 'یک چرخ ' + fa(s[0]) + ' قسمتی با شانسِ ' + HALF + ' ساخته‌ای. حالا چرخ دیگری با تعداد قسمت‌های متفاوت بساز.'); },
          win: function () { var s = seenKeys(), a = s[0], b = s[1]; return 'هر دو چرخ نصفِ سبزند: ' + M(frU(a / 2, a)) + ' و ' + M(frU(b / 2, b)) + '. شانس یکسان است؛ پس شانس به <b>سهمِ</b> سبز بستگی دارد، نه به تعداد قسمت‌ها.'; }
        },
        {
          ask: 'سبزها را در دو دسته یا بیشتر، جدا از هم بگذار؛ ولی شانسِ سبز باز هم ' + HALF + ' بماند.',
          ok: function (k) { return 2 * k === n && flips() >= 4; },
          hint: function (k) { return 2 * k === n ? 'سبزها هنوز یک دسته‌اند. روی قسمت‌ها بزن تا جای سبزها عوض شود.' : 'شانس باید ' + HALF + ' بماند (دست‌کم ' + fa(4) + ' قسمت لازم است).'; },
          win: function (k) { return 'شانس عوض نشد: ' + M(frU(k, n)) + ' ماند. چون همهٔ قسمت‌ها هم‌اندازه‌اند، فقط <b>تعداد</b> قسمت‌های سبز مهم است، نه جای آن‌ها.'; }
        }
      ];
      function startGame() { phase = 1; ri = 0; wins = 0; smart = 0; newRound(); }
      function tabs() {
        var cur = phase === 0 ? 0 : 1;
        function t(i, label, done) { return '<button type="button" class="chip' + (cur === i ? ' on' : '') + '" data-tab="' + i + '" aria-pressed="' + (cur === i ? 'true' : 'false') + '">' + (done ? '✓ ' : '') + label + '</button>'; }
        return '<div class="chips p7-fa">' + t(0, 'بساز', bdone) + t(1, 'شرط‌بندی', false) + '</div>';
      }
      function f2(v) { return v.toFixed(2); }
      function segWheel(arr, nn, inter) {
        var a0 = -Math.PI / 2, s = '<svg viewBox="0 0 240 240" ' + (inter ? 'role="group" aria-label="چرخ شانس"' : 'aria-hidden="true"') + '>', i, a1, at;
        for (i = 0; i < nn; i++) {
          a1 = a0 + 2 * Math.PI / nn;
          at = inter ? ' class="seg" data-i="' + i + '" tabindex="0" role="button" aria-pressed="' + (arr[i] ? 'true' : 'false') + '" aria-label="قسمت ' + fa(i + 1) + '"' : '';
          s += '<path' + at + ' d="M120 120 L' + f2(120 + 108 * Math.cos(a0)) + ' ' + f2(120 + 108 * Math.sin(a0)) + ' A108 108 0 0 1 ' + f2(120 + 108 * Math.cos(a1)) + ' ' + f2(120 + 108 * Math.sin(a1)) + ' Z" fill="' + (arr[i] ? '#7fd0c3' : '#fde7ef') + '" stroke="#14213d" stroke-width="3" stroke-linejoin="round"/>';
          a0 = a1;
        }
        return s + '<circle cx="120" cy="120" r="9" fill="#fff" stroke="#14213d" stroke-width="3" pointer-events="none"/></svg>';
      }
      function wheelBox(arr, nn, inter) { return '<div class="wheelw"><i class="ptr"></i><div id="wh" style="transform:rotate(' + rot + 'deg)">' + segWheel(arr, nn, inter) + '</div></div>'; }
      function newRound() {
        var nn, kk, a = [], i;
        do { nn = [4, 5, 6, 8][R(0, 3)]; kk = R(1, nn - 1); } while (rd && rd.n === nn && rd.k === kk);
        for (i = 0; i < nn; i++) { a.push(i < kk); }
        rd = { n: nn, k: kk, sel: shuffle(a) }; rot = 0; res = null;
      }
      function paintBuild() {
        var k = cnt(), g = gcd(k, n) || 1, ps = k === 0 ? '0' : fr(k, n), ms = MS[m], ok, h;
        if (2 * k === n) { seen[n] = 1; }
        ok = ms.ok(k);
        if (ok && m === MS.length - 1) { bdone = true; }
        h = '<p class="ask"><b>ماموریت ' + fa(m + 1) + ' از ' + fa(MS.length) + ':</b> ' + ms.ask + '</p>';
        h += '<div class="stp"><button type="button" class="chip" data-t="-1" aria-label="کمتر کردن قسمت‌ها">−</button><b>قسمت‌ها: ' + fa(n) + '</b><button type="button" class="chip" data-t="1" aria-label="بیشتر کردن قسمت‌ها">+</button></div><div class="stp"><button type="button" class="chip" data-k="-1" aria-label="کمتر کردن قسمت‌های سبز">−</button><b>قسمت‌های سبز: ' + fa(k) + '</b><button type="button" class="chip" data-k="1" aria-label="بیشتر کردن قسمت‌های سبز">+</button></div>';
        h += wheelBox(sel, n, true);
        h += '<p class="legend">روی هر قسمتِ چرخ بزن تا سبز یا غیرسبز شود.</p>';
        h += K.dm('P=\\dfrac{' + k + '}{' + n + '}' + (k > 0 && g > 1 ? '=' + ps : ''));
        h += '<div class="opts p7-ops"><button type="button" class="btn" data-clr="1">بازنشانی</button></div>';
        if (ok) { h += '<div class="fb ok">' + ms.win(k) + '</div><div class="opts p7-pair"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (m < MS.length - 1 ? 'ماموریت بعدی' : 'شروع بازی') + '</button></div>'; }
        else { h += '<p class="legend">' + ms.hint(k) + '</p>'; }
        return h;
      }
      function paintPlay() {
        var h = '<p class="ask"><b>دور ' + fa(ri + 1) + ' از ' + fa(ROUNDS) + ':</b> پیش از چرخش شرط ببند؛ چرخ روی سبز می‌ایستد یا روی غیرسبز؟</p>', c, w, pc, msg;
        h += wheelBox(rd.sel, rd.n, false);
        h += '<p class="legend">' + fa(rd.k) + ' قسمت سبز و ' + fa(rd.n - rd.k) + ' قسمت غیرسبز، از ' + fa(rd.n) + ' قسمتِ هم‌اندازه</p>';
        if (!res) {
          h += '<div class="opts p7-ops"><button type="button" class="btn" data-bet="1"' + (busy ? ' disabled' : '') + '>شرط روی سبز</button><button type="button" class="btn" data-bet="0"' + (busy ? ' disabled' : '') + '>شرط روی غیرسبز</button></div>';
        } else {
          c = res.bet ? rd.k : rd.n - rd.k; w = res.win; pc = c / rd.n;
          msg = pc === 0.5 ? 'هر دو انتخاب شانسِ برابر داشتند؛ نتیجه فقط تصادف بود.'
            : pc > 0.5 ? (w ? 'انتخابِ خوبی بود و نتیجه هم به نفعت شد.' : 'انتخابت درست بود، اما احتمالِ بالا یعنی «محتمل‌تر»، نه «قطعی». این‌بار تصادف به ضرر تو شد.')
              : (w ? 'این‌بار شانس آوردی؛ احتمالِ انتخابت کمتر از نصف بود و در دورهای زیاد بیشتر می‌بازی.' : 'انتخابت شانسِ کمی داشت؛ سمتِ دیگر محتمل‌تر بود.');
          h += '<div class="fb' + (pc > 0.5 ? ' ok' : pc < 0.5 ? ' bad' : '') + '"><b>چرخ روی ' + (res.g ? 'سبز' : 'غیرسبز') + ' ایستاد؛ ' + (w ? 'بردی.' : 'باختی.') + '</b> شانسِ انتخابت ' + M(frU(c, rd.n)) + ' بود. ' + msg + '</div>';
          h += '<div class="opts p7-pair"><button type="button" class="btn primary" data-next="1" data-scroll>' + (ri < ROUNDS - 1 ? 'دور بعد' : 'نتیجهٔ بازی') + '</button></div>';
        }
        h += '<p class="legend">امتیاز: ' + fa(wins) + ' برد از ' + fa(ri + (res ? 1 : 0)) + ' دور</p>';
        return h;
      }
      function paintEnd() {
        return '<div class="fb ok"><b>' + fa(wins) + ' بار از ' + fa(ROUNDS) + ' دور بردی.</b> ' + fa(smart) + ' بار روی سمتی شرط بستی که شانسش دست‌کم نصف بود.</div>' +
          '<p>انتخابِ درست، برد را تضمین نکرد و گاهی انتخابِ ضعیف هم برد؛ چون چرخش <b>تصادفی</b> است. اما کسی که همیشه روی سمتِ بزرگ‌تر شرط ببندد، در دورهای زیاد بیشتر می‌برد. احتمال دقیقاً همین را می‌سنجد: نه «چه می‌شود»، بلکه «چقدر محتمل است». این موضوع را در پرتاب‌های زیاد، در بخش ' + fa(4) + ' هم می‌بینی.</p>' +
          '<div class="opts p7-pair"><button type="button" class="btn primary" data-again="1" data-scroll>دوباره بازی کن</button></div>';
      }
      function paint() {
        var body = phase === 0 ? paintBuild() : phase === 1 ? paintPlay() : paintEnd(), h, f;
        h = tabs() + body;
        host.innerHTML = rr(h);
        if (refocus >= 0) { f = host.querySelector('.seg[data-i="' + refocus + '"]'); if (f && f.focus) { f.focus({ preventScroll: true }); } refocus = -1; }
      }
      function toggle(i) { if (phase === 0 && i >= 0 && i < n) { sel[i] = !sel[i]; refocus = i; paint(); } }
      host.addEventListener('click', function (e) {
        if (busy) { return; }
        var sg = e.target.closest('.seg'), b = e.target.closest('button'), i;
        if (sg) { toggle(+sg.getAttribute('data-i')); return; }
        if (!b || b.disabled) { return; }
        if (b.dataset.tab) { if (+b.dataset.tab === 0) { phase = 0; } else if (phase === 0) { startGame(); } paint(); }
        else if (b.dataset.t) { n = Math.max(2, Math.min(MAXN, n + +b.dataset.t)); for (i = n; i < MAXN; i++) { sel[i] = false; } rot = 0; paint(); }
        else if (b.dataset.k) {
          if (+b.dataset.k > 0) { for (i = 0; i < n; i++) { if (!sel[i]) { sel[i] = true; break; } } }
          else { for (i = n - 1; i >= 0; i--) { if (sel[i]) { sel[i] = false; break; } } }
          paint();
        }
        else if (b.dataset.clr) { n = 6; for (i = 0; i < MAXN; i++) { sel[i] = false; } rot = 0; paint(); }
        else if (b.dataset.nx) { if (m < MS.length - 1) { m++; } else { bdone = true; startGame(); } paint(); }
        else if (b.dataset.bet) {
          var bet = +b.dataset.bet, r = R(0, rd.n - 1), a = 360 / rd.n, tgt = -(r + 0.5) * a, d = (((tgt - rot) % 360) + 360) % 360, w = host.querySelector('#wh'), bs = host.querySelectorAll('[data-bet]'), q;
          rot = rot + 360 * 3 + d; busy = true;
          for (q = 0; q < bs.length; q++) { bs[q].disabled = true; }
          w.style.transition = 'transform 1.5s cubic-bezier(.15,.7,.2,1)'; w.style.transform = 'rotate(' + rot + 'deg)';
          setTimeout(function () {
            var g = rd.sel[r], win = (g ? 1 : 0) === bet, c = bet ? rd.k : rd.n - rd.k;
            busy = false; res = { bet: bet, g: g, win: win }; if (win) { wins++; } if (2 * c >= rd.n) { smart++; } paint();
          }, 1600);
        }
        else if (b.dataset.next) { ri++; if (ri >= ROUNDS) { phase = 2; } else { newRound(); } paint(); }
        else if (b.dataset.again) { phase = 1; ri = 0; wins = 0; smart = 0; newRound(); paint(); }
      });
      host.addEventListener('keydown', function (e) {
        var sg = e.target.closest && e.target.closest('.seg');
        if (sg && !busy && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(+sg.getAttribute('data-i')); }
      });
      paint();
    };

    /* ---- پرتاب سکه: نسبت رو در درازمدت ---- */
    K.coinSim = function (host) {
      var flips = [], last = null;
      function add(c) { var i; for (i = 0; i < c; i++) { last = Math.random() < 0.5 ? 1 : 0; flips.push(last); } }
      function paint() {
        var n = flips.length, up = flips.filter(function (x) { return x; }).length, W = 330, H = 150, L = 34, Rr = 10, Tp = 10, B = 24, N = Math.max(20, n), x = function (i) { return L + (i / N) * (W - L - Rr); }, y = function (p) { return Tp + (1 - p) * (H - Tp - B); }, s, pts = [], run = 0, i, h;
        s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:420px;display:block;margin:6px auto;direction:ltr" aria-hidden="true"><rect x="' + L + '" y="' + Tp + '" width="' + (W - L - Rr) + '" height="' + (H - Tp - B) + '" fill="#fff" stroke="#14213d" stroke-width="1.5"/>';
        [0, 0.5, 1].forEach(function (p) { s += '<line x1="' + L + '" y1="' + y(p) + '" x2="' + (W - Rr) + '" y2="' + y(p) + '" stroke="' + (p === 0.5 ? '#d6457a' : '#d5dde8') + '" stroke-width="' + (p === 0.5 ? 2 : 1) + '" ' + (p === 0.5 ? 'stroke-dasharray="6 4"' : '') + '/><text x="' + (L - 5) + '" y="' + (y(p) + 4) + '" text-anchor="end" font-size="12" font-family="Tahoma" fill="#14213d">' + fa(p === 0.5 ? '0.5' : p) + '</text>'; });
        for (i = 0; i < n; i++) { run += flips[i]; pts.push(x(i + 1).toFixed(1) + ',' + y(run / (i + 1)).toFixed(1)); }
        if (n) { s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0e8f7e" stroke-width="1.8" stroke-linejoin="round"/><circle cx="' + x(n) + '" cy="' + y(up / n) + '" r="4.5" fill="#ffc233" stroke="#14213d" stroke-width="2"/>'; }
        s += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#5a6a85">تعداد پرتاب‌ها: ' + fa(n) + '</text></svg>';
        h = '<div class="opts p7-ops"><button type="button" class="btn" data-c="1">۱ پرتاب</button><button type="button" class="btn" data-c="10">۱۰ پرتاب</button><button type="button" class="btn" data-c="100">۱۰۰ پرتاب</button><button type="button" class="btn" data-clr="1">بازنشانی</button></div>' + s;
        h += '<div class="nleq vd sm"><i class="a">' + (n ? 'رو: ' + fa(up) : 'رو: ۰') + '</i><i class="m">' + (n ? 'پشت: ' + fa(n - up) : 'پشت: ۰') + '</i></div>';
        h += '<p class="legend" style="font-size:.92rem;color:var(--ink)">' + (n ? 'نسبت «رو» تا اینجا: ' + M('\\dfrac{' + up + '}{' + n + '}=' + nf(up / n)) + (last === null ? '' : ' — آخرین پرتاب: ' + (last ? 'رو' : 'پشت')) : 'چند بار سکه بینداز و ببین نسبت «رو» به کجا نزدیک می‌شود.') + '</p>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) { return; } if (b.dataset.c) { add(+b.dataset.c); if (flips.length > 600) { flips = flips.slice(0, 600); } paint(); } else if (b.dataset.clr) { flips = []; last = null; paint(); } });
      paint();
    };

    /* ================= تولید سؤال ================= */
    var CN = ['قرمز', 'آبی', 'سبز', 'زرد'];
    function mkOpts(correct, wrongs) {   // correct/wrongs: {t(tex), m}
      var list = uniqBy([{ t: correct.t, ok: 1, m: '' }].concat(wrongs.map(function (w) { return { t: w.t, ok: 0, m: w.m }; })), function (x) { return x.t; }), w = shuffle(list.slice(1)).slice(0, 3);
      return shuffle([list[0]].concat(w).map(function (z) { return { h: M(z.t), ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
    }
    function genB1() {   // مهره‌ها از روی شکل
      var cs = shuffle(CN.slice()).slice(0, 3), cnt = cs.map(function () { return R(1, 6); }), tot = cnt.reduce(function (a, b) { return a + b; }), ti = R(0, 2), x = cnt[ti], list = cs.map(function (c, i) { return { c: c, n: cnt[i] }; });
      return {
        ask: 'در کیسه‌ای مهره‌های زیر هم‌اندازه و هم‌جنس‌اند. یک مهره را بدون نگاه‌کردن بیرون می‌آوریم. احتمال اینکه ' + cs[ti] + ' باشد چقدر است؟', fig: marbles(list), cq: '', cls: 'm2',
        opts: mkOpts({ t: fr(x, tot) }, [{ t: fr(x, tot - x), m: 'مخرج باید تعداد کلِ مهره‌ها باشد، نه تعداد مهره‌های «غیر ' + cs[ti] + '».' }, { t: '\\dfrac{1}{3}', m: 'فقط به تعداد رنگ‌ها نگاه کرده‌ای؛ مهره‌ها هم‌تعداد نیستند.' }, { t: frU(1, tot), m: 'در صورت باید تعداد مهره‌های ' + cs[ti] + ' بیاید، نه ۱.' }, { t: fr(tot - x, tot), m: 'این احتمالِ «' + cs[ti] + ' نبودن» است.' }, { t: frU(x, tot + 1), m: 'تعداد کلِ مهره‌ها را درست نشمرده‌ای.' }]),
        expl: function () { return '<p>تعداد مهره‌های ' + cs[ti] + ': ' + M(String(x)) + '. تعداد کل مهره‌ها: ' + M(cnt.join('+') + '=' + tot) + '.</p>' + K.dm('P=\\dfrac{' + x + '}{' + tot + '}' + (gcd(x, tot) > 1 ? '=' + fr(x, tot) : '')); }
      };
    }
    function genB2() {   // تاس، سکه، بلیت
      var t = R(0, 3), ev, fav, tot, ask, desc;
      if (t === 0) { tot = 6; var T0 = [{ n: 'زوج', f: [2, 4, 6] }, { n: 'اول', f: [2, 3, 5] }, { n: 'مضرب ۳', f: [3, 6] }, { n: 'فرد', f: [1, 3, 5] }, { n: 'بزرگ‌تر از ۴', f: [5, 6] }, { n: 'کوچک‌تر از ۳', f: [1, 2] }]; ev = pick(T0); fav = ev.f; ask = 'یک تاس سالم پرتاب می‌شود. احتمال اینکه عددِ رو شده «' + ev.n + '» باشد چقدر است؟'; desc = 'حالت‌های مطلوب: ' + M(fav.join(',\\ ')) + ' (' + M(String(fav.length)) + ' حالت از ' + M('6') + ' حالت).'; }
      else if (t === 1) { tot = 20; var T1 = [{ n: 'مضرب ۵', f: [5, 10, 15, 20] }, { n: 'مضرب ۴', f: [4, 8, 12, 16, 20] }, { n: 'عددی بزرگ‌تر از ۱۶', f: [17, 18, 19, 20] }, { n: 'مضرب ۱۰', f: [10, 20] }]; ev = pick(T1); fav = ev.f; ask = 'روی ' + fa(20) + ' بلیت عددهای ' + fa(1) + ' تا ' + fa(20) + ' نوشته شده است. یک بلیت را تصادفی برمی‌داریم. احتمال اینکه عدد آن «' + ev.n + '» باشد چقدر است؟'; desc = 'حالت‌های مطلوب: ' + M(fav.join(',\\ ')) + ' (' + M(String(fav.length)) + ' حالت از ' + M('20') + ' حالت).'; }
      else if (t === 2) { tot = R(5, 12); var r = R(1, tot - 1); fav = new Array(r); ask = 'در یک جعبه ' + fa(r) + ' توپ سفید و ' + fa(tot - r) + ' توپ سیاه (هم‌اندازه) هست. یک توپ را تصادفی بیرون می‌آوریم. احتمال سفید بودنش چقدر است؟'; desc = 'تعداد توپ‌های سفید: ' + M(String(r)) + '، تعداد کل: ' + M(r + '+' + (tot - r) + '=' + tot) + '.'; }
      else { tot = 52; ask = 'یک دسته کارت ' + fa(10) + 'تایی با شماره‌های ' + fa(1) + ' تا ' + fa(10) + ' داریم. یکی را تصادفی برمی‌داریم. احتمال اینکه شمارهٔ آن زوج باشد چقدر است؟'; tot = 10; fav = [2, 4, 6, 8, 10]; desc = 'حالت‌های مطلوب: ' + M('2,\\ 4,\\ 6,\\ 8,\\ 10') + ' (' + M('5') + ' حالت از ' + M('10') + ' حالت).'; }
      var x = fav.length;
      return {
        ask: ask, fig: '', cq: '', cls: 'm2',
        opts: mkOpts({ t: fr(x, tot) }, [{ t: fr(x, tot - x), m: 'مخرج باید تعداد همهٔ حالت‌ها باشد.' }, { t: frU(1, tot), m: 'صورت باید تعداد حالت‌های مطلوب باشد، نه ۱.' }, { t: fr(tot - x, tot), m: 'این احتمالِ پیشامدِ مخالف است.' }, { t: frU(x, tot + 1), m: 'تعداد کلِ حالت‌ها را درست نشمرده‌ای.' }]),
        expl: function () { return '<p>' + desc + '</p>' + K.dm('P=\\dfrac{' + x + '}{' + tot + '}' + (gcd(x, tot) > 1 ? '=' + fr(x, tot) : '')); }
      };
    }
    function genB3() {   // ناممکن / قطعی / محتمل‌تر
      var t = R(0, 2);
      if (t === 0) {
        var A = [{ n: 'عددِ رو شده ۷ باشد', p: 0 }, { n: 'عددِ رو شده کمتر از ۷ باشد', p: 1 }, { n: 'عددِ رو شده بیشتر از ۶ باشد', p: 0 }, { n: 'عددِ رو شده از ۱ تا ۶ باشد', p: 1 }], a = pick(A);
        return { ask: 'یک تاس سالم پرتاب می‌شود. احتمال اینکه «' + a.n + '» چقدر است؟', fig: '', cq: '', cls: 'm3', opts: [{ h: M('0'), ok: a.p === 0, m: 'این پیشامد در تاس همیشه رخ می‌دهد؛ پس احتمالش ۱ است.' }, { h: M('\\dfrac{1}{6}'), ok: false, m: 'یک حالتِ مطلوب نداریم؛ یا هیچ‌کدام یا همهٔ حالت‌ها مطلوب‌اند.' }, { h: M('1'), ok: a.p === 1, m: 'این پیشامد هیچ‌وقت رخ نمی‌دهد؛ پس احتمالش ۰ است.' }], expl: function () { return '<p>' + (a.p ? 'هر شش وجه تاس این پیشامد را برآورده می‌کنند: ' : 'هیچ‌یک از شش وجه تاس این پیشامد را برآورده نمی‌کنند: ') + M(a.p ? '\\dfrac{6}{6}=1' : '\\dfrac{0}{6}=0') + '.</p>'; } };
      }
      if (t === 1) {
        var n1 = R(1, 4), d1 = R(n1 + 1, 8), n2, d2; do { n2 = R(1, 5); d2 = R(n2 + 1, 9); } while (n1 * d2 === n2 * d1);
        var cmpv = n1 * d2 > n2 * d1 ? 0 : 1;
        return { ask: 'احتمال پیشامد الف برابر ' + M(frU(n1, d1)) + ' و احتمال پیشامد ب برابر ' + M(frU(n2, d2)) + ' است. کدام پیشامد محتمل‌تر است؟', fig: '', cq: '', cls: 'm3', opts: [{ h: 'الف', ok: cmpv === 0, m: 'دو کسر را با تبدیل به اعشار یا مخرج مشترک مقایسه کن.' }, { h: 'ب', ok: cmpv === 1, m: 'دو کسر را با تبدیل به اعشار یا مخرج مشترک مقایسه کن.' }, { h: 'برابرند', ok: false, m: 'این دو کسر برابر نیستند.' }], expl: function () { return '<p>احتمال بزرگ‌تر یعنی پیشامد محتمل‌تر. دو کسر را مقایسه می‌کنیم:</p>' + K.dm(frU(n1, d1) + '=' + nf(n1 / d1) + '\\qquad' + frU(n2, d2) + '=' + nf(n2 / d2)) + '<p>پس پیشامد ' + (cmpv ? 'ب' : 'الف') + ' محتمل‌تر است.</p>'; } };
      }
      var B = [{ t: '\\dfrac{3}{4}', ok: 1 }, { t: '1.2', ok: 0, m: 'احتمال هیچ‌وقت از ۱ بیشتر نمی‌شود.' }, { t: '-0.3', ok: 0, m: 'احتمال هیچ‌وقت منفی نمی‌شود.' }, { t: '\\dfrac{7}{5}', ok: 0, m: 'این کسر از ۱ بزرگ‌تر است و احتمال نمی‌تواند باشد.' }];
      return { ask: 'کدام عدد می‌تواند احتمالِ یک پیشامد باشد؟', fig: '', cq: '', cls: 'm2', opts: shuffle(B.map(function (z) { return { h: M(z.t), ok: !!z.ok, m: z.m || '' }; })), expl: function () { return '<p>احتمال همیشه بین ' + M('0') + ' و ' + M('1') + ' است (خودِ ' + M('0') + ' و ' + M('1') + ' هم ممکن‌اند).</p>' + pbar([{ p: 0.75, h: M('\\dfrac{3}{4}'), c: HX[0] }]); } };
    }
    var TFP = [
      { h: 'اگر یک تاس سالم را ' + M('6') + ' بار انداخته باشیم و ' + M('6') + ' نیامده باشد، بار هفتم حتماً ' + M('6') + ' می‌آید.', ok: 0, e: '<p>تاس «حافظه» ندارد؛ در هر پرتاب احتمال ' + M('\\dfrac{1}{6}') + ' است.</p>' },
      { h: 'احتمال زوج آمدن یک تاس سالم ' + M('\\dfrac{1}{2}') + ' است.', ok: 1, e: '<p>سه حالت مطلوب ' + M('\\{2,4,6\\}') + ' از شش حالت: ' + M('\\dfrac{3}{6}=\\dfrac{1}{2}') + '.</p>' },
      { h: 'در کیسه‌ای با ' + M('3') + ' مهرهٔ قرمز و ' + M('1') + ' مهرهٔ آبی، احتمال بیرون‌آمدن آبی ' + M('\\dfrac{1}{2}') + ' است، چون دو رنگ داریم.', ok: 0, e: '<p>مهره‌ها چهارتا هستند و یکی آبی است: ' + M('\\dfrac{1}{4}') + '. تعداد رنگ‌ها مهم نیست؛ تعداد مهره‌ها مهم است.</p>' },
      { h: 'احتمال یک پیشامد می‌تواند ' + M('1.2') + ' باشد.', ok: 0, e: '<p>احتمال همیشه بین ' + M('0') + ' و ' + M('1') + ' است.</p>' },
      { h: 'احتمال پیشامدی که حتماً رخ می‌دهد برابر ' + M('1') + ' است.', ok: 1, e: '<p>همهٔ حالت‌ها مطلوب‌اند: ' + M('\\dfrac{n}{n}=1') + '.</p>' },
      { h: 'احتمال پیشامدی که هرگز رخ نمی‌دهد برابر ' + M('0') + ' است.', ok: 1, e: '<p>حالت مطلوبی نداریم: ' + M('\\dfrac{0}{n}=0') + '.</p>' },
      { h: 'چون یک تیم فقط دو حالتِ «می‌برد» یا «می‌بازد» دارد، احتمال بردنش همیشه ' + M('\\dfrac{1}{2}') + ' است.', ok: 0, e: '<p>فرمول فقط وقتی کار می‌کند که حالت‌ها «هم‌شانس» باشند؛ توانایی دو تیم می‌تواند فرق کند.</p>' },
      { h: 'اگر ' + M('\\dfrac{3}{8}') + ' و ' + M('\\dfrac{2}{5}') + ' احتمال دو پیشامد باشند، پیشامد دوم محتمل‌تر است.', ok: 1, e: '<p>' + M('0.375\\lt0.4') + '؛ احتمال بزرگ‌تر یعنی محتمل‌تر.</p>' },
      { h: 'اگر یک سکهٔ سالم را ' + M('1000') + ' بار بیندازیم، تقریباً نیمی از آن‌ها «رو» می‌آید.', ok: 1, e: '<p>در پرتاب‌های زیاد، نسبت «رو» به ' + M('\\dfrac{1}{2}') + ' نزدیک می‌شود (نه اینکه دقیقاً نصف شود).</p>' },
      { h: 'اگر دو چرخ شانس یکی با ' + M('4') + ' قسمت مساوی و دیگری با ' + M('4') + ' قسمت نامساوی داشته باشیم، فرمول «مطلوب ÷ کل» برای هر دو درست است.', ok: 0, e: '<p>این فرمول فقط وقتی کار می‌کند که حالت‌ها هم‌شانس باشند؛ قسمت‌های نامساوی هم‌شانس نیستند.</p>' }
    ];

    var EX = [
      { title: 'مثال اول: تاس', q: 'یک تاس سالم را می‌اندازیم. احتمال اینکه عدد رو شده بزرگ‌تر از ' + M('4') + ' باشد چقدر است؟', lines: ['@همهٔ حالت‌های ممکن (کل):', '\\{1,2,3,4,5,6\\}\\ \\Rightarrow\\ 6', '@حالت‌های مطلوب (بزرگ‌تر از ' + fa(4) + '):', '\\{5,6\\}\\ \\Rightarrow\\ 2', '@مطلوب ÷ کل، و ساده‌کردن:', 'P=\\dfrac{2}{6}=\\dfrac{1}{3}'], note: 'وجه‌های تاس هم‌شانس‌اند؛ پس فرمول درست کار می‌کند.' },
      { title: 'مثال دوم: بلیت‌ها', q: 'روی ' + fa(20) + ' بلیت عددهای ' + fa(1) + ' تا ' + fa(20) + ' نوشته شده. یک بلیت را تصادفی برمی‌داریم. احتمال اینکه عددش مضرب ' + M('5') + ' باشد چقدر است؟', lines: ['@همهٔ بلیت‌ها (کل):', '20', '@مضرب‌های ' + fa(5) + ' \u202B(مطلوب)\u202C:', '\\{5,10,15,20\\}\\ \\Rightarrow\\ 4', '@مطلوب ÷ کل، و ساده‌کردن:', 'P=\\dfrac{4}{20}=\\dfrac{1}{5}'], note: 'هر بلیت یک حالتِ هم‌شانس است.' },
      { title: 'مثال سوم: کدام محتمل‌تر است؟', q: 'احتمال پیشامد الف ' + M('\\dfrac{3}{8}') + ' و پیشامد ب ' + M('\\dfrac{2}{5}') + ' است. کدام محتمل‌تر است؟', lines: ['@هر کسر را به اعشار تبدیل می‌کنیم:', '\\dfrac{3}{8}=0.375', '\\dfrac{2}{5}=0.4', '@مقایسه:', '0.375\\ \\lt\\ 0.4'], note: 'احتمالِ بزرگ‌تر یعنی محتمل‌تر؛ پس پیشامد ب محتمل‌تر است.' }
    ];

    return {
      html: function () {
        var dice = function (set, fill) { var h = '<div style="text-align:center;direction:ltr">', i; for (i = 1; i <= 6; i++) { h += dieFace(i, 44, set.indexOf(i) > -1 ? fill : '#fff'); } return h + '</div>'; };
        return [
          '<div class="lesson-bridge"><span class="lesson-bridge-title">از کسر تا شانس</span><p>تا اینجا کسر را برای نشان‌دادن بخشی از یک کل به‌کار برده‌ای؛ مثلاً ' + M('\\dfrac{3}{6}') + ' یعنی سه قسمت از شش قسمت. در این درس همین کسر ابزاری برای اندازه‌گیری «شانس» می‌شود: عددی که نشان می‌دهد رخ‌دادن یک اتفاق چقدر محتمل است.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>حالت‌ها را بشمار</span><i aria-hidden="true">←</i><span>مطلوب ÷ کل</span><i aria-hidden="true">←</i><span>هم‌شانس؟</span><i aria-hidden="true">←</i><span>از صفر تا یک</span></div></div>',
          K.sn('۱', 'شانس را بشمار'),
          '<p>فرض کن در یک بازی، برای شروع باید عدد <b>زوج</b> بیاوری. تاسِ سالم را بالا می‌اندازی. هنوز نمی‌دانی چه عددی می‌آید؛ شاید ' + M('5') + '، شاید ' + M('2') + '. تاس شش وجه دارد و هر کدام ممکن است رو بیاید؛ اما فقط سه وجه به نفع توست: ' + M('2') + ' و ' + M('4') + ' و ' + M('6') + '.</p>',
          dice([2, 4, 6], '#7fd0c3'),
          '<p style="text-align:center;font-size:.85rem">وجه‌های رنگی به نفع توست؛ وجه‌های سفید نه.</p>',
          '<p>به نظرت شانس شروع‌کردنت چقدر است: کم، نصف، یا زیاد؟ پیش از جواب‌دادن، هر بخشِ این بازی را اسم‌گذاری کنیم؛ چون ریاضی برای هر بخش یک واژه دارد:</p>',
          K.tbl(['در بازی', 'اصطلاح', 'معنا'], [
            ['تاس را می‌اندازی.', '<b>آزمایش تصادفی</b>', 'کاری که نتیجه‌اش را پیش از انجام‌دادن نمی‌دانیم، اما نتیجه‌های ممکنش را می‌شناسیم.'],
            ['شش وجهِ تاس، یعنی از ' + M('1') + ' تا ' + M('6') + '.', '<b>حالت‌های ممکن</b>', 'همهٔ نتیجه‌های ممکنِ آزمایش (در درس بعد «فضای نمونه» نامیده می‌شود).'],
            ['«عدد زوج بیاید».', '<b>پیشامد</b>', 'رخدادی که دنبالش هستیم.'],
            ['وجه‌های ' + M('2') + ' و ' + M('4') + ' و ' + M('6') + '.', '<b>حالت‌های مطلوب</b>', 'حالت‌های ممکنی که پیشامد را برآورده می‌کنند.']
          ]),
          '<p>حالا می‌توان شانس را با شمردن به عدد تبدیل کرد:</p>',
          cards3([{ c: 'r3', h: M('3'), t: 'حالت مطلوب: ۲ و ۴ و ۶' }, { c: 'n', h: M('6'), t: 'همهٔ حالت‌های ممکن: ۱ تا ۶' }, { c: 'p', h: M('\\dfrac{3}{6}=\\dfrac{1}{2}'), t: 'سهمِ حالت‌های مطلوب از کل' }]),
          '<p>یعنی از هر ' + M('6') + ' حالتِ ممکن، ' + M('3') + ' تا به نفع توست؛ نصفِ حالت‌ها. به این «سهم» می‌گوییم <b>احتمال</b>. پس همیشه دو چیز را می‌شماریم و بر هم تقسیم می‌کنیم:</p>',
          K.box('note', 'احتمال در حالت‌های هم‌شانس', '<p>احتمال یک پیشامد = تعداد حالت‌های مطلوب ÷ تعداد همهٔ حالت‌های ممکن</p><p>حرف <b>P</b> از واژهٔ انگلیسی probability \u202B(احتمال)\u202C آمده است.</p>' + K.dm('P=\\dfrac{3}{6}=\\dfrac{1}{2}')),
          '<p>کسر ' + M('\\dfrac{3}{6}') + ' را می‌توان ساده کرد؛ احتمال را معمولاً به‌صورت کسر ساده‌شده می‌نویسیم.</p><p>حالا خودت چرخ بساز: روی قسمت‌های چرخ بزن تا سبز یا غیرسبز شوند (یا از دکمه‌های + و − کمک بگیر). بعد از دو ماموریت، بازی شرط‌بندی روی چرخ شروع می‌شود:</p><div class="cover p7-act" id="pw" style="animation:none"></div>',
          K.box('note', 'نتیجه', '<p>شانس سبز آمدن به <b>سهمِ</b> قسمت‌های سبز از کل چرخ بستگی دارد، نه به تعداد قسمت‌ها و نه به جای آن‌ها (چون همهٔ قسمت‌ها هم‌اندازه‌اند). ' + M('\\dfrac{1}{2}') + '، ' + M('\\dfrac{3}{6}') + ' و ' + M('\\dfrac{4}{8}') + ' همگی نصفِ چرخ‌اند و شانس یکسانی دارند.</p><p>احتمالِ بزرگ‌تر یعنی «محتمل‌تر»، نه «قطعی»: ممکن است روی سمتِ محتمل‌تر شرط ببندی و ببازی، اما در دورهای زیاد بیشتر می‌بری.</p>'),

          K.sn('۲', 'هم‌شانس یعنی چه؟'),
          '<p>فرمول «مطلوب ÷ کل» یک شرط دارد: همهٔ حالت‌های ممکن باید <b>هم‌شانس</b> باشند.</p>',
          K.box('note', 'ولی هم‌شانس یعنی چه؟', '<p>حالت‌ها هم‌شانس‌اند، وقتی هیچ‌کدام بر دیگری برتری نداشته باشد؛ یعنی هر کدام به یک اندازه امکان رخ‌دادن داشته باشد.</p><p>برای آزمودن بپرس: آیا چیزی هست که یکی از حالت‌ها را بیشتر از بقیه شانس بدهد؟ (مثلاً بزرگ‌تر بودن، سنگین‌تر بودن یا تعداد بیشتر.) اگر نه، هم‌شانس‌اند.</p><p>مثالِ غیرهم‌شانس: کیسه‌ای که یک توپِ درشت و پنج مهرهٔ ریز دارد. اگر بدون نگاه‌کردن یک چیز از کیسه برداری، برداشتنِ توپِ درشت آسان‌تر است؛ پس «بزرگ‌تر بودن» به آن برتری داده و حالت‌ها هم‌شانس نیستند. تاسی که یک طرفش سنگین‌تر است هم همین‌طور است: بیشتر روی همان وجه می‌نشیند.</p>' + '<svg viewBox="0 0 200 100" style="max-width:240px;display:block;margin:6px auto" aria-hidden="true"><rect x="2" y="2" width="196" height="96" rx="14" fill="#f3f6fa" stroke="#14213d" stroke-width="2.5"/>' + [[26, 32], [52, 66], [78, 30], [104, 64], [110, 28]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#4c5fd5" stroke="#14213d" stroke-width="2"/>'; }).join('') + '<circle cx="152" cy="50" r="30" fill="#d6457a" stroke="#14213d" stroke-width="2"/></svg>'),
          '<p>چرا این شرط لازم است؟ چون هر حالت فقط یک بار شمرده می‌شود. اگر یک حالت شانس بیشتری داشته باشد، یک‌بار شمرده شدنش او را درست نشان نمی‌دهد و نسبتِ به‌دست‌آمده با واقعیت نمی‌خواند.</p>',
          '<p>در یک تاس سالم، شش وجه کاملاً یکسان‌اند و هیچ وجهی برتری ندارد؛ پس شش حالتِ هم‌شانس داریم. در کیسهٔ زیر هم، مهره‌ها هم‌اندازه و هم‌جنس‌اند:</p>',
          marbles([{ c: 'قرمز', n: 3 }, { c: 'آبی', n: 5 }, { c: 'سبز', n: 2 }]),
          '<p>بدون نگاه‌کردن یک مهره از کیسه برمی‌داری. هر مهره به یک اندازه شانسِ برداشته‌شدن دارد؛ پس ' + M('10') + ' نتیجهٔ ممکن و هم‌شانس داریم (هر مهره یک حالت است). ' + M('5') + ' تا از این ' + M('10') + ' مهره آبی‌اند، پس ' + M('5') + ' حالتِ مطلوب داریم:</p>', K.dm('P=\\dfrac{5}{10}=\\dfrac{1}{2}'),
          '<p>اما «رنگ‌ها» هم‌شانس نیستند: آبی ' + M('5') + ' مهره دارد و سبز فقط ' + M('2') + '، پس برداشتن آبی محتمل‌تر است. اگر به‌جای مهره‌ها رنگ‌ها را بشماری، به ' + M('\\dfrac{1}{3}') + ' می‌رسی که نادرست است.</p>',
          K.box('err', '⚠ خطای رایج: «دو حالت دارد، پس نصف‌نصف است»', '<p>دو حالت داشتن به معنای نصف‌نصف بودن نیست؛ فرمول فقط وقتی کار می‌کند که حالت‌ها هم‌شانس باشند. هر دو چرخ زیر فقط «سبز» و «غیرسبز» دارند:</p>' + '<div class="figs"><figure><div class="wheelw" style="width:150px"><i class="ptr"></i>' + wheelSVG([1, 1], ['#7fd0c3', '#fde7ef']) + '</div><figcaption>دو قسمتِ مساوی: ' + M('P=\\dfrac{1}{2}') + '</figcaption></figure><figure><div class="wheelw" style="width:150px"><i class="ptr"></i>' + wheelSVG([3, 1], ['#7fd0c3', '#fde7ef']) + '</div><figcaption>دو قسمتِ نامساوی: ' + M('P=\\dfrac{3}{4}') + ' (نه ' + M('\\dfrac{1}{2}') + ')</figcaption></figure></div><p>در چرخ دوم سبز سه‌چهارم چرخ را گرفته است. اگر چرخ را به ' + M('4') + ' قسمتِ هم‌اندازه بشکنیم، ' + M('3') + ' قسمت سبز می‌شود.</p>'),

          K.sn('۳', 'صفر، یک و بین آن‌ها'),
          '<p>احتمال همیشه عددی بین ' + M('0') + ' و ' + M('1') + ' است. اگر پیشامد هرگز رخ ندهد، احتمالش ' + M('0') + ' و اگر حتماً رخ بدهد، احتمالش ' + M('1') + ' است. روی تاس سالم (بالای هر نقطه، پیشامد و زیر نوار، احتمالش نوشته شده است):</p>',
          pbar([{ p: 0, h: '\u202Bعدد ' + M('7') + '\u202C', c: HX[1] }, { p: 0.5, h: 'زوج', c: HX[4] }, { p: 1, h: '\u202Bکمتر از ' + M('7') + '\u202C', c: HX[0] }]),
          cards3([{ c: 'n', h: M('P=0'), t: 'ناممکن: مثلاً عدد رو شده ۷ باشد' }, { c: 'r3', h: M('P=\\dfrac{1}{2}'), t: 'نصف‌نصف: مثلاً زوج بودن' }, { c: 'p', h: M('P=1'), t: 'قطعی: مثلاً عدد رو شده کمتر از ۷ باشد' }]),
          K.box('err', '⚠ خطای رایج', '<p>عددهایی مثل ' + M('1.2') + ' ، ' + M('\\dfrac{7}{5}') + ' یا ' + M('-0.3') + ' هرگز احتمال نیستند: احتمال نه منفی می‌شود و نه از ' + M('1') + ' بیشتر.</p>'),

          K.sn('۴', 'احتمال در درازمدت'),
          '<p>یک سکهٔ سالم را بالا می‌اندازیم. سکه دو رو دارد، «رو» و «پشت»، و هیچ‌کدام برتری ندارد؛ پس دو حالتِ هم‌شانس داریم و احتمالِ «رو» آمدن ' + M('\\dfrac{1}{2}') + ' است.</p><p>اما این عدد دقیقاً یعنی چه؟ اگر سکه را ' + M('10') + ' بار بیندازیم، آیا حتماً ' + M('5') + ' بار «رو» می‌آید؟ نه؛ ممکن است ' + M('7') + ' بار رو بیاید یا فقط ' + M('3') + ' بار. احتمالِ «رو» همیشه ' + M('\\dfrac{1}{2}') + ' است، اما اگر تعداد «رو»ها را بر تعداد پرتاب‌ها تقسیم کنیم، در چند پرتاب اول این نسبت می‌تواند با ' + M('\\dfrac{1}{2}') + ' خیلی فرق کند. هرچه پرتاب‌ها بیشتر شوند، این نسبت به ' + M('\\dfrac{1}{2}') + ' نزدیک‌تر می‌شود.</p><p><b>امتحان کن:</b> هر چند بار که دوست داری سکه بینداز و به منحنیِ سبز (نسبتِ «رو» تا اینجا) نگاه کن: چقدر از خط چینِ صورتی، یعنی ' + M('\\dfrac{1}{2}') + '، فاصله دارد؟ این فاصله وقتی پرتاب‌ها کم‌اند و وقتی زیاد می‌شوند چه فرقی می‌کند؟ با «بازنشانی» از اول شروع کن و دوباره بسنج.</p><div class="cover p7-act" id="cs" style="animation:none"></div>',
          K.box('note', 'نتیجه', '<p>در چند پرتابِ اول، نسبتِ «رو» ممکن است از ' + M('\\dfrac{1}{2}') + ' دور باشد؛ مثلاً اگر از ' + M('4') + ' پرتاب، ' + M('3') + ' بار «رو» بیاید، نسبت ' + M('\\dfrac{3}{4}') + ' است. هرچه پرتاب‌ها بیشتر شوند، این نسبت به ' + M('\\dfrac{1}{2}') + ' نزدیک‌تر می‌شود. احتمال فقط می‌گوید در درازمدت چه انتظاری داشته باشیم، نه اینکه پرتابِ بعدی چه می‌شود.</p>'),
          K.box('err', '⚠ خطای رایج: «پنج بار رو آمد، پس این‌بار پشت می‌آید»', '<p>سکه و تاس حافظه ندارند. حتی اگر پنج بار پشت‌سرهم «رو» آمده باشد، شانسِ «رو» آمدنِ پرتابِ ششم باز هم ' + M('\\dfrac{1}{2}') + ' است؛ پرتابِ قبلی روی پرتابِ بعدی اثری ندارد.</p><p>پس چرا نسبتِ «رو» در درازمدت به ' + M('\\dfrac{1}{2}') + ' نزدیک می‌شود؟ چون سکه چیزی را جبران نمی‌کند؛ پرتاب‌های تازه آن‌قدر زیاد می‌شوند که آن پنج «رو»ِ اول در میانشان کم‌اثر می‌شود.</p>'),

          K.sn('۵', 'مسئله‌های کامل'),
          K.exampleSteps.html('p1-ex', EX, 'حل کامل مثال‌ها', 'سه مسئله، یک روش'),

          K.sn('۶', 'کارت مرجع'),
          refs([{ c: 'r1', t: 'احتمال', r: 'مطلوب ÷ کل (در حالت هم‌شانس).', e: 'P=\\dfrac{3}{6}=\\dfrac{1}{2}' }, { c: 'r2', t: 'هم‌شانس', r: 'تعداد حالت‌ها را بشمار، نه تعداد رنگ‌ها را.', e: '\\dfrac{5}{10}' }, { c: 'r3', t: 'ناممکن و قطعی', r: 'ناممکن ۰ و قطعی ۱.', e: '0\\le P\\le1' }, { c: 'r4', t: 'درازمدت', r: 'نسبت به احتمال نزدیک می‌شود.', e: '\\dfrac{\\text{رو}}{n}\\to\\dfrac{1}{2}'.replace('\\text{رو}', 'k') }, { c: 'r1', t: 'ساده‌کردن', r: 'احتمال را به کسر ساده بنویس.', e: '\\dfrac{4}{20}=\\dfrac{1}{5}' }, { c: 'r3', t: 'مقایسه', r: 'احتمال بزرگ‌تر یعنی محتمل‌تر.', e: '0.4\\gt0.375' }]),

          K.sn('۷', 'شانس‌سنج'),
          '<p>هر مرحله دو سؤال دارد. بعد از هر پاسخ، دلیلش را می‌بینی.</p><div class="cover p7-act" id="ss" style="animation:none"></div>',
          K.sn('۸', 'درست یا نادرست؟'),
          '<p>شش جمله را بسنج. به تله‌ها دقت کن.</p><div class="cover p7-act" id="tf" style="animation:none"></div>',
          K.sn('۹', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover p7-act" id="fn" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>احتمال یک پیشامد را در حالت هم‌شانس با «مطلوب ÷ کل» حساب کنی و ساده بنویسی.</li><li>تشخیص بدهی کِی حالت‌ها هم‌شانس نیستند و فرمول جواب نمی‌دهد.</li><li>بدانی احتمال بین $0$ و $1$ است و ناممکن و قطعی را بشناسی.</li><li>احتمال‌ها را با هم مقایسه کنی.</li><li>معنی احتمال در پرتاب‌های زیاد را بفهمی.</li></ul>`)
        ].join('');
      },
      init: function (panel) {
        K.probWheel(panel.querySelector('#pw')); K.coinSim(panel.querySelector('#cs')); K.exampleSteps.bind('p1-ex', EX);
        var GS = [genB1, genB2, genB3];
        H.stages(panel.querySelector('#ss'), {
          names: ['شمردن از روی شکل', 'تاس، سکه و بلیت', 'ناممکن، قطعی و مقایسه'],
          make: function (si) { var q = GS[si](); return { ask: q.ask, fig: q.fig, cq: q.cq, cont: 'mc ' + (q.cls || 'm2'), opts: q.opts, expl: q.expl }; }
        });
        H.tf(panel.querySelector('#tf'), TFP);
        H.final(panel.querySelector('#fn'), [genB1, genB2, genB2, genB3, genB3]);
      }
    };

  }
};
