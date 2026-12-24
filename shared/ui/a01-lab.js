/* A01 — کارت‌های جایگذاری و مرور پایانی؛ فقط نمایش و تعامل (تولید سؤال در courses/lessons/ch2/A01.calc.js — آبجکت C که درس می‌دهد). بدون اینترنت. */
(function () {
  'use strict';
  const ML = window.MathLite, R = s => ML.renderRich(s), fa = ML.fa;
  const input = (id, placeholder = 'پاسخ عددی') => '<input class="numin a01-number-input" id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + placeholder + '">';
  function lab(host, C) {
    const names = ['عبارت خطی', 'عبارت دو‌متغیره', 'عبارت توان‌دار'], desc = ['متغیر در آن فقط به توان یک است.', 'در آن دو متغیر مستقل داریم.', 'متغیر می‌تواند توانی بیشتر از یک داشته باشد.'];
    let kind = -1, q = null, done = false, answer = '';
    function tiles() {
      host.innerHTML = window.MathLite.renderRich('<div class="cards"><div class="cgrid a01-three">' +
        names.map((n, i) => '<button class="cd" type="button" data-kind="' + i +
          '"><span class="cs">' + (i + 1) + '</span><b>' + n + '</b><small>' + desc[i] +
          '</small></button>').join('') +
        '</div><div class="cover a01-card-detail" hidden></div></div>');
    }
    function fresh() { q = C.make(kind); done = false; answer = ''; paint(); }
    function paint() {
      const cover = host.querySelector('.a01-card-detail'); if (!cover) return;
      let h = '<div class="ch">' + '<button type="button" class="x" data-act="close" aria-label="بستن">✕</button></div>';
      h += '<div class="cards-title"><b>' + names[kind] + '</b></div>'
      h += '<p>مقدار عبارت زیر را برای مقدارهای داده‌شده محاسبه کن:</p><div class="dm">' + '$' + C.notation(q) + '$' + '</div>';
      if (!done) { h += '<div class="a01-card-entry">' + input('a01-lab-input') + '</div><div class="opts a01-center"><button class="btn primary" type="button" data-act="check">ثبت</button></div>'; }
      else { const ok = C.isCorrect(q, answer); h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'آفرین، درست محاسبه کردی.' : 'پاسخ درست را در محاسبهٔ زیر ببین.') + '</div><div class="ex"><div class="dm">' + '$' + (C.notation(q) + '=' + q.calc) + '$' + '</div></div><div class="opts a01-center">' + (ok ? '<button class="btn primary" data-act="new" data-scroll=".a01-card-detail">مثال جدید</button>' : '<button class="btn" data-act="retry">همین مثال دوباره</button><button class="btn primary" data-act="new" data-scroll=".a01-card-detail">مثال جدید</button>') + '</div>'; }
      cover.innerHTML = window.MathLite.renderRich(h); cover.hidden = false;
    }
    host.addEventListener('click', e => {
      let b = e.target.closest('button'); if (!b || !host.contains(b)) return;
      if (b.dataset.kind !== undefined) { kind = Number(b.dataset.kind); const grid = host.querySelector('.cgrid'); grid.dataset.height = grid.getBoundingClientRect().height; grid.hidden = true; const cover = host.querySelector('.a01-card-detail'); cover.style.minHeight = grid.dataset.height + 'px'; fresh(); return; }
      switch (b.dataset.act) {
        case 'close': host.querySelector('.a01-card-detail').hidden = true; host.querySelector('.cgrid').hidden = false; kind = -1; break;
        case 'check': { let el = host.querySelector('#a01-lab-input'), v = C.parseAnswer(el.value); if (v === null) { el.focus(); return; } answer = v; done = true; paint(); break; }
        case 'new': fresh(); break; case 'retry': done = false; answer = ''; paint(); break; case 'easy': fresh(); break;
      }
    }); host.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'a01-lab-input') { e.preventDefault(); host.querySelector('[data-act="check"]').click(); } }); tiles();
  }
  function quiz(host, C) {
    const H = window.CourseKit.lk(window.CourseKit), tx = t => '$' + t + '$'; let qs = [];
    H.final(host, [0, 1, 2, 3, 4].map(i => () => {
      if (!i) qs = C.finalQuestions();
      const q = qs[i], low = i <= 1;
      return {
        ask: q.label, cls: low ? 'a01-constant-choices' : '',
        fig: q.expressions ? '<ol class="steps a01-expression-list">' + q.expressions.map(o => '<li>' + tx(o.tex) + '</li>').join('') + '</ol>' : q.tex ? '<div class="dm">' + tx(q.tex) + '</div>' : '',
        opts: q.options.map((v, j) => ({ h: low ? v : tx(String(v)), ok: C.isRight(q, v, j) })),
        expl: () => i >= 2 ? '<p>برای به‌دست‌آوردن مقدار عبارت، عدد داده‌شده را جای متغیر می‌گذاریم:</p><div class="dm" dir="ltr">' + tx(q.solution) + '</div>' : '<p>' + q.wrong + '</p>'
      };
    }));
  }
  window.A01Lab = { start: (a, b, C) => { lab(a, C); quiz(b, C); } };
})();
