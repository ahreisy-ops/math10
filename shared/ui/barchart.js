/* نمودار ستونی SVG (مشترک): BarChart.svg(o, nf) — nf قالب‌بندی عددِ روی ستون‌ها */
(function () {
  'use strict';
  function svg(o, nf) {
      var fa = window.MathLite.fa;
      var W = o.w || 340, H = o.h || 230, L = 44, Rr = 12, Tp = o.title ? 34 : 16, B = 40, pw = W - L - Rr, ph = H - Tp - B, n = o.labels.length, slot = pw / n, bw = Math.min(46, slot * 0.56), s, v, i, gs = '', py = function (x) { return Tp + ph - x / o.max * ph; };
      s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:100%;height:auto;display:block;margin:6px auto;direction:ltr" role="img">';
      if (o.title) { s += '<text x="' + W / 2 + '" y="18" text-anchor="middle" font-size="13.5" font-weight="bold" fill="#14213d" font-family="Vazirmatn,sans-serif">' + o.title + '</text>'; }
      if (o.ylab) { s += '<text x="' + (L + 4) + '" y="' + (Tp - 5) + '" text-anchor="start" font-size="12" fill="#5a6a85" font-family="Vazirmatn,sans-serif">' + o.ylab + '</text>'; }
      for (v = 0; v <= o.max + 1e-9; v += o.step) { s += '<line x1="' + L + '" y1="' + py(v) + '" x2="' + (W - Rr) + '" y2="' + py(v) + '" stroke="' + (v === 0 ? '#14213d' : '#d5dde8') + '" stroke-width="' + (v === 0 ? 2.2 : 1) + '"/>' + (Math.round(v / o.step) % (o.labEvery || 1) === 0 ? '<text x="' + (L - 6) + '" y="' + (py(v) + 4) + '" text-anchor="end" font-size="12" fill="#14213d" font-family="Vazirmatn,sans-serif">' + fa(nf(v)) + '</text>' : ''); }
      s += '<line x1="' + L + '" y1="' + Tp + '" x2="' + L + '" y2="' + py(0) + '" stroke="#14213d" stroke-width="2.2"/>';
      for (i = 0; i < n; i++) {
        var x = L + i * slot + (slot - bw) / 2, hh = o.vals[i] / o.max * ph, hi = o.hi !== undefined && (o.hi === i || (o.hi.indexOf && o.hi.indexOf(i) > -1));
        s += '<rect class="bar" data-i="' + i + '" x="' + x + '" y="' + (Tp + ph - hh) + '" width="' + bw + '" height="' + hh + '" rx="3" fill="' + (hi ? '#ffc233' : (o.colors ? o.colors[i % o.colors.length] : '#0e8f7e')) + '" stroke="#14213d" stroke-width="1.8" style="' + (o.interactive ? 'cursor:pointer' : '') + '"/>' + (o.interactive ? '<rect class="bhv" x="' + (x - 6) + '" y="' + (Tp + ph - hh - 6) + '" width="' + (bw + 12) + '" height="' + (hh + 12) + '" rx="' + ((bw + 12) / 10) + '" fill="rgba(20,33,61,.08)" stroke="rgba(20,33,61,.45)" stroke-width="1.5" stroke-dasharray="3 3"/>' : '');
        s += '<text x="' + (x + bw / 2) + '" y="' + (py(0) + 16) + '" text-anchor="middle" font-size="12.5" fill="#14213d" font-family="Vazirmatn,sans-serif">' + o.labels[i] + '</text>';
        if (o.guideEdge && o.guide === i) { s += '<line x1="' + L + '" y1="' + py(o.vals[i]) + '" x2="' + x + '" y2="' + py(o.vals[i]) + '" stroke="#26364a" stroke-width="3" stroke-dasharray="5 4"/>'; }
        if (o.guide === i) { s += '<line x1="' + L + '" y1="' + py(o.vals[i]) + '" x2="' + x + '" y2="' + py(o.vals[i]) + '" stroke="#d6457a" stroke-width="2" stroke-dasharray="5 4"/>'; }
        if (o.showVals || (o.showAt === i)) { s += '<text x="' + (x + bw / 2) + '" y="' + (Tp + ph - hh - 5) + '" text-anchor="middle" font-size="12" font-weight="bold" fill="#14213d" font-family="Vazirmatn,sans-serif">' + fa(nf(o.vals[i])) + '</text>'; }
      }
      return s + gs + '</svg>';
    }
  window.BarChart = { svg: svg };
})();
