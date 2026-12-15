/* اعمال امن نامزدهای css-layers روی «یک کپی» از پروژه (فایل‌های --root را عوض نمی‌کند)
   node tools/css-layers-apply.js --root <قدیم> --to <پوشهٔ جدید> --cand css-layers-candidates.json --scope courses/lessons/ch1/ [--dry]
   فقط قاعده‌هایی که همهٔ نامزدهایشان «بدون شرط حالت» است؛ ویژگی‌ها فقط وقتی حذف می‌شوند که همهٔ longhandهای مؤثرشان نامزد باشد.
   جفتِ «بی‌اثر/تکراریِ هم‌مقدار» هیچ‌وقت هر دو حذف نمی‌شوند. */
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const { items } = require('./css-parse-lite.js');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), TO = path.resolve(arg('--to')), SCOPE = arg('--scope') || '', DRY = process.argv.includes('--dry');
const C = JSON.parse(fs.readFileSync(path.resolve(arg('--cand')), 'utf8'));
const norm = s => s.replace(/\s+/g, '').replace(/["']/g, '"');
function parseDecls(src, from, to) {
  const out = []; let i = from;
  while (i < to) {
    while (i < to && /\s/.test(src[i])) { i++; }
    if (src[i] === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (i >= to) { break; }
    const st = i; let p = 0, q = null;
    for (; i < to; i++) { const c = src[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 1; continue; } if (c === '(') { p++; } else if (c === ')') { p--; } else if (c === ';' && p === 0) { break; } }
    const end = i < to ? i + 1 : to, txt = src.slice(st, i < to ? i : to), ci = txt.indexOf(':'); i = end;
    if (ci > 0) { const v = txt.slice(ci + 1).replace(/\/\*[\s\S]*?\*\//g, '').trim(); out.push({ st, end, name: txt.slice(0, ci).trim().toLowerCase(), value: v.replace(/\s*!important\s*$/i, ''), imp: /!important\s*$/i.test(v) }); }
  }
  return out;
}
(async () => {
  /* ۱) مجموعهٔ حذف */
  const inScope = x => x.f.startsWith(SCOPE) || x.f === SCOPE;
  const all = C.dead.concat(C.dup).filter(inScope);
  const ruleOf = k => k.split('|')[0];
  const riskyRules = new Set(all.filter(x => x.risky).map(x => ruleOf(x.k)));
  const dead = C.dead.filter(x => inScope(x) && !riskyRules.has(ruleOf(x.k))), dup = C.dup.filter(x => inScope(x) && !riskyRules.has(ruleOf(x.k)));
  const S = new Set(dead.map(x => x.k)); let blocked = 0;
  for (const x of dup) { if (Object.keys(x.dupBy).some(y => S.has(y))) { blocked++; continue; } S.add(x.k); }
  /* ۲) باز کردن shorthandها با خودِ مرورگر */
  const b = await pw.chromium.launch(); const pg = await b.newPage();
  const files = {}; for (const x of all) { (files[x.f] = files[x.f] || []).push(x); }
  const stat = { removed: 0, partial: 0, rulesGone: 0, mismatch: 0, filesChanged: 0, bytesBefore: 0, bytesAfter: 0, decls: [] };
  for (const f of Object.keys(files).sort()) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); const tree = items(src);
    const rkeys = new Map(); for (const x of files[f]) { const r = ruleOf(x.k); if (!rkeys.has(r)) { rkeys.set(r, { sel: x.s, props: new Set() }); } if (S.has(x.k)) { rkeys.get(r).props.add(x.p); } }
    const edits = [];  /* [start,end] */
    for (const [r, info] of rkeys) {
      const idx = r.split('#')[1].split('.').map(Number); let lst = tree, it = null;
      for (const n of idx) { it = lst.filter(z => z.type !== 'comment')[n]; if (!it) { break; } lst = it.children || []; }
      if (!it || it.type !== 'rule' || norm(it.prelude) !== norm(info.sel)) { stat.mismatch++; console.log('  ؟ عدم تطابق قاعده:', f, r, info.sel.slice(0, 60)); continue; }
      if (!info.props.size) { continue; }
      const ds = parseDecls(src, it.bodyStart, it.bodyEnd);
      const L = await pg.evaluate(arr => arr.map(([n, v]) => { if (n.startsWith('--')) { return [n]; } const t = document.createElement('div').style; t.cssText = n + ':' + v; return Array.from(t); }), ds.map(d => [d.name, d.value]));
      const rm = [];
      ds.forEach((d, i) => {
        const eff = L[i].filter(l => !ds.some((e, j) => j > i && L[j].includes(l) && (e.imp || !d.imp)));
        if (!eff.length) { return; }
        if (ds.some((e, h) => h < i && L[h].some(l => L[i].includes(l)))) { stat.partial++; return; }  /* حذفش اعلانِ زودتر در همان قاعده را آشکار می‌کند (مثل font:inherit; font-weight:bold) */
        if (eff.every(l => info.props.has(l))) { rm.push(i); stat.removed++; stat.decls.push(f.split('/').pop() + ' ｛' + info.sel.replace(/\s+/g, ' ').slice(0, 60) + '｝ ' + d.name); }
        else if (eff.some(l => info.props.has(l))) { stat.partial++; }
      });
      if (!rm.length) { continue; }
      if (rm.length === ds.length) { let s0 = it.start, e0 = it.end; while (s0 > 0 && /[ \t]/.test(src[s0 - 1])) { s0--; } if (src[e0] === '\n') { e0++; } edits.push([s0, e0]); stat.rulesGone++; continue; }
      for (const i of rm) {
        const d = ds[i]; let s0 = d.st, e0 = d.end, a = s0, c = e0;
        while (a > 0 && /[ \t]/.test(src[a - 1])) { a--; } while (c < src.length && /[ \t]/.test(src[c])) { c++; }
        if ((a === 0 || src[a - 1] === '\n') && (src[c] === '\n' || c >= src.length)) { s0 = a; e0 = c + 1; } else { while (e0 < src.length && src[e0] === ' ') { e0++; } }
        edits.push([s0, e0]);
      }
    }
    edits.sort((x, y) => y[0] - x[0]); let out = src; let last = Infinity;
    for (const [s0, e0] of edits) { if (e0 > last) { continue; } out = out.slice(0, s0) + out.slice(e0); last = s0; }
    stat.bytesBefore += Buffer.byteLength(src); stat.bytesAfter += Buffer.byteLength(out);
    if (out !== src) { stat.filesChanged++; if (!DRY) { const dest = path.join(TO, f); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, out); } }
  }
  await b.close();
  console.log(`حذف‌شده: ${stat.removed} اعلان | قاعدهٔ کاملاً حذف‌شده: ${stat.rulesGone} | shorthand جزئی (دست‌نخورده): ${stat.partial} | جفت‌های مسدود: ${blocked} | عدم تطابق: ${stat.mismatch} | فایل تغییرکرده: ${stat.filesChanged} | حجم ${stat.bytesBefore} ← ${stat.bytesAfter}`);
  fs.writeFileSync(path.join(path.dirname(path.resolve(arg('--cand'))), 'applied-' + (SCOPE.replace(/\W+/g, '_') || 'all') + '.txt'), stat.decls.join('\n'));
})();
