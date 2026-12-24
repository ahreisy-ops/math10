/* محاسبهٔ درس N03 (تبدیل کسر، اعشار و درصد) — توابع خالص، بدون DOM.
   محاسبه دقیق (کسری) است. ورودی و خروجی فقط داده‌های ساده؛ تصادفی‌بودن از u.R/u.shuffle و Math.random می‌آید. */
window.CALC = window.CALC || {};
window.CALC.N03 = function (u) {
  var R = u.R, shuffle = u.shuffle, fa = u.fa, gcd = u.gcd;
  var dv = '\\div', tm = '\\times';

    /* ---------- محاسبهٔ دقیق ---------- */
    function simp(n, d) { var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
    function eq(a, b) { return a.n * b.d === b.n * a.d; }
    /* بسط اعشاری n/d با تشخیص دوره: {ip, pre, rep, term} */
    function expand(n, d) {
      var ip = Math.floor(n / d), r = n % d, digs = [], seen = {}, start = -1;
      while (r !== 0 && digs.length < 40) {
        if (seen[r] !== undefined) { start = seen[r]; break; }
        seen[r] = digs.length; r *= 10; digs.push(Math.floor(r / d)); r = r % d;
      }
      if (r === 0 || start < 0) { return { ip: ip, pre: digs, rep: [], term: true }; }
      return { ip: ip, pre: digs.slice(0, start), rep: digs.slice(start), term: false };
    }
    function decTex(n, d) {                  /* رشتهٔ TeX اعشار n/d (با خط تکرار برای متناوب) */
      var e = expand(n, d), s = '' + e.ip;
      if (e.pre.length || e.rep.length) { s += '.' + e.pre.join(''); }
      if (!e.term) { s += '\\overline{' + e.rep.join('') + '}'; }
      return s;
    }
    var pctTex = function (n, d) { return decTex(100 * n, d) + '\\%'; };
    var fracTex = function (f) { return f.d === 1 ? '' + f.n : '\\frac{' + f.n + '}{' + f.d + '}'; };
    var isTerm = function (n, d) { return expand(n, d).term; };
    function fmt1(x) { var s = (Math.round(x * 10) / 10).toFixed(1); return s.replace(/\.0$/, ''); }

    /* ---------- خواندن پاسخ دانش‌آموز ---------- */
    function norm(s) {
      return String(s).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; })
        .replace(/[٫,،]/g, '.').replace(/[٪%\s]/g, '').replace(/[−–]/g, '-').replace(/[÷⁄]/g, '/');
    }
    function pdec(s) {                       /* "0.875" ← {n:875, d:1000} */
      var m = /^(\d*)\.?(\d*)$/.exec(norm(s)); if (!m || (m[1] === '' && m[2] === '')) { return null; }
      if (m[2].length > 6) { return null; }
      return simp(parseInt((m[1] || '0') + m[2], 10), Math.pow(10, m[2].length));
    }
    var ppct = function (s) { var v = pdec(s); return v ? simp(v.n, v.d * 100) : null; };
    function pfrac(s) {                      /* "7/8" ← {n:7, d:8} (ساده نمی‌شود تا «ساده‌نشدن» تشخیص داده شود) */
      var m = /^(\d+)(?:\/(\d+))?$/.exec(norm(s)); if (!m) { return null; }
      var n = parseInt(m[1], 10), d = m[2] === undefined ? 1 : parseInt(m[2], 10);
      return d === 0 || n > 1e7 || d > 1e7 ? null : { n: n, d: d };
    }
    /* راهنما وقتی عدد اعشاری/درصد اشتباه است؛ kind: 'dec' | 'pct' */
    function numHint(kind, u, v) {
      var r = simp(u.n * v.d, u.d * v.n);        /* u / v */
      if (r.n === 10 && r.d === 1) { return 'جواب تو 10 برابر مقدار درست است؛ ممیز را یک جایگاه زیادی به راست برده‌ای.'; }
      if (r.n === 1 && r.d === 10) { return 'جواب تو یک‌دهم مقدار درست است؛ ممیز را یک جایگاه زیادی به چپ برده‌ای.'; }
      if (kind === 'dec' && r.n === 100 && r.d === 1) { return 'این عدد به‌جای اعشار، همان درصد است. برای اعشار باید درصد را بر 100 تقسیم کنی.'; }
      if (kind === 'pct' && r.n === 1 && r.d === 100) { return 'این همان عدد اعشاری است. برای درصد باید آن را در 100 ضرب کنی.'; }
      if (r.n === 100 && r.d === 1) { return 'جواب تو 100 برابر مقدار درست است.'; }
      if (r.n === 1 && r.d === 100) { return 'جواب تو یک‌صدم مقدار درست است.'; }
      return 'درست نیست؛ یک بار دیگر محاسبه کن.';
    }
    function fracHint(u, v) {
      if (u.d < 1 || u.n > 1e7 || u.d > 1e7) { return 'درست نیست؛ دوباره بررسی کن.'; }
      return 'این کسر برابر ' + '$' + decTex(u.n, u.d) + '$' + ' است؛ اما مقدار درست ' + '$' + decTex(v.n, v.d) + '$' + ' است.';
    }

    /* ---------- تولید مقدارهای تصادفی ---------- */
    var DENS = [2, 4, 5, 8, 20, 25, 40, 50, 2, 4, 5, 8, 20, 25, 125, 200];
    function pickVal(allowBig) {
      var d = DENS[R(0, DENS.length - 1)], n, t = 0, hi = allowBig && Math.random() < 0.15 ? 2 * d - 1 : d - 1;
      do { n = R(1, hi); } while ((gcd(n, d) !== 1 || n === d) && t++ < 200);
      return { n: n, d: d };
    }
    function pickDec(k) {                    /* اعشار با k رقم (رقم آخر ناصفر) */
      var s = '', i, lead = Math.random() < 0.4;
      for (i = 0; i < k; i++) { s += (i === 0 && lead && k > 1) ? '0' : String(i === k - 1 ? R(1, 9) : R(0, 9)); }
      return { n: parseInt(s, 10), d: Math.pow(10, k) };
    }

    /* ---------- برابری‌های درست و نادرست (برای «شکار خطا» و آزمونک) ----------
       type: 0 کسر=اعشار  1 اعشار=کسر  2 اعشار=درصد  3 درصد=اعشار  4 درصد=کسر  5 کسر=درصد */
    function mkItem(type, ok) {
      var v = pickVal(true), n = v.n, d = v.d, F = fracTex(v), D = decTex(n, d), P = pctTex(n, d);
      var sh = Math.random() < 0.5 ? 'up' : 'down';
      var fracShift = function () { return (sh === 'down' && d % 10 === 0) ? simp(n, d / 10) : simp(n, d * 10); };
      var good, bad, why;
      if (type === 0) {
        good = F + '=' + D; bad = F + '=' + (sh === 'up' ? decTex(10 * n, d) : decTex(n, 10 * d));
        why = 'تقسیم صورت بر مخرج می‌دهد ' + '$' + (F + '=' + n + '\\div' + d + '=' + D) + '$' + '. در برابری نادرست، ممیز یک جایگاه جابه‌جا شده است.';
      } else if (type === 1) {
        var w = fracShift(); good = D + '=' + F; bad = D + '=' + fracTex(w);
        why = 'کسر نادرست برابر ' + '$' + decTex(w.n, w.d) + '$' + ' است، نه ' + '$' + D + '$' + '. رقم‌های بعد از ممیز را بشمار و مخرج را درست انتخاب کن؛ صفرِ بلافاصله بعد از ممیز اهمیت دارد.';
      } else if (type === 2) {
        good = D + '=' + P;
        var wb = ['same', 'tenth', 'ten'][R(0, 2)];
        bad = D + '=' + (wb === 'same' ? D + '\\%' : wb === 'tenth' ? decTex(10 * n, d) + '\\%' : decTex(1000 * n, d) + '\\%');
        why = 'برای تبدیل اعشار به درصد در 100 ضرب می‌کنیم (ممیز دو جایگاه به راست): ' + '$' + (D + '\\times100=' + decTex(100 * n, d)) + '$' + '.';
      } else if (type === 3) {
        good = P + '=' + D;
        var wd = ['ten', 'thou', 'same'][R(0, 2)];
        bad = P + '=' + (wd === 'ten' ? decTex(10 * n, d) : wd === 'thou' ? decTex(n, 10 * d) : decTex(100 * n, d));
        why = 'درصد یعنی «از هر 100»؛ پس برای تبدیل به اعشار بر 100 تقسیم می‌کنیم (ممیز دو جایگاه به چپ): ' + '$' + (P + '=' + decTex(100 * n, d) + '\\div100=' + D) + '$' + '.';
      } else if (type === 4) {
        var w4 = fracShift(); good = P + '=' + F; bad = P + '=' + fracTex(w4);
        why = 'درصد یعنی عدد روی 100: ' + '$' + (P + '=\\frac{' + decTex(100 * n, d) + '}{100}=' + F) + '$' + '. کسر نادرست برابر ' + '$' + pctTex(w4.n, w4.d) + '$' + ' است.';
      } else {
        good = F + '=' + P;
        var dig = parseInt('' + n + d, 10), cand = simp(dig, 100);
        bad = F + '=' + ((!eq(cand, v) && dig < 1000) ? dig + '\\%' : decTex(1000 * n, d) + '\\%');
        why = 'درصد را با «ضرب در 100» می‌سازیم، نه با کنار هم نوشتن صورت و مخرج: ' + '$' + (F + '=' + D + '=' + P) + '$' + '.';
      }
      return { tex: ok ? good : bad, ok: ok, good: good, detail: ok ? '' : why };
    }

    /* ---------- تمرین‌ها ---------- */
  function newTri() { var v = pickVal(true); return { v: v, start: ['f', 'd', 'p'][R(0, 2)] }; }
  /* پیام خطا برای شکل k ('f' | 'd' | 'p')؛ رشتهٔ خالی یعنی درست */
  function checkForm(k, raw, v) {
    var x;
    if (k === 'f') {
      x = pfrac(raw);
      if (!x) { return 'کسر را به شکل صورت/مخرج بنویس؛ مثلاً $3/4$.'; }
      if (!eq(x, v)) { return fracHint(x, v); }
      return gcd(x.n, x.d) !== 1 ? 'مقدارش درست است، ولی کسر ساده نشده؛ صورت و مخرج را بر ' + fa(gcd(x.n, x.d)) + ' تقسیم کن.' : '';
    }
    x = k === 'd' ? pdec(raw) : ppct(raw);
    if (!x) { return 'یک عدد بنویس.'; }
    return eq(x, v) ? '' : numHint(k === 'd' ? 'dec' : 'pct', x, v);
  }
  function newPlace() { var k = R(1, 3); return { k: k, v: pickDec(k) }; }
  function checkPlace(raw, v) {
    var x = pfrac(raw), g;
    if (!x) { return { ok: false, msg: 'کسر را به شکل صورت/مخرج بنویس؛ مثلاً $9/200$.' }; }
    if (!eq(x, v)) { return { ok: false, msg: fracHint(x, v) + (eq(simp(x.n, x.d), { n: v.n * 10, d: v.d }) || eq(simp(x.n, x.d), { n: v.n, d: v.d * 10 }) ? ' دقت کن: صفرِ بلافاصله بعد از ممیز را نمی‌شود حذف کرد.' : '') }; }
    g = gcd(x.n, x.d);
    return g !== 1 ? { ok: false, msg: 'مقدارش درست است، ولی ساده نشده؛ صورت و مخرج را بر ' + fa(g) + ' تقسیم کن.' } : { ok: true };
  }
  function randomPercentInput() {
    if (Math.random() < 0.5) { var f = pickVal(true); return f.n + '/' + f.d; }
    var x = pickDec(R(1, 3)); return (x.n / x.d).toString();
  }
  /* متن ورودی درصدساز ← {u, v, isF} یا {err: 'frac' | 'dec'} */
  function readPercent(s) {
    var x, v, isF = s.indexOf('/') > -1 || s.indexOf('÷') > -1;
    if (isF) { x = pfrac(s); if (!x || x.d === 0 || x.n > 99999 || x.d > 99999) { return { err: 'frac' }; } return { u: x, v: simp(x.n, x.d), isF: true }; }
    v = pdec(s); if (!v || String(v.d).length > 5) { return { err: 'dec' }; }
    return { u: v, v: v, isF: false };
  }
  function percentQ(r) {
    var x0 = r.u, v = r.v, isF = r.isF;
    var term = isTerm(v.n, v.d), P = simp(100 * v.n, v.d), x = 100 * v.n / v.d;
    var tx = function (mu, di) { if (term) { var q = simp(P.n * mu, P.d * di); return decTex(q.n, q.d) + '\\%'; } return '\\approx' + fmt1(x * mu / di) + '\\%'; };
    var opts = [{ tex: tx(1, 1), ok: true }, { tex: tx(10, 1), m: 'ممیز را یک جایگاه زیادی به راست برده‌ای.' }, { tex: tx(1, 10), m: 'ممیز را یک جایگاه زیادی به چپ برده‌ای.' },
      { tex: tx(1, 100), m: 'فقط حاصل تقسیم (یا همان عدد اعشاری) را با علامت درصد نوشته‌ای؛ باید آن را در 100 هم ضرب کنی.' }, { tex: tx(100, 1), m: 'بیش از حد ضرب کرده‌ای؛ فقط یک بار در 100 ضرب می‌کنیم.' }];
    var list = uniqTex(opts);
    list = [list[0]].concat(shuffle(list.slice(1)).slice(0, 3)); list = shuffle(list);
    var dec = decTex(v.n, v.d), lines, fin;
    if (isF) {
      lines = ['\\frac{' + x0.n + '}{' + x0.d + '}&=' + x0.n + dv + x0.d + '=' + dec, dec + tm + '100&=' + decTex(100 * v.n, v.d) + (term ? '' : '\\approx' + fmt1(x)) + '\\%'];
      fin = '\\frac{' + x0.n + '}{' + x0.d + '}' + (term ? '=' + dec + '=' + decTex(100 * v.n, v.d) : '\\approx' + fmt1(x)) + '\\%';
    } else { lines = [dec + tm + '100&=' + decTex(100 * v.n, v.d) + '\\%']; fin = dec + '=' + decTex(100 * v.n, v.d) + '\\%'; }
    return { options: list, lines: lines, fin: fin, approxFrac: isF && !term };
  }
  /* شکار خطا: کدام سؤال‌ها درست‌اند و هر کدام از چه نوعی */
  function errPlan() { return { flags: shuffle(Math.random() < 0.5 ? [true, true, false, false, false] : [true, true, true, false, false]), types: shuffle([0, 1, 2, 3, 4, 5]).slice(0, 5) }; }
  /* کارت‌های دسته‌بندی: k = 0 پایان‌پذیر، 1 متناوب ساده، 2 متناوب مرکب */
  function periodCards() {
    var POOL = { 0: [4, 5, 8, 20, 25], 1: [3, 9, 11], 2: [6, 12, 15] }, used = {};
    return shuffle([0, 0, 1, 1, 2, 2]).map(function (c) {
      var d, n, t = 0; do { d = POOL[c][R(0, POOL[c].length - 1)]; n = R(1, d - 1); } while ((gcd(n, d) !== 1 || used[n + '/' + d]) && t++ < 200);
      used[n + '/' + d] = 1; var e = expand(n, d), k = e.term ? 0 : (e.pre.length ? 2 : 1);
      return { n: n, d: d, k: k, frac: '\\frac{' + n + '}{' + d + '}', dec: decTex(n, d) };
    });
  }

  /* ---------- آزمون پایانی ---------- */
  function uniqTex(opts) { var seen = {}, out = []; opts.forEach(function (o) { if (!seen[o.tex]) { seen[o.tex] = 1; out.push(o); } }); return out; }
  var mk = function (tex, mm) { return { tex: tex, m: mm }; };
  var GEN = {
    fracToDec: function () {
      var v = pickVal(false), n = v.n, d = v.d, rev = simp(d, n), wrong4Tex, wrong4Msg;
      if (isTerm(rev.n, rev.d) && expand(rev.n, rev.d).pre.length <= 3) {
        wrong4Tex = decTex(rev.n, rev.d);
        wrong4Msg = 'مخرج را بر صورت تقسیم کرده‌ای؛ باید صورت را بر مخرج تقسیم کنیم.';
      } else {
        wrong4Tex = decTex(d - n, d);
        wrong4Msg = 'به‌جای تقسیم، صورت را از مخرج کم کرده‌ای. برای ساختن عدد اعشاری باید صورت را بر مخرج تقسیم کنیم.';
      }
      return { v: v, options: [{ tex: decTex(n, d), ok: true },
        mk(decTex(10 * n, d), 'ممیز را یک جایگاه به راست برده‌ای؛ تقسیم ' + fa(n) + ' بر ' + fa(d) + ' را دوباره حساب کن.'),
        mk(decTex(n, 10 * d), 'ممیز را یک جایگاه زیادی به چپ برده‌ای.'), mk(wrong4Tex, wrong4Msg)] };
    },
    decToFrac: function () {
      var v, s, t = 0; do { v = pickDec(3); s = simp(v.n, v.d); } while (s.d === 1000 && t++ < 200);
      return { v: v, s: s, options: [{ tex: fracTex(s), ok: true },
        mk('\\frac{' + v.n + '}{1000}', 'این کسر با عدد برابر است، اما ساده نشده؛ ساده‌ترین شکل را خواسته‌ایم.'),
        mk(fracTex(simp(v.n, 100)), 'این کسر برابر ' + '$' + decTex(v.n, 100) + '$' + ' است؛ صفرِ بعد از ممیز را حذف کرده‌ای یا رقم‌ها را اشتباه شمرده‌ای.'),
        mk(fracTex(simp(v.n, 10000)), 'این کسر برابر ' + '$' + decTex(v.n, 10000) + '$' + ' است؛ مخرج را بزرگ‌تر از لازم گرفته‌ای.')] };
    },
    fracToPct: function () {
      var v = pickVal(true), n = v.n, d = v.d, dig = parseInt('' + n + d, 10);
      return { v: v, options: [{ tex: pctTex(n, d), ok: true },
        mk(dig + '\\%', 'صورت و مخرج را کنار هم نوشته‌ای! ابتدا باید تقسیم کنی و بعد در 100 ضرب کنی.'),
        mk(decTex(1000 * n, d) + '\\%', 'ممیز را یک جایگاه زیادی به راست برده‌ای.'), mk(decTex(10 * n, d) + '\\%', 'ممیز را یک جایگاه زیادی به چپ برده‌ای.')] };
    },
    pctToDec: function () {
      var P = [[8, 1], [35, 1], [6, 1], [72, 1], [15, 1], [125, 1], [150, 1], [45, 10], [125, 10], [5, 10], [75, 10], [375, 10], [625, 10], [8, 10], [25, 10]][R(0, 14)], pn = P[0], pd = P[1];
      return { v: { n: pn, d: pd }, options: [{ tex: decTex(pn, pd * 100), ok: true },
        mk(decTex(pn, pd * 10), 'بر 10 تقسیم کرده‌ای؛ درصد یعنی «از هر 100»، پس باید بر 100 تقسیم کنی.'),
        mk(decTex(pn, pd * 1000), 'بر 1000 تقسیم کرده‌ای؛ باید فقط بر 100 تقسیم کنی.'), mk(decTex(pn, pd), 'عدد درصد را بدون تغییر نوشته‌ای؛ برای اعشار باید بر 100 تقسیم کنی.')] };
    },
    whichTrue: function () {
      var ty = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), g = mkItem(ty[0], true), opts = [{ tex: g.tex, ok: true }];
      [1, 2, 3].forEach(function (x) { var w = mkItem(ty[x], false); opts.push({ tex: w.tex, item: w }); });
      return { good: g, options: opts };
    }
  };
  /* سؤال تازه؛ تا وقتی چهار گزینهٔ یکتا نشود دوباره ساخته می‌شود، بعد گزینه‌ها درهم می‌شوند */
  function finalQ(kind) {
    var q, tries = 0; do { q = GEN[kind](); tries++; } while (uniqTex(q.options).length !== 4 && tries < 120);
    q.options = shuffle(uniqTex(q.options)); return q;
  }

  return {
    decTex: decTex, pctTex: pctTex, fracTex: fracTex, simp: simp, expand: expand, pfrac: pfrac, pdec: pdec, ppct: ppct, mkItem: mkItem,
    newTri: newTri, checkForm: checkForm, newPlace: newPlace, checkPlace: checkPlace,
    randomPercentInput: randomPercentInput, readPercent: readPercent, percentQ: percentQ,
    errPlan: errPlan, periodCards: periodCards, KINDS: ['fracToDec', 'decToFrac', 'fracToPct', 'pctToDec', 'whichTrue'], finalQ: finalQ
  };
};
