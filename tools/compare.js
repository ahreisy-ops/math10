/* مقایسهٔ متن همهٔ درس‌ها قبل و بعد از یک تغییر (نیاز به Playwright، مثل test-lessons.js)
     node tools/compare.js <پوشهٔ نسخهٔ قبلی>          همهٔ فصل‌ها
     node tools/compare.js <پوشهٔ نسخهٔ قبلی> 1 5      فقط فصل ۱ و ۵
   در هر مهارت با seed ثابت روی دکمه‌ها کلیک می‌کند و متن را بعد از هر کلیک مقایسه می‌کند.
   رقم لاتینی که کنار متن فارسی روی صفحه مانده باشد هم گزارش می‌شود.
   تمرین‌های تایمردار و انیمیشن‌دار (E01، C02، G03، N08) ممکن است فرق لحظه‌ای نشان بدهند. */
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست.'); process.exit(2); } }
async function launch() {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const NEW = path.resolve(__dirname, '..'), OLD = process.argv[2] && path.resolve(process.argv[2]);
if (!OLD || !fs.existsSync(path.join(OLD, 'courses/course.html'))) { console.error('پوشهٔ نسخهٔ قبلی را بده.'); process.exit(2); }
const CH = process.argv.slice(3).map(Number), chapters = CH.length ? CH : [1, 2, 3, 4, 5, 6, 7];
const SEED = () => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; };
const norm = x => x.replace(/[\u2066-\u2069]/g, '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
async function open(b, root, ch) {
  const p = await b.newPage({ viewport: { width: 1000, height: 900 } }); await p.addInitScript(SEED);
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(pathToFileURL(path.join(root, 'courses/course.html')).href + '?ch=' + ch); await p.waitForTimeout(900);
  return p;
}
async function run(b, root, ch, id) {
  const p = await open(b, root, ch), snaps = [], latin = new Set();
  await p.evaluate(i => document.querySelector(`[aria-controls="p-${i}"]`).click(), id); await p.waitForTimeout(900);
  let seed = 3;
  for (let k = 0; k < 60; k++) {
    seed = (seed * 48271) % 2147483647;
    await p.evaluate(([i, x]) => { const a = [...document.querySelectorAll('#p-' + i + ' button')].filter(b => !b.disabled && b.offsetParent); if (a.length) a[Math.floor(x * a.length)].click(); }, [id, seed / 2147483647]);
    await p.waitForTimeout(15);
    snaps.push(await p.evaluate(i => document.getElementById('p-' + i).textContent, id));
    if (k % 10 === 9) {
      (await p.evaluate(i => {
        const out = [], w = document.createTreeWalker(document.getElementById('p-' + i), NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { if (n.parentElement.closest('script,style,.katex') || !/[\u0622-\u06CC]/.test(n.data) || !/[0-9]/.test(n.data)) continue; out.push(n.data.trim().slice(0, 60)); }
        return out;
      }, id)).forEach(x => latin.add(x));
    }
  }
  const errs = p.errs; await p.close(); return { snaps, latin: [...latin], errs };
}
(async () => {
  const b = await launch(); let bad = 0, n = 0;
  for (const ch of chapters) {
    const p = await open(b, NEW, ch);
    const ids = await p.evaluate(() => [...document.querySelectorAll('[aria-controls^="p-"]')].map(x => x.getAttribute('aria-controls').slice(2))); await p.close();
    for (const id of ids) {
      const a = await run(b, OLD, ch, id), c = await run(b, NEW, ch, id); n++;
      const d = a.snaps.findIndex((x, i) => norm(x) !== norm(c.snaps[i]));
      if (d >= 0) {
        const x = norm(a.snaps[d]), y = norm(c.snaps[d]); let j = 0; while (j < x.length && x[j] === y[j]) j++;
        console.log(`≠ ${id} کلیک ${d + 1}\n   قبل: ${x.slice(Math.max(0, j - 30), j + 40)}\n   بعد: ${y.slice(Math.max(0, j - 30), j + 40)}`); bad++;
      }
      if (c.latin.length) { console.log(`! ${id} رقم لاتین: ${c.latin.slice(0, 3).join(' | ')}`); bad++; }
      if (c.errs.length) { console.log(`✗ ${id} خطا: ${c.errs[0]}`); bad++; }
    }
    console.log(`فصل ${ch} تمام شد`);
  }
  await b.close(); console.log(bad ? `${n} مهارت، ${bad} مورد برای بررسی` : `${n} مهارت، بدون تفاوت ✓`); process.exit(bad ? 1 : 0);
})();
