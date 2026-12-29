/* کارت‌های انتخابی (مشترک): با زدنِ کارت، همان کارت بزرگ می‌شود و کل محدوده را می‌گیرد.
   CardPick(host, { cards: [{ k, mark, title, desc }], gridClass, coverClass, scroll, minHeight, open(k, cover), close() })
   محتوای داخل کارتِ باز را فراخواننده در open می‌سازد؛ دکمهٔ .x کارت را می‌بندد. */
(function () {
  'use strict';
  window.CardPick = function (host, o) {
    host.innerHTML = window.MathLite.renderRich('<div class="cards"><div class="cgrid ' + (o.gridClass || '') + '">' + o.cards.map(function (c) {
      return '' + UI.btn({ type: 'plain', cls: 'cd', data: { k: c.k }, raw: o.scroll ? 'data-scroll="' + o.scroll + '"' : '', text: '<span class="cs">' + c.mark + '</span><b>' + c.title + '</b><small>' + c.desc + '</small>' }) + '';
    }).join('') + '</div><div class="cover ' + (o.coverClass || '') + '" hidden></div></div>');
    var wrap = host.querySelector('.cards'), grid = wrap.querySelector('.cgrid'), cover = wrap.querySelector('.cover');
    var back = null, busy = false;   /* back: جای کارتِ انتخابی نسبت به کادرِ باز */
    var still = function () { return !cover.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var small = function () { return { transformOrigin: '0 0', transform: 'translate(' + back.x + 'px,' + back.y + 'px) scale(' + back.w + ',' + back.h + ')', opacity: 0.3 }; };
    var full = { transformOrigin: '0 0', transform: 'none', opacity: 1 };
    function grow(from) {
      var to = cover.getBoundingClientRect();
      back = null;
      if (still() || !to.width) { return; }
      back = { x: from.left - to.left, y: from.top - to.top, w: from.width / to.width, h: from.height / to.height };
      cover.animate([small(), full], { duration: 450, easing: 'cubic-bezier(.2,.9,.25,1.12)' });
    }
    function shrink() {
      var done = function () {
        busy = false; cover.hidden = true; grid.hidden = false;
        if (!still()) { grid.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); }
        if (o.close) { o.close(); }
      };
      if (still() || !back) { done(); return; }
      busy = true;
      cover.animate([full, small()], { duration: 320, easing: 'ease-in' }).onfinish = done;
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || busy) { return; }
      if (b.classList.contains('cd')) {
        var from = b.getBoundingClientRect(), h = Math.max(grid.offsetHeight, o.minHeight || 0);
        grid.hidden = true; cover.hidden = false; cover.style.animation = 'none'; cover.style.minHeight = h + 'px';
        o.open(b.dataset.k, cover); grow(from);
      } else if (b.classList.contains('x')) {
        shrink();
      }
    });
    return { wrap: wrap, grid: grid, cover: cover };
  };
})();
