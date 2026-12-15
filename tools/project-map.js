#!/usr/bin/env node
/* tools/project-map.js — نقشهٔ فشردهٔ پروژه (برای شروع کار در چت جدید با کمترین توکن)
   اجرا:  node tools/project-map.js          (نیاز به Playwright ندارد)
   چاپ می‌کند: پوشه‌های اصلی، فصل‌ها و درس‌ها (اندازهٔ JS/CSS، needs)، ماژول‌های مشترک و مصرف‌کننده‌هایشان، وضعیت مبناهای تست. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const rd = p => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } }, ex = p => fs.existsSync(path.join(root, p));
const kb = n => (n / 1024).toFixed(n < 10240 ? 1 : 0) + 'K';
const sz = p => { try { return fs.statSync(path.join(root, p)).size; } catch (e) { return 0; } };
const W = {}; new Function('window', rd(path.join(root, 'data', 'chapters.js')))(W); const REG = W.CHAPTER_REG;
console.log('== فصل‌ها: ' + REG.count + ' | حرف‌ها: ' + Object.entries(REG.letters).map(([k, v]) => k + '=' + v).join(' '));
const core = rd(path.join(root, 'courses', 'core.js')) || '', mods = {};
for (const m of core.matchAll(/(\w+):\s*\{\s*src:\s*'([^']*)',(?:\s*css:\s*'([^']*)'\s*,?)?(?:\s*needs:\s*\[([^\]]*)\])?/g)) { mods[m[1]] = { src: m[2], css: m[3], needs: (m[4] || '').match(/\w+/g) || [], users: [] }; }
for (let ch = 1; ch <= REG.count; ch++) {
  const dir = 'courses/lessons/ch' + ch, full = path.join(root, dir); if (!fs.existsSync(full)) { continue; }
  const files = fs.readdirSync(full), js = files.filter(f => f.endsWith('.js'));
  const q = rd(path.join(root, 'exam', 'questions-chapter' + ch + '.js')) || '', nq = (q.match(/\bid:\s*'/g) || []).length;
  console.log(`\nفصل ${ch}: ${js.length} درس | ${nq} سؤال آزمون | ch${ch}.css ${kb(sz(dir + '/ch' + ch + '.css'))}`);
  for (const f of js) {
    const id = f.slice(0, -3), t = rd(path.join(full, f)), m = t.match(/needs:\s*\[([^\]]*)\]/), needs = (m && m[1].match(/[\w-]+/g)) || [];
    needs.forEach(n => { if (mods[n]) { mods[n].users.push(id); } });
    console.log(`  ${id}: js ${kb(Buffer.byteLength(t))} (${t.split('\n').length} خط) | css ${ex(dir + '/' + id + '.css') ? kb(sz(dir + '/' + id + '.css')) : '—'} | needs: ${needs.join(',')}`);
  }
}
console.log('\n== ماژول‌های مشترک (courses/core.js ← MODULES)');
for (const [n, m] of Object.entries(mods)) { const css = m.css ? kb(sz(m.css.replace(/^\.\.\//, ''))) : '—'; console.log(`  ${n}: ${m.src.replace('../', '')} (js ${kb(sz(m.src.replace('../', '')))}, css ${css}) ← ${m.users.length} درس مستقیم${m.needs.length ? ' | وابسته به: ' + m.needs.join(',') : ''}`); }
console.log('\n== CSS سراسری: ' + ['shared/css/tokens.css', 'shared/css/base.css', 'exam/exam.css', 'menu/menu.css', 'courses/course.css', 'courses/lesson-base.css'].map(f => f.split('/').pop() + ' ' + kb(sz(f))).join(' | '));
console.log('\n== مبناهای تست (فقط روی دستگاه خودت ساخته می‌شوند):');
for (const f of ['tools/lesson-baseline.json', 'tools/flow-baseline.json', 'tools/style-baseline.json', 'tools/shots']) { console.log('  ' + f + ': ' + (ex(f) ? 'هست' : 'نیست (با --update بساز)')); }
console.log('\n== ابزارها: ' + fs.readdirSync(path.join(root, 'tools')).filter(f => f.endsWith('.js')).join(', '));
