/* تغییر نام ماژول‌های فصل ۲.
   اجرا از ریشهٔ پروژه:  node rename-modules.js          (فقط گزارش)
                          node rename-modules.js --apply  (اعمال) */
'use strict';
const fs = require('fs');
const path = require('path');

/* [فایل قدیم، فایل جدید، کلید قدیم، کلید جدید، شیء قدیم، شیء جدید] ؛ نام‌ها را می‌توانی عوض کنی */
const MAP = [
  ['a01-lab', 'substitution-lab', 'a01lab', 'substlab', 'A01Lab', 'SubstLab'],
  ['algebra2', 'expand-lab', 'algebra2', 'expandlab', 'Algebra2', 'ExpandLab'],
  ['a05-lab', 'identity-lab', 'a05lab', 'identitylab', 'A05Lab', 'IdentityLab'],
  ['a06-lab', 'commonfactor-lab', 'a06lab', 'gcflab', 'A06Lab', 'CommonFactorLab'],
  ['a07a08-labs', 'factor-fraction-lab', 'a78lab', 'factorlab', 'A78Lab', 'FactorFractionLab']
];
const apply = process.argv.includes('--apply');
if (!fs.existsSync('courses/core.js')) { console.error('اسکریپت را در ریشهٔ پروژه اجرا کن.'); process.exit(1); }

const moves = [];
MAP.forEach(m => ['js', 'css'].forEach(ext => {
  const from = `shared/ui/${m[0]}.${ext}`, to = `shared/ui/${m[1]}.${ext}`;
  if (fs.existsSync(from)) {
    if (fs.existsSync(to)) { console.error('فایل مقصد از قبل هست: ' + to); process.exit(1); }
    moves.push([from, to]);
  }
}));

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'applied-manifest.json') return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|html|css|md|json)$/.test(e.name) && e.name !== path.basename(__filename)) out.push(p);
  });
  return out;
}
function convert(text) {
  MAP.forEach(([file, newFile, key, newKey, obj, newObj]) => {
    text = text.replace(new RegExp(`(?<![\\w-])${file}(?=\\.(js|css)(?!\\w))`, 'g'), newFile)
      .replace(new RegExp(`(?<![\\w-])${obj}(?![\\w-])`, 'g'), newObj)
      .replace(new RegExp(`(?<![\\w-])${key}(?![\\w-]|\\.(js|css))`, 'g'), newKey);
  });
  return text;
}
let count = 0;
walk('.', []).forEach(p => {
  const old = fs.readFileSync(p, 'utf8'), neu = convert(old);
  if (old !== neu) { count++; console.log('ویرایش: ' + p); if (apply) fs.writeFileSync(p, neu); }
});
moves.forEach(([a, b]) => { console.log(`تغییر نام: ${a} -> ${b}`); if (apply) fs.renameSync(a, b); });
console.log(`${count} فایل ویرایش، ${moves.length} فایل تغییر نام.` + (apply ? ' انجام شد.' : ' (چیزی تغییر نکرد؛ برای اعمال: --apply)'));
