/* ==========================================================================
   Chapter1 — عدد و محاسبات پایه
   داده‌های آزمون (قابل ویرایش). منطق برنامه در app.js است.

   ساختار هر سؤال:
     id          شناسهٔ سؤال
     skill       مهارت اصلی (Skill ID)
     secondary   مهارت‌های فرعی که پاسخ‌دادن به آن‌ها هم تکیه دارد (فقط ثبت می‌شود، امتیاز نمی‌گیرد)
     difficulty  basic | medium | hard   (وزن‌ها: ۱ ، ۲ ، ۳)
     topic       (اختیاری) برچسب زیرمبحث کنار شمارهٔ سؤال؛ اگر نباشد نام مهارت نمایش داده می‌شود
     type        mcq | numeric | order | match | numberline
     prompt      صورت سؤال (HTML)
     feedback    نکتهٔ آموزشی کوتاه (در گزارش نمایش داده می‌شود)
   و بسته به نوع:
     mcq:        options:[{t, err?}] ، answer: اندیس گزینهٔ درست
     numeric:    answer: عدد ، answerHtml ، traps:[{value, err}]
     order:      items:[html] ، answer: اندیس‌ها به ترتیب درست
     match:      left:[html] ، right:[متن] ، answer: اندیس سمت راستِ هر ردیف
     numberline: line:{min,max,major,minor} ، points:[{v, err?}] ، answer: اندیس نقطهٔ درست
   figure (اختیاری): { line:{...}, marks:[{v,label}] }

   برچسب‌های خطا (err): sign | calc | concept | method | read
   فقط وقتی روی گزینه/دام گذاشته شده که الگوی خطا واقعاً قابل تفسیر باشد.
   ========================================================================== */

/* فرمول‌ها مستقیم داخل رشته و بین $…$ نوشته می‌شوند (LaTeX)؛ رقم‌ها لاتین، نمایش فارسی خودکار است.
   داخل رشتهٔ JS، بک‌اسلش دوتا نوشته می‌شود: '$\\frac{1}{2}$' */

/* اطلاعات فصل (EXAM_META) و مهارت‌ها (SKILLS) به data/ch1.js منتقل شده‌اند (منبع مشترک آزمون، درسنامه و منو). */

/* ---------- نام فارسی نوع خطا (برای گزارش) ---------- */
window.ERR_NAMES = {
  sign: 'اشتباه در علامت',
  calc: 'اشتباه محاسباتی',
  concept: 'نادرستی در درک مفهوم',
  method: 'اشتباه در انتخاب روش',
  read: 'اشتباه در خواندن سؤال'
};

