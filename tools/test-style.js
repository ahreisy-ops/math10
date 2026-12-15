/* تست «استایل محاسبه‌شده» (computed style) — نیاز به Playwright
   برای بازآرایی CSS: از «همهٔ ویژگی‌های محاسبه‌شدهٔ همهٔ عناصر» (و ::before/::after) در حالت‌های مختلف عکس می‌گیرد.
   حالت‌ها: صفحهٔ منو (+پنجره‌ها)، صفحهٔ آزمون (شروع، پنجره‌ها، هر سؤال بعد از پاسخ، نتیجه)، هر درس بعد از ۰/۱/۳/۸/۲۱/۵۵/۸۰ کلیک،
   hover روی اولین دکمه، و عرض‌های ۹۰۰/۶۳۰/۴۷۰/۳۹۰/۳۶۰ (media queryها). seed تصادفی ثابت است.
   زمان: اجرای کامل حدود ۱۵–۲۰ دقیقه است (--update دو برابر)؛ با nohup در پس‌زمینه اجرا کن. --quick نسخهٔ سریع (کلیک‌ها و عرض‌های کمتر) برای تست‌های بین‌راهی.

   دو روش:
   ۱) مبنای فشرده:   node tools/test-style.js --update   ← tools/style-baseline.json (دو بار اجرا می‌کند؛ عناصر زمان‌محور «~» می‌شوند)
                      node tools/test-style.js            ← مقایسه با مبنا؛ اولین عناصر متفاوت را با مسیرشان می‌گوید
   ۲) مقایسهٔ مستقیم دو نسخه (دقیق‌ترین؛ تفاوت را تا سطح ویژگی می‌گوید):
                      node tools/test-style.js --root <نسخهٔ قدیم> --vs <نسخهٔ جدید>
   گزینه‌ها: --part menu,exam,course | --ch 1,3 | --only P01,P02 (فقط این درس‌ها؛ با یا بدون sk-) | --baseline <فایل> | --max 15 (تعداد تفاوت‌های چاپ‌شده) | --quick (فقط عکس‌ها کمتر؛ مسیر کلیک/عرض همان است)
   --update همراه با --ch/--only/--part فقط همان حالت‌ها را در مبنای موجود جایگزین می‌کند
   ترتیب باز شدن درس‌ها:  node tools/test-style.js --order   ← هر درس سه‌بار (فقط خودش / همه به ترتیب / همه معکوس) و استایل اولیه‌اش باید یکی باشد
   محدودیت: hover/focus فقط روی یک دکمهٔ هر درس سنجیده می‌شود؛ متن و رفتار را test-flow و test-lessons می‌سنجند. */
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Playwright نصب نیست؛ توی پوشهٔ tools بزن:  npm install playwright --no-save'); process.exit(2); } }
async function launchBrowser(pw) {
  if (process.env.CHROME_PATH) { return pw.chromium.launch({ executablePath: process.env.CHROME_PATH }); }
  for (const ch of ['msedge', 'chrome']) { try { return await pw.chromium.launch({ channel: ch }); } catch (e) { /* بعدی */ } }
  return pw.chromium.launch();
}
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(arg('--root') || path.join(__dirname, '..')), ROOT2 = arg('--vs') ? path.resolve(arg('--vs')) : null;
const BASE = path.resolve(arg('--baseline') || path.join(__dirname, 'style-baseline.json')), UPDATE = process.argv.includes('--update');
const PARTS = (arg('--part') || 'menu,exam,course').split(','), CHS = arg('--ch') ? arg('--ch').split(',').map(Number) : null, ONLY = arg('--only') ? arg('--only').split(',') : null, MAXP = +(arg('--max') || 15);
const REG = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', 'chapters.js'), 'utf8'))(w); return w.CHAPTER_REG; })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const serve = root => http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); } }); });
const QUICK = process.argv.includes('--quick'), STEPS = [1, 3, 8, 21, 55, 80], WIDTHS = [630, 470, 390, 360], QSTEPS = [3, 21], QW = [470, 360];
/* --quick فقط تعداد «عکس‌ها» را کم می‌کند؛ کلیک‌ها، عرض‌ها و صبرها دقیقاً مثل اجرای کامل است (وگرنه تاریخچهٔ حالت صفحه فرق می‌کند و با مبنا نمی‌خواند) */
/* درس‌های زمان‌محور (از test-flow): بعد از @0 فقط «تسویه» می‌شوند و در عکس‌های کل صفحه نادیده گرفته می‌شوند */
const FLAKY = (() => { try { const f = JSON.parse(fs.readFileSync(path.join(__dirname, 'flow-baseline.json'), 'utf8')).__flaky; if (f && f.length) { return f; } } catch (e) { /* */ } return ['sk-G03']; })();
const FLAKY_IGN = FLAKY.map(id => '#' + id + ' .skpanel *').join(',');

