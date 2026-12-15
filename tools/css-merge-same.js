/* ادغام قاعده‌های هم‌بدنه در یک فایل: قاعده‌هایی که فهرست اعلان‌هایشان (با ترتیب) دقیقاً یکی است، یک قاعده با فهرست انتخابگر می‌شوند.
   قاعده‌ها در محل اولین قاعده می‌مانند؛ قاعدهٔ بعدی فقط وقتی ادغام می‌شود که بین دو قاعده هیچ قاعدهٔ دیگری (حتی داخل @media) ویژگی‌ای از «همان خانواده»
   (padding*, margin*, border*, font*, ...) را تعریف نکند، تا ترتیب cascade عوض نشود. انتخابگرهای دارای pseudo‌ی پیشوندی (::-webkit-، ::-moz- و ...) ادغام نمی‌شوند
   (یک انتخابگر نامعتبر کل فهرست را باطل می‌کند). فقط قاعده‌های بالاترین سطح (بیرون از @media). روی --root می‌نویسد؛ روی کپی اجرا شود.
   node tools/css-merge-same.js --root <پروژه> [--dry] */
const fs = require('fs'), path = require('path');
const { items } = require('./css-parse-lite.js');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root')), DRY = process.argv.includes('--dry');
const files = ['courses/lesson-base.css', 'courses/course.css', 'shared/ui/lessonkit.css'];
const ld = path.join(ROOT, 'courses/lessons'); for (const d of fs.readdirSync(ld).filter(x => /^ch\d+$/.test(x)).sort()) { for (const f of fs.readdirSync(path.join(ld, d)).filter(x => x.endsWith('.css')).sort()) { files.push('courses/lessons/' + d + '/' + f); } }
const decls = body => { const out = []; let p = 0, st = 0, q = null; const push = s => { s = s.replace(/\/\*[\s\S]*?\*\//g, ''); const i = s.indexOf(':'); if (i > 0) { out.push([s.slice(0, i).trim().toLowerCase(), s.slice(i + 1).trim().replace(/\s+/g, ' ')]); } }; for (let i = 0; i < body.length; i++) { const c = body[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(') { p++; } else if (c === ')') { p--; } else if (c === ';' && p === 0) { push(body.slice(st, i)); st = i + 1; } } push(body.slice(st)); return out.filter(x => x[0]); };
const fam = n => n.startsWith('--') ? n : n.split('-')[0];
let totalMerged = 0, totalFiles = 0; const rep = [];
for (const f of files) {
  const fp = path.join(ROOT, f); let src = fs.readFileSync(fp, 'utf8'); const its = items(src);
  const flat = [];   /* همهٔ قاعده‌ها به ترتیب (با فرزندهای @media) */
  const walk = (list, top) => list.forEach(it => { if (it.type === 'rule') { flat.push({ it, top, fams: new Set(decls(src.slice(it.bodyStart, it.bodyEnd)).map(d => fam(d[0]))) }); } else if (it.type === 'at' && it.children) { walk(it.children, false); } });
  walk(its, true);
  const tops = flat.filter(x => x.top && !/::-|:-(webkit|moz|ms)-|^@/.test(x.it.prelude) && x.fams.size);
  const groups = new Map();
  for (const x of tops) { const key = decls(src.slice(x.it.bodyStart, x.it.bodyEnd)).map(d => d.join(':')).join(';'); if (!groups.has(key)) { groups.set(key, []); } groups.get(key).push(x); }
  const edits = []; let merged = 0;
  for (const [, g] of groups) {
    if (g.length < 2) { continue; }
    let anchor = g[0], sels = [anchor.it.prelude.trim()], gone = [];
    const flush = () => { if (gone.length) { edits.push({ kind: 'sel', it: anchor.it, text: [...new Set(sels.join(',\n').split(/,\n/))].join(',\n') }); gone.forEach(r => edits.push({ kind: 'del', it: r.it })); merged += gone.length; } };
    for (let k = 1; k < g.length; k++) {
      const r = g[k]; const fa = anchor.fams;
      const conflict = flat.some(o => o !== anchor && o !== r && o.it.start > anchor.it.start && o.it.start < r.it.start && !gone.includes(o) && [...o.fams].some(x => fa.has(x) || x === 'all'));
      if (!conflict) { sels.push(r.it.prelude.trim()); gone.push(r); } else { flush(); anchor = r; sels = [r.it.prelude.trim()]; gone = []; }
    }
    flush();
  }
  if (!edits.length) { continue; }
  const E = []; for (const e of edits) { if (e.kind === 'sel') { E.push([e.it.start, e.it.bodyStart - 1, e.text + ' ']); } else { let s0 = e.it.start, e0 = e.it.end; while (s0 > 0 && /[ \t]/.test(src[s0 - 1])) { s0--; } while (src[e0] === '\n' || src[e0] === '\r') { e0++; if (src[e0 - 1] === '\n' && src[e0] !== '\n') { break; } } E.push([s0, e0, '']); } }
  E.sort((a, b) => b[0] - a[0]); let out = src, last = Infinity; for (const [s0, e0, t] of E) { if (e0 > last) { continue; } out = out.slice(0, s0) + t + out.slice(e0); last = s0; }
  totalMerged += merged; totalFiles++; rep.push(f.split('/').pop() + ':' + merged);
  if (!DRY) { fs.writeFileSync(fp, out); }
}
console.log(`قاعدهٔ ادغام‌شده: ${totalMerged} در ${totalFiles} فایل${DRY ? ' (dry)' : ''}\n  ` + rep.join('  '));
