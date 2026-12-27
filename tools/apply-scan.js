/* ریلِ مقایسهٔ رقم‌ها را ماژول می‌کند (shared/ui/scan.js + scan.css).
   اجرا از ریشهٔ پروژه، فقط یک بار:  node tools/apply-scan.js
   روی فایل‌های فعلیِ خودت کار می‌کند، پس تغییرات دستی‌ات می‌ماند. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const stop = m => { console.error('انجام نشد، هیچ فایلی تغییر نکرد: ' + m); process.exit(1); };
if (fs.existsSync(path.join(root, 'shared/ui/scan.js'))) stop('قبلاً اعمال شده است');

const F = { n3: 'courses/lessons/ch1/N03.js', n4: 'courses/lessons/ch1/N04.js', core: 'courses/core.js', ch: 'courses/lessons/ch1/ch1.css', css: 'courses/lessons/ch1/N04.css' };
const T = {}; for (const k in F) T[k] = read(F[k]);

/* JS */
const a = T.n4.indexOf('/* ---- ریل رقم‌ها'), b = T.n4.indexOf('/* ================= محور HTML');
if (a < 0 || b < a) stop('بلوک scan در N04.js پیدا نشد');
const block = T.n4.slice(a, b).trimEnd();
T.n4 = T.n4.slice(0, a) + 'var scan = window.Scan.html, armScans = window.Scan.arm, wireReplay = window.Scan.wire;\n\n    ' + T.n4.slice(b);
for (const k of ['n3', 'n4']) {
  const re = /needs:\s*\[([^\]]*)\]/;
  if (!re.test(T[k])) stop('needs در ' + F[k]);
  T[k] = T[k].replace(re, (m, list) => "needs: [" + list + ", 'scan']");
}
const re = /^([ \t]*)stepladder:/m;
if (!re.test(T.core)) stop('ثبت stepladder در core.js');
T.core = T.core.replace(re, "$1scan: { src: '../shared/ui/scan.js', css: '../shared/ui/scan.css' },\n$&");

/* CSS: قاعده‌های ریل جابه‌جا می‌شوند؛ :where(#p-…) وزن صفر دارد، پس حذفش اولویت را عوض نمی‌کند */
const moved = [];
function take(k, test) {
  T[k] = T[k].split('\n').filter(l => {
    if (!test(l)) return true;
    if (l.split('{').length !== l.split('}').length) stop('قاعدهٔ چندخطی در ' + F[k]);
    moved.push(l.trimEnd()
      .replace(/:where\(#p-N0[34](,#p-N04)?\) (?=\.rp)/g, ':where(.sccap) ')
      .replace(/:where\(#p-N0[34](,#p-N04)?\) /g, ''));
    return false;
  }).join('\n');
}
take('ch', l => /^:where\(#p-N03,#p-N04\) \.(scan|scw)\b/.test(l));
take('css', l => /\.(scan|sccap|rp)\b|@keyframes n04-sc/.test(l));
if (!moved.length) stop('استایل‌ها پیدا نشد');

fs.writeFileSync(path.join(root, 'shared/ui/scan.js'),
`/* ریل رقم‌ها: عددها را زیر هم می‌گذارد و اولین رقم متفاوت را پیدا می‌کند.
   Scan.html(['0.405', '0.450'], labels, { go: 1 }) → { html, col, place, win }
   Scan.arm(root): شروع انیمیشن هنگام دیده‌شدن  |  Scan.wire(root): دکمهٔ تکرار */
(function () {
  'use strict';
    ${block}
  window.Scan = { html: scan, arm: armScans, wire: wireReplay };
})();
`);
fs.writeFileSync(path.join(root, 'shared/ui/scan.css'), '/* ریل رقم‌ها (ماژول scan) */\n' + moved.join('\n') + '\n');
for (const k in F) fs.writeFileSync(path.join(root, F[k]), T[k]);
console.log('انجام شد: ' + moved.length + ' قاعدهٔ CSS و تابع scan منتقل شد.');
