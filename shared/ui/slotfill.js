/* slotfill — «خانه‌های مرتب»: کارت‌ها را در خانه‌های شماره‌دار بچین
   (کشیدن با ماوس یا لمس، یا انتخاب کارت و زدن روی خانه). مستقل از بقیهٔ کد؛ هم آزمون و هم درسنامه استفاده می‌کنند.
   وضعیت (خانه‌ها و کارت انتخابی) را فراخواننده نگه می‌دارد؛ این فایل فقط ظاهر، کشیدن و قاعدهٔ جابه‌جایی را می‌دهد.

   SlotFill.html({ cards:[{k,h}], slots:[{t,h,n,cls}], sel, empty, caps:[چپ,وسط,راست] })
       cards: کارت‌های آزاد (k = شناسهٔ کارت، h = متن) · slots: t = شناسهٔ کارتِ داخل خانه یا null، h = متن، n = شمارهٔ خانه، cls = ok یا bd
   SlotFill.wire(root, { move(token, from, to), pick(token), slot(k) }, o?)   ← بعد از هر بار ساخته‌شدن HTML صدا زده شود
   SlotFill.place(slots, token, from, to) ← قاعدهٔ جابه‌جایی؛ اگر تغییری داد true
   SlotFill.tap(slots, sel, k)            ← زدنِ روی خانه: کارتِ انتخابی را بگذار، یا کارتِ خانه را برگردان؛ اگر تغییری داد true */
(function () {
  'use strict';
  var skipUntil = 0;   /* بعد از کشیدنِ لمسی، کلیکِ پشت‌سرش نادیده گرفته می‌شود */

  function html(o) {
    var caps = o.caps, h;
    h = '<div class="sf"><div class="sf-cards">' + (o.cards.length ? o.cards.map(function (c) {
      return '' + UI.btn({ type: 'tile', cls: 'sf-card' + (o.sel === c.k ? ' on' : ''), attrs: { draggable: 'true' }, data: { sfc: c.k }, text: c.h }) + '';
    }).join('') : (o.empty || '')) + '</div><div class="sf-slots">' + o.slots.map(function (s, k) {
      var filled = s.t !== null && s.t !== undefined;
      return '<div class="sf-slot' + (filled ? ' fill' : '') + (s.cls ? ' ' + s.cls : '') + '" data-sfs="' + k + '"' + (filled ? ' data-sft="' + s.t + '"' : '') + ' draggable="' + filled + '"><span class="no">' + (s.n === undefined ? k + 1 : s.n) + '</span>' + (s.h || '') + '</div>';
    }).join('') + '</div>';
    if (caps) { h += '<div class="sf-caps"><span>' + caps[0] + '</span><span>' + (caps[1] || '') + '</span><span>' + caps[2] + '</span></div>'; }
    return h + '</div>';
  }

  /* قاعدهٔ جابه‌جایی: کارت آزاد (from = null) یا کارتِ یک خانه، به خانهٔ to؛ اگر خانه پر بود جابه‌جا می‌شوند */
  function place(slots, token, from, to) {
    var old;
    if (token === null || token === undefined || isNaN(to) || to < 0 || to >= slots.length || from === to) { return false; }
    old = slots[to];
    if (from === null) { if (slots.indexOf(token) >= 0) { return false; } }
    else if (slots[from] !== token) { return false; }
    slots[to] = token; if (from !== null) { slots[from] = old; }
    return true;
  }

  function tap(slots, sel, k) {
    sel = sel === undefined ? null : sel;
    if (slots[k] !== null && sel === null) { slots[k] = null; return true; }
    if (sel !== null) { slots[k] = sel; return true; }
    return false;
  }

  /* o (اختیاری، برای صفحه‌هایی که ظاهرِ خودشان را دارند و فقط کشیدن را از اینجا می‌گیرند):
     self: خودِ root شنونده بگیرد · card/slot/filled: انتخاگرِ کارت، خانه و خانهٔ پر · cardToken(el) · slotIndex(el) · slotToken(el)
     noClick: کلیک را اینجا کنترل نکن · dragging: کلاسِ موقتِ root هنگام کشیدنِ لمسی · over: کلاسِ خانهٔ زیرِ کارت */
  function wire(root, cb, o) {
    o = o || {};
    var el = o.self ? root : root.querySelector('.sf'), drag = null, touch = null;
    var CARD = o.card || '.sf-card', SLOT = o.slot || '.sf-slot', FILL = o.filled || '.sf-slot.fill', OVER = o.over || 'over';
    var tokOf = o.cardToken || function (c) { return +c.dataset.sfc; };
    var idxOf = o.slotIndex || function (x) { return +x.dataset.sfs; };
    var fillTok = o.slotToken || function (x) { return +x.dataset.sft; };
    if (!el) { return; }
    function slotAt(x, y) { var t = document.elementFromPoint(x, y); return t && t.closest(SLOT); }
    function clearOver() { el.querySelectorAll('.' + OVER).forEach(function (x) { x.classList.remove(OVER); }); }
    function grab(target) {
      var c = target.closest(CARD), x = target.closest(FILL);
      if (c) { return c.disabled ? null : { token: tokOf(c), from: null }; }
      if (x) { return x.disabled ? null : { token: fillTok(x), from: idxOf(x) }; }
      return null;
    }
    el.addEventListener('dragstart', function (e) {
      drag = grab(e.target); if (!drag) { return; }
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(drag.token)); }
    });
    el.addEventListener('dragover', function (e) { var x = e.target.closest(SLOT); if (x && drag) { e.preventDefault(); if (e.dataTransfer) { e.dataTransfer.dropEffect = 'move'; } clearOver(); x.classList.add(OVER); } });
    el.addEventListener('dragleave', function (e) { var x = e.target.closest(SLOT); if (x && !x.contains(e.relatedTarget)) { x.classList.remove(OVER); } });
    el.addEventListener('drop', function (e) { var x = e.target.closest(SLOT), d = drag; drag = null; clearOver(); if (x && d) { e.preventDefault(); cb.move(d.token, d.from, idxOf(x)); } });
    el.addEventListener('dragend', function () { drag = null; clearOver(); });
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') { return; }
      var g = grab(e.target); if (g) { touch = { x: e.clientX, y: e.clientY, moved: false, token: g.token, from: g.from }; }
    });
    el.addEventListener('pointermove', function (e) {
      if (!touch) { return; }
      if (Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > 9) { touch.moved = true; e.preventDefault(); if (o.dragging) { el.classList.add(o.dragging); } }
      if (touch.moved) { var x = slotAt(e.clientX, e.clientY); clearOver(); if (x) { x.classList.add(OVER); } }
    }, { passive: false });
    el.addEventListener('pointerup', function (e) {
      if (!touch) { return; } var d = touch; touch = null; clearOver(); if (o.dragging) { el.classList.remove(o.dragging); }
      if (d.moved) { skipUntil = Date.now() + 500; var x = slotAt(e.clientX, e.clientY); if (x) { e.preventDefault(); cb.move(d.token, d.from, idxOf(x)); } }
    });
    el.addEventListener('pointercancel', function () { touch = null; clearOver(); if (o.dragging) { el.classList.remove(o.dragging); } });
    if (o.noClick) { return; }
    el.addEventListener('click', function (e) {
      var c = e.target.closest(CARD), x = e.target.closest(SLOT);
      if (Date.now() < skipUntil) { return; }
      if (c) { cb.pick(tokOf(c)); } else if (x) { cb.slot(idxOf(x)); }
    });
  }

  window.SlotFill = { html: html, wire: wire, place: place, tap: tap };
})();