/* عکس از استایل‌های محاسبه‌شده: برای هر عنصر [مسیر، هش]. want=null → فقط هش‌ها؛ want=[اندیس‌ها] → مقادیر کاملِ همان عنصرها.
   ویژگی‌های سفارشی (--x) فقط روی html و ریشه ثبت می‌شوند (روی عنصرها ارث می‌رسند و اثرشان در ویژگی‌های معمولی دیده می‌شود). */
const SNAP = ([rootSel, want, ign]) => {
  /* transitionها/انیمیشن‌ها را به پایان می‌رسانیم تا مقدار میانهٔ زمان‌محور نگیریم (خود ویژگی‌های transition/animation در عکس هست) */
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { try { a.cancel(); } catch (e2) { /* */ } } });
  const H = s => { let h = 5381; for (let i = 0; i < s.length; i++) { h = (h * 33 + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); };
  const root = rootSel === 'body' ? document.body : document.querySelector(rootSel);
  if (!root) { return { items: [], missing: true }; }
  const names = [], cnames = [], c0 = getComputedStyle(root); for (let i = 0; i < c0.length; i++) { (c0[i].slice(0, 2) === '--' ? cnames : names).push(c0[i]); } names.sort(); cnames.sort();
  const hd = getComputedStyle(document.documentElement); for (let i = 0; i < hd.length; i++) { if (hd[i].slice(0, 2) === '--' && cnames.indexOf(hd[i]) < 0) { cnames.push(hd[i]); } } cnames.sort();
  const vals = (cs, nm) => { const a = new Array(nm.length); for (let i = 0; i < nm.length; i++) { a[i] = cs.getPropertyValue(nm[i]); if (window.__normIds && /^margin-(left|right|inline-start|inline-end)$/.test(nm[i])) { a[i] = ''; } } const r = a.join('\u0001'); return window.__normIds ? r.replace(/#vc\d+/g, '#vc') : r; };
  const SKIP = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, TITLE: 1 }, items = [], vv = {}; let idx = 0;
  const pth = el => { const a = []; while (el && el.nodeType === 1 && el !== document.body) { let i = 1, s = el; while ((s = s.previousElementSibling)) { i++; } const c = typeof el.className === 'string' ? el.className.trim() : (el.getAttribute('class') || ''); a.unshift(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (c ? '.' + c.split(/\s+/).join('.') : '') + ':' + i); el = el.parentElement; } return a.join(' > '); };
  const add = (k, sig, cs, nm) => { if (want) { if (want.indexOf(idx) >= 0) { vv[idx] = vals(cs, nm); } items.push(null); } else { items.push([k, H(sig + vals(cs, nm))]); } idx++; };
  add('(custom-props html)', '', hd, cnames); add('(custom-props root)', '', c0, cnames);
  for (const el of [root].concat([...root.querySelectorAll('*')])) {
    if (SKIP[el.tagName] || (ign && el.matches(ign))) { continue; }
    const k = want ? '' : pth(el), sig = el.tagName + '|' + (el.getAttribute('class') || '') + '|' + (el.hidden ? 1 : 0);
    add(k, sig, getComputedStyle(el), names);
    for (const ps of ['::before', '::after']) { const pc = getComputedStyle(el, ps), ct = pc.content; if (ct && ct !== 'none' && ct !== 'normal') { add(k + ps, ct, pc, names); } }
  }
  return want ? { names, cnames, vals: vv } : { items };
};
/* یک کلیکِ مرحلهٔ درس (همان منطق test-flow.js) */
const CLICK = id => {
  const a = document.getElementById(id), q = sel => [...a.querySelectorAll(sel)].find(e => !e.disabled && e.offsetParent !== null);
  let el = q('button.opt:not(.right):not(.wrong)') || q('button[data-a]:not(.right):not(.wrong)');
  if (!el) { const inp = q('input.lk-num') || q('input.numin'); if (inp) { inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true })); el = q('[data-ck]') || q('[data-go]'); } }
  if (!el) { el = q('[data-nx]'); } if (!el) { el = q('[data-r]'); } if (!el) { el = q('[data-pv]'); } if (!el) { el = q('[data-nw]'); }
  if (!el) { return false; } el.click(); return true;
};
/* پاسخ دادن و رفتن به سؤال بعد در آزمون؛ true یعنی آزمون تمام شد */
const EXAM_STEP = i => {
  const $ = id => document.getElementById(id), b = document.querySelector('#qbody button.opt:not(.sel)'), u = $('unsureBtn');
  if (b && i % 3 !== 2) { b.click(); } else if (u) { u.click(); }
  return { fin: !$('btnFinish').hidden };
};

