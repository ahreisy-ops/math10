#!/usr/bin/env node
/* tools/new-chapter.js — ساخت اسکلتِ یک فصل جدید و ثبت آن
   اجرا (از پوشهٔ اصلی پروژه):  node tools/new-chapter.js <حرف> "<عنوان فصل>"
   مثال:                         node tools/new-chapter.js H "هندسه و استدلال"
   • حرف: یک حرف لاتین بزرگ که اولِ شناسهٔ مهارت‌های این فصل می‌آید (H ← H01, H02, …)؛ نباید تکراری باشد.
   کارها:
     data/chN.js · exam/questions-chapterN.js · courses/lessons/chN/<حرف>01.js + <حرف>01.css · courses/lessons/chN/chN.css
     + ثبت در data/chapters.js، data/chapter-info.js و shared/ui/heroes.js
   بعد از آن فقط محتوا را پر کن (چک‌لیست آخر خروجی) و  node tools/sync-data.js  را بزن. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const P = (...a) => path.join(root, ...a), read = f => fs.readFileSync(f, 'utf8'), write = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const letter = process.argv[2], title = process.argv[3];
if (!/^[A-Z]$/.test(letter || '') || !title) { console.error('استفاده:  node tools/new-chapter.js <حرف لاتین بزرگ> "<عنوان فصل>"'); process.exit(1); }

/* ---- ثبت فصل‌ها ---- */
const regFile = P('data', 'chapters.js'), W = {}; new Function('window', read(regFile))(W);
const REG = W.CHAPTER_REG;
if (REG.letters[letter]) { console.error('حرف ' + letter + ' قبلاً برای فصل ' + REG.letters[letter] + ' استفاده شده است.'); process.exit(1); }
const n = REG.count + 1, code = String(n).padStart(2, '0'), sid = letter + '01';
for (const f of [P('data', 'ch' + n + '.js'), P('exam/questions-chapter' + n + '.js'), P('courses/lessons/ch' + n, 'ch' + n + '.css'), P('courses/lessons/ch' + n, sid + '.js'), P('courses/lessons/ch' + n, sid + '.css')]) {
  if (fs.existsSync(f)) { console.error('این فایل از قبل هست و دست نمی‌زنم: ' + path.relative(root, f)); process.exit(1); }
}
REG.count = n; REG.letters[letter] = n;
const hdr = read(regFile).split('window.CHAPTER_REG')[0];
write(regFile, hdr + 'window.CHAPTER_REG = {\n  count: ' + REG.count + ',\n  letters: { ' + Object.entries(REG.letters).map(([k, v]) => k + ': ' + v).join(', ') + ' },\n' +
  "  accent: [" + REG.accent.map(c => "'" + c + "'").join(', ') + '],\n  accentOn: [' + REG.accentOn.map(c => "'" + c + "'").join(', ') + ']\n' +
  '};\n');

/* ---- data/chN.js ---- */
const data = {
  meta: { fileNo: n, code, title: 'ارزیابی پیش‌نیازهای ریاضی ۱ دهم: ' + title, chapterTitle: title,
    intro: 'در این بخش دربارهٔ این مباحث تعیین سطح می‌شوی. روی هر مبحث بزن تا توضیح کوتاهش را ببینی.',
    allDone: 'همهٔ مهارت‌های این بخش در حد قابل قبول است. (متن را ویرایش کن)',
    desc: 'توضیح کوتاه این فصل برای بالای صفحه. (متن را ویرایش کن)',
    page: { title, h1: title, lead: 'جملهٔ کوتاه بالای صفحهٔ آزمون. (متن را ویرایش کن)' } },
  count: 0, ready: [],
  skills: { [sid]: { name: 'نام اولین مهارت', prereq: [], desc: 'توضیح کوتاه مهارت؛ یعنی دانش‌آموز بتواند … (متن را ویرایش کن)', external: [] } }
};
write(P('data', 'ch' + n + '.js'), '/* فصل ' + n + ' — منبع مشترک آزمون، درسنامه و منوی اصلی.\n   meta: اطلاعات فصل · skills: مهارت‌ها (prereq / external / desc) · ready: درسنامه‌های آماده (lessons/ch' + n + '/<id>.js)\n   count و ready را «node tools/sync-data.js» به‌روز می‌کند. */\n(window.CH = window.CH || {})[' + n + '] = ' + JSON.stringify(data, null, 2) + ';\n');

