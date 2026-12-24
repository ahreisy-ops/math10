/* درس مهارت N04 — مقایسه و مرتب‌کردن اعداد (فصل ۱) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.N04 = { css: true,
  calc: true,   /* منطق محاسبه در N04.calc.js (window.CALC.N04) */
  needs: ['utils', 'kit', 'slotfill'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, shuffle = _u.shuffle;
    var K = Object.create(K0), H = K0.lk(K);
    var CL = H.CL;   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس
    var refs = H.refs;  /* ابزارهای مشترک: lessonkit.js */

    /* ================= مدل عدد و ابزارهای مشترک ================= */
    var gcd = H.gcd;
    var C = window.CALC.N04({ R: R, shuffle: shuffle, gcd: gcd });   /* فقط نمایش اینجا؛ محاسبه در N04.calc.js */
    var lcm = C.lcm, cmp = C.cmp, dec = C.dec, fra = C.fra, neg = C.neg, dexp = C.dexp, PIS = C.PIS, pickN = C.pickN, genDD = C.genDD, genFD = C.genFD, genFF = C.genFF, setLad = C.setLad, genIneq = C.genIneq;
    var SG = function (c) { return c < 0 ? '\\lt' : c > 0 ? '\\gt' : '='; };
    var tex = function (x) { return x.s !== undefined ? x.s : (x.n < 0 ? '-' : '') + '\\dfrac{' + abs(x.n) + '}{' + x.d + '}'; };
    var dtx = function (x, pl) { return x.s !== undefined ? x.s : dexp(x, pl || 4).tex; };
    var lab = function (v, p) { var s = String(+abs(v).toFixed(p === undefined ? 4 : p)); return (v < 0 && +s !== 0 ? '\u2212' : '') + fa(s); };
    var AL = H.AL;
    var KC = ['a', 'm', 'n', 'b'];
    /* دوئل: دو عدد کنار هم؛ حکم: رابطهٔ نهایی. رنگ هر عدد در کل مثال یکسان می‌ماند */
    var duel = function (a, b, w) { return '<div class="nleq duel"><i class="dpill is-accent">$' + a + '$</i><span class="or">' + (w || 'یا') + '</span><i class="dpill is-pink">$' + b + '$</i></div>'; };
    var verdict = H.verdict;
    var vd2 = function (a, s, b) { return verdict([['a', a], ['b', s], ['m', b]]); };
    var chainV = function (L, s) { var o = []; L.forEach(function (x, i) { if (i) { o.push(['b', s || '\\lt']); } o.push(['n', tex(x)]); }); return verdict(o); };

    /* ---- ریل رقم‌ها: رقم‌ها را زیر هم می‌گذارد و اولین رقم متفاوت را با انیمیشن پیدا می‌کند ---- */
    var PLACES = ['دهم', 'صدم', 'هزارم', 'ده‌هزارم', 'صدهزارم', 'میلیونیم', 'ده‌میلیونیم', 'صدمیلیونیم'];
    function scan(list, labels, o) {
      o = o || {};
      var P = list.map(function (s) { var p = s.split('.'); return { s: s, i: p[0], f: p[1] || '' }; }), mf, mi, col = -2, k, win = -1, best = -1, h, cls, ci;
      mf = Math.max.apply(null, P.map(function (x) { return x.f.length; })); mi = Math.max.apply(null, P.map(function (x) { return x.i.length; }));
      P.forEach(function (x) { x.ip = new Array(mi - x.i.length + 1).join('0') + x.i; x.fp = x.f + new Array(mf - x.f.length + 1).join('0'); });
      if (P.some(function (x) { return x.ip !== P[0].ip; })) { col = -1; }
      else { for (k = 0; k < mf; k++) { if (P.some(function (x) { return x.fp.charAt(k) !== P[0].fp.charAt(k); })) { col = k; break; } } }
      if (col !== -2) { P.forEach(function (x, i) { var v = col === -1 ? +x.ip : +x.fp.charAt(col); if (v > best) { best = v; win = i; } }); }
      h = '<div class="scw dm"><div class="scan' + (o.go ? ' go' : '') + '" style="grid-template-columns:auto auto 10px repeat(' + mf + ',auto)"><span></span><span class="ph' + (col === -1 ? ' dc' : '') + '">بخش صحیح</span><span></span>';
      for (k = 0; k < mf; k++) { h += '<span class="ph' + (col === k ? ' dc' : '') + '">' + PLACES[k] + '</span>'; }
      P.forEach(function (x, r) {
        h += '<span class="rl"><i class="k' + r + '">' + '$' + (labels && labels[r] ? labels[r] : x.s) + '$' + '</i></span>';
        cls = col === -1 ? 'dc' + (r === win ? ' w' : '') : 'q'; h += '<span class="t ' + cls + '" style="--i:0">' + x.i + '</span><span class="pt">.</span>';
        for (k = 0; k < mf; k++) {
          cls = col === -2 || k < col ? 'q' : k === col ? 'dc' + (r === win ? ' w' : '') : 'af';
          h += '<span class="t ' + cls + (k >= x.f.length ? ' pd' : '') + '" style="--i:' + (k + 1) + '">' + x.fp.charAt(k) + '</span>';
        }
      });
      h += '</div><div class="sccap"><button type="button" class="rp" aria-label="دوباره">↻</button><span>' + (col === -2 ? 'همهٔ رقم‌ها یکی است' : 'اولین تفاوت: ' + (col === -1 ? 'بخش صحیح' : 'رقم ' + PLACES[col])) + '</span></div></div>';
      return { html: h, col: col, place: col === -1 ? 'بخش صحیح' : col >= 0 ? 'رقم ' + PLACES[col] : '', win: win };
    }
    function armScans(root) {
      var els = [].slice.call(root.querySelectorAll('.scan:not(.go)')), io;
      if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('go'); }); return; }
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } }); }, { threshold: 0.6 });
      els.forEach(function (e) { io.observe(e); });
    }
    function wireReplay(root) {
      root.addEventListener('click', function (e) {
        var b = e.target.closest('.rp'), sc; if (!b) { return; }
        sc = b.closest('.scw').querySelector('.scan'); sc.classList.remove('go'); void sc.offsetWidth; sc.classList.add('go');
      });
    }

    /* ================= محور HTML ================= */
    /* o: {min,max,ticks:[{v,t,mn,z}], hits:[v...], hw, cls}؛ marks: [{v,c,h,lv,gh,id}] */
    function axisHTML(o, marks) {
      var sp = o.max - o.min, pc = function (v) { return (v - o.min) / sp * 100; }, h = '<div class="lv ' + (o.cls || '') + (o.feedback ? ' has-feedback' : '') + '"><i class="ax"></i>';
      (o.ticks || []).forEach(function (t) { h += '<i class="tk' + (t.mn ? ' mn' : '') + (t.z ? ' z' : '') + '" style="left:' + pc(t.v) + '%"></i>' + (t.t ? '<span class="tn" dir="ltr" style="left:' + pc(t.v) + '%">' + t.t + '</span>' : ''); });
      (o.hits || []).forEach(function (v) { h += '<b class="hit" data-v="' + v + '" data-label="' + lab(v, 1) + '" style="left:' + (pc(v) - 50 * o.hw / sp) + '%;width:' + (100 * o.hw / sp) + '%"></b>'; });
      (marks || []).forEach(function (m, i) {
        var hs = m.lv ? 82 : 14, d = m.id !== undefined ? ' data-m="' + m.id + '"' : '';
        if (m.lv && m.h) { h += '<i class="stem"' + d + ' style="left:' + pc(m.v) + '%;height:' + (hs + 4) + 'px"></i>'; }
        h += '<i class="dot' + (m.gh ? ' gh' : '') + '"' + d + ' style="left:' + pc(m.v) + '%;--c:' + m.c + '"></i>';
        if (m.h) {
          /* برچسبِ کوتاه کمی بالاتر از محور؛ برچسبِ ساقه‌دار با ساقهٔ بلندتر */
          h += '<span class="tip' + (m.tipCls ? ' ' + m.tipCls : '') + '"' + d + (m.revealIdx !== undefined ? ' data-reveal="' + m.revealIdx + '"' : '') + ' style="left:' + pc(m.v) + '%;bottom:' + (58 + hs - 10) + 'px">' + m.h + '</span>';
        }
        if (m.result) {
          if (o.feedback) {
            h += '<span class="mark-result below" style="left:' + pc(m.v) + '%;color:' + (m.result === 'ok' ? '#198754' : '#c53030') + '">' + (m.result === 'ok' ? '✓' : '✗') + '</span>';
          } else {
            h += '<span class="mark-result" style="left:' + pc(m.v) + '%;bottom:' + (55 + hs - 10 + 35) + 'px;color:' + (m.result === 'ok' ? '#198754' : '#c53030') + '">' + (m.result === 'ok' ? '✓' : '✗') + '</span>';
          }
        }
        if (m.arrowFrom !== undefined && m.arrowTo !== undefined) {
          h += '<span class="lv-arr ' + (m.result === 'ok' || m.arrowOk ? 'ok' : 'bad') + '" data-arr-from="' + pc(m.arrowFrom) + '" data-arr-to="' + pc(m.arrowTo) + '" style="left:' + pc(m.arrowFrom) + '%"></span>';
        }
      });
      return h + '</div>';
    }
    /* محور ثابت بزرگ‌نمایی‌شده */
    K.zoom = function (lo, hi, tks, pts, cap) {
      return '<div class="nl">' + axisHTML({ min: lo, max: hi, ticks: tks.map(function (v) { return { v: v, t: lab(v) }; }) }, pts.map(function (p) { return { v: p.v, h: p.h, c: p.c, lv: p.lv }; })) + (cap ? '<p class="legend">' + cap + '</p>' : '') + '</div>';
    };
    /* دماسنج ثابت */
    K.thermo = function () {
      var top = 10, h = 12, y = function (v) { return 20 + (4 - v) * 20; }, s = '', v;
      s += '<line x1="90" y1="14" x2="90" y2="' + (y(-8) + 8) + '" stroke="#14213d" stroke-width="2.5"/><path d="M84 20 L90 8 L96 20" fill="#14213d"/>';
      for (v = 4; v >= -8; v -= 2) { s += '<line x1="84" y1="' + y(v) + '" x2="96" y2="' + y(v) + '" stroke="#14213d" stroke-width="2"/><text x="72" y="' + (y(v) + 5) + '" text-anchor="end" font-size="14" font-family="Vazirmatn" fill="#14213d">' + lab(v, 0) + '</text>'; }
      s += '<line x1="84" y1="' + y(0) + '" x2="150" y2="' + y(0) + '" stroke="#aab4c4" stroke-width="1.5" stroke-dasharray="4 3"/>';
      s += '<circle cx="90" cy="' + y(-2) + '" r="8" fill="#0e8f7e" stroke="#14213d" stroke-width="2.5"/><text x="108" y="' + (y(-2) + 5) + '" font-size="15" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + MathLite.rtl('شهر اول: ' + MathLite.ltr(lab(-2, 0) + '°')) + '</text>';
      s += '<circle cx="90" cy="' + y(-5) + '" r="8" fill="#d6457a" stroke="#14213d" stroke-width="2.5"/><text x="108" y="' + (y(-5) + 5) + '" font-size="15" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + MathLite.rtl('شهر دوم: ' + MathLite.ltr(lab(-5, 0) + '°')) + '</text>';
      s += '<path d="M200 ' + (y(-5) - 6) + ' L200 ' + (y(-2) + 8) + '" stroke="#0e8f7e" stroke-width="3" fill="none"/><path d="M193 ' + (y(-2) + 14) + ' L200 ' + (y(-2) + 2) + ' L207 ' + (y(-2) + 14) + '" fill="#0e8f7e"/><text x="214" y="' + ((y(-2) + y(-5)) / 2 + 4) + '" font-size="13" font-family="Vazirmatn" fill="#0e8f7e">گرم‌تر</text>';
      return '<div class="figs one"><figure><svg viewBox="0 0 290 ' + (y(-8) + 20) + '" aria-hidden="true">' + s + '</svg><figcaption>روی دماسنج هر چه بالاتر برویم عدد بزرگ‌تر است؛ $-2$ بالاتر از $-5$ قرار دارد.</figcaption></figure></div>';
    };
    /* نوارهای مخرج مشترک: دو کسر را روی یک نوار با تکه‌های هم‌اندازه نشان می‌دهد */
    K.bars = function (a, b) {
      var L = lcm(a.d, b.d), W = 288, w = W / L, n1 = a.n * L / a.d, n2 = b.n * L / b.d, s = '', r, i, rows = [[a, n1, '#7fd0c3', 14], [b, n2, '#f2a6c0', 78]];
      rows.forEach(function (rw) {
        var x = rw[0], nn = rw[1], y = rw[3], step = L / x.d;
        s += '<text x="0" y="' + (y - 4) + '" font-size="13" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + MathLite.rtl(fa(nn) + ' از ' + fa(L) + ' قسمت') + '</text>';
        s += '<rect x="2" y="' + y + '" width="' + (nn * w) + '" height="38" fill="' + rw[2] + '"/>';
        for (i = 0; i <= L; i++) { s += '<line x1="' + (2 + i * w) + '" y1="' + y + '" x2="' + (2 + i * w) + '" y2="' + (y + 38) + '" stroke="#14213d" stroke-width="' + (i % step === 0 ? 2.6 : 1) + '" ' + (i % step === 0 ? '' : 'stroke-opacity=".45"') + '/>'; }
        s += '<rect x="2" y="' + y + '" width="' + W + '" height="38" fill="none" stroke="#14213d" stroke-width="2.5"/>';
      });
      return '<div class="figs one"><figure><svg viewBox="0 0 296 130" aria-hidden="true">' + s + '</svg><figcaption>خط‌های پررنگ، تقسیم‌بندی اصلی است. با تکه‌های ' + '$' + '\\dfrac{1}{' + L + '}' + '$' + ' هر دو نوار را می‌شمریم: ' + '$' + (tex(a) + '=\\dfrac{' + n1 + '}{' + L + '}') + '$' + ' و ' + '$' + (tex(b) + '=\\dfrac{' + n2 + '}{' + L + '}') + '$' + '</figcaption></figure></div>';
    };

    /* ---- محور مقایسهٔ دو عدد (بخش ۲) ---- */
    K.cmpLine = function (host) {
      var MIN = -6, MAX = 6, a = -2, b = -5, act = 0, ticks = [], hits = [], v;
      for (v = MIN; v <= MAX; v++) { ticks.push({ v: v, t: lab(v), z: v === 0 }); hits.push(v); }
      function paint() {
        var c = a === b ? 0 : a > b ? 1 : -1, h, why;
        h = '<div class="chips n04-compare" style="direction:rtl"><button type="button" class="chip' + (act === 0 ? ' on' : '') + '" data-a="0"><span style="color:var(--accent)">●</span> عدد اول</button><button type="button" class="chip' + (act === 1 ? ' on' : '') + '" data-a="1"><span style="color:var(--pink)">●</span> عدد دوم</button></div>';
        h += axisHTML({ min: MIN - .5, max: MAX + .5, ticks: ticks, hits: hits, hw: 1, cls: 'lo' }, [{ v: a, c: CL[0], h: '$' + a + '$', lv: 0 }, { v: b, c: CL[1], h: '$' + b + '$', lv: a === b ? 1 : 0 }]);
        why = c === 0 ? 'هر دو عدد روی یک نقطه‌اند؛ پس برابرند.' : '$' + (c > 0 ? a : b) + '$' + ' در سمت راستِ ' + '$' + (c > 0 ? b : a) + '$' + ' قرار دارد؛ پس ' + '$' + (c > 0 ? a : b) + '$' + ' بزرگ‌تر است.';
        h += vd2(String(a), SG(c), b < 0 ? String(b) : String(b)) + '<p class="legend" style="font-size:.95rem;color:var(--ink)">' + why + '</p><p class="legend">یکی از دو دکمه را انتخاب کن و روی عددی از محور بزن؛ نقطه‌اش همان‌جا می‌رود.</p>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var t = e.target.closest('.chip'), hit = e.target.closest('.hit');
        if (t) { act = +t.dataset.a; paint(); }
        else if (hit) { if (act === 0) { a = +hit.dataset.v; } else { b = +hit.dataset.v; } paint(); }
      }); paint();
    };

    /* ---- آینهٔ صفر: ترتیبِ اندازه‌ها در آینه برعکس می‌شود ---- */
    K.mirror = function (host) {
      var PR = [[fra(-3, 5), fra(-2, 3)], [fra(-1, 2), fra(-3, 4)], [dec('-0.4'), dec('-0.45')]], pi = 0, t = 0, ticks = [], k, v;
      for (k = 0; k <= 20; k++) { v = +((k - 10) / 10).toFixed(1); ticks.push({ v: v, mn: k % 5 !== 0, z: v === 0, t: k % 5 === 0 ? lab(v, 1) : '' }); }
      function build() {
        var P = PR[pi], marks = [], h, i;
        h = '<div class="chips" style="direction:ltr">' + PR.map(function (p, i) { return '<button type="button" class="chip' + (i === pi ? ' on' : '') + '" data-p="' + i + '">' + '$' + (tex(p[0]) + '\\,,\\,' + tex(p[1])) + '$' + '</button>'; }).join('') + '</div>';
        P.forEach(function (x, i) { marks.push({ v: x.v, c: CL[i], h: '<span class="tg" data-t="n">' + '$' + tex(x) + '$' + '</span><span class="tg" data-t="p" hidden>' + '$' + tex(neg(x)) + '$' + '</span>', lv: i, id: i }); });
        h += axisHTML({ min: -1.05, max: 1.05, ticks: ticks, cls: 'fl' }, marks);
        h += '<div class="rng n04-mirror-slider" style="direction:ltr"><span>عددها</span><input type="range" style="direction:ltr" min="0" max="100" value="0" aria-label="آینه"><span>در آینه</span></div><div class="mrst"></div>';
        host.innerHTML = rr(h); upd();
      }
      function upd() {
        var P = PR[pi], sl = host.querySelector('input'), lv = host.querySelector('.lv'), sp = 2.1, i, x, st = host.querySelector('.mrst'), p;
        t = +sl.value / 100;
        P.forEach(function (n, i) {
          x = n.v * (1 - 2 * t); p = (x + 1.05) / sp * 100;
          host.querySelectorAll('[data-m="' + i + '"]').forEach(function (e) { e.style.left = p + '%'; });
          host.querySelectorAll('[data-m="' + i + '"] .tg').forEach(function (e) { e.hidden = (e.dataset.t === 'p') !== (t > 0.5); });
        });
        if (t < 0.03) { st.innerHTML = rr('<p class="legend" style="color:var(--ink)">عددها: ' + '$' + (tex(P[1]) + '\\lt' + tex(P[0]) + ' ') + '$' + '</p>' + '<p class="legend">' + '$' + tex(P[1]) + '$' + ' سمت چپ‌تر است، پس کوچک‌تر است.</p>'); }
        else if (t > 0.97) { st.innerHTML = rr('<p class="legend" style="color:var(--ink)">در آینه، اندازه‌ها: ' + '$' + (tex(neg(P[0])) + '\\lt' + tex(neg(P[1]))) + '$' + '</p><p class="legend">ترتیب اندازه‌ها برعکسِ ترتیب خود عددها شد.</p>'); }
        else { st.innerHTML = '<p class="legend">اسلایدر را تا آخر بکش…</p>'; }
      }
      host.addEventListener('input', function (e) { if (e.target.matches('input')) { upd(); } });
      host.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) { pi = +c.dataset.p; build(); } });
      build();
    };

    /* ---- ذره‌بین π ---- */
    K.lens = function (host) {
      var PI = 3.14159265358979, LV = [[3.1, 3.2, 1], [3.14, 3.15, 2], [3.141, 3.142, 3], [3.1415, 3.1416, 4], [3.14159, 3.1416, 5]], CA = [3.14, 3.15, 3.1415, 3.1416], z = 2, out;
      host.innerHTML = '<div class="lz"></div><div class="rng sq"><span>کم</span><div class="mid graduated-range"><input type="range" min="1" max="5" step="1" value="2" aria-label="بزرگ‌نمایی"><div class="ticks graduated-ticks" aria-hidden="true">' + [1, 2, 3, 4, 5].map(function (x, i) { return '<span style="--gr-step:' + i + ';--gr-total:4"><i></i>' + rr('$' + String(x) + '$') + '</span>'; }).join('') + '</div></div><span>زیاد</span></div>';
      out = host.querySelector('.lz');
      function paint() {
        var w = LV[z - 1], lo = w[0], hi = w[1], d = w[2] + 1, ticks = [], marks = [], edges = '', i, st = (hi - lo) / 5, h, sh;
        for (i = 0; i <= 5; i++) { ticks.push({ v: lo + i * st, t: (i === 0 || i === 5 || i === 3) ? fa((lo + i * st).toFixed(d)) : '', mn: i !== 0 && i !== 5 }); }
        marks.push({ v: PI, c: CL[1], h: '$\\pi$', lv: 1, id: 'pi' });
        CA.forEach(function (c) {
          if ((String(c).split('.')[1] || '').length > z + 1) { return; }
          if (c >= lo - 1e-9 && c <= hi + 1e-9) { marks.push({ v: c, c: CL[0], h: '$' + String(c) + '$', lv: 0, id: 'c' + String(c).replace('.', '-') }); }
          else if (z <= 3) { edges += '<span class="edge" style="' + (c < lo ? 'left:-26px' : 'right:-26px') + '">' + (c < lo ? '◂ ' : '') + '$' + String(c) + '$' + (c > hi ? ' ▸' : '') + '</span>'; }
        });
        h = axisHTML({ min: lo, max: hi, ticks: ticks }, marks).replace('<i class="ax">', edges + '<i class="ax">');
        h += K.dm(String(lo) + '\\lt\\pi\\lt' + String(hi));
        sh = z >= 4 ? 'پنجره بسیار کوچک شد؛ $3.14$ و $3.15$ دیگر دیده نمی‌شوند، ولی π هنوز میان دو تقریب است و با هیچ‌کدام برابر نیست.' : 'هر بار پنجره ده برابر کوچک‌تر می‌شود. π همیشه جایی میان دو تقریب می‌ماند.';
        // FLIP: match each marker to its own previous position, not to the first dot.
        var previous = {};
        out.querySelectorAll('.dot[data-m],.tip[data-m],.stem[data-m]').forEach(function (el) {
          previous[el.dataset.m + ':' + (el.classList.contains('dot') ? 'dot' : 'tip')] = el.getBoundingClientRect().left;
        });
        out.innerHTML = rr(h + '<p class="legend">' + sh + '</p>');
        out.querySelectorAll('.dot[data-m],.tip[data-m],.stem[data-m]').forEach(function (el) {
          if (!el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
          var key = el.dataset.m + ':' + (el.classList.contains('dot') ? 'dot' : 'tip');
          var from = previous[key], to = el.getBoundingClientRect().left;
          if (from !== undefined) {
            el.animate([{ transform: 'translateX(calc(-50% + ' + (from - to) + 'px))', opacity: 0.7 },
            { transform: 'translateX(-50%)', opacity: 1 }],
              { duration: 1050, easing: 'cubic-bezier(.22,1,.36,1)' });
          } else {
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-in-out' });
          }
        });
      }
      host.addEventListener('input', function (e) { if (e.target.matches('input')) { z = +e.target.value; paint(); } });
      paint();
    };

    /* ---- تعامل ۲: محور زنده (جاگذاری تقریبی؛ دقت و مقیاس در درس N05) ---- */
    K.liveLine = function (host) {
      var SETS = [
        [{ t: '-\\dfrac{2}{3}', v: -2 / 3, a: '-0.666\\ldots' }, { t: '-0.5', v: -0.5, a: '-0.5' }, { t: '0', v: 0, a: '0' }, { t: '\\dfrac{3}{4}', v: 0.75, a: '0.75' }],
        [{ t: '-0.9', v: -0.9, a: '-0.9' }, { t: '-\\dfrac{3}{5}', v: -0.6, a: '-0.6' }, { t: '\\dfrac{1}{5}', v: 0.2, a: '0.2' }, { t: '\\dfrac{7}{10}', v: 0.7, a: '0.7' }],
        [{ t: '-\\dfrac{4}{5}', v: -0.8, a: '-0.8' }, { t: '-0.3', v: -0.3, a: '-0.3' }, { t: '0', v: 0, a: '0' }, { t: '0.45', v: 0.45, a: '0.45' }]
      ], si = 0, S = SETS[0], pos, act, res, reveal, ticks = [], hits = [], k, v;
      for (k = 0; k <= 20; k++) { v = +((k - 10) / 10).toFixed(1); hits.push(v); ticks.push({ v: v, mn: k % 5 !== 0, z: v === 0, t: k % 5 === 0 ? lab(v, 1) : '' }); }
      function nearOk(p, target) { return abs(p - target) <= 0.1001; }
      function exactOk(p, target) { return abs(p - target) < 1e-9; }
      function reset() { S = SETS[si]; pos = [null, null, null, null]; act = 0; res = null; reveal = null; }
      function animateArrow() {
        var arr = host.querySelector('.lv-arr');
        if (!arr) { return; }
        var to = arr.getAttribute('data-arr-to');
        /* مکث کوتاه روی جای فعلی تا چشم موقعیت شروع را ببیند، بعد حرکت به جای درست */
        setTimeout(function () {
          requestAnimationFrame(function () { arr.style.left = to + '%'; });
        }, 380);
      }
      function paint() {
        var h = '<div class="chips">', marks = [], all = pos.every(function (p) { return p !== null; });
        S.forEach(function (it, i) {
          h += '<button type="button" class="chip' + (act === i ? ' on' : '') + (pos[i] !== null ? ' put' : '') + '" data-c="' + i + '">' + '$' + it.t + '$' + '</button>';
          if (pos[i] === null) { return; }
          var ok = nearOk(pos[i], it.v), exact = exactOk(pos[i], it.v), mark = { v: pos[i], c: CL[i], h: '$' + it.t + '$', lv: i % 2, result: res ? (ok ? 'ok' : 'bad') : null };
          if (res && !exact) {
            mark.revealIdx = i;
            if (reveal === i) {
              mark.tipCls = ok ? 'tip-ok' : 'tip-bad';
              mark.arrowFrom = pos[i];
              mark.arrowTo = it.v;
              mark.arrowOk = ok;
            }
          }
          marks.push(mark);
        });
        if (res) { S.forEach(function (it, i) { marks.push({ v: it.v, c: CL[i], gh: 1 }); }); }
        h += '</div>' + axisHTML({ min: -1.05, max: 1.05, ticks: ticks, hits: res ? [] : hits, hw: .1, feedback: !!res }, marks);
        if (res) {
          h += '<p class="legend">تیک سبز یا ضربدر قرمز زیر محور نتیجهٔ هر عدد را نشان می‌دهد. روی برچسب عدد بزن تا فلش جای دقیق را نشان دهد (برای جاگذاری دقیق لازم نیست).</p>' + res;
        } else {
          h += '<p class="legend">' + (act === null ? 'همهٔ عددها جا افتاده‌اند؛ می‌توانی یکی را دوباره انتخاب کنی و جایش را عوض کنی.' : 'عددِ زردشده را روی محور بگذار؛ جای تقریبی کافی است.') + '</p>';
        }
        h += '<div class="opts n4-act3"><button type="button" class="btn" data-go="1"' + (all ? '' : ' disabled') + '>بررسی ترتیب</button><button type="button" class="btn" data-clr="1">پاک‌کردن</button><button type="button" class="btn primary" data-nx="1" data-scroll=".chips" data-scroll-offset="100">مجموعهٔ دیگر</button></div>';
        host.innerHTML = rr(h);
        if (reveal !== null) { animateArrow(); }
      }
      function check() {
        var bad = [], order = S.map(function (x, i) { return i; }), tie = false, ok, m;
        S.forEach(function (it, i) { if (!nearOk(pos[i], it.v)) { bad.push(i); } });
        order.sort(function (x, y) { return S[x].v - S[y].v; });
        order.forEach(function (x, i) { if (i && !(pos[x] > pos[order[i - 1]])) { tie = true; } });
        ok = !bad.length && !tie;
        m = ok ? '<div class="fb ok"><b>درست است!</b> از چپ به راست، یعنی از کوچک به بزرگ:</div>' + chainV(order.map(function (x) { return { s: S[x].t }; })) :
          '<div class="fb bad">' + (bad.length ? 'این عددها جایشان کمی دور است: ' + bad.map(function (i) { return '$' + S[i].t + '$' + ' (تقریباً ' + '$' + S[i].a + '$' + ')'; }).join('، ') + '. ' : '') + (tie ? 'دو عدد را روی یک نقطه یا برعکسِ ترتیب‌شان گذاشته‌ای؛ عددِ بزرگ‌تر باید سمت راست باشد. ' : '') + 'روی برچسب هر عدد بزن تا جای دقیق را با فلش ببینی.</div>';
        res = m; act = null; reveal = null; paint();
      }
      host.addEventListener('click', function (e) {
        var tip = e.target.closest('.tip[data-reveal]'), c = e.target.closest('.chip'), hit = e.target.closest('.hit'), b = e.target.closest('button'), i;
        if (tip && res) {
          i = +tip.getAttribute('data-reveal');
          reveal = reveal === i ? null : i;
          paint();
          return;
        }
        if (c) { act = +c.dataset.c; res = null; reveal = null; paint(); }
        else if (hit) { if (act === null) { return; } pos[act] = +hit.dataset.v; res = null; reveal = null; act = null; for (i = 0; i < 4; i++) { if (pos[i] === null) { act = i; break; } } paint(); }
        else if (b && b.dataset.go) { check(); } else if (b && b.dataset.clr) { reset(); paint(); } else if (b && b.dataset.nx) { si = (si + 1) % SETS.length; reset(); paint(); }
      }); reset(); paint();
    };

    /* ================= تولید سؤال ================= */
    /* توضیح مرحله‌ای مقایسهٔ a و b (مثبت) */
    function explain(q) {
      var c = cmp(q.a, q.b), r, h = '', ta = tex(q.a), tb = tex(q.b), x, L, na, nb;
      if (q.kind === 'dd') {
        r = scan([q.a.s, q.b.s], null, { go: 1 }); h += '<p>رقم‌ها را از چپ به راست و هم‌جایگاه مقایسه می‌کنیم (رقم‌های کم‌رنگ، صفرهای اضافه‌اند):</p>' + r.html;
        if (c === 0) { h += '<p>صفرهای انتهایی مقدار را عوض نمی‌کنند؛ پس دو عدد برابرند.</p>'; }
      } else if (q.kind === 'fd') {
        x = dexp(q.f, 5); h += '<p>کسر را به اعشار تبدیل می‌کنیم (صورت تقسیم بر مخرج):</p>' + K.dm(tex(q.f) + '=' + x.tex);
        r = scan([x.s, q.d.s], [tex(q.f), q.d.s], { go: 1 }); if (q.a !== q.f) { r = scan([q.d.s, x.s], [q.d.s, tex(q.f)], { go: 1 }); } h += r.html;
      } else {
        L = lcm(q.a.d, q.b.d); na = q.a.n * L / q.a.d; nb = q.b.n * L / q.b.d;
        h += '<p>مخرج مشترک ' + fa(L) + ' را می‌گیریم:</p>' + AL([ta + '&=\\dfrac{' + na + '}{' + L + '}', tb + '&=\\dfrac{' + nb + '}{' + L + '}']) + '<p>مخرج‌ها برابر شد؛ صورت بزرگ‌تر یعنی کسر بزرگ‌تر.</p>';
      }
      return h + vd2(ta, SG(c), tb);
    }

    /* ---- تعامل ۳: کدام بزرگ‌تر است؟ (مرحله‌ای) ---- */
    K.cmpSteps = function (host) {
      var ST = [['دو عدد اعشاری', genDD], ['کسر و اعشاری', genFD], ['دو کسر', genFF]];
      H.stages(host, {
        names: ST.map(function (s) { return s[0]; }),
        make: function (si) {
          var q = ST[si][1](), c = cmp(q.a, q.b);
          return {
            ask: 'علامت درست را برای مقایسهٔ این دو عدد انتخاب کن:', cq: '$' + (tex(q.a) + '\\;\\square\\;' + tex(q.b)) + '$', cont: 'sgnrow', optCls: 'btn',
            opts: [-1, 0, 1].map(function (s) { return { h: '$' + SG(s) + '$', ok: s === c, m: q.kind === 'dd' ? (s === 0 ? 'این دو عدد برابر نیستند؛ فقط صفرِ انتهایی مقدار را عوض نمی‌کند.' : 'رقم‌ها را از چپ به راست و هم‌جایگاه مقایسه کن؛ تعداد رقم‌های اعشار تعیین‌کننده نیست.') : q.kind === 'fd' ? 'اول کسر را به اعشار تبدیل کن، بعد دو عدد اعشاری را مقایسه کن.' : 'مخرج‌ها فرق دارند؛ اول هم‌مخرج‌شان کن، بعد صورت‌ها را مقایسه کن.' }; }),
            expl: function () { return explain(q); }
          };
        },
        after: armScans
      });
      wireReplay(host);
    };

    /* ---- تعامل ۴: تلهٔ علامت منفی ---- */
    var zl = function (r) { return Math.floor(Math.min(r[0].v, r[1].v) * 10 - 1) / 10; };
    var zh = function (r) { return Math.min(0, Math.ceil(Math.max(r[0].v, r[1].v) * 10 + 1) / 10); };
    var zt = function (r) { var t = [], v; for (v = zl(r); v <= zh(r) + 1e-9; v += 0.1) { t.push(+v.toFixed(1)); } return t; };
    K.negTrap = function (host) {
      var rounds;
      function build() { rounds = C.negRounds(); ri = 0; pick = null; done = 0; answers = Array(rounds.length).fill(null); }
      H.final(host, [0, 1, 2, 3].map(function (i) {
        return function () {
          var r, bigger, lo, hi;
          if (i === 0) { build(); }
          r = rounds[i]; bigger = cmp(r[0], r[1]) > 0 ? 0 : 1; lo = abs(r[0].v) < abs(r[1].v) ? 0 : 1; hi = 1 - lo;
          return {
            ask: 'کدام عدد بزرگ‌تر است؟', cls: 'm2 n4-neg-choices',
            opts: shuffle([0, 1].map(function (k) { return { h: '$' + tex(r[k]) + '$', ok: k === bigger, m: 'این همان تله است: اندازهٔ ' + '$' + tex(r[hi]) + '$' + ' بزرگ‌تر است، ولی چون هر دو منفی‌اند ترتیب برعکس می‌شود.' }; }).concat(C.negDistract().map(function (p) { return { h: '$' + tex(fra(-(p[0] + p[1]), p[1])) + '$', ok: false, m: 'قدرمطلق این عدد از 1 بیشتر و خودش منفی است؛ پس از هر دو عدد دیگر کوچک‌تر است.' }; }))),
            expl: function () { return '<p>اندازه‌ها (بدون علامت):</p>' + AL([tex(neg(r[0])) + '&=' + dtx(neg(r[0])), tex(neg(r[1])) + '&=' + dtx(neg(r[1]))]) + '<p>اندازهٔ ' + '$' + tex(neg(r[lo])) + '$' + ' کوچک‌تر است؛ یعنی ' + '$' + tex(r[lo]) + '$' + ' به صفر نزدیک‌تر و در نتیجه بزرگ‌تر است:</p>' + vd2(tex(r[bigger]), '\\gt', tex(r[1 - bigger])) + K.zoom(zl(r), zh(r), zt(r), [{ v: r[lo].v, h: '$' + tex(r[lo]) + '$', c: CL[0], lv: 0 }, { v: r[hi].v, h: '$' + tex(r[hi]) + '$', c: CL[1], lv: 1 }], 'سمت راست‌تر، بزرگ‌تر است.'); }
          };
        };
      }));
    };

    /* ---- تعامل ۱: نردبان ترتیب ---- */
    K.ladder = function (host) {
      var level = 0, L, slots, sel, res;
      function start() { L = shuffle(setLad(level)); slots = L.map(function () { return null; }); sel = null; res = null; }
      function paint() {
        var h = '<div class="chips" style="direction:rtl"><button type="button" class="chip' + (!level ? ' on' : '') + '" data-lv="0">ساده</button><button type="button" class="chip' + (level ? ' on' : '') + '" data-lv="1">با عددهای منفی</button></div>', free = [], i;
        L.forEach(function (x, i) { if (slots.indexOf(i) < 0) { free.push(i); } });
        h += '<p class="ask">عددها را از کوچک‌ترین به بزرگ‌ترین بچین</p>' + SlotFill.html({
          cards: free.map(function (i) { return { k: i, h: '$' + tex(L[i]) + '$' }; }), empty: '<span class="legend">همهٔ کارت‌ها چیده شدند.</span>', sel: sel,
          slots: slots.map(function (s, k) { return { t: s, h: s !== null ? '$' + tex(L[s]) + '$' : '', n: fa(k + 1), cls: res ? (res[k] ? 'ok' : 'bd') : '' }; }),
          caps: ['◂ کوچک‌ترین', '<a href="#" data-resetlad="1">پاک‌کردن ترتیب</a>', 'بزرگ‌ترین ▸']
        });
        h += '<p class="legend">کارت‌ها را بکش و در خانه‌ها رها کن؛ یا یک کارت را انتخاب کن و روی خانهٔ دلخواه بزن. با زدن روی کارتِ چیده‌شده، آن را برگردان.</p>';
        if (res) { h += res.msg; }
        h += '<div class="opts"><button type="button" class="btn" data-go="1"' + (free.length || res ? ' disabled' : '') + '>بررسی</button><button type="button" class="btn primary" data-nw="1" data-scroll=".chips" data-scroll-offset="50">مجموعهٔ تازه</button></div>';
        host.innerHTML = rr(h);
        SlotFill.wire(host, {
          move: function (t, from, to) { if (SlotFill.place(slots, t, from, to)) { sel = null; res = null; paint(); } },
          pick: function (t) { sel = sel === t ? null : t; res = null; paint(); },
          slot: function (k) { if (SlotFill.tap(slots, sel, k)) { sel = null; res = null; } paint(); }
        });
      }
      function check() {
        var r = C.ladderCheck(L, slots), ok = r.ok, all = r.all, asc = r.asc;
        ok.msg = all ? '<div class="fb ok"><b>درست چیدی!</b></div><div class="ex">' + chainV(asc) + '</div>' :
          '<div class="fb bad">خانه‌های قرمز جابه‌جا هستند. همه را به اعشار ببر و مقایسه کن:</div><div class="ex">' + AL(asc.map(function (x) { return tex(x) + '&=' + dtx(x); })) + '<p>ترتیب درست:</p>' + chainV(asc) + '</div>';
        res = ok; paint();
      }
      host.addEventListener('click', function (e) {
        var c = e.target.closest('.chip'), b = e.target.closest('button'), resetLink = e.target.closest('[data-resetlad]');
        if (resetLink) { e.preventDefault(); slots = L.map(function () { return null; }); sel = null; res = null; paint(); return; }
        if (c && c.dataset.lv !== undefined) { level = +c.dataset.lv; start(); paint(); }
        else if (b && b.dataset.go) { check(); } else if (b && b.dataset.nw) { start(); paint(); }
      }); start(); paint();
    };

    /* ---- تعامل ۵: کدام عددها قبول‌اند؟ (≥، ≤ و نامساوی دوتایی) ---- */
    K.ineqPick = function (host) {
      var q, sel, done;
      function nw() { q = genIneq(); sel = q.vals.map(function () { return false; }); done = false; }
      function paint() {
        var h = '<p class="ask">کدام عددها در این شرط صدق می‌کنند؟</p><div class="cq">' + '$' + q.title + '$' + '</div><div class="pickr mc">', allok = true;
        q.vals.forEach(function (x, i) { var cls = done ? (x.ok ? ' right' : sel[i] ? ' wrong' : '') : sel[i] ? ' on' : ''; if (!!sel[i] !== x.ok) { allok = false; } h += '<button type="button" class="btn opt' + cls + '" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + '$' + 'x=' + x.t + '$' + '</button>'; });
        h += '</div>';
        if (done) {
          h += '<div class="fb ' + (allok ? 'ok' : 'bad') + '">' + (allok ? '<b>درست است!</b> همهٔ انتخاب‌هایت درست بود.' : 'بعضی انتخاب‌ها درست نبود. هر عدد را در شرط جایگذاری کن و ببین هر دو شرط برقرارند یا نه:') + '</div><div class="ex">' +
            q.vals.map(function (x) { return '<div class="irow"><span>' + '$' + 'x=' + x.t + '$' + '</span>' + x.e.map(function (r) { return '<span>' + '$' + r.t + '$' + ' ' + (r.ok ? '<b class="y">✓</b>' : '<b class="x">✗</b>') + '</span>'; }).join('') + '<span class="v ' + (x.ok ? 'y' : 'x') + '">' + (x.ok ? 'قبول' : 'رد') + '</span></div>'; }).join('') + '</div>';
        }
        h += '<div class="opts">' + (done ? '' : '<button type="button" class="btn" data-go="1">بررسی</button>') + '<button type="button" class="btn primary" data-nw="1" data-scroll>شرط جدید</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.i !== undefined) { sel[+b.dataset.i] = !sel[+b.dataset.i]; paint(); } else if (b.dataset.go) { done = true; paint(); } else if (b.dataset.nw) { nw(); paint(); }
      }); nw(); paint();
    };

    /* ---- آزمون پایانی (۵ سؤال چهارگزینه‌ای با عددهای تصادفی) ---- */
    var chain = function (L, s) { return L.map(tex).join(s || '\\lt '); };
    function qDec() {
      var d = C.decQ(), L = d.L, best = d.best, longest = d.longest;
      return {
        ask: 'کدام عدد از همه بزرگ‌تر است؟', cls: '', opts: L.map(function (x, k) { return { h: '$' + x.s + '$', ok: k === best, m: k === longest ? 'رقم‌های بیشتر، عدد را بزرگ‌تر نمی‌کند؛ از رقم دهم شروع کن.' : 'رقم‌ها را از چپ به راست مقایسه کن؛ اول رقم دهم.' }; }),
        expl: function () { return '<p>رقم‌ها را زیر هم می‌نویسیم:</p>' + scan(L.map(function (x) { return x.s; }), null, { go: 1 }).html + '<p>اولین ستونی که رقم‌ها در آن فرق دارند تصمیم می‌گیرد؛ بزرگ‌ترین عدد:</p>' + verdict([['a', L[best].s]]); }
      };
    }
    function qMix() {
      var q = genFD(), c = cmp(q.a, q.b);
      return {
        ask: 'کدام علامت درست است؟', cls: 'm3', cq: '$' + (tex(q.a) + '\\;\\square\\;' + tex(q.b)) + '$',
        opts: [-1, 0, 1].map(function (s) { return { h: '$' + SG(s) + '$', ok: s === c, m: s === 0 ? 'این دو عدد برابر نیستند؛ کسر را به اعشار تبدیل کن و مقایسه کن.' : 'کسر را به اعشار تبدیل کن، بعد دو عدد اعشاری را مقایسه کن.' }; }),
        expl: function () { return explain(q); }
      };
    }
    function qNeg() {
      var d = C.negQ(), L = d.L, mn = d.mn, mx = d.mx;
      return {
        ask: 'کدام عدد از همه کوچک‌تر است؟', cls: '', opts: L.map(function (x, k) { return { h: '$' + tex(x) + '$', ok: k === mn, m: k === mx ? 'این عدد از همه بزرگ‌تر است (به صفر نزدیک‌تر). در عددهای منفی، اندازهٔ بزرگ‌تر یعنی عدد کوچک‌تر.' : 'کوچک‌ترین عدد، بزرگ‌ترین اندازه را دارد؛ اندازه‌ها را مقایسه کن.' }; }),
        expl: function () { return '<p>همه را به اعشار تبدیل می‌کنیم:</p>' + AL(L.map(function (x) { return tex(x) + '&=' + dtx(x); })) + '<p>منفی‌ترین مقدار، همان است که از همه سمت چپ‌تر قرار می‌گیرد:</p>' + verdict([['m', tex(L[mn])]]); }
      };
    }
    function qPi() {
      var d = C.piQ(), c = d.c, r = d.r, n = d.n;
      return {
        ask: 'کدام رابطه درست است؟', cls: 'm1',
        opts: [-1, 0, 1].map(function (s) { return { h: '$' + '\\pi' + SG(s) + c + '$', ok: s === r, m: s === 0 ? '$' + c + '$' + ' فقط تقریبی از π است؛ π با هیچ عدد اعشاریِ پایان‌پذیری برابر نیست.' : 'رقم‌های π را تا اولین تفاوت با ' + '$' + c + '$' + ' مقایسه کن.' }; }),
        expl: function () { return '<p>رقم‌ها را تا اولین تفاوت مقایسه می‌کنیم:</p>' + scan([PIS.slice(0, 2 + n + 1), c], ['\\pi', c], { go: 1 }).html + vd2('\\pi', SG(r), c); }
      };
    }
    function qSort() {
      var d = C.sortQ(), L = d.L, asc = d.asc, MSG = { desc: 'این ترتیب نزولی است؛ سؤال ترتیب صعودی (از کوچک به بزرگ) خواسته.', abs: 'اندازه‌ها را مرتب کردی و علامت را نادیده گرفتی؛ عددِ منفی با اندازهٔ بزرگ‌تر، کوچک‌تر است.', swap: 'دو عددِ کنار هم جابه‌جا شده‌اند؛ مقدارشان را دقیق‌تر مقایسه کن.' };
      return {
        ask: 'عددهای زیر را از کوچک‌ترین به بزرگ‌ترین مرتب کن:', cls: 'm1', cq: '$' + L.map(tex).join(',\\quad ') + '$',
        opts: d.opts.map(function (o) { return { h: '$' + chain(o.L) + '$', ok: o.kind === 'asc', m: MSG[o.kind] }; }),
        expl: function () { return '<p>همه را به اعشار تبدیل می‌کنیم:</p>' + AL(L.map(function (x) { return tex(x) + '&=' + dtx(x); })) + '<p>ترتیب صعودی:</p>' + chainV(asc); }
      };
    }
    K.cmpFinal = function (host) {
      H.final(host, [qDec, qMix, qNeg, qPi, qSort].map(function (f) { return function () { var q = f(); q.opts = shuffle(q.opts); return q; }; }), armScans);
      wireReplay(host);
    };
    var cards3 = function (cells, cls) { return '<div class="sg ' + (cls || 'sg3') + '">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + '$' + c.h + '$' + '</b><span>' + c.t + '</span>' + (c.e ? '<span>' + '$' + c.e + '$' + '</span>' : '') + '</div>'; }).join('') + '</div>'; };

    return {
      html: function () {
        var T = String.raw, tm = '\\times';
        var C = function (n, d, k) { var c = '{\\color{crimson}\\scriptsize' + tm + k + '}'; return '\\frac{' + n + c + '}{' + d + c + '}'; };
        return [
          '<div class="lesson-bridge"><span class="lesson-bridge-title">شکل‌های متفاوت، یک خط‌کش مشترک</span><p>در درس تبدیل کسر، اعشار و درصد دیدی که یک مقدار می‌تواند شکل‌های گوناگونی داشته باشد. حالا پرسش تازه این است: وقتی شکل عددها متفاوت است، چطور بفهمیم کدام بزرگ‌تر است؟ روشی می‌خواهیم که برای عددهای مثبت و منفی هم کار کند.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>شناخت مقدار</span><i aria-hidden="true">←</i><span>مقایسهٔ عددها</span><i aria-hidden="true">←</i><span>شکل‌های متفاوت</span><i aria-hidden="true">←</i><span>مرتب‌سازی</span></div></div>',
          K.sn('1', 'بزرگ‌تر، کوچک‌تر یا مساوی؟'),
          '<p>هر دو عددی را که کنار هم بگذاری، فقط یکی از سه حالت رخ می‌دهد: اولی بزرگ‌تر است، دومی بزرگ‌تر است، یا هر دو برابرند. هر حالت علامتی دارد:</p>',
          cards3([{ c: 'p', h: '\\gt', t: 'بزرگ‌تر از', e: '8\\gt3' }, { c: 'n', h: '\\lt', t: 'کوچک‌تر از', e: '2\\lt6' }, { c: 'r3', h: '=', t: 'برابر با', e: '0.5=\\dfrac{1}{2}' }]),
          T`<p>دهانهٔ علامت همیشه به طرف عدد بزرگ‌تر باز است. مثلاً در $4\gt2$ دهانه به سمت 4 باز می‌شود.</p>`,
          T`<p>برای نمونه، دو لیوان آب داریم: یکی $0.7$ لیتر و دیگری $0.5$ لیتر. رقم دهمِ اولی بزرگ‌تر است (7 دهم در برابر 5 دهم)، پس:</p>`, vd2('0.7', '\\gt', '0.5'),
          K.box('note', 'نکته: شکل عدد مهم نیست، مقدارش مهم است', '<p>ممکن است دو عدد شکل‌های متفاوتی داشته باشند، اما برابر باشند:</p>' + K.dm('\\dfrac{1}{2}=0.5=0.50') + '<p>پس پیش از مقایسه، باید مطمئن شویم مقدار هر عدد را درست می‌فهمیم.</p>'),

          K.sn('2', 'محور اعداد: راست‌تر، بزرگ‌تر'),
          '<p>روی محور اعداد، هر چه به راست برویم عدد بزرگ‌تر می‌شود. دو نقطه را جابه‌جا کن و ببین رابطهٔ دو عدد چطور تغییر می‌کند:</p><div class="nl" id="cl"></div>',
          '<p>پس عددهای سمت راست بزرگ‌ترند. برای مثال:</p>', K.dm('-3\\lt-2\\lt-1\\lt0\\lt1\\lt2\\lt3'),
          '<p>از همین ترتیب سه نتیجه می‌گیریم:</p>',
          cards3([{ c: 'p', h: 'a\\gt0', t: 'هر عدد مثبت از صفر بزرگ‌تر است.' }, { c: 'n', h: 'a\\lt0', t: 'هر عدد منفی از صفر کوچک‌تر است.' }, { c: 'r3', h: '+\\gt-', t: 'هر عدد مثبت از هر عدد منفی بزرگ‌تر است.' }]),
          '<h4>چرا عددهای منفی گیج‌کننده‌اند؟</h4>',
          '<p>در عددهای مثبت، هر چه عدد از صفر دورتر باشد بزرگ‌تر است. اما در عددهای منفی برعکس است: هر چه از صفر دورتر شویم، عدد کوچک‌تر می‌شود. دمای هوا مثال خوبی است:</p>', K.thermo(),
          '<p>اگر دمای شهر اول $-2$ درجه و دمای شهر دوم $-5$ درجه باشد، شهر اول گرم‌تر است. به زبان ریاضی:</p>', vd2('-2', '\\gt', '-5'),
          K.box('note', 'قاعدهٔ مهم', '<p>از میان دو عدد منفی، عددی بزرگ‌تر است که به صفر نزدیک‌تر باشد.</p>'),

          K.sn('3', 'مقایسهٔ عددهای اعشاری'),
          '<p>مقایسهٔ اعشاری‌ها شبیه پیداکردن یک اسم در فرهنگ لغت است: از اولین حرف شروع می‌کنی و همان جا که دو کلمه فرق کردند، تصمیم می‌گیری. اینجا هم به‌جای حرف، رقم داریم:</p><ol><li>ابتدا بخش صحیح را مقایسه می‌کنیم.</li><li>اگر برابر بود، رقم دهم را مقایسه می‌کنیم.</li><li>اگر باز هم برابر بود، به رقم صدم می‌رویم و همین‌طور جلو می‌رویم.</li></ol>',
          '<h4>مثال اول</h4><p>کدام بزرگ‌تر است:</p>', duel('0.8', '0.65'),
          T`<p>$0.8$ را به شکل $0.80$ می‌نویسیم تا رقم‌ها هم‌جایگاه شوند. رقم‌ها را از چپ به راست می‌خوانیم:</p>`, scan(['0.80', '0.65']).html,
          '<p>بخش صحیح یکی است؛ اما رقم دهم 8 از 6 بزرگ‌تر است. پس:</p>', vd2('0.8', '\\gt', '0.65'),
          '<p>اضافه‌کردن صفر به انتهای قسمت اعشاری، مقدار عدد را عوض نمی‌کند.</p>',
          '<h4>مثال دوم</h4><p>کدام بزرگ‌تر است:</p>', duel('2.47', '2.5'),
          '<p>دومی را $2.50$ می‌نویسیم. دهم‌ها فرق دارند (5 در برابر 4) و همین‌جا تصمیم گرفته می‌شود:</p>', scan(['2.47', '2.50']).html, '<p>بنابراین:</p>', vd2('2.47', '\\lt', '2.5'),
          '<h4>مثال سوم</h4><p>کدام کوچک‌تر است:</p>', duel('0.405', '0.45'),
          '<p>دهم‌ها برابرند (هر دو 4)، پس به صدم‌ها می‌رویم:</p>', scan(['0.405', '0.450']).html, '<p>در رقم صدم، اولی 0 و دومی 5 دارد. پس عدد اول کوچک‌تر است:</p>', vd2('0.405', '\\lt', '0.45'),
          K.box('err', '⚠ خطای رایج', '<p>تعداد رقم‌های اعشار، بزرگی عدد را تعیین نمی‌کند. $0.9$ از $0.125$ بزرگ‌تر است، با اینکه دومی رقم‌های بیشتری دارد:</p>' + scan(['0.900', '0.125']).html),

          K.sn('4', 'کسر با اعشاری و کسر با کسر'),
          '<p>وقتی دو عدد شکل‌های متفاوتی دارند، باید هر دو را به یک «زبان» ببریم. دو راه داریم: هر دو را اعشاری کنیم، یا هر دو را کسر با مخرج مشترک.</p>',
          '<h4>روش اول: اعشاری کردن</h4><p>کسر را با تقسیم صورت بر مخرج به اعشار می‌بریم. کدام بزرگ‌تر است:</p>', duel('\\dfrac{3}{5}', '0.55'),
          '<p>می‌دانیم:</p>', K.dm('\\dfrac{3}{5}=3\\div5=0.6'), '<p>حالا دو عدد اعشاری را مقایسه می‌کنیم؛ دهم‌ها 6 و 5 هستند:</p>', vd2('\\dfrac{3}{5}', '\\gt', '0.55'),
          '<h4>روش دوم: مخرج مشترک</h4><p>مخرج مشترک را در درس کسرها دیدی. کدام بزرگ‌تر است:</p>', duel('\\dfrac{3}{4}', '\\dfrac{2}{3}'),
          '<p>مخرج مشترک $12$ را می‌گیریم؛ هر دو نوار را به $12$ تکهٔ هم‌اندازه تقسیم می‌کنیم:</p>', K.bars(fra(3, 4), fra(2, 3)),
          '<p><b>یادآوری:</b> در بخش پایانی همین فصل با کوچک‌ترین مضرب مشترک (ک.م.م) آشنا می‌شویم؛ با آن می‌توانیم مخرج مشترک را بدون رسم این شکل‌های طولانی پیدا کنیم.</p>',
          '<p>با ضرب‌کردن صورت و مخرج در یک عدد:</p>', AL([C(3, 4, 3) + '&=\\dfrac{9}{12}', C(2, 3, 4) + '&=\\dfrac{8}{12}']), '<p>مخرج‌ها برابر شد، پس صورتِ بزرگ‌تر یعنی کسرِ بزرگ‌تر:</p>', vd2('\\dfrac{3}{4}', '\\gt', '\\dfrac{2}{3}'),
          '<h4>دو ترفند سریع</h4>',
          T`<p><b>صورت‌های برابر:</b> اگر صورت دو کسر یکی باشد، کسری که مخرجش بزرگ‌تر است، کوچک‌تر است؛ چون تکه‌هایش ریزتر است. مثلاً $\dfrac{3}{7}\lt\dfrac{3}{5}$.</p>`,
          T`<p><b>مقایسه با نصف:</b> کسر $\dfrac{4}{9}$ از نصف کمتر است (چون $2\times4=8$ کمتر از 9 است) و $\dfrac{5}{8}$ از نصف بیشتر است (چون $2\times5=10$ بیشتر از 8 است). پس:</p>`, vd2('\\dfrac{4}{9}', '\\lt', '\\dfrac{5}{8}'),
          K.box('note', 'کسری که اعشارش تمام نمی‌شود', T`<p>$\dfrac{1}{3}=0.3333\ldots$ است؛ پس $\dfrac{1}{3}$ از $0.3$ بزرگ‌تر است. برای مقایسه معمولاً همان چند رقم اول کافی است، به شرط اینکه اولین رقم متفاوت پیدا شده باشد.</p>`),

          K.sn('5', 'کسرهای منفی: آینهٔ صفر'),
          '<p>بیشترین اشتباه‌ها همین‌جا اتفاق می‌افتد. صفر را مثل یک آینه تصور کن: هر عدد منفی، تصویری مثبت در آینه دارد. اما ترتیبِ تصویرها برعکسِ ترتیبِ خود عددهاست. اسلایدر را بکش و ببین:</p><div class="nl" id="mr"></div>',
          '<p>پس برای مقایسهٔ دو عدد منفی دو کار می‌کنیم:</p>',
          '<div class="sg"><div class="r1"><b>1. اندازه‌ها را مقایسه کن</b><span>علامت منفی را کنار بگذار و دو عدد مثبت را مقایسه کن.</span></div><div class="r2"><b>2. ترتیب را برعکس کن</b><span>هر که اندازهٔ بزرگ‌تری دارد، کوچک‌تر است.</span></div></div>',
          '<h4>مثال اول</h4><p>کدام بزرگ‌تر است:</p>', duel('-\\dfrac{3}{5}', '-\\dfrac{2}{3}'),
          '<p>اندازه‌ها را مقایسه می‌کنیم:</p>', AL(['\\dfrac{3}{5}&=0.6', '\\dfrac{2}{3}&=0.666\\ldots']), '<p>اندازهٔ اولی کوچک‌تر است. چون هر دو منفی‌اند، ترتیب برعکس می‌شود:</p>', vd2('-\\dfrac{3}{5}', '\\gt', '-\\dfrac{2}{3}'),
          '<h4>مثال دوم: چهار عدد منفی</h4><p>کدام عدد از همه کوچک‌تر است:</p>', K.dm('-\\dfrac{3}{5},\\quad-0.65,\\quad-\\dfrac{5}{8},\\quad-\\dfrac{2}{3}'),
          '<p>کسرها را به اعشار می‌بریم:</p>', K.ord([[{ t: '-\\frac{3}{5}', l: '$3\\div5$', c: 'b' }, ',', '-0.65', ',', { t: '-\\frac{5}{8}', l: '$5\\div8$', c: 'r' }, ',', { t: '-\\frac{2}{3}', l: '$2\\div3$', c: 'g' }], ['=', '-0.6', ',', '-0.65', ',', '-0.625', ',', '-0.666\\ldots']]),
          '<p>روی محور (بزرگ‌نمایی‌شده) جای‌شان این‌طور است:</p>',
          K.zoom(-0.7, -0.55, [-0.7, -0.65, -0.6, -0.55], [{ v: -2 / 3, h: '$-\\dfrac{2}{3}$', c: CL[1], lv: 0 }, { v: -0.65, h: '$-0.65$', c: CL[2], lv: 1 }, { v: -0.625, h: '$-\\dfrac{5}{8}$', c: CL[3], lv: 0 }, { v: -0.6, h: '$-\\dfrac{3}{5}$', c: CL[0], lv: 1 }], 'سمت چپ‌ترین نقطه، کوچک‌ترین عدد است.'),
          '<p>کوچک‌ترین عدد، همان است که از همه چپ‌تر است:</p>', verdict([['m', '-\\dfrac{2}{3}']]),
          K.box('err', '⚠ خطای رایج', '<p>این رابطه نادرست است:</p>' + K.dm('-\\dfrac{2}{3}\\gt-\\dfrac{3}{5}') + T`<p>چون $\dfrac{2}{3}\gt\dfrac{3}{5}$ است، علامت $\gt$ را همان‌طور نگه داشته‌اند؛ اما با منفی‌شدن هر دو عدد، ترتیب برعکس می‌شود. رابطهٔ درست:</p>` + K.dm('-\\dfrac{2}{3}\\lt-\\dfrac{3}{5}')),

          K.sn('6', 'عدد پی و تقریب‌های اعشاری'),
          T`<p>عدد $\pi$ تقریباً $3.14159\ldots$ است و رقم‌های اعشارش هیچ‌وقت تمام نمی‌شود. با این حال می‌توانیم آن را با عددهای دیگر مقایسه کنیم. ذره‌بین را زیاد کن و ببین $\pi$ کجا می‌نشیند:</p><div class="nl" id="ln"></div>`,
          '<h4>مثال اول: π و 3.14</h4><p>می‌دانیم:</p>', K.dm('\\pi=3.14159\\ldots'),
          '<p>عدد $3.14$ را مثل $3.14000\\ldots$ در نظر می‌گیریم و رقم‌ها را مقایسه می‌کنیم:</p>', scan(['3.14159', '3.14000'], ['\\pi', '3.14']).html,
          '<p>سه رقم اول (3، 1 و 4) برابرند؛ در رقم هزارم، π رقم 1 و $3.14$ رقم 0 دارد. پس:</p>', vd2('\\pi', '\\gt', '3.14'),
          '<h4>مثال دوم: π و 3.15</h4>', scan(['3.14159', '3.15000'], ['\\pi', '3.15']).html, '<p>رقم صدمِ π برابر 4 و رقم صدمِ $3.15$ برابر 5 است. پس:</p>', vd2('\\pi', '\\lt', '3.15'),
          '<h4>مثال سوم: π و 3.1416</h4><p>این عدد دقیق‌تر است، پس باید تا رقم‌های بیشتری جلو برویم:</p>', scan(['3.14159', '3.14160'], ['\\pi', '3.1416']).html, '<p>اولین تفاوت در رقم ده‌هزارم است (5 در برابر 6). پس:</p>', vd2('\\pi', '\\lt', '3.1416'),
          K.box('err', '⚠ هشدار دربارهٔ تقریب', T`<p>$3.14$ و $3.1416$ هیچ‌کدام خودِ $\pi$ نیستند؛ فقط تقریب‌اند. همچنین اگر چند رقم اول دو عدد یکی باشد، هنوز نمی‌توان نتیجه گرفت؛ باید تا اولین رقم متفاوت جلو رفت. مثلاً $\pi$ و $3.1415$ تا چهار رقم اعشار یکی‌اند، اما $\pi=3.14159\ldots\gt3.1415$ است.</p>`),

          K.sn('7', 'علامت‌های ≥ و ≤ و نامساوی دوتایی'),
          T`<p>گاهی «مساوی» هم قبول است. مثلاً در «حداقل سن برای ثبت‌نام 18 سال است»، خودِ 18 هم قبول است. برای این‌جور حالت‌ها دو علامت داریم:</p>`,
          refs([{ c: 'r1', t: 'بزرگ‌تر یا مساوی', r: 'خودِ 3 هم قبول است (یعنی «حداقل 3»).', e: 'x\\ge3' }, { c: 'r2', t: 'کوچک‌تر یا مساوی', r: 'خودِ 3 هم قبول است (یعنی «حداکثر 3»).', e: 'x\\le3' }, { c: 'r3', t: 'بزرگ‌تر از', r: 'خودِ 3 قبول نیست.', e: 'x\\gt3' }, { c: 'r4', t: 'کوچک‌تر از', r: 'خودِ 3 قبول نیست.', e: 'x\\lt3' }]),
          '<p>برای سنجیدن یک نامساوی، دو طرف را مقایسه می‌کنیم و می‌پرسیم «درست است یا نه؟». دقت کن که با ≤ و ≥ حالت مساوی هم درست حساب می‌شود:</p>',
          AL(['5\\ge5&\\quad{\\color{teal}\\checkmark}', '5\\gt5&\\quad{\\color{crimson}\\times}', '-2\\le-2&\\quad{\\color{teal}\\checkmark}', '3\\le2&\\quad{\\color{crimson}\\times}']),
          '<h4>نامساوی دوتایی</h4><p>گاهی یک عدد باید هم‌زمان از دو مرز رد شود. این نوشته را در نظر بگیر:</p>', K.dm('-1\\lt x\\le3'),
          T`<p>یعنی هم $-1\lt x$ و هم $x\le3$؛ یعنی $x$ «میان» $-1$ و 3 است، ولی 3 را هم قبول داریم و $-1$ را نه. برای آزمودن یک عدد، آن را در هر دو قسمت می‌گذاریم:</p>`,
          AL(['x=3:\\quad&-1\\lt3\\ {\\color{teal}\\checkmark}\\quad\\text{و}\\quad3\\le3\\ {\\color{teal}\\checkmark}', 'x=-1:\\quad&-1\\lt-1\\ {\\color{crimson}\\times}']),
          '<p>پس $x=3$ قبول است و $x=-1$ قبول نیست.</p>',
          K.box('note', 'این علامت‌ها بعداً به کارت می‌آیند', '<p>در درس حل نامعادله از همین علامت‌ها و همین آزمودنِ عددها استفاده می‌کنیم؛ حتی وقتی بخواهیم همهٔ عددهای قبول را روی محور نشان بدهیم. اینجا فقط باید بدانی هر علامت چه می‌گوید و بتوانی یک عدد را در آن آزمود.</p>'),

          K.sn('8', 'مرتب‌کردن چند عدد'),
          '<p>برای مرتب‌کردن چند عدد، یک روش منظم داشته باشیم تا اشتباه نکنیم:</p><ol><li>اگر شکل عددها متفاوت است، همه را به یک شکل ببر (معمولاً اعشاری).</li><li>عددهای منفی را مرتب کن؛ منفی‌ترین عدد اول می‌آید.</li><li>اگر صفر هست، بعد از منفی‌ها بگذار.</li><li>عددهای مثبت را از کوچک به بزرگ بنویس.</li></ol>',
          '<h4>مثال اول</h4><p>عددهای زیر را از کوچک به بزرگ مرتب کن:</p>', K.dm('0.75,\\quad\\dfrac{1}{3},\\quad0.5,\\quad\\dfrac{3}{5}'),
          '<span class="N04-Ex01-P01">',
          K.ord([['0.75', ',', { t: '\\frac{1}{3}', l: '$1÷3$', c: 'b' }, ',', '0.5', ',', { t: '\\frac{3}{5}', l: '$3÷5$', c: 'r' }]]),
          '</span>',
          '<span class="N04-Ex01-P02">',
          K.ord([['=', '0.75', ',', '0.333\\ldots', ',', '0.5', ',', '0.6']]),
          '</span>',
          '<p>ترتیب صعودی، با همان شکل اصلی عددها:</p>', chainV([dec('0.5'), fra(3, 5), dec('0.75')].length ? [fra(1, 3), dec('0.5'), fra(3, 5), dec('0.75')] : []),
          '<h4>مثال دوم: مثبت و منفی</h4><p>این عددها را مرتب کن:</p>', K.dm('-\\dfrac{3}{4},\\quad0.2,\\quad-0.5,\\quad\\dfrac{1}{3},\\quad0'),
          '<p>منفی‌ها: $-0.75$ و $-0.5$؛ سپس صفر؛ سپس مثبت‌ها: $0.2$ و $0.333\\ldots$. پس:</p>', chainV([fra(-3, 4), dec('-0.5'), dec('0'), dec('0.2'), fra(1, 3)]),
          '<h4>ترتیب نزولی</h4><p>برای مرتب‌کردن از بزرگ به کوچک، همان ترتیب را برعکس می‌کنیم و علامت‌ها هم از $\\lt$ به $\\gt$ تبدیل می‌شوند:</p>', K.dm('-2\\lt-1\\lt0\\lt3\\lt5'), K.dm('5\\gt3\\gt0\\gt-1\\gt-2'),

          K.sn('9', 'راهنمای سریع مقایسه و ترتیب اعداد'),
          refs([{ c: 'r1', t: 'دو اعشاری', r: 'رقم‌ها را هم‌جایگاه و از چپ به راست مقایسه کن؛ اولین تفاوت تصمیم می‌گیرد.', e: '0.405\\lt0.45' }, { c: 'r2', t: 'کسر و اعشاری یا کسر و کسر', r: 'هر دو را اعشاری کن یا مخرج مشترک بگیر.', e: '\\dfrac{3}{4}\\gt\\dfrac{2}{3}' }, { c: 'r3', t: 'عددهای منفی', r: 'اندازه‌ها را مقایسه کن، بعد ترتیب را برعکس کن.', e: '-\\dfrac{3}{5}\\gt-\\dfrac{2}{3}' }, { c: 'r4', t: 'عددی مثل π', r: 'تقریب اعشاری بساز و تا اولین رقم متفاوت جلو برو.', e: '\\pi\\lt3.1416' }, { c: 'r1', t: 'چند عدد', r: 'اول یک شکل کن؛ منفی‌ها، صفر، مثبت‌ها.', e: '-0.5\\lt0\\lt\\dfrac{1}{3}' }, { c: 'r3', t: '≥ و ≤', r: 'عدد را جایگذاری کن؛ مرز با علامت مساوی قبول است.', e: '-1\\lt x\\le3' }]),

          K.sn('10', 'نردبان ترتیب'),
          '<p>کارت‌ها را در خانه‌ها بچین؛ از کوچک‌ترین تا بزرگ‌ترین. اگر اشتباه کنی، همه را به اعشار می‌بریم و ترتیب درست را می‌بینی.</p><div class="cover" id="ld" style="animation:none"></div>',
          K.sn('11', 'محور زنده'),
          '<p>این بار عددها را روی محور بگذار. جای تقریبی کافی است؛ خواندن دقیق عدد از روی محور موضوع درسِ خودش است. فقط ترتیبِ نقطه‌ها باید درست باشد.</p><div class="cover" id="ll" style="animation:none"></div>',
          K.sn('12', 'کدام بزرگ‌تر است؟'),
          '<p>هر مرحله با دو پاسخ درست تمام می‌شود. بعد از هر پاسخ، رقم‌به‌رقم می‌بینی چرا.</p><div class="cover" id="cs" style="animation:none"></div>',
          K.sn('13', 'تلهٔ علامت منفی'),
          '<p>چند جفت کسر منفی می‌بینی. اگر فقط اندازه‌ها را مقایسه کنی و ترتیب را برعکس نکنی، می‌گوییم کجا گیر کردی.</p><div class="cover" id="nt" style="animation:none"></div>',
          K.sn('14', 'کدام عددها قبول‌اند؟'),
          '<p>شرط را بخوان و عددهایی را که در آن صدق می‌کنند انتخاب کن. به عددهای مرزی دقت کن.</p><div class="cover" id="ip" style="animation:none"></div>',
          K.sn('15', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover" id="cf" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>رابطهٔ بزرگ‌تر، کوچک‌تر یا مساوی را تشخیص بدهی و با علامت درست بنویسی.</li><li>اعشاری‌ها را رقم‌به‌رقم و کسرها را با اعشاری‌کردن یا مخرج مشترک مقایسه کنی.</li><li>در عددهای منفی، بعد از مقایسهٔ اندازه‌ها ترتیب را برعکس کنی.</li><li>عددی مثل $\pi$ را با تقریب اعشاری مقایسه کنی.</li><li>چند عدد را به ترتیب صعودی یا نزولی مرتب کنی.</li><li>معنی $\ge$، $\le$ و نامساوی دوتایی را بدانی و یک عدد را در آن‌ها بیازمایی.</li></ul><p>این مهارت پایهٔ درس‌های نمایش و خواندن عدد روی محور و حل نامعادلهٔ خطی است.</p>`)
        ].join('');
      },
      init: function (panel) {
        K.cmpLine(panel.querySelector('#cl')); K.mirror(panel.querySelector('#mr')); K.lens(panel.querySelector('#ln'));
        K.ladder(panel.querySelector('#ld')); K.liveLine(panel.querySelector('#ll')); K.cmpSteps(panel.querySelector('#cs')); K.negTrap(panel.querySelector('#nt')); K.ineqPick(panel.querySelector('#ip')); K.cmpFinal(panel.querySelector('#cf'));
        armScans(panel); wireReplay(panel);
      }
    };
  }
};
