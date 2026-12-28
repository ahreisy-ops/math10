/* A01 — کارت‌های جایگذاری و مرور پایانی؛ فقط نمایش و تعامل (تولید سؤال در courses/lessons/ch2/A01.calc.js — آبجکت C که درس می‌دهد). بدون اینترنت. */
(function () {
  'use strict';
  const ML = window.MathLite, R = s => ML.renderRich(s), fa = ML.fa;
  const input = (id, placeholder = 'پاسخ عددی') => '<input class="numin a01-number-input" id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + placeholder + '">';
  function lab(host, C) {
    const names = ['عبارت خطی', 'عبارت دو‌متغیره', 'عبارت توان‌دار'], desc = ['متغیر در آن فقط به توان یک است.', 'در آن دو متغیر مستقل داریم.', 'متغیر می‌تواند توانی بیشتر از یک داشته باشد.'];
    let kind = -1, q = null, done = false, answer = '';
    function tiles() {
      window.CardPick(host, {
        cards: names.map((n, i) => ({ k: i, mark: i + 1, title: n, desc: desc[i] })),
        gridClass: 'a01-three', coverClass: 'a01-card-detail',
        open: k => { kind = Number(k); fresh(); }, close: () => { kind = -1; }
      });
    }
    function fresh() { q = C.make(kind); done = false; answer = ''; paint(); }
    function paint() {
      const cover = host.querySelector('.a01-card-detail'); if (!cover) return;
      let h = '<div class="ch">' + '' + UI.btn({ text: '✕', type: 'close', data: { act: 'close' }, attrs: { 'aria-label': 'بستن' } }) + '</div>';
      h += '<div class="cards-title"><b>' + names[kind] + '</b></div>'
      h += '<p>مقدار عبارت زیر را برای مقدارهای داده‌شده محاسبه کن:</p><div class="dm">' + '$' + C.notation(q) + '$' + '</div>';
      if (!done) { h += '<div class="a01-card-entry">' + input('a01-lab-input') + '</div><div class="opts a01-center">' + UI.btn({ text: 'ثبت', type: 'primary', data: { act: 'check' } }) + '</div>'; }
      else { const ok = C.isCorrect(q, answer); h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'آفرین، درست محاسبه کردی.' : 'پاسخ درست را در محاسبهٔ زیر ببین.') + '</div><div class="ex"><div class="dm">' + '$' + (C.notation(q) + '=' + q.calc) + '$' + '</div></div><div class="opts a01-center">' + (ok ? '' + UI.btn({ text: 'مثال جدید', type: 'primary', data: { act: 'new', scroll: '.a01-card-detail' } }) + '' : '' + UI.btn({ text: 'همین مثال دوباره', data: { act: 'retry' } }) + '' + UI.btn({ text: 'مثال جدید', type: 'primary', data: { act: 'new', scroll: '.a01-card-detail' } }) + '') + '</div>'; }
      cover.innerHTML = window.MathLite.renderRich(h); cover.hidden = false;
    }
    host.addEventListener('click', e => {
      let b = e.target.closest('button'); if (!b || !host.contains(b)) return;
      switch (b.dataset.act) {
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
  window.SubstLab = { start: (a, b, C) => { lab(a, C); quiz(b, C); } };
})();
