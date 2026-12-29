/* ==========================================================================
   math.js — نمایش فرمول‌ها با KaTeX برای صفحهٔ منو
   همان منطق js/app.js (رقم فارسی، تبدیل خودکار عبارت‌های ریاضی به LaTeX، KaTeX محلی)
   ========================================================================== */
(function () {
  'use strict';
  /* ---------- رقم: تنها جای تبدیل رقم لاتین و فارسی ---------- */
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  function fa(s) {
    return String(s).replace(/\d/g, function (d) { return FA[d]; });
  }
  function latin(s) { return String(s).replace(/[۰-۹]/g, function (d) { return String(FA.indexOf(d)); }); }
  /* ---------- جهت: تنها جای ساخت ایزوله‌ها ---------- */
  function ltr(s) { return '\u2066' + s + '\u2069'; }
  function rtl(s) { return '\u2067' + s + '\u2069'; }
  function ltrHtml(s) { return '<bdi style="direction:ltr;unicode-bidi:isolate">' + s + '</bdi>'; }
  // تبدیل رقم‌ها به فارسی فقط در متن (نه داخل تگ‌ها)
  /* عدد علامت‌دار/اعشاری/کسری در متن راست‌به‌چپ جابه‌جا نشود: ایزولهٔ چپ‌به‌راست (کاراکتر، نه تگ؛ پس در متن ساده هم کار می‌کند) */
  function isoNum(txt) {
    return txt.replace(/(^|[\s(\[])((?:[-−]|&minus;)?\d+(?:[.٫]\d+)*(?:\/\d+)?%?)/g, function (m, pre, num) {
      if (!/^[-−&]|[.٫\/]/.test(num)) { return m; }
      return pre + ltr(num.replace(/^-/, '−'));
    });
  }
  function faHtml(s) {
    return String(s).replace(/(<[^>]*>)|([^<]+)/g, function (m, tag, txt) {
      if (tag) { return tag; }
      return fa(isoNum(txt));
    });
  }
  /* ---------- ریاضی: LaTeX با KaTeX (نسخهٔ محلی کنار فایل‌های chapterN.html) ----------
     در داده‌ها فرمول‌ها به‌صورت $...$ نوشته می‌شوند. عبارت‌های ریاضی سادهٔ بدون $ که میان متن فارسی آمده باشند
     هم خودکار تشخیص داده و به LaTeX تبدیل می‌شوند. رقم‌ها (و اعشار) داخل فرمول فارسی می‌شوند.
     صفحهٔ آزمون: خروجی HTML ی KaTeX ؛ فایل نتیجه (که پوشهٔ KaTeX را ندارد): خروجی MathML. */
  var MATH_MODE = 'html';
  var SUPDIG = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

  function symbolsToTex(t) {
    t = t.replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/[−–]/g, '-').replace(/×/g, '\\times ').replace(/÷/g, '\\div ')
      .replace(/≥/g, '\\ge ').replace(/≤/g, '\\le ').replace(/≠/g, '\\ne ').replace(/≈/g, '\\approx ')
      .replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/⊆/g, '\\subseteq ').replace(/⊂/g, '\\subset ')
      .replace(/∪/g, '\\cup ').replace(/∩/g, '\\cap ').replace(/∞/g, '\\infty ').replace(/π/g, '\\pi ')
      .replace(/±/g, '\\pm ').replace(/…/g, '\\ldots ').replace(/′/g, "'").replace(/°/g, '^{\\circ}')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^{' + m.replace(/./g, function (c) { return SUPDIG[c]; }) + '}'; });
    return t.replace(/√\(([^()]*)\)/g, '\\sqrt{$1}').replace(/√\s*(\d+(?:\.\d+)?|[A-Za-z])/g, '\\sqrt{$1}');
  }
  function persianTex(t) {
    return t.replace(/[\d۰-۹]+/g, function (m) {
      return '\\text{' + fa(m) + '}\\vphantom{A}';
    });
  }
  function texToPlain(t) {   // نمایش ساده وقتی KaTeX در دسترس نیست
    var s = symbolsToTex(t), prev;
    do { prev = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)'); } while (s !== prev);
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\times ?/g, '×').replace(/\\div ?/g, '÷').replace(/\\ge ?/g, '≥')
      .replace(/\\le ?/g, '≤').replace(/\\ne ?/g, '≠').replace(/\\approx ?/g, '≈').replace(/\\in ?/g, '∈').replace(/\\notin ?/g, '∉')
      .replace(/\\subseteq ?/g, '⊆').replace(/\\subset ?/g, '⊂').replace(/\\cup ?/g, '∪').replace(/\\cap ?/g, '∩')
      .replace(/\\infty ?/g, '∞').replace(/\\pi ?/g, 'π').replace(/\\pm ?/g, '±').replace(/\\ldots ?/g, '…')
      .replace(/\^\{\\circ\}/g, '°').replace(/\\([{}])/g, '$1').replace(/\^\{([^{}]*)\}/g, '^$1').replace(/-/g, '−');
    return s;
  }
  /* آماده‌سازی TeX: نمادها ← رقم فارسی ← (در حالت mathml) حذف vphantom */
  function prepareTex(tex) {
    var t = persianTex(symbolsToTex(tex));
    return MATH_MODE === 'mathml' ? t.replace(/\\vphantom\{A\}/g, '') : t;
  }
  function renderTex(tex) {
    var t = prepareTex(tex);
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        /* در درس‌ها \checkmark و ضربدرِ قرمز همان نشانِ گردِ K.mark می‌شوند */
        if (window.CourseKit && MATH_MODE !== 'mathml') {
          t = t.replace(/\{\\color\{\w+\}\s*\\checkmark\}|\\checkmark/g, '\\htmlClass{vm vm-round vm-ok}{\\text{✓}}')
            .replace(/\{\\color\{crimson\}\s*\\times\}/g, '\\htmlClass{vm vm-round vm-bad}{\\text{✗}}');
        }
        var out = window.katex.renderToString(t, { trust: function (c) { return c.command === '\\htmlClass'; }, throwOnError: false, strict: 'ignore', displayMode: false, output: MATH_MODE === 'mathml' ? 'mathml' : 'html' });
        /* منبع TeX فرمول‌های بلندِ رابطه‌دار نگه داشته می‌شود تا courses/js/mathfit.js بتواند روی صفحهٔ باریک آن‌ها را چندخطی کند */
        if (tex.length > 12 && /[=<>≤≥≈⇒]|\\(?:le|ge|lt|gt|Rightarrow|approx)/.test(tex)) { out = out.replace('<span class="katex">', '<span class="katex" data-tex="' + esc(tex) + '">'); }
        return out;
      } catch (e) { /* ادامه با نمایش ساده */ }
    }
    return '<span class="m">' + faHtml(texToPlain(tex).replace(/&/g, '&amp;').replace(/</g, '&lt;')) + '</span>';
  }

  var MCH = '0-9٠-٩۰-۹A-Za-zπ√∞∈∉⊂⊆∪∩′°²³¹⁴-⁹±×÷=≤≥≠≈+\\-−–/^|,()\\[\\]{}…\\uE000-\\uE003';
  var TOK = '(?:&lt;|&gt;|[' + MCH + ']|[.:](?=[0-9٠-٩۰-۹]))';
  var RUN_RE = new RegExp(TOK + '(?:' + TOK + '|\\s(?=' + TOK + '))*', 'g');
  var START_RE = /^(?:&lt;|&gt;|[0-9٠-٩۰-۹A-Za-zπ√∞−+(\[{|])/;
  var CONTENT_RE = /[0-9٠-٩۰-۹A-Za-zπ√∞∈∉⊂⊆∪∩=≤≥≠≈+−×÷]|&lt;|&gt;/;
  /* تکه‌های $...$ و متن معمولی را جدا می‌کند؛ هر تکه به تابع خودش می‌رود */
  var TEX_SPLIT = /(\$[^$]*\$)/;
  function mapMath(str, onText, onTex) {
    return str.split(TEX_SPLIT).map(function (p) {
      return (p.length > 1 && p.charAt(0) === '$' && p.charAt(p.length - 1) === '$') ? onTex(p) : onText(p);
    }).join('');
  }
  function keep(p) { return p; }
  function countOf(str, ch) { return str.split(ch).length - 1; }
  function runToTex(c) {
    c = c.replace(/\{/g, '\\{').replace(/\}/g, '\\}')
      .replace(/\uE000/g, '^{').replace(/\uE001/g, '}').replace(/\uE002/g, '_{').replace(/\uE003/g, '}');
    return symbolsToTex(c);
  }
  function wrapRun(m) {
    var lead = '', trail = '', core = m, pairs = [['(', ')'], ['[', ']'], ['{', '}']], k, again;
    while (core && !START_RE.test(core)) { lead += core.charAt(0); core = core.slice(1); }
    while (core && /[\s.,:;]$/.test(core)) { trail = core.slice(-1) + trail; core = core.slice(0, -1); }
    do {
      again = false;
      for (k = 0; k < pairs.length; k++) {
        if (core.slice(-1) === pairs[k][1] && countOf(core, pairs[k][1]) > countOf(core, pairs[k][0])) { trail = core.slice(-1) + trail; core = core.slice(0, -1); again = true; }
        if (core.slice(-1) === pairs[k][0] && countOf(core, pairs[k][0]) > countOf(core, pairs[k][1])) { trail = core.slice(-1) + trail; core = core.slice(0, -1); again = true; }
        if (core.charAt(0) === pairs[k][0] && countOf(core, pairs[k][0]) > countOf(core, pairs[k][1])) { lead += core.charAt(0); core = core.slice(1); again = true; }
      }
      while (core && /[\s.,:;]$/.test(core)) { trail = core.slice(-1) + trail; core = core.slice(0, -1); again = true; }
    } while (again);
    if (!core || !CONTENT_RE.test(core) || /^[0-9٠-٩۰-۹.,٫]+$/.test(core)) { return m; }   // فقط عدد = متن فارسی عادی
    return lead + '$' + runToTex(core) + '$' + trail;
  }
  /* ---------- ۲) تشخیص ریاضیِ بدون $ (فقط در متن، نه داخل تگ‌ها/SVG/فرمول‌های موجود) ----------
     detectText دو گذر دارد: اول عبارت‌ها (wrapRun)، بعد عدد تنهای نشانه‌دار (منفی، اعشار، هزارگان، کسر، درصد، درجه)
     در تکه‌هایی که هنوز فرمول نشده‌اند. autoMath فقط تگ‌ها را کنار می‌گذارد. */
  var NUMSHAPE_RE = /(^|[^\w\u0600-\u06FF.])((?:[-−]|&minus;)?[0-9۰-۹]+(?:,[0-9۰-۹]{3})*(?:[.٫][0-9۰-۹]+)?(?:\/[0-9۰-۹]+)?(?:%|°)?)/g;
  function numShapes(txt) {
    return txt.replace(NUMSHAPE_RE, function (m, pre, num) {
      var neg = /^(?:[-−]|&minus;)/.test(num), tex;
      if (neg && pre && !/[\s(\[«]/.test(pre)) { return m; }
      if (!neg && !/[,.٫\/%°]/.test(num)) { return m; }
      tex = latin(num.replace(/^(?:[-−]|&minus;)/, '-'))
        .replace(/٫/g, '.').replace(/,/g, '{,}').replace(/%/g, '\\%').replace(/°/g, '^\\circ');
      return pre + '$' + tex + '$';
    });
  }
  function detectText(q) { return mapMath(q.replace(RUN_RE, wrapRun), numShapes, keep); }
  function autoMath(html) {
    var src = String(html).replace(/<sup>/g, '\uE000').replace(/<\/sup>/g, '\uE001').replace(/<sub>/g, '\uE002').replace(/<\/sub>/g, '\uE003');
    var parts = src.split(/(<[^>]*>)/), out = '', stack = [], skip = 0, svg = 0, i, p, isM, w;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (p.charAt(0) === '<' && p.charAt(p.length - 1) === '>') {
        if (/^<svg\b/i.test(p)) { svg++; }
        else if (/^<\/svg/i.test(p)) { svg--; }
        else if (/^<span\b/i.test(p)) { isM = /class=["']m["']|dir=["']ltr["']/.test(p); stack.push(isM); if (isM) { skip++; } }
        else if (/^<\/span/i.test(p)) { w = stack.pop(); if (w) { skip--; } }
        out += p;
      } else if (skip > 0 || svg > 0) {
        out += p;
      } else {
        out += mapMath(p, detectText, keep);
      }
    }
    return out.replace(/\uE000/g, '<sup>').replace(/\uE001/g, '</sup>').replace(/\uE002/g, '<sub>').replace(/\uE003/g, '</sub>');
  }
  /* ==========================================================================
     خط لوله: ۱) نرمال‌سازی  ۲) تشخیص ریاضی  ۳) آماده‌سازی TeX  ۴) جهت  ۵) خروجی بر اساس مقصد
     renderRich (مقصد HTML) و plainRich (متن ساده) و attrValue (ویژگی) ورودی‌های خط لوله‌اند.
     ========================================================================== */
  /* ۱) نرمال‌سازی */
  /* «$x=1 \text{یا} x=2$» دو فرمول جدا با «یا/و» بینشان نمایش داده می‌شود */
  function splitOr(html) {
    return String(html).replace(/\$([^$]*\\text\{(?:یا|و)\}[^$]*)\$/g, function (m, body) {
      var parts = body.split(/\\ ?\\text\{(یا|و)\}\\ ?/);
      if (parts.length < 2) { return m; }
      return ltrHtml(parts.map(function (p, i) { return i % 2 ? ' ' + p + ' ' : '$' + p + '$'; }).join(''));
    });
  }
  function normalize(src) { return splitOr(String(src)); }

  /* ۵) خروجی HTML: فرمول‌ها با KaTeX و بقیهٔ متن با رقم فارسی */
  function toHtml(src) {
    return mapMath(src, faHtml, function (p) { return renderTex(p.slice(1, -1)); });
  }
  function renderRich(html) { return toHtml(autoMath(normalize(html))); }

  /* ۵) خروجی متن ساده (برای گزینه‌های منوی کشویی که HTML نمی‌پذیرند).
     عمداً از نرمال‌سازی و تشخیص ریاضی رد نمی‌شود. */
  function plainRich(str) {
    return faHtml(String(str).replace(/\$([^$]*)\$/g, function (m, t) { return ltr(texToPlain(t)); }));
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* کادر عدد مشترک (آزمون و درسنامه): Input Group با دکمهٔ ± چسبیده به سمت چپ، و نرمال‌ساز ورودی برای نمایش */
  var NUM = {
    /* o: {id, cls, ph, label, value, disabled, sm, signed:false (بدون ±), im (inputmode)} */
    group: function (o) {
      o = o || {};
      var inp = '<input' + (o.id ? ' id="' + o.id + '"' : ' name="num"') + ' class="numin' + (o.cls ? ' ' + o.cls : '') + '" type="text" inputmode="' + (o.im || 'text') + '" dir="ltr" autocomplete="off"' + (o.label ? ' aria-label="' + o.label + '"' : '') + ' placeholder="' + (o.ph == null ? 'جواب' : o.ph) + '"' + (o.value ? ' value="' + esc(o.value) + '"' : '') + (o.disabled ? ' disabled' : '') + (o.attrs ? ' ' + o.attrs : '') + (o.signed === false ? ' data-nosign="1"' : '') + '>';
      if (o.signed === false) { return inp; }
      return '<span class="numgrp' + (o.sm || o.tight ? ' sm' : '') + (o.tight ? ' tight' : '') + (o.gcls ? ' ' + o.gcls : '') + '"><button type="button" class="ngpm" aria-label="تغییر علامت"' + (o.disabled ? ' disabled' : '') + (o.pm ? ' ' + o.pm : '') + '>±</button>' + inp + '</span>';
    },
    /* عدد خام کاربر ← رشتهٔ ASCII (رقم فارسی/عربی، انواع منفی و «٫»)؛ برای قراردادن داخل $...$ و نمایش با KaTeX */
    norm: function (raw) {
      return String(raw).replace(/[$\\{}]/g, '')
        .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
        .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
        .replace(/[−–—]/g, '-').replace(/٫/g, '.');
    }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.numgrp>.ngpm'); if (!b || b.disabled) { return; }
    var i = b.parentNode.querySelector('input'); if (!i || i.disabled) { return; }
    i.value = /^[-−]/.test(i.value) ? i.value.replace(/^[-−]/, '') : '-' + i.value;
    i.dispatchEvent(new Event('input', { bubbles: true })); i.focus({ preventScroll: true });
  });

  /* ارتقای خودکار: هر کادر عددِ .numin که هنوز گروه نیست، Input Group با ± می‌شود (مگر data-nosign یا type≠text یا ± اختصاصی دارد) */
  function enhanceNum(i) {
    if (i.type === 'number' && !i.hasAttribute('min') && i.dataset.nosign === undefined) {   /* type=number کیبورد موبایل منفی ندارد؛ متنی می‌شود و ورودی در جا نرمال می‌شود */
      i.type = 'text'; i.setAttribute('dir', 'ltr'); i.setAttribute('autocomplete', 'off');
      i.addEventListener('input', function () { var n = NUM.norm(i.value); if (n !== i.value) { i.value = n; } });
    }
    if (i.type !== 'text' || i.dataset.nosign !== undefined || i.closest('.numgrp,.fin,.cd-nb,.fr2')) { return; }
    var had = document.activeElement === i, a = i.selectionStart, z = i.selectionEnd, w0 = i.getBoundingClientRect().width;
    var g = document.createElement('span'), b = document.createElement('button');
    g.className = 'numgrp ng-e'; b.type = 'button'; b.className = 'ngpm'; b.setAttribute('aria-label', 'تغییر علامت'); b.textContent = '±';
    if (i.disabled) { b.disabled = true; }
    i.parentNode.insertBefore(g, i); g.appendChild(b); g.appendChild(i);
    if (w0 > 0 && g.getBoundingClientRect().width > w0 + 40) { g.style.width = Math.round(w0) + 'px'; }   /* کادرِ بی‌عرضِ خاص: همان ردپای قبلی (± از خودِ عرض کم می‌شود) */
    if (had) { i.focus({ preventScroll: true }); try { i.setSelectionRange(a, z); } catch (e) { } }
  }
  function enhanceAll(root) { (root.querySelectorAll ? root.querySelectorAll('input.numin') : []).forEach(enhanceNum); if (root.matches && root.matches('input.numin')) { enhanceNum(root); } }
  var busy = false;
  /* جاهایی که از renderRich رد نمی‌شوند (متن ساده، placeholder، aria-label، عنوان صفحه):
     اگر متن فارسی باشد، رقم لاتینِ آن هم خودکار فارسی می‌شود. */
  var FA_LETTER = /[\u0622-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/, ATTRS = ['placeholder', 'title', 'aria-label'];
  function needsFa(v) { return !!v && /\d/.test(v) && FA_LETTER.test(v) && !/[A-Za-z]\d/.test(v); }
  /* ۵) خروجی ویژگی (placeholder، title، aria-label) */
  function attrValue(v, a) {
    var out = needsFa(v) ? plainRich(v) : v;
    /* کادرهای ورودی چپ‌به‌راست‌اند؛ placeholder فارسی باید راست‌به‌چپ چیده شود */
    return (a === 'placeholder' && FA_LETTER.test(v)) ? rtl(out) : out;
  }
  function fixAttr(el, a) {
    var v = el.getAttribute(a);
    if (!v || v.charAt(0) === '\u2067') { return; }
    var out = attrValue(v, a);
    if (out !== v) { el.setAttribute(a, out); }
  }
  function localize(node) {
    if (node.nodeType === 3) {
      var p = node.parentElement;
      if (p && needsFa(node.nodeValue) && !p.closest('.katex, script, style, textarea, code, noscript')) { node.nodeValue = plainRich(node.nodeValue); }
      return;
    }
    if (node.nodeType !== 1) { return; }
    ATTRS.forEach(function (a) { fixAttr(node, a); });
    Array.prototype.forEach.call(node.childNodes || [], localize);
  }
  /* همان کار ناظر صفحه برای رشتهٔ HTMLی که به صفحه وصل نمی‌شود (فایل گزارش آفلاین) */
  function localizeHtml(html) {
    var box = document.createElement('div');
    box.innerHTML = html;
    localize(box);
    return box.innerHTML;
  }
  new MutationObserver(function (ms) {
    if (busy) { return; }
    busy = true;
    ms.forEach(function (m) {
      if (m.type === 'attributes') { fixAttr(m.target, m.attributeName); return; }
      m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { enhanceAll(n); } localize(n); });
    });
    busy = false;
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', function () { enhanceAll(document); localize(document.documentElement); });
  NUM.enhance = enhanceAll;

  /* کسر LaTeX. علامت منفی همیشه پشت خط کسر می‌آید. simplify=true: ساده می‌کند (مخرج ۱ حذف می‌شود).
     n و d می‌توانند متن هم باشند (مثل «a»). */
  function frac(n, d, simplify) {
    if (typeof d === 'number' && d < 0) { n = -n; d = -d; }
    if (simplify) {
      var a = Math.abs(n), b = d, t;
      while (b) { t = a % b; a = b; b = t; }
      if (a) { n /= a; d /= a; }
      if (d === 1) { return String(n); }
    }
    var neg = typeof n === 'number' && n < 0;
    return (neg ? '-' : '') + '\\dfrac{' + (neg ? -n : n) + '}{' + d + '}';
  }

  window.MathLite = {
    renderRich: renderRich, plainRich: plainRich, localizeHtml: localizeHtml,
    /* یک فرمول تنها (بدون $) ← HTML آماده؛ برای جاهایی که رشته مستقیم توی innerHTML می‌رود */
    tex: function (t) { return renderRich('$' + t + '$'); }, faHtml: faHtml, fa: fa, esc: esc, num: NUM, frac: frac,
    ltr: ltr, rtl: rtl
  };
})();
