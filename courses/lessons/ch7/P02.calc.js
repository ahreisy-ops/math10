/* محاسبهٔ درس P02 (فضای نمونه و پیشامد) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick, shuffle, uniqBy, fa }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده.
   فضاهای نمونه با کلید ('coin' | 'die' | 'coin2' | 'cd') و حالت‌ها (عدد یا متن) داده می‌شوند. گزینه‌ها: { set: [حالت‌ها] } یا { tex } همراه با ok و m. */
window.CALC = window.CALC || {};
window.CALC.P02 = function (u) {
  var R = u.R, pick = u.pick, shuffle = u.shuffle, uniqBy = u.uniqBy, fa = u.fa;
  var SETS = {
    coin: { n: 'یک سکه', o: ['رو', 'پشت'] },
    die: { n: 'یک تاس', o: [1, 2, 3, 4, 5, 6] },
    coin2: { n: 'دو سکه', o: ['رو-رو', 'رو-پشت', 'پشت-رو', 'پشت-پشت'] },
    cd: { n: 'سکه و تاس', o: [] }
  };
  ['رو', 'پشت'].forEach(function (c) { [1, 2, 3, 4, 5, 6].forEach(function (d) { SETS.cd.o.push(c + '-' + fa(d)); }); });
  /* پیشامدهای آماده برای «پیشامد را بساز»؛ f تابعِ عضویتِ یک حالت است */
  var EV = {
    die: [{ d: 'عدد رو شده زوج باشد', f: function (x) { return x % 2 === 0; } }, { d: 'عدد رو شده اول باشد', f: function (x) { return [2, 3, 5].indexOf(x) > -1; } }, { d: 'عدد رو شده مضرب 3 باشد', f: function (x) { return x % 3 === 0; } }, { d: 'عدد رو شده بزرگ‌تر از 4 باشد', f: function (x) { return x > 4; } }, { d: 'عدد رو شده مضرب 3 نباشد', f: function (x) { return x % 3 !== 0; } }, { d: 'عدد رو شده فرد و بزرگ‌تر از 1 باشد', f: function (x) { return x % 2 === 1 && x > 1; } }, { d: 'عدد رو شده 7 باشد', f: function () { return false; } }, { d: 'عدد رو شده کمتر از 7 باشد', f: function () { return true; } }],
    coin2: [{ d: 'حداقل یک بار «رو» بیاید', f: function (x) { return x.indexOf('رو') > -1; } }, { d: 'هر دو بار یک‌جور بیاید', f: function (x) { var p = x.split('-'); return p[0] === p[1]; } }, { d: 'بار اول «رو» بیاید', f: function (x) { return x.split('-')[0] === 'رو'; } }, { d: 'دقیقاً یک بار «پشت» بیاید', f: function (x) { return x.split('-').filter(function (z) { return z === 'پشت'; }).length === 1; } }, { d: 'هیچ‌بار «رو» نیاید', f: function (x) { return x.indexOf('رو') < 0; } }]
  };
  /* شرط‌های «جدول دو تاس» */
  var GRID = [{ d: 'مجموع دو تاس 7 باشد', f: function (a, b) { return a + b === 7; } }, { d: 'دو تاس یک‌جور باشند', f: function (a, b) { return a === b; } }, { d: 'مجموع بیشتر از 9 باشد', f: function (a, b) { return a + b > 9; } }, { d: 'حداقل یکی 6 باشد', f: function (a, b) { return a === 6 || b === 6; } }, { d: 'اختلاف دو تاس 1 باشد', f: function (a, b) { return Math.abs(a - b) === 1; } }, { d: 'هر دو زوج باشند', f: function (a, b) { return a % 2 === 0 && b % 2 === 0; } }];
  var DESCR = [
    { n: 'پرتاب یک سکه', c: 2, e: '2' }, { n: 'پرتاب یک تاس', c: 6, e: '6' }, { n: 'پرتاب دو سکه', c: 4, e: '2 × 2' }, { n: 'پرتاب سه سکه', c: 8, e: '2 × 2 × 2' }, { n: 'پرتاب یک سکه و یک تاس', c: 12, e: '2 × 6' }, { n: 'پرتاب دو تاس', c: 36, e: '6 × 6' }, { n: 'برداشتن یک کارت از کارت‌های 1 تا 10', c: 10, e: '10' }
  ];
  /* گزینه‌ها: یک درست + حداکثر سه نادرستِ یکتا (کلید یکتایی: key)، درهم */
  function mkSimple(correct, wrongs) {
    var list = uniqBy([{ o: correct, ok: 1, m: '' }].concat(wrongs.map(function (w) { return { o: w.o, ok: 0, m: w.m }; })), function (x) { return JSON.stringify(x.o); }), w = shuffle(list.slice(1)).slice(0, 3);
    return shuffle([list[0]].concat(w).map(function (z) { return { o: z.o, ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
  }
  function num(v) { return { tex: String(v) }; }
  function setOf(a) { return { set: a }; }
  return {
    SETS: SETS,
    /* ---- کارهای ابزارها ---- */
    evDesc: function (key, ei) { return EV[key][ei].d; },                                                         /* متن پیشامد */
    inEvent: function (key, ei, o) { return EV[key][ei].f(o); },                                                  /* حالتِ o در پیشامد است؟ */
    truth: function (key, ei) { return SETS[key].o.filter(function (o) { return EV[key][ei].f(o); }); },       /* اعضای پیشامد */
    newEvent: function (key) { return R(0, EV[key].length - 1); },                                               /* پیشامدِ تازه برای «پیشامد را بساز» */
    checkEvent: function (key, ei, sel) {                                                                        /* sel[i] = حالتِ i علامت خورده؟ */
      var truth = SETS[key].o.filter(function (o) { return EV[key][ei].f(o); }), chosen = SETS[key].o.filter(function (o, i) { return sel[i]; });
      return { truth: truth, ok: chosen.length === truth.length && chosen.every(function (o) { return truth.indexOf(o) > -1; }) };
    },
    gridDesc: GRID.map(function (g) { return g.d; }),                                                            /* متن شرط‌های جدول دو تاس */
    gridHit: function (ci, a, b) { return GRID[ci].f(a, b); },
    gridHits: function (ci) {                                                                                    /* خانه‌هایی از جدول ۶×۶ که شرط ci را دارند */
      var a, b, ev = []; for (a = 1; a <= 6; a++) { for (b = 1; b <= 6; b++) { if (GRID[ci].f(a, b)) { ev.push([a, b]); } } } return ev;
    },
    DESCR: DESCR,
    /* ---- آزمونک ---- */
    qC1: function () {                                                                                           /* فضای نمونه چند حالت دارد؟ */
      var d = pick(DESCR), c = d.c;
      return { d: d, c: c, opts: mkSimple(num(c), [{ o: num(c - 1), m: 'یک حالت را نشمرده‌ای.' }, { o: num(c + 2), m: 'بیشتر از حالت‌های ممکن شمرده‌ای.' }, { o: num(Math.max(2, Math.round(c / 2))), m: 'حالت‌ها را کم شمرده‌ای.' }, { o: num(c * 2), m: 'حالت‌ها را بیش از اندازه شمرده‌ای.' }, { o: num(c + 1), m: 'یک حالت اضافه شمرده‌ای.' }]) };
    },
    qC2: function () {                                                                                           /* انتخاب فضای نمونهٔ درست */
      var t = R(0, 3), correct, S, wr = [], nm;
      if (t === 0) { nm = 'یک تاس'; S = [1, 2, 3, 4, 5, 6]; correct = setOf(S); wr = [{ o: setOf([1, 2, 3, 4, 5]), m: 'یک وجه (6) جا افتاده است.' }, { o: setOf([0, 1, 2, 3, 4, 5, 6]), m: 'تاس وجهِ 0 ندارد.' }, { o: setOf([2, 4, 6]), m: 'این یک «پیشامد» است (زوج‌ها)، نه همهٔ حالت‌ها.' }]; }
      else if (t === 1) { nm = 'دو سکه'; S = SETS.coin2.o; correct = setOf(S); wr = [{ o: setOf(['رو-رو', 'رو-پشت', 'پشت-پشت']), m: 'حالتِ «پشت-رو» جا افتاده است؛ ترتیب مهم است.' }, { o: setOf(['رو', 'پشت']), m: 'این فضای نمونهٔ «یک» سکه است.' }, { o: setOf(['رو-رو', 'رو-پشت', 'پشت-رو', 'پشت-پشت', 'رو']), m: '«رو» به‌تنهایی یک حالت ممکن برای دو سکه نیست.' }]; }
      else if (t === 2) { nm = 'یک چرخ با رنگ‌های قرمز، آبی و سبز'; S = ['قرمز', 'آبی', 'سبز']; correct = setOf(S); wr = [{ o: setOf(['قرمز', 'آبی']), m: 'رنگ سبز جا افتاده است.' }, { o: setOf(['قرمز', 'آبی', 'سبز', 'زرد']), m: 'رنگ زرد روی چرخ نیست.' }, { o: setOf(['رو', 'پشت']), m: 'این برای سکه است، نه چرخ.' }]; }
      else { nm = 'یک کارت از کارت‌های 1 تا 4'; S = [1, 2, 3, 4]; correct = setOf(S); wr = [{ o: setOf([1, 2, 3]), m: 'کارت 4 جا افتاده است.' }, { o: setOf([1, 2, 3, 4, 5]), m: 'کارتِ 5 وجود ندارد.' }, { o: setOf([2, 4]), m: 'این فقط زوج‌هاست؛ یک پیشامد است.' }]; }
      return { t: t, nm: nm, S: S, opts: mkSimple(correct, wr) };
    },
    qC3: function () {                                                                                           /* پیشامد روی تاس */
      var E = pick(EV.die.slice(0, 6)), S = [1, 2, 3, 4, 5, 6], A = S.filter(E.f);
      var miss = A.slice(1), extra = A.concat(S.filter(function (x) { return !E.f(x); }).slice(0, 1)).sort(function (a, b) { return a - b; }), comp = S.filter(function (x) { return !E.f(x); });
      return { d: E.d, A: A, opts: mkSimple(setOf(A), [{ o: setOf(miss), m: 'یک حالت جا افتاده است.' }, { o: setOf(extra), m: 'یک حالت اضافه است که در پیشامد نمی‌گنجد.' }, { o: setOf(comp), m: 'این حالت‌های «مخالف» پیشامدند.' }]) };
    }
  };
};
