/* A05: کارگاه کشف و آزمون پایانی — فقط نمایش و تعامل؛ تولید سؤال و محاسبه در courses/lessons/ch2/A05.calc.js (آبجکت C که درس می‌دهد). بدون اینترنت. */
(function () {
    'use strict';
    const fa = n => window.MathLite.fa(n);
    const sign = v => v < 0 ? String(v) : '+' + v, dm = t => '<div class="dm k">' + '$' + t + '$' + '</div>';
    function init(root, C) {
        let a = C.startA(), neg = false, revealed = false, guess = '', feedback = '', feedbackCorrect = false, attempts = 0, correct = 0;
        function tile(tex, cl, hidden) { return '<div class="a05-tile ' + cl + (hidden ? ' a05-covered' : '') + '"><div class="a05-tile-symbol">' + (hidden ? '؟' : '$' + tex + '$') + '</div>' + (hidden ? '<span class="a05-tile-hint">پس از پاسخ آشکار می‌شود</span>' : '') + '</div>'; }
        function draw() {
            let lv = C.labValues(a, neg), k = lv.k;
            let lab = root.querySelector(':scope > .a05-lab');
            if (!lab) {
                lab = document.createElement('div');
                root.appendChild(lab);
            }
            lab.className = 'a05-lab' + (neg ? ' a05-negative' : '');
            lab.innerHTML =
                window.MathLite.renderRich('<div class="a05-lab-head"><strong>کشف جملهٔ میانی</strong><span class="a05-score">' + fa(correct) + ' پاسخ درست از ' + fa(attempts) + ' تلاش</span></div>'
                + '<div class="a05-lab-controls"><div class="a05-slider-box graduated-range"><label for="a05-slider">عدد داخل پرانتز: <b>' + fa(a) + '</b></label><input id="a05-slider" type="range" min="1" max="6" step="1" value="' + a + '"><div class="a05-ticks graduated-ticks" aria-hidden="true">' + [1, 2, 3, 4, 5, 6].map((n, i) => '<span style="--gr-step:' + i + ';--gr-total:5"><i></i>' + '$' + String(n) + '$' + '</span>').join('') + '</div></div><div class="a05-current-expression">' + '$' + '(x' + (neg ? '-' : '+') + '\\mathbf{' + a + '})^2' + '$' + '</div>' + UI.btn({ text: 'علامت عدد: ' + (neg ? '−' : '+'), type: 'plain', cls: 'a05-switch', data: { sign: '' } }) + '</div>'
                + '<div class="a05-target"><p>عبارت ' + '$' + '(x' + sign(k) + ')^2' + '$' + ' برابر است با ' + '$' + '(x' + sign(k) + ')(x' + sign(k) + ')' + '$' + '؛ و این یعنی هر جملهٔ پرانتز اول در هر جملهٔ پرانتز دوم ضرب می‌شود.</p></div>'
                + '<div class="a05-stage"><div class="a05-area-model">'
                + '<div class="a05-top-total"><span class="a05-dim-label">' + '$' + 'x' + sign(k) + '$' + '</span><span class="a05-dim-line a05-dim-h" aria-hidden="true"></span></div>'
                + '<div class="a05-top-x">' + '$x$' + '</div>'
                + '<div class="a05-top-k">' + '$' + String(k) + '$' + '</div>'
                + '<div class="a05-left-total"><span class="a05-dim-label">' + '$' + 'x' + sign(k) + '$' + '</span><span class="a05-dim-line a05-dim-v" aria-hidden="true"></span></div>'
                + '<div class="a05-left-x">' + '$x$' + '</div>'
                + '<div class="a05-left-k">' + '$' + String(k) + '$' + '</div>'
                + tile('x^2', 'a05-core', false)
                + tile((k === 1 ? '' : k === -1 ? '-' : k) + 'x', 'a05-cross-one', !revealed)
                + tile((k === 1 ? '' : k === -1 ? '-' : k) + 'x', 'a05-cross-two', !revealed)
                + tile(String(lv.sq), 'a05-corner', false)
                + '</div><p class="a05-sign-note">خانهٔ بالا چپ: ' + '$x\\times x=x^2$' + '؛<br>خانهٔ پایین راست: ' + '$' + '(' + k + ')\\times(' + k + ')=' + (lv.sq) + '$' + '.<br><strong>دو خانهٔ علامت سؤال</strong>، جملهٔ میانی را می‌سازند.</p></div>'
                + '<div class="a05-challenge"><label for="a05-answer">ضریبِ ' + '$x$' + ' در جملهٔ میانی چند است؟</label><p class="a05-example-note">فقط عدد را بنویس؛ اگر منفی بود، علامت منفی را هم وارد کن.</p>'
                + '<div class="a05-equation">' + '$x^2+$' + '' + window.MathLite.num.group({ id: 'a05-answer', sm: true, im: 'numeric', label: 'ضریب x', ph: '؟', value: guess, disabled: revealed }) + '' + '$' + 'x+' + lv.sq + '$' + '</div>'
                + '<div class="a05-check-row">' + UI.btn({ text: 'بررسی پاسخ و نمایش دو ضرب', type: 'primary', data: { check: '' }, disabled: revealed }) + '</div>'
                + (feedback ? '<div class="fb ' + (feedbackCorrect ? 'ok' : 'bad') + '" role="status">' + feedback + '</div>' : '')
                + (revealed ? '<div class="ex"><p><b>دو خانهٔ پنهان از این دو ضرب ساخته شده‌اند:</b></p>' + dm('x\\times(' + k + ')=' + k + 'x') + dm('(' + k + ')\\times x=' + k + 'x') + '<p>حالا دو جملهٔ یکسان را جمع می‌کنیم:</p>' + dm(k + 'x' + sign(k) + 'x=' + lv.mid + 'x') + '<p>بنابراین ضریب جملهٔ میانی ' + '$' + String(lv.mid) + '$' + ' است:</p>' + dm('(x' + sign(k) + ')^2=x^2' + sign(lv.mid) + 'x+' + lv.sq) + '<p>در حالت منفی، کاشی‌های میانی مقدار جبری منفی دارند؛ شکل، مدل ضرب است نه مساحت منفیِ واقعی.</p></div><div class="opts">' + UI.btn({ text: 'چالش بعدی', type: 'primary', data: { random: '', scroll: '.a05-lab-head' } }) + '</div>' : '') + '</div>');
        }
        function reset() { revealed = false; guess = ''; feedback = ''; feedbackCorrect = false; draw(); }
        root.addEventListener('input', e => { if (e.target.id === 'a05-slider') { a = Number(e.target.value); reset(); } else if (e.target.id === 'a05-answer') { guess = e.target.value; } });
        root.addEventListener('click', e => {
            let bt = e.target.closest('button'); if (!bt) return;
            if (bt.hasAttribute('data-sign')) { neg = !neg; reset(); return; }
            if (bt.hasAttribute('data-random')) { const nx = C.nextChallenge(a, neg); a = nx.a; neg = nx.neg; reset(); return; }
            if (bt.hasAttribute('data-check') && !revealed) {
                const r = C.checkGuess(a, neg, guess); if (!r.valid) { feedbackCorrect = false; feedback = 'لطفاً یک عدد صحیح وارد کن؛ مانند ' + '$6$' + ' یا ' + '$-6$' + '.'; draw(); return; }
                attempts++; feedbackCorrect = r.ok; if (feedbackCorrect) correct++; revealed = true; feedback = feedbackCorrect ? 'درست است! حالا مسیر ساخته‌شدن جملهٔ میانی را ببین.' : 'پاسخ درست ' + '$' + String(r.answer) + '$' + ' است. دو خانه را باز کردیم تا دلیلش را ببینی.'; draw();
            }
        });
        root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'a05-answer') { e.preventDefault(); root.querySelector('[data-check]')?.click(); } }); draw();
    }
    function practice(root, C) {
        const H = window.CourseKit.lk(window.CourseKit); let questions = [];
        H.final(root, Array.from({ length: 10 }, (_, index) => () => {
            if (!index) questions = C.newQuestions();
            const q = questions[index], opts = C.practiceOptions(q, index);
            return { ask: q.lead ? q.lead : 'در عبارت $' + q.tex + '$، ' + q.prompt, opts: opts.map(v => ({ h: q.rich ? v : '$' + v + '$', ok: C.isRight(q, v) })), expl: () => q.why };
        }));
    }
    window.IdentityLab = { init, practice };
})();
