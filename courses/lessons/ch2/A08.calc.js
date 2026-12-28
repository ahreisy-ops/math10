/* محاسبهٔ درس A08 (کسرهای جبری و مقدار غیرمجاز) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است. u = { R, NZ, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/factor-fraction-lab.js) است؛ تغییرش نده.
   رشته‌های tex/prompt/reason/reason متن ساده‌اند (فرمول‌ها با $…$)؛ رندرشان کار factor-fraction-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A08 = function (u) {
  var R = u.R, nz = u.NZ, shuffle = u.shuffled;
  /* فرمولِ درون‌متنِ پیش‌رندر در نسخهٔ قبلی با M ساخته می‌شد؛ اینجا فقط نشانه‌گذاری می‌شود: ⟦tex⟧ (رندر با factor-fraction-lab.js) */
  var MARK = function (t) { return '\u27E6' + t + '\u27E7'; };
  const sign = n => n < 0 ? String(n) : '+' + n;
  /* ---------- «آیا حذف مجاز است؟» ---------- */
    const yesPool = [
        { tex: '\\frac{3(x+2)}{3(x-1)}', reason: 'در $\\frac{3(x+2)}{3(x-1)}$، عدد $3$ به صورتِ عاملِ ضربی، هم در صورت حضور دارد و هم در مخرج؛ پس برای $x\\ne1$ حذف آن مجاز است.' },
        { tex: '\\frac{x(x+4)}{x}', reason: 'در $\\frac{x(x+4)}{x}$، عامل $x$ در ضربِ صورت و در مخرج حضور دارد؛ پس با حفظ شرط $x\\ne0$ می‌توان آن را حذف کرد.' },
        { tex: '\\frac{5(x-1)}{10(x+2)}', reason: 'در $\\frac{5(x-1)}{10(x+2)}$، عدد $5$ عاملِ مشترکِ ضربیِ صورت و مخرج است؛ پس می‌توان آن را حذف کرد.' }
    ];
    const noPool = [
        { tex: '\\frac{x+2}{x+5}', reason: 'در $\\frac{x+2}{x+5}$، $x$ داخلِ جمع دیده می‌شود، نه به صورتِ عاملِ تمامِ صورت و مخرج؛ پس حذف آن مجاز نیست.' },
        { tex: '\\frac{2x+4}{x+2}', reason: 'در $\\frac{2x+4}{x+2}$، عدد $2$ فقط از صورت بیرون کشیده می‌شود و هنوز عاملِ کل مخرج نیست؛ پس بدون تجزیه نمی‌توان $2$ را مستقیم حذف کرد.' },
        { tex: '\\frac{x-3}{3x}', reason: 'در $\\frac{x-3}{3x}$، $x$ عاملِ تمامِ صورت نیست؛ چون صورت یک تفاضل است. پس حذفِ مستقیمِ $x$ غلط است.' }
    ];
  function pickOne(arr) { return arr[R(0, arr.length - 1)] }
  /* دو نمونهٔ تازه (یک «بله» و یک «نه») به ترتیب تصادفی؛ هر نمونه {yes, tex, reason} */
  function newFactorCases() { return shuffle([{ yes: true, ...pickOne(yesPool) }, { yes: false, ...pickOne(noPool) }]) }
  /* ---------- لغزندهٔ مقدار x برای کسر (x²−۴)/(x−۲) ---------- */
  /* برای مقدار val: forbidden (x=۲؟) و عبارت‌های tex کسر اولیه و ساده‌شده */
  function domainCase(val) {
    const forbidden = val === 2;
    const original = forbidden ? '\\left.\\dfrac{x^2-4}{x-2}\\right|_{x=2}=' : '\\left.\\dfrac{x^2-4}{x-2}\\right|_{x=' + val + '}=' + (val + 2);
    const simplified = '\\left.(x+2)\\right|_{x=' + val + '}=' + (val + 2);
    return { forbidden: forbidden, original: original, simplified: simplified };
  }
  /* ---------- تمرین سه‌مرحله‌ای ---------- */
  /* دور تازه: مقدار ممنوع a، عدد دیگر b و چهار مقدار پیشنهادی vals */
  function newRound() {
    let a, b, vals = [];
    a = nz(-6, 6); do { b = nz(-6, 6) } while (b === a || b === -a); vals = shuffle([a, b, -a, 0]).filter((v, i, arr) => arr.indexOf(v) === i); while (vals.length < 4) { let x = R(-8, 8); if (!vals.includes(x)) vals.push(x) }
    return { a: a, b: b, vals: vals };
  }
  /* دادهٔ مرحلهٔ phase (۰..۲): f و g و original (tex) و گزینه‌ها: {tex|text, ok} */
  function stage(round, phase) {
    const a = round.a, b = round.b, vals = round.vals;
    const f = 'x' + sign(-a), g = 'x' + sign(b), original = '\\frac{(' + f + ')(' + g + ')}{' + f + '}';
    const opts = phase === 0 ? vals.map(n => ({ tex: 'x=' + n, ok: n === a })) : phase === 1 ? shuffle([{ tex: f, ok: true }, { tex: g, ok: false }, { tex: 'x' + sign(a), ok: false }, { tex: 'x' + sign(-b), ok: false }]) : [{ text: 'نه؛ مخرج اصلی صفر می‌شود', ok: true }, { text: 'بله؛ چون مخرج حذف شده است', ok: false }];
    return { f: f, g: g, original: original, opts: opts };
  }
  /* ---------- آزمون پایانی ---------- */
  const q08 = [
      () => { let a = R(2, 7); return Q('مقدار غیرمجاز', 'در کسر {expr}، کدام مقدار برای متغیر ' + MARK('x') + ' غیرمجاز است؟', '\\frac{x+1}{x-' + a + '}', String(a), [String(-a), '0', String(a + 1)], 'مخرج اولیه نباید صفر شود. برای تعیین مقدار ممنوع، آن را برابر صفر قرار بده.', 'number') },
      () => { let a = R(2, 6); return Q('حذف عامل مشترک', 'کسر {expr} با حفظ شرط مخرج اولیه به چه عبارتی ساده می‌شود؟', '\\frac{x(x+' + a + ')}{x}', 'x+' + a, ['x', 'x-' + a, String(a)], 'عامل $x$ از صورت و مخرج حذف می‌شود؛ شرط $x\\ne0$ باقی می‌ماند.') },
      () => { let a = R(2, 6); return Q('تفاضل مربع‌ها', 'کسر {expr} با شرط ' + MARK('x\\ne ' + a) + ' چگونه ساده می‌شود؟', '\\frac{x^2-' + a * a + '}{x-' + a + '}', 'x+' + a, ['x-' + a, 'x^2+' + a, '1'], 'ابتدا صورت را به کمک اتحاد مزدوج تجزیه کن.') },
      () => { let a = R(2, 6); return Q('حذف نادرست جمله', 'کدام بازنویسیِ {expr} درست است؟', '\\frac{x+' + a + '}{x}', '1+\\frac{' + a + '}{x}', ['1', 'x+' + a, '\\frac{' + a + '}{x}'], 'صورت یک جمع است؛ نمی‌توان $x$ را از یک جمله حذف کرد.') },
      () => { let a = R(2, 5); return Q('جمع با مخرج مشترک', 'حاصل جمع {expr} کدام است؟', '\\frac{x}{2}+\\frac{' + a + '}{3}', '\\frac{3x+' + (2 * a) + '}{6}', ['\\frac{x+' + a + '}{5}', '\\frac{3x+' + a + '}{6}', '\\frac{2x+' + (3 * a) + '}{6}'], 'مخرج مشترک $6$ است؛ صورت هر کسر به نسبت تبدیل مخرج ضرب می‌شود.') },
      () => { let a = R(2, 6); return Q('تفریق و توزیع علامت', 'حاصل تفریق {expr} کدام است؟', '\\frac{x}{2}-\\frac{x-' + a + '}{2}', '\\frac{' + a + '}{2}', ['0', '-' + a, 'x-' + a], 'صورت‌ها را با پرانتز تفریق کن؛ $x-x=0$ می‌شود.') },
      () => { let a = R(2, 5); return Q('شرط پس از ساده‌سازی', 'در ساده‌کردن کسر {expr} کدام شرط همچنان برقرار است؟', '\\frac{x^2-' + a * a + '}{x-' + a + '}', 'x\\ne ' + a, ['x\\ne ' + (-a), 'x\\ne 0', 'x\\ne ' + (a + 1)], 'شرط را از مخرج کسر اصلی به دست بیاور، نه شکل ساده‌شده.') },
      () => { let a = R(2, 5); return Q('مخرج‌های حرفی', 'برای جمع دو کسر {expr} کدام مخرج مشترک مناسب است؟', '\\frac{1}{x}+\\frac{1}{x+' + a + '}', 'x(x+' + a + ')', ['x+' + a, '2x+' + a, 'x^2+' + a], 'برای دو مخرج بدون عامل مشترک، حاصل‌ضرب آن‌ها یک مخرج مشترک مناسب است.') },
      () => { let a = R(2, 6); return Q('تجزیهٔ صورت و مخرج', 'کسر {expr} را با حفظ شرط‌های مخرج اولیه ساده کن.', '\\frac{x^2+' + a + 'x}{x^2-' + a + 'x}', '\\frac{x+' + a + '}{x-' + a + '}', ['1', '\\frac{x+' + a + '}{x}', '\\frac{x^2+' + a + '}{x^2-' + a + '}'], 'از صورت و مخرج $x$ فاکتور می‌گیریم: ' + MARK('\\frac{x(x+' + a + ')}{x(x-' + a + ')}') + '؛ سپس $x$ ساده می‌شود. شرط‌ها $x\\ne0$ و $x\\ne ' + a + '$ می‌مانند.') }
  ];
  function Q(goal, prompt, tex, answer, distractors, reason, kind = 'tex') { const canonical = x => { const p = /^\((-?\d+),(-?\d+)\)$/.exec(x); if (p) return 'pair:' + ([+p[1], +p[2]].sort((a, b) => a - b).join(',')); const f = /^\(x([+-]\d+)\)\(x([+-]\d+)\)$/.exec(x); return f ? 'factors:' + ([+f[1], +f[2]].sort((a, b) => a - b).join(',')) : x; }; const seen = new Set([canonical(answer)]); const unique = []; for (const x of distractors) { const k = canonical(x); if (!seen.has(k)) { unique.push(x); seen.add(k) } } const opts = [answer, ...unique]; let backups = ['0', '1', '-1', 'x', 'x+1', 'x-1', '2']; for (const x of backups) { if (opts.length >= 4) break; if (!seen.has(canonical(x))) { opts.push(x); seen.add(canonical(x)) } } return { goal, prompt, tex, answer, opts: shuffle(opts.slice(0, 4)), reason, kind }; }
  function isCorrect(item, option) { if (option === item.answer) return true; const pair = s => /^\((-?\d+),(-?\d+)\)$/.exec(s); if (item.goal === 'تشخیص دو عدد مناسب') { const x = pair(option), y = pair(item.answer); return !!(x && y && x[1] === y[2] && x[2] === y[1]); } return false; }
  /* نُه سؤال آزمون پایانی به ترتیب تصادفی؛ هر سؤال {goal, prompt, tex, answer, opts, reason, kind} */
  function newPractice() { return shuffle(q08.map(function (f) { return f(); })); }
  return { newFactorCases: newFactorCases, domainCase: domainCase, newRound: newRound, stage: stage, newPractice: newPractice, isCorrect: isCorrect };
};
