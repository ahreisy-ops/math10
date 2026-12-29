/* درس N03 — تبدیل کسر، اعشار و درصد
   تمام تمرین‌ها اعداد تصادفی می‌سازند و پاسخ را با محاسبهٔ دقیق (کسری) می‌سنجند؛ هیچ پاسخی ثابت نیست. */
window.LESSONS = window.LESSONS || {};
window.LESSONS.N03 = {
  css: true,
  calc: true,   /* منطق محاسبه در N03.calc.js (window.CALC.N03) */
  needs: ['utils', 'inputs', 'kit', 'binsort', 'scan', 'btn'],
  /* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr0 = ML.renderRich;
    var _u = K0._u;
    var _i = K0._i, fb = _i.fb;
    var K = Object.create(K0), H = K0.lk(K);
    var T = String.raw, NL = '\\\\', dv = '\\div', tm = '\\times';

    var rr = H.rr, AL = H.AL, gcd = H.gcd;
    /* فقط نمایش اینجا؛ محاسبه در N03.calc.js */
    var Calc = window.CALC.N03({ R: _u.R, shuffle: _u.shuffle, fa: fa, gcd: gcd });
    var decTex = Calc.decTex, pctTex = Calc.pctTex, fracTex = Calc.fracTex, simp = Calc.simp;
    var itemWhy = function (it) { return '<p>برابری درست: ' + '$' + it.good + '$' + '</p>' + (it.ok ? '' : '<p>' + it.detail + '</p>'); };
    /* ضرب/تقسیم صورت و مخرج: عدد با رنگ قرمز، جداگانه در صورت و مخرج (مثل درس قبل) */
    var C = function (n, d, op, k) { var c = '{\\color{crimson}\\scriptsize' + op + k + '}'; return '\\frac{' + n + c + '}{' + d + c + '}'; };
    /* متن فارسی (بدون KaTeX) در یک خط راست‌به‌چپ؛ hf = کسر با متن فارسی */
    var W = function (h) { return '<div class="dm wf">' + h + '</div>'; };
    var hf = function (a, b) { return '<span class="hf"><span>' + a + '</span><span>' + b + '</span></span>'; };
    var tipBtn = function (key, title, html) { return K.info(key, title, (html)); };

    /* ---------- رنگ و نام سه شکل (در همهٔ درس یکسان) ---------- */
    var COL = { f: 'var(--accent)', d: 'var(--ink)', p: 'var(--pink)' }, NAME = { f: 'کسر', d: 'عدد اعشاری', p: 'درصد' };
    var chip = function (k, txt) { return '<span class="n3-chip" style="border-color:' + COL[k] + ';color:' + COL[k] + '">' + (txt || NAME[k]) + '</span>'; };

    /* ---------- نقشهٔ سه‌زبانه: سه دایره و شش پیکان؛ توضیح هر پیکان داخل دیالوگ i ---------- */
    function mapSvg(labeled, id, C) {
      id = id + (C ? 'c' : 'w'); if (C) { labeled = false; }
      var N = C ? { f: { x: 180, y: 62 }, d: { x: 66, y: 330 }, p: { x: 294, y: 330 } } : { f: { x: 360, y: 74 }, d: { x: 112, y: 346 }, p: { x: 608, y: 346 } }, RAD = 54, SH = { f: 'کسر', d: 'اعشار', p: 'درصد' };
      var h = '<svg viewBox="' + (C ? '0 0 360 400' : '0 0 720 430') + '" class="trifig" role="img" aria-label="نقشهٔ تبدیل بین کسر، عدد اعشاری و درصد" style="width:100%;max-width:' + (C ? 380 : 660) + 'px;display:block;margin:8px auto;font-family:inherit;direction:ltr">';
      h += '<defs>' + ['f', 'd', 'p'].map(function (k) { return '<marker id="ah' + id + k + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:' + COL[k] + '"/></marker>'; }).join('') + '</defs>';
      function pill(cx, cy, key, text, k) {
        return '<g class="tipg" data-tip="' + key + '" role="button" tabindex="0" aria-label="' + text + '"><rect x="' + (cx - 70) + '" y="' + (cy - 14) + '" width="140" height="28" rx="14" fill="#fff" style="stroke:' + COL[k] + '" stroke-width="2"/>' +
          '<text x="' + (cx + 10) + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="13" font-weight="700" style="fill:' + COL[k] + '">' + text + '</text>' +
          '<circle cx="' + (cx - 53) + '" cy="' + cy + '" r="8.5" style="fill:' + COL[k] + '"/><text x="' + (cx - 53) + '" y="' + (cy + 4.5) + '" text-anchor="middle" font-size="12" font-style="italic" font-weight="700" fill="#fff">i</text></g>';
      }
      [['f', 'd'], ['f', 'p'], ['d', 'p']].forEach(function (e) {
        var a = N[e[0]], b = N[e[1]], dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
        if (!labeled) {
          h += '<line x1="' + (a.x + ux * (RAD + 8)) + '" y1="' + (a.y + uy * (RAD + 8)) + '" x2="' + (b.x - ux * (RAD + 8)) + '" y2="' + (b.y - uy * (RAD + 8)) + '" stroke="#5b6675" stroke-width="2.4" marker-start="url(#ah' + id + e[0] + ')" marker-end="url(#ah' + id + e[1] + ')"/>';
          return;
        }
        [[e[0], e[1], 1], [e[1], e[0], -1]].forEach(function (pr) {
          var A = N[pr[0]], B = N[pr[1]], s = pr[2], off = 24, sx = A.x + s * ux * (RAD + 6) + s * nx * off, sy = A.y + s * uy * (RAD + 6) + s * ny * off, ex = B.x - s * ux * (RAD + 10) + s * nx * off, ey = B.y - s * uy * (RAD + 10) + s * ny * off;
          h += '<line x1="' + sx + '" y1="' + sy + '" x2="' + ex + '" y2="' + ey + '" stroke-width="2.4" style="stroke:' + COL[pr[0]] + '" marker-end="url(#ah' + id + pr[0] + ')"/>';
          h += pill((sx + ex) / 2, (sy + ey) / 2, 'n3-' + pr[0] + pr[1], SH[pr[0]] + ' ← ' + SH[pr[1]], pr[0]);
        });
      });
      ['f', 'd', 'p'].forEach(function (k) {
        var n = N[k];
        h += '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + RAD + '" style="fill:' + COL[k] + ';fill-opacity:.13"/><text x="' + n.x + '" y="' + (n.y - 31) + '" text-anchor="middle" font-size="' + (C ? 14 : 12) + '" font-weight="700" style="fill:' + COL[k] + '">' + (C ? SH[k] : NAME[k]) + '</text>';
        if (k === 'f') { h += '<text x="' + n.x + '" y="' + (n.y - 6) + '" text-anchor="middle" font-size="22" fill="currentColor">3</text><line x1="' + (n.x - 16) + '" y1="' + (n.y) + '" x2="' + (n.x + 16) + '" y2="' + n.y + '" stroke="currentColor" stroke-width="2"/><text x="' + n.x + '" y="' + (n.y + 23) + '" text-anchor="middle" font-size="22" fill="currentColor">4</text>'; }
        else { h += '<text x="' + n.x + '" y="' + (n.y + 9) + '" text-anchor="middle" font-size="26" fill="currentColor">' + (k === 'd' ? '0<tspan font-family="KaTeX_Main">.</tspan>75' : '75<tspan font-family="KaTeX_Main">%</tspan>') + '</text>'; }
      });
      return h + '</svg>';
    }
    /* روی گوشی (≤۵۶۰px) نقشهٔ فشرده و دکمه‌های لمسیِ مسیرها نمایش داده می‌شود؛ روی صفحهٔ عریض همان نقشهٔ قبلی */
    function map(labeled, id) {
      var SHN = { f: 'کسر', d: 'اعشار', p: 'درصد' };
      var h = mapSvg(labeled, id, false).replace('class="trifig"', 'class="trifig n3-wide"') + mapSvg(false, id, true).replace('class="trifig"', 'class="trifig n3-compact"');
      if (labeled) {
        h += '<div class="n3-tiplist">' + [['f', 'd'], ['d', 'f'], ['f', 'p'], ['p', 'f'], ['d', 'p'], ['p', 'd']].map(function (e) {
          return '' + UI.btn({ text: SHN[e[0]] + ' ← ' + SHN[e[1]] + ' <i class="n3-i">i</i>', type: 'plain', cls: 'tipg n3-tipbtn', data: { tip: 'n3-' + e[0] + e[1] }, attrs: { style: 'border-color:' + COL[e[0]] + ';color:' + COL[e[0]] } }) + '';
        }).join('') + '</div>';
      }
      return h;
    }

    /* ============ ۱) سه زبان، یک مقدار ============ */
    K.triLab = function (host) {
      var v, start, targets, PH = { f: 'مثلاً 3/4', d: 'مثلاً 0.75', p: 'مثلاً 75' };
      function given() { return start === 'f' ? fracTex(v) : start === 'd' ? decTex(v.n, v.d) : pctTex(v.n, v.d); }
      function chain() { return fracTex(v) + '=' + decTex(v.n, v.d) + '=' + pctTex(v.n, v.d); }
      function path() {
        return start === 'f' ? 'مسیر: کسر ← اعشار (صورت ÷ مخرج)، سپس اعشار ← درصد (ضرب در 100).'
          : start === 'd' ? 'مسیر: اعشار ← کسر (مخرج 10، 100 یا 1000 و ساده‌کردن)، سپس اعشار ← درصد (ضرب در 100).'
            : 'مسیر: درصد ← اعشار (تقسیم بر 100)، سپس درصد ← کسر (روی 100 گذاشتن و ساده‌کردن).';
      }
      function langMeta(k) {
        var label = k === 'f' ? 'کسر' : k === 'd' ? 'عدد اعشاری' : 'درصد';
        var icon;
        if (k === 'f') {
          icon = '<span class="n3-language-icon fr" aria-hidden="true"><span class="n3-fr-num">1</span><span class="n3-fr-bar"></span><span class="n3-fr-den">2</span></span>';
        } else if (k === 'd') {
          icon = '<span class="n3-language-icon dec" aria-hidden="true"><span class="n3-dec-outer"></span><span class="n3-dec-inner"></span></span>';
        } else {
          icon = '<span class="n3-language-icon pct" aria-hidden="true">%</span>';
        }
        return '<span class="n3-langmeta">' + icon + '<span class="n3-langlabel">' + label + '</span></span>';
      }
      function paint() {
        var h = '<p class="ask">مقدار عدد $' + given() + '$ را به دو شکل دیگر بنویس. اگر خواستی، با دکمهٔ «پاسخ را نشان بده» می‌توانی پاسخ درست را فوری ببینی:</p>';
        ['f', 'd', 'p'].forEach(function (k) {
          h += '<div class="n3-row">' + langMeta(k);
          if (k === start) {
            h += '<span class="n3-inbox n3-given-box">$' + given() + '$</span><span class="n3-mk"></span>';
          } else {
            h += '<input name="n03-f1" class="numin n3-in" data-nosign="1" data-k="' + k + '" type="text" dir="ltr" autocomplete="off" placeholder="' + PH[k] + '"><span class="n3-mk" data-k="' + k + '"></span>';
          }
          h += '</div>';
          if (k !== start) { h += '<div class="n3-msg" data-k="' + k + '"></div>'; }
        });
        host.innerHTML = rr(h + '<div class="opts n3-actions-44">' +
          '' + UI.btn({ text: 'بررسی', data: { ck: '1' } }) + '' +
          '' + UI.btn({ text: 'نمایش پاسخ', data: { sh: '1' } }) + '' +
          '' + UI.btn({ text: 'مثال بعدی', type: 'primary', data: { nx: '1', scroll: '' } }) + '' +
          '</div><div class="tlf"></div>');
        host.querySelectorAll('.n3-in').forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { check(); } }); });
      }
      function newQ() { var q = Calc.newTri(); v = q.v; start = q.start; targets = ['f', 'd', 'p'].filter(function (x) { return x !== start; }); paint(); }
      function check() {
        var allOk = true;
        targets.forEach(function (k) {
          var inp = host.querySelector('.n3-in[data-k="' + k + '"]'), mk = host.querySelector('.n3-mk[data-k="' + k + '"]'), ms = host.querySelector('.n3-msg[data-k="' + k + '"]'), msg = Calc.checkForm(k, inp.value, v);
          mk.textContent = msg ? '✗' : '✓'; mk.style.color = msg ? '#b83232' : '#1f8a4c'; ms.innerHTML = rr(msg);
          if (msg) { allOk = false; }
        });
        host.querySelector('.tlf').innerHTML = allOk ? rr(fb(true, 'درست است! ✓') + K.dm(chain()) + '<div class="ex"><p>' + path() + '</p></div>') : '';
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.ck) { check(); } else if (b.dataset.nx) { newQ(); }
        else if (b.dataset.sh) { host.querySelector('.tlf').innerHTML = rr(K.dm(chain()) + '<div class="ex"><p>' + path() + '</p></div>'); }
      });
      newQ();
    };

    /* ============ ۲) آزمایشگاه ارزش مکانی ============ */
    K.placeLab = function (host) {
      var v, k, stage, msg, PL = ['دهم', 'صدم', 'هزارم'];
      function newQ() { var q = Calc.newPlace(); k = q.k; v = q.v; stage = 1; msg = ''; paint(); }
      function chart() {
        var s = String(v.n), digs, h, full, i;
        while (s.length < k) { s = '0' + s; }
        digs = s.split('');
        full = '0.' + digs.join('');
        h = '<div class="scw dm"><div class="scan n3-scan" style="grid-template-columns:auto auto 10px repeat(' + k + ',auto)">';
        h += '<span></span><span class="ph">بخش صحیح</span><span></span>';
        for (i = 0; i < k; i++) { h += '<span class="ph">' + PL[i] + '</span>'; }
        h += '<span class="rl"><i>' + fa(full) + '</i></span>';
        h += '<span class="t">' + fa(0) + '</span><span class="pt">.</span>';
        for (i = 0; i < digs.length; i++) { h += '<span class="t">' + fa(digs[i]) + '</span>'; }
        h += '</div></div>';
        return h;
      }
      function paint() {
        var h = chart();
        if (stage === 1) {
          h += '<p class="ask">آخرین رقم در کدام جایگاه است؟ پس مخرج اولیهٔ کسر کدام است؟</p><div class="opts n3-place-den">' + [10, 100, 1000, 10000].map(function (d) { return '' + UI.btn({ text: fa(d), data: { den: d } }) + ''; }).join('') + '</div>';
        } else if (stage === 2) {
          h += K.dm(decTex(v.n, v.d) + '=\\frac{' + v.n + '}{' + v.d + '}') + '<p class="ask">حالا کسر را تا جای ممکن ساده کن:</p><div class="n3-row n3-place-answer"><input name="n03-f2" class="numin n3-in" data-nosign="1" type="text" dir="ltr" autocomplete="off" placeholder="مثلاً 9/200"></div>';
        } else {
          h += K.dm(decTex(v.n, v.d) + '=\\frac{' + v.n + '}{' + v.d + '}=' + fracTex(simp(v.n, v.d)));
        }
        h += '<div class="plf">' + msg + '</div><div class="opts">' +
          (stage == 2 ? '' + UI.btn({ text: 'بررسی', data: { ck: '1' } }) + '' : '') +
          '' + UI.btn({ text: (stage === 3 ? 'مثال بعدی' : 'عدد دیگر'), type: 'primary', data: { nx: '1', scroll: '.scw' } }) + '</div>';
        host.innerHTML = rr(h);
        var inp = host.querySelector('.n3-in'); if (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { check(); } }); }
      }
      function check() {
        var r = Calc.checkPlace(host.querySelector('.n3-in').value, v);
        if (!r.ok) { msg = fb(false, r.msg); paint(); return; }
        stage = 3; msg = fb(true, 'درست است! ✓') + '<div class="ex"><p>صورت و مخرج را بر ' + fa(gcd(v.n, v.d)) + ' تقسیم کردیم.</p></div>'; paint();
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.den) {
          if (+b.dataset.den === v.d) { stage = 2; msg = ''; } else { msg = fb(false, 'آخرین رقم در جایگاه «' + PL[k - 1] + '» است؛ پس مخرج اولیه ' + fa(v.d) + ' می‌شود.'); }
          paint();
        } else if (b.dataset.ck) { check(); } else if (b.dataset.nx) { newQ(); }
      });
      newQ();
    };

    /* ============ ۳) درصدساز: بنویس، درصدش را از چهار گزینه انتخاب کن، بعد محاسبه را ببین ============ */
    K.percentMaker = function (host) {
      var cur = null, lastInput = null;
      host.innerHTML = rr('<p class="ask">یک کسر (مثل 7/8) یا یک عدد اعشاری (مثل 0.375) بنویس. بعد روی دکمهٔ «درصدش چند است؟» بزن و در نهایت از میان چهار گزینه انتخاب کن. (اگر عددی به ذهنت نمی‌رسد، با دکمهٔ چرخشِ کنار کادر، یک مثال تصادفی بساز.)</p><div class="n3-pm-controls"><div class="n3-pm-entry"><input name="n03-f3" class="numin n3-in" data-nosign="1" type="text" dir="ltr" autocomplete="off" placeholder="مثلاً 7/8 یا 0.375">' + UI.btn({ text: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.4-4.8L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.8L21 15"/><path d="M21 20v-5h-5"/></svg>', cls: 'n3-pm-rnd', data: { rnd: '1' }, attrs: { 'aria-label': 'مثال تصادفی', title: 'مثال تصادفی' } }) + '</div>' + UI.btn({ text: 'درصدش چند است؟', type: 'primary', data: { go: '1' } }) + '</div><div class="pmo"></div>');
      var inp = host.querySelector('.n3-in'), out = host.querySelector('.pmo');
      function go() {
        var s = inp.value.trim(), r = Calc.readPercent(s);
        if (r.err) { out.innerHTML = rr(fb(false, r.err === 'frac' ? 'کسر را به شکل صورت/مخرج بنویس (مخرج صفر نباشد)؛ مثلاً $7/8$.' : 'یک عدد اعشاری با حداکثر چهار رقم اعشار بنویس؛ مثلاً $0.375$.')); cur = null; lastInput = null; return; }
        if (cur && lastInput === s) { return; }
        lastInput = s;
        var q = Calc.percentQ(r);
        cur = { list: q.options.map(function (o) { return { h: '$' + o.tex + '$', ok: o.ok, m: o.m }; }), lines: q.lines, fin: q.fin, note: q.approxFrac ? '<p>این کسر اعشار متناوب دارد؛ پس درصدش را تقریبی (با یک رقم اعشار) نوشته‌ایم.</p>' : '' };
        out.innerHTML = rr('<div class="mc">' + cur.list.map(function (o, i) { return '' + UI.btn({ text: o.h, type: 'opt', data: { q: i } }) + ''; }).join('') + '</div><div class="pmf"></div>');
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.go) { go(); }
        else if (b.dataset.rnd) {
          inp.value = Calc.randomPercentInput();
          go();
        } else if (b.dataset.q !== undefined && cur) {
          var i = +b.dataset.q, o = cur.list[i];
          out.querySelectorAll('.mc .opt').forEach(function (x, k) { x.disabled = true; if (cur.list[k].ok) { x.classList.add('right'); } else if (k === i) { x.classList.add('wrong'); } });
          out.querySelector('.pmf').innerHTML = rr(fb(!!o.ok, o.ok ? 'درست است! ✓' : o.m) + '<div class="ex"><p>محاسبه:</p>' + AL(cur.lines) + K.dm(cur.fin) + cur.note + '</div>');
        }
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { go(); } });
    };

    /* ---------- آزمون سؤال‌به‌سؤال: «سؤال n از m»، قبلی/بعدی، نتیجه و مجموعهٔ جدید ---------- */

    /* ============ ۴) شکار خطا ============ */
    K.errHunt = function (host) {
      var plan;
      H.final(host, [0, 1, 2, 3, 4].map(function (k) {
        return function () {
          var it, ok;
          if (k === 0) { plan = Calc.errPlan(); }
          ok = plan.flags[k]; it = Calc.mkItem(plan.types[k], ok);
          return ({ ask: 'این برابری درست است یا نادرست؟', fig: K.dm(it.tex), expl: function () { return itemWhy(it); }, cont: 'mc m2 tf-row', opts: [{ h: 'درست', ok: ok, m: 'این برابری نادرست است.' }, { h: 'نادرست', ok: !ok, m: 'این برابری درست است.' }] });
        };
      }));
    };

    /* ============ ۵) پایان‌پذیر یا متناوب؟ — بازی دسته‌بندی: کارت را بردار، در سینی بگذار ============ */
    K.periodLab = function (host) {
      var TITLES = ['پایان‌پذیر', 'متناوب ساده', 'متناوب مرکب'];
      var WHY = ['تقسیم تمام شد (باقی‌مانده صفر).', 'تکرار درست بعد از ممیز شروع می‌شود.', 'ابتدا چند رقم غیرتکراری می‌آید، بعد تکرار شروع می‌شود.'];
      function cards() {
        return Calc.periodCards().map(function (c) {
          var f = c.frac, dec = c.dec;
          return { t: '$' + f + '$', p: '$' + f + '=' + dec + '$', b: String(c.k), w: 'درست است! ' + WHY[c.k], x: 'بسط اعشاری این کسر ' + '$' + (f + '=' + dec) + '$' + ' است. ببین تقسیم تمام می‌شود یا نه، و اگر تمام نمی‌شود تکرار از کجا شروع می‌شود؛ بعد دوباره امتحان کن.' };
        });
      }
      K.binSort(host, {
        ask: 'کارت را بکش و در سینیِ مناسبِ نوع اعشارش رها کن؛ یا کارت را انتخاب کن و روی سینی بزن.', again: 'دست جدید',
        bins: TITLES.map(function (t, k) { return { id: String(k), t: t }; }), items: cards,
        wrong: function (it) { return it.x; }
      });
    };

    /* ============ آزمون پایانی (۵ سؤال تصادفی) ============ */
    K.finalN03 = function (host) {
      var opt = function (o) { return { h: '$' + o.tex + '$', ok: o.ok, m: o.m }; };
      /* متن سؤال و توضیح هر نوع؛ عددها و گزینه‌ها از N03.calc.js */
      var VIEW = {
        fracToDec: function (q) { var n = q.v.n, d = q.v.d; return { ask: 'کسر ' + '$' + fracTex(q.v) + '$' + ' برابر کدام عدد اعشاری است؟', why: '<p>' + '$' + (fracTex(q.v) + '=' + n + '\\div' + d + '=' + decTex(n, d)) + '$' + '</p>', opts: q.options.map(opt) }; },
        decToFrac: function (q) { var D = decTex(q.v.n, q.v.d); return { ask: 'عدد ' + '$' + D + '$' + ' با کدام کسرِ ساده‌شده برابر است؟', why: '<p>' + '$' + (D + '=\\frac{' + q.v.n + '}{1000}=' + fracTex(q.s)) + '$' + '</p>', opts: q.options.map(opt) }; },
        fracToPct: function (q) { var n = q.v.n, d = q.v.d; return { ask: 'کسر ' + '$' + fracTex(q.v) + '$' + ' برابر چند درصد است؟', why: '<p>' + '$' + (fracTex(q.v) + '=' + decTex(n, d) + '\\Rightarrow ' + decTex(n, d) + '\\times100=' + decTex(100 * n, d)) + '$' + '</p>', opts: q.options.map(opt) }; },
        pctToDec: function (q) { var P = decTex(q.v.n, q.v.d); return { ask: 'عدد ' + '$' + (P + '\\%') + '$' + ' به شکل اعشاری کدام است؟', why: '<p>' + '$' + (P + '\\%=' + P + '\\div100=' + decTex(q.v.n, q.v.d * 100)) + '$' + '</p>', opts: q.options.map(opt) }; },
        whichTrue: function (q) { return { ask: 'کدام برابری درست است؟', why: itemWhy(q.good), opts: q.options.map(function (o) { return o.ok ? { h: '$' + o.tex + '$', ok: true } : { h: '$' + o.tex + '$', m: 'این برابری نادرست است.' + itemWhy(o.item) }; }) }; }
      };
      H.final(host, Calc.KINDS.map(function (kind) { return function () { var v = VIEW[kind](Calc.finalQ(kind)); return ({ ask: v.ask, expl: function () { return v.why; }, opts: v.opts }); }; }));
    };

    /* ---------- محتوای دیالوگ‌های i ---------- */
    var DIVHTML = '<p>در تقسیم دو عدد، چهار عدد مهم داریم. آن‌ها را این‌طور می‌چینیم. برای مثال: $' + T`17\div5` + '$</p>' +
      '<div style="text-align:center"><div class="n3-longdiv"><div class="lhs"><div class="top">$17$</div><div class="sub">$-15$</div><div class="rem">$2$</div></div><div class="rhs"><div class="divisor"><span style="color:blue">$5$</span></div><div class="quot"><span style="color:crimson">$3$</span></div></div></div></div>' +
      '<p><b>مقسوم</b> (<span>$17$</span>)، <b style="color:blue">مقسوم‌علیه</b> (<span style="color:blue">$5$</span>)، <b style="color:crimson">خارج‌قسمت</b> (<span style="color:crimson">$3$</span>) و <b style="color:green">باقی‌مانده</b> (<span style="color:green">$2$</span>) همیشه در این رابطه‌اند:</p>' +
      '<div class="dm">$' + T`17={\color{blue}5}\times{\color{crimson}3}+{\color{green}2}\qquad(0\le 2\lt 5)` + '$</div>' +
      '<p style="margin:0">برای مثال:</p><p style="margin-top:0">در تقسیم اعشاری همین کار را تکرار می‌کنیم: بعد از ممیز، کنار هر باقی‌مانده یک صفر می‌گذاریم و دوباره «تقسیم» می‌کنیم؛ هر بار یک رقم دیگر از خارج‌قسمت به دست می‌آید.</p>';
    var ex = function (a) { return K.dm(a); };
    var MAPTIPS = {
      'n3-fd': ['کسر ← اعشار', '<p>صورت را بر مخرج تقسیم کن. اگر بتوانی مخرج را با ضرب به 10، 100 یا 1000 برسانی، اعشار را بدون تقسیم هم می‌خوانی.</p>' + ex(T`\frac{3}{4}=3\div4=0.75`)],
      'n3-df': ['اعشار ← کسر', '<p>رقم‌های بعد از ممیز را بشمار؛ عدد را بدون ممیز روی 10، 100 یا 1000 … بگذار و کسر را ساده کن.</p>' + ex(T`0.75=\frac{75{\color{crimson}\scriptsize\div25}}{100{\color{crimson}\scriptsize\div25}}=\frac{3}{4}`)],
      'n3-dp': ['اعشار ← درصد', '<p>عدد اعشاری را در 100 ضرب کن (ممیز دو جایگاه به راست) و علامت درصد بگذار.</p>' + ex(T`0.75\times100=75\%`)],
      'n3-pd': ['درصد ← اعشار', '<p>عدد درصد را بر 100 تقسیم کن (ممیز دو جایگاه به چپ).</p>' + ex(T`75\%=75\div100=0.75`)],
      'n3-pf': ['درصد ← کسر', '<p>عدد درصد را روی 100 بگذار و کسر را ساده کن.</p>' + ex(T`75\%=\frac{75{\color{crimson}\scriptsize\div25}}{100{\color{crimson}\scriptsize\div25}}=\frac{3}{4}`)],
      'n3-fp': ['کسر ← درصد', '<p>راه اول: کسر را به اعشار تبدیل کن و در 100 ضرب کن. راه دوم: اگر شد مخرج را به 100 برسان؛ صورتِ جدید همان درصد است.</p>' + ex(T`\frac{3}{4}=0.75=75\%`)]
    };

    return {
      html: function () {
        Object.keys(MAPTIPS).forEach(function (k) { tipBtn(k, MAPTIPS[k][0], MAPTIPS[k][1]); });
        var host = function (id) { return '<div class="cover n3-w" id="' + id + '" style="animation:none"></div>'; };
        var G = function (n) { return '\\color{crimson}' + n; };
        return ([
          /* ───────── ۱ ───────── */
          K.sn('1', 'سه زبان برای یک مقدار'),
          '<p>سه‌چهارمِ یک کل را به سه شکل می‌شود نوشت: کسر، عدد اعشاری و درصد. شکل‌ها فرق می‌کنند، اما مقدار همان است:</p>', map(false, 'a'),
          K.dm(T`\frac{3}{4}=0.75=75\%`),
          T`<p>کسر $\frac{3}{4}$ یعنی 3 را بر 4 تقسیم کن. عدد اعشاری $0.75$ یعنی 75 صدم، و درصد $75\%$ یعنی 75 از هر 100.</p>`,
          '<p>هدف این درس این است که با داشتن یکی از این سه شکل، دو شکل دیگر را بسازی. روی شکل بالا شش مسیر هست (روی هر پیکان یک مسیر). در بخش‌های 3 تا 8 آن‌ها را یکی‌یکی یاد می‌گیری و در بخش 9 دوباره روی نقشه مرورشان می‌کنی.</p>',

          /* ───────── ۲ ───────── */
          K.sn('2', 'پیش از شروع: اعشارِ یک کسر چه شکلی دارد؟'),
          '<p>برای تبدیل کسر به اعشار، صورت را بر مخرج تقسیم می‌کنیم. این تقسیم همیشه یک‌جور تمام نمی‌شود؛ سه حالت پیش می‌آید.</p>',
          '<h4>حالت اول: اعشار پایان‌پذیر</h4><p>گاهی تقسیم بعد از چند رقم تمام می‌شود (باقی‌مانده صفر می‌شود):</p>', AL([T`\frac{1}{4}&=1\div4=0.25`, T`\frac{3}{8}&=3\div8=0.375`]),
          '<p>به این اعشارها «پایان‌پذیر» می‌گوییم.</p>',
          '<h4>حالت دوم: اعشار متناوب</h4><p>گاهی تقسیم هیچ‌وقت تمام نمی‌شود و یک رقم یا گروهی از رقم‌ها دوباره و دوباره تکرار می‌شود. برای کوتاه‌نویسی، روی رقم‌های تکرارشونده خط می‌کشیم:</p>',
          AL([T`\frac{1}{3}&=0.3333\ldots=0.\overline{3}`, T`\frac{1}{11}&=0.090909\ldots=0.\overline{09}`]),
          '<p>در این دو مثال تکرار درست بعد از ممیز شروع می‌شود؛ به آن «متناوب ساده» می‌گوییم. اگر پیش از تکرار چند رقم غیرتکراری بیاید، «متناوب مرکب» است:</p>', K.dm(T`\frac{1}{6}=0.1666\ldots=0.1\overline{6}`),
          K.box('note', 'یادآوری', T`<p>هر عدد گویا (هر کسر) اعشاری پایان‌پذیر یا متناوب دارد. عددهایی مثل $\pi=3.14159\ldots$ که اعشارشان نه تمام می‌شود و نه تکرار دارد، گویا نیستند و «گنگ» نام دارند؛ اینجا فقط برای آشنایی گفته شد.</p>`),
          K.box('note', 'برای کنجکاوها', T`<p>اگر مخرجِ کسرِ ساده‌شده فقط عامل‌های 2 و 5 داشته باشد (مثل 4، 8، 20 و 25)، اعشارش پایان‌پذیر است: $\frac{7}{20}=0.35$. اگر عامل دیگری داشته باشد، متناوب است: $\frac{7}{30}=0.2\overline{3}$.</p>`),
          K.box('note', 'در این درس', T`<p>نوشتن اعشار متناوب به‌صورت کسر در این درس نیست. درصدِ کسرهایی مثل $\frac{1}{3}$ را هم تقریبی می‌نویسیم.</p>`),
          '<h4>بازی دسته‌بندی</h4><p>چند کسر را بر اساس نوع اعشارشان در سینی‌ها بگذار:</p>', host('n3e'),

          /* ───────── ۳ ───────── */
          K.sn('3', 'مسیر اول: از کسر به عدد اعشاری'),
          '<h4>راه اول: تقسیم</h4><p>هر کسر یک تقسیم است؛ پس برای رسیدن به اعشار، صورت را بر مخرج تقسیم می‌کنیم:</p>',
          W(hf('صورت', 'مخرج') + ' = صورت ÷ مخرج'),
          '<p>برای مثال:</p>', AL([T`\frac{1}{4}&=1\div4=0.25`, T`\frac{3}{5}&=3\div5=0.6`]),
          T`<h4>مثال: $\frac{7}{8}$</h4><p>چون 7 از 8 کوچک‌تر است، خارج‌قسمت صحیح صفر می‌شود و بعد از ممیز ادامه می‌دهیم: هر بار کنار باقی‌مانده یک صفر می‌گذاریم و دوباره «تقسیم» ${tipBtn('n3-div', 'یادآوری: الگوریتم تقسیم', DIVHTML)} می‌کنیم. رقم‌های خارج‌قسمت را قرمز نوشته‌ایم:</p>`,
          AL([T`70&=8\times{${G(8)}}+6`, T`60&=8\times{${G(7)}}+4`, T`40&=8\times{${G(5)}}+0`]),
          '<p>باقی‌مانده صفر شد؛ پس تقسیم تمام شده است. رقم‌های قرمز را به‌ترتیب بعد از ممیز می‌نویسیم:</p>', K.dm(T`\frac{7}{8}=0.{${G(875)}}`),
          '<h4>راه دوم: مخرج 10، 100 یا 1000</h4><p>اگر بتوانیم صورت و مخرج را در یک عدد ضرب کنیم تا مخرج 10، 100 یا 1000 شود، اعشار را بدون تقسیم می‌خوانیم. چون صورت و مخرج را در یک عدد ضرب می‌کنیم، مقدار کسر تغییر نمی‌کند. عددِ ضرب‌شده را قرمز نوشته‌ایم:</p>',
          AL([T`\frac{3}{5}&=${C(3, 5, tm, 2)}=\frac{6}{10}=0.6`, T`\frac{1}{4}&=${C(1, 4, tm, 25)}=\frac{25}{100}=0.25`, T`\frac{7}{8}&=${C(7, 8, tm, 125)}=\frac{875}{1000}=0.875`]),
          K.box('note', 'جمع‌بندی مسیر اول', '<ul><li>صورت را بر مخرج تقسیم کن.</li><li>اگر باقی‌مانده صفر شد، اعشار پایان‌پذیر است؛ اگر الگوی تکراری پیدا شد، متناوب است.</li><li>اگر مخرج با یک ضرب به 10، 100 یا 1000 برسد، اعشار را مستقیم می‌خوانی.</li></ul>'),

          /* ───────── ۴ ───────── */
          K.sn('4', 'مسیر دوم: از عدد اعشاری به کسر'),
          '<p>عدد را بدون ممیز می‌نویسیم و روی مخرجی می‌گذاریم که از ارزش مکانیِ آخرین رقم به دست می‌آید. بعد کسر را ساده می‌کنیم.</p>',
          K.tbl(['ارزش مکانی آخرین رقم', 'مخرج اولیه', 'مثال'], [['دهم', '10', T`$0.7=\frac{7}{10}$`], ['صدم', '100', T`$0.07=\frac{7}{100}$`], ['هزارم', '1000', T`$0.007=\frac{7}{1000}$`]]),
          T`<h4>مثال اول: $0.6$</h4><p>آخرین رقم در جایگاه دهم است؛ پس مخرج 10 می‌شود. بعد صورت و مخرج را بر 2 تقسیم می‌کنیم:</p>`, AL([T`0.6&=\frac{6}{10}`, T`&=${C(6, 10, dv, 2)}=\frac{3}{5}`]),
          T`<h4>مثال دوم: $0.25$</h4><p>آخرین رقم در جایگاه صدم است؛ پس مخرج 100 می‌شود:</p>`, AL([T`0.25&=\frac{25}{100}`, T`&=${C(25, 100, dv, 25)}=\frac{1}{4}`]),
          T`<h4>مثال سوم: $0.045$</h4><p>آخرین رقم ($5$) در جایگاه هزارم است؛ پس مخرج 1000 می‌شود. صفرِ اول هم جزو رقم‌هاست و باید شمرده شود:</p>`, AL([T`0.045&=\frac{45}{1000}`, T`&=${C(45, 1000, dv, 5)}=\frac{9}{200}`]),
          K.box('err', '⚠ اشتباه رایج', T`<p>بعضی‌ها $0.045$ را $\frac{9}{20}$ می‌نویسند. اما $\frac{9}{20}=0.45$ است، یعنی ده برابرِ $0.045$. برای اینکه اشتباه نکنی، همیشه تعداد رقم‌های بعد از ممیز را بشمار: سه رقم یعنی مخرج 1000.</p>`),
          T`<h4>مثال چهارم: صفرِ آخر</h4>`, AL([T`0.750&=\frac{750}{1000}`, T`&=${C(750, 1000, dv, 250)}=\frac{3}{4}`]),
          T`<p>همین جواب را از $0.75$ هم می‌گیریم؛ پس صفرِ آخر اعشار را می‌شود حذف کرد: $0.750=0.75$. اما صفرِ میان ممیز و رقم‌های دیگر، مثل صفر در $0.045$، را نمی‌شود حذف کرد.</p>`,
          T`<h4>مثال پنجم: عددی با بخش صحیح</h4><p>بخش صحیح را هم همراه عدد می‌نویسیم:</p>`, AL([T`1.25&=\frac{125}{100}`, T`&=${C(125, 100, dv, 25)}=\frac{5}{4}`]),
          '<h4>آزمایشگاه ارزش مکانی</h4><p>جایگاه رقم‌ها را ببین، مخرج را انتخاب کن و کسر را ساده کن:</p>', host('n3b'),

          /* ───────── ۵ ───────── */
          K.sn('5', 'مسیر سوم: از عدد اعشاری به درصد'),
          '<p>درصد یعنی «از هر 100». پس برای تبدیل عدد اعشاری به درصد، آن را در 100 ضرب می‌کنیم:</p>', W('درصد = عدد اعشاری × 100'),
          '<p>ضرب در 100 یعنی ممیز دو جایگاه به راست می‌رود؛ اگر رقمی نماند، صفر می‌گذاریم.</p>',
          T`<h4>مثال‌ها</h4>`, '<div class="n03-times100-examples"><div class="n03-times100-desktop">' + K.dm(T`0.5\times100=50\;\Rightarrow\;0.5=50\%`) + K.dm(T`0.875\times100=87.5\;\Rightarrow\;0.875=87.5\%`) + K.dm(T`0.045\times100=4.5\;\Rightarrow\;0.045=4.5\%`) + '</div><div class="n03-times100-mobile">' + K.dm(T`0.5\times100=50`) + K.dm(T`\Rightarrow\;0.5=50\%`) + K.dm(T`0.875\times100=87.5`) + K.dm(T`\Rightarrow\;0.875=87.5\%`) + K.dm(T`0.045\times100=4.5`) + K.dm(T`\Rightarrow\;0.045=4.5\%`) + '</div></div>',
          T`<p>درصد لازم نیست عدد صحیح باشد؛ $87.5\%$ و $4.5\%$ جواب‌های کاملاً درستی‌اند.</p>`,
          K.box('err', '⚠ اشتباه رایج', T`<p>نمی‌شود فقط علامت درصد را کنار عدد اعشاری گذاشت. نوشتن $0.75=0.75\%$ نادرست است؛ چون $0.75\%$ کمتر از یک درصد است. درست این است که اول در 100 ضرب کنیم: $0.75=75\%$.</p>`),

          /* ───────── ۶ ───────── */
          K.sn('6', 'مسیر چهارم: از درصد به عدد اعشاری'),
          '<p>این مسیر برعکس مسیر قبل است. برای تبدیل درصد به عدد اعشاری، عدد درصد را بر 100 تقسیم می‌کنیم:</p>', W('عدد اعشاری = درصد ÷ 100'),
          '<p>یعنی ممیز دو جایگاه به چپ می‌رود.</p>',
          T`<h4>مثال‌ها</h4>`, K.dm(T`35\%=35\div100=0.35`), K.dm(T`8\%=8\div100=0.08`), K.dm(T`125\%=125\div100=1.25`),
          '<p>درصد می‌تواند از 100 بیشتر باشد؛ در این حالت عدد اعشاریِ متناظر از 1 بزرگ‌تر می‌شود.</p>',
          T`<h4>درصدهای اعشاری</h4>`, AL([T`4.5\%&=4.5\div100=0.045`, T`0.5\%&=0.5\div100=0.005`]),
          K.box('err', '⚠ اشتباه رایج', T`<ul><li><b>8% را 0.8 نوشتن:</b> $8\%$ یعنی 8 از هر 100؛ یعنی 8 صدم، یعنی $0.08$. اگر $0.8$ بنویسیم، مقدار ده برابر می‌شود، چون $0.8=80\%$.</li><li><b>نیم درصد و پنجاه درصد:</b> $0.5\%$ و $50\%$ یکی نیستند. $0.5\%$ یعنی نیم درصد، یعنی نیمِ یک صدم: $0.5\%=0.005$. اما $50\%$ یعنی نصفِ کل: $50\%=0.5$.</li></ul>`),

          /* ───────── ۷ ───────── */
          K.sn('7', 'مسیر پنجم: از درصد به کسر'),
          '<p>برای تبدیل درصد به کسر، عدد درصد را روی 100 می‌گذاریم و کسر را ساده می‌کنیم:</p>', K.dm(T`p\%=\frac{p}{100}`),
          T`<h4>مثال اول: $40\%$</h4>`, AL([T`40\%&=\frac{40}{100}`, T`&=${C(40, 100, dv, 20)}=\frac{2}{5}`]),
          T`<h4>مثال دوم: $75\%$</h4>`, AL([T`75\%&=\frac{75}{100}`, T`&=${C(75, 100, dv, 25)}=\frac{3}{4}`]),
          T`<h4>مثال سوم: درصد اعشاری، $87.5\%$</h4><p>اگر 87.5 را روی 100 بگذاریم، صورت اعشاری می‌شود. بهتر است اول درصد را به عدد اعشاری تبدیل کنیم و بعد مثل مسیر دوم پیش برویم:</p>`,
          AL([T`87.5\%&=0.875=\frac{875}{1000}`, T`&=${C(875, 1000, dv, 125)}=\frac{7}{8}`]),

          /* ───────── ۸ ───────── */
          K.sn('8', 'مسیر ششم: از کسر به درصد'),
          '<p>برای تبدیل کسر به درصد دو راه داریم.</p>',
          '<h4>راه اول: اول اعشار، بعد درصد</h4><p>ابتدا کسر را به اعشار تبدیل می‌کنیم و بعد آن را در 100 ضرب می‌کنیم:</p>',
          AL([T`\frac{7}{8}&=7\div8=0.875`, T`0.875\times100&=87.5`]), K.dm(T`\frac{7}{8}=87.5\%`),
          '<p>این راه برای همهٔ کسرها جواب می‌دهد.</p>',
          '<h4>راه دوم: مخرج 100</h4><p>اگر بتوانیم مخرج را با ضرب به 100 برسانیم، صورتِ جدید همان درصد است:</p>',
          AL([T`\frac{3}{4}&=${C(3, 4, tm, 25)}=\frac{75}{100}=75\%`, T`\frac{1}{5}&=${C(1, 5, tm, 20)}=\frac{20}{100}=20\%`]),
          T`<p>این راه برای کسرهایی مثل $\frac{1}{2}$، $\frac{1}{4}$ و $\frac{1}{5}$ سریع است. اما برای $\frac{7}{8}$ ممکن نیست، چون 100 بر 8 بخش‌پذیر نیست؛ آنجا راه اول بهتر است.</p>`,
          T`<h4>کسر بزرگ‌تر از 1</h4><p>کسری که از 1 بزرگ‌تر باشد، بیش از 100% است:</p>`, K.dm(T`\frac{5}{4}=1.25=125\%`),
          T`<h4>وقتی اعشار تمام نمی‌شود</h4><p>برای $\frac{1}{3}=0.\overline{3}$ هم راه اول را می‌رویم؛ اما چون رقم‌ها تمام نمی‌شوند، درصد را تقریبی می‌نویسیم:</p>`, K.dm(T`0.\overline{3}\times100=33.\overline{3}\approx33.3\%`),
          '<h4>درصدساز</h4><p>هر کسر یا عدد اعشاری دلخواه را بنویس؛ درصدش را از میان چهار گزینه پیدا کن و بعد محاسبهٔ کامل را ببین:</p>', host('n3c'),

          /* ───────── ۹ ───────── */
          K.sn('9', 'نقشهٔ راه: بین سه زبان چطور حرکت کنیم؟'),
          '<p>همهٔ مسیرها را روی یک نقشه ببین. روی هر پیکان، دکمهٔ <b>i</b> هست؛ آن را بزن تا روش آن مسیر را با یک مثال ببینی.</p>', map(true, 'b'),
          '<p>اگر مسیر مستقیم سخت بود، از شکل سوم کمک بگیر. مثلاً برای تبدیل $\\frac{7}{8}$ به درصد، اول آن را به $0.875$ تبدیل کن و بعد در 100 ضرب کن. برای نمونه، یک مقدار را به هر دو شکل دیگر می‌نویسیم:</p>',
          K.dm(T`0.6=\frac{3}{5}=60\%`), K.dm(T`45\%=0.45=\frac{9}{20}`),
          K.tbl(['مسیر', 'روش'], [['کسر ← اعشار', 'تقسیم صورت بر مخرج'], ['اعشار ← کسر', 'مخرج 10، 100 یا 1000 و ساده‌کردن'], ['اعشار ← درصد', 'ضرب در 100'], ['درصد ← اعشار', 'تقسیم بر 100'], ['درصد ← کسر', 'عدد درصد روی 100 و ساده‌کردن'], ['کسر ← درصد', 'اول اعشار، بعد ضرب در 100 (یا مخرج 100)']]),

          /* ───────── ۱۰ ───────── */
          K.sn('10', 'تمرین‌های تعاملی'),
          '<h4>سه زبان، یک مقدار</h4><p>یکی از سه شکل داده شده است. دو شکل دیگر را بنویس:</p>', host('n3a'),
          '<h4>شکار خطا</h4><p>پنج برابری می‌بینی؛ بعضی‌شان درست‌اند و بعضی نادرست. هر کدام را تشخیص بده:</p>', host('n3d'),

          /* ───────── ۱۱ ───────── */
          K.sn('11', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که از اول شروع کنی، سؤال‌ها عوض می‌شوند.</p>', host('n3f'),
          K.box('sum', 'جمع‌بندی', '<ul><li>کسر را با تقسیم صورت بر مخرج (یا رساندن مخرج به 10، 100، 1000) به اعشار تبدیل کن.</li><li>اعشار را با توجه به ارزش مکانی آخرین رقم به کسر تبدیل کن و ساده‌اش کن.</li><li>اعشار ← درصد: ضرب در 100. درصد ← اعشار: تقسیم بر 100.</li><li>درصد ← کسر: عدد را روی 100 بگذار و ساده کن. کسر ← درصد: اول اعشار، بعد ضرب در 100.</li><li>اعشار پایان‌پذیر و متناوب را از هم تشخیص بده.</li><li>مراقب جابه‌جایی ممیز باش: صدم و هزارم را با هم اشتباه نگیر، و صفرِ بعد از ممیز را حذف نکن.</li></ul><p>این مهارت در فصل آمار و احتمال هم به کارت می‌آید؛ آنجا هم باید مقدارها را به شکل‌های مختلف بنویسی و با هم مقایسه کنی.</p>')
        ].join(''));
      },
      init: function (panel) {
        K.triLab(panel.querySelector('#n3a')); K.placeLab(panel.querySelector('#n3b')); K.percentMaker(panel.querySelector('#n3c'));
        K.errHunt(panel.querySelector('#n3d')); K.periodLab(panel.querySelector('#n3e')); K.finalN03(panel.querySelector('#n3f'));
      }
    };
  }
};
