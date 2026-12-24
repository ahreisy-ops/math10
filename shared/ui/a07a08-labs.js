/* A07 و A08: کارگاه کشف و آزمون پایانی — فقط نمایش و تعامل؛ تولید سؤال و محاسبه در courses/lessons/ch2/A07.calc.js و A08.calc.js (آبجکت C که درس می‌دهد). بدون اینترنت. */
(function () {
    'use strict';
    const tex = t => window.MathLite.renderRich('$' + t + '$'), fa = t => window.MathLite.fa(t);
    function A07(panelEl, C) {
        const el = panelEl.querySelector('#A07-explore'), expression = C.expression, factors = C.factors, tg = () => C.targets(a, b); let a, b, u, v, solved = false, prediction = null;
        const labelNum = n => '<bdi class="a78-signed" dir="ltr">' + fa(n < 0 ? '−' + Math.abs(n) : '+' + n) + '</bdi>';
        function next() { const t = C.newTrinomial(); a = t.a; b = t.b; u = 0; v = 0; solved = false; prediction = null; draw() }
        function signType() { return C.signType(a, b) }
        function choices() { return C.pairChoices(a, b) }
        function control(key, n) { let marks = Array.from({ length: 17 }, (_, i) => i - 8); return '<div class="a78-control graduated-range"><div class="a78-control-head"><b>عدد ' + (key === 'u' ? 'اول' : 'دوم') + '</b><strong class="a78-value" dir="ltr">' + labelNum(n) + '</strong></div><input aria-label="عدد ' + (key === 'u' ? 'اول' : 'دوم') + '" type="range" min="-8" max="8" step="1" value="' + n + '" data-slider="' + key + '"><div class="a78-ticks graduated-ticks" aria-hidden="true">' + marks.map((m, i) => '<span class="a78-tick ' + (m === 0 ? 'zero' : '') + '" style="--gr-step:' + i + ';--gr-total:16"><i></i>' + (m % 2 === 0 ? tex(String(m)) : '') + '</span>').join('') + '</div></div>' }
        function meters() { const m = C.check(a, b, u, v), sm = m.sum, pr = m.product, okS = m.okSum, okP = m.okProduct; return '<div class="a78-meter"><div class="' + (okS ? 'pass' : '') + '"><b>ترازوی جمع ' + (okS ? '<span class="quiz44-tick">✓</span>' : '<span class="quiz44-cross">✗</span>') + '</b>' + tex(u + '+(' + v + ')=' + sm) + '<small>جمع هدف: ' + labelNum(tg().sum) + '</small></div><div class="' + (okP ? 'pass' : '') + '"><b>ترازوی ضرب ' + (okP ? '<span class="quiz44-tick">✓</span>' : '<span class="quiz44-cross">✗</span>') + '</b>' + tex(u + '\\times(' + v + ')=' + pr) + '<small>ضرب هدف: ' + labelNum(tg().product) + '</small></div></div>' }
        function draw() {
            const ready = prediction === signType(); let h = '<div class="a78-labhead"><b>سه‌جمله‌ای این دور:</b><span class="a78-eq-row"><span class="a78-eq-chip">' + tex(expression(a, b)) + '</span><button type="button" class="btn btn-ic primary a78-eq-change" data-new aria-label="تغییر معادله" title="سه‌جمله‌ای جدید"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.4-4.8L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.8L21 15"/><path d="M21 20v-5h-5"/></svg></button></span></div>';
            h += '<div class="a78-reason"><b>1. پیش‌بینی کن</b><p>از علامت حاصل‌ضرب و جمع، چه نتیجه‌ای دربارهٔ علامت دو عدد می‌گیری؟ حاصل‌ضرب ' + tex(String(tg().product)) + ' و جمع ' + tex(String(tg().sum)) + ' است.</p><div class="a78-predict"><button class="btn ' + (prediction === 'positive' ? (ready ? 'a78-right' : 'a78-wrong-sign') : '') + '" data-sign="positive">هر دو مثبت</button><button class="btn ' + (prediction === 'negative' ? (ready ? 'a78-right' : 'a78-wrong-sign') : '') + '" data-sign="negative">هر دو منفی</button><button class="btn ' + (prediction === 'opposite' ? (ready ? 'a78-right' : 'a78-wrong-sign') : '') + '" data-sign="opposite">علامت‌های متفاوت</button></div>' + (prediction !== null && !ready ? '<p class="a78-message">از علامت ضرب شروع کن و سپس علامت جمع را بررسی کن.</p>' : '') + '</div>';
            if (ready) {
                h += '<div class="a78-reason"><b>2. زوج‌های ممکن را بررسی کن</b><p>ابتدا زوج‌هایی را ببین که ضربشان ' + tex(String(tg().product)) + ' است. کدام زوج جمع ' + tex(String(tg().sum)) + ' را هم می‌سازد؟ سپس دو نوار درجه‌بندی‌شده را برای <b>آزمودن انتخابت</b> تنظیم کن.</p><div class="a78-pairs">' + choices().map(([x, y]) => '<span class="a78-pair">' + tex('(' + x + ')\\times(' + y + ')=' + tg().product) + '</span>').join('') + '</div></div><div class="a78-controls">' + control('u', u) + control('v', v) + '</div>' + meters();
                if (solved) { const ok = C.isSolved(a, b, u, v); h += '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '<b>استدلالت تأیید شد.</b>' : '<b>این زوج هنوز پاسخ نیست.</b><p>ضرب و جمع زوج انتخابی را دوباره با عددهای هدف مقایسه کن.</p>') + '</div>' + (ok ? '<div class="ex"><p>دو شرط هم‌زمان برقرارند؛ حالا اتحاد جملهٔ مشترک را وارونه می‌کنیم:</p><div class="dm">' + tex(expression(a, b) + '=' + factors(u, v)) + '</div></div>' : '') }
                h += '<div class="a78-actions"><button type="button" class="btn primary" data-check ' + (solved && C.isSolved(a, b, u, v) ? 'disabled' : '') + '>بررسی و آشکارکردن تجزیه</button></div>'
            }
            else h += '<p class="a78-message">پس از تشخیص درست علامت‌ها، مرحلهٔ انتخاب زوج عددی باز می‌شود.</p>';
            el.innerHTML = h;
        }
        el.addEventListener('input', e => { const k = e.target.dataset.slider; if (k !== 'u' && k !== 'v') return; if (k === 'u') u = +e.target.value; else v = +e.target.value; solved = false; const label = e.target.closest('.a78-control').querySelector('.a78-value'); if (label) label.innerHTML = labelNum(k === 'u' ? u : v); const meter = el.querySelector('.a78-meter'); if (meter) meter.outerHTML = meters(); const fb = el.querySelector('.fb'); if (fb) fb.remove(); const check = el.querySelector('[data-check]'); if (check) check.disabled = false; });
        el.addEventListener('click', e => { let t = e.target.closest('button'); if (!t) return; if (t.hasAttribute('data-sign')) { prediction = t.dataset.sign; draw() } else if (t.hasAttribute('data-check')) { solved = true; draw() } else if (t.hasAttribute('data-new')) next() }); next()
    }
    function extra08(panelEl, C) {
        const fact = panelEl.querySelector('#A08-factor-check'), domain = panelEl.querySelector('#A08-domain-check');
        if (fact) {
            let selected = {}, cases = [];
            function refresh() { selected = {}; cases = C.newFactorCases() }
            function paint() { fact.innerHTML = '<p class="a78-mini">در هر نمونه تصمیم بگیر که آیا حذفِ بخشِ مشترکِ ظاهری مجاز است یا نه.</p>' + cases.map((c, i) => '<div class="a78-reason"><p><b>نمونهٔ ' + fa(i + 1) + ':</b> <span class="a78-inline-math">' + tex(c.tex) + '</span></p><p>آیا این حذف مجاز است؟</p><div class="a78-predict"><button type="button" class="btn ' + (selected[i] !== undefined ? (c.yes ? 'a78-right' : selected[i] === true ? 'a78-wrong-sign' : '') : '') + '" data-case="' + i + '" data-yes="1"' + (selected[i] !== undefined ? ' disabled' : '') + '>بله، عامل مشترک است</button><button type="button" class="btn ' + (selected[i] !== undefined ? (!c.yes ? 'a78-right' : selected[i] === false ? 'a78-wrong-sign' : '') : '') + '" data-case="' + i + '" data-yes="0"' + (selected[i] !== undefined ? ' disabled' : '') + '>نه، فقط شباهت ظاهری است</button></div>' + (selected[i] !== undefined ? '<div class="fb ' + (selected[i] === c.yes ? 'ok' : 'bad') + '">' + (selected[i] === c.yes ? 'درست است. ' : (c.yes ? 'پاسخ درست «بله، عامل مشترک است» است. ' : 'پاسخ درست «نه، فقط شباهت ظاهری است» است. ')) + window.MathLite.renderRich(c.reason) + '</div>' : '') + '</div>').join('') + '<div class="a78-actions"><button type="button" class="btn primary" data-refresh>نمونه‌های تازه</button></div>' }
            fact.addEventListener('click', e => { let b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-refresh')) { refresh(); paint(); requestAnimationFrame(() => requestAnimationFrame(() => { const prompt = fact.querySelector('.a78-mini, .a78-reason p'); if (prompt) { window.scrollTo({ top: Math.max(0, window.scrollY + prompt.getBoundingClientRect().top - 80), behavior: 'smooth' }); } })); return } if (!b.hasAttribute('data-case')) return; const i = +b.dataset.case; if (selected[i] !== undefined) return; selected[i] = b.dataset.yes === '1'; paint() }); refresh(); paint()
        }
        if (domain) {
            GSlider.build(domain, {
                min: -2, max: 6, value: 1, target: 2, compact: true, aria: 'انتخاب مقدار x',
                cards: [{ name: 'کسر اولیه' }, { name: 'عبارت ساده‌شده به‌تنهایی' }],
                paint: function (val) {
                    const dc = C.domainCase(val), forbidden = dc.forbidden, original = dc.original, simplified = dc.simplified;
                    const forbiddenMsg =
                        '<div class="fb bad" data-quiz44-fb="1">' +
                        window.MathLite.renderRich('در $x=2$ مخرجِ کسر اولیه صفر می‌شود؛ پس کسر اصلی تعریف‌نشده است.') +
                        '</div><div class="ex"><p>' +
                        window.MathLite.renderRich('هرچند عبارت ساده‌شدهٔ $x+2$ در این نقطه برابر $4$ می‌شود، وقتی آن را به‌جای کسر اولیه به کار می‌بریم، همچنان باید شرط $x\\ne2$ را رعایت کنیم. رابطهٔ ساده‌سازی چنین است:') +
                        '</p><div class="dm">' +
                        tex('\\begin{aligned}\\frac{x^2-4}{x-2}&=\\frac{(x-2)(x+2)}{x-2}\\\\&=x+2\\quad(x\\ne2)\\end{aligned}') +
                        '</div></div>';
                    const allowedMsg = '<p class="fb ok">' + window.MathLite.renderRich('در این مقدارِ مجاز، کسر اولیه و عبارت ساده‌شده به‌تنهایی مقدار یکسانی دارند.') + '</p>';
                    return {
                        cards: [{
                            ev: tex(original) + (forbidden ? '<span class="gs-undef">تعریف‌نشده</span>' : ''),
                            state: forbidden ? 'bad' : '',
                            status: forbidden ? 'مخرج صفر می‌شود' : 'مخرج صفر نیست'
                        },
                        {
                            ev: tex(simplified),
                            status: 'برای هر مقدار $x$ تعریف‌شده است'
                        }],
                        after: forbidden ? forbiddenMsg : allowedMsg
                    }
                }
            })
        }
    }

    function A08(panelEl, C) {
        const el = panelEl.querySelector('#A08-explore'), H = window.CourseKit.lk(window.CourseKit), tx = t => '$' + t + '$'; let round = null;
        const names = ['1. مقدار ممنوعِ مخرج اصلی', '2. عامل مشترکِ واقعی', '3. آیا محدودیت از بین می‌رود؟'];
        H.stages(el, {
            names, per: 1, make: phase => {
                if (phase === 0) round = C.newRound();
                const a = round.a, st = C.stage(round, phase), f = st.f, g = st.g, original = st.original;
                const opts = st.opts.map(o => ({ h: o.tex !== undefined ? tx(o.tex) : o.text, ok: o.ok }));
                const prompt = phase === 0 ? 'مخرجِ کسر اصلی در کدام مقدار صفر می‌شود؟ معادلهٔ ' + tx(f + '=0') + ' را حل کن.' : phase === 1 ? 'صورت به‌شکل ضربِ دو پرانتز نوشته شده است. <b>کدام عامل هم در تمام صورت هست و هم در مخرج؟</b>' : 'بعد از حذفِ عامل، عبارت ' + tx(g) + ' می‌ماند. آیا می‌توان در <b>کسر اصلی</b> مقدار ' + tx('x=' + a) + ' را قرار داد؟';
                const explanation = phase === 0 ? 'مخرج وقتی صفر می‌شود که ' + tx('x=' + a) + '؛ بنابراین این مقدار ممنوع است.' : phase === 1 ? 'عامل ' + tx(f) + ' در صورت و مخرج مشترک است و می‌توان آن را فقط با حفظ شرط مخرج حذف کرد.' : 'مقدار ' + tx('x=' + a) + ' همچنان برای کسر اولیه ممنوع است، حتی اگر عامل مشترک حذف شود.';
                return { ask: prompt, fig: '<div class="dm">' + tx(original) + '</div>', opts, expl: () => explanation };
            }
        });
    }
    function practice(panelEl, id, C) {
        const H = window.CourseKit.lk(window.CourseKit), tx = t => '$' + t + '$', target = panelEl.querySelector('#' + id + '-practice'); let items = []; const rich = s => s.replace(/\u27E6([\s\S]*?)\u27E7/g, (_, t) => tex(t));
        H.final(target, Array.from({ length: id === 'A07' ? 8 : 9 }, (_, i) => () => {
            if (!i) items = C.newPractice();
            const item = items[i];
            return {
                ask: rich(item.prompt).includes('{expr}') ? rich(item.prompt).replace('{expr}', '<span class="a78-inline-math">' + tx(item.tex) + '</span>') : rich(item.prompt) + ' <span class="a78-inline-math">' + tx(item.tex) + '</span>',
                opts: item.opts.map(o => ({ h: tx(item.kind === 'number' ? String(o) : o), ok: C.isCorrect(item, o) })), expl: () => rich(item.reason)
            };
        }));
    }
    window.A78Lab = { init: function (panelEl, id, C) { if (id === 'A07') A07(panelEl, C); else { A08(panelEl, C); extra08(panelEl, C) } practice(panelEl, id, C) } };
})();