const errs = [], notes = [], diffs = [], store = {}; let nCp = 0, nEl = 0;
/* مقایسهٔ دو عکس (حالت --vs)؛ برای عناصر متفاوت، مقادیر کامل را جداگانه می‌گیرد */
async function cmpPair(cp, A, B, T, sel, ign) {
  nCp++; nEl += A.items.length;
  const out = [];
  if (A.missing !== B.missing) { out.push('ریشه فقط در یکی هست'); }
  else if (A.items.length !== B.items.length) { const n = Math.min(A.items.length, B.items.length); let k = 0; while (k < n && A.items[k][0] === B.items[k][0]) { k++; } out.push(`تعداد عنصر: ${A.items.length} ← ${B.items.length}؛ اولین ناهمخوانی: ${(A.items[k] || ['—'])[0].slice(-90)} ≠ ${(B.items[k] || ['—'])[0].slice(-90)}`); }
  else {
    const bad = []; A.items.forEach((x, i) => { if (x[1] !== B.items[i][1] || x[0] !== B.items[i][0]) { bad.push(i); } });
    if (bad.length) {
      /* تفاوتِ ابعاد/موقعیت در والدها از فرزندِ مقصر ناشی می‌شود؛ پس عنصرهایی که ویژگی غیرِابعادی‌شان فرق دارد اول گزارش می‌شوند */
      const LAY = /^(width|height|block-size|inline-size|perspective-origin|transform-origin|inset|top|left|right|bottom|margin|min-|max-)/, want = bad.slice(0, 400), [da, db] = await Promise.all(T.map(p => p.evaluate(SNAP, [sel, want, ign])));
      const ent = bad.map(i => {
        if (A.items[i][0] !== B.items[i][0]) { return { i, txt: 'مسیر متفاوت: ' + A.items[i][0].slice(-200) + '\n         ≠ ' + B.items[i][0].slice(-200), pri: 2 }; }
        if (da.vals[i] === undefined) { return { i, txt: A.items[i][0].slice(-90), pri: 0 }; }
        const nm = i === 0 || i === 1 ? da.cnames : da.names, va = da.vals[i].split('\u0001'), vb = (db.vals[i] || '').split('\u0001'), d = [];
        for (let q = 0; q < va.length; q++) { if (va[q] !== vb[q]) { d.push(nm[q] + ': ' + va[q].slice(0, 40) + ' ← ' + (vb[q] || '').slice(0, 40)); } }
        const dn = d.filter(x => !LAY.test(x)), use = dn.length ? dn : d;
        return { i, pri: dn.length ? 2 : 1, txt: A.items[i][0].slice(-90) + '  →  ' + (use.slice(0, 5).join(' | ') || 'فقط کلاس/hidden') + (use.length > 5 ? ' (+' + (use.length - 5) + ')' : '') + (dn.length ? '' : '  [فقط ابعاد]') };
      });
      const dep = e => A.items[e.i][0].split(' > ').length; ent.sort((x, y) => (y.pri - x.pri) || (dep(y) - dep(x))); ent.forEach(e => out.push(e.txt));
      out.length = Math.min(out.length, bad.length); out.nTotal = bad.length;
    }
  }
  if (out.length) { diffs.push({ cp, n: out.nTotal || out.length, first: out.slice(0, 3) }); }
}
/* مقایسه با مبنا یا ساخت مبنا */
function cmpBase(cp, S, old, pass) {
  nCp++; nEl += S.items.length;
  const hs = S.items.map(x => x[1]);
  if (pass === 'make') { store[cp] = { n: hs.length, e: hs }; return; }
  if (pass === 'second') { const f = store[cp]; if (!f) { return; } if (f.n !== hs.length) { f.unstable = true; return; } f.e = f.e.map((h, i) => h === hs[i] ? h : '~'); return; }
  const o = old[cp]; if (!o) { notes.push('مبنا ندارد: ' + cp); return; } if (o.unstable) { return; }
  if (o.n !== hs.length) { diffs.push({ cp, n: 1, first: [`تعداد عنصر: ${o.n} ← ${hs.length}`] }); return; }
  const out = []; o.e.forEach((h, i) => { if (h !== '~' && h !== hs[i]) { out.push(S.items[i][0].slice(-110)); } });
  if (out.length) { diffs.push({ cp, n: out.length, first: out.slice(0, 3) }); }
}

