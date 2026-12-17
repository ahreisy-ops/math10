/* درس S01 — عضویت، زیرمجموعه و برابری مجموعه‌ها
   تمام تمرین‌ها اعداد تصادفی می‌سازند و پاسخ را با محاسبهٔ دقیق می‌سنجند. */
window.LESSONS = window.LESSONS || {};
window.LESSONS.S01 = { css: true, calc: true,   /* منطق محاسبه در S01.calc.js (window.CALC.S01) */
  needs: ['utils', 'inputs', 'kit'],
  /* بدنهٔ درس داخل setup است تا فقط بعد از لود شدن ماژول‌های needs اجرا شود */
  setup: function (K0) {
    var K = Object.create(K0), H = K0.lk(K);
    var fa = H.fa, R = H.R, shuffle = H.shuffle, fb = H.fb, T = H.T, M = H.M, AL = H.AL, W = H.W, rr = H.rr, fix = H.fix, pick = H.pick, setTex = H.setTex, sorted = H.sorted, sample = H.sample;
    var C = window.CALC.S01(H), POOL = C.POOL;

    /* ============ ۱) دروازه‌بان باشگاه: عضو است یا نه؟ ============ */
    K.gate = function (host) {
      var FAST = 15, A, q, i, res, picked, F = null;
      function hiTex(a, mk) { return '\\{' + a.map(function (v) { return mk[v] ? '\\textcolor{' + mk[v] + '}{' + v + '}' : v; }).join(',') + '\\}'; }
      function stopAll() { if (F) { clearTimeout(F.t); clearTimeout(F.ft); F.done = true; } F = null; }
      function newRound() {
        var r; stopAll(); r = C.newRound(); A = r.A;
        q = r.q; i = 0; res = []; picked = null; paint();
      }
      function ans(v, label) {
        var cls = '';
        if (picked) {
          if (v === (picked.isMem ? 1 : 0)) {
            cls = ' sel-ok';
          } else if (picked.a === v) {
            cls = ' sel-bad';
          }
        }
        return '<button type="button" class="btn' + cls + '" data-a="' + v + '"' + (picked ? ' disabled' : '') + '>' + label + '</button>';
      }
      function endBtns(first) { return '<div class="opts end-actions"><button type="button" class="btn primary" data-' + first[0] + '="1" data-scroll>' + first[1] + '</button><button type="button" class="btn primary" data-' + first[2] + '="1" data-scroll>' + first[3] + '</button></div>'; }
      function paint() {
        var h, g, st = picked, mk = {}, cl = st ? (st.ok ? ' ok' : ' bad') : '', dots = K.strip(q.map(function (x, k) { return res[k] === undefined ? (k === i ? 'cu' : '') : res[k] ? 'dn' : 'wr'; }), { dots: true });
        if (i >= q.length) {
          var s = res.filter(Boolean).length;
          host.innerHTML = rr(dots + K.dm('A=' + setTex(A)) + window.CourseKit.res(s, q.length) + endBtns(['fast', 'دروازه‌بان سریع', 'nx', 'سؤال‌های جدید'])); return;
        }
        g = q[i]; if (st && st.isMem) { mk[g] = st.ok ? 'teal' : 'red'; }
        h = '<p class="ask">مهمانِ بعدی دم در است؛ اسمش در فهرستِ ' + M('A') + ' هست؟</p>' + K.dm('A=' + hiTex(A, mk)) + '<div class="s1-guest' + cl + '"><span>' + fa(g) + '</span></div>';
        h += '<div class="s1-stamp' + cl + '">' + (st ? (st.ok ? '✓ درست. ' : '✗ نادرست. ') + (st.isMem ? 'در فهرست هست؛ پس عضو است ' + M('\\in') : 'در فهرست نیست؛ پس عضو نیست ' + M('\\notin')) : '') + '</div>';
        h += '<div class="opts">' + ans(1, 'عضو است ' + M('\\in')) + ans(0, 'عضو نیست ' + M('\\notin')) + '</div>';
        h += '<div class="opts"><button type="button" class="btn primary" data-go="1"' + (st ? '' : ' disabled') + '>مهمانِ بعدی</button></div>';
        host.innerHTML = rr(h + dots);
      }
      function advance() { picked = null; i++; paint(); }
      function answerLearn(b) {
        if (picked || i >= q.length) { return; }
        var isMem = C.isMember(A, q[i]), a = +b.dataset.a, ok = C.judge(isMem, a === 1);
        res[i] = ok; picked = { ok: ok, isMem: isMem, a: a }; paint();
      }
      /* حالت سریع: زمانِ کل، امتیاز = درست − غلط */
      function newGuest() {
        var r = C.nextGuest(A, F.g);
        F.g = r.g; F.isMem = r.isMem; F.sp.textContent = fa(r.g);
      }
      function startFast() {
        stopAll(); F = { right: 0, wrong: 0, bad: [], g: null, isMem: false, done: false, t: 0, ft: 0, box: null, sp: null };
        A = C.newFastSet();
        host.innerHTML = rr('<p class="ask">مهمان‌ها پشت‌سرهم می‌رسند؛ در ' + fa(FAST) + ' ثانیه تا می‌توانی درست تشخیص بده. هر پاسخ غلط یک امتیاز کم می‌کند.</p>' + K.dm('A=' + setTex(A)) + '<div class="s1-guest"><span></span></div><div class="opts"><button type="button" class="btn" data-a="1">عضو است ' + M('\\in') + '</button><button type="button" class="btn" data-a="0">عضو نیست ' + M('\\notin') + '</button></div><div class="s1-time"><i style="animation-duration:' + FAST + 's"></i></div>');
        F.box = host.querySelector('.s1-guest'); F.sp = F.box.querySelector('span'); newGuest();
        F.t = setTimeout(finishFast, FAST * 1000);
      }
      function answerFast(b) {
        var f = F, ok; if (!f || f.done) { return; }
        ok = C.judge(f.isMem, b.dataset.a === '1');
        if (ok) { f.right++; } else { f.wrong++; f.bad.push({ g: f.g, isMem: f.isMem }); }
        f.box.classList.remove('ok', 'bad'); void f.box.offsetWidth; f.box.classList.add(ok ? 'ok' : 'bad');
        clearTimeout(f.ft); f.ft = setTimeout(function () { f.box.classList.remove('ok', 'bad'); }, 280);
        newGuest();
      }
      function finishFast() {
        var f = F, sc, mk = {}, bad, h; if (!f || f.done) { return; }
        f.done = true; clearTimeout(f.ft); sc = C.fastScore(f.right, f.wrong);
        bad = C.uniqueMistakes(f.bad);
        bad.forEach(function (m) { if (m.isMem) { mk[m.g] = 'red'; } });
        h = '<p class="ask">وقت تمام شد!</p><div class="s1-stats"><span class="g">✓ درست: ' + fa(f.right) + '</span><span class="r">✗ غلط: ' + fa(f.wrong) + '</span><span class="y ltr">امتیاز: <span dir="ltr">' + (sc < 0 ? '−' : '') + fa(Math.abs(sc)) + '</span></span></div><p class="legend">امتیاز = تعداد درست منهای تعداد غلط.</p>';
        h += bad.length ? '<p class="ask">اشتباه‌های تو:</p>' + K.dm('A=' + hiTex(A, mk)) + '<div class="s1-chips">' + bad.map(function (m) { return '<span>' + fa(m.g) + (m.isMem ? ' عضو بود' : ' عضو نبود') + '</span>'; }).join('') + '</div>' : '<p>هیچ اشتباهی نکردی!</p>';
        host.innerHTML = rr(h + endBtns(['nx', 'سؤال‌های جدید', 'fast', 'دوباره، سریع']));
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.dataset.nx) { newRound(); return; }
        if (b.dataset.fast) { startFast(); return; }
        if (b.dataset.go) { advance(); return; }
        if (b.dataset.a !== undefined) { if (F) { answerFast(b); } else { answerLearn(b); } }
      });
      newRound();
    };

    /* ============ ۲) نمودار ون زنده: کدام رابطه درست است؟ ============ */
    K.liveVenn = function (host) {
      var p, rel, show, ans;
      function newQ() { p = C.genPair(); rel = C.relOf(p.A, p.B); show = false; ans = null; paint(); }
      function paint() {
        var h = '<p class="ask">دو مجموعه را در نمودار ببین. کدام جمله درست است؟</p>' + K.dm('A=' + setTex(p.A) + ',\\qquad B=' + setTex(p.B));
        h += H.venn({ A: p.A, B: p.B, U: POOL, big: true, tok: function (x, r) { return show && r === 'a' ? { bg: 'blue', fg: '#fff' } : show && r === 'b' ? { bg: 'green', fg: '#fff' } : null; } });
        h += '<div class="lk-line"><button type="button" class="btn' + (show ? ' on' : '') + '" data-sh="1">' + (show ? 'پنهان‌کردن' : 'بازرس: اعضای «بیرون‌زده» را نشان بده') + '</button></div>';
        if (show) { h += '<p class="lk-cap">آبی: عضوِ ' + M('A') + ' که در ' + M('B') + ' نیست · سبز: عضوِ ' + M('B') + ' که در ' + M('A') + ' نیست</p>'; }
        var labels = ['A\\subseteq B', 'B\\subseteq A', null, null], keys = ['sub', 'sup', 'none'];
        h += '<div class="mc s1-mc"><button type="button" class="btn opt' + (ans ? (rel === 'sub' ? ' right' : ans === 'sub' ? ' wrong' : '') : '') + '" data-a="sub"' + (ans ? ' disabled' : '') + '>' + M('A\\subseteq B') + '</button><button type="button" class="btn opt' + (ans ? (rel === 'sup' ? ' right' : ans === 'sup' ? ' wrong' : '') : '') + '" data-a="sup"' + (ans ? ' disabled' : '') + '>' + M('B\\subseteq A') + '</button><button type="button" class="btn opt' + (ans ? (rel === 'none' ? ' right' : ans === 'none' ? ' wrong' : '') : '') + '" data-a="none"' + (ans ? ' disabled' : '') + '>هیچ‌کدام از این دو</button></div>';
        if (ans) {
          var d = C.onlyIn(p), ab = d.ab, ba = d.ba, why = rel === 'sub' ? 'همهٔ اعضای ' + M('A') + ' داخل ' + M('B') + ' هستند.' : rel === 'sup' ? 'همهٔ اعضای ' + M('B') + ' داخل ' + M('A') + ' هستند.' : 'عضوِ ' + M(ab.length ? '' + ab[0] : '') + (ab.length ? ' فقط در ' + M('A') + ' است' : '') + (ab.length && ba.length ? ' و عضوِ ' : ' ') + (ba.length ? M('' + ba[0]) + ' فقط در ' + M('B') + ' است' : '') + '؛ پس هیچ‌کدام زیرمجموعهٔ دیگری نیست.';
          h += fb(ans === rel, ans === rel ? 'درست است! ✓' : 'این‌طور نیست.') + '<div class="ex"><p>' + why + '</p></div>';
        }
        h += '<div class="opts"><button type="button" class="btn primary" data-nx="1" data-scroll>' + (ans ? 'مثال بعدی' : 'مثال دیگر') + '</button></div>';
        host.innerHTML = rr(h); host.dataset.rel = rel;
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.sh) { show = !show; paint(); } else if (b.dataset.a) { ans = b.dataset.a; paint(); } else if (b.dataset.nx) { newQ(); }
      });
      newQ();
    };

    /* ============ ۳) جفت‌یابی: کدام دو مجموعه برابرند؟ ============ */
    K.pairs = function (host) {
      var cards, sel, mistakes, msg;
      function build() {
        cards = C.newPairs(); cards.forEach(function (c) { c.done = false; }); sel = -1; mistakes = 0; msg = ''; paint();
      }
      function paint() {
        var left = cards.filter(function (c) { return !c.done; }).length, h = '<p class="ask">هر دو مجموعهٔ <b>برابر</b> را پیدا کن: دو کارت را به‌ترتیب انتخاب کن. (ترتیب و تکرار اعضا مهم نیست.)</p><div class="s1-grid">';
        cards.forEach(function (c, k) { h += '<button type="button" class="lk-card' + (c.done ? ' done' : k === sel ? ' sel' : '') + '" data-c="' + k + '"' + (c.done ? ' disabled' : '') + '>' + M(setTex(c.a)) + '</button>'; });
        h += '</div><div class="lk-cap">' + msg + '</div>' + (left ? '' : fb(mistakes === 0, 'همهٔ جفت‌ها پیدا شد! تعداد اشتباه‌ها: ' + fa(mistakes)) + '<div class="opts"><button type="button" class="btn primary" data-r="1" data-scroll>بازیِ جدید</button></div>');
        host.innerHTML = rr(h);
      }
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) { return; }
        if (b.dataset.r) { build(); return; }
        if (b.dataset.c === undefined) { return; }
        var k = +b.dataset.c;
        if (sel < 0 || sel === k) { sel = sel === k ? -1 : k; msg = ''; paint(); return; }
        var c1 = cards[sel], c2 = cards[k], pc = C.pairCheck(c1, c2);
        if (pc.same) { c1.done = c2.done = true; sel = -1; msg = '<span style="color:green">درست! هر دو یک مجموعه‌اند.</span>'; }
        else { mistakes++; msg = '<span class="lk-bad">برابر نیستند: ' + (pc.first ? 'عضوِ ' + M('' + pc.x) + ' فقط در کارتِ اول هست' : 'عضوِ ' + M('' + pc.x) + ' فقط در کارتِ دوم هست') + '.</span>'; sel = -1; }
        paint();
      });
      build();
    };

    /* ============ آزمونک پایانی (۵ سؤال تصادفی) ============ */
    K.finalS01 = function (host) {
      var uniq = H.uniqH;
      var asA = function (A) { return M('A=' + setTex(A)); };
      var AM = M('A');
      var WHY = function (w, x) {
        x = w[1];
        switch (w[0]) {
          case 'notIn': return fa(x) + ' در فهرست ' + AM + ' نیست؛ پس عضو آن نیست.';
          case 'in': return fa(x) + ' در فهرست ' + AM + ' هست؛ پس عضو آن است.';
          case 'notIn2': return fa(x) + ' در فهرست ' + AM + ' نیست.';
          case 'in2': return fa(x) + ' در فهرست ' + AM + ' هست.';
          case 'out': return 'عضوِ ' + M('' + x) + ' در ' + AM + ' نیست؛ پس این مجموعه زیرمجموعهٔ ' + AM + ' نیست.';
          case 'dropped': return 'عضوِ ' + M('' + x) + ' از ' + AM + ' جا افتاده است.';
          case 'extra': return 'این مجموعه عضوِ اضافه دارد که در ' + AM + ' نیست.';
          case 'swapped': return 'عضوِ ' + M('' + x) + ' جایش عوض شده است.';
          case 'setNotMember': return M('\\{' + x + '\\}') + ' یک مجموعه است، نه عضوِ ' + AM + '.';
          case 'numNotSet': return M('\\subseteq') + ' را بین دو مجموعه می‌نویسیم؛ ' + M('' + x) + ' یک عدد است.';
          case 'isMember': return fa(x) + ' عضوِ ' + AM + ' است.';
          case 'isSubset': return M('\\{' + x + '\\}') + ' زیرمجموعهٔ ' + AM + ' است.';
        }
        return '';
      };
      var opt = function (o) { var h = M(o.set !== undefined ? setTex(o.set) : o.tex); return o.ok ? { h: h, ok: true } : { h: h, m: WHY(o.why) }; };
      function qMember() {
        var d = C.finalQ('member');
        return { ask: 'اگر ' + asA(d.A) + ' باشد، کدام گزینه درست است؟', expl: function () { return '<p>برای هر عدد، فهرستِ ' + AM + ' را دنبال کن: اگر در آن بود «عضو است» ' + M('\\in') + '، وگرنه «عضو نیست» ' + M('\\notin') + '.</p>'; }, opts: d.options.map(opt) };
      }
      function qSubset() {
        var d = C.finalQ('subset');
        return { ask: 'اگر ' + asA(d.A) + ' باشد، کدام مجموعه زیرمجموعهٔ ' + AM + ' است؟', expl: function () { return '<p>زیرمجموعه یعنی همهٔ اعضایش در ' + AM + ' باشند. اگر حتی یک عضو بیرون از ' + AM + ' باشد، زیرمجموعه نیست.</p>'; }, opts: d.options.map(opt) };
      }
      function qEqual() {
        var d = C.finalQ('equal');
        return { ask: 'اگر ' + asA(d.A) + ' باشد، کدام مجموعه با ' + AM + ' برابر است؟', expl: function () { return '<p>مجموعه‌های برابر دقیقاً اعضای یکسان دارند؛ ترتیب و تکرارِ اعضا مهم نیست.</p>'; }, opts: d.options.map(opt) };
      }
      function qSymbol() {
        var d = C.finalQ('symbol');
        return { ask: 'در ' + asA(d.A) + '، عدد ' + M('' + d.x) + ' عضوِ ' + AM + ' است. کدام نوشتار درست است؟', expl: function () { return '<p>' + M('\\in') + ' را بین یک «عضو» و یک «مجموعه» می‌نویسیم و ' + M('\\subseteq') + ' را بین دو «مجموعه».</p>'; }, opts: d.options.map(opt) };
      }
      function qVenn() {
        var d = C.finalQ('venn'), rel = d.rel, txt = { sub: ['A\\subseteq B', 'عضوی از ' + AM + ' هست که در ' + M('B') + ' نیست.'], sup: ['B\\subseteq A', 'عضوی از ' + M('B') + ' هست که در ' + AM + ' نیست.'], eq: ['A=B', 'دو مجموعه اعضای یکسان ندارند.'], none: [null, 'یکی از دو مجموعه زیرمجموعهٔ دیگری است.'] };
        return {
          ask: 'با توجه به نمودار، کدام جمله درست است؟', fig: H.venn({ A: d.A, B: d.B, U: POOL, big: true }) + K.dm('A=' + setTex(d.A) + ',\\qquad B=' + setTex(d.B)), expl: function () { return '<p>' + (rel === 'sub' ? 'همهٔ اعضای ' + AM + ' داخل ' + M('B') + ' هستند.' : rel === 'sup' ? 'همهٔ اعضای ' + M('B') + ' داخل ' + AM + ' هستند.' : 'هر کدام عضوی دارد که در دیگری نیست.') + '</p>'; },
          opts: d.options.map(function (o) { return { h: txt[o.key][0] ? M(txt[o.key][0]) : 'هیچ‌کدام از این‌ها', ok: o.ok, m: txt[o.key][1] }; })
        };
      }
      H.final(host, [qMember, qSubset, qEqual, qSymbol, qVenn].map(function (f) { return function () { var q = f(); q.opts = q.opts.length === 4 && q.opts[3].h === 'هیچ‌کدام از این‌ها' ? q.opts : shuffle(uniq(q.opts)); return q; }; }));
    };

    var TERMS = '<ul><li><b>مجموعه</b>: گروهی از چیزهای مشخص که زیر یک نام جمع شده‌اند.</li><li><b>عضو</b>: هر چیزی که داخل مجموعه است.</li><li><b>مجموعهٔ تهی</b> ($\\varnothing$ یا $\\{\\ \\}$): مجموعه‌ای که هیچ عضوی ندارد؛ مثل «عددهای طبیعیِ بین ۴ و ۵».</li></ul>';
    var EMPTY = '<p>برای اینکه $\\varnothing\\subseteq A$ نادرست باشد، باید عضوی در $\\varnothing$ باشد که در $A$ نیست. اما $\\varnothing$ اصلاً عضو ندارد؛ پس چنین عضوی پیدا نمی‌شود و رابطه همیشه درست است.</p>';

    return {
      html: function () {
        H.tip('s1-terms', 'اصطلاح‌ها: مجموعه، عضو، تهی', TERMS); H.tip('s1-empty', 'چرا تهی زیرمجموعهٔ هر مجموعه‌ای است؟', EMPTY);
        var host = H.host;
        return fix([
          K.sn('۱', 'مجموعه: گردآوریِ چیزهای مشخص'),
          '<p>مجموعه یعنی گروهی از چیزهای مشخص که زیر یک نام جمع شده‌اند؛ مثلاً «عددهای فرد کوچک‌تر از ۷». چیزهایی که داخل مجموعه‌اند «عضو» نام دارند ' + H.tip('s1-terms', 'اصطلاح‌ها: مجموعه، عضو، تهی', TERMS) + '. مجموعه را با یک حرف بزرگ نام‌گذاری می‌کنیم و اعضایش را داخل آکولاد می‌نویسیم:</p>',
          K.dm(T`A=\{1,3,5\}`),
          '<p>این روش را «فهرست‌کردن اعضا» می‌نامیم. ترتیبِ نوشتنِ اعضا مهم نیست: ' + M('\\{1,3,5\\}') + ' و ' + M('\\{5,1,3\\}') + ' یک مجموعه‌اند.</p>',
          '<p>مجموعه‌ای که هیچ عضوی ندارد «مجموعهٔ تهی» است و آن را با ' + M('\\varnothing') + ' نشان می‌دهیم.</p>',

          K.sn('۲', 'عضویت: ' + M('\\boldsymbol{\\in}') + ' و ' + M('\\boldsymbol{\\notin}')),
          T`<p>برای نوشتنِ اینکه یک چیز عضوِ مجموعه هست یا نه، دو نماد داریم. فرض کن $A=\{1,3,5\}$:</p>`,
          K.tbl(['نماد', 'خوانش', 'مثال'], [[M('\\in'), 'عضو است', M('3\\in A') + ' (درست)'], [M('\\notin'), 'عضو نیست', M('2\\notin A') + ' (درست)']]),
          '<p>برای تشخیص، فهرستِ مجموعه را دنبال کن: اگر عدد در فهرست بود، ' + M('\\in') + '؛ وگرنه ' + M('\\notin') + '.</p>',
          '<h4>دروازه‌بان باشگاه</h4><p>پس هر بار فهرست را دنبال می‌کنیم و حرفِ آخر را خودِ فهرست می‌زند، نه ظاهرِ عدد. مثلاً در ' + M('A=\\{1,3,5\\}') + '، عددِ صحیح ' + M('4') + ' میانِ دوعدد صحیح ' + M('3') + ' و ' + M('5') + ' است، ولی چون در فهرست نیست، عضو نیست. دروازه‌بانِ باشگاه هم همین‌طور کار می‌کند: اسمِ مهمان را فقط با فهرست تطبیق می‌دهد.</p>', host('s1a'),

          K.sn('۳', 'زیرمجموعه'),
          '<p>گاهی همهٔ اعضای یک مجموعه در مجموعهٔ دیگری هم هستند. مثلاً:</p>', K.dm(T`A=\{1,3\},\qquad B=\{1,2,3,4\}`),
          '<p>هر عضوِ ' + M('A') + ' در ' + M('B') + ' هم هست؛ پس ' + M('A') + ' را «زیرمجموعهٔ» ' + M('B') + ' می‌نامیم و می‌نویسیم:</p>', K.dm(T`A\subseteq B`),
          '<p>می‌خوانیم: «' + M('A') + ' زیرمجموعهٔ ' + M('B') + ' است».</p>',
          H.venn({ A: [1, 3], B: [1, 2, 3, 4], U: [1, 2, 3, 4, 5, 6], big: true }),
          '<p>این شکل «نمودار ون» نام دارد: هر مجموعه یک دایره است و اعضایش داخل آن نوشته می‌شوند؛ مستطیلِ بیرونی همهٔ عددهای مورد بحث را دربر می‌گیرد. در این نمودار، ' + M('A') + ' کاملاً داخل ' + M('B') + ' قرار می‌گیرد: هیچ عضوی از ' + M('A') + ' بیرون از ' + M('B') + ' نیست.</p>',
          '<h4>آزمونِ زیرمجموعه</h4><p>اعضای مجموعهٔ اول را یکی‌یکی در مجموعهٔ دوم جست‌وجو کن. اگر حتی یکی پیدا نشد، زیرمجموعه نیست:</p>', K.dm(T`C=\{1,5\}:\qquad5\notin B\;\Rightarrow\;C\not\subseteq B`),
          '<p>نماد ' + M('\\not\\subseteq') + ' یعنی «زیرمجموعه نیست»؛ ' + M('C\\not\\subseteq B') + ' را می‌خوانیم: «' + M('C') + ' زیرمجموعهٔ ' + M('B') + ' نیست».</p>',
          K.box('note', 'دو حالت خاص', '<p>هر مجموعه زیرمجموعهٔ خودش است: ' + M('A\\subseteq A') + '. مجموعهٔ تهی هم زیرمجموعهٔ هر مجموعه‌ای است: ' + M('\\varnothing\\subseteq A') + ' ' + H.tip('s1-empty', 'چرا تهی زیرمجموعهٔ هر مجموعه‌ای است؟', EMPTY) + '</p>'),
          K.box('err', '⚠ اشتباه رایج', T`<p>$\in$ را بین یک «عضو» و یک «مجموعه» می‌نویسیم و $\subseteq$ را بین دو «مجموعه». اگر $A=\{1,3,5\}$ باشد، $3\in A$ درست است، اما $\{3\}\in A$ نادرست است؛ چون $\{3\}$ یک مجموعه است، نه عضوی از $A$. درست‌ترین نوشتار این است: $\{3\}\subseteq A$.</p>`),
          '<h4>نمودار ون زنده</h4><p>با «بازرس» ببین کدام عضوها از مجموعهٔ دیگر بیرون زده‌اند:</p>', host('s1b'),

          K.sn('۴', 'برابری مجموعه‌ها'),
          '<p>دو مجموعه وقتی برابرند که دقیقاً اعضای یکسان داشته باشند. ترتیب و تکرارِ نوشتنِ اعضا چیزی را عوض نمی‌کند:</p>', K.dm(T`\{1,2,3\}=\{3,1,2\}=\{1,1,2,3\}`),
          '<p>یک راهِ دقیق برای بررسیِ برابری:</p>', W('$A=B$ یعنی $A\\subseteq B$ و $B\\subseteq A$'),
          T`<p>اگر مجموعه‌ای عضوی داشته باشد که در دیگری نیست، برابر نیستند: $\{1,2\}\neq\{1,2,3\}$، چون ۳ فقط در مجموعهٔ دوم است.</p>`,
          '<h4>جفت‌یابی</h4><p>هشت کارت داریم. هر کارت با یک کارتِ دیگر برابر است، اما کارت‌ها به‌هم شبیه‌اند! جفت‌ها را پیدا کن:</p>', host('s1c'),

          K.sn('۵', 'آزمون پایانی'),
          '<p>پنج سؤال با عددهای تصادفی. هر بار که از اول شروع کنی، سؤال‌ها عوض می‌شوند.</p>', host('s1d'),
          K.box('sum', 'جمع‌بندی', T`<ul><li>مجموعه با فهرست‌کردنِ اعضا نوشته می‌شود؛ ترتیب و تکرار مهم نیست.</li><li>$x\in A$ یعنی $x$ عضو است و $x\notin A$ یعنی عضو نیست.</li><li>$A\subseteq B$ یعنی همهٔ اعضای $A$ در $B$ هستند. $\varnothing\subseteq A$ و $A\subseteq A$ همیشه درست‌اند.</li><li>$A=B$ یعنی $A\subseteq B$ و $B\subseteq A$.</li><li>$\in$ بین عضو و مجموعه است؛ $\subseteq$ بین دو مجموعه.</li></ul><p>در درس بعد با اجتماع، اشتراک، تفاضل و متمم، مجموعه‌ها را با هم ترکیب می‌کنیم.</p>`)
        ].join(''));
      },
      init: function (panel) {
        K.gate(panel.querySelector('#s1a')); K.liveVenn(panel.querySelector('#s1b')); K.pairs(panel.querySelector('#s1c')); K.finalS01(panel.querySelector('#s1d'));
      }
    };
  }
};