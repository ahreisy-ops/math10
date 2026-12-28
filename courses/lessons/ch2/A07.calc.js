/* محاسبهٔ درس A07 (تجزیه با اتحادها) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است. u = { R, NZ, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/factor-fraction-lab.js) است؛ تغییرش نده.
   رشته‌های tex/prompt/reason متن ساده‌اند (فرمول‌ها با $…$)؛ رندرشان کار factor-fraction-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A07 = function (u) {
  var R = u.R, nz = u.NZ, shuffle = u.shuffled;
  /* فرمولِ درون‌متنِ پیش‌رندر در نسخهٔ قبلی با M ساخته می‌شد؛ اینجا فقط نشانه‌گذاری می‌شود: ⟦tex⟧ (رندر با factor-fraction-lab.js) */
  var MARK = function (t) { return '\u27E6' + t + '\u27E7'; };
  const sign = n => n < 0 ? String(n) : '+' + n;
  /* x² + (a+b)x + ab  و  (x+a)(x+b) */
  function expression(a, b) { return 'x^2' + (a + b === 0 ? '' : sign(a + b) + 'x') + sign(a * b) }
  function factors(a, b) { return '(x' + sign(a) + ')(x' + sign(b) + ')' }
  /* ---------- کارگاه کشف ---------- */
  /* سه‌جمله‌ای تازه: دو عدد غیرصفر a و b */
  function newTrinomial() { return { a: nz(-6, 6), b: nz(-6, 6) }; }
  /* علامت دو عدد از روی ضرب و جمع: 'opposite' | 'negative' | 'positive' */
  function signType(a, b) { return a * b < 0 ? 'opposite' : a + b < 0 ? 'negative' : 'positive' }
  /* زوج‌های صحیح (i ≤ j) در بازهٔ −۸ تا ۸ که ضربشان ab است */
  function pairChoices(a, b) { const p = a * b, pairs = []; for (let i = -8; i <= 8; i++) { if (!i || p % i) continue; let j = p / i; if (j < -8 || j > 8) continue; if (i > j) continue; pairs.push([i, j]); } return pairs }
  /* جمع و ضرب هدف */
  function targets(a, b) { return { sum: a + b, product: a * b }; }
  /* مقایسهٔ زوج انتخابی (u, v) با هدف: جمع، ضرب و درستیِ هرکدام */
  function check(a, b, u, v) { return { sum: u + v, product: u * v, okSum: u + v === a + b, okProduct: u * v === a * b }; }
  /* آیا زوج (u, v) هر دو شرط را برقرار می‌کند؟ */
  function isSolved(a, b, u, v) { return u + v === a + b && u * v === a * b; }
  /* ---------- آزمون پایانی ---------- */
  const q07 = [
      () => { let a = R(2, 6), b = R(2, 6); return Q('پیداکردن دو عدد', 'کدام تجزیه برای عبارت {expr} درست است؟', expression(a, b), factors(a, b), [factors(-a, b), factors(a, -b), factors(-a, -b)], 'بر اساس <b>اتحاد جملهٔ مشترک</b>، جمع دو عدد باید ' + MARK(String(a + b)) + ' و ضربشان ' + MARK(String(a * b)) + ' باشد.') },
      () => { let a = R(2, 7), b = R(2, 6); return Q('علامت‌های مخالف', 'کدام تجزیه با عبارت {expr} برابر است؟', expression(-a, b), factors(-a, b), [factors(a, b), factors(-a, -b), factors(a, -b)], 'در <b>اتحاد جملهٔ مشترک</b>، حاصل‌ضرب منفی یعنی دو عدد علامت مخالف دارند؛ جمع آن‌ها را هم بررسی کن.') },
      () => { let a = R(2, 7); return Q('تفاضل دو مربع', 'تجزیهٔ درست عبارت {expr} کدام است؟', 'x^2-' + a * a, '(x-' + a + ')(x+' + a + ')', ['(x-' + a + ')^2', '(x+' + a + ')^2', '(x-' + a + ')(x-' + a + ')'], 'با <b>اتحاد مزدوج</b>، تفاضل دو مربع به حاصل‌ضرب دو عامل با علامت‌های مخالف تبدیل می‌شود.') },
      () => { let a = R(2, 6); return Q('مربع دوجمله‌ای', 'تجزیهٔ درست عبارت {expr} کدام است؟', 'x^2+' + (2 * a) + 'x+' + (a * a), '(x+' + a + ')^2', ['(x-' + a + ')^2', '(x+' + (2 * a) + ')^2', '(x+' + a + ')(x-' + a + ')'], 'در <b>اتحاد مربع دوجمله‌ای</b>، جملهٔ میانی دو برابر حاصل‌ضرب دو جملهٔ پایه است.') },
      () => { let a = R(2, 4), b = R(2, 5); return Q('عامل مشترک و اتحاد', 'تجزیهٔ کامل عبارت {expr} کدام است؟', a + 'x^2-' + (a * b * b), a + '(x-' + b + ')(x+' + b + ')', [a + '(x-' + b + ')^2', '(x-' + b + ')(x+' + b + ')', a + '(x^2+' + b * b + ')'], 'ابتدا <b>عامل مشترک</b> عددی را بیرون می‌کشیم، سپس از <b>اتحاد مزدوج</b> استفاده می‌کنیم.') },
      () => { let a = R(2, 5), b = R(2, 6); return Q('یافتن عامل گمشده', 'در تساوی {expr}، جای خالی با کدام عامل پر می‌شود؟', expression(a, -b) + '=(x+' + a + ')(\\square)', 'x-' + b, ['x+' + b, 'x-' + a, 'x+' + a], 'از <b>اتحاد جملهٔ مشترک</b> استفاده کن؛ عدد عامل دوم باید هم شرط جمع و هم ضرب را برقرار کند.') },
      () => { let a = R(2, 5), b = R(2, 6); return Q('تشخیص دو عدد مناسب', 'کدام زوج عدد برای تجزیهٔ عبارت {expr} مناسب است؟', expression(a, -b), '(' + a + ',-' + b + ')', ['(' + a + ',' + b + ')', '(-' + a + ',-' + b + ')', '(' + a + ',' + (b + 1) + ')'], 'در <b>اتحاد جملهٔ مشترک</b>، هر دو شرط جمع و ضرب باید برقرار باشند.') },
      () => { let a = R(3, 7); return Q('مربع کامل', 'اگر ضریب جملهٔ میانی مثبت باشد، عدد جای خالیِ عبارت {expr} چند باشد تا مربع کامل شود؟', 'x^2+\\square x+' + a * a, String(2 * a), [String(a), String(a * a), String(2 * a + 1)], 'در مربع دوجمله‌ای، جملهٔ میانی دو برابر حاصل‌ضرب دو جملهٔ پایه است: ' + MARK('2\\times x\\times ' + a + '=' + 2 * a + 'x') + '.', 'number') }
  ];
  function Q(goal, prompt, tex, answer, distractors, reason, kind = 'tex') { const canonical = x => { const p = /^\((-?\d+),(-?\d+)\)$/.exec(x); if (p) return 'pair:' + ([+p[1], +p[2]].sort((a, b) => a - b).join(',')); const f = /^\(x([+-]\d+)\)\(x([+-]\d+)\)$/.exec(x); return f ? 'factors:' + ([+f[1], +f[2]].sort((a, b) => a - b).join(',')) : x; }; const seen = new Set([canonical(answer)]); const unique = []; for (const x of distractors) { const k = canonical(x); if (!seen.has(k)) { unique.push(x); seen.add(k) } } const opts = [answer, ...unique]; let backups = ['0', '1', '-1', 'x', 'x+1', 'x-1', '2']; for (const x of backups) { if (opts.length >= 4) break; if (!seen.has(canonical(x))) { opts.push(x); seen.add(canonical(x)) } } return { goal, prompt, tex, answer, opts: shuffle(opts.slice(0, 4)), reason, kind }; }
  function isCorrect(item, option) { if (option === item.answer) return true; const pair = s => /^\((-?\d+),(-?\d+)\)$/.exec(s); if (item.goal === 'تشخیص دو عدد مناسب') { const x = pair(option), y = pair(item.answer); return !!(x && y && x[1] === y[2] && x[2] === y[1]); } return false; }
  /* هشت سؤال آزمون پایانی به ترتیب تصادفی؛ هر سؤال {goal, prompt, tex, answer, opts, reason, kind} */
  function newPractice() { return shuffle(q07.map(function (f) { return f(); })); }
  return { expression: expression, factors: factors, newTrinomial: newTrinomial, signType: signType, pairChoices: pairChoices, targets: targets, check: check, isSolved: isSolved, newPractice: newPractice, isCorrect: isCorrect };
};
