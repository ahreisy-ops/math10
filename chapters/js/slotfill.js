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
  var CSS = [
    '.sf-cards{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0;min-height:48px}',
    '.sf-card{min-width:64px;min-height:48px;padding:6px 14px;border:2px solid var(--ink);border-radius:10px;background:#fff;font:inherit;font-size:1rem;color:var(--ink);box-shadow:2px 2px 0 var(--ink);cursor:grab;touch-action:none;user-select:none}',
    '.sf-card:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink);cursor:grabbing}.sf-card.on{background:var(--mark,#ffc233)}',
    '.sf-slots{display:flex;gap:6px;justify-content:center;direction:ltr;margin:25px 0 4px}',
    '.sf-slot{flex:1;max-width:96px;min-height:70px;border:2px dashed #9aa6b8;border-radius:12px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:#fff;position:relative;user-select:none}',
    '.sf-slot:hover{border-color:var(--accent-dark,#2a7f74);background:#eef5fb}.sf-slot.over{border-style:solid;border-color:var(--accent,#2a9d8f);background:#e6f6f3}',
    '.sf-slot .no{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#fff;border:2px solid var(--line,#d5dde8);border-radius:999px;font:bold .7rem Tahoma;padding:0 7px;color:var(--ink-soft,#5b6678)}',
    '.sf-slot.fill{background:#fbe4ec;border-style:solid;border-color:var(--ink);box-shadow:2px 2px 0 var(--ink);touch-action:none;cursor:grab}',
    '.sf-slot.ok{background:#d2f0e9;border-color:var(--accent,#2a9d8f);box-shadow:2px 2px 0 var(--accent,#2a9d8f)}',
    '.sf-slot.bd{background:#fbd5d5;border-color:#b23a3a;box-shadow:2px 2px 0 #b23a3a}',
    '.sf-caps{display:flex;justify-content:space-between;align-items:center;direction:ltr;font-size:.8rem;color:var(--ink-soft,#5b6678);margin:0 4px 8px}.sf-caps a{color:var(--accent-dark,#2a7f74);text-decoration:underline;cursor:pointer}',
    '@media(prefers-reduced-motion:reduce){.sf-card:active{transform:none}}'
  ].join('');
  var skipUntil = 0;   /* بعد از کشیدنِ لمسی، کلیکِ پشت‌سرش نادیده گرفته می‌شود */

  function css() { if (document.getElementById('sf-css')) { return; } var s = document.createElement('style'); s.id = 'sf-css'; s.textContent = CSS; document.head.appendChild(s); }

  function html(o) {
    var caps = o.caps, h;
    css();
    h = '<div class="sf"><div class="sf-cards">' + (o.cards.length ? o.cards.map(function (c) {
      return '<button type="button" class="sf-card' + (o.sel === c.k ? ' on' : '') + '" draggable="true" data-sfc="' + c.k + '">' + c.h + '</button>';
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
