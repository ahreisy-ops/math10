/* نردبان الگو (مشترک): ردیف‌های کادردار و برچسب فلش بین آن‌ها.
   StepLadder.html({ rows: [[خانه، …]], arrows: ['−1' | '' , …] (یکی برای هر ستون), head: [سرستون، …], cols: 'grid-template-columns', hi: شمارهٔ اولین ردیفِ هایلایت })
   خانه و برچسب رشتهٔ HTML هستند و فرمولِ $…$ آن‌ها را فراخواننده رندر می‌کند. */
(function () {
  'use strict';
  window.StepLadder = {
    html: function (o) {
      var n = o.rows[0].length;
      var style = ' style="grid-template-columns:' + (o.cols || 'repeat(' + n + ',minmax(0,1fr))') + '"';
      function line(cls, cells) { return '<div class="' + cls + '"' + style + '>' + cells.map(function (c) { return '<div>' + c + '</div>'; }).join('') + '</div>'; }
      var h = o.head ? line('sl-head', o.head) : '';
      o.rows.forEach(function (r, i) {
        if (i) { h += line('sl-arrows', r.map(function (_, k) { return o.arrows[k] ? '<span class="sl-pill">↓ ' + o.arrows[k] + '</span>' : ''; })); }
        h += line('sl-row' + (o.hi !== undefined && i >= o.hi ? ' sl-hi' : ''), r);
      });
      return '<div class="sladder" style="max-width:' + (o.max || Math.max(300, n * 100)) + 'px">' + h + '</div>';
    }
  };
})();
