/* محاسبهٔ درس P01 (احتمال ساده) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle, uniqBy, gcd, fa }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده.
   گزینه‌ها: { t: TeX } یا { x: متن ساده }، همراه با ok و m (پیام). */
window.CALC = window.CALC || {};
window.CALC.P01 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, uniqBy = u.uniqBy, gcd = u.gcd, fa = u.fa;
  var CN = ['قرمز', 'آبی', 'سبز', 'زرد'];
  var fr = function (n, d) { var g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : '\\dfrac{' + n + '}{' + d + '}'; };
  var frU = function (n, d) { return '\\dfrac{' + n + '}{' + d + '}'; };
  /* یک گزینهٔ درست + حداکثر سه گزینهٔ نادرست یکتا، درهم */
  function mkOpts(correct, wrongs) {
    var list = uniqBy([{ t: correct.t, ok: 1, m: '' }].concat(wrongs.map(function (w) { return { t: w.t, ok: 0, m: w.m }; })), function (x) { return x.t; }), w = shuffle(list.slice(1)).slice(0, 3);
    return shuffle([list[0]].concat(w).map(function (z) { return { t: z.t, ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
  }
  var DICE = [{ n: 'زوج', f: [2, 4, 6] }, { n: 'اول', f: [2, 3, 5] }, { n: 'مضرب 3', f: [3, 6] }, { n: 'فرد', f: [1, 3, 5] }, { n: 'بزرگ‌تر از 4', f: [5, 6] }, { n: 'کوچک‌تر از 3', f: [1, 2] }];
  var TICK = [{ n: 'مضرب 5', f: [5, 10, 15, 20] }, { n: 'مضرب 4', f: [4, 8, 12, 16, 20] }, { n: 'عددی بزرگ‌تر از 16', f: [17, 18, 19, 20] }, { n: 'مضرب 10', f: [10, 20] }];
  var SURE = [{ n: 'عددِ رو شده 7 باشد', p: 0 }, { n: 'عددِ رو شده کمتر از 7 باشد', p: 1 }, { n: 'عددِ رو شده بیشتر از 6 باشد', p: 0 }, { n: 'عددِ رو شده از 1 تا 6 باشد', p: 1 }];
  var VALID = [{ t: '\\dfrac{3}{4}', ok: 1 }, { t: '1.2', ok: 0, m: 'احتمال هیچ‌وقت از 1 بیشتر نمی‌شود.' }, { t: '-0.3', ok: 0, m: 'احتمال هیچ‌وقت منفی نمی‌شود.' }, { t: '\\dfrac{7}{5}', ok: 0, m: 'این کسر از 1 بزرگ‌تر است و احتمال نمی‌تواند باشد.' }];
  return {
    fr: fr, frU: frU, gcd: gcd,
    /* ---- آزمونک: سه نوع سؤال (B1 شمردن از روی شکل، B2 تاس/بلیت/توپ/کارت، B3 ناممکن-قطعی-مقایسه) ---- */
    qB1: function () {                                                  /* مهره‌ها از روی شکل */
      var cs = shuffle(CN.slice()).slice(0, 3), cnt = cs.map(function () { return R(1, 6); }), tot = cnt.reduce(function (a, b) { return a + b; }), ti = R(0, 2), x = cnt[ti], list = cs.map(function (c, i) { return { c: c, n: cnt[i] }; });
      return {
        cs: cs, cnt: cnt, tot: tot, ti: ti, x: x, list: list,
        opts: mkOpts({ t: fr(x, tot) }, [{ t: fr(x, tot - x), m: 'مخرج باید تعداد کلِ مهره‌ها باشد، نه تعداد مهره‌های «غیر ' + cs[ti] + '».' }, { t: '\\dfrac{1}{3}', m: 'فقط به تعداد رنگ‌ها نگاه کرده‌ای؛ مهره‌ها هم‌تعداد نیستند.' }, { t: frU(1, tot), m: 'در صورت باید تعداد مهره‌های ' + cs[ti] + ' بیاید، نه 1.' }, { t: fr(tot - x, tot), m: 'این احتمالِ «' + cs[ti] + ' نبودن» است.' }, { t: frU(x, tot + 1), m: 'تعداد کلِ مهره‌ها را درست نشمرده‌ای.' }])
      };
    },
    qB2: function () {                                                  /* t: ۰ تاس، ۱ بلیت، ۲ توپ سفید/سیاه، ۳ کارت */
      var t = R(0, 3), ev, fav, tot, name = '', r = 0;
      if (t === 0) { tot = 6; ev = pick(DICE); fav = ev.f; name = ev.n; }
      else if (t === 1) { tot = 20; ev = pick(TICK); fav = ev.f; name = ev.n; }
      else if (t === 2) { tot = R(5, 12); r = R(1, tot - 1); fav = new Array(r); }
      else { tot = 10; fav = [2, 4, 6, 8, 10]; }
      var x = fav.length;
      return {
        t: t, name: name, fav: t === 2 ? [] : fav, r: r, x: x, tot: tot,
        opts: mkOpts({ t: fr(x, tot) }, [{ t: fr(x, tot - x), m: 'مخرج باید تعداد همهٔ حالت‌ها باشد.' }, { t: frU(1, tot), m: 'صورت باید تعداد حالت‌های مطلوب باشد، نه 1.' }, { t: fr(tot - x, tot), m: 'این احتمالِ پیشامدِ مخالف است.' }, { t: frU(x, tot + 1), m: 'تعداد کلِ حالت‌ها را درست نشمرده‌ای.' }])
      };
    },
    qB3: function () {                                                  /* t: ۰ ناممکن/قطعی، ۱ مقایسهٔ دو کسر، ۲ کدام می‌تواند احتمال باشد */
      var t = R(0, 2);
      if (t === 0) {
        var a = pick(SURE);
        return { t: 0, n: a.n, p: a.p, opts: [{ t: '0', ok: a.p === 0, m: 'این پیشامد در تاس همیشه رخ می‌دهد؛ پس احتمالش 1 است.' }, { t: '\\dfrac{1}{6}', ok: false, m: 'یک حالتِ مطلوب نداریم؛ یا هیچ‌کدام یا همهٔ حالت‌ها مطلوب‌اند.' }, { t: '\\dfrac{1}{2}', ok: false, m: 'این پیشامد یا همیشه رخ می‌دهد یا هرگز؛ پس احتمالش نمی‌تواند بین 0 و 1 باشد.' }, { t: '1', ok: a.p === 1, m: 'این پیشامد هیچ‌وقت رخ نمی‌دهد؛ پس احتمالش 0 است.' }] };
      }
      if (t === 1) {
        var n1 = R(1, 4), d1 = R(n1 + 1, 8), n2, d2; do { n2 = R(1, 5); d2 = R(n2 + 1, 9); } while (n1 * d2 === n2 * d1);
        var cmpv = n1 * d2 > n2 * d1 ? 0 : 1;
        return { t: 1, n1: n1, d1: d1, n2: n2, d2: d2, cmpv: cmpv, opts: [{ x: 'الف', ok: cmpv === 0, m: 'دو کسر را با تبدیل به اعشار یا مخرج مشترک مقایسه کن.' }, { x: 'ب', ok: cmpv === 1, m: 'دو کسر را با تبدیل به اعشار یا مخرج مشترک مقایسه کن.' }, { x: 'برابرند', ok: false, m: 'این دو کسر برابر نیستند.' }] };
      }
      return { t: 2, opts: shuffle(VALID.map(function (z) { return { t: z.t, ok: !!z.ok, m: z.m || '' }; })) };
    },
    /* ---- چرخ شانس ---- */
    newRound: function (prev) {                                         /* دور تازه: n قسمت، k سبز، چیدمان درهم؛ با دور قبلی یکی نیست */
      var nn, kk, a = [], i;
      do { nn = [4, 5, 6, 8][R(0, 3)]; kk = R(1, nn - 1); } while (prev && prev.n === nn && prev.k === kk);
      for (i = 0; i < nn; i++) { a.push(i < kk); }
      return { n: nn, k: kk, sel: shuffle(a) };
    },
    spin: function (n) { return R(0, n - 1); },                         /* قسمتی که چرخ روی آن می‌ایستد */
    stake: function (rd, bet) { return bet ? rd.k : rd.n - rd.k; },     /* تعداد قسمت‌های سمتِ شرط */
    settle: function (rd, r, bet) {
      var g = rd.sel[r], c = bet ? rd.k : rd.n - rd.k;
      return { g: g, win: (g ? 1 : 0) === bet, c: c, smart: 2 * c >= rd.n };
    },
    countSel: function (sel, n) { var c = 0, i; for (i = 0; i < n; i++) { if (sel[i]) { c++; } } return c; },
    edges: function (sel, n) { var c = 0, i; for (i = 0; i < n; i++) { if (sel[i] !== sel[(i + 1) % n]) { c++; } } return c; },   /* تعداد مرزهای سبز/غیرسبز دور چرخ */
    seenKeys: function (seen) { return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; }); },
    /* ---- پرتاب سکه: c بار، ۱ = رو ---- */
    coinFlips: function (c) { var out = [], i; for (i = 0; i < c; i++) { out.push(Math.random() < 0.5 ? 1 : 0); } return out; }
  };
};