/* تست ترتیب باز شدن درس‌ها (--order): استایل اولیهٔ هر درس باید در سه حالت یکی باشد:
   ۱) فقط همان درس باز شود  ۲) همهٔ درس‌های فصل به ترتیب  ۳) همه به ترتیب معکوس */
async function orderTest(b, port) {
  let bad = 0, n = 0;
  const open = async (p, id) => { await p.evaluate(() => window.__seed(4242)); await p.evaluate(id => { const bt = document.getElementById(id).querySelector('button'); if (bt) { bt.click(); } }, id); await p.waitForTimeout(700); await p.mouse.move(1, 1); await p.waitForTimeout(400); };
  const snap = (p, id) => p.evaluate(() => { window.__normIds = true; }).then(() => p.evaluate(SNAP, ['#' + id, null])).then(r => r.items.map(x => x[1]));
  const mkp = async ch => { const p = await b.newPage({ viewport: { width: 900, height: 1000 } }); p.on('pageerror', e => errs.push('فصل ' + ch + ': ' + String(e).slice(0, 100))); await p.addInitScript(() => { window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; window.__seed(4242); }); await p.goto(`http://localhost:${port}/courses/course.html?ch=${ch}`); await p.waitForTimeout(900); return p; };
  for (let ch = 1; ch <= REG.count; ch++) {
    if (CHS && !CHS.includes(ch)) { continue; }
    let p = await mkp(ch); const ids = (await p.evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).filter(x => !ONLY || ONLY.includes(x) || ONLY.includes(x.replace(/^sk-/, ''))); await p.close();
    const res = { single: {}, fwd: {}, rev: {} };
    for (const id of ids) { p = await mkp(ch); await open(p, id); res.single[id] = await snap(p, id); await p.close(); }
    for (const [key, list] of [['fwd', ids], ['rev', ids.slice().reverse()]]) { p = await mkp(ch); for (const id of list) { await open(p, id); } for (const id of ids) { res[key][id] = await snap(p, id); } await p.close(); }
    for (const id of ids) {
      n++; const a = res.single[id];
      for (const key of ['fwd', 'rev']) { const c = res[key][id]; if (a.length !== c.length || a.some((h, i) => h !== c[i])) { bad++; const k = a.findIndex((h, i) => h !== c[i]); console.log(`  ≠ ${id}: «فقط خودش باز» با «${key === 'fwd' ? 'همه به ترتیب' : 'همه معکوس'}» فرق دارد (${a.length} ← ${c.length} عنصر${k > -1 ? '، اولین فرق: عنصر ' + k : ''})`); } }
    }
    process.stdout.write(`  فصل ${ch} ✓\r`);
  }
  console.log(bad ? `\nترتیب: ${bad} مورد وابسته به ترتیب (از ${n} درس)` : `\nترتیب: همهٔ ${n} درس مستقل از ترتیب باز شدن‌اند`);
  return bad;
}

