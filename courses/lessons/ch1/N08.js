/* درس مهارت N08 — قدرمطلق و فاصله روی محور (فصل ۱) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.N08 = { css: true,
  needs: ['utils', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0), H = K0.lk(K);
    var AX = H.axisKit({}), ax = AX.ax, axisHTML = AX.axisHTML, lab = H.axLab, CL = H.CL;   /* محور اعداد: lessonkit.js */   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس؛ H = ابزار مشترک (kit)
    var refs = H.refs;  /* ابزارهای مشترک: lessonkit.js */

    /* ================= ابزارهای مشترک ================= */
    var gcd = H.gcd;
    var nf = H.numFmt(6);
    var tx = function (v) { return nf(v); };
    var AL = H.AL;
    var verdict = H.verdict;
    var pn = function (v) { return v < 0 ? '(' + tx(v) + ')' : tx(v); };            // عدد منفی داخل پرانتز
    var AB = function (s) { return '\\left|' + s + '\\right|'; };                   // قدرمطلق
    var fixK = function (root) { [].forEach.call(root.querySelectorAll('.opt .katex svg'), function (v) { v.style.height = 'inherit'; v.style.maxWidth = 'none'; v.style.width = '100%'; }); };

    /* ---- محور افقی HTML ---- */
    /* o: {min,max,ticks:[{v,t,mn,z}], hits:[{v,c}] , hw, arcs:[{a,b,t,g}], cls}؛ marks: [{v,c,h,lv,gh}] */
    
    /* محور ساده با قدم مشخص: o={lo,step,n,lab:[اندیس‌های دارای برچسب]|'all',pts:[{i,c,h,lv}],arcs:[{a,b,t}] (به اندیس),cap,cls,f} */
    
    /* محور عمودی (بالا = مثبت): o={lo,step,n,lab,pt:{i,h}} */
    /* ---- تاکردن محور: نیمهٔ منفی روی نیمهٔ مثبت می‌افتد ---- */
    K.absFold = function (host) {
      var X = -6, t = 0, timer = null, out, caps;
      var W = 7, pc = function (v) { return (v + W) / (2 * W) * 100; };
      function layerL() {
        var h = '<i class="ax"></i>', k;
        for (k = -W; k <= 0; k++) { h += '<i class="tk' + (k === 0 ? ' z' : '') + '" style="left:' + (k + W) / W * 100 + '%"></i><span class="tn" dir="ltr" style="left:' + (k + W) / W * 100 + '%">' + lab(k) + '</span>'; }
        h += '<i class="dot" style="left:' + (X + W) / W * 100 + '%;--c:' + CL[1] + '"></i><span class="tip" style="left:' + (X + W) / W * 100 + '%">' + M(tx(X)) + '</span>';
        return h;
      }
      function layerR() {
        var h = '<i class="ax"></i>', k;
        for (k = 0; k <= W; k++) { h += '<i class="tk' + (k === 0 ? ' z' : '') + '" style="left:' + k / W * 100 + '%"></i><span class="tn" dir="ltr" style="left:' + k / W * 100 + '%">' + lab(k) + '</span>'; }
        h += '<i class="dot" style="left:' + abs(X) / W * 100 + '%;--c:' + CL[0] + '"></i>';
        return h;
      }
      function layerB() {
        var h = '<i class="ax"></i>', k;
        for (k = 0; k <= W; k++) { h += '<i class="tk' + (k === 0 ? ' z' : '') + '" style="left:' + k / W * 100 + '%"></i>'; }
        h += '<i class="dot" style="left:' + abs(X) / W * 100 + '%;--c:' + CL[1] + '"></i><span class="tip" style="left:' + abs(X) / W * 100 + '%">' + M(AB(tx(X)) + '=' + abs(X)) + '</span>';
        return h;
      }
      function build() {
        var h = '<div class="chips" id="fc">' + [-6, -5, -4, -3, -2, -1].map(function (v) { return '<button type="button" class="chip' + (v === X ? ' on' : '') + '" data-x="' + v + '">' + M(tx(v)) + '</button>'; }).join('') + '</div>';
        h += '<div class="fold"><div class="ghost"></div><div class="layer fr">' + layerR() + '</div><div class="layer fl">' + layerL() + '</div><div class="layer fb">' + layerB() + '</div></div>';
        h += '<div class="rng"><span>عدد منفی</span><input type="range" min="0" max="100" value="' + Math.round(t * 100) + '" aria-label="تاکردن"><span>تاشده</span></div><div class="opts n8-foldbtns"><button type="button" class="btn" data-play="1">▶ تا کن</button><button type="button" class="btn" data-back="1">◀ برگردان</button></div><div class="fcap"></div>';
        host.innerHTML = rr(h); upd();
      }
      function upd() {
        var fl = host.querySelector('.fl'), fb = host.querySelector('.fb'), c = host.querySelector('.fcap'), s;
        if (t <= 0.5) { fl.style.transform = 'scaleX(' + (1 - 2 * t) + ')'; fb.style.transform = 'scaleX(0)'; fl.style.opacity = 1; }
        else { fl.style.transform = 'scaleX(0)'; fb.style.transform = 'scaleX(' + (2 * t - 1) + ')'; }
        if (t < 0.03) { s = '<p class="legend" style="font-size:.95rem;color:var(--ink)">عدد ' + M(tx(X)) + ' در سمت چپ صفر است و ' + fa(abs(X)) + ' واحد از آن فاصله دارد. دکمهٔ «تا کن» را بزن.</p>'; }
        else if (t > 0.97) { s = K.dm(AB(tx(X)) + '=' + abs(X) + '=' + AB(String(abs(X)))) + '<p class="legend" style="font-size:.95rem;color:var(--ink)">نیمهٔ منفی روی نیمهٔ مثبت افتاد: ' + M(tx(X)) + ' و ' + M(String(abs(X))) + ' هر دو ' + fa(abs(X)) + ' واحد از صفر فاصله دارند.</p>'; }
        else { s = '<p class="legend">در حال تاشدن…</p>'; }
        c.innerHTML = rr(s);
      }
      function anim(to) {
        clearInterval(timer);
        if (Math.abs(t - to) < 0.001) { t = to; upd(); return; }
        var dir = to > t ? 1 : -1;
        timer = setInterval(function () { t += dir * 0.025; if ((dir > 0 && t >= to) || (dir < 0 && t <= to)) { t = to; clearInterval(timer); timer = null; } host.querySelector('input').value = Math.round(t * 100); upd(); }, 16);
      }
      host.addEventListener('input', function (e) { if (e.target.matches('input')) { clearInterval(timer); t = +e.target.value / 100; upd(); } });
      host.addEventListener('click', function (e) {
        var c = e.target.closest('.chip'), b = e.target.closest('button');
        if (c && c.dataset.x) { X = +c.dataset.x; t = 0; build(); } else if (b && b.dataset.play) { anim(1); } else if (b && b.dataset.back) { anim(0); }
      }); build();
    };

    /* ---- فاصله‌سنج: فاصلهٔ دو نقطه روی محور ---- */
    K.distMeter = function (host) {
      var MIN = -8, MAX = 8, a = -3, b = 5, act = 0, ticks = [], hits = [], v;
      for (v = MIN; v <= MAX; v++) { ticks.push({ v: v, t: lab(v), z: v === 0 }); hits.push({ v: v }); }
      function paint() {
        var d = abs(a - b), h, arcs = [];
        if (d > 0) { arcs.push({ a: Math.min(a, b), b: Math.max(a, b), t: fa(d) + ' واحد', g: 1 }); }
        h = '<div class="n8-distance-choices"><button type="button" class="btn opt' + (act === 0 ? ' on' : '') + '" data-a="0"><span style="color:var(--accent)">●</span> نقطهٔ اول</button><button type="button" class="btn opt' + (act === 1 ? ' on' : '') + '" data-a="1"><span style="color:var(--pink)">●</span> نقطهٔ دوم</button></div>';
        h += axisHTML({ min: MIN - .5, max: MAX + .5, ticks: ticks, hits: hits, hw: 1, arcs: arcs }, [{ v: a, c: CL[0], h: M(tx(a)), lv: 1 }, { v: b, c: CL[1], h: M(tx(b)), lv: 1 }]);
        h += AL(['|' + pn(a) + '-' + pn(b) + '|&=|' + tx(a - b) + '|=' + d, '|' + pn(b) + '-' + pn(a) + '|&=|' + tx(b - a) + '|=' + d]).replace(/\|/g, '|');
        h += '<p class="legend" style="font-size:.92rem;color:var(--ink)">تفاضل ' + M(pn(b) + '-' + pn(a) + '=' + tx(b - a)) + ' می‌تواند منفی شود، اما فاصله هیچ‌وقت منفی نیست و به ترتیب دو نقطه بستگی ندارد.</p>';
        h += '<div class="n8-distance-action"><button type="button" class="btn" data-sw="1">جابه‌جا کردن دو نقطه</button></div><p class="legend">یک نقطه را انتخاب کن و روی عددی از محور بزن.</p>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var c = e.target.closest('button[data-a]'), hit = e.target.closest('.hit'), s = e.target.closest('[data-sw]');
        if (c) { act = +c.dataset.a; paint(); } else if (hit) { var x = hits[+hit.dataset.i].v; if (act === 0) { a = x; } else { b = x; } paint(); } else if (s) { var t = a; a = b; b = t; paint(); }
      }); paint();
    };

    /* ---- رادار: همهٔ نقطه‌هایی که فاصله‌شان از مرکز مشخص است ---- */
    K.ringFind = function (host) {
      var c, d, sel, done, MIN = -10, MAX = 10, ticks = [], hits = [], v, none;
      for (v = MIN; v <= MAX; v++) { ticks.push({ v: v, t: v % 2 === 0 ? lab(v) : '', mn: v % 2 !== 0, z: v === 0 }); hits.push({ v: v }); }
      function nw() { none = Math.random() < 0.2; c = R(-4, 4); d = none ? R(1, 4) * -1 : R(1, 5); sel = {}; done = false; }
      function sol() { return none ? [] : [c - d, c + d]; }
      function paint() {
        var s = sol(), chosen = Object.keys(sel).filter(function (k) { return sel[k]; }).map(Number).sort(function (x, y) { return x - y; }), h, marks = [], arcs = [], ok, i, hx = [];
        chosen.forEach(function (x) { marks.push({ v: x, c: CL[1], h: done ? M(tx(x)) : '', lv: 0 }); });
        if (c !== undefined) { marks.push({ v: c, c: CL[4], h: M(tx(c)), lv: 1 }); }
        if (done && !none) { s.forEach(function (x) { arcs.push({ a: Math.min(c, x), b: Math.max(c, x), t: fa(d) + ' واحد', g: 1 }); }); }
        hits.forEach(function (x, k) { hx.push({ v: x.v, k: done ? (s.indexOf(x.v) > -1 ? 'ok' : sel[x.v] ? 'no' : '') : '' }); });
        h = '<p class="ask">همهٔ نقطه‌هایی را علامت بزن که فاصله‌شان از نقطهٔ زرد برابر ' + M(tx(none ? d : d)) + ' است. (اگر هیچ نقطه‌ای نیست، چیزی علامت نزن.)</p><div class="cq">' + M(c === 0 ? '|x|=' + tx(d) : '|x-' + pn(c) + '|=' + tx(d)) + '</div>';
        h += axisHTML({ min: MIN - .5, max: MAX + .5, ticks: ticks, hits: done != true ? hx : [], hw: 1, arcs: arcs }, marks);
        if (done) {
          ok = chosen.length === s.length && chosen.every(function (x, k) { return x === s[k]; });
          h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ درست است!' : 'درست نبود.') + '</div><div class="ex">' + (none ? '<p>فاصله هیچ‌وقت منفی نیست؛ پس هیچ نقطه‌ای با فاصلهٔ ' + M(tx(d)) + ' از ' + M(tx(c)) + ' وجود ندارد.</p>' : '<p>از ' + M(tx(c)) + ' به هر دو سمت ' + fa(d) + ' واحد می‌رویم:</p>' + AL([tx(c) + '-' + d + '&=' + tx(c - d), tx(c) + '+' + d + '&=' + tx(c + d)]) + '<div class="nleq vd"><i class="dpill is-accent">$' + tx(c - d) + '$</i><span class="or">و</span><i class="dpill is-pink">$' + tx(c + d) + '$</i></div>') + '</div>';
        }
        h += '<div class="opts n8-radar-new">' + (done ? '' : '<button type="button" class="btn" data-go="1">بررسی</button>') + '<button type="button" class="btn primary" data-nw="1" data-scroll>' + (done ? 'مسئلهٔ بعدی' : 'مسئلهٔ دیگر') + '</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var hit = e.target.closest('.hit'), b = e.target.closest('button');
        if (hit && !done) { var x = hits[+hit.dataset.i].v; sel[x] = !sel[x]; paint(); }
        else if (b && b.dataset.go) { done = true; paint(); } else if (b && b.dataset.nw) { nw(); paint(); }
      }); nw(); paint();
    };
    /* ================= تولید سؤال ================= */
    var fr = function (n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : (n < 0 ? '-' : '') + '\\dfrac{' + abs(n) + '}{' + d + '}'; };
    var VAL = [{ t: '3', v: 3, n: 3, d: 1 }, { t: '7', v: 7, n: 7, d: 1 }, { t: '12', v: 12, n: 12, d: 1 }, { t: '5', v: 5, n: 5, d: 1 }, { t: '9', v: 9, n: 9, d: 1 }, { t: '2.5', v: 2.5, n: 5, d: 2 }, { t: '1.5', v: 1.5, n: 3, d: 2 }, { t: '3.2', v: 3.2, n: 16, d: 5 }, { t: '\\dfrac{2}{3}', v: 2 / 3, n: 2, d: 3 }, { t: '\\dfrac{3}{4}', v: 0.75, n: 3, d: 4 }, { t: '\\dfrac{5}{2}', v: 2.5, n: 5, d: 2 }];
    var sg = function (x, neg) { return neg ? '-' + x.t : x.t; };
    function uniq(list) { var s = {}; return list.filter(function (x) { var k = nf(x.v); if (s[k]) { return false; } s[k] = 1; return true; }); }
    function valTex(v) { var f = [[1, 2], [3, 2], [5, 2], [2, 3], [3, 4], [16, 5]], i; for (i = 0; i < f.length; i++) { if (abs(abs(v) - f[i][0] / f[i][1]) < 1e-9 && Math.round(v * 10) / 10 !== v) { return (v < 0 ? '-' : '') + fr(f[i][0], f[i][1]); } } return tx(v); }
    function genA1() {   // قدرمطلق یک عدد
      var x = VAL[R(0, VAL.length - 1)], ty = R(0, 3), neg = ty !== 0 && Math.random() < 0.8 || ty === 1, q, c, cand, notes = {}, v = x.v;
      if (ty === 0) { neg = Math.random() < 0.3 ? false : true; }
      var sgn = neg ? -1 : 1, a = sgn * v, outer = ty === 1 || ty === 3;   // ty 1,3: با منفی بیرون
      q = (outer ? '-' : '') + AB(sg(x, neg)); c = (outer ? -1 : 1) * abs(a);
      cand = uniq([{ v: c, ok: 1 }, { v: -c, m: outer ? 'منفی بیرونِ قدرمطلق می‌ماند؛ اول قدرمطلق را حساب کن و بعد منفی را بگذار.' : 'قدرمطلق هیچ‌وقت منفی نیست.' }, { v: a, m: 'قدرمطلق علامت منفیِ داخلش را برمی‌دارد.' }, { v: -a, m: 'این گزینه درست نیست.' }, { v: c + 1, m: 'این گزینه درست نیست.' }, { v: c - 1, m: 'این گزینه درست نیست.' }, { v: c + 2, m: 'این گزینه درست نیست.' }, { v: c - 2, m: 'این گزینه درست نیست.' }].filter(function (z) { return !(z.v === 0 && c !== 0); }));
      var wr = shuffle(cand.slice(1)).slice(0, 3);
      return { q: q, x: x, neg: neg, outer: outer, c: c, a: a, opts: shuffle([cand[0]].concat(wr).map(function (z) { return { h: M(valTex(z.v)), ok: !!z.ok, m: z.m || '' }; })) };
    }
    function exA1(g) {
      var a = g.a, lo = Math.min(0, Math.ceil(a) - 1), hi = Math.max(0, Math.floor(a) + 1), h;
      h = '<p>قدرمطلق یعنی فاصلهٔ عدد از صفر روی محور:</p>' + AL(['|' + sg(g.x, g.neg) + '|&=' + valTex(abs(a))]) + (g.outer ? '<p>منفیِ بیرون از قدرمطلق سر جایش می‌ماند:</p>' + K.dm('-|' + sg(g.x, g.neg) + '|=-' + valTex(abs(a))) : '');
      return h + verdict([['a', g.q], ['b', '='], ['m', valTex(g.c)]]);
    }
    function genA2() {   // محاسبهٔ عبارت
      var f = R(0, 3), a, b, q, c, steps, wrong = [];
      if (f === 0) { do { a = R(-9, 9); b = R(-9, 9); } while (a >= b || a - b > -3); q = AB(a + '-' + pn(b)); steps = [AB(a + '-' + pn(b)) + '&=' + AB(tx(a - b)) + '=' + abs(a - b)]; c = abs(a - b); wrong = [{ v: a - b, m: 'اول داخل قدرمطلق را حساب کردی، اما بعد قدرمطلق را نگرفتی.' }, { v: abs(a) + abs(b), m: 'قدرمطلق را روی هر عدد جدا نگیر؛ اول داخل را حساب کن.' }, { v: a + b, m: 'این گزینه درست نیست.' }]; }
      else if (f === 1) { do { a = R(-9, -2); b = R(2, 9); } while (false); q = AB(tx(a)) + '+' + AB(tx(b)); steps = [q + '&=' + abs(a) + '+' + abs(b) + '=' + (abs(a) + abs(b))]; c = abs(a) + abs(b); wrong = [{ v: a + b, m: 'قدرمطلق هر عدد را جدا حساب کن، بعد جمع کن.' }, { v: -abs(a) + abs(b), m: 'قدرمطلقِ هر عدد نامنفی است.' }, { v: abs(a) - abs(b), m: 'این گزینه درست نیست.' }]; }
      else if (f === 2) { do { a = R(-9, -1); b = R(-9, 9); } while (abs(a) === abs(b) || b === 0); q = AB(tx(a)) + '-' + AB(pn(b)); steps = [q + '&=' + abs(a) + '-' + abs(b) + '=' + (abs(a) - abs(b))]; c = abs(a) - abs(b); wrong = [{ v: a - b, m: 'قدرمطلق هر عدد را جدا حساب کن، بعد تفریق کن.' }, { v: abs(abs(a) - abs(b)), m: 'پس از تفریقِ قدرمطلق‌ها دیگر قدرمطلقی نمانده؛ جواب می‌تواند منفی باشد.' }, { v: abs(a) + abs(b), m: 'این گزینه درست نیست.' }]; }
      else { do { a = R(-9, -1); b = R(1, 9); } while (abs(a) === b); q = AB(a + '+' + b); steps = [AB(a + '+' + b) + '&=' + AB(tx(a + b)) + '=' + abs(a + b)]; c = abs(a + b); wrong = [{ v: a + b, m: 'اول داخل را حساب کردی، اما قدرمطلق را نگرفتی.' }, { v: abs(a) + abs(b), m: 'قدرمطلق روی جمع پخش نمی‌شود؛ اول داخل را حساب کن.' }, { v: abs(a) - abs(b), m: 'این گزینه درست نیست.' }]; }
      var cand = uniq([{ v: c, ok: 1 }].concat(wrong)), wr = cand.slice(1);
      var extra = [c + 2, c - 2, c + 1].map(function (v) { return { v: v, m: 'این گزینه درست نیست.' }; });
      cand = uniq(cand.concat(extra));
      return { q: q, c: c, steps: steps, opts: shuffle([cand[0]].concat(shuffle(cand.slice(1)).slice(0, 3)).map(function (z) { return { h: M(tx(z.v)), ok: !!z.ok, m: z.m || '' }; })) };
    }
    function exA2(g) { return '<p>اول داخل را حساب می‌کنیم، بعد قدرمطلق می‌گیریم (یا قدرمطلق هر عدد را جدا می‌گیریم):</p>' + AL(g.steps) + verdict([['a', g.q], ['b', '='], ['m', tx(g.c)]]); }
    function figDist(a, b) {
      var lo = Math.min(a, b, 0) - 1, hi = Math.max(a, b, 0) + 1, n = hi - lo, labs = [0 - lo, a - lo, b - lo];
      return ax({ lo: lo, step: 1, n: n, lab: labs, pts: [{ i: a - lo, c: CL[0], h: M(tx(a)), lv: 1 }, { i: b - lo, c: CL[1], h: M(tx(b)), lv: 1 }], arcs: [{ a: Math.min(a, b) - lo, b: Math.max(a, b) - lo, t: fa(abs(a - b)) + ' واحد', g: 1 }] });
    }
    function genA3() {   // فاصلهٔ دو نقطه
      var a, b, c, cand;
      do { a = R(-9, 9); b = R(-9, 9); } while (a === b || abs(a - b) < 2);
      c = abs(a - b);
      cand = uniq([{ v: c, ok: 1 }, { v: a - b, m: 'تفاضل می‌تواند منفی شود، اما فاصله نامنفی است.' }, { v: abs(a) + abs(b), m: 'این روش فقط وقتی درست است که دو نقطه دو طرف صفر باشند؛ قاعدهٔ کلی ' + M('|a-b|') + ' است.' }, { v: a + b, m: 'فاصله را با جمع حساب نمی‌کنیم؛ باید تفاضل را بگیری.' }, { v: abs(abs(a) - abs(b)), m: 'این روش فقط وقتی درست است که دو نقطه یک طرف صفر باشند؛ قاعدهٔ کلی ' + M('|a-b|') + ' است.' }, { v: c + 1, m: 'این گزینه درست نیست.' }, { v: c - 1, m: 'این گزینه درست نیست.' }, { v: c + 2, m: 'این گزینه درست نیست.' }, { v: c - 2, m: 'این گزینه درست نیست.' }].filter(function (z) { return z.v >= -30; }));
      return { a: a, b: b, c: c, opts: shuffle([cand[0]].concat(shuffle(cand.slice(1)).slice(0, 3)).map(function (z) { return { h: M(tx(z.v)), ok: !!z.ok, m: z.m || '' }; })) };
    }
    function exA3(g) { return '<p>فاصلهٔ دو نقطه برابر قدرمطلق تفاضل آن‌هاست:</p>' + AL(['|' + pn(g.a) + '-' + pn(g.b) + '|&=|' + tx(g.a - g.b) + '|=' + g.c]) + figDist(g.a, g.b); }

    /* ---- تمرین مرحله‌ای ---- */
    K.absSteps = function (host) {
      H.stages(host, {
        names: ['قدرمطلق یک عدد', 'قدرمطلق عبارت', 'فاصلهٔ دو نقطه'],
        make: function (si) {
        if (si === 0) { var g = genA1(); return { cont: 'mc m2 n8-steps-options', ask: 'حاصل را پیدا کن:', cq: M(g.q), opts: g.opts, fig: '', expl: function () { return exA1(g); } }; }
        else if (si === 1) { var s = genA2(); return { cont: 'mc m2 n8-steps-options', ask: 'حاصل را پیدا کن:', cq: M(s.q), opts: s.opts, fig: '', expl: function () { return exA2(s); } }; }
        else { var t = genA3(); return { cont: 'mc m2 n8-steps-options', ask: 'فاصلهٔ دو نقطهٔ ' + M(tx(t.a)) + ' و ' + M(tx(t.b)) + ' روی محور چقدر است؟', cq: '', opts: t.opts, fig: figDist(t.a, t.b).replace(/<span class="arc[^>]*>.*?<\/span>/, ''), expl: function () { return exA3(t); } }; }
        },
        after: fixK
      });
    };

    /* ---- درست یا نادرست؟ ---- */
    var TF = [
      { h: M('|-7|=7'), ok: 1, e: '<p>فاصلهٔ ' + M('-7') + ' از صفر برابر ' + M('7') + ' است.</p>' },
      { h: M('|-7|=-7'), ok: 0, e: '<p>قدرمطلق فاصله است و فاصله منفی نمی‌شود: ' + M('|-7|=7') + '.</p>' },
      { h: M('-|-7|=-7'), ok: 1, e: '<p>اول قدرمطلق: ' + M('|-7|=7') + '؛ بعد منفیِ بیرونی: ' + M('-7') + '.</p>' },
      { h: M('-|5|=5'), ok: 0, e: '<p>' + M('|5|=5') + ' است و منفیِ بیرونی آن را ' + M('-5') + ' می‌کند.</p>' },
      { h: M('|3-8|=|3|-|8|'), ok: 0, e: '<p>سمت چپ ' + M('|-5|=5') + ' و سمت راست ' + M('3-8=-5') + ' است. قدرمطلق روی تفریق پخش نمی‌شود.</p>' },
      { h: M('|2|+|-5|=|2+(-5)|'), ok: 0, e: '<p>سمت چپ ' + M('2+5=7') + ' و سمت راست ' + M('|-3|=3') + ' است.</p>' },
      { h: M('|-2|+|-3|=|-2+(-3)|'), ok: 1, e: '<p>هر دو طرف ۵ است؛ وقتی دو عدد هم‌علامت‌اند این تساوی برقرار است.</p>' },
      { h: M('|-4|\\times|3|=|-4\\times3|'), ok: 1, e: '<p>هر دو طرف ۱۲ است؛ قدرمطلق روی ضرب پخش می‌شود.</p>' },
      { h: M('|-5|\\lt|3|'), ok: 0, e: '<p>' + M('|-5|=5') + ' و ' + M('|3|=3') + ' است؛ پس ' + M('|-5|\\gt|3|') + '، هرچند ' + M('-5\\lt3') + '.</p>' },
      { h: M('|0|=0'), ok: 1, e: '<p>صفر فاصله‌ای از خودش ندارد.</p>' },
      { h: 'فاصلهٔ ' + M('-3') + ' و ' + M('4') + ' روی محور برابر ' + M('1') + ' است', ok: 0, e: '<p>' + M('|-3-4|=|-7|=7') + '؛ باید از ' + M('-3') + ' تا ' + M('4') + ' را بشماری.</p>' },
      { h: 'فاصلهٔ ' + M('-5') + ' و ' + M('-2') + ' روی محور برابر ' + M('3') + ' است', ok: 1, e: '<p>' + M('|-5-(-2)|=|-3|=3') + '.</p>' },
      { h: M('|a-b|=|b-a|') + ' برای هر دو عدد ' + M('a') + ' و ' + M('b'), ok: 1, e: '<p>فاصله به ترتیب دو نقطه بستگی ندارد.</p>' },
      { h: 'اگر ' + M('|x|=4') + ' آنگاه حتماً ' + M('x=4'), ok: 0, e: '<p>هم ' + M('4') + ' و هم ' + M('-4') + ' فاصلهٔ ' + M('4') + ' از صفر دارند.</p>' },
      { h: 'عددی مثل ' + M('x') + ' هست که ' + M('|x|=-3'), ok: 0, e: '<p>قدرمطلق نامنفی است؛ پس هیچ عددی نیست.</p>' }
    ];
    K.tfAbs = function (host) { H.tf(host, TF); };

    /* ---- آزمون پایانی ---- */
    function qSet() {
      var c = R(-4, 4), d = R(1, 5), s = [c - d, c + d].sort(function (x, y) { return x - y; }), cand = [{ s: s, ok: 1 }, { s: [c + d], m: 'فاصله به هر دو طرفِ مرکز اندازه می‌شود؛ یک نقطه کم است.' }, { s: [-d, d], m: 'مرکز ' + M(tx(c)) + ' است، نه صفر.' }, { s: [c - d], m: 'فاصله به هر دو طرفِ مرکز اندازه می‌شود؛ یک نقطه کم است.' }, { s: [c, c + d], m: 'خودِ مرکز فاصله‌اش از مرکز صفر است.' }], seen = {}, f = function (a) { return a.map(function (x) { return tx(x); }).join('\\ \\text{،}\\ ').replace(/\\ \\text\{،\}\\ /g, ',\\ '); };
      cand = cand.filter(function (z) { var k = z.s.join(','); if (seen[k]) { return false; } seen[k] = 1; return true; });
      return {
        ask: 'همهٔ نقطه‌هایی را پیدا کن که فاصله‌شان از ' + M(tx(c)) + ' برابر ' + fa(d) + ' است:', cls: 'm2', cq: M('|x-' + pn(c) + '|=' + d),
        opts: shuffle(cand.slice(0, 4).map(function (z) { return { h: M(f(z.s)), ok: !!z.ok, m: z.m || '' }; })),
        expl: function () { return '<p>از ' + M(tx(c)) + ' به هر دو سمت ' + fa(d) + ' واحد می‌رویم:</p>' + AL([tx(c) + '-' + d + '&=' + tx(c - d), tx(c) + '+' + d + '&=' + tx(c + d)]); }
      };
    }
    function qTrue() {
      var T1 = TF.filter(function (x) { return x.ok; }), F = TF.filter(function (x) { return !x.ok; }), t = T1[R(0, T1.length - 1)], f = shuffle(F.slice()).slice(0, 3), all = shuffle([t].concat(f));
      return { ask: 'کدام جمله درست است؟', cls: 'm1', opts: all.map(function (x) { return { h: '<span class="snt">' + x.h + '</span>', ok: x === t, m: 'این جمله درست نیست.' }; }), expl: function () { return all.map(function (x) { return '<div class="trow"><span class="tm ' + (x === t ? 'oky' : 'nox') + '">' + (x === t ? '✓' : '✗') + '</span><span class="snt">' + x.h + '</span></div>'; }).join('') + t.e; } };
    }
    K.absFinal = function (host) {
      function m1() { var g = genA1(); return { ask: 'حاصل را پیدا کن:', cls: 'm2', cq: M(g.q), opts: g.opts, expl: function () { return exA1(g); } }; }
      function m2() { var g = genA2(); return { ask: 'حاصل را پیدا کن:', cls: 'm2', cq: M(g.q), opts: g.opts, expl: function () { return exA2(g); } }; }
      function m3() { var t = genA3(); return { ask: 'فاصلهٔ دو نقطهٔ ' + M(tx(t.a)) + ' و ' + M(tx(t.b)) + ' چقدر است؟', cls: 'm2', cq: '', opts: t.opts, expl: function () { return exA3(t); } }; }
      H.final(host, [m1, m2, m3, qSet, qTrue], fixK);
    };
    var cards3 = H.cards3;
    var cards2 = H.cards2;
    var one = function (a, b, c, d) { return ax({ lo: a, step: 1, n: b - a, lab: c, pts: d.pts, arcs: d.arcs, cap: d.cap }); };

    return {
      html: function () {
        var T = String.raw;
        return [
          K.sn('۱', 'چقدر از صفر دورم؟'),
          '<p>یک غواص ' + M('30') + ' متر زیر سطح دریا است و یک پرنده ' + M('30') + ' متر بالای آن. جای آن‌ها با ' + M('-30') + ' و ' + M('+30') + ' نشان داده می‌شود، اما هر دو دقیقاً به یک اندازه از سطح دریا (یعنی صفر) فاصله دارند: ' + fa(30) + ' متر.</p>',
          cards2([{ c: 'n', t: 'غواص', r: 'زیر صفر؛ فاصله ۳۰ متر', e: '|-30|=30' }, { c: 'p', t: 'پرنده', r: 'بالای صفر؛ فاصله ۳۰ متر', e: '|30|=30' }]),
          T`<p>«فاصلهٔ یک عدد از صفر» را <b>قدرمطلق</b> آن عدد می‌نامیم و با $|\ \ |$ نشان می‌دهیم. برای دیدن اینکه چرا $-4$ و $4$ قدرمطلق یکسانی دارند، محور را از صفر تا کن:</p><div class="cover" id="af" style="animation:none"></div>`,
          K.box('note', 'نکته', '<p>قدرمطلق یعنی «فاصله». فاصله هیچ‌وقت منفی نیست؛ پس قدرمطلق هر عدد صفر یا مثبت است.</p>'),

          K.sn('۲', 'قدرمطلق یک عدد'),
          '<p>برای هر عدد، سه حالت داریم:</p>',
          cards3([{ c: 'p', h: M('|5|=5'), t: 'عدد مثبت: خودش' }, { c: 'r3', h: M('|0|=0'), t: 'صفر: صفر' }, { c: 'n', h: M('|-5|=5'), t: 'عدد منفی: قرینه‌اش' }]),
          '<p>پس قدرمطلق، علامتِ منفیِ خودِ عدد را برمی‌دارد. این برای هر نوع عددی (اعشاری، کسر و ...) درست است:</p>', AL(['|-3.5|&=3.5', '\\left|-\\dfrac{2}{3}\\right|&=\\dfrac{2}{3}', '|7|&=7']),
          K.box('err', '⚠ خطای رایج', '<p>«قدرمطلق یعنی علامت منفی را بردار» فقط برای خودِ یک عدد درست است. اگر داخل قدرمطلق عبارت باشد، اول باید حسابش کنی:</p>' + AL(['|3-8|&=|-5|=5', '|3-8|&\\neq3-8']) + '<p>اگر علامت منفیِ ' + M('3-8') + ' را «حذف» کنی، چیز اشتباهی می‌گیری.</p>'),

          K.sn('۳', 'حساب با قدرمطلق'),
          '<p>برای محاسبه سه قدم را به ترتیب بردار:</p><ol><li>داخل قدرمطلق را حساب کن.</li><li>قدرمطلق بگیر (فاصله از صفر).</li><li>بقیهٔ عملیات را انجام بده.</li></ol>',
          '<h4>مثال اول</h4>', AL(['|3-8|&=|-5|=5', '|-2|+|3|&=2+3=5']),
          '<h4>مثال دوم: منفیِ بیرون</h4><p>علامت منفیِ بیرونِ قدرمطلق بعد از گرفتن قدرمطلق می‌آید:</p>', K.dm('-|-4|=-4'),
          '<h4>مثال سوم: قدرمطلق روی جمع پخش نمی‌شود</h4><p>این دو را مقایسه کن:</p>', AL(['|2|+|-5|&=2+5=7', '|2+(-5)|&=|-3|=3']), '<p>پس داریم:</p>', K.dm('\\lvert2\\rvert+\\lvert-5\\rvert\\neq\\lvert2+(-5)\\rvert'),
          K.box('note', 'چرا فرق دارند؟', T`<p>$|a+b|$ و $|a|+|b|$ فقط وقتی برابرند که $a$ و $b$ هم‌علامت باشند. اگر یکی مثبت و دیگری منفی باشد، آن دو یکدیگر را «خنثی» می‌کنند و $|a+b|$ کوچک‌تر می‌شود.</p>`),

          K.sn('۴', 'فاصله روی محور'),
          T`<p>فاصلهٔ دو نقطه روی محور هم همان «قدرمطلق» است؛ ولی این بار فاصله از صفر نیست، فاصله از نقطهٔ دیگر است. قاعده این است:</p>`,
          K.box('note', 'قاعدهٔ فاصله', '<p>فاصلهٔ دو نقطهٔ ' + M('a') + ' و ' + M('b') + ' برابر ' + M('|a-b|') + ' است، که با ' + M('|b-a|') + ' یکی است.</p>'),
          '<h4>مثال اول: دو نقطهٔ مثبت</h4>', one(1, 10, [2, 7], { pts: [{ i: 2, c: CL[0], h: M('3'), lv: 1 }, { i: 7, c: CL[1], h: M('8'), lv: 1 }], arcs: [{ a: 2, b: 7, t: '۵ واحد', g: 1 }] }), K.dm('|3-8|=|-5|=5'),
          '<h4>مثال دوم: دو طرف صفر</h4>', ax({ lo: -5, step: 1, n: 9, lab: [0, 1, 5, 8], pts: [{ i: 1, c: CL[0], h: M('-4'), lv: 1 }, { i: 8, c: CL[1], h: M('3'), lv: 1 }], arcs: [{ a: 1, b: 8, t: '۷ واحد', g: 1 }] }), K.dm('|-4-3|=|-7|=7'),
          '<h4>مثال سوم: دو نقطهٔ منفی</h4>', ax({ lo: -7, step: 1, n: 7, lab: [0, 1, 5, 7], pts: [{ i: 1, c: CL[0], h: M('-6'), lv: 1 }, { i: 5, c: CL[1], h: M('-2'), lv: 1 }], arcs: [{ a: 1, b: 5, t: '۴ واحد', g: 1 }] }), K.dm('|-6-(-2)|=|-4|=4'),
          K.box('err', '⚠ خطای رایج', '<p>جمعِ قدرمطلق‌ها فقط وقتی فاصله می‌دهد که دو نقطه دو طرف صفر باشند. در مثال سوم دو نقطه در یک طرف‌اند و ' + M('|-6|+|-2|=8') + ' جواب غلطی است؛ فاصله ' + M('4') + ' بود. قاعدهٔ کلی ' + M('|a-b|') + ' همیشه درست است.</p>'),
          '<p>خودت امتحان کن. دو نقطه را جابه‌جا کن و فاصله را بسنج:</p><div class="cover" id="dm" style="animation:none"></div>',

          K.sn('۵', 'نقطه‌هایی با فاصلهٔ معین'),
          T`<p>گاهی فاصله را می‌دانیم و دنبال نقطه‌ها می‌گردیم. مثلاً $|x|=4$ یعنی «فاصلهٔ $x$ از صفر برابر ۴ است». هم $4$ و هم $-4$ همین‌طورند:</p>`,
          ax({ lo: -6, step: 1, n: 12, lab: [0, 2, 6, 10, 12], pts: [{ i: 2, c: CL[1], h: M('-4'), lv: 1 }, { i: 10, c: CL[0], h: M('4'), lv: 1 }], arcs: [{ a: 2, b: 6, t: '۴', g: 1 }, { a: 6, b: 10, t: '۴', g: 1 }] }),
          T`<p>و $|x-2|=3$ یعنی «فاصلهٔ $x$ از ۲ برابر ۳ است». از ۲ به هر دو سمت، ۳ واحد می‌رویم:</p>`, AL(['2-3&=-1', '2+3&=5']),
          ax({ lo: -2, step: 1, n: 8, lab: [0, 2, 4, 7], pts: [{ i: 1, c: CL[1], h: M('-1'), lv: 1 }, { i: 7, c: CL[0], h: M('5'), lv: 1 }, { i: 4, c: CL[4], h: M('2'), lv: 0 }], arcs: [{ a: 1, b: 4, t: '۳', g: 1 }, { a: 4, b: 7, t: '۳', g: 1 }] }),
          K.box('note', 'دو حالت خاص', T`<ul><li>$|x|=0$ فقط یک جواب دارد: خودِ صفر.</li><li>$|x|=-2$ هیچ جوابی ندارد؛ چون فاصله منفی نمی‌شود.</li></ul>`),

          K.sn('۶', 'قدرمطلق و مقایسه'),
          '<p>ترتیبِ عددها با ترتیبِ قدرمطلق‌شان فرق دارد:</p>', K.dm('-5\\lt3\\qquad\\text{اما}\\qquad|-5|\\gt|3|').replace('\\text{اما}', '\\text{ }'),
          '<p>برای مرتب‌کردن عددها بر اساس «دوری از صفر» ' + K.info('n8-distance-order', 'تفاوت ترتیب عددها و دوری از صفر', '<p>مرتب‌کردن بر اساس بزرگیِ عددها یعنی از کوچک‌ترین عدد روی محور به بزرگ‌ترین برویم. اما مرتب‌کردن بر اساس دوری از صفر یعنی مقدار قدرمطلق را مقایسه کنیم؛ علامت عدد تعیین‌کننده نیست.</p><p>مثلاً در ترتیب عددی، ' + M('-5\\lt2') + ' است، ولی از نظر فاصله از صفر، ' + M('\\lvert-5\\rvert=5\\gt2=\\lvert2\\rvert') + '؛ پس ۲ به صفر نزدیک‌تر است.</p>') + '، قدرمطلق هر کدام را بنویس:</p>', AL(['|-2|&=2', '|3|&=3', '|5|&=5', '|-7|&=7']), '<p>پس از نزدیک‌ترین به دورترین نسبت به صفر:</p>', verdict([['n', '-2'], ['b', ','], ['n', '3'], ['b', ','], ['n', '5'], ['b', ','], ['n', '-7']], 'sm'),

          K.sn('۷', 'راهنمای سریع قدرمطلق و فاصله روی محور'),
          refs([{ c: 'r1', t: 'قدرمطلق', r: 'فاصلهٔ عدد از صفر؛ همیشه نامنفی.', e: '|-5|=5' }, { c: 'r2', t: 'عبارت', r: 'اول داخل را حساب کن، بعد قدرمطلق بگیر.', e: '|3-8|=5' }, { c: 'r3', t: 'منفیِ بیرون', r: 'بعد از گرفتن قدرمطلق می‌آید.', e: '-|-4|=-4' }, { c: 'r4', t: 'فاصلهٔ دو نقطه', r: 'قدرمطلق تفاضل.', e: '|a-b|=|b-a|' }, { c: 'r1', t: 'جواب‌های |x−c|=d', r: 'از c به دو سمت d واحد برو (اگر d منفی بود، هیچ).', e: 'c-d,\\ c+d' }, { c: 'r3', t: 'تلهٔ جمع', r: 'قدرمطلق روی جمع پخش نمی‌شود.', e: '|2+(-5)|\\neq|2|+|-5|' }]),

          K.sn('۸', 'فاصله‌یاب'),
          '<p>هر مرحله با دو پاسخ درست تمام می‌شود. بعد از هر پاسخ، دلیلش را قدم‌به‌قدم می‌بینی.</p><div class="cover" id="as" style="animation:none"></div>',
          K.sn('۹', 'رادار'),
          '<p>یک مرکز و یک فاصله داده می‌شود؛ همهٔ نقطه‌هایی را که آن فاصله را دارند روی محور علامت بزن.</p><div class="cover" id="rf" style="animation:none"></div>',
          K.sn('۱۰', 'درست یا نادرست؟'),
          '<p>شش جمله را بسنج. به تله‌ها دقت کن.</p><div class="cover" id="tf" style="animation:none"></div>',
          K.sn('۱۱', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover" id="fz" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>بدانی قدرمطلق یعنی فاصلهٔ عدد از صفر و همیشه نامنفی است.</li><li>عبارت‌هایی مثل $|3-8|$ و $-|-4|$ را درست حساب کنی.</li><li>فاصلهٔ دو نقطه را با $|a-b|$ پیدا کنی.</li><li>نقطه‌هایی با فاصلهٔ معین از یک مرکز را روی محور بیابی.</li><li>از خطای $|a+b|=|a|+|b|$ دوری کنی.</li></ul><p>این مهارت پایهٔ کار با فاصله روی محور و در دستگاه مختصات است.</p>`)
        ].join('');
      },
      init: function (panel) {
        panel.classList.add('standard-n6-10');
        K.absFold(panel.querySelector('#af')); K.distMeter(panel.querySelector('#dm')); K.absSteps(panel.querySelector('#as')); K.ringFind(panel.querySelector('#rf')); K.tfAbs(panel.querySelector('#tf')); K.absFinal(panel.querySelector('#fz'));
      }
    };
  }
};
