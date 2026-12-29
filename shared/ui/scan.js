/* ریل رقم‌ها: عددها را زیر هم می‌گذارد و اولین رقم متفاوت را پیدا می‌کند.
   Scan.html(['0.405', '0.450'], labels, { go: 1 }) → { html, col, place, win }
   Scan.arm(root): شروع انیمیشن هنگام دیده‌شدن  |  Scan.wire(root): دکمهٔ تکرار */
(function () {
  'use strict';
    /* ---- ریل رقم‌ها: رقم‌ها را زیر هم می‌گذارد و اولین رقم متفاوت را با انیمیشن پیدا می‌کند ---- */
    var PLACES = ['دهم', 'صدم', 'هزارم', 'ده‌هزارم', 'صدهزارم', 'میلیونیم', 'ده‌میلیونیم', 'صدمیلیونیم'];
    function scan(list, labels, o) {
      o = o || {};
      var P = list.map(function (s) { var p = s.split('.'); return { s: s, i: p[0], f: p[1] || '' }; }), mf, mi, col = -2, k, win = -1, best = -1, h, cls, ci;
      mf = Math.max.apply(null, P.map(function (x) { return x.f.length; })); mi = Math.max.apply(null, P.map(function (x) { return x.i.length; }));
      P.forEach(function (x) { x.ip = new Array(mi - x.i.length + 1).join('0') + x.i; x.fp = x.f + new Array(mf - x.f.length + 1).join('0'); });
      if (P.some(function (x) { return x.ip !== P[0].ip; })) { col = -1; }
      else { for (k = 0; k < mf; k++) { if (P.some(function (x) { return x.fp.charAt(k) !== P[0].fp.charAt(k); })) { col = k; break; } } }
      if (col !== -2) { P.forEach(function (x, i) { var v = col === -1 ? +x.ip : +x.fp.charAt(col); if (v > best) { best = v; win = i; } }); }
      h = '<div class="scw dm"><div class="scan' + (o.go ? ' go' : '') + '" style="grid-template-columns:auto auto 10px repeat(' + mf + ',auto)"><span></span><span class="ph' + (col === -1 ? ' dc' : '') + '">بخش صحیح</span><span></span>';
      for (k = 0; k < mf; k++) { h += '<span class="ph' + (col === k ? ' dc' : '') + '">' + PLACES[k] + '</span>'; }
      P.forEach(function (x, r) {
        h += '<span class="rl"><i class="k' + r + '">' + '$' + (labels && labels[r] ? labels[r] : x.s) + '$' + '</i></span>';
        cls = col === -1 ? 'dc' + (r === win ? ' w' : '') : 'q'; h += '<span class="t ' + cls + '" style="--i:0">' + x.i + '</span><span class="pt">.</span>';
        for (k = 0; k < mf; k++) {
          cls = col === -2 || k < col ? 'q' : k === col ? 'dc' + (r === win ? ' w' : '') : 'af';
          h += '<span class="t ' + cls + (k >= x.f.length ? ' pd' : '') + '" style="--i:' + (k + 1) + '">' + x.fp.charAt(k) + '</span>';
        }
      });
      h += '</div><div class="sccap">' + UI.btn({ type: 'plain', cls: 'rp', attrs: { 'aria-label': 'دوباره' }, text: '↻' }) + '<span>' + (col === -2 ? 'همهٔ رقم‌ها یکی است' : 'اولین تفاوت: ' + (col === -1 ? 'بخش صحیح' : 'رقم ' + PLACES[col])) + '</span></div></div>';
      return { html: h, col: col, place: col === -1 ? 'بخش صحیح' : col >= 0 ? 'رقم ' + PLACES[col] : '', win: win };
    }
    function armScans(root) {
      var els = [].slice.call(root.querySelectorAll('.scan:not(.go)')), io;
      if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('go'); }); return; }
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } }); }, { threshold: 0.6 });
      els.forEach(function (e) { io.observe(e); });
    }
    function wireReplay(root) {
      root.addEventListener('click', function (e) {
        var b = e.target.closest('.rp'), sc; if (!b) { return; }
        sc = b.closest('.scw').querySelector('.scan'); sc.classList.remove('go'); void sc.offsetWidth; sc.classList.add('go');
      });
    }
  window.Scan = { html: scan, arm: armScans, wire: wireReplay };
})();
