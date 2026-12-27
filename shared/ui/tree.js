/* نمودار درختی SVG (ماژول tree)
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
