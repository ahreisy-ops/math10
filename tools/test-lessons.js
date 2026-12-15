/* تست خودکار درسنامه‌ها (نیاز به Playwright):  node tools/test-lessons.js [--update]
   ۱) خطای جاوااسکریپت  ۲) همهٔ سؤال‌های چندگزینه‌ای باید ۴ گزینه داشته باشند (به‌جز ALLOW)
   ۳) متن خراب در گزینه‌ها (NaN/undefined/…)  ۴) اثرانگشت ساختار صفحه نسبت به tools/lesson-baseline.json
   --update: اثرانگشت فعلی را به‌عنوان مبنا ذخیره می‌کند. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست؛ توی پوشهٔ tools بزن:  npm install playwright --no-save'); process.exit(2); } }
/* مرورگر: اول CHROME_PATH، بعد Chrome یا Edge نصب‌شده روی سیستم، و در آخر کرومیومِ خودِ Playwright (بدون نیاز به دانلود) */
async function launchBrowser(pw) {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const ROOT = path.resolve(__dirname, '..'), BASE = path.join(__dirname, 'lesson-baseline.json'), UPDATE = process.argv.includes('--update');
/* سؤال‌هایی که عمداً ۴گزینه‌ای نیستند (۲ یا ۳ حالتِ واقعی دارند) — الگوی متن سؤال */
const ALLOW = [/درست است یا نادرست/, /کدام علامت درست|کدام رابطه درست|علامت درست را/, /ساده کرده‌ایم/, /بعد از حذفِ عامل/, /داده‌ای مثل/, /احتمال پیشامد الف/, /کدام بزرگ‌تر است:/, /یک تاس سالم پرتاب می‌شود\. احتمال اینکه عددِ/];
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();   /* data/chapters.js */
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await launchBrowser(pw), res = {}; let fail = 0;
  for (let ch = 1; ch <= REG.count; ch++) {
    const p = await b.newPage(), errs = new Set(), bad = new Set(), odd = {};
    p.on('pageerror', e => errs.add(String(e).slice(0, 120))); p.on('console', m => { if (m.type() === 'error') errs.add('console: ' + m.text().slice(0, 100)); });
    await p.route(/lessonkit\.js/, async r => { const resp = await r.fetch(); let t = await resp.text(); t = t.split('q.opts.forEach(').join('(window.__lg&&window.__lg(q),q.opts).forEach('); r.fulfill({ response: resp, body: t }); });
    await p.addInitScript(() => { window.__L = {}; window.__lg = q => { const k = String(q.ask || '').replace(/<[^>]*>/g, '').replace(/\$[^$]*\$/g, '…').slice(0, 60) + '|' + q.opts.length; window.__L[k] = 1; }; });
    await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(1200);
    await p.evaluate(() => { const t = document.querySelector('.skills-toggle-all,[class*=toggle-all]'); if (t) t.click(); });
    /* صبر تا لود همهٔ درس‌ها تمام شود: تا وقتی شمارش عناصر تغییر می‌کند (حداکثر ۲۵ ثانیه) */
    for (let k = 0, last = '', same = 0; k < 85 && same < 4; k++) { await p.waitForTimeout(300); const cur = await p.evaluate(() => ['input', '.ask', '.stg', 'button'].map(s => document.querySelectorAll(s).length).join(',')); same = cur === last ? same + 1 : 0; last = cur; }
    const fp = await p.evaluate(() => { const c = {}; ['input', '.stg', '.ask', '.numin', '.lk-num', '[data-nw]', '[data-go]'].forEach(s => c[s] = document.querySelectorAll(s).length); return c; });
    for (let i = 0; i < 40; i++) {
      const txt = await p.evaluate(() => {
        const o = [...document.querySelectorAll('button.opt')].map(x => x.innerText);
        document.querySelectorAll('input.numin:not([disabled]),input.lk-num:not([disabled])').forEach(x => { x.value = '1'; x.dispatchEvent(new Event('input', { bubbles: true })); });
        document.querySelectorAll('button.opt:not([disabled]),[data-go]:not([disabled]),[data-ck]:not([disabled]),[data-nx]:not([disabled]),[data-r]:not([disabled]),[data-nw]:not([disabled])').forEach(x => x.click());
        return o;
      }); txt.forEach(x => { if (/NaN|undefined|Infinity|\d\.\d{4,}/.test(x)) bad.add(x.slice(0, 40)); }); await p.waitForTimeout(40);
    }
    const L = await p.evaluate(() => Object.keys(window.__L));
    L.forEach(k => { const [a, n] = k.split('|'); if (n !== '4' && !ALLOW.some(r => r.test(a))) odd[a] = n; });
    res[ch] = fp; const problems = [...errs].concat([...bad].map(x => 'گزینه‌ی خراب: ' + x), Object.entries(odd).map(([a, n]) => `${n} گزینه: ${a}`));
    console.log(`فصل ${ch}: ${L.length} سؤال بررسی شد، ${problems.length ? 'مشکل ' + problems.length : 'سالم'}`); problems.slice(0, 8).forEach(x => console.log('   ✗', x)); fail += problems.length; await p.close();
  }
  if (UPDATE) { fs.writeFileSync(BASE, JSON.stringify(res, null, 1)); console.log('مبنا ذخیره شد.'); }
  else if (fs.existsSync(BASE)) { const old = JSON.parse(fs.readFileSync(BASE, 'utf8')); let d = 0; for (const ch in res) for (const k in res[ch]) if (old[ch] && old[ch][k] !== res[ch][k]) { console.log(`   ≠ فصل ${ch} ${k}: ${old[ch][k]} → ${res[ch][k]}`); d++; } console.log(d ? `اثرانگشت: ${d} تفاوت` : 'اثرانگشت: بدون تفاوت'); fail += d; }
  await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