/* ---- سؤال‌های آزمون ---- */
write(P('exam/questions-chapter' + n + '.js'), `/* ==========================================================================
   Chapter${n} — ${title}
   داده‌های آزمون (قابل ویرایش). منطق برنامه در app.js است.
   ساختار هر سؤال:  id · skill (شناسهٔ مهارت) · secondary · difficulty ('basic'|'medium'|'hard')
                    type ('mcq' چهارگزینه‌ای | 'numeric' عددی) · prompt · answer · answerHtml · traps · feedback
   (برای نمونهٔ کامل سؤال‌ها فایل questions-chapter7.js را ببین.)
   ========================================================================== */

/* ---------- نوع خطا (برای گزارش) ---------- */
window.ERR_NAMES = {
  concept: 'نادرستی در درک مفهوم',
  sign: 'اشتباه در علامت',
  calc: 'اشتباه محاسباتی',
  method: 'اشتباه در انتخاب روش',
  read: 'اشتباه در خواندن از جدول یا نمودار'
};

/* ---------- سؤال‌ها (ترتیب ثابت) ---------- */
window.QUESTIONS = [

  /* ============ ${sid}: نام اولین مهارت ============ */
  {
    id: 'Q01', skill: '${sid}', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'سؤال نمونه: حاصل 1 + 1 چقدر است؟',
    answer: 2, answerHtml: '2',
    traps: [{ value: 3, err: 'calc' }],
    feedback: 'این یک سؤال نمونه است؛ جایش را با سؤال واقعی عوض کن.'
  }
];
`);

/* ---- درس نمونه ---- */
write(P('courses/lessons/ch' + n, sid + '.js'), `/* درس ${sid} — نام اولین مهارت (قالب اولیه؛ محتوا را ویرایش کن)
   قالب‌های آمادهٔ کیت (H.*): آزمون پایانی H.final · تمرین مرحله‌ای H.stages · درست/نادرست H.tf · تمرین عددی H.numLab
   محور اعداد H.axisKit · گزینه‌ساز H.mkO / H.numO (همیشه ۴ گزینه) · قالب فصل ۳ H.guide
   نمونه‌های کامل: lessons/ch6/S02.js (ساده) و lessons/ch7/P01.js */
window.LESSONS = window.LESSONS || {};
window.LESSONS.${sid} = {
  css: true,   /* ⇒ ${sid}.css کنار همین فایل هنگام باز شدن درس لود می‌شود */
  calc: true,  /* ⇒ ${sid}.calc.js (محاسبه و تولید سؤال، بدون DOM) قبل از setup لود می‌شود؛ اگر درس داده نمی‌سازد، این خط و فایل را حذف کن */
  needs: ['utils', 'inputs', 'kit'],
  setup: function (K0) {
    var K = Object.create(K0), H = K0.lk(K);
    var M = H.M, C = window.CALC.${sid}(H);   /* فقط نمایش اینجا؛ محاسبه در ${sid}.calc.js */
    return {
      html: function () {
        return [
          K.sn('۱', 'عنوان بخش اول'),
          '<p>متن توضیح درس. فرمول‌ها را این‌طور بنویس: ' + M('a+b=b+a') + '</p>'
        ].join('');
      },
      init: function (panel) { /* اتصال تمرین‌ها: مثلاً H.final(panel.querySelector('#id'), ...) */ }
    };
  }
};
`);

/* ---- محاسبه (جدا از نمایش؛ نمونه: lessons/ch6/S02.calc.js و tools/test-calc.js) ---- */
write(P('courses/lessons/ch' + n, sid + '.calc.js'), `/* ${sid}.calc.js — محاسبه و تولید داده (توابع خالص؛ بدون document/window؛ ورودی و خروجی فقط داده‌های ساده).
   تصادفی‌بودن فقط از u.pick/u.shuffle/u.sample و Math.random. ترتیب فراخوانی‌های تصادفی را بعداً تغییر نده (test-flow به آن وابسته است).
   درس: var C = window.CALC.${sid}(H);   تست: tools/test-calc.js */
window.CALC = window.CALC || {};
window.CALC.${sid} = function (u) {
  var pick = u.pick, shuffle = u.shuffle;
  return {
    /* نمونه: newQ() { return { ... }; }  ·  check(q, answer) { return { ok: ... }; } */
  };
};
`);

