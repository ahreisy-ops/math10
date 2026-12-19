/* محاسبهٔ درس N04 (مقایسه و مرتب‌کردن اعداد) — توابع خالص، بدون DOM.
   مدل عدد: اعشاری dec(s) و کسری fra(n,d) → {n,d,v[,s]}؛ مولدهای سؤال و داده‌های آزمون پایانی. */
window.CALC = window.CALC || {};
window.CALC.N04 = function (u) {
  var R = u.R, shuffle = u.shuffle, gcd = u.gcd, abs = Math.abs;
  /* ---- مدل عدد ---- */
    var lcm = function (a, b) { return a / gcd(a, b) * b; };
    var cmp = function (x, y) { var l = x.n * y.d, r = y.n * x.d; return l < r ? -1 : l > r ? 1 : 0; };
    function dec(s) { var ng = s.charAt(0) === '-', t = ng ? s.slice(1) : s, p = t.split('.'), f = p[1] || '', n = parseInt(p[0] + f, 10), d = Math.pow(10, f.length); return { n: ng ? -n : n, d: d, s: s, v: (ng ? -1 : 1) * n / d }; }
    function fra(n, d, raw) { var g = raw ? 1 : gcd(n, d) || 1; n /= g; d /= g; return { n: n, d: d, v: n / d }; }
    var neg = function (x) { return x.s !== undefined ? dec(x.s.charAt(0) === '-' ? x.s.slice(1) : '-' + x.s) : fra(-x.n, x.d, 1); };
    function dexp(x, pl) {   // بسط اعشاری (کوتاه‌شده)؛ برای منفی هم کار می‌کند
      var n = abs(x.n), d = x.d, ip = Math.floor(n / d), r = n % d, ds = '', i = 0, s;
      while (r && i < pl) { r *= 10; ds += Math.floor(r / d); r %= d; i++; }
      s = (x.n < 0 ? '-' : '') + ip + (ds ? '.' + ds : '');
      return { s: s, exact: r === 0, tex: s + (r === 0 ? '' : '\\ldots') };
    }
  /* ---- مولد سؤال ---- */
    var FP = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [2, 7], [3, 7], [4, 7], [3, 10], [7, 10], [4, 9], [5, 9], [5, 7], [6, 7]];
    var DP = ['0.35', '0.45', '0.55', '0.65', '0.7', '0.6', '0.25', '0.75', '0.8', '0.62', '0.66', '0.4', '0.9'];
    function pool() { var P = []; FP.forEach(function (f) { P.push(fra(f[0], f[1])); }); DP.forEach(function (s) { P.push(dec(s)); }); return P; }
    function pickN(n, sep) { var P = pool(), out = [], t = 0, c; while (out.length < n && t++ < 400) { c = P[R(0, P.length - 1)]; if (out.every(function (o) { return abs(o.v - c.v) >= sep; })) { out.push(c); } } return out; }
    function genDD() {   // دو اعشاری
      var i = R(0, 4), A = [], Bb = [], p = R(0, 2), j, la, lb, sa, sb, fix = function (s) { s = s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return s.indexOf('.') < 0 ? s + '.0' : s; };
      if (Math.random() < 0.12) { sa = i + '.' + R(1, 9) + (Math.random() < 0.5 ? R(1, 9) : ''); return { a: dec(sa), b: dec(sa + '0'), kind: 'dd' }; }
      for (j = 0; j < 3; j++) { A.push(R(1, 9)); }
      Bb = A.slice(); do { Bb[p] = R(0, 9); } while (Bb[p] === A[p]);
      la = R(p + 1, 3); lb = R(p + 1, 3); if (la === lb && Math.random() < 0.7) { lb = la < 3 ? la + 1 : Math.max(p + 1, la - 1); }
      return { a: dec(fix(i + '.' + A.slice(0, la).join(''))), b: dec(fix(i + '.' + Bb.slice(0, lb).join(''))), kind: 'dd' };
    }
    function genFD() {   // کسر و اعشاری
      var ds = [3, 4, 5, 6, 8, 20, 25], d = ds[R(0, ds.length - 1)], n, f, h, s, db, q;
      do { n = R(1, d + 2); } while (n % d === 0 || gcd(n, d) !== 1);
      f = fra(n, d); h = Math.round(f.v * 100) + [-2, -1, 0, 0, 1, 2][R(0, 5)]; if (h < 1) { h = 1; }
      s = Math.floor(h / 100) + '.' + ('0' + h % 100).slice(-2); s = s.replace(/0$/, ''); if (s.charAt(s.length - 1) === '.') { s += '0'; }
      db = dec(s); q = { f: f, d: db, kind: 'fd' }; if (Math.random() < 0.5) { q.a = f; q.b = db; } else { q.a = db; q.b = f; }
      return q;
    }
    function genFF() {   // دو کسر
      var d1 = R(2, 9), d2, n1, n2, a, b;
      do { d2 = R(2, 9); } while (d2 === d1);
      do { n1 = R(1, d1 + 1); } while (n1 % d1 === 0); do { n2 = R(1, d2 + 1); } while (n2 % d2 === 0);
      a = fra(n1, d1); b = fra(n2, d2); if (Math.random() < 0.1) { b = fra(a.n * 2, a.d * 2, 1); }
      return { a: a, b: b, kind: 'ff' };
    }
  /* تلهٔ علامت منفی: چهار جفت کسر منفی نزدیک به هم؛ [x, y] */
  function negRounds() {
    var pairs = [], i, j, a, b;
    for (i = 0; i < FP.length; i++) { for (j = i + 1; j < FP.length; j++) { a = FP[i]; b = FP[j]; if (a[1] !== b[1] && abs(a[0] / a[1] - b[0] / b[1]) < 0.12) { pairs.push([a, b]); } } }
    shuffle(pairs); return pairs.slice(0, 4).map(function (p) { var x = fra(-p[0][0], p[0][1]), y = fra(-p[1][0], p[1][1]); return Math.random() < 0.5 ? [x, y] : [y, x]; });
  }
  /* دو کسرِ گمراه‌کنندهٔ تلهٔ منفی (جفت‌های [صورت، مخرج]) */
  function negDistract() { return shuffle(FP.slice()).slice(0, 2); }
  /* نردبان: وضعیت چینش در slots (اندیس عدد یا null)؛ ok[k] درستیِ خانهٔ k، asc اعداد مرتب‌شده */
  function ladderCheck(L, slots) {
    var order = L.map(function (x, i) { return i; }).sort(function (a, b) { return L[a].v - L[b].v; }), ok = [], all = true, asc;
    slots.forEach(function (s, k) { ok[k] = s === order[k] || (s !== null && L[s].v === L[order[k]].v); if (!ok[k]) { all = false; } });
    asc = order.map(function (i) { return L[i]; });
    return { ok: ok, all: all, asc: asc };
  }
    function setLad(level) {
      var L = pickN(level ? 5 : 4, 0.05);
      if (level) { L = L.map(function (x, i) { return i < 2 ? neg(x) : x; }); if (Math.random() < 0.5) { L[4] = dec('0'); } }
      return L;
    }
    var OPS = { '\\gt': function (p, q) { return p > q; }, '\\ge': function (p, q) { return p >= q; }, '\\lt': function (p, q) { return p < q; }, '\\le': function (p, q) { return p <= q; } };
    function genIneq() {
      var a = R(-3, 1), b = a + R(2, 4), k = R(0, 7), vals, parts, title, kinds = [
        [['x', '\\gt', a]], [['x', '\\ge', a]], [['x', '\\lt', b]], [['x', '\\le', b]],
        [[a, '\\lt', 'x'], ['x', '\\lt', b]], [[a, '\\lt', 'x'], ['x', '\\le', b]], [[a, '\\le', 'x'], ['x', '\\lt', b]], [[a, '\\le', 'x'], ['x', '\\le', b]]
      ];
      parts = kinds[k]; title = parts.length === 1 ? 'x' + parts[0][1] + ' ' + parts[0][2] : a + parts[0][1] + ' x ' + parts[1][1] + ' ' + b;
      if (parts.length === 1) { title = parts[0][0] === 'x' ? 'x' + parts[0][1] + ' ' + parts[0][2] : title; }
      var ev = function (v) { return parts.map(function (p) { var L = p[0] === 'x' ? v : p[0], Rr = p[2] === 'x' ? v : p[2]; return { t: L + p[1] + ' ' + Rr, ok: OPS[p[1]](L, Rr) }; }); };
      vals = [a, b, a - 1, b + 1, (a + b) / 2, a + 0.5, b - 0.5, a - 0.5, b + 0.5, a + 1, b - 1];
      vals = shuffle(vals.filter(function (v, i) { return vals.indexOf(v) === i; })).slice(0, 6);
      if (vals.indexOf(a) < 0 && vals.indexOf(b) < 0) { vals[0] = Math.random() < 0.5 ? a : b; }
      return { title: title, vals: vals.map(function (v) { var e = ev(v); return { v: v, t: String(v), e: e, ok: e.every(function (x) { return x.ok; }) }; }) };
    }
    var PIS = '3.14159265';
    function need2(c) { var f = c.split('.')[1], p = PIS.split('.')[1], i; for (i = 0; i < 8; i++) { if ((p.charAt(i) || '0') !== (f.charAt(i) || '0')) { return i; } } return 8; }
  /* آزمون پایانی: داده‌های هر سؤال (متن و توضیح در درس ساخته می‌شود) */
  function decQ() {
    var i = R(0, 2), ts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), L, best = -1, longest = 0;
    L = ts.map(function (t) { var e = R(0, 2), s = '' + t, j; for (j = 0; j < e; j++) { s += R(1, 9); } return dec(i + '.' + s); });
    L.forEach(function (x, k) { if (best < 0 || x.v > L[best].v) { best = k; } if (x.s.length > L[longest].s.length) { longest = k; } });
    return { L: L, best: best, longest: longest };
  }
  function negQ() {
    var L = pickN(4, 0.03).map(neg), mn = 0, mx = 0;
    L.forEach(function (x, k) { if (x.v < L[mn].v) { mn = k; } if (x.v > L[mx].v) { mx = k; } });
    return { L: L, mn: mn, mx: mx };
  }
  function piQ() {
    var cs = ['3.14', '3.15', '3.1416', '3.141', '3.1415', '3.142'], c = cs[R(0, cs.length - 1)], r = cmp(dec(PIS), dec(c)), n = need2(c);
    return { c: c, r: r, n: n };
  }
  /* گزینه‌ها: {L, kind: 'asc'|'desc'|'abs'|'swap'}؛ گزینهٔ درست kind='asc' */
  function sortQ() {
    var L = pickN(4, 0.05).map(function (x, i) { return i < 2 ? neg(x) : x; }), asc, desc, ab, sw, i, key = function (a) { return a.map(function (x) { return x.v.toFixed(5); }).join(); }, opts, tries = 0, seen = {};
    if (Math.random() < 0.3) { L[3] = dec('0'); }
    asc = L.slice().sort(function (a, b) { return a.v - b.v; }); desc = asc.slice().reverse(); ab = L.slice().sort(function (a, b) { return abs(a.v) - abs(b.v); });
    do { sw = asc.slice(); i = R(0, 2); var t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t; } while ((key(sw) === key(ab) || key(sw) === key(desc)) && tries++ < 20);
    opts = [{ L: asc, kind: 'asc' }, { L: desc, kind: 'desc' }, { L: ab, kind: 'abs' }, { L: sw, kind: 'swap' }];
    opts = opts.filter(function (o) { var k2 = key(o.L); if (seen[k2]) { return false; } seen[k2] = 1; return true; });
    return { L: L, asc: asc, opts: opts };
  }
  return {
    lcm: lcm, cmp: cmp, dec: dec, fra: fra, neg: neg, dexp: dexp, FP: FP, DP: DP, PIS: PIS, pool: pool, pickN: pickN,
    genDD: genDD, genFD: genFD, genFF: genFF, negRounds: negRounds, negDistract: negDistract, ladderCheck: ladderCheck, setLad: setLad,
    genIneq: genIneq, need2: need2, decQ: decQ, negQ: negQ, piQ: piQ, sortQ: sortQ
  };
};
