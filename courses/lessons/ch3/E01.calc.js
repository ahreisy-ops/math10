/* محاسبهٔ درس E01 (مفهوم معادله و تساوی) — توابع خالص، بدون DOM.
   فقط داده‌های ساده برمی‌گرداند (متن، عدد، آرایه، آبجکت). تصادفی‌بودن فقط از Math.random می‌آید؛ ترتیب فراخوانی‌ها همان درس است. */
window.CALC = window.CALC || {};
window.CALC.E01 = function () {
  /* مسابقهٔ تشخیص نوع نوشته: چهار دستهٔ ۰ عبارت جبری، ۱ تساوی عددی، ۲ معادله، ۳ اتحاد */
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function choice(a) { return a[R(0, a.length - 1)]; }
  function nonzero(a, b) { var n; do { n = R(a, b); } while (n === 0); return n; }
  function plus(n) { return n < 0 ? String(n) : '+' + n; }
  function linear(k, v, n) { return (k === 1 ? v : k === -1 ? '-' + v : k + v) + plus(n); }
  function generate(kind) {
    var v = choice(['x', 'y', 'a', 'm', 'z', 'p']), k = nonzero(-7, 7), n = R(-12, 12), t = R(-9, 9), tex, why;
    if (kind === 0) {
      tex = choice([linear(k, v, n), (k === 1 ? v : k + v) + '(' + v + plus(n) + ')', String(R(2, 9)) + '(' + v + plus(R(1, 7)) + ')']);
      why = 'در $' + tex + '$ متغیر وجود دارد، اما علامت مساوی نوشته نشده است؛ پس عبارت جبری است.';
    } else if (kind === 1) {
      var a = R(2, 18), b = R(2, 16), mode = R(0, 2);
      tex = mode === 0 ? a + '+' + b + '=' + (a + b) : mode === 1 ? (a + b) + '-' + b + '=' + a : a + '\\times' + b + '=' + (a * b);
      why = 'در $' + tex + '$ دو طرف مقدار عددی برابر دارند و مجهولی وجود ندارد؛ بنابراین تساوی عددی است.';
    } else if (kind === 2) {
      var x = R(-6, 6), c = k * x + n;
      tex = linear(k, v, n) + '=' + c;
      if (Math.random() < .5) tex = c + '=' + linear(k, v, n);
      why = 'در $' + tex + '$ مقدار $' + v + '$ باید طوری مشخص شود که برابری برقرار شود؛ این نوشته معادله است.';
    } else {
      var q = R(1, 6), d = R(1, 5), form = R(0, 2), sq = q * q;
      if (form === 0) { tex = '(' + v + '+' + q + ')^2=' + v + '^2+' + (2 * q) + v + '+' + sq; }
      else if (form === 1) { tex = '(' + v + '-' + q + ')^2=' + v + '^2-' + (2 * q) + v + '+' + sq; }
      else { tex = '(' + v + '+' + d + ')(' + v + '-' + d + ')=' + v + '^2-' + (d * d); }
      why = 'در $' + tex + '$ دو طرف به کمک اتحادهای آموخته‌شده برای هر مقدار $' + v + '$ برابرند؛ پس اتحاد است.';
    }
    return { tex: tex, a: kind, why: why };
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  /* یک دور تازه: از هر دسته یک نمونه (بدون تکرار نمونهٔ دور قبل = prior، آرایهٔ tex ها) و سپس درهم‌ریخته */
  function newTypeRound(prior) {
    var questions = [];
    for (var kind = 0; kind < 4; kind++) {
      var q, tries = 0;
      do { q = generate(kind); tries++; } while (prior.includes(q.tex) && tries < 100);
      questions.push(q);
    }
    shuffle(questions);
    return questions;
  }
  /* آزمون پایانی: بانک قالب‌ها؛ هر قالب {q, o: [گزینه‌ها], a: اندیس درست, why} می‌سازد */
  function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function one(xs) { return xs[rnd(0, xs.length - 1)]; }
  function nz(lo, hi) { var v; do { v = rnd(lo, hi); } while (v === 0); return v; }
  function add(n) { return n < 0 ? String(n) : '+' + n; }
  function eq(v, b, c) { return v + add(b) + '=' + c; }
  function mc(question, options, correct, why) {
    var entries = options.map(function (o, i) { return { text: o, yes: i === correct }; });
    for (var i = entries.length - 1; i > 0; i--) { var j = rnd(0, i), t = entries[i]; entries[i] = entries[j]; entries[j] = t; }
    return { q: question, o: entries.map(function (e) { return e.text; }), a: entries.findIndex(function (e) { return e.yes; }), why: why };
  }
  var makers = [
    function () {
      var v = one(['x', 'y', 'a', 'm']), b = nz(-8, 8), x = rnd(-7, 9), c = x + b;
      return mc('کدام نوشته یک معادله است؟', ['$' + v + add(b) + '$', '$' + eq(v, b, c) + '$', '$' + rnd(2, 9) + '+' + rnd(2, 9) + '$', '$' + (c + 2) + '=' + (c + 2) + '$'], 1, 'در معادله، یک تساوی با مجهول وجود دارد؛ در اینجا $' + v + '$ مجهول است.');
    },
    function () {
      var v = one(['x', 'y', 'a', 't']), a = rnd(2, 7), b = rnd(1, 9), x = rnd(1, 7), c = a * x + b;   /* اگر ضریب و ثابت هم‌مقدار باشند، گزینهٔ «ثابت» یکی بیشتر نمایش داده می‌شود تا گزینه‌ها یکتا بمانند (بدون فراخوانی تصادفی اضافه) */
      return mc('در معادلهٔ $' + a + v + '+' + b + '=' + c + '$، مجهول کدام است؟', ['$' + a + '$', '$' + c + '$', '$' + v + '$', '$' + (b === a ? a + 1 : b) + '$'], 2, 'حرف $' + v + '$ مجهول است؛ ' + a + ' ضریب آن است.');
    },
    function () {
      var v = one(['x', 'y', 'n']), b = nz(-7, 8), x = rnd(-5, 8), c = x + b;
      return mc('کدام مقدار، معادلهٔ $' + eq(v, b, c) + '$ را برقرار می‌کند؟', ['$' + v + '=' + x + '$', '$' + v + '=' + (x + 1) + '$', '$' + v + '=' + (x - 2) + '$', '$' + v + '=' + (x + 3) + '$'], 0, 'با جایگذاری $' + v + '=' + x + '$، دو طرف برابر $' + c + '$ می‌شوند.');
    },
    function () {
      var l = rnd(-12, 12), r = l + nz(1, 5);
      return mc('اگر با جایگذاری یک عدد، طرف چپ معادله $' + l + '$ و طرف راست $' + r + '$ شود، آیا آن عدد جواب است؟', ['بله؛ حتماً جواب است', 'خیر؛ جواب نیست', 'هر عددی جواب است', 'به علامت مجهول بستگی دارد'], 1, 'چون $' + l + '\\ne ' + r + '$، این عدد جواب نیست.');
    },
    function () {
      var v = one(['x', 'y']), b = rnd(2, 8), x = rnd(1, 7), c = b + x;
      return mc('برای حفظ برابریِ $' + eq(v, b, c) + '$، کدام تغییر درست است؟', ['فقط از طرف چپ $' + b + '$ کم کنیم', 'فقط به طرف راست $' + b + '$ اضافه کنیم', 'از هر دو طرف $' + b + '$ کم کنیم', 'فقط طرف راست را دو برابر کنیم'], 2, 'کم‌کردن $' + b + '$ از هر دو طرف، مقدار برابری دو طرف را حفظ می‌کند.');
    },
    function () {
      var v = one(['x', 'y']), b = rnd(1, 7), x = rnd(1, 6), c = x + b, k = rnd(2, 4);
      return mc('از $' + eq(v, b, c) + '$ کدام تساوی حتماً نتیجه می‌شود؟', ['$' + k + '(' + v + '+' + b + ')=' + c + '$', '$' + k + '(' + v + '+' + b + ')=' + (k * c) + '$', '$' + v + '+' + b + '+' + k + '=' + c + '$', '$' + v + '=' + c + '+' + b + '$'], 1, 'با ضرب هر دو طرف در $' + k + '$، رابطهٔ $' + k + '(' + v + '+' + b + ')=' + (k * c) + '$ به دست می‌آید.');
    },
    function () {
      var a = one(['a', 'm', 'p']), b = one(['b', 'n', 'q']), k = rnd(2, 9), j = rnd(2, 7);
      return mc('می‌دانیم $' + a + '=' + b + '$؛ کدام کار همیشه تساوی را حفظ می‌کند؟', ['افزودن $' + k + '$ فقط به $' + a + '$', 'کم‌کردن $' + j + '$ فقط از $' + b + '$', 'افزودن $' + k + '$ به هر دو طرف', 'دو برابرکردن فقط $' + a + '$'], 2, 'انجام یک عمل یکسان روی هر دو طرف، برابری را حفظ می‌کند.');
    },
    function () {
      var v = one(['x', 't']), b = rnd(2, 9), x = rnd(2, 8), c = b + x;
      return mc('آیا تبدیل $' + eq(v, b, c) + '$ به $' + v + '+' + b + '-' + b + '=' + c + '-' + b + '$ درست است؟', ['بله؛ از هر دو طرف $' + b + '$ کم شده', 'نه؛ فقط سمت چپ تغییر کرده', 'نه؛ باید به دو طرف $' + b + '$ اضافه کرد', 'نه؛ چون مجهول معلوم نیست'], 0, 'از هر دو طرف $' + b + '$ کم شده و جواب معادله تغییر نمی‌کند.');
    },
    function () {
      var v = one(['x', 'y']), a = rnd(2, 5), x = rnd(1, 6), b = rnd(1, 6), c = a * x + b;
      return mc('اگر $' + v + '=' + x + '$ را در $' + a + v + '+' + b + '=' + c + '$ جایگذاری کنیم، چه می‌شود؟', ['طرف چپ $' + (c - 1) + '$ و راست $' + c + '$ می‌شود', 'هر دو طرف $' + c + '$ می‌شوند', 'طرف چپ $' + (c + 1) + '$ و راست $' + c + '$ می‌شود', 'نمی‌توان نتیجه را بررسی کرد'], 1, 'طرف چپ $' + a + '\\times' + x + '+' + b + '=' + c + '$ است و با طرف راست برابر می‌شود.');
    },
    function () {
      var a = rnd(3, 19), b = rnd(3, 19);
      return mc('در تساوی $' + a + '+' + b + '=' + (a + b) + '$، علامت مساوی چه معنایی دارد؟', ['یعنی پاسخ همیشه در سمت راست است', 'یعنی هر نوشته‌ای مجهول دارد', 'یعنی مقدار دو طرف برابر است', 'یعنی باید طرف چپ را تغییر داد'], 2, 'علامت مساوی نشان می‌دهد دو طرف مقدار یکسان دارند.');
    },
    function () {
      var v = one(['x', 'y']), b = rnd(1, 7), x = rnd(1, 7), c = x + b, k = rnd(2, 5);
      return mc('در معادلهٔ $' + eq(v, b, c) + '$ کدام تغییر نادرست است؟', ['$' + v + '+' + b + '+' + k + '=' + c + '+' + k + '$', '$' + k + '(' + v + '+' + b + ')=' + (k * c) + '$', '$' + v + '+' + b + '-' + k + '=' + c + '-' + k + '$', '$' + v + '+' + b + '+' + k + '=' + c + '$'], 3, 'در گزینهٔ نادرست فقط به طرف چپ $' + k + '$ اضافه شده است.');
    },
    function () {
      var a = rnd(4, 15), k = rnd(2, 5), p = a * k;
      return mc('در تساوی $' + a + '=' + a + '$، اگر هر دو طرف را در $' + k + '$ ضرب کنیم چه می‌شود؟', ['$' + p + '=' + a + '$', '$' + a + '=' + p + '$', '$' + p + '=' + p + '$', '$' + (p + 1) + '=' + (p + 1) + '$'], 2, 'هر دو طرف برابر $' + p + '$ می‌شوند؛ پس تساوی جدید $' + p + '=' + p + '$ است.');
    }
  ];
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* شش کلید پرسش برای یک دور: دو تا از هر گروه (شناخت، معنای جواب، حفظ تساوی)؛ ترکیب دور قبل (seen) تکرار نمی‌شود */
  function pickKeys(seen) {
    var chosen, ks, attempt = 0;
    var groups = [[0, 1, 9], [2, 3, 8], [4, 5, 6, 7, 10, 11]];
    do {
      ks = [];
      groups.forEach(function (group) { ks = ks.concat(shuffle(group.slice()).slice(0, 2)); });
      ks = shuffle(ks); chosen = ks.join(','); attempt++;
    } while (chosen === seen && attempt < 6);
    return ks;
  }
  function makeQ(key) { return makers[key](); }
  return { generate: generate, newTypeRound: newTypeRound, pickKeys: pickKeys, makeQ: makeQ, makerCount: makers.length };
};