/* ---- CSS ---- */
const CSSNOTE = 'پیشوند کلاس‌ها: ' + letter.toLowerCase() + n + '- (برای جلوگیری از تداخل با درس‌ها و فصل‌های دیگر).\n   ابتدا از کلاس‌های مشترک (lesson-base.css، base.css و ماژول‌های shared/ui) استفاده کن و فقط موارد اختصاصی را بنویس.\n   در <id>.css هر انتخابگر را با :where(#p-<ID>) شروع کن (مثل :where(#p-' + sid + ') .my-box{…}) تا ظاهر درس به ترتیب باز شدن درس‌ها بستگی نداشته باشد؛\n   @keyframes را با پیشوند درس نام بگذار و قاعدهٔ مشترک بین چند درس را در chN.css بنویس (README: قواعد نوشتن استایل، ۸).\n   رنگ‌ها: به‌جای کد رنگ از متغیرهای tokens.css استفاده کن (var(--accent)، var(--bad)، var(--teal-bg)، var(--white)، var(--surface) …). */\n';
write(P('courses/lessons/ch' + n, 'ch' + n + '.css'), '/* ch' + n + '.css — استایل مشترکِ درس‌های فصل ' + n + ' (فقط وقتی همین فصل باز است لود می‌شود). ' + CSSNOTE);
write(P('courses/lessons/ch' + n, sid + '.css'), '/* ' + sid + '.css — استایل اختصاصی درس ' + sid + ' (هنگام باز شدن همین درس لود می‌شود؛ css: true در ' + sid + '.js). ' + CSSNOTE);

/* ---- توضیح فصل برای گزارش (data/chapter-info.js) ---- */
const infoFile = P('data', 'chapter-info.js'); let info = read(infoFile);
if (!info.includes(JSON.stringify(title))) {
  info = info.replace(/"\s*\n\};\s*$/, '",\n  ' + JSON.stringify(title) + ': ' + JSON.stringify('بخشی از مجموعهٔ ارزیابی که … را می‌سنجد. (متن را ویرایش کن)') + '\n};\n'); write(infoFile, info);
}

/* ---- تصویر بالای صفحه (heroes.js) ---- */
const heroFile = P('shared/ui/heroes.js'); let hero = read(heroFile);
const svg = '<svg viewBox="0 0 600 60" xmlns="http://www.w3.org/2000/svg" style="direction:ltr"> <line x1="10" y1="34" x2="590" y2="34" class="hl-axis" /> </svg>';
hero = hero.replace(/\}\s*\n\};\s*$/, '},\n "' + n + '": {\n  "cls": "hero-line wide",\n  "svg": ' + JSON.stringify(svg) + '\n }\n};\n'); write(heroFile, hero);

console.log('فصل ' + n + ' («' + title + '») ساخته و ثبت شد.\n');
console.log('حالا این کارها با خودت است:');
console.log('  1) data/ch' + n + '.js: نام، prereq و توضیح مهارت‌ها و متن‌های meta را بنویس (مهارت‌ها: ' + letter + '01, ' + letter + '02, …)');
console.log('  2) exam/questions-chapter' + n + '.js: سؤال‌های آزمون را جایگزین سؤال نمونه کن');
console.log('  3) courses/lessons/ch' + n + '/' + sid + '.js (+ ' + sid + '.css + ' + sid + '.calc.js): درس را بنویس (برای هر مهارت یک فایل؛ نام فایل = شناسهٔ مهارت؛ استایل اختصاصی در همان <id>.css)');
console.log('  4) (اختیاری) تصویر بالای صفحه در shared/ui/heroes.js و تصویر کارت منو در ART داخل menu/menu.js');
console.log('  5) node tools/sync-data.js   ← تعداد سؤال‌ها و فهرست درس‌های آماده را به‌روز می‌کند');
console.log('  6) node tools/test-lessons.js --update   ← مبنای تست را برای فصل جدید بساز');
