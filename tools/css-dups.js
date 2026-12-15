/* تحلیل ایستا: «همان انتخابگر در چند فایل» (بدون اجرای مرورگر؛ فایل‌ها را نمی‌نویسد)
   انتخابگرها بعد از حذف :where(#p-ID,...) و فاصله‌ها نرمال می‌شوند. برای هر انتخابگر که در ≥۲ فایل (و ≥۲ قاعده) آمده، هر ویژگی را با مقدارش در هر فایل نشان می‌دهد:
   «هم‌مقدار» = همان مقدار در چند فایل (کاندیدای یک‌بار‌نویسی در فایل مشترک)، «متفاوت» = تصمیم ظاهری.
   node tools/css-dups.js [--root R] [--min N]   خروجی: css-dups-report.txt و css-dups.json در پوشهٔ tools/css-layers-out */
const fs = require('fs'), path = require('path');
const { items } = require('./css-parse-lite.js');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), MIN = +(arg('--min') || 2), OUT = path.join(__dirname, 'css-layers-out');
function splitDecls(body) { const out = []; let p = 0, st = 0, q = null; const push = s => { s = s.replace(/\/\*[\s\S]*?\*\//g, ''); const i = s.indexOf(':'); if (i > 0) { out.push([s.slice(0, i).trim().toLowerCase(), s.slice(i + 1).trim().replace(/\s+/g, ' ')]); } }; for (let i = 0; i < body.length; i++) { const c = body[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(') { p++; } else if (c === ')') { p--; } else if (c === ';' && p === 0) { push(body.slice(st, i)); st = i + 1; } } push(body.slice(st)); return out.filter(x => x[0]); }
const files = ['courses/lesson-base.css', 'courses/course.css', 'shared/ui/lessonkit.css'];
const ld = path.join(ROOT, 'courses', 'lessons'); for (const d of fs.readdirSync(ld).filter(x => /^ch\d+$/.test(x)).sort()) { for (const f of fs.readdirSync(path.join(ld, d)).filter(x => x.endsWith('.css')).sort()) { files.push('courses/lessons/' + d + '/' + f); } }
const S = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const rec = (its, md) => its.forEach(it => {
    if (it.type === 'rule') {
      const sel = it.prelude.replace(/\s+/g, ' ').trim(); const norm = md + sel.replace(/:where\(\s*#p-[A-Z0-9#,\s\-p]*\)\s*/g, '').replace(/\s+/g, ' ').trim();
      const scope = (sel.match(/:where\(\s*(#p-[A-Z0-9#,\s\-p]*)\)/) || [, 'همه'])[1].replace(/#p-/g, '').replace(/\s/g, '');
      const decl = new Map(); splitDecls(src.slice(it.bodyStart, it.bodyEnd)).forEach(([n, v]) => decl.set(n, v));
      if (!S.has(norm)) { S.set(norm, []); } S.get(norm).push({ f, scope, decl });
    } else if (it.type === 'at' && it.children) { rec(it.children, '@' + it.prelude.replace(/\s+/g, ' ').trim() + ' '); }
  });
  rec(items(src), '');
}
const res = [];
for (const [sel, rs] of S) {
  const fs_ = new Set(rs.map(r => r.f)); if (fs_.size < 2 || /:hover|:active|:focus|:disabled/.test(sel)) { continue; }
  const props = new Map(); for (const r of rs) for (const [n, v] of r.decl) { if (!props.has(n)) { props.set(n, []); } props.get(n).push({ f: r.f, scope: r.scope, v }); }
  const same = [], diff = [];
  for (const [n, a] of props) { const files = new Set(a.map(x => x.f)); if (files.size < 2) { continue; } const vals = new Set(a.map(x => x.v)); (vals.size === 1 ? same : diff).push({ n, a }); }
  if (same.length + diff.length >= MIN) { res.push({ sel, files: [...fs_], same, diff }); }
}
res.sort((a, b) => (b.same.length + b.diff.length) - (a.same.length + a.diff.length));
fs.mkdirSync(OUT, { recursive: true });
const L = [`# تکرار یک انتخابگر در چند فایل: ${res.length} انتخابگر | ویژگی‌های هم‌مقدار: ${res.reduce((s, r) => s + r.same.length, 0)} | متفاوت: ${res.reduce((s, r) => s + r.diff.length, 0)}`];
for (const r of res) { L.push('\n== ' + r.sel.slice(0, 100) + '   [' + r.files.map(f => f.split('/').pop()).join(', ') + ']'); r.same.forEach(x => L.push('   هم‌مقدار  ' + x.n + ': ' + x.a[0].v.slice(0, 50) + '   در ' + [...new Set(x.a.map(y => y.f.split('/').pop() + (y.scope === 'همه' ? '' : '(' + y.scope + ')')))].join(' + '))); r.diff.forEach(x => L.push('   متفاوت    ' + x.n + ': ' + x.a.map(y => y.f.split('/').pop() + '=' + y.v.slice(0, 22)).join(' | '))); }
fs.writeFileSync(path.join(OUT, 'css-dups-report.txt'), L.join('\n')); fs.writeFileSync(path.join(OUT, 'css-dups.json'), JSON.stringify(res));
console.log(L[0]); res.slice(0, 12).forEach(r => console.log(`  ${(r.same.length + r.diff.length)}\t(${r.same.length} هم‌مقدار)\t${r.sel.slice(0, 60)}`));