/* ---------- سؤال‌ها (ترتیب ثابت) ---------- */
window.QUESTIONS = [

  /* ============ N01: چهار عمل روی اعداد صحیح ============ */
  {
    id: 'Q01', skill: 'N01', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'حاصل عبارت زیر را بنویس:<div class="mathline">$(−7) + 12 − 9$</div>',
    answer: -4, answerHtml: '$−4$',
    traps: [{ value: 4, err: 'sign' }, { value: -28, err: 'sign' }],
    feedback: 'علامت هر عدد همراه خودش است. اول (−7) + 12 = 5 و بعد 5 − 9 = −4.'
  },
  {
    id: 'Q02', skill: 'N01', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'حاصل عبارت زیر کدام است؟<div class="mathline">$(−6) × (−4) − 3 × (−5)$</div>',
    options: [
      { t: '$9$', err: 'sign' },
      { t: '$39$' },
      { t: '$−105$', err: 'method' },
      { t: '$−39$', err: 'sign' }
    ],
    answer: 1,
    feedback: 'اول ضرب‌ها: (−6) × (−4) = 24 و 3 × (−5) = −15. بعد 24 − (−15) = 39. ضرب قبل از جمع و تفریق انجام می‌شود.'
  },
  {
    id: 'Q03', skill: 'N01', secondary: [], difficulty: 'hard', type: 'mcq',
    prompt: 'دانش‌آموزی عبارت $(−12) ÷ (−3) × 2 − 5 × (−2)$ را مرحله‌به‌مرحله حل کرده است. کدام مرحله نادرست است؟<ol class="steps"><li>$(−12) ÷ (−3) = 4$</li><li>$4 × 2 = 8$</li><li>$5 × (−2) = −10$</li><li>$8 − (−10) = −2$</li></ol>',
    options: [
      { t: 'مرحلهٔ 1', err: 'concept' },
      { t: 'مرحلهٔ 2', err: 'calc' },
      { t: 'مرحلهٔ 3', err: 'sign' },
      { t: 'مرحلهٔ 4' }
    ],
    answer: 3,
    feedback: 'تفریق یک عدد منفی مثل جمع‌کردن قرینهٔ آن است: 8 − (−10) = 8 + 10 = 18.'
  },

  /* ============ N02: چهار عمل روی کسرها و اعداد گویا ============ */
  {
    id: 'Q04', skill: 'N02', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'حاصل را به‌صورت کسر بنویس (مثلاً 3/4):<div class="mathline">$\\frac{3}{4} × \\frac{2}{9}$</div>',
    answer: 1 / 6, answerHtml: '$\\frac{1}{6}$',
    traps: [{ value: 5 / 13, err: 'concept' }],
    feedback: 'در ضرب کسرها، صورت‌ها در هم و مخرج‌ها در هم ضرب می‌شوند: $\\frac{3 × 2}{4 × 9} = \\frac{6}{36} = \\frac{1}{6}$.'
  },
  {
    id: 'Q05', skill: 'N02', secondary: ['N10'], difficulty: 'medium', type: 'mcq',
    prompt: 'حاصل عبارت زیر کدام است؟<div class="mathline">$−\\frac{2}{3} + \\frac{3}{4}$</div>',
    options: [
      { t: '$\\frac{1}{7}$', err: 'concept' },
      { t: '$\\frac{1}{12}$' },
      { t: '$−\\frac{17}{12}$', err: 'sign' },
      { t: '$−\\frac{1}{12}$', err: 'sign' }
    ],
    answer: 1,
    feedback: 'مخرج مشترک 12: $−\\frac{8}{12} + \\frac{9}{12} = \\frac{1}{12}$. در جمع کسرها، صورت‌ها و مخرج‌ها را جداگانه جمع نمی‌کنیم.'
  },
  {
    id: 'Q06', skill: 'N02', secondary: [], difficulty: 'medium', type: 'numeric',
    prompt: 'حاصل را به‌صورت کسر بنویس (مثلاً −3/4):<div class="mathline">$\\frac{3}{5} ÷ (−\\frac{9}{10})$</div>',
    answer: -2 / 3, answerHtml: '$−\\frac{2}{3}$',
    traps: [{ value: -27 / 50, err: 'method' }, { value: 2 / 3, err: 'sign' }],
    feedback: 'تقسیم یعنی ضرب در وارونه: $\\frac{3}{5} × (−\\frac{10}{9}) = −\\frac{30}{45} = −\\frac{2}{3}$.'
  },
  {
    id: 'Q07', skill: 'N02', secondary: ['N01', 'N10'], difficulty: 'hard', type: 'numeric',
    prompt: 'حاصل را به‌صورت کسر یا عدد صحیح بنویس:<div class="mathline">$(−\\frac{3}{4}) × \\frac{8}{9} + \\frac{1}{3}$</div>',
    answer: -1 / 3, answerHtml: '$−\\frac{1}{3}$',
    traps: [{ value: -1, err: 'sign' }, { value: 1, err: 'sign' }],
    feedback: 'اول ضرب: $(−\\frac{3}{4}) × (\\frac{8}{9}) = −\\frac{24}{36} = −\\frac{2}{3}$. بعد $−\\frac{2}{3} + \\frac{1}{3} = −\\frac{1}{3}$.'
  },

  /* ============ N03: تبدیل کسر، اعشار و درصد ============ */
  {
    id: 'Q08', skill: 'N03', secondary: [], difficulty: 'basic', type: 'match',
    prompt: 'هر کسر را به عدد اعشاری معادلش وصل کن.',
    left: ['$\\frac{1}{4}$', '$\\frac{3}{5}$', '$\\frac{1}{2}$'],
    right: ['0.5', '0.25', '0.6', '0.4', '0.75'],
    answer: [1, 2, 0],
    feedback: 'برای تبدیل کسر به اعشار، صورت را بر مخرج تقسیم کن: 1 ÷ 4 = 0.25 ، 3 ÷ 5 = 0.6 ، 1 ÷ 2 = 0.5.'
  },
  {
    id: 'Q09', skill: 'N03', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'کدام کسر با عدد $0.045$ برابر است؟',
    options: [
      { t: '$\\frac{9}{20}$', err: 'concept' },
      { t: '$\\frac{9}{200}$' },
      { t: '$\\frac{45}{100}$', err: 'concept' },
      { t: '$\\frac{9}{2000}$', err: 'concept' }
    ],
    answer: 1,
    feedback: '0.045 یعنی 45 هزارم؛ یعنی $\\frac{45}{1000}$ که ساده‌شده‌اش $\\frac{9}{200}$ است. هر رقم اعشار ارزش مکانی مخصوص خودش را دارد.'
  },
  {
    id: 'Q10', skill: 'N03', secondary: [], difficulty: 'hard', type: 'numeric',
    prompt: 'کسر $\\frac{7}{8}$ برابر چند درصد است؟ (فقط عدد را بنویس، بدون علامت %)',
    answer: 87.5, answerHtml: '$87.5$',
    traps: [{ value: 78, err: 'concept' }, { value: 12.5, err: 'concept' }],
    feedback: '7 ÷ 8 = 0.875 و برای تبدیل به درصد در 100 ضرب می‌کنیم: 87.5 درصد.'
  },

  /* ============ N04: مقایسه و مرتب‌کردن اعداد ============ */
  {
    id: 'Q11', skill: 'N04', secondary: [], difficulty: 'basic', type: 'order',
    prompt: 'عددهای زیر را از کوچک‌ترین به بزرگ‌ترین مرتب کن.',
    items: ['$0.75$', '$\\frac{1}{3}$', '$0.5$', '$\\frac{3}{5}$'],
    answer: [1, 2, 3, 0],
    feedback: 'برای مقایسه، همهٔ عددها را به یک شکل ببر؛ مثلاً اعشار: 0.33 ، 0.5 ، 0.6 ، 0.75.'
  },
  {
    id: 'Q12', skill: 'N04', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'عدد π رقم‌های اعشار پایان‌ناپذیر و تکرارنشدنی دارد و با $3.14159…$ شروع می‌شود. کدام مقایسه درست است؟',
    options: [
      { t: '$π &gt; 3.14$' },
      { t: '$π &lt; 3.14$', err: 'concept' },
      { t: '$π = 3.14$', err: 'concept' },
      { t: 'نمی‌شود π را با عددهای اعشاری مقایسه کرد' }
    ],
    answer: 0,
    feedback: '3.14 فقط یک تقریب برای π است. چون π = 3.14159… ، رقم‌های بعد از 3.14 آن را کمی بزرگ‌تر از 3.14 می‌کنند.'
  },
  {
    id: 'Q13', skill: 'N04', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'کدام عدد از همه کوچک‌تر است؟',
    options: [
      { t: '$−\\frac{3}{5}$', err: 'sign' },
      { t: '$−0.65$' },
      { t: '$−\\frac{5}{8}$' },
      { t: '$−\\frac{2}{3}$' }
    ],
    answer: 3,
    feedback: 'در عددهای منفی، هرچه فاصله از صفر بیشتر باشد عدد کوچک‌تر است. اندازه‌ها: 0.6 ، 0.65 ، 0.625 و 0.667؛ پس کوچک‌ترین عدد $−\\frac{2}{3}$ است.'
  },
  {
    id: 'Q14', skill: 'N04', secondary: [], difficulty: 'hard', type: 'mcq',
    prompt: 'کدام نابرابری درست است؟',
    options: [
      { t: '$−\\frac{7}{9} &lt; −\\frac{3}{4}$' },
      { t: '$−\\frac{2}{5} &gt; −\\frac{1}{3}$', err: 'sign' },
      { t: '$\\frac{5}{7} &gt; \\frac{3}{4}$', err: 'concept' },
      { t: '$−0.6 &gt; −\\frac{3}{5}$' }
    ],
    answer: 0,
    feedback: 'کسرها را اعشاری یا هم‌مخرج کن: $\\frac{7}{9}$ ≈ 0.778 و $\\frac{3}{4} = 0.75$؛ پس −0.778 &lt; −0.75. در عددهای منفی ترتیب برعکس می‌شود.'
  },

  /* ============ N05: نمایش و خواندن عدد روی محور ============ */
  {
    id: 'Q15', skill: 'N05', secondary: [], difficulty: 'basic', type: 'numberline',
    prompt: 'کدام نقطه، عدد $−2.5$ را نشان می‌دهد؟ روی همان نقطه بزن.',
    line: { min: -4, max: 4, major: 1, minor: 0.5 },
    points: [{ v: -3.5 }, { v: -2.5 }, { v: -1.5 }, { v: 2.5, err: 'sign' }],
    answer: 1,
    feedback: 'عدد −2.5 سمت چپ صفر است و دقیقاً وسط فاصلهٔ −2 تا −3 قرار می‌گیرد.'
  },
  {
    id: 'Q16', skill: 'N05', secondary: [], difficulty: 'medium', type: 'numeric',
    prompt: 'نقطهٔ «الف» روی محور چه عددی را نشان می‌دهد؟ (اعشار یا کسر بنویس)',
    figure: { line: { min: -2, max: 2, major: 1, minor: 0.25 }, marks: [{ v: -0.75, label: 'الف' }] },
    answer: -0.75, answerHtml: '$−0.75$ (یا $−\\frac{3}{4}$)',
    traps: [{ value: -0.3, err: 'concept' }, { value: 0.75, err: 'sign' }],
    feedback: 'فاصلهٔ هر دو خط کوچک 0.25 است. نقطه سه خط کوچک سمت چپ صفر است: 3 × 0.25 = 0.75 ، پس عدد −0.75 است.'
  },
  {
    id: 'Q17', skill: 'N05', secondary: [], difficulty: 'hard', type: 'numberline',
    prompt: 'کدام نقطه، عدد $−\\frac{7}{4}$ را نشان می‌دهد؟',
    line: { min: -3, max: 3, major: 1, minor: 0.25 },
    points: [{ v: -2.25 }, { v: -1.75 }, { v: -1.25 }, { v: 1.75, err: 'sign' }],
    answer: 1,
    feedback: '$\\frac{7}{4}$ یعنی 1 و سه‌چهارم (1.75). علامت منفی یعنی سمت چپ صفر؛ پس نقطه بین −1 و −2 و نزدیک‌تر به −2 است.'
  },

  /* ============ N06: توان‌های صحیح و قوانین ساده‌ی توان ============ */
  {
    id: 'Q18', skill: 'N06', secondary: [], difficulty: 'basic', type: 'mcq',
    prompt: 'حاصل $(−2)^{3}$ کدام است؟',
    options: [
      { t: '$8$', err: 'sign' },
      { t: '$−6$', err: 'concept' },
      { t: '$−8$' },
      { t: '$6$', err: 'concept' }
    ],
    answer: 2,
    feedback: '(−2)³ یعنی (−2) × (−2) × (−2). دو منفی مثبت می‌شود (4) و ضرب در منفی سوم، آن را −8 می‌کند.'
  },
  {
    id: 'Q19', skill: 'N06', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'حاصل $2^{3} × 2^{4}$ را به‌صورت یک توان از 2 بنویس.',
    options: [
      { t: '$2^{12}$', err: 'concept' },
      { t: '$4^{7}$', err: 'concept' },
      { t: '$2^{7}$' },
      { t: '$2^{1}$', err: 'concept' }
    ],
    answer: 2,
    feedback: 'در ضرب توان‌های هم‌پایه، پایه ثابت می‌ماند و توان‌ها جمع می‌شوند: 3 + 4 = 7.'
  },
  {
    id: 'Q20', skill: 'N06', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'حاصل $2^{3} × 3^{3}$ را به‌صورت یک عدد توان‌دار بنویس.',
    options: [
      { t: '$6^{3}$' },
      { t: '$5^{3}$', err: 'concept' },
      { t: '$6^{6}$', err: 'concept' },
      { t: '$3^{1}$', err: 'concept' }
    ],
    answer: 0,
    feedback: 'در ضرب اعداد توان‌دار با توان‌های ثابت، توان ثابت می‌ماند و پایه‌ها ضرب می‌شوند: 2 × 3 = 6.'
  },
  {
    id: 'Q21', skill: 'N06', secondary: [], difficulty: 'medium', type: 'numeric',
    prompt: 'حاصل $2^{−3}$ را به‌صورت کسر (مثلاً 1/5) یا عدد اعشاری بنویس.',
    answer: 1 / 8, answerHtml: '$\\frac{1}{8}$ (یا $0.125$)',
    traps: [{ value: -8, err: 'concept' }, { value: -6, err: 'concept' }],
    feedback: 'توان منفی یعنی وارونه: $2^{−3}=\\frac{1}{2^{3}}=\\frac{1}{8}$.'
  },
  {
    id: 'Q22', skill: 'N06', secondary: [], difficulty: 'hard', type: 'numeric',
    prompt: 'حاصل را به‌صورت یک عدد بنویس:<div class="mathline">$(2^{5} × 2^{−3}) ÷ 2^{−1}$</div>',
    answer: 8, answerHtml: '$8$',
    traps: [{ value: 2, err: 'sign' }],
    feedback: 'اول 2<sup>5 + (−3)</sup> = 2² = 4. بعد تقسیم بر 2<sup>−1</sup>: توان‌ها تفریق می‌شوند، 2 − (−1) = 3 و 2³ = 8.'
  },

  /* ============ N07: جذر و ریشهٔ دوم ============ */
  {
    id: 'Q23', skill: 'N07', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'حاصل $√64$ را بنویس.',
    answer: 8, answerHtml: '$8$',
    traps: [{ value: 32, err: 'concept' }],
    feedback: 'جذر 64 عددی نامنفی است که مجذورش 64 شود: 8 × 8 = 64.'
  },
  {
    id: 'Q24', skill: 'N07', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'حاصل $√(9 + 16)$ کدام است؟',
    options: [
      { t: '$7$', err: 'concept' },
      { t: '$5$' },
      { t: '$25$', err: 'concept' },
      { t: '$12.5$', err: 'concept' }
    ],
    answer: 1,
    feedback: 'اول داخل رادیکال را حساب کن: 9 + 16 = 25 و √25 = 5. جذر روی جمع تقسیم نمی‌شود؛ √9 + √16 = 7 جواب این عبارت نیست.'
  },
  {
    id: 'Q25', skill: 'N07', secondary: [], difficulty: 'hard', type: 'mcq',
    prompt: 'مساحت یک مربع $50$ سانتی‌متر مربع است. طول ضلع آن تقریباً چند سانتی‌متر است؟',
    options: [
      { t: '$25$', err: 'concept' },
      { t: '$7.1$' },
      { t: '$12.5$', err: 'concept' },
      { t: '$2500$', err: 'concept' }
    ],
    answer: 1,
    feedback: 'طول ضلع مربع، جذر مساحت آن است. چون 7 × 7 = 49 و 8 × 8 = 64 ، √50 کمی بیشتر از 7 است (حدود 7.1).'
  },

  /* ============ N08: قدرمطلق و فاصله روی محور ============ */
  {
    id: 'Q26', skill: 'N08', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'حاصل را بنویس:<div class="mathline">$|−6| + |4|$</div>',
    answer: 10, answerHtml: '$10$',
    traps: [{ value: -2, err: 'concept' }, { value: 2, err: 'concept' }],
    feedback: 'قدرمطلق هر عدد، فاصلهٔ آن از صفر است و هیچ‌وقت منفی نیست: |−6| = 6 و |4| = 4 ، پس 6 + 4 = 10.'
  },
  {
    id: 'Q27', skill: 'N08', secondary: ['N05'], difficulty: 'medium', type: 'mcq',
    prompt: 'فاصلهٔ دو عدد $−3$ و $5$ روی محور اعداد چقدر است؟',
    options: [
      { t: '$2$', err: 'concept' },
      { t: '$8$' },
      { t: '$−8$', err: 'sign' },
      { t: '$15$' }
    ],
    answer: 1,
    feedback: 'فاصله برابر است با قدرمطلق تفاضل دو عدد: |5 − (−3)| = |8| = 8. فاصله هرگز منفی نیست.'
  },
  {
    id: 'Q28', skill: 'N08', secondary: ['N05'], difficulty: 'hard', type: 'mcq',
    prompt: 'کدام عدد (یا عددها) روی محور، از عدد $3$ به اندازهٔ 5 واحد فاصله دارد؟',
    options: [
      { t: 'فقط $8$', err: 'concept' },
      { t: '$8$ و $−2$' },
      { t: 'فقط $−2$', err: 'concept' },
      { t: '$2$ و $8$', err: 'concept' }
    ],
    answer: 1,
    feedback: 'فاصله می‌تواند به هر دو طرف عدد باشد: 3 + 5 = 8 و 3 − 5 = −2.'
  },

  /* ============ N09: نسبت و تناسب ============ */
  {
    id: 'Q29', skill: 'N09', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'اگر $4$ مداد $12000$ تومان باشد، $10$ مدادِ مشابه چند تومان می‌شود؟ (عدد را بدون نقطه بنویس)',
    answer: 30000, answerHtml: '$30000$',
    traps: [],
    feedback: 'قیمت هر مداد 12000 ÷ 4 = 3000 تومان است؛ پس 10 مداد 30000 تومان می‌شود.'
  },
  {
    id: 'Q30', skill: 'N09', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'در تناسب زیر مقدار x کدام است؟<div class="mathline">$\\frac{3}{x} = \\frac{12}{20}$</div>',
    options: [
      { t: '$80$', err: 'method' },
      { t: '$5$' },
      { t: '$1.8$', err: 'method' },
      { t: '$11$', err: 'concept' }
    ],
    answer: 1,
    feedback: 'در تناسب، ضرب طرفین و وسطین برابر است: 12 × x = 3 × 20 ، پس x = 60 ÷ 12 = 5.'
  },
  {
    id: 'Q31', skill: 'N09', secondary: [], difficulty: 'hard', type: 'numeric',
    prompt: 'شش کارگر یک کار را در $12$ روز تمام می‌کنند. اگر با همان سرعت $8$ کارگر کار کنند، همان کار در چند روز تمام می‌شود؟',
    answer: 9, answerHtml: '$9$',
    traps: [{ value: 16, err: 'method' }],
    feedback: 'کارگر بیشتر یعنی روز کمتر (تناسب وارون). کل کار 6 × 12 = 72 «کارگر-روز» است و 72 ÷ 8 = 9 روز.'
  },

  /* ============ N10: مضرب مشترک و مخرج مشترک کسرها ============ */
  {
    id: 'Q32', skill: 'N10', secondary: [], difficulty: 'basic', type: 'numeric',
    prompt: 'کوچک‌ترین مضرب مشترک دو عدد $6$ و $8$ را بنویس.',
    answer: 24, answerHtml: '$24$',
    traps: [{ value: 48, err: 'concept' }],
    feedback: 'مضرب‌های 8 این‌ها هستند: 8 ، 16 ، 24 ، … و 24 اولین عددی است که بر 6 هم بخش‌پذیر است.'
  },
  {
    id: 'Q33', skill: 'N10', secondary: [], difficulty: 'medium', type: 'mcq',
    prompt: 'برای جمع $\\frac{5}{12} + \\frac{7}{18}$ ، کوچک‌ترین مخرج مشترک کدام است؟',
    options: [
      { t: '$216$', err: 'concept' },
      { t: '$36$' },
      { t: '$6$', err: 'concept' },
      { t: '$72$', err: 'concept' }
    ],
    answer: 1,
    feedback: 'کوچک‌ترین مضرب مشترک 12 و 18 برابر 36 است (36 = 12 × 3 = 18 × 2). 72 و 216 هم مخرج مشترک‌اند ولی کوچک‌ترین نیستند.'
  },
  {
    id: 'Q34', skill: 'N10', secondary: [], difficulty: 'hard', type: 'mcq',
    prompt: 'کسرهای $\\frac{3}{4}$ و $\\frac{5}{6}$ را با مخرج مشترک 12 بازنویسی کرده‌ایم. کدام گزینه درست است؟ (در هر گزینه، کسر اول برای $\\frac{3}{4}$ و کسر دوم برای $\\frac{5}{6}$ است)',
    options: [
      { t: '$\\frac{9}{12}$ ، $\\frac{10}{12}$' },
      { t: '$\\frac{3}{12}$ ، $\\frac{5}{12}$', err: 'concept' },
      { t: '$\\frac{9}{12}$ ، $\\frac{5}{12}$', err: 'concept' },
      { t: '$\\frac{6}{12}$ ، $\\frac{10}{12}$' }
    ],
    answer: 0,
    feedback: 'اگر مخرج را در عددی ضرب می‌کنیم، صورت را هم باید در همان عدد ضرب کنیم: $\\frac{3}{4} = \\frac{9}{12}$ و $\\frac{5}{6} = \\frac{10}{12}$.'
  }
];
