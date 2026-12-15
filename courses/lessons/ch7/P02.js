/* درس مهارت P02 — فضای نمونه و پیشامد (فصل ۷) */
window.LESSONS = window.LESSONS || {};
/* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
window.LESSONS.P02 = { css: true,
  needs: ['utils', 'kit'],
  setup: function (K0) {
    var ML = window.MathLite, fa = ML.fa, rr = ML.renderRich, abs = Math.abs, df = K0.df;
    var _u = K0._u, R = _u.R, M = _u.M, shuffle = _u.shuffle;
    var K = Object.create(K0);   // K0 = هستهٔ مشترک؛ K = همان + ابزارهای اختصاصی این درس
    var H = K0.lk(K);
    var refs = H.refs, uniqBy = H.uniqBy, pick = H.pick;  /* ابزارهای مشترک: lessonkit.js */
    var T = String.raw;
    var tg = function (label, inner) { return '<div class="nleq vd"><span class="tg">' + label + '</span>' + inner + '</div>'; };
    var cards3 = H.cards3;
    /* جدول فراوانی/داده جمع‌وجور؛ rows: آرایهٔ ردیف‌ها (ردیف اول سرستون) — hl: اندیس ستون برجسته */
    /* نمودار ستونی SVG: o={labels,vals,max,step,w,h,hi(اندیس برجسته),showVals,ylab,title,interactive} */

    var SETS = {
      coin: { n: 'یک سکه', o: ['رو', 'پشت'] },
      die: { n: 'یک تاس', o: [1, 2, 3, 4, 5, 6] },
      coin2: { n: 'دو سکه', o: ['رو-رو', 'رو-پشت', 'پشت-رو', 'پشت-پشت'] },
      cd: { n: 'سکه و تاس', o: [] }
    };
    ['رو', 'پشت'].forEach(function (c) { [1, 2, 3, 4, 5, 6].forEach(function (d) { SETS.cd.o.push(c + '-' + fa(d)); }); });
    var fo = function (o) { return typeof o === 'number' ? fa(o) : o; };
    var setTxt = function (arr) { return '<span class="sx">' + M('\\{') + arr.map(function (o) { return '<span class="it">' + fo(o) + '</span>'; }).join('<span class="cm">،</span>') + M('\\}') + '</span>'; };
    function treeSVG() {
      var s = '<svg viewBox="0 0 300 200" style="max-width:320px;display:block;margin:6px auto;direction:ltr" aria-hidden="true">';
      var L = function (x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#14213d" stroke-width="2.4"/>'; };
      var N = function (x, y, t, c) { return '<rect x="' + (x - 24) + '" y="' + (y - 13) + '" width="48" height="26" rx="8" fill="' + c + '" stroke="#14213d" stroke-width="2"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="12.5" font-weight="bold" font-family="Tahoma" fill="#14213d">' + t + '</text>'; };
      s += L(150, 24, 80, 84) + L(150, 24, 220, 84) + L(80, 84, 40, 150) + L(80, 84, 120, 150) + L(220, 84, 180, 150) + L(220, 84, 260, 150);
      s += N(150, 20, 'شروع', '#ffc233') + N(80, 84, 'رو', '#7fd0c3') + N(220, 84, 'پشت', '#f2a6c0');
      s += N(40, 150, 'رو', '#bfe8e0') + N(120, 150, 'پشت', '#fde7ef') + N(180, 150, 'رو', '#bfe8e0') + N(260, 150, 'پشت', '#fde7ef');
      s += '<text x="40" y="186" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#14213d">رو-رو</text><text x="120" y="186" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#14213d">رو-پشت</text><text x="180" y="186" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#14213d">پشت-رو</text><text x="260" y="186" text-anchor="middle" font-size="12" font-family="Tahoma" fill="#14213d">پشت-پشت</text>';
      return s + '</svg>';
    }

    /* ---- سازندهٔ فضای نمونه ---- */
    K.spaceMaker = function (host) {
      var key = 'coin';
      function paint() {
        var S = SETS[key], h = '<div class="chips p7-fa">' + Object.keys(SETS).map(function (k) { return '<button type="button" class="chip' + (k === key ? ' on' : '') + '" data-k="' + k + '">' + SETS[k].n + '</button>'; }).join('') + '</div>';
        h += '<p class="ask" style="text-align:center">همهٔ حالت‌های ممکنِ «پرتاب ' + S.n.replace('یک ', '') + '»:</p>' + (key === 'coin2' ? treeSVG() : '');
        h += '<div class="oc' + (key === 'die' ? ' num' : '') + '">' + S.o.map(function (o, i) { return '<span class="dpill o appear" style="animation-delay:' + i * 0.04 + 's">' + fo(o) + '</span>'; }).join('') + '</div>';
        h += '<div class="set">S = <span class="ltr">' + setTxt(S.o) + '</span></div><div class="nleq vd"><i class="dpill is-accent">تعداد حالت‌ها: ' + fa(S.o.length) + '</i></div>';
        if (key === 'coin2') { h += '<p class="legend">دقت کن: «رو-پشت» و «پشت-رو» دو حالتِ متفاوت‌اند؛ چون ترتیب پرتاب‌ها مهم است.</p>'; }
        if (key === 'cd') { h += '<p class="legend">هر حالتِ سکه با هر حالتِ تاس جفت می‌شود: ' + fa(2) + ' × ' + fa(6) + ' = ' + fa(12) + '.</p>'; }
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) { key = c.dataset.k; paint(); } }); paint();
    };

    /* ---- پیشامد را بساز ---- */
    var EV = {
      die: [{ d: 'عدد رو شده زوج باشد', f: function (x) { return x % 2 === 0; } }, { d: 'عدد رو شده اول باشد', f: function (x) { return [2, 3, 5].indexOf(x) > -1; } }, { d: 'عدد رو شده مضرب ۳ باشد', f: function (x) { return x % 3 === 0; } }, { d: 'عدد رو شده بزرگ‌تر از ۴ باشد', f: function (x) { return x > 4; } }, { d: 'عدد رو شده مضرب ۳ نباشد', f: function (x) { return x % 3 !== 0; } }, { d: 'عدد رو شده فرد و بزرگ‌تر از ۱ باشد', f: function (x) { return x % 2 === 1 && x > 1; } }, { d: 'عدد رو شده ۷ باشد', f: function () { return false; } }, { d: 'عدد رو شده کمتر از ۷ باشد', f: function () { return true; } }],
      coin2: [{ d: 'حداقل یک بار «رو» بیاید', f: function (x) { return x.indexOf('رو') > -1; } }, { d: 'هر دو بار یک‌جور بیاید', f: function (x) { var p = x.split('-'); return p[0] === p[1]; } }, { d: 'بار اول «رو» بیاید', f: function (x) { return x.split('-')[0] === 'رو'; } }, { d: 'دقیقاً یک بار «پشت» بیاید', f: function (x) { return x.split('-').filter(function (z) { return z === 'پشت'; }).length === 1; } }, { d: 'هیچ‌بار «رو» نیاید', f: function (x) { return x.indexOf('رو') < 0; } }]
    };
    K.eventPick = function (host) {
      var key = 'die', ei, sel, done;
      function nw() { ei = R(0, EV[key].length - 1); sel = {}; done = false; }
      function paint() {
        var S = SETS[key], E = EV[key][ei], truth = S.o.filter(function (o) { return E.f(o); }), h = '<div class="chips p7-fa"><button type="button" class="chip' + (key === 'die' ? ' on' : '') + '" data-k="die">تاس</button><button type="button" class="chip' + (key === 'coin2' ? ' on' : '') + '" data-k="coin2">دو سکه</button></div>', ok;
        h += '<p class="ask">پیشامد: «' + (key === 'die' ? E.d : E.d) + '». حالت‌هایی را که در این پیشامد هستند علامت بزن:</p><div class="oc' + (key === 'die' ? ' num' : '') + '">' + S.o.map(function (o, i) { var on = sel[i], c = ''; if (done) { var t = E.f(o); c = t && on ? ' ok' : t && !on ? ' miss' : !t && on ? ' bad' : ''; } else if (on) { c = ' on'; } return '<button type="button" class="dpill o' + c + '" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + fo(o) + '</button>'; }).join('') + '</div>';
        if (done) {
          var chosen = S.o.filter(function (o, i) { return sel[i]; }); ok = chosen.length === truth.length && chosen.every(function (o) { return truth.indexOf(o) > -1; });
          h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'درست است! ✓' : 'درست نبود؛ حالت‌های خط‌چین جا افتاده‌اند و قرمزها اضافه‌اند.') + '</div><div class="set">A = <span class="ltr">' + (truth.length ? setTxt(truth) : '{ } (مجموعهٔ تهی)') + '</span></div>' + (truth.length === 0 ? '<p class="legend">هیچ حالتی مطلوب نیست؛ این «پیشامد ناممکن» است.</p>' : truth.length === S.o.length ? '<p class="legend">همهٔ حالت‌ها مطلوب‌اند؛ این «پیشامد قطعی» است (برابر با خودِ فضای نمونه).</p>' : '');
        }
        h += '<div class="opts ' + (done ? 'ops-row' : 'pair-row') + '">' + (done ? '' : '<button type="button" class="btn" data-go="1">بررسی</button>') + '<button type="button" class="btn primary" data-nw="1" data-scroll>پیشامد دیگر</button></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.k) { if (b.dataset.k !== key) { key = b.dataset.k; nw(); paint(); } } else if (b.dataset.i !== undefined && !done) { sel[b.dataset.i] = !sel[b.dataset.i]; paint(); } else if (b.dataset.go) { done = true; paint(); } else if (b.dataset.nw) { nw(); paint(); }
      }); nw(); paint();
    };

    /* ---- جدول دو تاس ---- */
    K.diceGrid = function (host) {
      var C = [{ d: 'مجموع دو تاس ۷ باشد', f: function (a, b) { return a + b === 7; } }, { d: 'دو تاس یک‌جور باشند', f: function (a, b) { return a === b; } }, { d: 'مجموع بیشتر از ۹ باشد', f: function (a, b) { return a + b > 9; } }, { d: 'حداقل یکی ۶ باشد', f: function (a, b) { return a === 6 || b === 6; } }, { d: 'اختلاف دو تاس ۱ باشد', f: function (a, b) { return abs(a - b) === 1; } }, { d: 'هر دو زوج باشند', f: function (a, b) { return a % 2 === 0 && b % 2 === 0; } }], ci = 0;
      function paint() {
        var h = '<div class="chips p7-fa">' + C.map(function (c, i) { return '<button type="button" class="chip' + (i === ci ? ' on' : '') + '" data-c="' + i + '" style="font-size:.82rem">' + c.d + '</button>'; }).join('') + '</div><div class="dg6"><span class="h"></span>', a, b, n = 0, ev = [];
        for (b = 1; b <= 6; b++) { h += '<span class="h">' + fa(b) + '</span>'; }
        for (a = 1; a <= 6; a++) { h += '<span class="h">' + fa(a) + '</span>'; for (b = 1; b <= 6; b++) { var t = C[ci].f(a, b); if (t) { n++; ev.push('<span dir="ltr">(' + fa(a) + ', ' + fa(b) + ')</span>'); } h += '<span class="' + (t ? 'hit' : '') + '">' + fa(a + b) + '</span>'; } }
        h += '</div><p class="legend">سطر: تاس اول · ستون: تاس دوم · عدد داخل هر خانه: مجموع دو تاس</p><div class="fb ok">در ' + fa(n) + ' خانه از ' + fa(36) + ' خانه این پیشامد رخ می‌دهد؛ یعنی پیشامد ' + fa(n) + ' عضو دارد و فضای نمونه ' + fa(36) + ' عضو.</div><div class="ex">اعضای پیشامد: <span class="ltr">' + setTxt(ev) + '</span></div>';
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) { ci = +c.dataset.c; paint(); } }); paint();
    };

    /* ================= تولید سؤال ================= */
    var DESCR = [
      { n: 'پرتاب یک سکه', c: 2, e: '۲' }, { n: 'پرتاب یک تاس', c: 6, e: '۶' }, { n: 'پرتاب دو سکه', c: 4, e: '۲ × ۲' }, { n: 'پرتاب سه سکه', c: 8, e: '۲ × ۲ × ۲' }, { n: 'پرتاب یک سکه و یک تاس', c: 12, e: '۲ × ۶' }, { n: 'پرتاب دو تاس', c: 36, e: '۶ × ۶' }, { n: 'برداشتن یک کارت از کارت‌های ۱ تا ۱۰', c: 10, e: '۱۰' }
    ];
    function mkSimple(correct, wrongs) { var list = uniqBy([{ h: correct.h, ok: 1, m: '' }].concat(wrongs.map(function (w) { return { h: w.h, ok: 0, m: w.m }; })), function (x) { return x.h; }), w = shuffle(list.slice(1)).slice(0, 3); return shuffle([list[0]].concat(w).map(function (z) { return { h: z.h, ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; })); }
    function genC1() {
      var d = pick(DESCR), c = d.c;
      return {
        ask: 'فضای نمونهٔ آزمایش «' + d.n + '» چند حالت دارد؟', fig: '', cq: '', cls: 'm2', opts: mkSimple({ h: M(String(c)) }, [{ h: M(String(c - 1)), m: 'یک حالت را نشمرده‌ای.' }, { h: M(String(c + 2)), m: 'بیشتر از حالت‌های ممکن شمرده‌ای.' }, { h: M(String(Math.max(2, Math.round(c / 2)))), m: 'حالت‌ها را کم شمرده‌ای.' }, { h: M(String(c * 2)), m: 'حالت‌ها را بیش از اندازه شمرده‌ای.' }, { h: M(String(c + 1)), m: 'یک حالت اضافه شمرده‌ای.' }]), expl: function () {
          var multi = d.e.indexOf('×') > -1, S1 = d.c === 2 ? SETS.coin.o : d.c === 6 ? SETS.die.o : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          if (!multi) { return '<p>' + d.n + ': همهٔ حالت‌های ممکن را فهرست می‌کنیم و می‌شماریم.</p><div class="set">S = <span class="ltr">' + setTxt(S1) + '</span></div><p>پس ' + fa(d.c) + ' حالت داریم.</p>'; }
          return '<p>' + d.n + ': هر حالتِ یک مرحله با همهٔ حالت‌های مرحلهٔ بعد جفت می‌شود؛ پس حالت‌های هر مرحله را در هم ضرب می‌کنیم:</p>' + K.dm(d.e.replace(/[۰-۹]/g, function (x) { return String.fromCharCode(x.charCodeAt(0) - 1728); }).replace(/×/g, '\\times') + '=' + c);
        }
      };
    }
    function genC2() {   // انتخاب فضای نمونهٔ درست
      var t = R(0, 3), correct, S, wr = [], nm;
      if (t === 0) { nm = 'یک تاس'; S = [1, 2, 3, 4, 5, 6]; correct = setTxt(S); wr = [{ h: setTxt([1, 2, 3, 4, 5]), m: 'یک وجه (۶) جا افتاده است.' }, { h: setTxt([0, 1, 2, 3, 4, 5, 6]), m: 'تاس وجهِ ۰ ندارد.' }, { h: setTxt([2, 4, 6]), m: 'این یک «پیشامد» است (زوج‌ها)، نه همهٔ حالت‌ها.' }]; }
      else if (t === 1) { nm = 'دو سکه'; S = SETS.coin2.o; correct = setTxt(S); wr = [{ h: setTxt(['رو-رو', 'رو-پشت', 'پشت-پشت']), m: 'حالتِ «پشت-رو» جا افتاده است؛ ترتیب مهم است.' }, { h: setTxt(['رو', 'پشت']), m: 'این فضای نمونهٔ «یک» سکه است.' }, { h: setTxt(['رو-رو', 'رو-پشت', 'پشت-رو', 'پشت-پشت', 'رو']), m: '«رو» به‌تنهایی یک حالت ممکن برای دو سکه نیست.' }]; }
      else if (t === 2) { nm = 'یک چرخ با رنگ‌های قرمز، آبی و سبز'; S = ['قرمز', 'آبی', 'سبز']; correct = setTxt(S); wr = [{ h: setTxt(['قرمز', 'آبی']), m: 'رنگ سبز جا افتاده است.' }, { h: setTxt(['قرمز', 'آبی', 'سبز', 'زرد']), m: 'رنگ زرد روی چرخ نیست.' }, { h: setTxt(['رو', 'پشت']), m: 'این برای سکه است، نه چرخ.' }]; }
      else { nm = 'یک کارت از کارت‌های ۱ تا ۴'; S = [1, 2, 3, 4]; correct = setTxt(S); wr = [{ h: setTxt([1, 2, 3]), m: 'کارت ۴ جا افتاده است.' }, { h: setTxt([1, 2, 3, 4, 5]), m: 'کارتِ ۵ وجود ندارد.' }, { h: setTxt([2, 4]), m: 'این فقط زوج‌هاست؛ یک پیشامد است.' }]; }
      return { ask: 'فضای نمونهٔ آزمایش «پرتاب/انتخاب ' + nm + '» کدام است؟', fig: '', cq: '', cls: 'm1', opts: mkSimple({ h: '<span class="snt"><span class="ltr">' + correct + '</span></span>' }, wr.map(function (w) { return { h: '<span class="snt"><span class="ltr">' + w.h + '</span></span>', m: w.m }; })), expl: function () { return '<p>باید همهٔ حالت‌های ممکن را بنویسی، نه کمتر و نه بیشتر:</p><div class="set">S = <span class="ltr">' + correct + '</span></div>'; } };
    }
    function genC3() {   // پیشامد روی تاس
      var E = pick(EV.die.slice(0, 6)), S = [1, 2, 3, 4, 5, 6], A = S.filter(E.f), cand, bad = [];
      var miss = A.slice(1), extra = A.concat(S.filter(function (x) { return !E.f(x); }).slice(0, 1)).sort(function (a, b) { return a - b; }), comp = S.filter(function (x) { return !E.f(x); });
      return { ask: 'پیشامد «' + E.d + '» در پرتاب یک تاس شامل کدام حالت‌هاست؟', fig: '', cq: '', cls: 'm1', opts: mkSimple({ h: '<span class="snt"><span class="ltr">' + setTxt(A) + '</span></span>' }, [{ h: '<span class="snt"><span class="ltr">' + setTxt(miss) + '</span></span>', m: 'یک حالت جا افتاده است.' }, { h: '<span class="snt"><span class="ltr">' + setTxt(extra) + '</span></span>', m: 'یک حالت اضافه است که در پیشامد نمی‌گنجد.' }, { h: '<span class="snt"><span class="ltr">' + setTxt(comp) + '</span></span>', m: 'این حالت‌های «مخالف» پیشامدند.' }]), expl: function () { return '<p>هر وجه تاس را جدا بررسی می‌کنیم و فقط آن‌هایی را که شرط را دارند برمی‌داریم:</p><div class="set">A = <span class="ltr">' + setTxt(A) + '</span></div>'; } };
    }
    var TFP = [
      { h: 'فضای نمونهٔ پرتاب دو سکه ' + fa(3) + ' حالت دارد.', ok: 0, e: '<p>چهار حالت دارد: رو-رو، رو-پشت، پشت-رو، پشت-پشت.</p>' },
      { h: 'هر پیشامد زیرمجموعه‌ای از فضای نمونه است.', ok: 1, e: '<p>پیشامد یعنی گروهی از حالت‌های فضای نمونه.</p>' },
      { h: 'در پرتاب تاس، پیشامد «اول بودن» برابر ' + M('\\{1,2,3,5\\}') + ' است.', ok: 0, e: '<p>' + M('1') + ' اول نیست. پیشامد درست: ' + M('\\{2,3,5\\}') + '.</p>' },
      { h: 'پرتاب یک سکه و یک تاس ' + fa(12) + ' حالت دارد.', ok: 1, e: '<p>' + M('2\\times6=12') + '.</p>' },
      { h: 'در پرتاب تاس، پیشامد «عدد رو شده ' + fa(7) + ' باشد» مجموعهٔ تهی است.', ok: 1, e: '<p>تاس عدد ۷ ندارد؛ پس هیچ حالتی مطلوب نیست (پیشامد ناممکن).</p>' },
      { h: 'در پرتاب تاس، پیشامد «عدد رو شده کمتر از ' + fa(7) + ' باشد» با خودِ فضای نمونه برابر است.', ok: 1, e: '<p>هر شش وجه این شرط را دارند (پیشامد قطعی).</p>' },
      { h: 'حالت‌های «رو-پشت» و «پشت-رو» یک حالت‌اند.', ok: 0, e: '<p>ترتیب پرتاب‌ها مهم است؛ این دو حالتِ متفاوت‌اند.</p>' },
      { h: 'فضای نمونهٔ پرتاب یک تاس ' + M('\\{2,4,6\\}') + ' است.', ok: 0, e: '<p>این مجموعه فقط «زوج‌ها» (یک پیشامد) است؛ فضای نمونه ' + M('\\{1,2,3,4,5,6\\}') + ' است.</p>' },
      { h: 'پرتاب سه سکه ' + fa(8) + ' حالت دارد.', ok: 1, e: '<p>' + M('2\\times2\\times2=8') + '.</p>' },
      { h: 'در یک فضای نمونه با ' + fa(6) + ' حالت، یک پیشامد می‌تواند ' + fa(7) + ' عضو داشته باشد.', ok: 0, e: '<p>پیشامد زیرمجموعهٔ فضاست؛ پس نمی‌تواند عضوِ بیشتری از آن داشته باشد.</p>' }
    ];
    return {
      html: function () {
        return [
          '<div class="lesson-bridge"><span class="lesson-bridge-title">از شمردن تا فهرست‌کردن</span><p>در درس قبل «حالت‌های ممکن» و «حالت‌های مطلوب» را می‌شمردی تا شانس را حساب کنی. در این درس همان‌ها را با نام و نشانهٔ ریاضی می‌نویسیم: همهٔ حالت‌های ممکن می‌شود <b>فضای نمونه</b> و حالت‌های مطلوب می‌شود <b>پیشامد</b>. بعضی چیزها آشناست؛ این‌بار دقیق‌تر و با نمادِ مجموعه می‌نویسیمشان.</p><div class="lesson-bridge-route" aria-label="مسیر این درس"><span>فضای نمونه</span><i aria-hidden="true">←</i><span>شمارش با ضرب</span><i aria-hidden="true">←</i><span>پیشامد</span></div></div>',
          K.sn('۱', 'آزمایش تصادفی و فضای نمونه'),
          '<p>فهرستِ همهٔ حالت‌های ممکن را <b>فضای نمونه</b> می‌نامیم و آن را با ' + M('S') + ' نشان می‌دهیم؛ مثلاً برای پرتاب تاس ' + M('S=\\{1,2,3,4,5,6\\}') + '. هر عضوِ فهرست یک «حالت» است. اگر فهرست ناقص باشد، شمارشِ بعدی هم غلط می‌شود.</p><p>حالا هر آزمایش را انتخاب کن، فهرستش را ببین و تعداد حالت‌هایش را مقایسه کن. به «دو سکه» و «سکه و تاس» دقت کن: چرا حالت‌هایشان از یک سکه بیشتر است؟</p><div class="cover p7-act" id="sm" style="animation:none"></div>',
          K.box('note', 'قاعدهٔ نوشتن', '<ul><li>همهٔ حالت‌ها را بنویس؛ نه بیشتر و نه کمتر.</li><li>هر حالت فقط یک‌بار بیاید.</li><li>وقتی چند پرتاب پشت‌سرهم (یا چند سکه با هم) داریم، ترتیب مهم است: «رو-پشت» با «پشت-رو» فرق دارد.</li></ul>'),

          K.sn('۲', 'چند حالت؟ شمارش با ضرب'),
          '<p>برای آزمایش‌های چندمرحله‌ای، لازم نیست همهٔ حالت‌ها را بنویسیم تا تعدادشان را بدانیم. تعداد حالت‌های هر مرحله را در هم ضرب می‌کنیم:</p>', K.dm('2\\times2=4\\qquad2\\times6=12\\qquad6\\times6=36'),
          '<p>برای دو سکه، درخت زیر هر مرحله را نشان می‌دهد و هر مسیر از «شروع» تا پایین یک حالت است:</p>', treeSVG(),
          K.box('note', 'چند سکه با هم، یا یک سکه چند بار؟', '<p>پرتابِ <b>دو سکه با هم</b> و پرتابِ <b>یک سکه دو بار پشت‌سرهم</b> فضای نمونهٔ یکسانی دارند: سکهٔ اول را «پرتاب اول» و سکهٔ دوم را «پرتاب دوم» حساب می‌کنیم. در هر دو حالت ' + M('2\\times2=4') + ' حالت داریم. همین برای سه سکه و سه پرتاب (' + M('2\\times2\\times2=8') + ') هم درست است.</p><p>برای همین «رو-پشت» با «پشت-رو» فرق دارد: در اولی سکهٔ اول «رو» آمده و در دومی سکهٔ دوم.</p>'),
          '<p>برای دو تاس، جدول ' + M('6\\times6') + ' سی‌وشش حالت دارد. یک شرط را انتخاب کن و ببین در چند خانه رخ می‌دهد:</p><div class="cover p7-act" id="dg" style="animation:none"></div>',

          K.sn('۳', 'پیشامد'),
          '<p>در درس قبل، «حالت‌های مطلوب» را برای حساب‌کردنِ شانس می‌شمردی. مجموعهٔ حالت‌های مطلوب همان <b>پیشامد</b> است: گروهی از حالت‌های فضای نمونه که شرطی را دارند، یعنی زیرمجموعه‌ای از ' + M('S') + '. مثلاً در پرتاب تاس، پیشامد «زوج‌بودن» برابر است با:</p>', K.dm('A=\\{2,4,6\\}\\ \\subseteq\\ S=\\{1,2,3,4,5,6\\}'),
          cards3([{ c: 'p', h: M('\\{4\\}'), t: 'پیشامد ساده: فقط یک حالت' }, { c: 'n', h: M('\\{\\ \\}'), t: 'پیشامد ناممکن: هیچ حالتی (مجموعهٔ تهی)' }, { c: 'r3', h: M('S'), t: 'پیشامد قطعی: همهٔ حالت‌ها' }]),
          '<p>خودت پیشامد را بساز. حالت‌های مطلوب را علامت بزن:</p><div class="cover p7-act" id="ep" style="animation:none"></div>',
          K.box('err', '⚠ خطاهای رایج', '<ul><li>پیشامدِ «اول بودن» را در تاس ' + M('\\{1,2,3,5\\}') + ' می‌نویسند، در حالی که ' + M('1') + ' عددی اول نیست.</li><li>در پرتاب دو سکه، حالتِ «پشت-رو» را از فضای نمونه جا می‌اندازند، در حالی که ترتیب پرتاب‌ها مهم است.</li><li>حالتی را در پیشامد می‌گذارند که اصلاً در فضای نمونه نیست؛ مثلاً عدد ' + M('7') + ' را برای تاس.</li></ul>'),

          K.sn('۴', 'کارت مرجع'),
          refs([{ c: 'r1', t: 'فضای نمونه', r: 'همهٔ حالت‌های ممکن.', e: 'S=\\{1,2,3,4,5,6\\}' }, { c: 'r2', t: 'پیشامد', r: 'زیرمجموعه‌ای از فضای نمونه.', e: 'A=\\{2,4,6\\}' }, { c: 'r3', t: 'شمارش با ضرب', r: 'تعداد حالت‌های مرحله‌ها را ضرب کن.', e: '2\\times6=12' }, { c: 'r4', t: 'ترتیب', r: 'در پرتاب‌های پشت‌سرهم مهم است.', e: '(H,T)\\neq(T,H)' }, { c: 'r1', t: 'ناممکن', r: 'پیشامد بدون هیچ حالت.', e: '\\{\\ \\}' }, { c: 'r3', t: 'قطعی', r: 'پیشامد برابر با کل فضا.', e: 'A=S' }]),

          K.sn('۵', 'فضا و پیشامد'),
          '<p>هر مرحله دو سؤال دارد. بعد از هر پاسخ، دلیلش را می‌بینی.</p><div class="cover p7-act" id="ss" style="animation:none"></div>',
          K.sn('۶', 'درست یا نادرست؟'),
          '<p>شش جمله را بسنج. به تله‌ها دقت کن.</p><div class="cover p7-act" id="tf" style="animation:none"></div>',
          K.sn('۷', 'تمرین پایانی'),
          '<p>پنج سؤال با آزمایش‌های تصادفی. هر بار که دوباره شروع کنی، سؤال‌ها فرق می‌کنند.</p><div class="cover p7-act" id="fn" style="animation:none"></div>',
          K.box('sum', 'بعد از این درس باید بتوانی', T`<ul><li>فضای نمونهٔ یک آزمایش تصادفی ساده (سکه، تاس، چرخ) را کامل بنویسی.</li><li>تعداد حالت‌های آزمایش‌های چندمرحله‌ای را با ضرب بشماری.</li><li>پیشامد را زیرمجموعه‌ای از فضای نمونه بدانی و آن را فهرست کنی.</li><li>پیشامد ساده، ناممکن و قطعی را بشناسی.</li></ul><p>این مهارت پایهٔ درس مجموعه‌ها و عملیات روی مجموعه‌هاست.</p>`)
        ].join('');
      },
      init: function (panel) {
        K.spaceMaker(panel.querySelector('#sm')); K.diceGrid(panel.querySelector('#dg')); K.eventPick(panel.querySelector('#ep'));
        var GS = [genC1, genC2, genC3];
        H.stages(panel.querySelector('#ss'), {
          names: ['تعداد حالت‌ها', 'فضای نمونه', 'پیشامد'],
          make: function (si) { var q = GS[si](); return { ask: q.ask, fig: q.fig, cq: q.cq, cont: 'mc ' + (q.cls || 'm2'), opts: q.opts, expl: q.expl }; }
        });
        H.tf(panel.querySelector('#tf'), TFP);
        H.final(panel.querySelector('#fn'), [genC1, genC2, genC2, genC3, genC3]);
      }
    };

  }
};
