// اجرا از ریشهٔ پروژه:  node tools/fix-bidi.js (فقط گزارش)  |  node tools/fix-bidi.js --write (اعمال)
const fs = require('fs'), path = require('path');
const WRITE = process.argv.includes('--write');
const ROOTS = ['courses', 'exam', 'shared', 'menu', 'data'];
const SKIP = /node_modules|katex\.min\.js$|report-katex\.js$/;
const RULES = [
  [/\\\\text\{(?:\\u202B|\u202B)(.*?)(?:\\u202C|\u202C)\}/g, '\\\\text{$1}'],        // داخل \text{} فقط علامت‌ها حذف شود
  [/(?:\\u202B|\u202B)/g, '<bdi dir="rtl">'],
  [/(?:\\u202C|\u202C)/g, '</bdi>'],
  [/([\u0600-\u06FF])\u200E([\u0600-\u06FF])/g, '$1\u200C$2']                           // LRM وسط کلمه ← نیم‌فاصله
];
function walk(d, out) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (SKIP.test(p)) continue;
    if (f.isDirectory()) walk(p, out); else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}
const manual = [];
ROOTS.filter(fs.existsSync).flatMap(r => walk(r, [])).forEach(file => {
  let changed = 0;
  const res = fs.readFileSync(file, 'utf8').split('\n').map((l, i) => {
    if (!/\\u202[BC]|[\u202B\u202C\u200E]|\\u200E/.test(l)) return l;
    if (/<text |textContent/.test(l)) { manual.push(file + ':' + (i + 1)); return l; }
    let n = l;
    RULES.forEach(([re, to]) => { n = n.replace(re, to); });
    if (n !== l) changed++;
    return n;
  });
  if (changed) {
    console.log((WRITE ? 'اصلاح شد: ' : 'تغییر می‌کند: ') + file + ' (' + changed + ' خط)');
    if (WRITE) fs.writeFileSync(file, res.join('\n'));
  }
});
console.log('\nدستی (SVG یا textContent):');
manual.forEach(m => console.log('  ' + m));