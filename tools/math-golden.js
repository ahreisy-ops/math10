// تست طلایی موتور ریاضی (بدون مرورگر). اجرا از ریشهٔ پروژه:
//   node tools/math-golden.js --record   ← خروجی فعلی را به‌عنوان «درست» ذخیره می‌کند (tools/math-golden.json)
//   node tools/math-golden.js            ← خروجی فعلی را با ذخیره‌شده مقایسه می‌کند و فرق‌ها را می‌گوید
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const noop = function () {};
global.window = global;
global.document = { readyState: 'complete', addEventListener: noop, querySelectorAll: function () { return []; }, querySelector: function () { return null; }, createElement: function () { return { style: {}, setAttribute: noop, appendChild: noop }; }, body: {}, documentElement: {} };
global.MutationObserver = function () { this.observe = noop; this.disconnect = noop; };
global.katex = require(path.join(root, 'shared/core/katex.min.js'));
vm.runInThisContext(fs.readFileSync(path.join(root, 'shared/core/math.js'), 'utf8'), { filename: 'math.js' });
const ML = global.MathLite;

const CASES = [
  ['renderRich', 'سرعت 60 کیلومتر بر ساعت است'],
  ['renderRich', 'دمای هوا -5 درجه است.'],
  ['renderRich', 'دمای هوا −5 درجه است.'],
  ['renderRich', 'عدد 0.5 و کسر 3/4 و (−2/5) را بنویس.'],
  ['renderRich', 'بازه‌ی 5-3 و 1-2 ساعت'],
  ['renderRich', 'بازه‌ی <span dir="ltr">3-5</span> و <span dir="ltr">1-2</span> ساعت'],
  ['renderRich', '$x = 3$ و $y = -5$'],
  ['renderRich', '$\\frac{3}{4} + \\frac{1}{2}$'],
  ['renderRich', '$x = 3 \\text{ یا } x = -3$'],
  ['renderRich', '$a = 4 \\text{ برابر است با } 12$'],
  ['renderRich', '$\\frac{1}{2}\\times\\text{قاعده}\\times\\text{ارتفاع}$'],
  ['renderRich', 'x^2 + 1 = 5'],
  ['renderRich', '<span dir="ltr">&minus;2/5</span>'],
  ['renderRich', '$x < 5$ و $y \\le 3$'],
  ['renderRich', 'حداقل 50% امتیاز وزنی و 12.5% دیگر'],
  ['renderRich', '$8\\%$ یعنی $0.08$'],
  ['renderRich', 'عدد ۵۰ و ۳.۵ با رقم فارسی و -۵'],
  ['renderRich', '<b>تعداد</b> 12 نفر از 20 نفر'],
  ['renderRich', 'قیمت 1,234,567 تومان و 15° و 12.5% و -5%'],
  ['renderRich', '(−2/5) و 3/4 و ۰.۵ و ۳٫۷۵ و -۲'],
  ['renderRich', 'تاریخ 1404/05/01 و ساعت 12:30'],
  ['renderRich', 'عدد 3 و 4 و 10 ساده می‌ماند و 5 - 3'],
  ['renderRich', 'پایان جمله با درصد 50%.'],
  ['plainRich', 'x ≤ 3'], ['plainRich', '$x \\le 3$'], ['plainRich', '-5'], ['plainRich', '0.5'], ['plainRich', '3/4'],
  ['plainRich', '$\\frac{1}{2}$'], ['plainRich', '$x^2$'], ['plainRich', '5 × 3'], ['plainRich', '$5 \\times 3$'], ['plainRich', 'از 10 تا 20 درصد: 15%'],
  ['faHtml', 'دمای -12.5 و 3/4 و 100'],
  ['fa', 12345], ['fa', -5], ['fa', '3.14'],
  ['ltr', 'x = −3'], ['rtl', 'متن (فارسی)'],
  /* موردهایی که قبلاً خراب شده بودند */
  ['renderRich', 'کسر ۷/۸ و عدد ۰.۳۷۵ (رقم فارسی دستی)'],
  ['renderRich', '<td>اول اعشار، بعد ضرب در 100 (یا مخرج 100)</td>'],
  ['renderRich', 'بدون علامت %) بنویس'],
  ['renderRich', '$12/20=60\\%$ و $x=1 \\text{ و } y=2$'],
  ['renderRich', 'مثلاً -3 یا 1/2'],
  ['plainRich', 'مثلاً 7/8 یا 0.375'],
  ['frac', [3, 4]], ['frac', [-3, 4]], ['frac', [3, -4]], ['frac', [6, 8]], ['frac', [6, 8, true]], ['frac', [8, 4, true]], ['frac', [-8, 4, true]], ['frac', [0, 5, true]], ['frac', ['a', 'b']]
];
function run(c) { try { var f = ML[c[0]]; return String(Array.isArray(c[1]) ? f.apply(null, c[1]) : f(c[1])); } catch (e) { return 'ERROR: ' + e.message; } }
const out = {};
CASES.forEach(function (c) { out[c[0] + ' | ' + c[1]] = run(c); });

const file = path.join(__dirname, 'math-golden.json');
if (process.argv.includes('--record')) {
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
  console.log('ذخیره شد: ' + Object.keys(out).length + ' مورد → tools/math-golden.json');
} else {
  const gold = JSON.parse(fs.readFileSync(file, 'utf8')); let bad = 0;
  Object.keys(out).forEach(function (k) {
    if (gold[k] !== out[k]) { bad++; console.log('تفاوت: ' + k + '\n   قبلاً : ' + JSON.stringify(gold[k]).slice(0, 220) + '\n   الان  : ' + JSON.stringify(out[k]).slice(0, 220)); }
  });
  Object.keys(gold).filter(function (k) { return !(k in out); }).forEach(function (k) { bad++; console.log('حذف‌شده: ' + k); });
  console.log(bad ? '\n' + bad + ' تفاوت' : 'همه ' + Object.keys(out).length + ' مورد مثل قبل است ✓');
  process.exit(bad ? 1 : 0);
}
