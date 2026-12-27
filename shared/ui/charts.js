/* نمودارهای SVG مشترک (ماژول charts): Charts.bar(o, nf) · Charts.pie(vals, labs, cols, sz) · Charts.line(labels, vals, o) */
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
      function pie(vals, labs, cols, sz) {
      var tot = vals.reduce(function (a, b) { return a + b; }, 0), a0 = -Math.PI / 2, s = '<svg viewBox="0 0 220 220" style="max-width:' + (sz || 220) + 'px;display:block;margin:6px auto" aria-hidden="true">';
      vals.forEach(function (v, k) { var a1 = a0 + v / tot * 2 * Math.PI, x0 = 110 + 96 * Math.cos(a0), y0 = 110 + 96 * Math.sin(a0), x1 = 110 + 96 * Math.cos(a1), y1 = 110 + 96 * Math.sin(a1), big = (a1 - a0) > Math.PI ? 1 : 0, am = (a0 + a1) / 2; s += '<path d="M110 110 L' + x0 + ' ' + y0 + ' A96 96 0 ' + big + ' 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[k % cols.length] + '" stroke="#14213d" stroke-width="2.5" stroke-linejoin="round"/>' + (labs ? '<text x="' + (110 + 60 * Math.cos(am)) + '" y="' + (110 + 60 * Math.sin(am) + 4) + '" text-anchor="middle" font-size="12" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + labs[k] + '</text>' : ''); a0 = a1; });
      return s + '</svg>';
    }

    function line(labels, vals, o) {
      var fa = window.MathLite.fa; o = o || {}; var W = 340, H = 200, L = 40, Rr = 14, Tp = 18, B = 36, max = o.max, step = o.step, n = labels.length, x = function (i) { return L + (i + 0.5) / n * (W - L - Rr); }, y = function (v) { return Tp + (1 - v / max) * (H - Tp - B); }, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-width:100%;display:block;margin:6px auto;direction:ltr" aria-hidden="true">', v, i, pts = [];
      for (v = 0; v <= max + 1e-9; v += step) { s += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - Rr) + '" y2="' + y(v) + '" stroke="' + (v === 0 ? '#14213d' : '#d5dde8') + '" stroke-width="' + (v === 0 ? 2.2 : 1) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" font-family="Vazirmatn" fill="#14213d">' + fa(v) + '</text>'; }
      s += '<line x1="' + L + '" y1="' + Tp + '" x2="' + L + '" y2="' + y(0) + '" stroke="#14213d" stroke-width="2.2"/>';
      vals.forEach(function (q, k) { pts.push(x(k) + ',' + y(q)); });
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#d6457a" stroke-width="3" stroke-linejoin="round"/>';
      vals.forEach(function (q, k) { s += '<circle cx="' + x(k) + '" cy="' + y(q) + '" r="4.5" fill="#ffc233" stroke="#14213d" stroke-width="2"/><text x="' + x(k) + '" y="' + (y(0) + 16) + '" text-anchor="middle" font-size="12" font-family="Vazirmatn" fill="#14213d">' + labels[k] + '</text>'; });
      return s + '</svg>';
    }

  window.Charts = { bar: svg, pie: pie, line: line };
})();
