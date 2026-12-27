/* lessonkit.js — ابزارهای مشترک درس‌ها: نمایش ریاضی (rr/M/AL)، دیالوگ i، تشخیص عدد، رنگ‌ها و نمودار ون (venn). استفاده:  var H = K0.lk(K);  (K = ابزارِ محلیِ درس) */
(function () {
  /* متنِ ترکیبی (فارسی و فرمول) یک تکه بماند تا flex آن را ستون‌ستون نکند */
  function mix(h) { return h.indexOf('<span class="katex') > 0 && /^[\u0600-\u06FF]/.test(h) ? '<span>' + h + '</span>' : h; }
  'use strict';
  var K0 = window.CourseKit, ML = window.MathLite, fa = ML.fa, rr0 = ML.renderRich;
  var _u = K0._u, R = _u.R, shuffle = _u.shuffle, fb = K0._i.fb;
  K0.lk = function (K) {

    var T = String.raw, NL = '\\\\';
    var rr = rr0;
    var H = {
      fa: fa, R: R, shuffle: shuffle, fb: fb, T: T, rr: rr,
      W: function (h) { return '<div class="dm wf">' + h + '</div>'; },
      AL: function (lines) { return K.dm('\\begin{aligned}' + lines.join(NL) + '\\end{aligned}'); },
      tip: function (key, title, html) { return K.info(key, title, html); },
      BL: function (s) { return '{\\color{blue}' + s + '}'; }, CR: function (s) { return '{\\color{crimson}' + s + '}'; }, GR: function (s) { return '{\\color{green}' + s + '}'; },
      pick: function (a) { return a[R(0, a.length - 1)]; },
      host: function (id) { return '<div class="cover lk-w" id="' + id + '" style="animation:none"></div>'; },
      sample: function (arr, k) { return shuffle(arr.slice()).slice(0, k); },
      sorted: function (a) { return a.slice().sort(function (x, y) { return x - y; }); },
      setTex: function (a) { return a.length ? '\\{' + a.join(',') + '\\}' : '\\varnothing'; },
      has: function (a, x) { return a.indexOf(x) >= 0; },
      union: function (a, b) { return a.concat(b.filter(function (x) { return a.indexOf(x) < 0; })); },
      inter: function (a, b) { return a.filter(function (x) { return b.indexOf(x) >= 0; }); },
      minus: function (a, b) { return a.filter(function (x) { return b.indexOf(x) < 0; }); },
      same: function (a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); },
      sub: function (a, b) { return a.every(function (x) { return b.indexOf(x) >= 0; }); },
      gcd: function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
    };
    H.simp = function (n, d) { if (d < 0) { n = -n; d = -d; } var g = H.gcd(n, d) || 1; return { n: n / g, d: d / g }; };
    H.rt = function (r) { return r.d === 1 ? '' + r.n : (r.n < 0 ? '-' : '') + '\\frac{' + Math.abs(r.n) + '}{' + r.d + '}'; };
    H.norm = function (s) {
      return String(s).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; })
        .replace(/[٫,،]/g, '.').replace(/\s/g, '').replace(/[−–]/g, '-').replace(/÷/g, '/');
    };
    H.pval = function (s) {                                               /* عدد صحیح، کسر یا اعشار ← {n,d} */
      s = H.norm(s); var m = /^(-?)(\d+)\/(\d+)$/.exec(s);
      if (m) { var d = parseInt(m[3], 10); return d ? H.simp((m[1] ? -1 : 1) * parseInt(m[2], 10), d) : null; }
      m = /^(-?)(\d*)\.?(\d*)$/.exec(s); if (!m || (m[2] === '' && m[3] === '') || m[3].length > 6) { return null; }
      return H.simp((m[1] ? -1 : 1) * parseInt((m[2] || '0') + m[3], 10), Math.pow(10, m[3].length));
    };

    /* ---------- تمرین مرحله‌ای با مجموعهٔ ثابت سؤال (چندگزینه‌ای یا ورودی نوشتاری) ----------
       cfg: { names:[نام مرحله‌ها], per:تعداد سؤال هر مرحله (پیش‌فرض ۲), make(si)→سؤال, after(host) }
       سؤال: { ask, cq?, fig? (رشته یا تابعِ (پاسخ‌داده‌شده)→رشته), expl:function|string, cont:'mc m2', optCls:'btn opt',
               opts:[{h,ok,m}]  ← چندگزینه‌ای
               input:{ html(), wire(root,submit,noFocus), raw(root)→ورودی خام, read(root)→u|null, bad:'پیام ورودی نامعتبر', judge(u)→{ok,m,retry}, fill(root,raw,locked), correct:'جملهٔ جواب درست' } ← ورودی }
       قبلی/بعدی و مرور دارد؛ قفل «تعداد پاسخ درست» ندارد و هر سؤال یک بار ثبت می‌شود. */
    H.stages = function (host, cfg) {
      var per = cfg.per || 2, qs, ans, i, touched = false, note = '';
      function start() {
        qs = []; ans = []; i = 0; note = '';
        cfg.names.forEach(function (nm, si) { for (var k = 0; k < per; k++) { qs.push({ si: si, k: k, q: cfg.make(si) }); } });
      }
      function good(j) { var q = qs[j].q, a = ans[j]; return q.input ? !!a.ok : !!q.opts[a].ok; }
      function stageState(si) {
        var all = true, ok = true;
        qs.forEach(function (x, j) { if (x.si === si) { if (ans[j] === undefined) { all = false; } else if (!good(j)) { ok = false; } } });
        return all ? (ok ? 'dn' : 'wr') : '';
      }
      function submit() {
        var q = qs[i].q, u, r, raw;
        if (ans[i] !== undefined || !q.input) { return; }
        raw = q.input.raw(host); u = q.input.read(host);
        if (u === null) { note = fb(false, q.input.bad || 'جواب را کامل و درست بنویس.'); paint(true, raw); return; }
        r = q.input.judge(u);
        if (r.retry) { note = fb(false, r.m); paint(true, raw); return; }
        note = ''; ans[i] = { raw: raw, ok: !!r.ok, m: r.m || '' }; paint();
      }
      function paint(keep, kept) {
        var n = qs.length, it = qs[i], q, a, h, oh = '', s, o, pending;
        if (i === n) {
          s = qs.filter(function (x, j) { return good(j); }).length;
          host.innerHTML = rr0(K0.endActions(s, n));
          return;
        }
        q = it.q; a = ans[i]; pending = a === undefined;
        h = K0.strip(cfg.names.map(function (nm, si) { return si === it.si ? 'cu' : stageState(si); }), { names: cfg.names }) + '';
        h += '<p class="stage-progress-meta">مرحلهٔ ' + fa(it.si + 1) + ' — سؤال ' + fa(it.k + 1) + ' از ' + fa(per) + '</p><p class="ask">' + q.ask + '</p>' + (q.cq ? '<div class="cq">' + q.cq + '</div>' : '') + (typeof q.fig === 'function' ? q.fig(!pending) : (q.fig || ''));
        if (q.input) { h += q.input.html(); }
        else {
          h += '<div class="' + (q.cont || 'mc m2') + '" id="stx"></div>';
          q.opts.forEach(function (op, k) { oh += '<button type="button" class="' + (q.optCls || 'btn opt') + (!pending ? (op.ok ? ' right' : k === a ? ' wrong' : '') : '') + '" data-o="' + k + '"' + (!pending ? ' disabled' : '') + '>' + mix(op.h) + '</button>'; });
        }
        if (!pending) {
          if (q.input) { h += '<div class="fb ' + (a.ok ? 'ok' : 'bad') + '">' + (a.ok ? '✓ درست است!' : ((a.m ? a.m + ' ' : '') + (q.input.correct || ''))) + '</div>'; }
          else { o = q.opts[a]; h += '<div class="fb ' + (o.ok ? 'ok' : 'bad') + '">' + (o.ok ? '✓ درست است!' : (o.m || 'این گزینه درست نیست.')) + '</div>'; }
          h += '<div class="ex">' + (typeof q.expl === 'function' ? q.expl() : q.expl) + '</div>';
        } else if (note) { h += note; }
        h += K0.nav({ first: !i, off: pending && !q.input, nextScroll: pending ? '' : ' data-scroll', label: pending && q.input ? 'بررسی' : undefined, last: i === n - 1 });
        host.innerHTML = rr0(h);
        if (!q.input) { host.querySelector('#stx').innerHTML = rr0(oh); }
        else if (!pending) { q.input.fill(host, a.raw, true); }
        else { q.input.wire(host, submit, !touched); if (keep && kept) { q.input.fill(host, kept, false); } }
        if (cfg.after) { cfg.after(host); }
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'), q; if (!b || b.disabled) { return; } touched = true;
        q = qs[i] && qs[i].q;
        if (b.dataset.o !== undefined) { if (ans[i] === undefined) { var y = window.scrollY; ans[i] = +b.dataset.o; paint(); window.scrollTo({ top: y, behavior: 'instant' }); } }
        else if (b.dataset.nx) { if (q && q.input && ans[i] === undefined) { submit(); } else { note = ''; i++; paint(); } }
        else if (b.dataset.p) { note = ''; i--; paint(); }
        else if (b.dataset.pv) { note = ''; i = 0; paint(); } else if (b.dataset.r) { start(); paint(); }
      });
      start(); paint();
    };

    /* ---------- نمودار ون: دو مجموعه در مجموعهٔ مرجع. نواحی: o بیرون، a فقط A، ab اشتراک، b فقط B ----------
       o: {A, B, U, fill:{o,a,ab,b}, reg:true (ناحیه‌ها کلیک‌پذیر), tok:function(x,region)->{bg,fg}, names:['A','B']} */
    /* ---------- آزمون پایانی: سؤال‌های تصادفی، با قبلی/بعدی و مرور ----------
       gens: آرایه‌ای از تابع‌ها؛ هر تابع یک سؤال می‌دهد: {ask, fig?, cq?, cls?, raw?, type?, expl() أو why (متن آماده)}
       type پیش‌فرض چندگزینه‌ای است: opts:[{h,ok,m}]
       type:'multi'  چندانتخابی: opts:[{h,ok}] (همهٔ گزینه‌های درست باید انتخاب شوند)
       type:'num'    پاسخ عددی: ans (عدد)، lbl (برچسب TeX، پیش‌فرض x=)، show? / wrongText(a)? برای پیام پاسخ درست
       type:'match'  تطبیقی: left:[html]، گزینه‌ها یا مشترک (right:[html]) یا جدا برای هر ردیف (rows:[{opts:[{t}]}])، key:[شمارهٔ گزینهٔ درست هر ردیف]
       type:'custom' نوع دلخواه (مثلاً انتخاب نقطه روی صفحه): body(a, sel)→html، hit(e)→انتخاب یا null، grade(sel)→{ok,...}، bad(a)→پیام
       raw: اگر true باشد گزینه‌ها آمادهٔ نمایش‌اند و از rr0 رد نمی‌شوند (مثلاً کسرهای ساخته‌شده با fh)
       after (اختیاری): تابعی که پس از رسم هر سؤال با host صدا زده می‌شود (مثلاً برای تنظیم اندازهٔ شکل‌ها) */
    H.final = function (host, gens, after) {
      host.classList.add('final-quiz');
      var qs, i, ans, res, sel;
      function build() { qs = gens.map(function (g) { return g(); }); i = 0; ans = []; res = []; sel = {}; }
      var parseNum = H.parseNum;
      function ready(q) {
        var c = sel[i] || [];
        if (q.type === 'multi') { return c.length > 0; }
        if (q.type === 'custom') { return !!sel[i]; }
        if (q.type === 'match') { return c.filter(function (v) { return v !== undefined && v !== null; }).length === q.left.length && c.length === q.left.length; }
        var f = host.querySelector('.lk-num'); return !!f && parseNum(f.value) !== null;
      }
      function grade() {
        var q = qs[i], c, f, v;
        if (q.type === 'multi') { c = (sel[i] || []).slice().sort(function (x, y) { return x - y; }); ans[i] = c; res[i] = JSON.stringify(c) === JSON.stringify(q.opts.map(function (op, k) { return op.ok ? k : -1; }).filter(function (k) { return k >= 0; })); }
        else if (q.type === 'num') { f = host.querySelector('.lk-num'); v = parseNum(f.value); if (v === null) { f.focus(); return false; } ans[i] = v; res[i] = Math.abs(v - q.ans) < 1e-9; }
        else if (q.type === 'custom') { ans[i] = q.grade(sel[i]); res[i] = !!ans[i].ok; sel[i] = undefined; }
        else if (q.type === 'match') { c = (sel[i] || []).slice(); ans[i] = c; res[i] = q.key.every(function (kk, r) { return c[r] === kk; }); }
        return true;
      }
      function paint() {
        var q = qs[i], a = ans[i], h, oh = '', s, o, N = qs.length, ty = q ? q.type || 'mc' : 'mc', done = a !== undefined, cur, msg, pre = '';
        if (i === N) {
          s = res.filter(function (x) { return x; }).length;
          host.innerHTML = rr0(K0.endActions(s, N)); return;
        }
        h = K0.strip(qs.map(function (x, k) { return res[k] !== undefined ? (res[k] ? 'dn' : 'wr') : k === i ? 'cu' : ''; })) + '<p class="ask">' + q.ask + '</p>' + (q.fig || '') + (q.cq ? '<div class="cq">' + q.cq + '</div>' : '') + (ty === 'mc' || ty === 'multi' ? '<div class="mc ' + (q.cls || 'm2') + '" id="mcx"></div>' : '<div class="lk-body" id="mcx"></div>');
        cur = done ? a : (ty === 'custom' ? sel[i] : (sel[i] || []));
        if (ty === 'mc') { q.opts.forEach(function (op, k) { oh += '<button type="button" class="btn opt' + (done ? (op.ok ? ' right' : k === a ? ' wrong' : '') : '') + '" data-o="' + k + '"' + (done ? ' disabled' : '') + '>' + mix(op.h) + '</button>'; }); }
        else if (ty === 'multi') { q.opts.forEach(function (op, k) { var on = cur.indexOf(k) > -1; oh += '<button type="button" class="btn opt' + (done ? (op.ok ? ' right' : on ? ' wrong' : '') : on ? ' sel' : '') + '" data-t="' + k + '"' + (done ? ' disabled' : '') + '>' + mix(op.h) + '</button>'; }); }
        else if (ty === 'custom') { oh = q.body(a, cur); }
        else if (ty === 'num') { oh = '<div class="lk-numrow"><span class="lbl">' + '$' + (q.lbl || 'x=') + '$' + '</span><input class="numin lk-num" type="text" inputmode="decimal" autocomplete="off" aria-label="پاسخ"' + (done ? ' disabled value="' + (a < 0 ? '−' : '') + fa(Math.abs(a)) + '"' : '') + '></div>'; }
        else { oh = q.left.map(function (l, r) { return '<div class="lk-mrow' + (done ? (a[r] === q.key[r] ? ' right' : ' wrong') : '') + '"><span class="l">' + l + '</span><select data-row="' + r + '"' + (done ? ' disabled' : '') + '><option value="">انتخاب کن…</option>' + (q.rows ? q.rows[r].opts.map(function (rt) { return rt.t; }) : q.right).map(function (rt, k) { return '<option value="' + k + '"' + (cur[r] === k ? ' selected' : '') + '>' + rt + '</option>'; }).join('') + '</select></div>'; }).join(''); }
        if (done) {
          if (ty === 'mc') { o = q.opts[a]; msg = o.ok ? '✓ درست است!' : (o.m || 'این گزینه درست نیست.'); }
          else if (ty === 'custom') { msg = res[i] ? '✓ درست است!' : (q.bad ? q.bad(a) : 'این پاسخ درست نیست.'); }
          else { msg = res[i] ? '✓ درست است!' : 'پاسخ درست نیست.'; if (!res[i] && (ty === 'num' || ty === 'match')) { pre = (q.wrongText ? q.wrongText(a) : 'پاسخ درست: ' + (q.show || '') + '.') + ' '; } }
          h += fb(ty === 'mc' ? o.ok : res[i], msg) + '<div class="ex">' + pre + (q.expl ? q.expl() : q.why) + '</div>';
        }
        h += K0.nav({ first: !i, check: !done && ty !== 'mc', off: !done && (ty === 'mc' || !ready(q)), last: i === N - 1 });
        host.innerHTML = rr0(h); host.querySelector('#mcx').innerHTML = q.raw ? oh : rr0(oh);
        if (after) { after(host); }
      }
      host.addEventListener('click', function (e) {
        var b, c, ix, t, hit;
        if (qs[i] && qs[i].type === 'custom' && ans[i] === undefined && qs[i].hit) { hit = qs[i].hit(e); if (hit) { sel[i] = hit; paint(); return; } }
        b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.o !== undefined) { if (ans[i] !== undefined) { return; } ans[i] = +b.dataset.o; res[i] = !!qs[i].opts[ans[i]].ok; paint(); }
        else if (b.dataset.t !== undefined) { t = +b.dataset.t; c = (sel[i] || []).slice(); ix = c.indexOf(t); if (ix > -1) { c.splice(ix, 1); } else { c.push(t); } sel[i] = c; paint(); }
        else if (b.dataset.ck) { if (grade()) { paint(); } }
        else if (b.dataset.nx) { i++; paint(); } else if (b.dataset.p) { i--; paint(); } else if (b.dataset.pv) { i = 0; paint(); } else if (b.dataset.r) { build(); paint(); }
      });
      host.addEventListener('change', function (e) { var s = e.target.closest('select[data-row]'), c; if (!s) { return; } c = (sel[i] || []).slice(); c[+s.dataset.row] = s.value === '' ? undefined : +s.value; sel[i] = c; paint(); });
      host.addEventListener('input', function (e) { var nb; if (!e.target.classList.contains('lk-num')) { return; } nb = host.querySelector('[data-ck]'); if (nb) { nb.disabled = parseNum(e.target.value) === null; } });
      host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('lk-num')) { e.preventDefault(); if (ans[i] === undefined) { if (grade()) { paint(); } } } });
      build(); paint();
    };
    /* ---------- درست یا نادرست؟ شش جمله از مجموعهٔ سؤال‌ها ----------
       pool: [{h(html), ok(1/0), e(html), fig?}]؛ after مثل H.final اختیاری است */
    H.tf = function (host, pool, after) {
      host.classList.add('tf-quiz');
      var L, i, answers;
      function nw() { L = shuffle(pool.slice()).slice(0, 6); i = 0; answers = L.map(function () { return null; }); }
      function paint() {
        var h, q, ans = answers[i], sc;
        if (i >= L.length) {
          sc = answers.filter(function (x, k) { return x === L[k].ok; }).length;
          host.innerHTML = rr0(K0.endActions(sc, L.length)); return;
        }
        q = L[i];
        h = K0.strip(L.map(function (x, k) { return answers[k] !== null ? (answers[k] === x.ok ? 'dn' : 'wr') : k === i ? 'cu' : ''; })) + '<p class="ask">این جمله درست است؟</p>' + (q.fig || '') + '<div class="cq" style="font-size:1rem"><span class="snt">' + q.h + '</span></div><div class="sgnrow tf-row"><button type="button" class="btn' + (ans === null ? '' : q.ok === 1 ? ' right' : ans === 1 ? ' wrong' : '') + '" data-a="1"' + (ans === null ? '' : ' disabled') + '>درست</button><button type="button" class="btn' + (ans === null ? '' : q.ok === 0 ? ' right' : ans === 0 ? ' wrong' : '') + '" data-a="0"' + (ans === null ? '' : ' disabled') + '>نادرست</button></div>';
        if (ans !== null) { h += '<div class="fb ' + (ans === q.ok ? 'ok' : 'bad') + '">' + (ans === q.ok ? '✓ درست است!' : 'پاسخ نادرست است.') + '</div><div class="ex">' + q.e + '</div>'; }
        h += K0.nav({ first: i === 0, off: ans === null, last: i === L.length - 1 });
        host.innerHTML = rr0(h);
        if (after) { after(host); }
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.a !== undefined) { if (answers[i] !== null) { return; } answers[i] = +b.dataset.a; paint(); }
        else if (b.dataset.nx) { i++; paint(); }
        else if (b.dataset.p) { i = Math.max(0, i - 1); paint(); }
        else if (b.dataset.pv) { i = 0; paint(); }
        else if (b.dataset.r) { nw(); paint(); }
      }); nw(); paint();
    };
    /* ---------- ابزارهای تکراریِ درس‌ها (قبلاً در هر درس کپی جدا داشتند) ---------- */
    H.f2 = function (n) { return Math.round(n * 100) / 100; };
    H.uniqBy = _u.uniqBy;
    H.fan = function (v) { var s = String(+(+v).toFixed(2)); return fa(s === '-0' ? '0' : s); };   /* عدد فارسی (حداکثر دو رقم اعشار؛ ممیز «.») */
    H.refs = function (cells) { return '<div class="sg refs">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + c.t + '</b><span>' + c.r + '</span>' + K.dm(c.e) + '</div>'; }).join('') + '</div>'; };   /* cells: [{c: کلاس رنگ, t: عنوان, r: توضیح, e: TeX}] */
    H.fig1 = function (inner, cap) { return '<div class="figs one"><figure>' + inner + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure></div>'; };
    H.gradSlider = function (id, min, max, val, step, ticks, label) {   /* نوار لغزندهٔ بومی با درجه‌بندی KaTeX — ticks: [{v, t}] */
      var tot = max - min, h = '<div class="g-sl graduated-range" style="--gr-total:' + tot + '">' + (label ? '<div class="lab"><span>' + label + '</span></div>' : '') + '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + (label || id) + '"><div class="graduated-ticks">';
      ticks.forEach(function (t) { h += '<span style="--gr-step:' + (t.v - min) + '"><i></i>' + (t.t === undefined ? '$' + t.v + '$' : t.t) + '</span>'; });
      return h + '</div></div>';
    };
    H.mkO = function (correct, wrongs, raw) {   /* گزینه‌ساز مشترک: correct/wrongs: {t, m} — t: TeX (یا HTML وقتی raw=true) */
      var list = _u.uniqBy([{ t: correct.t, ok: 1, m: '' }].concat(wrongs.map(function (w) { return { t: w.t, ok: 0, m: w.m }; })), function (x) { return x.t; }), w = shuffle(list.slice(1)).slice(0, 3);
      return shuffle([list[0]].concat(w).map(function (z) { return { h: raw ? z.t : '$' + z.t + '$', ok: !!z.ok, m: z.m || 'این گزینه درست نیست.' }; }));
    };
    /* ---------- ابزارهای مشترکِ عدد (پیش‌تر در هر درس کپی جدا داشتند) ---------- */
    H.parseNum = function (s) {   /* متن ورودی (ارقام فارسی/عربی، ممیز و منفیِ مختلف) ← عدد یا null */
      s = (s || '').replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[٫,،]/g, '.').replace(/[−–—]/g, '-').replace(/\s/g, '');
      return /^-?\d+(\.\d+)?$/.test(s) ? +s : null;
    };
    H.numFmt = function (digits) {   /* قالب‌ساز عدد: H.numFmt(2)(3.14159) ← '3.14' (و '-0' ← '0') */
      digits = digits == null ? 2 : digits;
      return function (v) { var s = String(+(+v).toFixed(digits)); return s === '-0' ? '0' : s; };
    };
    H.numO = function (ans, wrongs, suf) {   /* گزینه‌های عددیِ مثبت: جواب + حداکثر ۳ غلط؛ اگر غلط کم بود با جابه‌جایی‌های ثابت پر می‌کند (همیشه ۴ گزینه). wrongs: [{v, m}] */
      var nf = H.numFmt(2), seen = {}, w = [], offs = [2, -2, 3, -3, 1, -1, 5, -5, 10], i = 0, v, k;
      suf = suf || ''; seen[nf(ans)] = 1;
      wrongs.forEach(function (x) { k = nf(x.v); if (x.v > 0 && !seen[k]) { seen[k] = 1; w.push(x); } });
      while (w.length < 3 && i < offs.length) { v = ans + offs[i++]; k = nf(v); if (v > 0 && !seen[k]) { seen[k] = 1; w.push({ v: v, m: 'این عدد درست نیست؛ یک بار دیگر محاسبه کن.' }); } }
      return H.mkO({ t: nf(ans) + suf }, w.map(function (x) { return { t: nf(x.v) + suf, m: x.m }; }));
    };
    /* تمرین عددیِ مشترک: بنویس، بررسی کن، مسئلهٔ دیگر — gen() → {ask, fig, cq, ans, unit, hint, expl()}؛ o.ok: پیام پاسخ درست */
    H.numLab = function (host, gen, o) {
      o = o || {}; var q, done, tries, fbh, val;
      function nw() { q = gen(); done = false; tries = 0; fbh = ''; val = ''; }
      function paint() {
        var h = '<p class="ask">' + q.ask + '</p>' + (q.fig || '') + (q.cq ? '<div class="cq">' + q.cq + '</div>' : '');
        h += '<div class="numrow"><input class="numin" data-nosign="1" id="gin" type="text" inputmode="decimal" autocomplete="off" aria-label="پاسخ"' + (done ? ' disabled' : '') + 'placeholder="؟"><span class="unit">' + (q.unit || '') + '</span></div>' + fbh;
        if (done) { h += '<div class="ex">' + q.expl() + '</div>'; }
        h += done ? '<div class="opts g-ops"><button type="button" class="btn primary" data-nw="1" data-scroll>مسئلهٔ دیگر</button></div>' : '<div class="opts g-pair"><button type="button" class="btn" data-go="1">بررسی</button><button type="button" class="btn primary" data-nw="1" data-scroll>مسئلهٔ دیگر</button></div>';
        host.innerHTML = rr0(h); var inp = host.querySelector('#gin'); inp.value = val;
      }
      function check() {
        var inp = host.querySelector('#gin'), v; val = inp.value; v = H.parseNum(val);
        if (v === null) { fbh = '<div class="fb bad">یک عدد بنویس (فقط عدد، بدون واحد).</div>'; paint(); host.querySelector('#gin').focus(); return; }
        tries++;
        if (Math.abs(v - q.ans) < 1e-6) { done = true; fbh = '<div class="fb ok">' + (o.ok || '✓ آفرین، درست حل کردی!') + '</div>'; }
        else if (tries >= 2) { done = true; fbh = '<div class="fb bad">پاسخ درست ' + H.fan(q.ans) + ' است؛ راه‌حل را ببین.</div>'; }
        else { fbh = '<div class="fb bad">' + (q.hint || 'درست نیست؛ دوباره امتحان کن.') + '</div>'; }
        paint(); if (!done) { host.querySelector('#gin').focus(); }
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.go) { check(); } else if (b.dataset.nw) { nw(); paint(); }
      });
      host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'gin' && !done) { e.preventDefault(); check(); } });
      nw(); paint();
    };
    /* ---------- بلوک‌های HTML/CSS مشترک ---------- */
    H.css = function (id, txt) { if (document.getElementById(id)) { return; } var s = document.createElement('style'); s.id = id; s.textContent = txt; document.head.appendChild(s); };   /* تزریق یک‌بارهٔ استایل */
    H.cards2 = function (cells) { return '<div class="sg">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + c.t + '</b><span>' + c.r + '</span>' + (c.e ? K.dm(c.e) : '') + '</div>'; }).join('') + '</div>'; };   /* cells: [{c, t, r, e?}] */
    H.cards3 = function (cells) { return '<div class="sg sg3">' + cells.map(function (c) { return '<div class="' + c.c + '"><b>' + c.h + '</b><span>' + c.t + '</span></div>'; }).join('') + '</div>'; };   /* cells: [{c, h, t}] */
    H.verdict = function (parts, cls) { return '<div class="nleq vd ' + (cls || '') + '">' + parts.map(function (p) { return '<i class="dpill ' + ({ a: 'is-accent', m: 'is-pink', b: 'is-mark' }[p[0]] || '') + '">$' + p[1] + '$</i>'; }).join('') + '</div>'; };   /* parts: [[کلاس, TeX]] */
    H.uniqH = function (opts) { var seen = {}, out = []; opts.forEach(function (o) { if (!seen[o.h]) { seen[o.h] = 1; out.push(o); } }); return out; };   /* حذف گزینه‌های تکراری (بر پایهٔ o.h) */
    /* ---------- قالب «اتاق تمرین» (درس‌های فصل ۳): مسئلهٔ گام‌به‌گام با انتخاب گزینه و راه‌حل ---------- */
    H.REFRESH = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.4-4.8L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.8L21 15"/><path d="M21 20v-5h-5"/></svg>';
    H.intro = function (kicker, p, route) { return '<div class="e01-intro"><span class="e01-kicker">' + kicker + '</span><p>' + p + '</p><div class="e01-route" aria-label="مسیر این درس">' + route.map(function (r) { return '<span>' + r + '</span>'; }).join('<i aria-hidden="true">←</i>') + '</div></div>'; };
    H.head = function (tex) { return '<div class="e02-problem-head"><span class="e02-problem-chip">' + '$' + tex + '$' + '</span><button type="button" class="btn btn-ic primary e01-station-refresh" data-fresh title="مسئلهٔ جدید" aria-label="تغییر مسئله">' + H.REFRESH + '</button></div>'; };
    H.mark = function (ok, text) { return '<div class="fb ' + (ok ? 'ok' : 'bad') + '" role="status">' + text + '</div>'; };
    H.errPair = function (w, wt, r, rt) {
      function row(c, mk, t, q) { return '<div class="err-row ' + c + '"><div class="what">' + t + '</div><div class="line">' + K.mark(mk, true) + '<div class="eq" dir="ltr">$' + q + '$</div></div></div>'; }
      return '<div class="err-pair">' + row('bad', false, w, wt) + row('ok', true, r, rt) + '</div>';
    };
    H.activity = function (title, id, lead) { return '<h4 class="e02-activity-title">' + title + '</h4><p class="e02-activity-lead">' + lead + '</p><div class="e01-interaction e02-activity" id="' + id + '" data-activity><div data-stage></div></div>'; };
    /* gen() → {tex, steps:[{opts, why, line}], end}؛ o.log: نمایش «معادلهٔ فعلی» بین گام‌ها */
    H.guide = function (root, gen, o) {
      var F = fa, rr = rr0, head = H.head, mark = H.mark;
      var st = root.querySelector('[data-stage]'), p, si, tries, okIdx, last, wrong, log, done, withLog = !!(o && o.log);
      function nw() {
        p = gen(); si = 0; wrong = 0; log = []; done = false;
        tries = p.steps.map(function () { return []; }); okIdx = p.steps.map(function () { return undefined; }); last = p.steps.map(function () { return undefined; });
      }
      function paint() {
        var h = head(p.tex), j, s;
        for (j = 0; j <= si; j++) {
          s = p.steps[j];
          if (withLog && j) { h += '<div class="e3-sep"><div class="e5-cur"><span>معادلهٔ فعلی</span><div dir="ltr">' + '$' + (function () { for (var q = j - 1; q >= 0; q--) { if (p.steps[q].line.indexOf('=') > -1) { return p.steps[q].line; } } return p.tex; })() + '$' + '</div></div></div>'; }
          h += '<p class="ask e3-ask' + (j && !withLog ? ' e3-sep' : '') + '">' + F(j + 1) + '. ' + s.ask + '</p><div class="e01-answer-grid">' + s.opts.map(function (op, i) { var cl = okIdx[j] !== undefined ? (op.ok ? ' e01-right' : (tries[j].indexOf(i) > -1 ? ' e01-wrong' : '')) : (tries[j].indexOf(i) > -1 ? ' e01-wrong' : ''); return '<button type="button" class="btn e01-answer' + cl + '" data-pick="' + i + '"' + (okIdx[j] !== undefined || tries[j].indexOf(i) > -1 ? ' disabled' : '') + '>' + mix(op.h) + '</button>'; }).join('') + '</div>';
          if (last[j] !== undefined) { var lo = s.opts[last[j]]; h += mark(lo.ok, lo.ok ? '✓ درست است. ' + s.why + (done && j === si ? '<br><b>حل کامل شد' + (wrong ? '' : ' (بدون خطا)') + '.</b> ' + (p.end || '') : '') : lo.m); }
        }
        if (done) { h += '<div class="opts g-ops"><button type="button" class="btn" data-solution>راه‌حل کامل را ببین</button><button type="button" class="btn primary" data-fresh data-scroll=".e02-problem-head" data-scroll-offset="100">مسئلهٔ دیگر</button></div>'; }
        st.innerHTML = rr(h);
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'), i; if (!b || b.disabled) { return; }
        if (b.hasAttribute('data-fresh')) { nw(); paint(); return; }
        if (b.hasAttribute('data-pick')) {
          i = +b.dataset.pick; last[si] = i;
          if (p.steps[si].opts[i].ok) { okIdx[si] = i; log.push(p.steps[si].line); if (si === p.steps.length - 1) { done = true; } else { si++; } }
          else { tries[si].push(i); wrong++; }
          paint();
        }
      });
      root.getProblem = function () { return p; };
      nw(); paint();
    };
    /* ---------- محور اعداد (div/CSS: کلاس‌های lv, ax, tk, tn, arc, dot, tip) ----------
       var A = H.axisKit({look, zero, arcLabel, capCls}) ← { axisHTML(o, marks), ax(o) }
       ax(o): {lo, step, n, lab:[اندیس‌های دارای برچسب]|'all', f?, pts:[{i, h, c, lv, gh}], arcs:[{a, b, t, g}], cap, cls}
       look 'a': ساقه و برچسبِ بالاتر | 'b' (پیش‌فرض): فشرده‌تر  ·  zero:false ← صفر هم مثل بقیهٔ تیک‌ها فقط با لیست lab برچسب بخورد
       arcLabel(t) ← HTML برچسب قوس  ·  capCls: کلاس توضیح زیر محور */
    H.CL = ['var(--accent)', 'var(--pink)', '#4c5fd5', '#e08a00', 'var(--mark)'];
    H.axLab = function (v) { var s = H.numFmt(6)(Math.abs(v)); return (v < -1e-9 ? '\u2212' : '') + fa(s); };
    H.axisKit = function (cfg) {
      cfg = cfg || {};
      var G = cfg.look === 'n04' ? { stem: 4, tip: 48, low: 0, up: 82, down: 14 } : cfg.look === 'a' ? { stem: 14, tip: 60, low: 4, up: 66, down: 10 } : { stem: 4, tip: 45, low: 6, up: 66, down: 10 }, zs = cfg.zero !== false, capCls = cfg.capCls || 'legend',
        arcLabel = cfg.arcLabel || function (t) { return '<i dir="rtl">' + t + '</i>'; }, abs = Math.abs, lab = H.axLab, CL = H.CL;
      function axisHTML(o, marks) {
        var sp = o.max - o.min, pc = function (v) { return (v - o.min) / sp * 100; }, h = '<div class="lv ' + (o.cls || '') + (o.feedback ? ' has-feedback' : '') + '"><i class="ax"></i>';
        (o.arcs || []).forEach(function (a) { h += '<span class="arc' + (a.g ? ' g' : '') + '" style="left:' + pc(a.a) + '%;width:' + (pc(a.b) - pc(a.a)) + '%">' + (a.t ? arcLabel(a.t) : '') + '</span>'; });
        (o.ticks || []).forEach(function (t) { h += '<i class="tk' + (t.mn ? ' mn' : '') + (t.z ? ' z' : '') + '" style="left:' + pc(t.v) + '%"></i>' + (t.t ? '<span class="tn" dir="ltr" style="left:' + pc(t.v) + '%">' + t.t + '</span>' : ''); });
        /* hits: عدد یا {v, k} */
        (o.hits || []).forEach(function (x, i) {
          var obj = typeof x === 'object', v = obj ? x.v : x;
          h += '<b class="hit' + (x.k ? ' ' + x.k : '') + '"' + (obj ? ' data-i="' + i + '"' : '') + ' data-v="' + v + '" data-label="' + lab(obj ? v : +v.toFixed(1)) + '" style="left:' + (pc(v) - 50 * o.hw / sp) + '%;width:' + (100 * o.hw / sp) + '%"></b>';
        });
        /* marks اختیاری: id, tipCls, revealIdx, result ('ok'|'bad'), arrowFrom, arrowTo, arrowOk */
        (marks || []).forEach(function (m) {
          var hs = m.lv ? G.up : G.down, low = (o.cls || '').indexOf('lo') >= 0, d = m.id !== undefined ? ' data-m="' + m.id + '"' : '';
          if (m.lv && m.h) { h += '<i class="stem"' + d + ' style="left:' + pc(m.v) + '%;height:' + (hs + G.stem) + 'px"></i>'; }
          h += '<i class="dot' + (m.gh ? ' gh' : '') + '"' + d + ' style="left:' + pc(m.v) + '%;--c:' + m.c + '"></i>';
          if (m.h) { h += '<span class="tip' + (m.tipCls ? ' ' + m.tipCls : '') + '"' + d + (m.revealIdx !== undefined ? ' data-reveal="' + m.revealIdx + '"' : '') + ' style="left:' + pc(m.v) + '%;bottom:' + (G.tip + hs - (low ? G.low : 0)) + 'px">' + m.h + '</span>'; }
          if (m.result) {
            var ok = m.result === 'ok';
            h += '<span class="mark-result' + (o.feedback ? ' below' : '') + '" style="left:' + pc(m.v) + '%;' + (o.feedback ? '' : 'bottom:' + (55 + hs - 10 + 35) + 'px;') + 'color:' + (ok ? '#198754' : '#c53030') + '">' + (ok ? '✓' : '✗') + '</span>';
          }
          if (m.arrowFrom !== undefined && m.arrowTo !== undefined) {
            h += '<span class="lv-arr ' + (m.result === 'ok' || m.arrowOk ? 'ok' : 'bad') + '" data-arr-from="' + pc(m.arrowFrom) + '" data-arr-to="' + pc(m.arrowTo) + '" style="left:' + pc(m.arrowFrom) + '%"></span>';
          }
        });
        return h + '</div>';
      }
      function ax(o) {
        var ticks = [], marks = [], arcs = [], i, v, all = o.lab === 'all', st = o.step, on, z;
        for (i = 0; i <= o.n; i++) {
          v = o.lo + i * st; z = abs(v) < 1e-9; on = all || (o.lab || []).indexOf(i) > -1 || (zs && z);
          ticks.push(zs ? { v: v, mn: !on, z: z, t: on ? (o.f ? o.f(v) : lab(v)) : '' } : { v: v, mn: !on, t: on ? lab(v) : '' });
        }
        var hasArc = (o.arcs || []).length > 0 && (o.pts || []).length > 0;
        (o.pts || []).forEach(function (p) { marks.push({ v: o.lo + p.i * st, c: p.c || CL[4], h: p.h, lv: hasArc && p.lv === undefined ? 1 : p.lv, gh: p.gh }); });
        (o.arcs || []).forEach(function (a) { arcs.push({ a: o.lo + a.a * st, b: o.lo + a.b * st, t: a.t, g: a.g }); });
        return '<div class="nl">' + axisHTML({ min: o.lo - .5 * st, max: o.lo + (o.n + .5) * st, ticks: ticks, arcs: arcs, cls: o.cls !== undefined ? o.cls : (hasArc || (o.pts && o.pts.some(function (p) { return p.lv; })) ? '' : 'lo') }, marks) + (o.cap ? '<p class="' + capCls + '">' + o.cap + '</p>' : '') + '</div>';
      }
      return { axisHTML: axisHTML, ax: ax };
    };
    H.tg = function (label, inner) { return '<div class="nleq vd"><span class="tg">' + label + '</span>' + inner + '</div>'; };
    H.showOpts = function (a) { return a.map(function (o) { return { h: o.x !== undefined ? o.x : '$' + o.t + '$', ok: o.ok, m: o.m }; }); };
    /* جدول داده: o = {hl: ستون برجسته, cell: [ردیف, ستون], noHead, rowHead: false} */
    H.ftab = function (rows, o) {
      o = o || {}; var rh = o.rowHead !== false;
      return TableKit.build(rows.map(function (r, i) { return r.map(function (c, j) { return (i > 0 || o.noHead) && ((o.hl !== undefined && j === o.hl) || (o.cell && i === o.cell[0] && j === o.cell[1])) ? { h: c, c: 'hl' } : c; }); }), { head: o.noHead ? (rh ? 'row' : 'none') : (rh ? 'both' : 'col'), cls: 'ftt' });
    };
    H.strip = K0.strip; H.nav = K0.nav; H.endActions = K0.endActions;   /* پوستهٔ مشترک تمرین‌ها (core.js) */
    H.venn = window.VennDraw;
    return H;
  };
})();
