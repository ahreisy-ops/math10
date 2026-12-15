/* تشخیص لایه‌های تکراری/بی‌اثر در CSS درس‌ها (فقط می‌خواند؛ هیچ فایلی را عوض نمی‌کند) — نیاز به Playwright
   برای هر درس (و صفحهٔ فصل) در حالت‌های مختلف (۰/۳/۲۱/۸۰ کلیک و عرض‌های ۶۳۰/۴۷۰/۳۹۰/۳۶۰)، برای هر عنصر (و ::before/::after)
   همهٔ اعلان‌های منطبق (قاعده×ویژگی) را با specificity و ترتیب cascade می‌سنجد و گزارش می‌دهد:
     الف) «بی‌اثر» (dead): اعلانی که در همهٔ حالت‌ها و برای همهٔ عنصرهای منطبق، اعلان دیگری آن را می‌پوشاند.
     ب) «تکراری» (dup): اعلانی که برنده است ولی اعلان بعدی‌اش در cascade دقیقاً همان مقدار را دارد (حذفش چیزی را عوض نمی‌کند).
     ج) «تقریباً کپی» (static): قاعده‌های هم‌انتخابگر (بعد از حذف :where(#p-ID)) در فایل‌های مختلف یک فصل با ≥۸۰٪ ویژگی مشترک.
   اعلان = (قاعده، ویژگیِ longhand)؛ shorthandها به longhand باز می‌شوند.
   محافظه‌کاری: قاعده‌های دارای :hover/:active/:focus* هرگز «پوشانندهٔ قطعی» حساب نمی‌شوند و فقط به‌عنوان مانعِ احتمالی می‌آیند؛
   خودِ آن‌ها هم تحلیل نمی‌شوند. نتیجه «نامزد حذف» است؛ تأیید نهایی با test-style --root قدیم --vs جدید.
   استفاده:  node tools/css-layers.js [--root R] [--ch 1,3] [--only N07,N08] [--full] [--out پوشه] [--no-static] [--static-only] */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست'); process.exit(2); } }
async function launchBrowser(pw) {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), OUT = path.resolve(arg('--out') || path.join(__dirname, 'css-layers-out'));
const CHS = arg('--ch') ? arg('--ch').split(',').map(Number) : null, ONLY = arg('--only') ? arg('--only').split(',') : null, FULL = process.argv.includes('--full');
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const serve = root => http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });

