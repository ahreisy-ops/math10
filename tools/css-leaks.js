#!/usr/bin/env node
/* tools/css-leaks.js — پیدا کردن «نشتِ استایل بین درس‌ها» (منبع وابستگی به ترتیب باز شدن درس‌ها)
   هر درس فقط وقتی باز شود CSS خودش (<id>.css) و CSS ماژول‌هایش لود می‌شود. اگر قاعده‌ای از CSS درسِ B (یا ماژولی که A
   نخواسته) به عنصری در درسِ A بخورد، ظاهر A به این بستگی پیدا می‌کند که B باز شده یا نه.
   اجرا:  node tools/css-leaks.js [--ch 1,7] [--only N03,P01] [--json out.json] [--root dir] [--max 6]
   خروجی: برای هر درس/ماژول، قاعده‌هایش که روی درس‌های دیگر هم اثر دارند (نشت) + قاعده‌های chN.css که فقط به یک درس می‌خورند
   (نامزد انتقال به <id>.css). نیاز به Playwright. زمان: حدود ۱ دقیقه برای هر فصل. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست (در tools: npm install playwright --no-save)'); process.exit(2); } }
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), MAX = +(arg('--max') || 6);
const CHS = arg('--ch') ? arg('--ch').split(',').map(Number) : null, ONLY = arg('--only') ? arg('--only').split(',') : null;
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
async function launch() { if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); } for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } } return pw.chromium.launch(); }
/* --- تجزیهٔ CSS (رشته و کامنت‌آگاه) → قاعده‌های تخت --- */
function close(s, i) { const P = { '(': ')', '{': '}', '[': ']' }, st = []; for (let k = i; k < s.length; k++) { const c = s[k]; if (s.startsWith('/*', k)) { k = s.indexOf('*/', k) + 1; continue; } if (c === '"' || c === "'") { const q = c; k++; while (s[k] !== q) { if (s[k] === '\\') { k++; } k++; } continue; } if (P[c]) { st.push(P[c]); } else if (c === ')' || c === '}' || c === ']') { st.pop(); if (!st.length) { return k; } } } return s.length - 1; }
function parse(s, out) { let i = 0; while (i < s.length) { while (i < s.length && /\s/.test(s[i])) { i++; } if (i >= s.length) { break; } if (s.startsWith('/*', i)) { i = s.indexOf('*/', i) + 2; continue; } const k = s.indexOf('{', i); if (k < 0) { break; } const pre = s.slice(i, k).trim(), e = close(s, k); if (/^@(media|supports)/.test(pre)) { parse(s.slice(k + 1, e), out); } else if (!pre.startsWith('@')) { out.push(pre); } i = e + 1; } return out; }
const STRIPNOT = /:not\(\s*:[a-z-]+\s*\)/g, STATE = /:(hover|focus-visible|focus-within|focus|active|disabled|enabled|checked|visited|link|target|read-only|placeholder-shown)\b/g, PSEUDOEL = /::?(before|after|marker|placeholder|selection|first-line|first-letter)\b/g;
const probeOf = pre => pre.split(',').map(p => p.replace(STRIPNOT, '').replace(PSEUDOEL, '').replace(STATE, '').trim()).filter(p => p && !/[>+~]$/.test(p)).join(',');
const rd = p => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
const PROBE = pr => pr.map((sel, i) => { if (!sel) { return null; } let els; try { els = document.querySelectorAll(sel); } catch (e) { return null; } const o = new Set(); for (const e of els) { const p = e.closest('.skpanel'); o.add(p ? p.id.replace(/^p-/, '') : '(page)'); } return o.size ? [i, [...o]] : null; }).filter(Boolean);
const CLICK = id => { const a = document.getElementById(id), q = s => [...a.querySelectorAll(s)].find(e => !e.disabled && e.offsetParent !== null); let el = q('button.opt:not(.right):not(.wrong)') || q('button[data-a]:not(.right):not(.wrong)'); if (!el) { const inp = q('input.lk-num') || q('input.numin'); if (inp) { inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true })); el = q('[data-ck]') || q('[data-go]'); } } if (!el) { el = q('[data-nx]'); } if (!el) { el = q('[data-r]'); } if (!el) { el = q('[data-pv]'); } if (!el) { el = q('[data-nw]'); } if (!el) { return false; } el.click(); return true; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await launch(), report = {}, dups = [];
  /* ماژول‌ها: css ← فهرست درس‌هایی که needs (با وابستگی‌ها) آن را می‌خواهد */
  const core = rd(path.join(ROOT, 'courses', 'core.js')) || '', mods = {};
  for (const m of core.matchAll(/(\w+):\s*\{\s*src:\s*'[^']*',(?:\s*css:\s*'([^']*)'\s*,?)?(?:\s*needs:\s*\[([^\]]*)\])?/g)) { mods[m[1]] = { css: m[2], needs: (m[3] || '').match(/\w+/g) || [] }; }
  const closure = ns => { const o = new Set(), st = [...ns]; while (st.length) { const n = st.pop(); if (o.has(n)) { continue; } o.add(n); (mods[n] ? mods[n].needs : []).forEach(x => st.push(x)); } return o; };
  const lessonNeeds = {}; for (let ch = 1; ch <= REG.count; ch++) { const dir = path.join(ROOT, 'courses', 'lessons', 'ch' + ch); if (!fs.existsSync(dir)) { continue; } for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) { const t = rd(path.join(dir, f)), m = t.match(/needs:\s*\[([^\]]*)\]/); lessonNeeds[f.slice(0, -3)] = closure((m && m[1].match(/\w+/g)) || []); } }
  for (let ch = 1; ch <= REG.count; ch++) {
    if (CHS && !CHS.includes(ch)) { continue; }
    const dir = path.join(ROOT, 'courses', 'lessons', 'ch' + ch); if (!fs.existsSync(dir)) { continue; }
    const owners = []; /* {owner, kind, sel, probe} */
    const add = (owner, kind, text) => { if (text) { parse(text, []).forEach(sel => { const pr = probeOf(sel); if (pr) { owners.push({ owner, kind, sel, probe: pr }); } }); } };
    add('(chapter)', 'chapter', rd(path.join(dir, 'ch' + ch + '.css')));
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.css') && !/^ch\d+\.css$/.test(f))) { add(f.slice(0, -4), 'lesson', rd(path.join(dir, f))); }
    for (const [name, m] of Object.entries(mods)) { if (m.css) { add('ui:' + name, 'module', rd(path.join(ROOT, 'courses', m.css.replace(/^\.\.\//, '../')) ) || rd(path.join(ROOT, m.css.replace(/^\.\.\//, '')))); } }
    { const g = {}; owners.filter(o => o.kind === 'lesson').forEach(o => { (g[o.sel.replace(/\s+/g, ' ')] = g[o.sel.replace(/\s+/g, ' ')] || new Set()).add(o.owner); }); dups.push(...Object.entries(g).filter(([, v]) => v.size > 1).map(([k, v]) => ({ ch, sel: k.slice(0, 90), in: [...v] }))); }
    const probes = owners.map(o => o.probe), hit = owners.map(() => new Set());
    const p = await b.newPage({ viewport: { width: 900, height: 1000 } });
    await p.addInitScript(() => { let a = 4242; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
    await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(900);
    const probe = async () => { for (const [i, o] of await p.evaluate(PROBE, probes)) { o.forEach(x => hit[i].add(x)); } };
    const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).map(x => x.replace(/^sk-/, ''));
    for (const id of ids) { if (ONLY && !ONLY.includes(id)) { continue; } await p.evaluate(id => { const bt = document.getElementById('sk-' + id).querySelector('button'); if (bt) { bt.click(); } }, id); await p.waitForTimeout(700); await probe(); for (let s = 1; s <= 40; s++) { if (!await p.evaluate(CLICK, 'sk-' + id)) { break; } if (s % 10 === 0) { await probe(); } } await probe(); }
    await p.close();
    owners.forEach((o, i) => {
      const L = [...hit[i]].filter(x => x !== '(page)');
      let bad = null;
      if (o.kind === 'lesson') { const other = L.filter(x => x !== o.owner); if (other.length) { bad = { type: 'LEAK', into: other }; } }
      else if (o.kind === 'module') { const nm = o.owner.slice(3), other = L.filter(x => lessonNeeds[x] && !lessonNeeds[x].has(nm)); if (other.length) { bad = { type: 'LEAK', into: other }; } }
      else if (o.kind === 'chapter' && L.length === 1) { bad = { type: 'MOVE→' + L[0] + '.css', into: L }; }
      if (bad) { (report[o.owner] = report[o.owner] || []).push({ sel: o.sel.replace(/\s+/g, ' ').slice(0, 110), ...bad }); }
    });
    process.stdout.write(`  فصل ${ch} ✓\r`);
  }
  await b.close(); srv.close(); console.log('');
  let leaks = 0, moves = 0;
  for (const [o, arr] of Object.entries(report)) {
    const L = arr.filter(x => x.type === 'LEAK'), M = arr.filter(x => x.type !== 'LEAK'); leaks += L.length; moves += M.length;
    console.log(`${o}: نشت ${L.length}${M.length ? ' | قابل‌انتقال به درس ' + M.length : ''}`);
    L.slice(0, MAX).forEach(x => console.log(`    ⚠ ${x.sel}   ← اثر روی: ${x.into.join(',')}`));
    if (M.length && o === '(chapter)') { const g = {}; M.forEach(x => { (g[x.type] = g[x.type] || []).push(x); }); for (const [t, a] of Object.entries(g)) { console.log(`    ↪ ${a.length} قاعده ${t}  (مثال: ${a[0].sel.slice(0, 70)})`); } }
  }
  if (dups.length) { const byCh = {}; dups.forEach(d => { (byCh[d.ch] = byCh[d.ch] || []).push(d); }); for (const [c, a] of Object.entries(byCh)) { console.log(`تکراری بین فایل‌های درس (فصل ${c}): ${a.length} انتخابگر یکسان در چند <id>.css ← نامزد ادغام در chN.css؛ مثال: ${a[0].sel} (${a[0].in.join(',')})`); } }
  console.log(leaks ? `جمع: ${leaks} قاعدهٔ نشت‌کننده (منبع وابستگی به ترتیب) | ${moves} قاعدهٔ فصل قابل‌انتقال` : `هیچ نشتی نیست | ${moves} قاعدهٔ فصل قابل‌انتقال به یک درس`);
  if (arg('--json')) { fs.writeFileSync(arg('--json'), JSON.stringify(report, null, 1)); console.log('گزارش کامل: ' + arg('--json')); }
})();
