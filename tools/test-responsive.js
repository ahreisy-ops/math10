/* تست واکنش‌گرایی درسنامه‌ها (گوشی / تبلت / دسکتاپ) — نیاز به Playwright:
   node tools/test-responsive.js                      ← همهٔ درس‌ها را در سه عرض (۳۶۰، ۷۶۸، ۱۲۸۰) باز می‌کند و فهرست مشکل‌ها را می‌دهد
   --widths 360,768,1280   : عرض‌ها (پیش‌فرض همین سه تا)
   --only A02,N04          : فقط این درس‌ها
   --shots                 : از هر درس اسکرین‌شات هم بگیر (در tools/shots-responsive)
   --root <پوشه>          : پروژه‌ای غیر از پوشهٔ فعلی
   چه چیزی گزارش می‌شود: (۱) صفحه از عرض صفحه‌نمایش بیرون زده و اسکرول افقی دارد،
   (۲) عنصری از لبهٔ صفحه بیرون زده و داخل یک جعبهٔ اسکرول‌دار (overflow-x:auto) نیست.
   این تست فقط «بیرون‌زدگی» را می‌گیرد؛ زشتی یا به‌هم‌ریختگی ظاهری را نشان نمی‌دهد (برای آن از --shots استفاده کن). */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست'); process.exit(2); } }
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..'));
const OUT = path.join(__dirname, 'shots-responsive');
const WIDTHS = (arg('--widths') || '360,768,1280').split(',').map(Number);
const ONLY = arg('--only') ? arg('--only').split(',') : null;
const SHOTS = process.argv.includes('--shots');
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
async function launch() {
  if (process.env.CHROME_PATH) return pw.chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
/* داخل مرورگر اجرا می‌شود: برای یک درس، بیرون‌زدگی‌ها را پیدا می‌کند */
function measure(id) {
  const vw = document.documentElement.clientWidth, art = document.getElementById(id), bad = [];
  const docOver = document.documentElement.scrollWidth - vw;
  const scrolls = el => { for (let n = el; n && n !== art.parentElement; n = n.parentElement) { const o = getComputedStyle(n).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  for (const el of art.querySelectorAll('*')) {
    if (el.tagName.toLowerCase() !== 'svg' && el.closest('svg')) continue;   /* داخلِ SVG را خودِ SVG می‌بُرد؛ فقط خودِ svg بررسی می‌شود */
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if ((r.right > vw + 1 || r.left < -1) && !scrolls(el)) {
      if (bad.some(b => b.el.contains(el))) continue;            /* فقط بیرونی‌ترین عنصر مشکل‌دار */
      bad.push({ el, sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''), over: Math.round(Math.max(r.right - vw, -r.left)), text: (el.textContent || '').trim().slice(0, 40) });
    }
    /* (۳) بیرون‌زدن از قابِ نزدیک‌ترین والد (بردر یا overflow غیر visible) — حتی اگر هنوز داخل صفحه باشد */
    const lab = x => x.tagName.toLowerCase() + (x.className && typeof x.className === 'string' ? '.' + x.className.trim().split(/\s+/).slice(0, 2).join('.') : ''), txt = (el.textContent || '').trim().slice(0, 40);
    if (!bad.some(b => b.el.contains(el)) && !scrolls(el) && !(el.closest('.katex') && !el.classList.contains('katex'))) {   /* داخلیات KaTeX (سرریز ۱–۲ پیکسلیِ حروف) نادیده؛ خودِ .katex بررسی می‌شود */
      let fr = null;
      for (let n = el.parentElement; n && n !== art.parentElement; n = n.parentElement) { const c = getComputedStyle(n); if (parseFloat(c.borderLeftWidth) > 0 || parseFloat(c.borderRightWidth) > 0 || c.overflowX !== 'visible') { fr = n; break; } }
      if (fr) { const f = fr.getBoundingClientRect(), o = Math.round(Math.max(r.right - f.right, f.left - r.left)); if (o > 3) bad.push({ el, sel: '[از قاب] ' + lab(el), over: o, text: txt }); }
    }
    /* (۴) اسکرول افقیِ ناخواسته داخل یک جعبه (برای اسکرول عمدی، data-scroll-ok روی جعبه بگذار) */
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1 && !el.closest('[data-scroll-ok]')) bad.push({ el, sel: '[اسکرول افقی] ' + lab(el), over: el.scrollWidth - el.clientWidth, text: txt });
  }
  return { docOver, bad: bad.slice(0, 8).map(b => ({ sel: b.sel, over: b.over, text: b.text })) };
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await launch();
  const report = [], errs = []; let total = 0;
  for (const w of WIDTHS) {
    const mobile = w <= 820;
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    for (let ch = 1; ch <= REG.count; ch++) {
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push('فصل ' + ch + ' @' + w + ': ' + String(e).slice(0, 90)));
      await p.addInitScript(() => { let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
      await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(800);
      let ids = await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id)); if (ONLY) ids = ids.filter(x => ONLY.includes(x));
      for (const id of ids) {
        await p.evaluate(id => { const a = document.getElementById(id), btn = a.querySelector('button'); if (btn) btn.click(); }, id); await p.waitForTimeout(700);
        const m = await p.evaluate(measure, id); total++;
        if (m.docOver > 1 || m.bad.length) report.push({ lesson: id, ch, width: w, docOver: m.docOver, bad: m.bad });
        if (SHOTS) { const d = path.join(OUT, 'w' + w); fs.mkdirSync(d, { recursive: true }); await p.locator('#' + id).screenshot({ path: path.join(d, id + '.png'), animations: 'disabled' }).catch(() => {}); }
      }
      await p.close();
    }
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(`بررسی شد: ${total} حالت (درس × عرض).  مشکل‌دار: ${report.length}`);
  const byLesson = {}; for (const r of report) (byLesson[r.lesson] = byLesson[r.lesson] || []).push(r);
  for (const [id, rs] of Object.entries(byLesson)) {
    console.log('\n' + id + '  (فصل ' + rs[0].ch + ')');
    for (const r of rs) {
      console.log('  عرض ' + r.width + ': ' + (r.docOver > 1 ? 'صفحه ' + r.docOver + 'px از صفحه‌نمایش بیرون زده' : 'اسکرول افقی ندارد'));
      for (const x of r.bad) console.log('     - ' + x.sel + ' ' + x.over + 'px بیرون   «' + x.text + '»');
    }
  }
  if (errs.length) { console.log('\nخطاهای جاوااسکریپت:'); [...new Set(errs)].slice(0, 15).forEach(e => console.log('  ' + e)); }
  fs.writeFileSync(path.join(__dirname, 'responsive-report.json'), JSON.stringify(report, null, 1));
  process.exit(report.length ? 1 : 0);
})();
