/* تاس و مهرهٔ SVG (ماژول chance)
   Chance.die(n, size, fill) · Chance.marbles([{c: 'قرمز'|'آبی'|'سبز'|'زرد'|رنگ CSS, n}]) */
(function () {
  'use strict';
    function die(n, sz, fill) {
      var P = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] }[n], s = '<svg class="ico die" viewBox="0 0 40 40" width="' + sz + '" height="' + sz + '"><rect x="2" y="2" width="36" height="36" rx="7" fill="' + (fill || '#fff') + '" stroke="#14213d" stroke-width="2.5"/>';
      P.forEach(function (p) { s += '<circle cx="' + p[0] * 10 + '" cy="' + p[1] * 10 + '" r="3.6" fill="#14213d"/>'; });
      return s + '</svg>';
    }

    var MCOL = { 'قرمز': '#d6457a', 'آبی': '#4c5fd5', 'سبز': '#0e8f7e', 'زرد': '#ffc233' };
    function marbles(list) {   // list: [{c:'قرمز', n:3}, ...]
      var all = [], s, i, per = 5;
      list.forEach(function (x) { for (i = 0; i < x.n; i++) { all.push(MCOL[x.c] || x.c); } });
      var rows = Math.ceil(all.length / per), W = per * 34 + 16, H = rows * 34 + 16;
      s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:240px;display:block;margin:4px auto" aria-hidden="true"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#f3f6fa" stroke="#14213d" stroke-width="2.5"/>';
      all.forEach(function (c, k) { s += '<circle cx="' + (24 + (k % per) * 34) + '" cy="' + (24 + Math.floor(k / per) * 34) + '" r="13" fill="' + c + '" stroke="#14213d" stroke-width="2"/>'; });
      return s + '</svg>';
    }

  window.Chance = { die: die, marbles: marbles };
})();
