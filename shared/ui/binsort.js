/* binsort — «بگیر و بنداز»: دسته‌بندی کارت‌ها در سبدها (کشیدن، لمس، یا انتخاب و کلیک)
   K.binSort(host, cfg)
   cfg.ask   : متن راهنما
   cfg.bins  : [{ id, t(عنوان), s(زیرنویس اختیاری) }]
   cfg.items : تابعی که آرایهٔ [{ t(متن کارت), b(id سبد درست), w(توضیح), p(متن کارت داخل سبد؛ اختیاری) }] برمی‌گرداند
   اختیاری: cfg.wrong(item, binId) پیام غلط · cfg.cols · cfg.ltr · cfg.tail(متن پایانی) · cfg.again(متن دکمه) */
(function () {
  'use strict';
  var K = window.CourseKit, rr = window.MathLite.renderRich, fa = window.MathLite.fa, fb = K._i.fb, shuffle = K._u.shuffle;
  K.binSort = function (host, cfg) {
    var tiles, sel, placed, wrong, msg, dragT = null, touchDrag = null, skipClick = false;
    function newGame() {
      tiles = shuffle(cfg.items().slice()).map(function (d) { return { d: d, done: false, shk: false }; });
      sel = -1; wrong = 0; msg = ''; placed = {};
      cfg.bins.forEach(function (b) { placed[b.id] = []; });
      paint();
    }
    function paint() {
      var left = tiles.filter(function (t) { return !t.done; }), ltr = cfg.ltr ? ' ltr' : '', h;
      h = '<p class="ask">' + cfg.ask + '</p><div class="bs-tray' + ltr + '">';
      tiles.forEach(function (t, k) { if (!t.done) { h += '' + UI.btn({ type: 'tile', cls: 'bs-tile' + (k === sel ? ' sel' : '') + (t.shk ? ' shk' : ''), attrs: { draggable: 'true' }, data: { t: k }, text: t.d.t }) + ''; t.shk = false; } });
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
