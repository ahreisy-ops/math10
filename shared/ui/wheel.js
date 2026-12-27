/* چرخ شانس SVG (ماژول wheel): Wheel.parts(parts, cols) · Wheel.seg(arr, n, interactive) */
(function () {
  'use strict';
  var fa = window.MathLite.fa;
  function f2(v) { return v.toFixed(2); }
    function parts(parts, cols) {   // parts: اندازهٔ نسبی هر قسمت؛ cols: رنگ هر قسمت
      var tot = parts.reduce(function (a, b) { return a + b; }, 0), a0 = -Math.PI / 2, s = '<svg viewBox="0 0 240 240" aria-hidden="true">', i, a1, x0, y0, x1, y1, big;
      if (parts.length === 1) { s += '<circle cx="120" cy="120" r="108" fill="' + cols[0] + '" stroke="#14213d" stroke-width="3"/>'; }
      else {
        parts.forEach(function (p, k) { a1 = a0 + p / tot * 2 * Math.PI; x0 = 120 + 108 * Math.cos(a0); y0 = 120 + 108 * Math.sin(a0); x1 = 120 + 108 * Math.cos(a1); y1 = 120 + 108 * Math.sin(a1); big = (a1 - a0) > Math.PI ? 1 : 0; s += '<path d="M120 120 L' + x0 + ' ' + y0 + ' A108 108 0 ' + big + ' 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[k] + '" stroke="#14213d" stroke-width="3" stroke-linejoin="round"/>'; a0 = a1; });
      }
      return s + '<circle cx="120" cy="120" r="9" fill="#fff" stroke="#14213d" stroke-width="3"/></svg>';
    }

      function seg(arr, nn, inter) {
        var a0 = -Math.PI / 2, s = '<svg viewBox="0 0 240 240" ' + (inter ? 'role="group" aria-label="چرخ شانس"' : 'aria-hidden="true"') + '>', i, a1, at;
        for (i = 0; i < nn; i++) {
          a1 = a0 + 2 * Math.PI / nn;
          at = inter ? ' class="seg" data-i="' + i + '" tabindex="0" role="button" aria-pressed="' + (arr[i] ? 'true' : 'false') + '" aria-label="قسمت ' + fa(i + 1) + '"' : '';
          s += '<path' + at + ' d="M120 120 L' + f2(120 + 108 * Math.cos(a0)) + ' ' + f2(120 + 108 * Math.sin(a0)) + ' A108 108 0 0 1 ' + f2(120 + 108 * Math.cos(a1)) + ' ' + f2(120 + 108 * Math.sin(a1)) + ' Z" fill="' + (arr[i] ? '#7fd0c3' : '#fde7ef') + '" stroke="#14213d" stroke-width="3" stroke-linejoin="round"/>';
          a0 = a1;
        }
        return s + '<circle cx="120" cy="120" r="9" fill="#fff" stroke="#14213d" stroke-width="3" pointer-events="none"/></svg>';
      }

  window.Wheel = { parts: parts, seg: seg };
})();
