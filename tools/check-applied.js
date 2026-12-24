/* کدام فایل‌ها با آخرین نسخهٔ تحویلی Claude فرق دارند؟  node tools/check-applied.js
   (پایان خط ویندوز/لینوکس نادیده گرفته می‌شود. فرق = zipی اعمال نشده، یا خودت بعداً دستی عوض کرده‌ای.) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), man = require('./applied-manifest.json');
let diff = 0;
for (const [f, h] of Object.entries(man)) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { console.log('نیست:    ' + f); diff++; continue; }
  const now = crypto.createHash('sha1').update(fs.readFileSync(p).toString('latin1').replace(/\r\n/g, '\n'), 'latin1').digest('hex');
  if (now !== h) { console.log('متفاوت:  ' + f); diff++; }
}
console.log(diff ? diff + ' فایل فرق دارد' : 'همهٔ ' + Object.keys(man).length + ' فایل یکی است ✓');
