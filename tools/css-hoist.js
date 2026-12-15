/* یک‌بار‌نویسی ویژگی‌های هم‌مقدارِ یک انتخابگر که در چند فایل فصل/درس تکرار شده (خروجی css-dups.js)
   هر ویژگی از قاعده‌های منبع حذف و در یک قاعدهٔ  :where(#p-A,#p-B,...) انتخابگر  در انتهای courses/lesson-base.css نوشته می‌شود؛
   فهرست درس‌ها = اجتماع درس‌هایی که قاعده‌های منبع الان به آن‌ها می‌رسند (قاعدهٔ بدون scope در chN.css = همهٔ درس‌های آن فصل).
   node tools/css-hoist.js --root <پروژه> [--only ".nleq i,.chips"] [--dry]    (روی همان --root می‌نویسد؛ روی کپی اجرا شود) */
const fs = require('fs'), path = require('path');
const { items } = require('./css-parse-lite.js');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root')), DRY = process.argv.includes('--dry'), ONLY = arg('--only') ? arg('--only').split('|') : null;
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'css-layers-out', 'css-dups.json'), 'utf8'));
const SKIP = new Set(['.wf', '.sgnrow .btn.right', '.sgnrow .btn.wrong', '.lv .arc', '.lv.lo .hit']);
const lessonsOf = ch => fs.readdirSync(path.join(ROOT, 'courses/lessons', ch)).filter(x => x.endsWith('.js')).map(x => x.replace('.js', ''));
const norm = s => s.replace(/\s+/g, ' ').replace(/:where\(\s*#p-[A-Z0-9#,\s\-p]*\)\s*/g, '').trim();
function parseDecls(src, from, to) { const out = []; let i = from; while (i < to) { while (i < to && /\s/.test(src[i])) { i++; } if (src[i] === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; } if (i >= to) { break; } const st = i; let p = 0, q = null; for (; i < to; i++) { const c = src[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(') { p++; } else if (c === ')') { p--; } else if (c === ';' && p === 0) { break; } } const end = i < to ? i + 1 : to, txt = src.slice(st, i < to ? i : to), ci = txt.indexOf(':'); i = end; if (ci > 0) { out.push({ st, end, name: txt.slice(0, ci).trim().toLowerCase(), value: txt.slice(ci + 1).trim().replace(/\s+/g, ' ') }); } } return out; }
const plan = new Map();   /* selector → {props: Map(name→value), ids:Set, srcs:Set(file)} */
for (const g of D) {
  if (SKIP.has(g.sel) || g.sel.startsWith('@') || (ONLY && !ONLY.includes(g.sel))) { continue; }
  for (const x of g.same) {
    const ent = x.a.filter(y => y.f !== 'courses/lesson-base.css' && y.f !== 'shared/ui/lessonkit.css'); if (new Set(ent.map(y => y.f)).size < 2) { continue; }
    if (x.a.some(y => y.f === 'courses/lesson-base.css' || y.f === 'shared/ui/lessonkit.css')) { continue; }
    let P = plan.get(g.sel); if (!P) { P = { props: new Map(), ids: new Set(), srcs: new Set() }; plan.set(g.sel, P); }
    P.props.set(x.x || x.n, x.a[0].v);
    for (const y of ent) { P.srcs.add(y.f); const ch = y.f.match(/lessons\/(ch\d+)\//)[1]; if (y.scope === 'همه') { lessonsOf(ch).forEach(i => P.ids.add(i)); } else { y.scope.split(',').forEach(i => P.ids.add(i)); } }
  }
}
let removed = 0; const rules = [];
for (const [sel, P] of plan) {
  for (const f of P.srcs) {
    const fp = path.join(ROOT, f); let src = fs.readFileSync(fp, 'utf8'); const edits = [];
    const rec = (its) => its.forEach(it => { if (it.type !== 'rule') { return; } if (norm(it.prelude) !== sel) { return; }
      const ds = parseDecls(src, it.bodyStart, it.bodyEnd), rm = ds.filter(d => P.props.has(d.name) && d.value === P.props.get(d.name)); if (!rm.length) { return; }
      if (rm.length === ds.length) { let s0 = it.start, e0 = it.end; while (s0 > 0 && /[ \t]/.test(src[s0 - 1])) { s0--; } if (src[e0] === '\n') { e0++; } edits.push([s0, e0]); }
      else { for (const d of rm) { let s0 = d.st, e0 = d.end, a = s0, c = e0; while (a > 0 && /[ \t]/.test(src[a - 1])) { a--; } while (c < src.length && /[ \t]/.test(src[c])) { c++; } if ((a === 0 || src[a - 1] === '\n') && (src[c] === '\n' || c >= src.length)) { s0 = a; e0 = c + 1; } else { while (e0 < src.length && src[e0] === ' ') { e0++; } } edits.push([s0, e0]); } }
      removed += rm.length; });
    rec(items(src)); edits.sort((a, b) => b[0] - a[0]); let last = Infinity; for (const [s0, e0] of edits) { if (e0 > last) { continue; } src = src.slice(0, s0) + src.slice(e0); last = s0; }
    if (!DRY) { fs.writeFileSync(fp, src); }
  }
  rules.push(`:where(${[...P.ids].sort().map(i => '#p-' + i).join(',')}) ${sel} {\n  ${[...P.props].map(([n, v]) => n + ': ' + v).join(';\n  ')}\n}\n`);
}
const lb = path.join(ROOT, 'courses/lesson-base.css'); let add = '\n/* ── مشترک بین فصل‌ها (از ch1/ch7 و ... بالا آمده؛ هر ویژگی یک‌بار) ── */\n' + rules.join('\n');
if (!DRY) { fs.appendFileSync(lb, add); }
console.log(`انتخابگر: ${plan.size} | اعلان حذف‌شده از فایل‌های منبع: ${removed} | قاعدهٔ تازه در lesson-base: ${rules.length}${DRY ? ' (dry)' : ''}`); [...plan].forEach(([s, P]) => console.log('  ', s.padEnd(34), [...P.props.keys()].length, 'ویژگی |', [...P.ids].sort().join(',')));
