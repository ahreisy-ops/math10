/* binsort — «بگیر و بنداز»: دسته‌بندی کارت‌ها در سبدها (کشیدن، لمس، یا انتخاب و کلیک)
   K.binSort(host, cfg)
   cfg.ask   : متن راهنما
   cfg.bins  : [{ id, t(عنوان), s(زیرنویس اختیاری) }]
   cfg.items : تابعی که آرایهٔ [{ t(متن کارت), b(id سبد درست), w(توضیح), p(متن کارت داخل سبد؛ اختیاری) }] برمی‌گرداند
   اختیاری: cfg.wrong(item, binId) پیام غلط · cfg.cols · cfg.ltr · cfg.tail(متن پایانی) · cfg.again(متن دکمه) */
(function () {
  'use strict';
  var K = window.CourseKit, rr = window.MathLite.renderRich, fa = window.MathLite.fa, fb = K._i.fb, shuffle = K._u.shuffle;
  var CSS = [
    '.bs-tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.bs-tray.ltr{direction:ltr}',
    '.bs-tile{padding:6px 14px;min-height:40px;border:2px solid var(--ink);border-radius:10px;background:#fff;font:inherit;font-size:1rem;color:var(--ink);box-shadow:2px 2px 0 var(--ink);cursor:grab;touch-action:none}',
    '.bs-tile:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink);cursor:grabbing}.bs-tile.sel{background:var(--mark)}.bs-tile.shk{animation:bsshk .3s}',
    '.bs-grid{display:grid;gap:8px;margin:0 0 8px}',
    '.bs-bin{border:2px dashed var(--ink);border-radius:12px;padding:8px 6px;text-align:center;background:#fff;font:inherit;color:var(--ink);cursor:pointer;min-height:96px}',
    '.bs-bin.hot{background:#fff1bd}.bs-bin.over{border-style:solid;border-color:var(--accent);background:#e6f6f3}.bs-bin:active{transform:translate(1px,1px)}',
    '.bs-bin b{display:block;font-size:.95rem}.bs-bin small{display:block;font-size:.78rem;color:var(--ink-soft);margin-bottom:4px}',
    '.bs-bin>span{display:inline-block;margin:2px;padding:0 6px;border:1.5px solid var(--ink);border-radius:8px;background:#d9f2e3;font-size:.9rem}.bs-grid.ltr .bs-bin>span{direction:ltr}',
    '.bs-end{display:flex;justify-content:center;margin:10px 0 0}',
    '@keyframes bsshk{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}',
    '@media(prefers-reduced-motion:reduce){.bs-tile:active,.bs-bin:active{transform:none}.bs-tile.shk{animation:none}}'
  ].join('');
  function css() { if (document.getElementById('bs-css')) { return; } var s = document.createElement('style'); s.id = 'bs-css'; s.textContent = CSS; document.head.appendChild(s); }

  K.binSort = function (host, cfg) {
    var tiles, sel, placed, wrong, msg, dragT = null, touchDrag = null, skipClick = false;
    css();
    function newGame() {
      tiles = shuffle(cfg.items().slice()).map(function (d) { return { d: d, done: false, shk: false }; });
      sel = -1; wrong = 0; msg = ''; placed = {};
      cfg.bins.forEach(function (b) { placed[b.id] = []; });
      paint();
    }
    function paint() {
      var left = tiles.filter(function (t) { return !t.done; }), ltr = cfg.ltr ? ' ltr' : '', h;
      h = '<p class="ask">' + cfg.ask + '</p><div class="bs-tray' + ltr + '">';
      tiles.forEach(function (t, k) { if (!t.done) { h += '<button type="button" class="bs-tile' + (k === sel ? ' sel' : '') + (t.shk ? ' shk' : '') + '" draggable="true" data-t="' + k + '">' + t.d.t + '</button>'; t.shk = false; } });
      h += '</div><div class="bs-grid' + ltr + '" style="grid-template-columns:repeat(' + (cfg.cols || cfg.bins.length) + ',1fr)">';
      cfg.bins.forEach(function (b) { h += '<button type="button" class="bs-bin' + (sel >= 0 ? ' hot' : '') + '" data-b="' + b.id + '"><b>' + b.t + '</b>' + (b.s ? '<small>' + b.s + '</small>' : '') + placed[b.id].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</button>'; });
      h += '</div>' + msg;
      if (!left.length) { h += fb(wrong <= 1, '<b>همه را درست دسته‌بندی کردی!</b> تعداد اشتباه‌ها: ' + fa(wrong)) + (cfg.tail || '') + '<div class="bs-end"><button type="button" class="btn primary" data-r="1" data-scroll>' + (cfg.again || 'دست جدید') + '</button></div>'; }
      host.innerHTML = rr(h);
    }
    function place(id) {
      var t;
      if (sel < 0) { msg = fb(false, 'اول یک کارت را انتخاب کن.'); paint(); return; }
      t = tiles[sel];
      if (t.d.b === id) { t.done = true; placed[id].push(t.d.p || t.d.t); msg = fb(true, t.d.w || 'درست است!'); sel = -1; }
      else { wrong++; t.shk = true; msg = fb(false, cfg.wrong ? cfg.wrong(t.d, id) : 'این‌جا نیست. دوباره فکر کن.'); }
      paint();
    }
    function binAt(x, y) { var el = document.elementFromPoint(x, y); return el && el.closest('.bs-bin'); }
    function clearOver() { host.querySelectorAll('.bs-bin.over').forEach(function (x) { x.classList.remove('over'); }); }
    host.addEventListener('dragstart', function (e) {
      var c = e.target.closest('.bs-tile'); if (!c) { return; }
      dragT = +c.dataset.t; sel = dragT;
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragT)); }
    });
    host.addEventListener('dragover', function (e) { var b = e.target.closest('.bs-bin'); if (b && dragT !== null) { e.preventDefault(); if (e.dataTransfer) { e.dataTransfer.dropEffect = 'move'; } clearOver(); b.classList.add('over'); } });
    host.addEventListener('dragleave', function (e) { var b = e.target.closest('.bs-bin'); if (b && !b.contains(e.relatedTarget)) { b.classList.remove('over'); } });
    host.addEventListener('drop', function (e) { var b = e.target.closest('.bs-bin'); clearOver(); if (b && dragT !== null) { e.preventDefault(); sel = dragT; dragT = null; place(b.dataset.b); } dragT = null; });
    host.addEventListener('dragend', function () { dragT = null; clearOver(); });
    host.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') { return; }
      var c = e.target.closest('.bs-tile'); if (c) { touchDrag = { x: e.clientX, y: e.clientY, moved: false, k: +c.dataset.t }; }
    });
    host.addEventListener('pointermove', function (e) {
      if (!touchDrag) { return; }
      if (Math.hypot(e.clientX - touchDrag.x, e.clientY - touchDrag.y) > 9) { touchDrag.moved = true; e.preventDefault(); }
      if (touchDrag.moved) { var b = binAt(e.clientX, e.clientY); clearOver(); if (b) { b.classList.add('over'); } }
    }, { passive: false });
    host.addEventListener('pointerup', function (e) {
      if (!touchDrag) { return; } var d = touchDrag; touchDrag = null; clearOver();
      if (d.moved) { skipClick = true; var b = binAt(e.clientX, e.clientY); if (b) { e.preventDefault(); sel = d.k; place(b.dataset.b); } }
    });
    host.addEventListener('pointercancel', function () { touchDrag = null; clearOver(); });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      if (skipClick) { skipClick = false; return; }
      if (b.dataset.r) { newGame(); return; }
      if (b.dataset.t !== undefined) { sel = sel === +b.dataset.t ? -1 : +b.dataset.t; msg = ''; paint(); return; }
      if (b.dataset.b) { place(b.dataset.b); }
    });
    newGame();
  };
})();
