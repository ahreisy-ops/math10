/* محاسبهٔ درس N05 (محور اعداد) — توابع خالص، بدون DOM.
   u: R, shuffle, gcd, nf (قالب اعشاری تمیز). */
window.CALC = window.CALC || {};
window.CALC.N05 = function (u) {
  var R = u.R, shuffle = u.shuffle, gcd = u.gcd, nf = u.nf, abs = Math.abs;
    function pickStep(list) { return list[R(0, list.length - 1)]; }
    function genRead(stage, forceV) {
      var L = [[1, 2, 5, 10], [1, 2, 5, 10, 20], [1, 2, 5, 0.5, 10], [0.1, 0.2, 0.25, 0.5, 0.05]][stage], st = pickStep(L), n = 8, lo, a, b, p, k, vert, i;
      if (stage <= 1) { lo = 0; } else if (stage === 2) { lo = Math.random() < 0.6 ? -st * R(2, 6) : st * R(2, 8); } else { lo = st * R(-5, 3); }
      a = R(0, 3); b = a + R(2, 4); if (b > n) { b = n; } k = b - a;
      do { p = R(0, n); } while (p === a || p === b);
      vert = forceV !== undefined ? forceV : (stage >= 2 && Math.random() < 0.4);
      return { lo: +lo.toFixed(6), st: st, n: n, a: a, b: b, k: k, p: p, vert: vert, va: +(lo + a * st).toFixed(6), vb: +(lo + b * st).toFixed(6), vp: +(lo + p * st).toFixed(6) };
    }
  /* گزینه‌های سؤال خواندن محور (ask = 'step' | 'val')؛ [{v, m, ok}] درهم‌شده، ok فقط برای گزینهٔ درست */
  function readOpts(g, ask) {
      var cand = [], seen = {}, out = [], add = function (v, m) { var s = nf(v), x; if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 || seen[s]) { return; } seen[s] = 1; cand.push({ v: v, m: m }); };
      if (ask === 'step') {
        add(g.st, '');
        add(g.k * g.st, 'این اختلاف دو عدد برچسب‌دار است؛ باید آن را بر تعداد فاصله‌ها تقسیم کنی.');
        add(g.k * g.st / (g.k + 1), 'فاصله‌ها را با شمردن خط‌ها اشتباه گرفتی؛ باید «فاصله‌ها» را بشماری، نه «خط‌ها» را.');
        if (g.k > 1) { add(g.k * g.st / (g.k - 1), 'یکی از فاصله‌ها را کم شمرده‌ای.'); }
        add(1, 'هر خانه را یک واحد حساب نکن؛ گام از برچسب‌ها به دست می‌آید.');
        add(g.st * 2, 'گام را دوبرابر گرفتی؛ دوباره تقسیم را حساب کن.');
        add(g.st / 2, 'گام را نصف گرفتی؛ دوباره تقسیم را حساب کن.');
      } else {
        add(g.vp, '');
        add(g.va + (g.p - g.a) * 1, 'هر خانه را یک واحد گرفتی؛ باید از گام محور استفاده کنی.');
        add(g.va + (g.p - g.a) * g.k * g.st / (g.k + 1), 'گام را با شمردن خط‌ها اشتباه محاسبه کردی.');
        add(g.va - (g.p - g.a) * g.st, 'جهت را اشتباه رفتی؛ سمت راست (یا بالا) عدد بزرگ‌تر می‌شود.');
        add(g.vp + g.st, 'یک خانه جلوتر یا عقب‌تر خوانده‌ای؛ خانه‌ها را دوباره بشمار.');
        add(g.vp - g.st, 'یک خانه جلوتر یا عقب‌تر خوانده‌ای؛ خانه‌ها را دوباره بشمار.');
        add(g.lo + g.p, 'شمارهٔ خط را عدد گرفتی؛ نه، باید گام را حساب کنی.');
      }
      /* اگر گزینهٔ کافی نماند (اعشارِ بلند حذف شده)، گزینهٔ پشتیبان */
      [2, -2, 3, 4, 5].forEach(function (m) { if (cand.length < 4) { add(ask === 'step' ? g.st * Math.abs(m) : g.vp + m * g.st, 'این گزینه درست نیست؛ خانه‌ها و گام را دوباره بشمار.'); } });
      out = [cand[0]].concat(shuffle(cand.slice(1)).slice(0, 3));
    return shuffle(out.map(function (c, i) { return { v: c.v, ok: i === 0, m: c.m }; }));
  }
  /* جاگذاری نقطه روی محور (بدون متن TeX) */
  function genPlace(stage) {
      var d, n, v, num, den, lo, hi, dc = false, t;
      if (stage === 0) { den = [3, 4, 5, 6, 8][R(0, 4)]; do { num = R(1, den - 1); } while (gcd(num, den) !== 1); lo = 0; hi = 1; v = num / den; }
      else if (stage === 1) { den = [2, 3, 4, 5][R(0, 3)]; do { num = R(1, 2 * den - 1); } while (gcd(num, den) !== 1 || num === den); if (Math.random() < 0.5) { num = -num; } lo = num < 0 ? -2 : 0; hi = num < 0 ? 0 : 2; if (abs(num) < den) { lo = num < 0 ? -1 : 0; hi = num < 0 ? 0 : 1; } v = num / den; }
      else { dc = true; var k = R(1, 19); if (k % 10 === 0) { k++; } if (Math.random() < 0.5) { k = -k; } num = k; den = 10; var g = gcd(abs(num), den); num /= g; den /= g; v = k / 10; lo = k < 0 ? (abs(k) <= 10 ? -1 : -2) : (k <= 10 ? 0 : 2) * (k <= 10 ? 1 : 1); if (k > 0) { lo = 0; hi = k <= 10 ? 1 : 2; } else { hi = 0; lo = abs(k) <= 10 ? -1 : -2; } }
    return { v: v, num: num, den: den, lo: lo, hi: hi, dc: dc, u: hi - lo };
  }
  /* ذره‌بین */
  function newLens() { var lo = R(1, 4), d1 = R(1, 8), d2 = R(1, 9); return { lo: lo, d1: d1, d2: d2, t: +(lo + d1 / 10 + d2 / 100).toFixed(2) }; }
  /* انتخاب مقیاس: opts [{st, ok, fine}] درهم‌شده */
  function genPick() {
      var S = [[1, 2], [1, 4], [1, 5], [1, 10]][R(0, 3)], sn = S[0], sd = S[1], ks, num = [], i, g, s = sn / sd, valid = function (st) { return num.every(function (x) { var r = x / st; return abs(r - Math.round(r)) < 1e-9; }); }, opts, cand, w;
      do { ks = shuffle([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]).slice(0, 3); g = abs(ks[0]); ks.forEach(function (k) { g = gcd(g, abs(k)); }); } while (g !== 1 || ks.every(function (k) { return k % 2 === 0; }) || (S[1] === 4 && ks.every(function (k) { return k % 2 === 0; })));
      num = ks.map(function (k) { return +(k * s).toFixed(6); });
      w = [s];
      w.push(+(s / 2).toFixed(6));
      cand = shuffle([1, 0.5, 0.25, 0.2, 0.1, 2 * s, 3 * s, 5 * s, 0.3, 2, 0.4]).filter(function (c) { return !valid(c) && nf(c) !== nf(s) && nf(c) !== nf(s / 2); });
      w = w.concat(cand.slice(0, 2));
    opts = shuffle(w.map(function (x, i) { return { st: x, ok: i === 0, fine: i === 1 }; }));
    return { num: num, s: s, opts: opts };
  }
  /* سؤال «کدام نقطه»: idx = شمارهٔ خانهٔ هر حرف، tgt = اندیس درست، asFrac = نمایش کسری */
  function lettersQ() {
    var tv = [1, 2, 3, 5, 6, 7][R(0, 5)], idx = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (x) { return x !== tv; })).slice(0, 3), tgt = R(0, 3), v = (tv - 4) / 4, asFrac;
    asFrac = Math.random() < 0.5 && abs(v * 4) % 4 !== 0;
    idx.splice(tgt, 0, tv);
    return { tv: tv, idx: idx, tgt: tgt, v: v, asFrac: asFrac };
  }
  return { pickStep: pickStep, genRead: genRead, readOpts: readOpts, genPlace: genPlace, newLens: newLens, genPick: genPick, lettersQ: lettersQ };
};
