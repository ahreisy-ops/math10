/* table.js — ماژول مشترک جدول (درس‌ها، آزمون و فایل نتیجه). تنها منبع ظاهر جدول‌ها.
   TableKit.build(rows, o)  ← رشتهٔ HTML جدول
     rows : آرایهٔ ردیف‌ها؛ هر ردیف آرایهٔ سلول‌ها یا {r:[...], c:'کلاس ردیف', a:'صفت‌ها'}
            هر سلول: متن/عدد یا {h:'HTML', c:'کلاس', a:'صفت‌ها', span:تعداد ستون، t:'th'|'td'}
     o.head : 'col' (پیش‌فرض: سطر اول رنگی) | 'row' (ستون اول رنگی) | 'both' (هر دو) | 'none'
     o.cls  : کلاس‌های اضافهٔ جدول — ltr (چپ‌به‌راست) · fixed (عرض ثابت) · compact (جمع‌وجور و بدون شکستن خط)
     o.attr : صفت‌های اضافهٔ <table> · o.colCls: کلاسِ سلول‌های هر ستون · o.wrap:false ← بدون قاب .tw
   TableKit.css : متن CSS (به صفحه تزریق می‌شود؛ آزمون آن را داخل فایل نتیجه هم می‌گذارد) */
(function () {
  'use strict';
  var CSS =
    '.tw{overflow-x:auto;margin:12px 0}' +
    ':where(.tb){border-collapse:separate;border-spacing:0;width:100%;margin:8px auto;font-size:.95rem;border:2px solid var(--ink,#14213d);border-radius:10px;overflow:hidden}' +
    '.tw>.tb{margin:0 auto}' +
    ':where(.tb) th,:where(.tb) td{padding:8px 10px;text-align:center;border-bottom:1.5px solid var(--line,#c9d3e1)}' +
    ':where(.tb) tr:last-child>*{border-bottom:0}' +
    ':where(.tb) th{background:var(--ink,#14213d);color:var(--white,#fff);font-size:.9rem;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    ':where(.tb) th[scope=col]:not(:last-child){border-inline-end:1px dashed var(--white,#fff)}' +
    ':where(.tb) td{border-inline-end:1px dashed var(--ink,#14213d)}' +
    ':where(.tb) td:last-child{border-inline-end:0}' +
    ':where(.tb) td:first-child{font-weight:bold}' +
    ':where(.tb) td.l{text-align:justify}' +
    ':where(.tb) td .katex{font-size:1.08em}' +
    '.tb.ltr{direction:ltr;unicode-bidi:isolate}' +
    '.tb.fixed{table-layout:fixed}' +
    '.tb.compact{width:auto;font-size:inherit}' +
    '.tb.compact th,.tb.compact td{padding:2px 9px;min-width:34px;white-space:nowrap}' +
    '.tb td.hv,.tb tr.pickr:hover>td{box-shadow:inset 0 0 0 99px rgba(15,143,125,.28)}' +
    '.tb td.pk:hover{box-shadow:inset 0 0 0 2px #0f8f7d,inset 0 0 0 99px rgba(15,143,125,.32)}' +
    '.tb.cd-tab td.pk.hv:hover{box-shadow:inset 0 0 0 99px rgba(15,143,125,.28)}';

  function build(rows, o) {
    o = o || {};
    var head = o.head || 'col', hr = head === 'col' || head === 'both', hc = head === 'row' || head === 'both', cc = o.colCls || [];
    var h = '<table class="tb' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attr ? ' ' + o.attr : '') + '>';
    rows.forEach(function (row, i) {
      var cells = Array.isArray(row) ? row : row.r;
      h += '<tr' + (row.c ? ' class="' + row.c + '"' : '') + (row.a ? ' ' + row.a : '') + '>';
      cells.forEach(function (x, j) {
        var d = (x !== null && typeof x === 'object') ? x : { h: x }, isTh = (hr && i === 0) || (hc && j === 0), cl, tag;
        if (d.t) { isTh = d.t === 'th'; }
        tag = isTh ? 'th' : 'td';
        cl = [d.c, !isTh && cc[j]].filter(Boolean).join(' ');
        h += '<' + tag + (isTh ? ' scope="' + (hr && i === 0 ? 'col' : 'row') + '"' : '') + (cl ? ' class="' + cl + '"' : '') + (d.span ? ' colspan="' + d.span + '"' : '') + (d.a ? ' ' + d.a : '') + '>' + (d.h === undefined || d.h === null ? '' : d.h) + '</' + tag + '>';
      });
      h += '</tr>';
    });
    h += '</table>';
    return o.wrap === false ? h : '<div class="tw">' + h + '</div>';
  }

  window.TableKit = { build: build, css: CSS };
  if (document.head && !document.getElementById('tbl-css')) {
    var st = document.createElement('style'); st.id = 'tbl-css'; st.textContent = CSS; document.head.appendChild(st);
  }
})();
