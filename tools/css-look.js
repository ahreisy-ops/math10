/* ظاهر واقعیِ یک انتخابگر در همهٔ درس‌ها: عنصرهای دیده‌شده را بر اساس استایل محاسبه‌شده گروه‌بندی می‌کند و برای هر گروه درس‌ها و یک متن نمونه (برای Ctrl+F در صفحه) می‌دهد.
   node tools/css-look.js --sel ".chip" [--props "min-width,min-height,padding,border-radius,font-size"] [--ch 1,5] [--only N04,G02] [--clicks 40] [--w 900]
   خروجی: «گروه ← درس‌ها ← متن نمونه». برای تصمیم‌های ظاهری (کدام ظاهر بماند) و بررسی اینکه یک اِلِمان در چند فصل چند ظاهر دارد. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), SEL = arg('--sel'); if (!SEL) { console.error('--sel لازم است'); process.exit(2); }
const PROPS = (arg('--props') || 'min-width,min-height,height,padding,border-top-width,border-radius,font-size,font-weight,box-shadow').split(','), CLICKS = +(arg('--clicks') || 40), W = +(arg('--w') || 900);
const CHS = arg('--ch') ? arg('--ch').split(',').map(Number) : null, ONLY = arg('--only') ? arg('--only').split(',') : null;
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
const CLICK = id => { const a = document.getElementById('sk-' + id), q = s => [...a.querySelectorAll(s)].find(e => !e.disabled && e.offsetParent !== null); let el = q('button.opt:not(.right):not(.wrong)') || q('button[data-a]:not(.right):not(.wrong)'); if (!el) { el = q('[data-nx]') || q('[data-r]') || q('[data-pv]') || q('[data-nw]'); } if (!el) { return false; } el.click(); return true; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port; const b = await pw.chromium.launch(); const G = {};
  for (let ch = 1; ch <= REG.count; ch++) {
    if (CHS && !CHS.includes(ch)) { continue; }
    const p = await b.newPage({ viewport: { width: W, height: 1000 } }); await p.addInitScript(() => { let a = 4242; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
    await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(600);
    const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id.replace('sk-', '')))).filter(x => !ONLY || ONLY.includes(x));
    for (const id of ids) {
      await p.evaluate(id => document.getElementById('sk-' + id).querySelector('button').click(), id); await p.waitForTimeout(450);
      for (let s = 0; s <= CLICKS; s++) {
        const f = await p.evaluate(([id, sel, props]) => [...document.getElementById('sk-' + id).querySelectorAll(sel)].filter(e => e.offsetParent).slice(0, 12).map(e => { const c = getComputedStyle(e); const key = props.map(x => { const v = c.getPropertyValue(x); return x === 'box-shadow' ? (v === 'none' ? 'بدون-سایه' : 'سایه') : v; }).join(' | '); let t = ''; for (const n of e.childNodes) { if (n.nodeType === 3) { t += n.textContent; } } t = t.trim().replace(/\s+/g, ' ') || (e.innerText || '').trim().replace(/\s+/g, ' '); return [key, t.slice(0, 24)]; }), [id, SEL, PROPS]);
        f.forEach(([k, t]) => { const g = G[k] = G[k] || { les: new Set(), t: '' }; g.les.add(id); if (!g.t && t) { g.t = t; } });
        if (s < CLICKS) { const ok = await p.evaluate(CLICK, id); if (!ok) { break; } await p.waitForTimeout(30); }
      }
    }
    await p.close();
  }
  await b.close(); srv.close();
  console.log(`انتخابگر ${SEL} — ${Object.keys(G).length} ظاهر متفاوت\nستون‌ها: ${PROPS.join(' | ')}`);
  Object.entries(G).sort((a, b) => b[1].les.size - a[1].les.size).forEach(([k, g]) => console.log(`[${[...g.les].join(',')}]  ${k}   ←  «${g.t}»`));
})();
