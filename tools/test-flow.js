/* تست رفتاری (جریان تمرین‌ها) — نیاز به Playwright:
   node tools/test-flow.js --update   ← برای هر درس، حدود ۸۰ کلیکِ پشت‌سرهم (پاسخ دادن، بعدی، نتیجه، سؤال‌های جدید…) را انجام می‌دهد
                                        و از HTML درس بعد از هر کلیک اثرانگشت می‌گیرد؛ در tools/flow-baseline.json ذخیره می‌شود (مبنا)
   node tools/test-flow.js            ← دوباره اجرا و مقایسه با مبنا؛ اگر رفتار یا خروجی هر کلیک عوض شده باشد، اولین کلیکِ متفاوت را می‌گوید
   تصادفی‌بودن سؤال‌ها با seed ثابت قفل شده است؛ پس اجراها دقیقاً قابل‌مقایسه‌اند. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست؛ توی پوشهٔ tools بزن:  npm install playwright --no-save'); process.exit(2); } }
async function launchBrowser(pw) {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), BASE = path.resolve(arg('--baseline') || path.join(__dirname, 'flow-baseline.json')), UPDATE = process.argv.includes('--update'), STEPS = 80, ONLY = arg('--only');
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
async function run(port, b, errs) {
  const res = {};
  for (let ch = 1; ch <= REG.count; ch++) {
    const p = await b.newPage({ viewport: { width: 900, height: 1000 } });
    p.on('pageerror', e => errs.push('فصل ' + ch + ': ' + String(e).slice(0, 100)));
    await p.addInitScript(() => { window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; window.__seed(777); });
    await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(900);
    const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).filter(x => !ONLY || ONLY.split(',').includes(x));
    for (const id of ids) {
      await p.evaluate(() => window.__seed(777));
      await p.evaluate(id => { const bt = document.getElementById(id).querySelector('button'); if (bt) bt.click(); }, id); await p.waitForTimeout(700);
      const seq = [];
      for (let s = 0; s < STEPS; s++) {
        const r = await p.evaluate(id => {
          const a = document.getElementById(id), q = sel => [...a.querySelectorAll(sel)].find(e => !e.disabled && e.offsetParent !== null);
          const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) { h = (h * 33 + s.charCodeAt(i)) | 0; } return h; };
          let el = q('button.opt:not(.right):not(.wrong)') || q('button[data-a]:not(.right):not(.wrong)'), kind = 'o';
          if (!el) { const inp = q('input.lk-num') || q('input.numin'); if (inp) { inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true })); el = q('[data-ck]') || q('[data-go]'); kind = 'c'; } }
          if (!el) { el = q('[data-nx]'); kind = 'n'; } if (!el) { el = q('[data-r]'); kind = 'r'; } if (!el) { el = q('[data-pv]'); kind = 'v'; } if (!el) { el = q('[data-nw]'); kind = 'w'; }
          if (!el) { return null; } el.click();
          return kind + ':' + hash(a.innerHTML);
        }, id);
        if (r === null) { break; } seq.push(r); await p.waitForTimeout(15);
      }
      res[id] = seq;
    }
    await p.close();
  }
  return res;
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await launchBrowser(pw), errs = [];
  let res = await run(port, b, errs);
  if (UPDATE) {   /* دو بار اجرا؛ هر درس فقط تا اولین کلیکی که در دو اجرا یکی بود ذخیره می‌شود (بعضی تمرین‌ها زمان‌محورند) */
    const res2 = await run(port, b, errs); for (const id in res) { const a = res[id], c = res2[id] || []; let k = 0; while (k < a.length && a[k] === c[k]) { k++; } if (k < a.length) { console.log(`  (${id}: بعد از کلیکِ ${k} زمان‌محور است؛ فقط تا همان‌جا ذخیره می‌شود)`); res[id] = a.slice(0, k); (res.__flaky = res.__flaky || []).push(id); } }
  }
  await b.close(); srv.close();
  const tot = Object.entries(res).reduce((s, [k, x]) => s + (k === '__flaky' ? 0 : x.length), 0);
  if (errs.length) { console.log('خطای JS:'); errs.slice(0, 6).forEach(e => console.log('  ✗', e)); }
  if (UPDATE) { fs.writeFileSync(BASE, JSON.stringify(res)); console.log(`مبنا ذخیره شد: ${Object.keys(res).filter(k => k !== '__flaky').length} درس، ${tot} کلیک`); process.exit(errs.length ? 1 : 0); }
  const old = JSON.parse(fs.readFileSync(BASE, 'utf8')); let bad = 0;
  const flaky = old.__flaky || [];
  for (const id in res) { if (!old[id] || id === '__flaky') { continue; } const lim = flaky.includes(id) ? 30 : 1e9, a = old[id].slice(0, lim), c = res[id].slice(0, lim), n = Math.max(a.length, c.length); let k = 0; while (k < n && a[k] === c[k]) { k++; } if (k < n) { bad++; console.log(`  ≠ ${id}: کلیکِ ${k + 1} متفاوت است (${a[k] || '—'} ← ${c[k] || '—'})`); } }
  console.log(bad ? `جریان: ${bad} درس متفاوت` : `جریان: همهٔ ${Object.keys(res).filter(k => k !== '__flaky').length} درس (${tot} کلیک) بدون تفاوت`); process.exit(bad || errs.length ? 1 : 0);
})();
