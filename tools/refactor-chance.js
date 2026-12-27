/* اجرا از ریشهٔ پروژه (بعد از refactor-ch7.js):  node tools/refactor-chance.js
   tree.js (نمودار درختی پارامتری) و chance.js (تاس و مهره) */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), files = {};

function load(f) {
  if (!files[f]) {
    const raw = fs.readFileSync(path.join(root, f), 'utf8');
    files[f] = { crlf: raw.includes('\r\n'), t: raw.replace(/\r\n/g, '\n') };
  }
  return files[f];
}
function fail(f, s) { throw new Error(f + ': پیدا نشد (شاید قبلاً اعمال شده): ' + String(s).slice(0, 60)); }
function rep(f, a, b) { const o = load(f); if (!o.t.includes(a)) fail(f, a); o.t = o.t.replace(a, () => b); }
function take(f, start, end, by) {
  const o = load(f), i = o.t.indexOf(start); if (i < 0) fail(f, start);
  const j = o.t.indexOf(end, i); if (j < 0) fail(f, end);
  const code = o.t.slice(i, j + end.length);
  o.t = o.t.slice(0, i) + by + o.t.slice(j + end.length);
  return code;
}

const P1 = 'courses/lessons/ch7/P01.js', P2 = 'courses/lessons/ch7/P02.js', CORE = 'courses/core.js';

/* ---------- تاس و مهره ---------- */
const die = take(P1, '    function dieFace(', '\n    }\n', '    var dieFace = window.Chance.die, marbles = window.Chance.marbles;  /* shared/ui/chance.js */\n');
const mar = take(P1, '    var MCOL = ', '\n    }\n', '');
rep(P1, "'wheel'", "'wheel', 'chance'");
const chance = `/* تاس و مهرهٔ SVG (ماژول chance)
   Chance.die(n, size, fill) · Chance.marbles([{c: 'قرمز'|'آبی'|'سبز'|'زرد'|رنگ CSS, n}]) */
(function () {
  'use strict';
${die.replace('function dieFace(', 'function die(')}
${mar.replace('MCOL[x.c]', 'MCOL[x.c] || x.c')}
  window.Chance = { die: die, marbles: marbles };
})();
`;

/* ---------- درخت ---------- */
take(P2, '    function treeSVG() {', '\n    }\n', `    function treeSVG() {   /* shared/ui/tree.js */
      var leaf = function (t, x, label) { return { t: t, x: x, label: label, c: t === 'رو' ? '#bfe8e0' : '#fde7ef' }; };
      return window.Tree.svg({ t: 'شروع', c: '#ffc233', kids: [
        { t: 'رو', c: '#7fd0c3', kids: [leaf('رو', 40, 'رو-رو'), leaf('پشت', 120, 'رو-پشت')] },
        { t: 'پشت', c: '#f2a6c0', kids: [leaf('رو', 180, 'پشت-رو'), leaf('پشت', 260, 'پشت-پشت')] }
      ] });
    }
`);
rep(P2, "needs: ['utils', 'kit'],", "needs: ['utils', 'kit', 'tree'],");
const tree = `/* نمودار درختی SVG (ماژول tree)
   Tree.svg(root, {width})  —  گره: {t: متن, c: رنگ, kids: [...], label: متن زیر برگ, x: اختیاری}
   بدون x، برگ‌ها با فاصلهٔ مساوی چیده می‌شوند و هر والد وسط فرزندانش قرار می‌گیرد. */
(function () {
  'use strict';
  var INK = '#14213d', FONT = ' font-family="Vazirmatn" fill="' + INK + '"';
  function svg(rootNode, o) {
    o = o || {};
    var leaves = 0, depth = 0;
    (function count(n, d) {
      depth = Math.max(depth, d);
      if (n.kids && n.kids.length) { n.kids.forEach(function (k) { count(k, d + 1); }); } else { leaves++; }
    })(rootNode, 0);
    var W = o.width || Math.max(300, leaves * 70 + 20), i = 0;
    var y = function (d) { return d ? 84 + (d - 1) * 66 : 20; };
    var lay = function (n, d) {
      var kids = (n.kids || []).map(function (k) { return lay(k, d + 1); });
      var x = n.x !== undefined ? n.x : kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : (i++ + .5) * W / leaves;
      return { n: n, d: d, x: x, kids: kids };
    };
    var list = [lay(rootNode, 0)], k = 0, lines = '', boxes = '', labels = '';
    for (; k < list.length; k++) { list.push.apply(list, list[k].kids); }
    list.forEach(function (p) {
      var py = y(p.d), from = p.d ? py : 24;
      p.kids.forEach(function (q) { lines += '<line x1="' + p.x + '" y1="' + from + '" x2="' + q.x + '" y2="' + y(q.d) + '" stroke="' + INK + '" stroke-width="2.4"/>'; });
      boxes += '<rect x="' + (p.x - 24) + '" y="' + (py - 13) + '" width="48" height="26" rx="8" fill="' + (p.n.c || '#fff') + '" stroke="' + INK + '" stroke-width="2"/><text x="' + p.x + '" y="' + (py + 5) + '" text-anchor="middle" font-size="12.5" font-weight="bold"' + FONT + '>' + p.n.t + '</text>';
      if (p.n.label) { labels += '<text x="' + p.x + '" y="' + (py + 36) + '" text-anchor="middle" font-size="12"' + FONT + '>' + p.n.label + '</text>'; }
    });
    return '<svg viewBox="0 0 ' + W + ' ' + (y(depth) + 50) + '" style="max-width:' + (W + 20) + 'px;display:block;margin:6px auto;direction:ltr" aria-hidden="true">' + lines + boxes + labels + '</svg>';
  }
  window.Tree = { svg: svg };
})();
`;
rep(CORE, "wheel: { src: '../shared/ui/wheel.js' },", "wheel: { src: '../shared/ui/wheel.js' },\n    chance: { src: '../shared/ui/chance.js' },\n    tree: { src: '../shared/ui/tree.js' },");

/* فقط وقتی همهٔ جایگزینی‌ها موفق بودند نوشته می‌شود */
for (const f in files) {
  const o = files[f];
  fs.writeFileSync(path.join(root, f), o.crlf ? o.t.replace(/\n/g, '\r\n') : o.t);
  console.log('✓', f);
}
for (const [f, t] of [['shared/ui/chance.js', chance], ['shared/ui/tree.js', tree]]) {
  fs.writeFileSync(path.join(root, f), load(P1).crlf ? t.replace(/\n/g, '\r\n') : t);
  console.log('+', f);
}
