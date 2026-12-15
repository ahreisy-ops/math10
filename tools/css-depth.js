/* عمق لایه‌ها: برای هر کلاس چند قاعدهٔ «زنده» (قاعده‌ای که دست‌کم یک ویژگی را برنده می‌شود) و در چند فایل دارد.
   node tools/css-depth.js --merge <پوشه‌های خروجی css-layers با کاما> [--cls ".btn"]
   بدون --cls: رتبهٔ کلاس‌ها؛ با --cls: تفکیک بر اساس زمینه (والد قبل از آن کلاس) برای همان کلاس. */
const fs = require('fs'), path = require('path');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const R = { acc: {}, meta: {} };
for (const d of (arg('--merge') || '').split(',').filter(Boolean)) { const f = path.join(path.resolve(d), 'css-layers-raw.json'); if (!fs.existsSync(f)) { continue; } const x = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k in x.acc) { const a = x.acc[k], m = R.acc[k]; if (!m) { R.acc[k] = a; R.meta[k] = x.meta[k]; } else { m.m += a.m; m.w += a.w; } } }
const subj = s => { const p = s.split(',')[0].trim().replace(/:where\([^)]*\)\s*/g, ''); const l = p.split(/[\s>+~]+/).filter(Boolean).pop() || p; return (l.match(/[.#][\w-]+/g) || [l.replace(/::?.*/, '')])[0]; };
const CLS = arg('--cls');
if (!CLS) {
  const C = {}; for (const k in R.acc) { const a = R.acc[k], m = R.meta[k]; if (!a.w || /katex|inline#/.test(m.f)) { continue; } const c = subj(m.s); const e = C[c] = C[c] || { r: new Set(), f: new Set() }; e.r.add(k.split('|')[0]); e.f.add(m.f.split('/').pop()); }
  const rows = Object.entries(C).map(([c, e]) => [c, e.r.size, e.f.size]).sort((a, b) => b[1] - a[1]); console.log('کلاس | قاعدهٔ زنده | فایل'); rows.slice(0, 25).forEach(r => console.log(r.join(' | ')));
} else {
  const ctx = s => { const p = s.split(',')[0].trim().replace(/:where\([^)]*\)\s*/g, ''); const parts = p.split(/[\s>+~]+/).filter(Boolean); const i = parts.findIndex(x => x.includes(CLS)); const pre = parts.slice(0, Math.max(i, 0)).map(x => (x.match(/[.#][\w-]+/g) || [])[0]).filter(Boolean).filter(x => !/^#p-/.test(x)); return pre.length ? pre.slice(-1)[0] : '(مستقیم)'; };
  const G = {}, seen = new Set(); for (const k in R.acc) { const a = R.acc[k], m = R.meta[k]; if (!a.w || !m.s.includes(CLS) || /katex/.test(m.f)) { continue; } const rule = k.split('|')[0]; if (seen.has(rule)) { continue; } seen.add(rule); const c = ctx(m.s); const e = G[c] = G[c] || { n: 0, f: new Set() }; e.n++; e.f.add(m.f.split('/').pop()); }
  console.log(`قاعدهٔ زندهٔ ${CLS}: ${seen.size}`); Object.entries(G).sort((a, b) => b[1].n - a[1].n).slice(0, 20).forEach(([c, e]) => console.log(c.padEnd(20), e.n, 'قاعده |', [...e.f].slice(0, 6).join(',')));
}
