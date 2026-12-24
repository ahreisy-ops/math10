/* محاسبهٔ درس N01 (چهار عمل روی اعداد صحیح) — توابع خالص، بدون DOM.
   ورودی و خروجی فقط داده‌های ساده است. تصادفی‌بودن از u.R/u.NZ/u.shuffle و Math.random می‌آید. */
window.CALC = window.CALC || {};
window.CALC.N01 = function (u) {
  var R = u.R, NZ = u.NZ, P = u.P, shuffle = u.shuffle, abs = Math.abs;

    /* تولید سؤال: {tex, ans, errs:[{v,m}], expl} — kind: add | sub | mul | div | ord */
    function gen(kind, easy, undef) {
      var m = easy ? 5 : 12, m2 = easy ? 4 : 9, a, b, c, d, o;
      if (kind === 'add') {
        do { a = NZ(-m, m); b = NZ(-m, m); } while (a + b === 0);
        d = abs(a) > abs(b) ? a : b;
        o = {
          tex: P(a) + '+' + P(b), ans: a + b, errs: [{ v: -(a + b), m: 'علامت جواب را برعکس کردی.' }, { v: abs(a) + abs(b), m: 'علامت‌ها را نادیده گرفتی و اندازه‌ها را جمع کردی.' }, { v: a - b, m: 'به‌جای جمع، تفریق کردی.' }],
          expl: a * b > 0 ? 'هر دو ' + (a > 0 ? 'مثبت' : 'منفی') + '‌اند؛ اندازه‌ها را جمع می‌کنیم: ' + '$' + (abs(a) + '+' + abs(b) + '=' + (abs(a) + abs(b))) + '$' + ' و علامت مشترک را می‌گذاریم: ' + '$' + (a + b) + '$' + '.'
            : 'علامت‌ها مخالف‌اند؛ اندازهٔ کوچک‌تر را از بزرگ‌تر کم می‌کنیم: ' + '$' + (Math.max(abs(a), abs(b)) + '-' + Math.min(abs(a), abs(b)) + '=' + abs(a + b)) + '$' + '. اندازهٔ ' + '$' + d + '$' + ' بزرگ‌تر است، پس جواب ' + (a + b > 0 ? 'مثبت' : 'منفی') + ' می‌شود: ' + '$' + (a + b) + '$' + '.'
        };
      } else if (kind === 'sub') {
        a = NZ(-m, m); b = Math.random() < 0.65 ? NZ(-m, -1) : NZ(1, m);
        o = {
          tex: a + '-' + P(b), ans: a - b, errs: [b < 0 ? { v: a - abs(b), m: 'علامت منفیِ عدد دوم را نادیده گرفتی؛ کم‌کردن عدد منفی یعنی جمع‌کردن اندازه‌اش.' } : { v: a + b, m: 'به‌جای تفریق، جمع کردی.' }, { v: -(a - b), m: 'علامت جواب را برعکس کردی.' }, { v: b - a, m: 'جای دو عدد را عوض کردی؛ باید عدد دوم را از عدد اول کم کنی.' }],
          expl: 'تفریق را به جمعِ قرینه تبدیل می‌کنیم: ' + '$' + (a + '-' + P(b) + '=' + a + '+' + P(-b) + '=' + (a - b)) + '$' + '.'
        };
      } else if (kind === 'mul') {
        do { a = NZ(-m2, m2); b = NZ(-m2, m2); } while (abs(a) === 1 && abs(b) === 1);
        o = {
          tex: P(a) + '\\times' + P(b), ans: a * b, errs: [{ v: -(a * b), m: 'قاعدهٔ علامت را برعکس به کار بردی.' }, a * b < 0 ? { v: abs(a * b), m: 'علامت منفی را فراموش کردی؛ علامت‌های متفاوت، حاصل منفی می‌دهند.' } : { v: a + b, m: 'به‌جای ضرب، جمع کردی.' }, { v: a + b, m: 'به‌جای ضرب، جمع کردی.' }],
          expl: 'اندازه‌ها را ضرب می‌کنیم: ' + '$' + (abs(a) + '\\times' + abs(b) + '=' + abs(a * b)) + '$' + '؛ علامت‌ها ' + (a * b > 0 ? 'یکسان‌اند، پس حاصل مثبت' : 'متفاوت‌اند، پس حاصل منفی') + ' است: ' + '$' + (a * b) + '$' + '.'
        };
      } else if (kind === 'div') {
        b = NZ(-m2, m2);
        if (undef) { a = NZ(-m2, m2); return { tex: P(a) + '\\div0', ans: 'U', errs: [{ v: 0, m: 'تقسیم بر صفر برابر صفر نیست؛ تعریف‌نشده است.' }, { v: a, m: 'تقسیم بر صفر تعریف‌نشده است، نه خودِ عدد.' }], expl: 'تقسیم بر صفر تعریف‌نشده است؛ هیچ عددی نیست که ضربش در صفر برابر ' + '$' + a + '$' + ' شود.' }; }
        c = NZ(-m2, m2); a = c * b;
        o = {
          tex: P(a) + '\\div' + P(b), ans: c, errs: [{ v: -c, m: 'قاعدهٔ علامت را برعکس به کار بردی.' }, c < 0 ? { v: abs(c), m: 'علامت منفی را فراموش کردی؛ علامت‌های متفاوت، حاصل منفی می‌دهند.' } : { v: a - b, m: 'به‌جای تقسیم، تفریق کردی.' }],
          expl: 'تقسیم وارون ضرب است: چون ' + '$' + (c + '\\times' + P(b) + '=' + a) + '$' + '، پس ' + '$' + (P(a) + '\\div' + P(b) + '=' + c) + '$' + '.'
        };
      } else {
        var f = R(1, 4), x, y, z, w, t, s = easy ? 4 : 5;
        if (f === 1) {
          y = NZ(-4, 4); c = NZ(-s, s); x = c * y; z = NZ(-s, s); w = NZ(-4, 4); t = z * w;
          o = {
            tex: x + '\\div' + P(y) + '+' + z + '\\times' + P(w), ans: c + t, errs: [{ v: (c + z) * w, m: 'جمع را زودتر از ضرب انجام دادی؛ ضرب و تقسیم مقدم‌اند.' }, { v: c - t, m: 'در مرحلهٔ آخر، جمع را تفریق کردی.' }],
            expl: 'اول تقسیم: ' + '$' + (x + '\\div' + P(y) + '=' + c) + '$' + '، بعد ضرب: ' + '$' + (z + '\\times' + P(w) + '=' + t) + '$' + '، در آخر جمع: ' + '$' + (c + '+' + P(t) + '=' + (c + t)) + '$' + '.'
          };
        }
        else if (f === 2) {
          a = NZ(-9, 9); b = NZ(-s, s); c = NZ(-s, s); t = b * c;
          o = {
            tex: a + '+' + P(b) + '\\times' + P(c), ans: a + t, errs: [{ v: (a + b) * c, m: 'جمع را زودتر از ضرب انجام دادی؛ ضرب مقدم است.' }, { v: a - t, m: 'علامت حاصل‌ضرب را هنگام جمع برعکس کردی.' }],
            expl: 'اول ضرب: ' + '$' + (P(b) + '\\times' + P(c) + '=' + t) + '$' + '، بعد جمع: ' + '$' + (a + '+' + P(t) + '=' + (a + t)) + '$' + '.'
          };
        }
        else if (f === 3) {
          a = NZ(-s, s); b = NZ(-9, 9); do { c = NZ(-9, 9); } while (c === b); d = b - c;
          o = {
            tex: P(a) + '\\times(' + b + '-' + P(c) + ')', ans: a * d, errs: [{ v: a * b - c, m: 'اول داخل پرانتز را حساب نکردی؛ پرانتز مقدم است.' }, { v: -(a * d), m: 'علامت حاصل‌ضرب را برعکس کردی.' }],
            expl: 'اول داخل پرانتز: ' + '$' + (b + '-' + P(c) + '=' + d) + '$' + '، بعد ضرب: ' + '$' + (P(a) + '\\times' + P(d) + '=' + (a * d)) + '$' + '.'
          };
        }
        else {
          a = NZ(-9, 9); b = NZ(-s, s); c = NZ(-s, s); t = b * c;
          o = {
            tex: a + '-' + P(b) + '\\times' + P(c), ans: a - t, errs: [{ v: (a - b) * c, m: 'تفریق را زودتر از ضرب انجام دادی؛ ضرب مقدم است.' }, { v: a + t, m: 'هنگام کم‌کردن حاصل‌ضرب، علامتش را عوض نکردی.' }],
            expl: 'اول ضرب: ' + '$' + (P(b) + '\\times' + P(c) + '=' + t) + '$' + '، بعد تفریق: ' + '$' + (a + '-' + P(t) + '=' + a + '+' + P(-t) + '=' + (a - t)) + '$' + '.'
          };
        }
      }
      o.errs = o.errs.filter(function (e) { return e.v !== o.ans; }); o.kind = kind; return o;
    }

    function zeroExample(cur, easy) {
      var m = easy ? 4 : 9, a, b, tex;
      if (cur === 'add') { a = NZ(1, m); b = -a; tex = P(a) + '+' + P(b); }
      else if (cur === 'sub') { a = NZ(-m, m); b = a; tex = P(a) + '-' + P(b); }
      else if (cur === 'mul') { a = NZ(-m, m); tex = P(a) + '\\times0'; }
      else { b = NZ(-m, m); tex = '0\\div' + P(b); }
      return { tex: tex, ans: 0, errs: [], expl: 'حاصل این عبارت صفر است. صفر نه مثبت است و نه منفی؛ بنابراین علامت مثبت یا منفی برای جواب انتخاب نمی‌کنیم.' };
    }

  return {
    gen: gen,
    /* کارت‌ها: گاهی مثالِ «حاصل صفر»، وگرنه سؤال عادی (در تقسیم گاهی بر صفر) */
    cardQ: function (op, easy) { return Math.random() < 0.22 ? zeroExample(op, easy) : gen(op, easy, op === 'div' && Math.random() < 0.25); },
    /* sOk: علامت درست پیش‌بینی شد؟ vOk: مقدار درست بود؟ v: عدد دانش‌آموز */
    cardVerdict: function (q, sOk, vOk, v) {
      var msg, e;
      if (q.ans === 'U') { msg = sOk ? 'درست پیش‌بینی کردی: تقسیم بر صفر تعریف‌نشده است.' : 'این تقسیم بر صفر است و جواب ندارد.'; }
      else if (q.ans === 0) { msg = 'حاصل این عبارت صفر است. صفر نه مثبت است و نه منفی؛ پس هیچ‌یک از دو علامت انتخاب‌شده درست نیست.'; }
      else if (!sOk) { msg = 'علامت جواب را درست پیش‌بینی نکردی.'; }
      else if (!vOk) { e = q.errs.filter(function (x) { return x.v === v; })[0]; msg = 'علامت درست بود، ولی مقدار نه. ' + (e ? e.m : 'اندازهٔ جواب را دوباره بررسی کن.'); }
      else { msg = 'آفرین! هم علامت و هم مقدار درست بود.'; }
      return { ok: q.ans === 0 || (q.ans === 'U' ? sOk : sOk && vOk), msg: msg };
    },
    stepQ: function (kinds, easy) { return gen(kinds[R(0, kinds.length - 1)], easy, false); },
    judgeValue: function (q, v) {
      var e = q.errs.filter(function (x) { return x.v === v; })[0];
      return v === q.ans ? { ok: true } : { ok: false, m: e ? e.m : 'جواب درست نیست؛ دوباره محاسبه کن.' };
    },
    /* آزمون پایانی: سؤال + گزینه‌های درهم‌شده {v, ok, m} */
    finalQ: function (kind) {
      var q = gen(kind, false, kind === 'div' && Math.random() < 0.3), opts = [{ v: q.ans, ok: true }], seen = {}, t;
      seen[q.ans] = 1; q.errs.forEach(function (e) { if (!seen[e.v] && opts.length < 4) { seen[e.v] = 1; opts.push({ v: e.v, m: e.m }); } });
      while (opts.length < 4) { t = q.ans === 'U' ? R(-9, 9) : q.ans + NZ(-4, 4); if (!seen[t]) { seen[t] = 1; opts.push({ v: t }); } }
      return { q: q, options: shuffle(opts) };
    }
  };
};