(async () => {
  const b = await launchBrowser(pw), srvs = [serve(ROOT)].concat(ROOT2 ? [serve(ROOT2)] : []), ports = [];
  for (const s of srvs) { await new Promise(r => s.listen(0, r)); ports.push(s.address().port); }
  if (process.argv.includes('--order')) { const bad = await orderTest(b, ports[0]); if (errs.length) { console.log('خطای JS:'); errs.slice(0, 6).forEach(e => console.log('  ✗', e)); } await b.close(); srvs.forEach(s => s.close()); process.exit(bad || errs.length ? 1 : 0); }
  const old = !UPDATE && !ROOT2 && fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : null;
  if (!UPDATE && !ROOT2 && !old) { console.error('مبنا نیست؛ اول با --update بساز (یا از --vs استفاده کن).'); process.exit(2); }
  async function pass(mode) {   /* mode: 'cmp' | 'make' | 'second' */
    const opened = [];
    const mk = async (urlOrFn, vw) => {   /* برای هر ریشه یک صفحه با seed ثابت */
      const T = [];
      for (let i = 0; i < ports.length; i++) {
        const p = await b.newPage({ viewport: { width: vw || 900, height: 1000 } }), url = typeof urlOrFn === 'function' ? urlOrFn([ROOT, ROOT2][i]) : urlOrFn;
        p.on('pageerror', e => errs.push(url + ' ← ' + String(e).slice(0, 100)));
        await p.addInitScript(() => { window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; window.__seed(4242); });
        await p.goto(`http://localhost:${ports[i]}/${url}`); T.push(p);
      }
      await T[0].waitForTimeout(1000); return T;
    };
    const all = async (T, fn) => Promise.all(T.map(p => fn(p)));
    const check = async (T, cp, sel, ign) => {
      const t0 = Date.now(); try { return await check0(T, cp, sel, ign); } finally { if (process.env.PROF) { console.log('  ⏱', cp, Date.now() - t0, 'ms'); } }
    };
    const check0 = async (T, cp, sel, ign) => {
      const R = await all(T, p => p.evaluate(SNAP, [sel || 'body', null, ign || null]));
      if (ROOT2) { await cmpPair(cp, R[0], R[1], T, sel || 'body', ign || null); } else { cmpBase(cp, R[0], old, mode); }
    };
    const settle = T => all(T, p => p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { try { a.cancel(); } catch (e2) { /* */ } } })));
    const widths = async (T, key, sel, list, skip, ign) => { for (const w of list) { await all(T, p => p.setViewportSize({ width: w, height: 1000 })); await T[0].waitForTimeout(450); if (skip || (QUICK && !QW.includes(w))) { await settle(T); } else { await check(T, `${key}@${w}`, sel, ign); } } await all(T, p => p.setViewportSize({ width: 900, height: 1000 })); await T[0].waitForTimeout(150); };
    const close = async T => { for (const p of T) { await p.close(); } };

    if (PARTS.includes('menu')) {
      const T = await mk('index.html'); await check(T, 'menu@900'); await widths(T, 'menu', 'body', [630, 470, 390, 360]);
      for (const [key, sel, closeSel] of [['menu-info', '[data-info]', '#btnInfoClose']]) {
        const ok = await all(T, p => p.evaluate(s => { const e = document.querySelector(s); if (!e) { return false; } e.click(); return true; }, sel));
        if (ok[0]) { await T[0].waitForTimeout(300); await check(T, key); await all(T, p => p.evaluate(s => { const e = document.querySelector(s); if (e) { e.click(); } }, closeSel)); }
      }
      await all(T, async p => { try { await p.locator('a.cbtn.primary').first().hover({ timeout: 800 }); } catch (e) { /* نبود */ } }); await T[0].waitForTimeout(250); await check(T, 'menu-hover'); await all(T, p => p.mouse.move(0, 0));
      await close(T);
    }
    for (let ch = 1; ch <= REG.count; ch++) {
      if (CHS && !CHS.includes(ch)) { continue; }
      if (PARTS.includes('exam') && !ONLY) {
        const T = await mk(r => (fs.existsSync(path.join(r, 'exam', 'exam.html')) ? 'exam/exam.html' : 'chapters/chapter.html') + '?ch=' + ch), k = 'exam' + ch;
        await check(T, k + ':start@900'); await widths(T, k + ':start', 'body', [630, 470, 390, 360]);
        await all(T, p => p.evaluate(() => document.getElementById('btnInfo').click())); await T[0].waitForTimeout(250); await check(T, k + ':info');
        await all(T, p => p.evaluate(() => document.getElementById('btnInfoClose').click()));
        await all(T, p => p.evaluate(() => document.getElementById('btnStart').click())); await T[0].waitForTimeout(300); await check(T, k + ':q0');
        let done = false;
        for (let i = 0; i < 90 && !done; i++) {
          const r = await all(T, p => p.evaluate(EXAM_STEP, i)); await T[0].waitForTimeout(120); await check(T, `${k}:q${i}-ans`);
          if (i === 1) { await all(T, p => p.evaluate(() => document.getElementById('btnCancel').click())); await T[0].waitForTimeout(200); await check(T, k + ':cancel'); await all(T, p => p.evaluate(() => document.getElementById('btnModalStay').click())); }
          if (i === 3) { await widths(T, `${k}:q${i}`, 'body', [470, 360]); }
          if (r[0].fin) { await all(T, p => p.evaluate(() => document.getElementById('btnFinish').click())); done = true; }
          else { await all(T, p => p.evaluate(() => document.getElementById('btnNext').click())); await T[0].waitForTimeout(100); }
        }
        await T[0].waitForTimeout(900); await check(T, k + ':result@900'); await widths(T, k + ':result', 'body', [470, 360]);
        await close(T);
      }
      if (PARTS.includes('course')) {
        const T = await mk('courses/course.html?ch=' + ch), k = 'course' + ch;
        await check(T, k + ':page@900', 'body', FLAKY_IGN); await widths(T, k + ':page', 'body', [630, 470, 390, 360], false, FLAKY_IGN);
        const ids = (await T[0].evaluate(() => [...document.querySelectorAll('article.skill')].map(a => a.id))).filter(x => !ONLY || ONLY.includes(x) || ONLY.includes(x.replace(/^sk-/, '')));
        for (const id of ids) {
          await all(T, p => p.evaluate(() => window.__seed(4242)));
          await all(T, p => p.evaluate(id => { const bt = document.getElementById(id).querySelector('button'); if (bt) { bt.click(); } }, id)); await T[0].waitForTimeout(700);
          const sel = '#' + id, flaky = FLAKY.includes(id); await check(T, id + '@0', sel);
          await all(T, async p => { try { await p.locator(sel + ' button.opt:visible,' + sel + ' button[data-a]:visible').first().hover({ timeout: 800 }); } catch (e) { /* دکمه‌ای نبود */ } });
          await T[0].waitForTimeout(250); if (flaky) { await settle(T); } else { await check(T, id + '@hover', sel); } await all(T, p => p.mouse.move(0, 0));
          for (let s = 1; s <= 80; s++) {
            const r = await all(T, p => p.evaluate(CLICK, id));
            if (r.some(x => !x)) { if (r.some(x => x)) { diffs.push({ cp: id + '@click' + s, n: 1, first: ['یک نسخه کلیک می‌خورد و دیگری نه'] }); } break; }
            if (STEPS.includes(s)) { await T[0].waitForTimeout(300); if (flaky || (QUICK && !QSTEPS.includes(s))) { await settle(T); } else { await check(T, `${id}@${s}`, sel); } } else { await T[0].waitForTimeout(15); }
          }
          await widths(T, id + ':end', sel, WIDTHS, flaky);
        }
        await check(T, k + ':page-end', 'body', FLAKY_IGN); await close(T);
      }
      process.stdout.write(`  فصل ${ch} ✓\r`);
    }
    for (const s of srvs) { /* سرورها تا آخر باز می‌مانند */ }
  }
  if (UPDATE) {
    await pass('make'); await pass('second');
    const unst = Object.values(store).reduce((s, x) => s + (x.unstable ? 1 : x.e.filter(h => h === '~').length), 0);
    const out = {}; for (const k in store) { out[k] = store[k].unstable ? { n: store[k].n, unstable: true } : { n: store[k].n, e: store[k].e }; }
    let merged = out; if ((CHS || ONLY || PARTS.length < 3) && fs.existsSync(BASE)) { merged = Object.assign(JSON.parse(fs.readFileSync(BASE, 'utf8')), out); console.log('(با مبنای موجود ادغام شد؛ فقط حالت‌های همین اجرا جایگزین شدند)'); }
    fs.writeFileSync(BASE, JSON.stringify(merged)); console.log(`\nمبنا ذخیره شد: ${Object.keys(out).length} حالت، ${nEl / 2 | 0} عنصر؛ ناپایدار (زمان‌محور): ${unst}`);
    if (errs.length) { console.log('خطای JS:'); errs.slice(0, 6).forEach(e => console.log('  ✗', e)); }
    await b.close(); srvs.forEach(s => s.close()); process.exit(errs.length ? 1 : 0);
  }
  await pass('cmp'); await b.close(); srvs.forEach(s => s.close());
  console.log('');
  if (errs.length) { console.log('خطای JS:'); errs.slice(0, 6).forEach(e => console.log('  ✗', e)); }
  notes.slice(0, 5).forEach(n => console.log('  ؟', n));
  diffs.slice(0, MAXP).forEach(d => { console.log(`  ≠ ${d.cp}: ${d.n} عنصر متفاوت`); d.first.forEach(f => console.log('      ' + f)); });
  console.log(diffs.length ? `استایل: ${diffs.length} حالت متفاوت (از ${nCp} حالت، ${nEl} عنصر)` : `استایل: همهٔ ${nCp} حالت (${nEl} عنصر) بدون تفاوت`);
  process.exit(diffs.length || errs.length ? 1 : 0);
})();
