/* ==========================================================================
   core.js — پوستهٔ صفحهٔ درسنامه (مشترک بین همهٔ فصل‌ها): لودر، فهرست مهارت‌ها، «+» و اجزای عمومی متن (K)
   ساختار: data/ch<N>.js (فهرست مهارت‌ها) · lessons/ch<N>/<id>.js (هر درس و تمرین‌های اختصاصی‌اش)
           shared/ui/*.js (ماژول‌های مشترک؛ هر درس با needs:[...] فقط آنچه لازم دارد را لود می‌کند)
   صفحه: course.html?ch=<N>
   ========================================================================== */
(function () {
  'use strict';
  var ML = window.MathLite, fa = ML.fa, esc = ML.esc, rr = ML.renderRich;
  function $(id) { return document.getElementById(id); }

  /* ---------- اجزای عمومی متن درس‌ها (K) ---------- */
  var df = function (t) { return t.replace(/\\frac/g, '\\dfrac'); };
  var K = { df: df };
  K.sn = function (n, t) { return '<h3><span class="sn">' + n + '</span>' + t + '</h3>'; };;
  K.dm = function (t, k) { return '<div class="dm' + (k ? ' k' : '') + '">$' + df(t) + '$</div>'; };;
  K.box = function (cls, title, body) { return '<div class="box ' + cls + '"><b class="t">' + title + '</b>' + body + '</div>'; };;
  K.tbl = function (head, rows, cls) { return TableKit.build([head].concat(rows), { colCls: cls }); };;
  /* مراحل رنگی حل عبارت: lines=[[ 'tex' | {t,l,c} ,...],...] — برچسب‌ها متن معمولی‌اند، نه داخل KaTeX */
  K.ord = function (lines) {
    return '<div class="ord">' + lines.map(function (l) {
      return '<div class="ol">' + l.map(function (x) { return typeof x === 'string' ? '<span class="ot">$' + df(x) + '$</span>' : '<span class="og c' + x.c + '"><span class="ot">$' + df(x.t) + '$</span>' + (x.l ? '<i>' + x.l + '</i>' : '') + '</span>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };;

  /* ---- آیکون i با دیالوگ توضیح (مثل منوی اصلی) ---- */
  var TIPS = {}, modal;
  K.info = function (key, title, html) { TIPS[key] = { t: title, h: html }; return '<button type="button" class="infobtn sm" data-tip="' + key + '" aria-label="توضیح: ' + title + '">i</button>'; };
  function openTip(key) {
    var d = TIPS[key]; if (!d) { return; }
    if (!modal) {
      modal = document.createElement('div'); modal.className = 'modal'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = '<div class="modal-box info-box"><div class="info-container"><h2></h2></div><div class="infolist"></div><div class="modal-act"><button type="button" class="btn primary">متوجه شدم</button></div></div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.modal-act .btn')) { modal.hidden = true; } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { modal.hidden = true; } });
    }
    modal.querySelector('h2').textContent = d.t; modal.querySelector('.infolist').innerHTML = rr(d.h); modal.hidden = false;
  }
  /* هر ✓ و ✗ در متنِ درس به همان نشانِ گردِ K.mark تبدیل می‌شود (دکمه‌ها، فرمول و SVG دست نمی‌خورند) */
  function markEl(ok) {
    var sp = document.createElement('span'); sp.className = 'vm vm-round ' + (ok ? 'vm-ok' : 'vm-bad'); sp.textContent = ok ? '✓' : '✗'; return sp;
  }
  function colorMarks(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) { if (/[✓✔✗✘✕]/.test(n.nodeValue) && !n.parentNode.closest('.vm,button,.btn,.chip,.stg,.tm,.n6-mk,.katex,svg,script,style')) { list.push(n); } }
    list.forEach(function (nd) {
      var t = nd.nodeValue, re = /[✓✔✗✘✕]/g, last = 0, m, f = document.createDocumentFragment(), sp;
      while ((m = re.exec(t))) {
        if (m.index > last) { f.appendChild(document.createTextNode(t.slice(last, m.index))); }
        sp = markEl(/[✓✔]/.test(m[0])); f.appendChild(sp); last = m.index + 1;
      }
      f.appendChild(document.createTextNode(t.slice(last))); nd.parentNode.replaceChild(f, nd);
    });
  }
  /* Uniform lesson feedback: keep the result in its colored box, move
     explanatory paragraphs into a separate dashed box. Never change answers. */
  function normalizeFeedback(root) {
    var items = [];
    if (root.nodeType === 1 && root.matches && root.matches('.lesson .fb')) { items.push(root); }
    if (root.querySelectorAll) { items = items.concat([].slice.call(root.querySelectorAll('.lesson .fb'))); }
    items.forEach(function (fb) {
      if (fb.dataset.quiz44Fb) { return; }
      fb.dataset.quiz44Fb = '1';
      var paragraphs = [].slice.call(fb.children).filter(function (child) { return child.tagName === 'P'; });
      if (paragraphs.length) {
        var ex = document.createElement('div'); ex.className = 'ex';
        paragraphs.forEach(function (p) { ex.appendChild(p); });
        fb.insertAdjacentElement('afterend', ex);
      }
      if (fb.classList.contains('ok')) {
        /* تیکِ انتهای متن (که در راست‌به‌چپ سمت چپ می‌افتد) به ابتدای پیام می‌رود */
        var tw0 = document.createTreeWalker(fb, NodeFilter.SHOW_TEXT), last0 = null, nn0;
        while ((nn0 = tw0.nextNode())) { if (nn0.nodeValue.trim()) { last0 = nn0; } }
        if (last0 && /[✓✔]\s*$/.test(last0.nodeValue) && !/^\s*[✓✔]/.test(fb.textContent)) { last0.nodeValue = last0.nodeValue.replace(/\s*[✓✔]\s*$/, ''); }
      }
      if (fb.classList.contains('ok')) {
        var tw = document.createTreeWalker(fb, NodeFilter.SHOW_TEXT), f0, mt;
        while ((f0 = tw.nextNode()) && !f0.nodeValue.trim()) { /* اولین متن غیرخالی */ }
        mt = f0 && f0.nodeValue.match(/^\s*([✓✔])/);
        if (mt && !f0.parentNode.classList.contains('vm')) { var sp = markEl(true); f0.nodeValue = f0.nodeValue.slice(mt[0].length); f0.parentNode.insertBefore(sp, f0); }
      }
      if (fb.classList.contains('ok') && !fb.hasAttribute('data-result') && !/^\s*نتیجه/.test(fb.textContent) && !/[✓✔]/.test(fb.textContent)) {
        var tick = markEl(true); tick.setAttribute('aria-hidden', 'true'); fb.insertBefore(tick, fb.firstChild);
      }
      colorMarks(fb);
    });
  }
  new MutationObserver(function (records) {
    records.forEach(function (r) {
      r.addedNodes.forEach(normalizeFeedback);
      r.addedNodes.forEach(function (a) { if (a.nodeType === 1 && a.matches('.lesson')) { colorMarks(a); } });
      if (r.target.isConnected && r.target.closest('.lesson') && !r.target.closest('.vm,button,.btn,.chip,.stg,.tm,.n6-mk,.katex,svg,script,style')) { colorMarks(r.target); }
    });
  }).observe(document.body, { childList: true, subtree: true });
  /* Follow the same dashed point and value bubble used on N01's number line. */
  var hoveredHit = null;
  function clearLineHover() {
    if (hoveredHit) { hoveredHit = null; }
    document.querySelectorAll('.quiz44-hov-ghost,.quiz44-hov-tip').forEach(function (e) { e.remove(); });
  }
  document.addEventListener('pointerover', function (e) {
    var hit = e.target.closest && e.target.closest('.lv .hit[data-v]');
    if (!hit || hit === hoveredHit) { return; }
    clearLineHover(); hoveredHit = hit;
    var line = hit.closest('.lv'), axis = line && line.querySelector('.ax');
    if (!line || !axis) { return; }
    var lr = line.getBoundingClientRect(), hr = hit.getBoundingClientRect(), ar = axis.getBoundingClientRect();
    var x = hr.left + hr.width / 2 - lr.left, y = ar.top - lr.top;
    var ghost = document.createElement('span'); ghost.className = 'quiz44-hov-ghost';
    ghost.style.left = x + 'px'; ghost.style.top = y + 'px';
    var tip = document.createElement('span'); tip.className = 'quiz44-hov-tip';
    tip.style.left = x + 'px'; tip.style.top = (y - 77) + 'px';
    tip.textContent = hit.dataset.label || hit.dataset.v;
    line.appendChild(ghost); line.appendChild(tip);
  });
  document.addEventListener('pointerout', function (e) {
    if (!hoveredHit) { return; }
    if (e.target === hoveredHit || !e.relatedTarget || !hoveredHit.contains(e.relatedTarget)) { clearLineHover(); }
  });
  /* صفحهٔ نتیجهٔ استاندارد همهٔ آزمون‌ها: فقط یک متن برای هر سه حالت و فقط یک ساختار (خط اول پررنگ) */
  K.resText = function (s, n) {
    return s === n ? 'عالی بود! همهٔ سؤال‌ها را درست حل کردی.' : s >= n - 2 ? 'خوب بود. سؤال‌هایی را که اشتباه کردی مرور کن.' : 'یک بار دیگر درس را مرور کن؛ بعد با سؤال‌های جدید امتحان کن.';
  };
  K.res = function (s, n) {
    return '<div class="fb ' + (s >= n - 2 ? 'ok' : 'bad') + '" data-result="1"><b>نتیجه: ' + fa(s) + ' از ' + fa(n) + '</b><br>' + K.resText(s, n) + '</div>';
  };
  /* ---------- پوستهٔ مشترکِ تمرین‌های سؤال‌به‌سؤال: نوار پیشرفت · قبلی/بعدی · صفحهٔ نتیجه ---------- */
  /* K.strip(states, o): states = کلاسِ هر خانه ('dn' درست · 'wr' غلط · 'cu' جاری · '' هنوز)؛ o: {names: نام مرحله‌ها (نوار مرحله‌ای)، dots: بدون عدد، cls} */
  K.strip = function (states, o) {
    o = o || {};
    return '<div class="stg' + (o.cls ? ' ' + o.cls : '') + '">' + states.map(function (st, k) { return '<span class="' + st + '">' + (o.dots ? '' : o.names ? (st === 'dn' ? '✓ ' : '') + o.names[k] : fa(k + 1)) + '</span>'; }).join('') + '</div>';
  };
  /* K.mark(ok, round): ✓ یا ✗ رنگی؛ round=true دورش دایرهٔ توپر می‌کشد. اندازه از متنِ کنارش می‌آید (ظاهر در lesson-base.css) */
  K.mark = function (ok, round) {
    return '<span class="vm ' + (ok ? 'vm-ok' : 'vm-bad') + (round ? ' vm-round' : '') + '">' + (ok ? '✓' : '✗') + '</span>';
  };
  /* K.nav(o): دکمه‌های «سؤال قبلی» و «بعدی/بررسی/مشاهدهٔ نتیجه»؛ o: {first: قبلی غیرفعال، check: دکمهٔ اصلی «بررسی» (data-ck)، off: دکمهٔ اصلی غیرفعال، last: آخرین سؤال، label: متن دلخواه، nextScroll: صفتِ اسکرول دکمهٔ اصلی (پیش‌فرض ' data-scroll')، prevScroll: همان برای «قبلی»، noPrev: جای خالی به‌جای «قبلی»} */
  K.nav = function (o) {
    var ns = o.nextScroll !== undefined ? o.nextScroll : ' data-scroll';
    var ps = o.prevScroll !== undefined ? o.prevScroll : ' data-scroll';
    var prev = o.noPrev ? '<span class="nav-prev" aria-hidden="true"></span>' : '<button type="button" class="btn nav-prev" data-p="1"' + (o.first ? ' disabled' : '') + ps + '>' + (o.prevLabel || 'سؤال قبلی') + '</button>';
    return '<div class="opts nav-row">' + prev + '<button type="button" class="btn primary nav-next" ' + (o.check ? 'data-ck="1"' : 'data-nx="1"') + (o.off ? ' disabled' : '') + ns + '>' + (o.label || (o.check ? 'بررسی' : o.last ? 'مشاهدهٔ نتیجه' : 'سؤال بعدی')) + '</button></div>';
  };
  /* K.endActions(s, n, o): صفحهٔ نتیجه با «مرور سؤال‌ها» و «سؤال‌های جدید»؛ o.wrap: کلاس جعبهٔ دکمه‌ها (پیش‌فرض 'opts end-actions') */
  K.endActions = function (s, n, o) {
    return K.res(s, n) + '<div class="' + ((o && o.wrap) || 'opts end-actions') + '"><button type="button" class="btn" data-pv="1" data-scroll>مرور سؤال‌ها</button><button type="button" class="btn primary" data-r="1" data-scroll>سؤال‌های جدید</button></div>';
  };
  window.CourseKit = K;

  /* ---------- لودر اسکریپت‌ها: Loader مشترک پروژه (shared/core/loader.js) ---------- */
  var load = window.Loader.load;
  window.Loader.css('../shared/ui/totop.css'); load('../shared/ui/totop.js');   /* دکمهٔ «برو بالا» در همهٔ فصل‌ها */
  /* ماژول‌های مشترک: برای افزودن ماژول جدید فقط یک خط اینجا اضافه کن */
  var MODULES = {
    utils: { src: '../shared/core/utils.js' },
    inputs: { src: '../shared/ui/inputs.js', css: '../shared/ui/inputs.css' },
    numberline: { src: '../shared/ui/numberline.js', css: '../shared/ui/numberline.css' },
    kit: { src: '../shared/ui/lessonkit.js', css: '../shared/ui/lessonkit.css', needs: ['utils', 'inputs', 'table', 'venn', 'btn'] },
    coord: { src: '../shared/ui/coord.js', css: '../shared/ui/coord.css', needs: ['kit'] },
    tri: { src: '../shared/ui/trikit.js', css: '../shared/ui/trikit.css', needs: ['kit'] },
    frac: { src: '../shared/ui/frac.js', css: '../shared/ui/frac.css', needs: ['utils', 'pmstep'] },
    expandlab: { src: '../shared/ui/expand-lab.js', css: '../shared/ui/expand-lab.css' },
    linearvalues: { src: '../shared/ui/linear-values.js' },
    substlab: { src: '../shared/ui/substitution-lab.js', css: '../shared/ui/substitution-lab.css', needs: ['linearvalues', 'cardpick'] },
    table: { src: '../shared/ui/table.js' },
    venn: { src: '../shared/ui/venn.js' },
    cardpick: { src: '../shared/ui/cardpick.js' },
    btn: { src: '../shared/ui/btn.js', css: '../shared/ui/btn.css' },
    pairs: { src: '../shared/ui/pairs.js', css: '../shared/ui/pairs.css', needs: ['kit', 'btn'] },
    scan: { src: '../shared/ui/scan.js', css: '../shared/ui/scan.css' },
    sqgrid: { src: '../shared/ui/sqgrid.js', css: '../shared/ui/sqgrid.css' },
    stepladder: { src: '../shared/ui/step-ladder.js', css: '../shared/ui/step-ladder.css' },
    fracbars: { src: '../shared/ui/fracbars.js' },
    charts: { src: '../shared/ui/charts.js' },
    wheel: { src: '../shared/ui/wheel.js' },
    chance: { src: '../shared/ui/chance.js' },
    tree: { src: '../shared/ui/tree.js' },
    gcflab: { src: '../shared/ui/commonfactor-lab.js', css: '../shared/ui/commonfactor-lab.css' },
    factorlab: { src: '../shared/ui/factor-fraction-lab.js', css: '../shared/ui/factor-fraction-lab.css', needs: ['gslider'] },
    identitylab: { src: '../shared/ui/identity-lab.js', css: '../shared/ui/identity-lab.css' },
    pmstep: { src: '../shared/ui/pmstep.js', css: '../shared/ui/pmstep.css' },
    gslider: { src: '../shared/ui/gslider.js', css: '../shared/ui/gslider.css' },
    rulecards: { src: '../shared/ui/rulecards.js', css: '../shared/ui/rulecards.css' },
    binsort: { src: '../shared/ui/binsort.js', css: '../shared/ui/binsort.css', needs: ['kit', 'btn'] },
    slotfill: { src: '../shared/ui/slotfill.js', css: '../shared/ui/slotfill.css', needs: ['btn'] },
    exsteps: { src: '../shared/ui/example-steps.js', css: '../shared/ui/example-steps.css', needs: ['utils'] }
  };
  function need(names) {
    return Promise.all((names || []).map(function (n) {
      var m = MODULES[n]; if (!m) { return Promise.reject(new Error('module ' + n)); }
      return need(m.needs).then(function () { return Promise.all([load(m.src), m.css ? window.Loader.css(m.css) : 0]); });
    }));
  }
  K.need = need;
  window.LESSONS = window.LESSONS || {};

  /* ---------- شروع: فصل از ?ch=N ؛ اطلاعات فصل از data/chN.js (مشترک با آزمون و منو) ---------- */
  var CH = parseInt(new URLSearchParams(location.search).get('ch'), 10) || 1;
  var CHAPTER_OF = window.CHAPTER_REG.letters;   /* data/chapters.js */
  Promise.all([load('../data/ch' + CH + '.js'), load('../shared/ui/heroes.js')])
    .then(start, function () { $('skills').innerHTML = '<p class="soon">فصل پیدا نشد.</p>'; });

  function start() {
    var D = window.CH[CH], C = { n: CH, title: D.meta.chapterTitle, desc: D.meta.desc, ready: D.ready || [], skills: D.skills }, S = C.skills;
    var Hr = (window.HEROES || {})[CH];
    if (Hr) { var hh = $('heroHost'); hh.className = Hr.cls; hh.innerHTML = Hr.svg; }
    $('cNum').textContent = fa(C.n); $('cTitle').textContent = C.title; $('cDesc').textContent = C.desc || '';
    document.title = 'درسنامه — ' + C.title;
    $('btnExam').href = '../exam/exam.html?ch=' + C.n;
    var arrow = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" /></svg>'; };
    $('chNav').innerHTML = K.nav({ first: C.n === 1, off: C.n === window.CHAPTER_REG.count, prevLabel: arrow('m9 5 7 7-7 7'), label: arrow('m15 5-7 7 7 7') });
    /* ویژگی‌های ناوبری سؤال‌ها روی این دو دکمه لازم نیست (وگرنه کد و تست‌ها آن‌ها را دکمهٔ «سؤال بعدی» می‌گیرند) */
    $('chNav').querySelectorAll('button').forEach(function (b) { ['data-p', 'data-nx', 'data-scroll'].forEach(function (x) { b.removeAttribute(x); }); });
    $('chNav').onclick = function (e) {
      var b = e.target.closest('button');
      if (b) { location.href = 'course.html?ch=' + (C.n + (b.classList.contains('nav-next') ? 1 : -1)); }
    };

    function chips(sid) {
      var s = S[sid], h = '';
      (s.prereq || []).forEach(function (p) { if (S[p]) { h += '<a href="#sk-' + p + '" data-goto="' + p + '">' + esc(S[p].name) + '</a>'; } });
      (s.external || []).forEach(function (e) {
        var c = CHAPTER_OF[String(e.id).charAt(0)];
        if (c) { h += '<a class="ext" href="course.html?ch=' + c + '#sk-' + e.id + '">' + esc(e.name) + '</a>'; }
      });
      return h ? '<div class="prereqs"><span>پیش‌نیاز:</span>' + h + '</div>' : '';
    }
    var h = '', n = 0, id;
    for (id in S) {
      n++;
      var ready = C.ready.indexOf(id) > -1;
      h += '<article class="skill" id="sk-' + id + '"><div class="skhead">' +
        '<button type="button" class="skplus" aria-expanded="false" aria-controls="p-' + id + '" aria-label="باز کردن درسنامه: ' + esc(S[id].name) + '"><span>+</span></button>' +
        '<div class="sktext"><span class="sknum">' + fa(n) + '</span><h2>' + esc(S[id].name) + (ready ? '' : '<span class="soonbadge">به‌زودی</span>') + '</h2>' +
        '<p>' + ML.renderRich(esc(S[id].desc || '')) + '</p>' + chips(id) + '</div></div><div class="skpanel" id="p-' + id + '" hidden></div></article>';
    }
    var box = $('skills'); box.innerHTML = h;
    var toggleAll = $('toggleAllSkills');
    function syncToggleAll() {
      var buttons = box.querySelectorAll('.skplus');
      var allOpen = buttons.length > 0;
      for (var i = 0; i < buttons.length; i++) {
        if (buttons[i].getAttribute('aria-expanded') !== 'true') { allOpen = false; break; }
      }
      var action = allOpen ? 'close' : 'open';
      var label = allOpen ? 'بستن همه' : 'باز کردن همه';
      toggleAll.dataset.action = action;
      toggleAll.setAttribute('aria-label', label);
      toggleAll.querySelector('.toggle-all-label').textContent = label;
      toggleAll.querySelector('.toggle-all-icon').innerHTML = allOpen
        ? '<path d="m7 15 5-5 5 5M7 20l5-5 5 5"/>'
        : '<path d="m7 9 5 5 5-5M7 4l5 5 5-5"/>';
    }
    toggleAll.addEventListener('click', function () {
      var open = toggleAll.dataset.action !== 'close';
      var buttons = box.querySelectorAll('.skplus');
      for (var i = 0; i < buttons.length; i++) {
        var isOpen = buttons[i].getAttribute('aria-expanded') === 'true';
        if (open !== isOpen) { buttons[i].click(); }
      }
      syncToggleAll();
    });

    function show(sid, panel) {
      var L = window.LESSONS[sid];
      if (L.setup) { var r = L.setup(K); L.html = r.html; L.init = r.init; L.setup = null; }   // بدنهٔ درس بعد از لود شدن needs ساخته می‌شود
      panel.innerHTML = '<div class="lesson' + (CH === 5 ? ' g5-scope' : '') + '">' + ML.renderRich(L.html(K)) + '</div>';
      if (L.init) { L.init(panel, K); }
    }
    function openSkill(sid) {
      var art = $('sk-' + sid); if (!art) { return; }
      var b = art.querySelector('.skplus'); if (b.getAttribute('aria-expanded') !== 'true') { b.click(); }
      art.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    box.addEventListener('click', function (e) {
      var go = e.target.closest('a[data-goto]'); if (go) { e.preventDefault(); openSkill(go.getAttribute('data-goto')); return; }
      var tip = e.target.closest('.infobtn, .tipg'); if (tip && tip.dataset.tip) { openTip(tip.dataset.tip); return; }
      var btn = e.target.closest('.skplus'); if (!btn) { return; }
      var art = btn.closest('.skill'), sid = art.id.slice(3), panel = art.querySelector('.skpanel'), isOpen = panel.hidden;
      panel.hidden = !isOpen; btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false'); art.classList.toggle('open', isOpen);
      syncToggleAll();
      if (!isOpen || panel.dataset.done) { return; }
      if (C.ready.indexOf(sid) < 0) { panel.dataset.done = 1; panel.innerHTML = '<p class="soon">درسنامهٔ این مهارت به‌زودی اضافه می‌شود.</p>'; return; }
      panel.innerHTML = '<p class="soon">در حال بارگذاری…</p>';
      /* فقط همین درس + ماژول‌هایی که خودش اعلام کرده (needs) لود می‌شوند */
      load('lessons/ch' + C.n + '/' + sid + '.js')
        .then(function () {
          var Ls = window.LESSONS[sid];
          /* ماژول‌ها (JS+CSS) ← CSS اختصاصی درس (css:true ⇒ lessons/chN/<id>.css) ← ساخت بدنه */
          return need(Ls.needs)
            .then(function () { return Ls.css ? window.Loader.css('lessons/ch' + C.n + '/' + sid + '.css') : 0; })
            .then(function () { return Ls.calc ? load('lessons/ch' + C.n + '/' + sid + '.calc.js') : 0; })
            .then(function () { panel.dataset.done = 1; show(sid, panel); });
        })
        .catch(function () { panel.innerHTML = '<p class="soon">بارگذاری نشد؛ دوباره «+» را بزن.</p>'; });
    });
    /* رفتن به صورت سؤال پس از پیمایش یا تولید سؤال جدید.
       رویداد در فاز capture ثبت می‌شود تا حتی اگر handler فعالیت خود دکمه را
       با innerHTML جایگزین کند، محل پایدار فعالیت را از دست ندهیم. */
    function promptInActivity(host) {
      if (!host || !host.isConnected) { return null; }
      var selectors = ['.ask', '.a78-ask', '.alg2-ask', '.a06-ask', '.q-ask', '.quiz-ask', '.question-text', '.question-prompt', '.prompt', '.qline', '.cq'];
      for (var i = 0; i < selectors.length; i++) {
        var nodes = host.querySelectorAll(selectors[i]);
        for (var j = 0; j < nodes.length; j++) {
          if (nodes[j].getClientRects().length && !nodes[j].closest('.fb, .ex, .opts, .end-actions, .a78-actions')) { return nodes[j]; }
        }
      }
      var candidates = host.querySelectorAll('p, h4, .a78-labhead');
      for (var k = 0; k < candidates.length; k++) {
        if (candidates[k].getClientRects().length && !candidates[k].closest('.fb, .ex, .opts, .end-actions, .a78-actions')) { return candidates[k]; }
      }
      return host;
    }
    // If this activity has a visible progress strip preceding its prompt, scroll to
    // the strip so both the progress and the question remain in view.
    function progressOrPrompt(host) {
      var prompt = promptInActivity(host);
      if (!prompt) { return null; }
      var strips = host.querySelectorAll('.stg, .alg2-progress');
      var selected = null;
      for (var i = 0; i < strips.length; i++) {
        var strip = strips[i];
        if (!strip.getClientRects().length) { continue; }
        // Only a progress strip immediately preceding the prompt is eligible.
        // Prevent accidentally choosing a progress strip from another activity.
        var order = strip.compareDocumentPosition(prompt);
        if (!(order & Node.DOCUMENT_POSITION_FOLLOWING)) { continue; }
        var gap = prompt.getBoundingClientRect().top - strip.getBoundingClientRect().top;
        if (gap < 0 || gap > 350) { continue; }
        if (!selected || strip.compareDocumentPosition(selected) & Node.DOCUMENT_POSITION_PRECEDING) {
          selected = strip;
        }
      }
      return selected || prompt;
    }
    function activityForButton(button) {
      // به جای نزدیک‌ترین id (که ممکن است متعلق به خود دکمه یا نوار گزینه‌ها باشد)،
      // نزدیک‌ترین ریشهٔ واقعی یک فعالیت را نگه می‌داریم.
      var host = button.closest('.alg2-slot, .cover, .practice-frame, [data-activity]');
      if (host) { return host; }
      var el = button.parentElement;
      while (el && el !== box) {
        if (el.id && !/^(?:sk-|p-)/.test(el.id) &&
          /(?:lab|quiz|practice|final|work|exercise|game|mc|stage|test|radar|step|qz|fn|pk|sr|pl|lr|sd|A0|N0|E0)/i.test(el.id)) {
          return el;
        }
        el = el.parentElement;
      }
      // Never broaden a question-navigation search to the entire lesson.
      // Without a trustworthy activity root it is safer not to scroll.
      return null;
    }
    // Explicit, activity-local scroll destinations. A non-empty data-scroll
    // value names the target within the relevant activity; the marker itself
    // is the only opt-in for auto-scroll.
    function specialScroll(button) {
      var selector = button.getAttribute('data-scroll');
      if (!selector) { return false; }
      var root = button.closest('#cards1, #n3b, #ll, #rh, .a05-lab, #flab, .e02-activity, .e01-interaction, .alg2-slot, .cover, [data-activity]');
      if (!root || !root.isConnected) { return false; }
      var offsetAttr = button.getAttribute('data-scroll-offset');
      var offset = offsetAttr === null ? 80 : Number(offsetAttr);
      if (!Number.isFinite(offset)) { offset = 80; }
      var observer, done = false;
      function move() {
        if (done) { return; }
        var target;
        try { target = root.matches(selector) ? root : root.querySelector(selector); }
        catch (_) { return; }
        if (!target || !target.getClientRects().length) { return; }
        done = true;
        observer.disconnect();
        window.scrollTo({ top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - offset), behavior: 'smooth' });
      }
      observer = new MutationObserver(function (records) {
        if (records.some(function (r) { return r.type === 'childList' || r.type === 'characterData'; })) {
          requestAnimationFrame(function () { requestAnimationFrame(move); });
        }
      });
      observer.observe(root, { childList: true, characterData: true, subtree: true });
      requestAnimationFrame(function () { requestAnimationFrame(move); });
      setTimeout(function () { observer.disconnect(); }, 2500);
      return true;
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.disabled) { return; }
      if (!b.hasAttribute('data-scroll')) { return; }
      if (specialScroll(b)) { return; }
      var host = activityForButton(b);
      if (!host) { return; }
      // Do not jump immediately: at this point the activity click handler has not run.
      // Wait for a real DOM update within this exact activity; a stable root also
      // prevents a sibling activity's progress strip from being selected.
      var done = false;
      var observer;
      var pending = false;
      function move() {
        pending = false;
        if (done || !host.isConnected) { if (observer) observer.disconnect(); return; }
        var target = progressOrPrompt(host);
        if (!target || !host.contains(target)) { return; }
        done = true;
        if (observer) observer.disconnect();
        var gOff = b.getAttribute('data-scroll-offset');
        var gap2 = gOff === null || !Number.isFinite(Number(gOff)) ? 80 : Number(gOff);
        var top = window.scrollY + target.getBoundingClientRect().top - gap2;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      function schedule() {
        if (pending || done) { return; }
        pending = true;
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(move);
        });
      }
      observer = new MutationObserver(function (records) {
        // DOM mutations are the signal that the activity has rendered its new state.
        // Ignore attribute-only changes that do not signify a new question.
        for (var i = 0; i < records.length; i++) {
          if (records[i].type === 'childList' || records[i].type === 'characterData') {
            schedule();
            break;
          }
        }
      });
      observer.observe(host, { childList: true, characterData: true, subtree: true });
      window.setTimeout(function () { observer.disconnect(); }, 2500);
    }, true);
    if (/^#sk-/.test(location.hash)) { openSkill(location.hash.slice(4)); }
  }
})();

/* اگر فرمولِ یک گزینه در نیم‌ستون جا نشود، همهٔ گزینه‌های آن سؤال تک‌ستونی می‌شوند */
(function () {
  if (!window.ResizeObserver) { return; }
  var ro = new ResizeObserver(function (list) {
    list.forEach(function (e) {
      var m = e.target; if (!m.clientWidth) { return; }
      m.style.gridTemplateColumns = '';
      var wide = [].some.call(m.querySelectorAll('.opt .katex-html'), function (k) { return k.offsetWidth > k.closest('.opt').clientWidth - 12; });
      if (wide) { m.style.gridTemplateColumns = '1fr'; }
    });
  });
  new MutationObserver(function () {
    document.querySelectorAll('.mc:not([data-fit])').forEach(function (m) { m.dataset.fit = 1; ro.observe(m); });
  }).observe(document.documentElement, { childList: true, subtree: true });
}());