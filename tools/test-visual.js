/* تست بصری درسنامه‌ها (نیاز به Playwright):
   node tools/test-visual.js --update   ← از هر درس اسکرین‌شات می‌گیرد و در tools/shots ذخیره می‌کند (مبنا)
   node tools/test-visual.js            ← دوباره می‌گیرد و با مبنا مقایسه می‌کند
   --root <پوشه>  : پروژه‌ای غیر از پوشهٔ فعلی  |  --out <پوشه> : محل اسکرین‌شات‌ها
   تصادفی‌بودن سؤال‌ها با یک seed ثابت قفل می‌شود تا دو اجرا دقیقاً قابل‌مقایسه باشند. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست؛ توی پوشهٔ tools بزن:  npm install playwright --no-save'); process.exit(2); } }
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
/* مرورگر: اول CHROME_PATH، بعد Chrome یا Edge نصب‌شده روی سیستم، و در آخر کرومیومِ خودِ Playwright (بدون نیاز به دانلود) */
async function launchBrowser(pw) {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), OUT = path.resolve(arg('--out') || path.join(__dirname, 'shots')), UPDATE = process.argv.includes('--update');
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();   /* data/chapters.js */
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await launchBrowser(pw); let same = 0, diff = [], made = 0;
  for (let ch = 1; ch <= REG.count; ch++) {
    const p = await b.newPage({ viewport: { width: 900, height: 1000 } });
    await p.addInitScript(() => { window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; window.__seed(12345); });
    await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(900);
    const ONLY = arg('--only'); const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).filter(x => !ONLY || ONLY.split(',').includes(x));
    fs.mkdirSync(path.join(OUT, 'ch' + ch), { recursive: true });
    for (const id of ids) {
      await p.evaluate(() => window.__seed(12345));
      await p.evaluate(id => { const a = document.getElementById(id), btn = a.querySelector('button'); if (btn) btn.click(); }, id); await p.waitForTimeout(900);
      const file = path.join(OUT, 'ch' + ch, id + '.png'), buf = await p.locator('#' + id).screenshot({ animations: 'disabled' });
      if (UPDATE || !fs.existsSync(file)) { fs.writeFileSync(file, buf); made++; } else if (Buffer.compare(buf, fs.readFileSync(file)) === 0) { same++; } else { diff.push(id); fs.writeFileSync(file.replace('.png', '.new.png'), buf); }
    }
    await p.close();
  }
  console.log(UPDATE ? `مبنا ساخته شد: ${made} اسکرین‌شات` : `یکسان: ${same} | متفاوت: ${diff.length}${diff.length ? ' → ' + diff.join(', ') + ' (فایل‌های .new.png کنار مبنا)' : ''}`);
  await b.close(); srv.close(); process.exit(diff.length ? 1 : 0);
})();
