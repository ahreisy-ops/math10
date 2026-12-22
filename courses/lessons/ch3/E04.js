/* درس مهارت E04 — نمایش جواب روی محور و بازه (فصل ۳) */
window.LESSONS = window.LESSONS || {};
window.LESSONS.E04 = {
  css: true,
  calc: true,   /* منطق محاسبه در E04.calc.js (window.CALC.E04) */
  needs: ['utils', 'exsteps', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, F = ML.fa, rr = ML.renderRich, abs = Math.abs, _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0), H = K0.lk(K), T = String.raw;
    var REFRESH = H.REFRESH, intro = H.intro, head = H.head, mark = H.mark, activity = H.activity;   /* قالب مشترک: lessonkit.js */
    var ltr = function (h) { return '<bdi style="direction:ltr;unicode-bidi:isolate">' + h + '</bdi>'; };
    var C = window.CALC.E04({ R: R, M: M, shuffle: shuffle, mc: _u.mc, uniqBy: _u.uniqBy, fa: F });   /* فقط نمایش اینجا؛ محاسبه در E04.calc.js */
    var REL = C.REL, RELS = C.RELS, interval = C.interval, relTex = C.relTex, iq4 = C.iq4, genFull = C.genFull;
    var uniqBy = _u.uniqBy, mc = _u.mc;





    function more(label, target) { return '<div class="opts g-ops"><button type="button" class="btn primary" data-fresh data-scroll="' + (target || '.e02-problem-head') + '" data-scroll-offset="100">' + label + '</button></div>'; }




    /* ---------- کارگاه گام‌به‌گام (انتخاب خط درست در هر گام) ----------
       gen() → {tex, steps:[{ask, opts:[{h,ok,m}], line, why}], end} */
    K.guide = function (root, gen) {
      var st = root.querySelector('[data-stage]'), p, si, tries, okIdx, last, wrong, log, done;
      function nw() {
        p = gen(); si = 0; wrong = 0; log = []; done = false;
        tries = p.steps.map(function () { return []; }); okIdx = p.steps.map(function () { return undefined; }); last = p.steps.map(function () { return undefined; });
      }
      function paint() {
        var h = head(p.tex), j, s;
        h += '<div class="e3-log"><b>مسیر ساخته‌شده</b><ol>' + (log.length ? log.map(function (l, i) { return '<li><span class="n">' + F(i + 1) + '</span><span class="tx">' + M(l) + '</span></li>'; }).join('') : '<li style="justify-content:center"><svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5h17l8 8v29H12z"/><path d="M29 5v9h8M17 21h15M17 27h11M17 33h11"/></svg><span style="color:var(--ink-soft);font-size:.88rem">هنوز گامی انجام نشده است.</span></li>') + '</ol></div>';
        for (j = 0; j <= si; j++) {
          s = p.steps[j];
          h += '<p class="ask e3-ask' + (j ? ' e3-sep' : '') + '">' + F(j + 1) + '. ' + s.ask + '</p><div class="e01-answer-grid">' + s.opts.map(function (op, i) { var cl = okIdx[j] !== undefined ? (op.ok ? ' e01-right' : (tries[j].indexOf(i) > -1 ? ' e01-wrong' : '')) : (tries[j].indexOf(i) > -1 ? ' e01-wrong' : ''); return '<button type="button" class="btn e01-answer' + cl + '" data-pick="' + i + '"' + (okIdx[j] !== undefined || tries[j].indexOf(i) > -1 ? ' disabled' : '') + '>' + op.h + '</button>'; }).join('') + '</div>';
          if (last[j] !== undefined) { var lo = s.opts[last[j]]; h += mark(lo.ok, lo.ok ? '✓ درست است. ' + s.why + (done && j === si ? '<br><b>حل کامل شد' + (wrong ? '' : ' (بدون خطا)') + '.</b> ' + (p.end || '') : '') : lo.m); }
        }
        if (done) { h += more('مسئلهٔ دیگر'); }
        st.innerHTML = rr(h);
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'), i; if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); paint(); return; }
        if (b.hasAttribute('data-pick')) {
          var j0 = si, y0 = b.getBoundingClientRect().top; i = +b.dataset.pick; last[si] = i;
          if (p.steps[si].opts[i].ok) { okIdx[si] = i; log.push(p.steps[si].line); if (si === p.steps.length - 1) { done = true; } else { si++; } }
          else { tries[si].push(i); wrong++; }
          paint();
          var nb = st.querySelectorAll('.e01-answer-grid')[j0].querySelector('[data-pick="' + i + '"]'), dy = nb ? nb.getBoundingClientRect().top - y0 : 0;
          if (dy) { window.scrollBy({ top: dy, left: 0, behavior: 'instant' }); }
        }
      });
      nw(); paint();
    };

    /* ---------- آزمون پایانی چندشکلی ----------
       makers: آرایه‌ای از تابع‌ها؛ هر تابع آیتمی مثل
       {type:'mc'|'multi'|'num'|'match', ask, fig?, opts:[{h,ok}], ans(num), left/right/key(match), why} برمی‌گرداند */


    /* ================= ابزارهای محور و بازه ================= */
    // محور: ناحیهٔ جواب با دایرهٔ باز/بسته. opts: {min,max,v,rel,W,H,mini}
    function ray(o) {
      var W = o.W || 320, H = o.H || 78, min = o.min, max = o.max, pad = 22, sc = (W - 2 * pad) / (max - min), y = o.mini ? 36 : 40, X = function (v) { return pad + (v - min) * sc; }, v, svg = '<svg class="e3-svg e4-svg-draw" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-hidden="true">';
      var right = o.rel === 'gt' || o.rel === 'ge', closed = o.rel === 'ge' || o.rel === 'le', x1 = right ? X(o.v) : X(min) - 8, x2 = right ? X(max) + 8 : X(o.v);
      svg += '<rect x="' + x1 + '" y="' + (y - 5) + '" width="' + (x2 - x1) + '" height="10" rx="5" fill="#7fd0c3"/>';
      svg += '<line x1="8" y1="' + y + '" x2="' + (W - 8) + '" y2="' + y + '" stroke="#14213d" stroke-width="2.4"/>';
      svg += '<path d="M' + (W - 8) + ' ' + y + ' l-9 -5 v10 z" fill="#14213d"/><path d="M8 ' + y + ' l9 -5 v10 z" fill="#14213d"/>';
      for (v = min; v <= max; v++) { svg += '<line x1="' + X(v) + '" y1="' + (y - 5) + '" x2="' + X(v) + '" y2="' + (y + 5) + '" stroke="#14213d" stroke-width="1.5"/><text x="' + X(v) + '" y="' + (y + 22) + '" text-anchor="middle" font-size="14.5" fill="#14213d" font-family="Vazirmatn,sans-serif">' + (v < 0 ? '−' : '') + F(abs(v)) + '</text>'; }
      svg += '<circle cx="' + X(o.v) + '" cy="' + y + '" r="8" fill="' + (closed ? '#0e8f7e' : '#fff') + '" stroke="#0e8f7e" stroke-width="3.2"/>';
      return svg + '</svg>';
    }
    /* ---------- کارگاه ۱: مترجم سه‌زبانه ---------- */
    function transLab(root) {
      var st = root.querySelector('[data-stage]'), rel = 'ge', v = -3, ticks = '<div class="graduated-ticks" aria-hidden="true">', t;
      for (t = -4; t <= 4; t++) { ticks += '<span' + (t === 0 ? ' class="zero"' : '') + ' style="--gr-step:' + (t + 4) + ';--gr-total:8"><i></i>' + M(String(t)) + '</span>'; }
      ticks += '</div>';
      function row(lab, key) { return '<div class="e3-tri-row"><span class="e3-tri-lab">' + lab + '</span><div class="e3-tri-val" data-' + key + '></div></div>'; }
      st.innerHTML = rr('<div class="e3-row">' + RELS.map(function (r) { return '<button type="button" class="e3-op" data-rel="' + r + '">' + M('x' + REL[r] + 'a') + '</button>'; }).join('') + '</div>' +
        '<div class="e3-slider graduated-range"><div class="lab"><span data-lab></span></div><input type="range" id="tr-v" min="-4" max="4" step="1" value="' + v + '" aria-label="عدد مرزی">' + ticks + '</div>' +
        '<div class="e3-tri">' + row('نامعادله', 'ineq') + row('محور', 'axis') + row('بازه', 'iv') + '</div><div class="e3-row" data-pill></div>');
      function put(sel, html) { st.querySelector(sel).innerHTML = rr(html); }
      function upd() {
        var closed = rel === 'ge' || rel === 'le';
        st.querySelectorAll('[data-rel]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.rel === rel); });
        put('[data-lab]', 'عدد مرزی ' + M('a=' + v));
        put('[data-ineq]', M(relTex(rel, v)));
        put('[data-axis]', ray({ min: -5, max: 5, v: v, rel: rel }));
        put('[data-iv]', M(interval(rel, v)));
        put('[data-pill]', '<span class="e3-pill ' + (closed ? 'ok' : 'y') + '">' + (closed ? 'دایرهٔ توپر ← کروشه [ ] ← عدد مرزی جزو جواب است' : 'دایرهٔ توخالی ← پرانتز ( ) ← عدد مرزی جزو جواب نیست') + '</span>');
      }
      root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.hasAttribute('data-rel')) { rel = b.dataset.rel; upd(); } });
      root.addEventListener('input', function (e) { if (e.target.id === 'tr-v') { v = +e.target.value; upd(); } });
      upd();
    }
    /* ---------- کارگاه ۲: از محور به نامعادله و بازه ---------- */
    function readLab(root) {
      var st = root.querySelector('[data-stage]'), q, step, tries1, tries2, ok1, ok2;
      function nw() { q = iq4(); step = 1; tries1 = []; tries2 = []; ok1 = null; ok2 = null; }
      function grid(opts, tries, okIdx, att) { return '<div class="e01-answer-grid">' + opts.map(function (o, i) { var cl = okIdx !== null ? (o.ok ? ' e01-right' : (tries.indexOf(i) > -1 ? ' e01-wrong' : '')) : (tries.indexOf(i) > -1 ? ' e01-wrong' : ''); return '<button type="button" class="btn e01-answer' + cl + '" ' + att + '="' + i + '"' + (okIdx !== null || tries.indexOf(i) > -1 ? ' disabled' : '') + '>' + o.h + '</button>'; }).join('') + '</div>'; }
      var A, B;
      function build() {
        var r = C.readOpts(q); A = r.A; B = r.B;
      }
      function paint() {
        if (!A) { build(); }
        var h = '<p>محور زیر را بخوان:</p>' + ray({ min: -5, max: 5, v: q.v, rel: q.rel });
        h += '<p class="ask e3-ask">۱. جواب نشان‌داده‌شده کدام نامعادله است؟</p>' + grid(A, tries1, ok1, 'data-a');
        if (ok1 !== null) { h += mark(true, '✓ درست است: ' + (q.rel === 'ge' || q.rel === 'le' ? 'دایرهٔ توپر یعنی عدد مرزی جزو جواب است.' : 'دایرهٔ توخالی یعنی عدد مرزی جزو جواب نیست.')) + '<p class="ask e3-ask e3-sep">۲. همین جواب را به‌صورت بازه بنویس.</p>' + grid(B, tries2, ok2, 'data-b'); }
        else if (tries1.length) { h += mark(false, A[tries1[tries1.length - 1]].m); }
        if (ok2 !== null) { h += mark(true, '✓ درست است: ' + M(q.iv) + '. بی‌نهایت همیشه پرانتز دارد.'); }
        else if (tries2.length) { h += mark(false, B[tries2[tries2.length - 1]].m); }
        st.innerHTML = rr(h + more('محور دیگر', '.e4-svg-draw'));
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'), i; if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); A = null; paint(); return; }
        if (b.hasAttribute('data-a')) { i = +b.dataset.a; if (A[i].ok) { ok1 = i; } else { tries1.push(i); } paint(); return; }
        if (b.hasAttribute('data-b')) { i = +b.dataset.b; if (B[i].ok) { ok2 = i; } else { tries2.push(i); } paint(); }
      });
      nw(); paint();
    }
    /* ---------- کارگاه ۳: از بازه به محور ---------- */
    function drawLab(root) {
      var st = root.querySelector('[data-stage]'), q, opts, picked, done;
      function nw() {
        q = iq4(); done = false; picked = [];
        opts = C.drawOpts(q);
      }
      function paint() {
        var h = '<p class="ask e3-ask">کدام محور، بازهٔ ' + M(q.iv) + ' را نشان می‌دهد؟</p><div class="e01-answer-grid e3-svgopts">';
        opts.forEach(function (o, i) { var cl = done ? (o.ok ? ' e01-right' : (picked.indexOf(i) > -1 ? ' e01-wrong' : '')) : (picked.indexOf(i) > -1 ? ' e01-wrong' : ''); h += '<button type="button" class="btn e01-answer' + cl + '" data-o="' + i + '"' + (done || picked.indexOf(i) > -1 ? ' disabled' : '') + ' aria-label="گزینه ' + F(i + 1) + '">' + ray({ min: -5, max: 5, v: o.v, rel: o.rel, W: 300, H: 62, mini: 1 }) + '</button>'; });
        h += '</div>';
        if (picked.length) { var lo = opts[picked[picked.length - 1]]; h += mark(!!lo.ok, lo.ok ? '✓ درست است: کروشه یعنی دایرهٔ توپر، پرانتز یعنی دایرهٔ توخالی، و بی‌نهایت جهت ادامه را نشان می‌دهد.' : lo.m); }
        st.innerHTML = rr(h + more('بازهٔ دیگر', '.e3-ask'));
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); paint(); return; }
        if (b.hasAttribute('data-o')) { var i = +b.dataset.o; picked.push(i); if (opts[i].ok) { done = true; } paint(); }
      });
      nw(); paint();
    }
    /* ---------- کارگاه ۴: از نامعادله تا بازه (حل کامل) ---------- */
    /* ================= آزمون پایانی ================= */
    function mkF1() { var q = C.mkF1(); q.fig = ray(q.fig); return q; }
    function mkF2() { var q = C.mkF2(); q.opts = q.opts.map(function (o) { return { h: ray(o.fig), ok: o.ok }; }); return q; }
    var mkF3 = C.mkF3, mkF4 = C.mkF4, mkF5 = C.mkF5, mkF6 = C.mkF6;
    /* ---------- تصویرهای ثابت درس: سه اطلاعاتِ یک جواب (عدد مرزی، جزو جواب بودن، جهت) ---------- */
    var HEADS = ['عدد مرزی', 'خودِ عدد هم جواب است؟', 'ناحیه به کدام سمت می‌رود؟'];
    function hl(x) { return '<span class="e4-hl">' + x + '</span>'; }
    function mini(kind) {
      var W = 132, y = 21, x = 44, g = '<svg class="e4-mini" viewBox="0 0 ' + W + ' 52" role="img" aria-hidden="true">';
      if (kind === 'dir') { g += '<rect class="e4-grow" x="' + x + '" y="' + (y - 4) + '" width="' + (W - 8 - x) + '" height="8" rx="4" fill="#7fd0c3"/>'; }
      g += '<line x1="8" y1="' + y + '" x2="' + (W - 8) + '" y2="' + y + '" stroke="#14213d" stroke-width="2.2"/><path d="M' + (W - 8) + ' ' + y + ' l-8 -4.5 v9 z" fill="#14213d"/><path d="M8 ' + y + ' l8 -4.5 v9 z" fill="#14213d"/>';
      if (kind === 'num') { g += '<circle class="e4-pulse" cx="' + x + '" cy="' + y + '" r="7" fill="none" stroke="#0e8f7e" stroke-width="2"/>'; }
      g += '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#0e8f7e" stroke="#0e8f7e" stroke-width="3"' + (kind === 'flip' ? ' class="e4-flipc"' : '') + '/>';
      if (kind === 'num') { g += '<text x="' + x + '" y="48" text-anchor="middle" font-size="15" fill="#14213d" font-family="Vazirmatn,sans-serif">' + MathLite.ltr('−' + F(3)) + '</text>'; }
      return g + '</svg>';
    }
    function swap(a, b) { return '<span class="e4-sw"><span class="e4-sa">' + a + '</span><span class="e4-sb">' + b + '</span></span>'; }
    function ineqCell(h) { return ltr(M('x') + ' ' + (h === 'num' ? M('\\geq') : h === 'flip' ? hl(swap(M('\\geq'), M('>'))) : hl(M('\\geq'))) + ' ' + (h === 'num' ? hl(M('-3')) : M('-3'))); }
    function ivCell(h) { return ltr((h === 'flip' ? hl(swap(M('['), M('('))) : h === 'br' ? hl(M('[')) : M('[')) + (h === 'num' ? hl(M('-3')) : M('-3')) + M(',') + ' ' + (h === 'inf' ? hl(M('+\\infty')) : M('+\\infty')) + M(')')); }
    function rosetta() {
      var rows = [['نامعادله', ineqCell('num'), ineqCell('flip'), ineqCell('sign')], ['محور', mini('num'), mini('flip'), mini('dir')], ['بازه', ivCell('num'), ivCell('flip'), ivCell('inf')]],
        h = '<div class="e4-ros"><span></span>';
      HEADS.forEach(function (t, i) { h += '<span class="e4-ros-h"><i>' + F(i + 1) + '</i>' + t + (i === 1 ? '<small class="e4-ros-st"><b class="e4-sa">بله</b><b class="e4-sb">نه</b></small>' : '') + '</span>'; });
      rows.forEach(function (r) {
        h += '<span class="e3-tri-lab e4-ros-l">' + r[0] + '</span>';
        for (var i = 1; i < 4; i++) { h += '<span class="e4-ros-c">' + r[i] + '</span>'; }
      });
      return h + '</div>';
    }
    function decoder() {
      var dot = function (on) { return '<i class="e4-dot' + (on ? ' on' : '') + '"></i>'; };
      var cards = [
        ['دایره روی کدام عدد است؟', mini('num')],
        ['دایره توپر است یا توخالی؟', '<span class="e4-key">' + dot(1) + 'توپر</span><span class="e4-key">' + dot(0) + 'توخالی</span>'],
        ['ناحیهٔ سبز به کدام سمت می‌رود؟', '<span class="e4-key">→ راست</span><span class="e4-key" style="direction: ltr;">← چپ</span>']
      ];
      return '<div class="e4-dec">' + cards.map(function (c, i) { return '<div class="e4-dec-card"><span class="e4-dec-q"><i>' + F(i + 1) + '</i>' + c[0] + '</span><span class="e4-dec-a">' + c[1] + '</span></div>'; }).join('') + '</div>';
    }
    return {
      html: function () {
        var h = '<div class="e01-lesson e02-lesson e3x">';
        h += intro('یک جواب، سه زبان', 'نامعادلهٔ ' + M('3-2x\\leq 9') + ' را که حل کنی، به ' + M('x\\geq -3') + ' می‌رسی. این جواب فقط یک عدد نیست؛ <b>مجموعه‌ای از عددهاست</b> و همین مجموعه را می‌شود روی محور هم نشان داد و با نمادی کوتاه به نام بازه هم نوشت. در این درس بین این سه نوشته ترجمه می‌کنی و در پایان، همین نامعادله را از اول تا بازه حل می‌کنی.', ['نامعادله', 'محور', 'بازه', 'حل تا بازه']);
        h += K.sn('۱', 'سه زبانِ یک جواب');
        h += '<p>جوابِ ' + M('x\\geq -3') + ' را در هر سه زبان کنار هم ببین. هر ردیف یک زبان است و هر ستون یکی از سه اطلاعاتی که در هر سه زبان به شکلی دیگر نوشته می‌شود.</p>' + rosetta();
        h += activity('کارگاه مترجم سه‌زبانه', 'e04-trans', 'علامت را عوض کن و عدد مرزی را با نوار بلغزان؛ هر سه نوشته با هم تغییر می‌کنند.');
        h += '<p>با علامت‌های مختلف دیدی که توپر یا توخالی‌بودنِ دایره همیشه با کروشه یا پرانتز‌بودنِ بازه هم‌راه است. قاعده‌اش را کنار هم بگذاریم:</p>';
        h += K.box('note', 'قاعدهٔ دایره و پرانتز', '<ul><li>' + M('\\leq') + ' و ' + M('\\geq') + ': دایرهٔ <b>توپر</b> و <b>کروشه</b> ' + M('[\\ ]') + '؛ عدد مرزی جزو جواب است.</li><li>' + M('\\lt') + ' و ' + M('\\gt') + ': دایرهٔ <b>توخالی</b> و <b>پرانتز</b> ' + M('(\\ )') + '؛ عدد مرزی جزو جواب نیست.</li><li>بی‌نهایت (' + M('\\infty') + ') هرگز با کروشه نوشته نمی‌شود.</li></ul>');
        h += K.sn('۲', 'از محور به نامعادله و بازه');
        h += '<p>وقتی فقط محور را داری، سه پرسش از آن بپرس؛ جوابشان همان سه ستونِ جدول بالاست و با آن‌ها نامعادله و بازه نوشته می‌شود:</p>' + decoder();
        h += activity('کارگاه محورخوانی', 'e04-read', 'محور را بخوان؛ نخست نامعادله را و بعد بازه را انتخاب کن. اگر اشتباه کنی، دلیلش را می‌بینی.');
        h += K.box('err', '⚠ سه خطای رایج', '<ol><li>توخالی را با توپر قاطی‌کردن (و برعکس).</li><li>نوشتنِ ' + M('+\\infty') + ' با کروشه، مثل ' + M('[-3,\\ +\\infty]') + '؛ این درست نیست.</li><li>برعکس‌گرفتنِ جهت: ' + M('x\\lt -3') + ' به چپ می‌رود، نه راست.</li></ol>');
        h += K.sn('۳', 'از بازه به محور');
        h += '<p>گاهی هم عکسش لازم است: بازه را می‌بینی و باید محورِ درست را از میان چند شکل انتخاب کنی. سه نشانه کافی است:</p><ul><li>کروشه ← دایرهٔ توپر</li><li>پرانتز ← دایرهٔ توخالی</li><li>' + M('-\\infty') + ' سمت چپ و ' + M('+\\infty') + ' سمت راست</li></ul>';
        h += activity('کارگاه از بازه به محور', 'e04-draw', 'بازه را می‌بینی؛ از بین چهار محور، درستش را انتخاب کن. اگر اشتباه بود، پیام راهنما می‌بینی و می‌توانی دوباره انتخاب کنی.');
        h += K.sn('۴', 'حل تا بازه');
        h += '<p>به نامعادلهٔ اول درس برگردیم: ' + M('3-2x\\leq 9') + '. حلِ آن را از درس قبل داری (تقسیم بر عدد منفی جهت علامت را برمی‌گرداند)؛ بعد از حل، همان سه اطلاعات جدول جواب را به بازه می‌رسانند.</p>';
        h += K.exampleSteps.html('e04-example-steps', 3, 'حل کامل تا بازه', null, 'steps');
        h += activity('کارگاه حل تا بازه', 'e04-full', 'در هر گام یک خط یا ترجمهٔ درست را انتخاب کن. آخرین گام نوشتن جواب با بازه است. با دکمهٔ چرخان مسئلهٔ تازه بگیر.');
        h += K.box('err', '⚠ خطای رایج: جهت پس از ضریب منفی', '<p>اگر در تقسیم بر عدد منفی جهت را برعکس نکنی، بازه به سمت اشتباه می‌رود؛ مثلاً به‌جای ' + M('[-3,\\ +\\infty)') + ' می‌نویسی ' + M('(-\\infty,\\ -3]') + '.</p>');
        h += K.sn('۵', 'آزمون پایانی');
        h += '<p>در آزمون پایانی، خواندن محور و ساختن آن از روی بازه، آزمایش عدد، خطایابی و حل تا بازه سنجیده می‌شود. شش سؤال در قالب‌های گوناگون، با عددهای تازه در هر دور.</p>';
        h += '<div id="e04-final" class="e01-interaction e01-final" aria-label="آزمون پایانی" data-activity></div>';
        h += K.box('sum', 'بعد از این درس باید بتوانی', '<ul><li>نامعادله را با محور و با بازه بنویسی و بین این سه زبان ترجمه کنی.</li><li>از روی محور، نامعادله و بازه را بخوانی و از روی بازه، محور را بسازی.</li><li>دایرهٔ توپر و توخالی و کروشه و پرانتز را درست به کار ببری.</li><li>بدانی بی‌نهایت همیشه با پرانتز نوشته می‌شود.</li><li>نامعادلهٔ خطی را حل کنی و جواب را مستقیم با بازه بنویسی.</li></ul>');
        return h + '</div>';
      },
      init: function () {
        var ros = document.querySelector('.e4-ros');
        if (ros && window.IntersectionObserver) {
          new IntersectionObserver(function (en) { ros.classList.toggle('live', en[0].isIntersecting); }).observe(ros);
        } else if (ros) { ros.classList.add('live'); }
        var $ = function (id) { return document.getElementById(id); };
        transLab($('e04-trans')); readLab($('e04-read')); drawLab($('e04-draw')); K.guide($('e04-full'), genFull);
        K.exampleSteps.bind('e04-example-steps', [
          { title: 'حل نامعادله', lines: ['3-2x\\leq 9', '-2x\\leq 6', 'x\\geq -3'], note: 'اول ' + M('3') + ' را کم می‌کنیم؛ بعد بر ' + M('-2') + ' تقسیم می‌کنیم و چون عدد منفی است، جهت ' + M('\\leq') + ' به ' + M('\\geq') + ' برمی‌گردد.' },
          { title: 'خواندن نوع علامت', lines: ['x\\geq -3', '@دایرهٔ توپر در ' + M('-3'), '@ناحیهٔ سبز به سمت راست'], note: 'علامت ' + M('\\geq') + ' یعنی عدد مرزی ' + M('-3') + ' جزو جواب است (دایرهٔ توپر) و جواب از ' + M('-3') + ' به سمت راست می‌رود.' },
          { title: 'نوشتن بازه', lines: ['[-3,\\ +\\infty)'], note: 'کروشه برای ' + M('-3') + ' چون جزو جواب است؛ پرانتز برای بی‌نهایت چون بی‌نهایت هرگز جزو جواب نیست.' }
        ], 'steps');
        H.final($('e04-final'), [mkF1, mkF2, mkF3, mkF4, mkF5, mkF6]);
      }
    };

  }
};