/* ---------- بخش مرورگر ---------- */
function BROWSER() {
  const acc = new Map(), meta = new Map(), partsCache = new Map(), longCache = new Map();
  const splitTop = s => { const out = []; let p = 0, st = 0, q = null; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(' || c === '[') { p++; } else if (c === ')' || c === ']') { p--; } else if (c === ',' && p === 0) { out.push(s.slice(st, i)); st = i + 1; } } out.push(s.slice(st)); return out.map(x => x.trim()).filter(Boolean); };
  const cmpA = (x, y) => { for (let i = 0; i < x.length; i++) { if (x[i] !== y[i]) { return x[i] < y[i] ? -1 : 1; } } return 0; };
  const spec = s => {
    let a = 0, b = 0, c = 0, i = 0; const n = s.length;
    const args = from => { let d = 0, j = from; for (; j < n; j++) { const ch = s[j]; if (ch === '"' || ch === "'") { const q = ch; j++; while (j < n && s[j] !== q) { if (s[j] === '\\') { j++; } j++; } continue; } if (ch === '(') { d++; } else if (ch === ')') { d--; if (d === 0) { break; } } } return [s.slice(from + 1, j), j + 1]; };
    while (i < n) {
      const ch = s[i];
      if (ch === '#') { a++; i++; while (i < n && /[\w-]/.test(s[i])) { i++; } }
      else if (ch === '.') { b++; i++; while (i < n && /[\w-]/.test(s[i])) { i++; } }
      else if (ch === '[') { b++; let d = 0; for (; i < n; i++) { if (s[i] === '[') { d++; } else if (s[i] === ']') { d--; if (d === 0) { i++; break; } } } }
      else if (ch === ':') {
        if (s[i + 1] === ':') { c++; i += 2; while (i < n && /[\w-]/.test(s[i])) { i++; } if (s[i] === '(') { i = args(i)[1]; } }
        else {
          i++; let nm = ''; while (i < n && /[\w-]/.test(s[i])) { nm += s[i++]; } nm = nm.toLowerCase();
          if (s[i] === '(') {
            const [t, e] = args(i); i = e;
            if (nm === 'where') { /* صفر */ }
            else if (nm === 'is' || nm === 'not' || nm === 'matches' || nm === '-webkit-any' || nm === 'has') { let m = [0, 0, 0]; for (const p of splitTop(t)) { const r = spec(p); if (cmpA(r, m) > 0) { m = r; } } a += m[0]; b += m[1]; c += m[2]; }
            else { b++; }
          } else if (nm === 'before' || nm === 'after' || nm === 'first-line' || nm === 'first-letter') { c++; } else { b++; }
        }
      }
      else if (/[a-zA-Z_]/.test(ch)) { c++; while (i < n && /[\w-]/.test(s[i])) { i++; } }
      else { i++; }
    }
    return [a, b, c];
  };
  const PE = /(::?(?:before|after|first-line|first-letter)|::[\w-]+(?:\([^)]*\))?)$/, STATE = '(?:hover|active|focus-visible|focus-within|focus|target)';
  const RE_NOT = new RegExp(':not\\(\\s*:' + STATE + '(?![\\w-])\\s*\\)', 'g'), RE_ST = new RegExp(':' + STATE + '(?![\\w-])', 'g');
  const getParts = text => {
    let r = partsCache.get(text); if (r) { return r; }
    r = splitTop(text).map(sel => {
      let base = sel, pe = ''; const m = PE.exec(sel); if (m) { pe = m[1].replace(/^:(?!:)/, '::'); base = sel.slice(0, m.index) || '*'; }
      const st = base.replace(RE_NOT, ':not(.__nv)').replace(RE_ST, ':not(.__nv)');
      return { sel, pe, mSel: st, state: st !== base, sp: spec(sel) };
    });
    partsCache.set(text, r); return r;
  };
  const sheetId = sh => { if (sh.href) { try { return new URL(sh.href).pathname.replace(/^\//, ''); } catch (e) { return sh.href; } } const all = [...document.styleSheets].filter(x => !x.href); return 'inline#' + all.indexOf(sh); };
  const walk = (rules, sid, si, p0, ctx, out, cnt) => {
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i], p = p0 + (p0 ? '.' : '') + i;
      if (r.type === 1) { out.push({ r, key: sid + '#' + p, si, ord: cnt.n++, media: ctx }); }
      else if (r.type === 4) { let ok = false; try { ok = matchMedia(r.conditionText || r.media.mediaText).matches; } catch (e) { /* */ } if (ok) { walk(r.cssRules, sid, si, p, ctx + '@media ' + (r.conditionText || r.media.mediaText) + ' ', out, cnt); } }
      else if (r.type === 12) { let ok = false; try { ok = CSS.supports(r.conditionText); } catch (e) { /* */ } if (ok) { walk(r.cssRules, sid, si, p, ctx + '@supports ', out, cnt); } }
    }
  };
  const get = k => { let a = acc.get(k); if (!a) { a = { m: 0, w: 0, ov: 0, ovEq: 0, dup: 0, nodup: 0, by: {}, dupBy: {} }; acc.set(k, a); } return a; };
  window.__L = {
    collect(rootSel) {
      const root = rootSel === 'body' ? document.body : document.querySelector(rootSel); if (!root) { return 0; }
      const rules = []; [...document.styleSheets].forEach((sh, si) => { let cr; try { cr = sh.cssRules; } catch (e) { return; } walk(cr, sheetId(sh), si, '', '', rules, { n: 0 }); });
      const M = new Map();
      const push = (el, pe, prop, it) => { let pm = M.get(el); if (!pm) { pm = new Map(); M.set(el, pm); } let pp = pm.get(pe); if (!pp) { pp = new Map(); pm.set(pe, pp); } let a = pp.get(prop); if (!a) { a = []; pp.set(prop, a); } a.push(it); };
      for (const e of rules) {
        const st = e.r.style; if (!st.length) { continue; }
        const props = []; for (let k = 0; k < st.length; k++) { const nm = st[k]; props.push([nm, st.getPropertyValue(nm), st.getPropertyPriority(nm) === 'important', k]); }
        for (const pr of props) { const k2 = e.key + '|' + pr[0]; if (!meta.has(k2)) { meta.set(k2, { f: e.key.split('#')[0], s: e.r.selectorText, p: pr[0], v: pr[1], i: pr[2], md: e.media }); } }
        for (const part of getParts(e.r.selectorText)) {
          let list; try { list = [...root.querySelectorAll(part.mSel)]; if (root.matches(part.mSel)) { list.unshift(root); } } catch (err) { continue; }
          for (const el of list) { for (const pr of props) { push(el, part.pe, pr[0], { key: e.key + '|' + pr[0], prec: [pr[2] ? 2 : 0, part.sp[0], part.sp[1], part.sp[2], e.si, e.ord, pr[3]], val: pr[1] === '' ? '?' + e.key + pr[0] : pr[1], imp: pr[2], maybe: part.state }); } }
        }
      }
      let n = 0;
      for (const [el, pm] of M) for (const [pe, pp] of pm) {
        if (pe === '' && el.style && el.style.length) { for (let k = 0; k < el.style.length; k++) { const nm = el.style[k]; let a = pp.get(nm); if (!a) { a = []; pp.set(nm, a); } a.push({ key: '(inline)', prec: [el.style.getPropertyPriority(nm) === 'important' ? 3 : 1, 99, 99, 99, 0, 0, 0], val: el.style.getPropertyValue(nm), imp: false, maybe: false }); } }
        for (const [prop, items] of pp) {
          items.sort((x, y) => cmpA(y.prec, x.prec));
          const seen = new Set(), L = []; for (const it of items) { const kk = it.key + (it.maybe ? 'm' : 'd'); if (!seen.has(kk)) { seen.add(kk); L.push(it); } }
          for (let k = 0; k < L.length; k++) {
            const D = L[k]; if (D.maybe || D.key === '(inline)') { continue; }
            const a = get(D.key); a.m++; n++;
            let ov = null; for (let j = 0; j < k; j++) { const X = L[j]; if (!X.maybe && X.key !== D.key) { ov = X; break; } }
            if (ov) { a.ov++; a.by[ov.key] = (a.by[ov.key] || 0) + 1; if (ov.val === D.val && ov.imp === D.imp) { a.ovEq++; } }
            else { a.w++; const nx = L[k + 1]; if (nx && !nx.maybe && nx.key !== D.key && nx.key !== '(inline)' && nx.val === D.val && nx.imp === D.imp) { a.dup++; a.dupBy[nx.key] = (a.dupBy[nx.key] || 0) + 1; } else { a.nodup++; } }
          }
        }
      }
      return n;
    },
    dump() { const o = {}; for (const [k, a] of acc) { if (a.m) { o[k] = a; } } const mt = {}; for (const k in o) { mt[k] = meta.get(k); } return { acc: o, meta: mt }; }
  };
}

/* ---------- تحلیل ایستا: قاعده‌های تقریباً کپی ---------- */
function staticNearCopy() {
  const { items } = require('./css-parse-lite.js');
  const out = [];
  const lroot = path.join(ROOT, 'courses', 'lessons');
  for (const chd of fs.readdirSync(lroot).filter(d => /^ch\d+$/.test(d)).sort()) {
    const ch = +chd.slice(2); if (CHS && !CHS.includes(ch)) { continue; }
    const files = fs.readdirSync(path.join(lroot, chd)).filter(f => f.endsWith('.css'));
    const rules = [];
    for (const f of files) {
      const src = fs.readFileSync(path.join(lroot, chd, f), 'utf8');
      const rec = (its, md) => its.forEach(it => {
        if (it.type === 'rule') {
          const sel = it.prelude.replace(/\s+/g, ' ').trim(), body = src.slice(it.bodyStart, it.bodyEnd);
          const norm = sel.replace(/:where\(\s*#p-[A-Z0-9#,\s\-p]*\)/g, '').replace(/\s+/g, ' ').trim();
          const decl = new Map(); splitDecls(body).forEach(([n, v]) => decl.set(n, v));
          rules.push({ f, sel, norm: md + norm, decl, scoped: /:where\(\s*#p-/.test(sel) });
        } else if (it.type === 'at' && it.children) { rec(it.children, '@' + it.prelude.replace(/\s+/g, ' ').trim() + ' '); }
      });
      rec(items(src), '');
    }
    const g = new Map(); rules.forEach(r => { if (!g.has(r.norm)) { g.set(r.norm, []); } g.get(r.norm).push(r); });
    for (const [norm, rs] of g) {
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const A = rs[i], B = rs[j]; if (A.f === B.f) { continue; }
        const names = new Set([...A.decl.keys(), ...B.decl.keys()]); let same = 0, diff = [];
        for (const n of names) { const a = A.decl.get(n), b = B.decl.get(n); if (a !== undefined && a === b) { same++; } else if (a !== undefined && b !== undefined) { diff.push(n); } }
        const ratio = same / names.size; if (ratio >= 0.8 && names.size >= 2) { out.push({ ch, norm, a: A.f, b: B.f, same, total: names.size, ratio: +ratio.toFixed(2), diff, aSel: A.sel, bSel: B.sel }); }
      }
    }
  }
  return out;
}
function splitDecls(body) {
  const out = []; let p = 0, st = 0, q = null; const push = s => { const i = s.indexOf(':'); if (i > 0) { out.push([s.slice(0, i).trim().toLowerCase(), s.slice(i + 1).trim().replace(/\s+/g, ' ')]); } };
  for (let i = 0; i < body.length; i++) { const c = body[i]; if (q) { if (c === '\\') { i++; } else if (c === q) { q = null; } continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(') { p++; } else if (c === ')') { p--; } else if (c === ';' && p === 0) { push(body.slice(st, i)); st = i + 1; } }
  push(body.slice(st)); return out.filter(x => x[0]);
}

/* ---------- اجرا ---------- */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const merged = { acc: {}, meta: {} };
  if (!process.argv.includes('--static-only')) {
    const b = await launchBrowser(pw), srv = serve(ROOT); await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
    const errs = [], STEPS = FULL ? [1, 3, 8, 21, 55, 80] : [3, 21, 80], WIDTHS = [630, 470, 390, 360];
    for (let ch = 1; ch <= REG.count; ch++) {
      if (CHS && !CHS.includes(ch)) { continue; }
      const p = await b.newPage({ viewport: { width: 900, height: 1000 } });
      p.on('pageerror', e => errs.push('فصل ' + ch + ': ' + String(e).slice(0, 100)));
      await p.addInitScript(() => { window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; window.__seed(4242); });
      await p.addInitScript(BROWSER);
      await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(900);
      const col = sel => p.evaluate(s => window.__L.collect(s), sel);
      const wid = async (sel, list) => { for (const w of list) { await p.setViewportSize({ width: w, height: 1000 }); await p.waitForTimeout(450); await col(sel); } await p.setViewportSize({ width: 900, height: 1000 }); await p.waitForTimeout(150); };
      await col('body'); await wid('body', WIDTHS);
      const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).filter(x => !ONLY || ONLY.includes(x) || ONLY.includes(x.replace(/^sk-/, '')));
      for (const id of ids) {
        await p.evaluate(() => window.__seed(4242));
        await p.evaluate(id => { const bt = document.getElementById(id).querySelector('button'); if (bt) { bt.click(); } }, id); await p.waitForTimeout(700);
        const sel = '#' + id; await col(sel); await p.mouse.move(0, 0);
        for (let s = 1; s <= 80; s++) {
          const ok = await p.evaluate(CLICK, id); if (!ok) { break; }
          if (STEPS.includes(s)) { await p.waitForTimeout(300); await col(sel); } else { await p.waitForTimeout(15); }
        }
        await wid(sel, WIDTHS);
        process.stdout.write(`  فصل ${ch}: ${id} ✓      \r`);
      }
      const d = await p.evaluate(() => window.__L.dump()); await p.close();
      mergeInto(merged, d);
      console.log(`  فصل ${ch} ✓ (${ids.length} درس)                    `);
    }
    await b.close(); srv.close();
    if (errs.length) { console.log('خطای JS:'); errs.slice(0, 6).forEach(e => console.log('  ✗', e)); }
    fs.writeFileSync(path.join(OUT, 'css-layers-raw.json'), JSON.stringify(merged));
  } else {
    const dirs = (arg('--merge') ? arg('--merge').split(',') : [OUT]).map(d => path.resolve(d));
    for (const d of dirs) { const f = path.join(d, 'css-layers-raw.json'); if (!fs.existsSync(f)) { continue; } mergeInto(merged, JSON.parse(fs.readFileSync(f, 'utf8'))); }
  }
  report(merged);
})();

function mergeInto(merged, d) {
  for (const k in d.acc) { const a = d.acc[k], m = merged.acc[k]; if (!m) { merged.acc[k] = a; merged.meta[k] = d.meta[k]; } else { for (const f of ['m', 'w', 'ov', 'ovEq', 'dup', 'nodup']) { m[f] += a[f]; } for (const f of ['by', 'dupBy']) { for (const x in a[f]) { m[f][x] = (m[f][x] || 0) + a[f][x]; } } } }
}
/* توکن‌های یک انتخابگر (کلاس/شناسه/صفت/pseudo/تگ) بدون محتوای :where(...) و شناسهٔ پنل #p-ID */
function toks(sel) {
  const t = new Set(); String(sel).replace(/:where\((?:[^()]|\([^()]*\))*\)/g, ' ').replace(/#p-[A-Z0-9]+/g, ' ').replace(/\[[^\]]*\]/g, m => { t.add(m); return ' '; })
    .replace(/(::?[\w-]+|[.#][\w-]+|(?:^|[\s>+~(,])[a-zA-Z][\w-]*)/g, m => { t.add(m.trim().replace(/^[>+~(,]\s*/, '')); return ' '; });
  t.delete(''); return t;
}
/* خطر «وابسته به حالت»: پوشانندهٔ (یا مقدار هم‌ارزِ) آن اعلان شرط اضافه‌ای دارد که انتخابگر خودِ اعلان ندارد (مثل .fb در برابر .fb.bad)؛
   پس ممکن است در حالتی که نمونه‌برداری نشده، اعلان زنده باشد. */
function partsOf(sel) {   /* انتخابگرهای جدا از هم، و آخرین compound هر کدام (خودِ عنصر، با pseudo-element) */
  const s = String(sel), parts = []; let p = 0, st = 0;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(' || c === '[') { p++; } else if (c === ')' || c === ']') { p--; } else if (c === ',' && p === 0) { parts.push(s.slice(st, i)); st = i + 1; } } parts.push(s.slice(st));
  return parts.map(part => { let q = 0, last = 0; for (let i = 0; i < part.length; i++) { const c = part[i]; if (c === '(' || c === '[') { q++; } else if (c === ')' || c === ']') { q--; } else if (q === 0 && /[\s>+~]/.test(c)) { last = i + 1; } } return toks(part.slice(last)); });
}
/* خطر «وابسته به حالت»: برای هر بخشِ انتخابگرِ اعلان باید یک بخش از انتخابگر پوشاننده باشد که شرط اضافه (کلاس/صفت/pseudo) نداشته باشد.
   (قبلاً کل فهرست انتخابگرها یک‌جا مقایسه می‌شد و مثلاً .a04-left-total در یک فهرست مشترک بی‌جهت خطر می‌ساخت) */
function stateRisk(R, k, map) {
  const Dp = partsOf(R.meta[k].s), bad = [];
  for (const x in map) { const m = R.meta[x]; if (!m) { continue; } const Xp = partsOf(m.s);
    for (const d of Dp) { if (!Xp.some(xp => [...xp].every(t => d.has(t)))) { const best = Xp.map(xp => [...xp].filter(t => !d.has(t))).sort((a, b) => a.length - b.length)[0] || []; bad.push(best.join(' ')); } } }
  return bad;
}

/* یک کلیکِ مرحلهٔ درس (همان منطق test-style) */
function CLICK(id) {
  const a = document.getElementById(id), q = sel => [...a.querySelectorAll(sel)].find(e => !e.disabled && e.offsetParent !== null);
  let el = q('button.opt:not(.right):not(.wrong)') || q('button[data-a]:not(.right):not(.wrong)');
  if (!el) { const inp = q('input.lk-num') || q('input.numin'); if (inp) { inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true })); el = q('[data-ck]') || q('[data-go]'); } }
  if (!el) { el = q('[data-nx]'); } if (!el) { el = q('[data-r]'); } if (!el) { el = q('[data-pv]'); } if (!el) { el = q('[data-nw]'); }
  if (!el) { return false; } el.click(); return true;
}

function report(R) {
  const L = [], keys = Object.keys(R.acc), nm = k => { const m = R.meta[k]; return `${m.f} ｛${m.md}${m.s.replace(/\s+/g, ' ').slice(0, 110)}｝`; };
  const dead = [], dup = [], never = [];
  for (const k of keys) { const a = R.acc[k], m = R.meta[k]; if (/^inline#/.test(m.f) || /^(https?:|\/\/)/.test(m.f)) { continue; } if (a.w === 0 && a.m > 0) { dead.push(k); } else if (a.w > 0 && a.nodup === 0 && a.dup > 0) { dup.push(k); } }
  const byRule = ks => { const g = new Map(); ks.forEach(k => { const [r] = k.split('|'); if (!g.has(r)) { g.set(r, []); } g.get(r).push(k); }); return g; };
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
  const risk = (k, kind) => stateRisk(R, k, kind === 'dead' ? R.acc[k].by : R.acc[k].dupBy);
  const fmt = (k, kind) => { const m = R.meta[k], a = R.acc[k], t = top(kind === 'dead' ? a.by : a.dupBy); const o = t && R.meta[t[0]] ? R.meta[t[0]] : null; return `    ${m.p}: ${m.v.slice(0, 40)}${m.i ? ' !important' : ''}   ← ${kind === 'dead' ? 'می‌پوشاند' : 'همان مقدار در'}: ${o ? o.f + ' ｛' + o.md + o.s.replace(/\s+/g, ' ').slice(0, 70) + '｝ ' + o.p + ':' + o.v.slice(0, 30) : '?'}${kind === 'dead' && a.ovEq === a.ov ? ' [هم‌مقدار]' : ''}  (${a.m} مشاهده)${risk(k, kind).length ? '  ⚠ شرط حالت اضافه در طرف مقابل: ' + [...new Set(risk(k, kind))].slice(0, 3).join(' | ') : ''}`; };
  const rk = ks => ks.filter(k => risk(k, dead.includes(k) ? 'dead' : 'dup').length).length;
  const perFile = {}; const cnt = (ks, f) => ks.forEach(k => { const fl = R.meta[k].f; perFile[fl] = perFile[fl] || { dead: 0, dup: 0 }; perFile[fl][f]++; });
  cnt(dead, 'dead'); cnt(dup, 'dup');
  L.push(`# گزارش css-layers — ${keys.length} اعلان مشاهده‌شده | بی‌اثر: ${dead.length} (وابسته به حالت: ${rk(dead)}) | تکراری: ${dup.length} (وابسته به حالت: ${rk(dup)})`);
  L.push('', '## خلاصه بر اساس فایل (بی‌اثر / تکراری)'); Object.entries(perFile).sort((a, b) => (b[1].dead + b[1].dup) - (a[1].dead + a[1].dup)).forEach(([f, v]) => L.push(`  ${v.dead}\t${v.dup}\t${f}`));
  L.push('', '## الف) ویژگی‌های بی‌اثر (در همهٔ حالت‌های سنجیده‌شده پوشانده می‌شوند)');
  for (const [r, ks] of byRule(dead)) { L.push('  ' + nm(ks[0])); ks.forEach(k => L.push(fmt(k, 'dead'))); }
  L.push('', '## ب) ویژگی‌های تکراری (برنده‌اند ولی لایهٔ بعدی همان مقدار را دارد)');
  for (const [r, ks] of byRule(dup)) { L.push('  ' + nm(ks[0])); ks.forEach(k => L.push(fmt(k, 'dup'))); }
  const sc = staticNearCopy();
  L.push('', `## ج) قاعده‌های تقریباً کپی بین فایل‌های یک فصل (≥۸۰٪ ویژگی هم‌نام و هم‌مقدار): ${sc.length}`);
  sc.forEach(x => L.push(`  ch${x.ch}  ${x.a} ~ ${x.b}  (${x.same}/${x.total}=${x.ratio})  ｛${x.norm.slice(0, 90)}｝${x.diff.length ? '  مقدار متفاوت: ' + x.diff.join(',') : ''}`));
  fs.writeFileSync(path.join(OUT, 'css-layers-report.txt'), L.join('\n'));
  fs.writeFileSync(path.join(OUT, 'css-layers-candidates.json'), JSON.stringify({ dead: dead.map(k => ({ k, ...R.meta[k], by: R.acc[k].by, risky: risk(k, 'dead').length > 0 })), dup: dup.map(k => ({ k, ...R.meta[k], dupBy: R.acc[k].dupBy, risky: risk(k, 'dup').length > 0 })), near: sc }, null, 1));
  console.log(`\nاعلان‌ها: ${keys.length} | بی‌اثر: ${dead.length} | تکراری: ${dup.length} | قاعدهٔ تقریباً کپی: ${sc.length}\nگزارش: ${path.join(OUT, 'css-layers-report.txt')}`);
}
