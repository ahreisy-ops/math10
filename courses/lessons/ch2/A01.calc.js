/* محاسبهٔ درس A01 (محاسبهٔ مقدار عبارت جبری) — توابع خالص، بدون DOM و بدون MathLite.
   u = { R, NZ, shuffled, fa, LV }: R/NZ/shuffled از shared/core/utils.js (K0._u)، fa = MathLite.fa، LV = window.LinearValues.
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/substitution-lab.js) است؛ تغییرش نده.
   رشته‌های label/correct/wrong/tex متن ساده‌اند (فرمول‌ها با $…$)؛ رندرشان کار substitution-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A01 = function (u) {
  var rnd = u.R, nz = u.NZ, fa = u.fa, LV = u.LV;
  function shuffle(a) { return u.shuffled(a); }
  const sign = n => n < 0 ? String(n) : '+' + n, term = (n, x) => n === 1 ? x : n === -1 ? '-' + x : n + x, paren = n => '(' + n + ')';
  const norm = s => String(s).trim().replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[−–]/g, '-').replace(/\s/g, '');
  /* نمادگذاری «عبارت با مقدارهای داده‌شده» به صورت tex */
  const notation = q => '{' + q.expr + '}_{' + (q.vars.length === 1 ? '|' + q.vars[0][0] + '=' + q.vars[0][1] : '\\Big|\\,\\substack{' + q.vars.map(v => v[0] + '=' + v[1]).join('\\\\') + '}') + '}';
  /* مثال تازه از نوع kind (۰ خطی، ۱ دومتغیره، ۲ توان‌دار): {expr, vars, answer, calc} */
    function make(kind) {
      let seed = kind === 0 ? LV.sample({ a: [-6, 6], b: [-8, 8], x: [-5, 5], nonzeroA: true, nonzeroX: true }) : null;
      let a = seed ? seed.a : nz(-6, 6), b = seed ? seed.b : rnd(-8, 8), x = seed ? seed.x : nz(-5, 5), y = nz(-5, 5), c = nz(-5, 5);
      if (kind === 0) return { expr: term(a, 'x') + sign(b), vars: [['x', x]], answer: a * x + b, calc: a + '\\times' + paren(x) + sign(b) + '=' + (a * x + b) };
      if (kind === 1) return { expr: term(a, 'x') + sign(c) + 'y' + sign(b), vars: [['x', x], ['y', y]], answer: a * x + c * y + b, calc: a + '\\times' + paren(x) + sign(c) + '\\times' + paren(y) + sign(b) + '=' + (a * x + c * y + b) };
      return { expr: term(a, 'x^2') + sign(c) + 'x' + sign(b), vars: [['x', x]], answer: a * x * x + c * x + b, calc: a + '\\times' + paren(x) + '^2' + sign(c) + '\\times' + paren(x) + sign(b) + '=' + (a * x * x + c * x + b) };
    }
  /* پاسخ نوشته‌شده را به متن عددی تمیز تبدیل می‌کند؛ نامعتبر ⇒ null */
  function parseAnswer(raw) { var v = norm(raw); return (v === '' || !Number.isFinite(Number(v))) ? null : v; }
  /* آیا متن پاسخ answerText جواب درست مثال q است؟ */
  function isCorrect(q, answerText) { return Number(norm(answerText)) === q.answer; }
    function distract(ans) { let a = [-ans, ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans - 3, 0]; return a.filter((v, i) => v !== ans && a.indexOf(v) === i); }
    function shuffle(a) { return window.CourseKit._u.shuffled(a); }
    function opts(q, bads) { q.options = shuffle([q.answer, ...bads.filter(v => v !== q.answer).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3)]); while (q.options.length < 4) { let v = q.answer + nz(-11, 11); if (!q.options.includes(v)) q.options.push(v); } return q; }
    function finalQuestions() {
      const target = nz(-9, 9), coeff = nz(-8, 8), x = nz(-6, 6), y = nz(-6, 6);
      const fixed = [{ tex: term(nz(-5, 5), 'x') + sign(target), constant: target }, { tex: term(nz(-5, 5), 'x') + sign(-target), constant: -target }, { tex: term(target, 'x^2') + sign(nz(-6, 6)) + 'xy^2', constant: 0 }, { tex: term(nz(-5, 5), 'x^2') + sign(target) + 'xy^2', constant: 0 }];
      const selected = shuffle(fixed).slice(0, 3), found = selected.findIndex(z => z.constant === target);
      const answers = ['عبارت 1', 'عبارت 2', 'عبارت 3', 'هیچ‌کدام'];
      const q1 = { kind: 'choice', label: 'در کدام یک از عبارت‌های زیر، جملهٔ ثابت برابر $' + target + '$ است؟', expressions: selected, options: answers, answer: found < 0 ? 3 : found, correct: 'آفرین، درست تشخیص دادی.', wrong: found < 0 ? 'هیچ‌کدام از عبارت‌ها جملهٔ ثابت $' + target + '$ ندارند؛ چون جمله‌های ثابتِ آن‌ها به‌ترتیب $' + selected.map(o => o.constant).join('$, $') + '$ هستند.' : 'جملهٔ ثابتِ عبارت ' + fa(found + 1) + ' برابر $' + selected[found].constant + '$ است؛ زیرا آن عدد بدون متغیر آمده است.' };
      const sq = 'x^2', other = nz(-7, 7);
      // One target, three displayed expressions: -2*x², +2*x², -2*x, or constant -2.
      const categories = shuffle(['target', 'opposite', 'linear', 'constant']).slice(0, 3);
      const expressions = categories.map((type) => ({
        tex: type === 'target' ? '-2x^2' + sign(other) + 'x' : type === 'opposite' ? '2x^2' + sign(other) + 'x' : type === 'linear' ? term(nz(3, 7), 'x^2') + '-2x' + sign(other) : term(nz(3, 7), 'x^2') + sign(nz(3, 7)) + 'x-2',
        type: type
      }));
      const found2 = expressions.findIndex(z => z.type === 'target');
      const q2 = { kind: 'choice', label: 'در کدام یک از عبارت‌های زیر، ضریب عددیِ جملهٔ $x^2$ برابر $-2$ است؟', expressions: expressions, options: ['عبارت 1', 'عبارت 2', 'عبارت 3', 'هیچ‌کدام'], answer: found2 < 0 ? 3 : found2, correct: 'آفرین، ضریب جملهٔ $x^2$ را درست تشخیص دادی.', wrong: 'ضریب جملهٔ $x^2$ را از ضریب جملهٔ $x$ و جملهٔ ثابت جدا کن.' };
      const out = [q1, q2]; for (let k = 0; k < 3; k++) { const q = make(k), bad = distract(q.answer); out.push(opts({ kind: 'choice', label: 'مقدار عبارت $' + notation(q) + '$ را حساب کن:', tex: null, solution: notation(q) + '=' + q.calc, calc: q.calc, answer: q.answer, correct: 'آفرین، درست محاسبه کردی.', wrong: 'محاسبهٔ درست: $' + notation(q) + '=' + q.calc + '$.' }, bad)); } return out;
    }
  /* پنج سؤال آزمون پایانی */
  /* آیا گزینهٔ v (در اندیس j) جواب درست سؤال q است؟ (دو سؤال اول: گزینه‌ها برچسب‌اند و answer اندیس است) */
  function isRight(q, v, j) { return q.expressions ? j === q.answer : v === q.answer; }
  return { notation: notation, make: make, parseAnswer: parseAnswer, isCorrect: isCorrect, finalQuestions: finalQuestions, isRight: isRight };
};
