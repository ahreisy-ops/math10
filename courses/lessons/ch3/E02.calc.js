/* محاسبهٔ درس E02 (حل معادلهٔ خطی یک‌مجهولی) — توابع خالص، بدون DOM.
   فقط داده‌های ساده می‌گیرد و برمی‌گرداند (عدد، متن، آرایه، آبجکت). تصادفی‌بودن فقط از Math.random (در rand) می‌آید.
   حالت نمایش (دکمهٔ انتخاب‌شده، تاریخچه، پیام، …) در خود درس به این داده‌ها اضافه می‌شود. */
window.CALC = window.CALC || {};
window.CALC.E02 = function () {
      function rand(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
      function choose(a) { return a[rand(0, a.length - 1)]; }
      function nz(lo, hi) { var n; do { n = rand(lo, hi); } while (n === 0); return n; }
      function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rand(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
      function signed(n) { return n < 0 ? String(n) : '+' + n; }
      function coef(a) { return a === 1 ? '' : a === -1 ? '-' : String(a); }
      function ax(a) { return a === 0 ? '0' : coef(a) + 'x'; }
      function lin(a, b) { return (a === 0 ? String(b) : ax(a) + (b ? signed(b) : '')); }
      function equation(a, b, c, d) { return lin(a, b) + '=' + lin(c, d); }
      /* کارگاه مسیر: معادلهٔ تازه ax+b=c با جواب صحیح x */
      function newRoute() { var a = choose([-4, -3, -2, 2, 3, 4]), x = rand(-6, 6), b = nz(-8, 8); return { a: a, b: b, c: a * x + b, x: x }; }
      /* ماشین وارون: داده‌ی مسئله (جواب فقط با یک ترتیب از سه عمل وارون به‌دست می‌آید) */
      function machineValue(s, ops) { var v = s.end; ops.forEach(function (op) { if (op === 'recoverD') v /= s.d; else if (op === 'recoverB') v -= s.b; else v /= s.a; }); return v; }
      function newMachine() {
        var s, valid = false, attempt = 0;
        do {
          var x = nz(-6, 6), a = choose([-4, -3, -2, 2, 3, 4]), b = nz(-7, 7), d = choose([-3, -2, 2, 3]), end = (a * x + b) * d;
          s = { x: x, a: a, b: b, d: d, end: end, order: shuffle(['recoverD', 'recoverB', 'recoverA']) };
          var permutations = [['recoverD', 'recoverB', 'recoverA'], ['recoverD', 'recoverA', 'recoverB'], ['recoverB', 'recoverD', 'recoverA'], ['recoverB', 'recoverA', 'recoverD'], ['recoverA', 'recoverD', 'recoverB'], ['recoverA', 'recoverB', 'recoverD']];
          valid = permutations.filter(function (a) { return Math.abs(machineValue(s, a) - x) < 1e-8; }).length === 1; attempt++;
        } while (!valid && attempt < 100);
        return s;
      }
      /* کاشی‌های دو طرف: ax+b = cx+d */
      function newTiles() { var x = rand(-7, 7), a = nz(-5, 5), c = nz(-5, 5); while (a === c) c = nz(-5, 5); var b = rand(-9, 9), d = (a - c) * x + b; return { x: x, a: a, b: b, c: c, d: d }; }
      /* خطایاب: راه‌حل نوشته‌شده با یک خطا (bad = شمارهٔ سطر نادرست) */
      function newError() {
        var x = nz(-6, 6), a = choose([-4, -3, -2, 2, 3, 4]), b = nz(-5, 5), rhs = a * (x + b), bad = rand(1, 2), correct = [coef(a) + '(x' + signed(b) + ')=' + rhs, lin(a, a * b) + '=' + rhs, ax(a) + '=' + (rhs - a * b), 'x=' + x];
        function quotient(num, den) { return num % den === 0 ? String(num / den) : '\\frac{' + num + '}{' + den + '}'; }
        var lines = correct.slice();
        if (bad === 1) { lines[1] = lin(a, b) + '=' + rhs; lines[2] = ax(a) + '=' + (rhs - b); lines[3] = 'x=' + quotient(rhs - b, a); }
        if (bad === 2) { lines[2] = ax(a) + '=' + (rhs + b); lines[3] = 'x=' + quotient(rhs + b, a); }
        if (bad === 3) lines[3] = 'x=' + (-x);
        return { x: x, a: a, b: b, rhs: rhs, correct: correct, lines: lines, bad: bad };
      }
      /* عددی که سطر نادرست را درست می‌کند */
      function repairTarget(s) { return s.bad === 1 ? s.a * s.b : s.bad === 2 ? s.rhs - s.a * s.b : s.x; }
      /* آزمون پایانی: شش نوع پرسش کاملاً ساخته‌شده؛ چهار گزینه و دقیقاً یک گزینهٔ درست */
      function numericOptions(answer) {
        var candidates = [answer, answer + 1, answer - 1, answer + 2, answer - 2, -answer, answer + 3, answer - 3, answer * 2, answer + 5, answer - 5];
        var unique = [answer];
        shuffle(candidates.slice(1)).forEach(function (n) { if (unique.length < 4 && Number.isInteger(n) && unique.indexOf(n) < 0) unique.push(n); });
        return shuffle(unique.map(function (n) { return { tex: 'x=' + n, ok: n === answer }; }));
      }
      function makeFinal(kind) {
        var x = rand(-8, 8), a = nz(-6, 6), b = rand(-9, 9), c, d, p, q, t, tex, why, options;
        if (kind === 0) { b = nz(-9, 9); tex = 'x' + signed(b) + '=' + (x + b); why = 'با انجام عملیات وارون، جملهٔ ثابت حذف می‌شود.'; options = numericOptions(x); }
        if (kind === 1) { var n = choose([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]); x = rand(-7, 7) * n; tex = '\\frac{x}{' + (n < 0 ? '(' + n + ')' : n) + '}=' + (x / n); why = 'ضرب هر دو طرف در مخرج غیرصفر، مقدار مجهول را مشخص می‌کند.'; options = numericOptions(x); }
        if (kind === 2) {
          b = nz(-8, 8); tex = lin(a, b) + '=' + (a * x + b); var r = a * x + b;
          options = shuffle([{ tex: ax(a) + '=' + (r - b), ok: true }, { tex: ax(a) + '=' + (r + b), ok: false }, { tex: ax(a) + '=' + r, ok: false }, { tex: lin(a, b) + '=' + (r - b), ok: false }]);
          why = 'برای حذف جملهٔ ثابت باید عمل وارون را روی هر دو طرف انجام داد.';
        }
        if (kind === 3) {
          c = nz(-6, 6); while (c === a) c = nz(-6, 6); d = (a - c) * x + b; tex = equation(a, b, c, d); options = numericOptions(x);
          why = 'با جمع‌کردن جمله‌های مجهول‌دار در یک طرف، مقدار مجهول مشخص می‌شود.';
        }
        if (kind === 4) {
          p = choose([-4, -3, -2, 2, 3, 4]); q = nz(-4, 4); while (p + q === 0) q = nz(-4, 4); t = nz(-5, 5); tex = coef(p) + '(x' + signed(t) + ')' + signed(q) + 'x=' + ((p + q) * x + p * t); var rhs = (p + q) * x + p * t;
          options = shuffle([{ tex: lin(p + q, p * t) + '=' + rhs, ok: true }, { tex: lin(p + q, t) + '=' + rhs, ok: false }, { tex: lin(p, p * t + q) + '=' + rhs, ok: false }, { tex: lin(p - q, p * t) + '=' + rhs, ok: false }]);
          if (new Set(options.map(function (o) { return o.tex; })).size !== 4) return makeFinal(kind);
          why = 'با خاصیت توزیعی و جمع جمله‌های هم‌نوع می‌توان عبارت سمت چپ را ساده کرد.';
        }
        if (kind === 5) {
          var trace = newError(); tex = trace.lines[0]; options = trace.lines.map(function (line, i) { return { tex: line, ok: i === trace.bad, index: i + 1 }; });
          why = 'نخستین گام نادرست باید با مقایسهٔ هر سطر و سطر قبل پیدا شود.';
        }
        return { kind: kind, x: options.findIndex(function (o) { return o.ok; }), tex: tex, options: options, why: why, solution: kind === 5 ? trace.lines : null };
      }
      function finalOrder() { return shuffle([0, 1, 2, 3, 4, 5]); }
      /* کارگاه کسرگشا */
      function gcd(p, q) { p = Math.abs(p); q = Math.abs(q); while (q) { var r = p % q; p = q; q = r; } return p || 1; }
      var frFlip = 0; // در سطح نخست، علامت مخرج یکی‌درمیان مثبت و منفی می‌شود
      var frLastLevel = 1;
      function newFraction(level) {
        level = frLastLevel = level || frLastLevel;
        level = level || 1;
        var n, a, b, x, q, t = 0;
        if (level === 1) {
          n = (frFlip++ % 2 ? -1 : 1) * choose([2, 3, 4, 5, 6, 7]); a = 1; b = 0; q = rand(-7, 7); x = n * q;
        } else if (level === 2) {
          // (a/n)x + b0 = q با ثابت صحیح؛ پس از ضرب در n: ax + n·b0 = n·q
          do { n = choose([2, 3, 4, 5, 6]); a = choose([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); } while (gcd(a, n) !== 1);
          var k2 = nz(-5, 5), b0 = nz(-6, 6); x = n * k2; q = a * k2 + b0; b = n * b0;
        } else {
          var ok = false;
          for (var k = 0; k < 2000 && !ok; k++) {
            a = choose([-4, -3, -2, 2, 3, 4]); n = choose([-5, -4, -3, 3, 4, 5]);
            x = rand(-8, 8); q = rand(-6, 6); b = n * q - a * x;
            ok = b !== 0 && Math.abs(b) <= 10 && Math.abs(q) <= 6 && x !== 0;
          }
          if (!ok) { a = 2; n = 3; b = 1; q = 5; x = 7; }
        }
        return { level: level, n: n, a: a, b: b, q: q, x: x };
      }
      return {
        rand: rand, choose: choose, nz: nz, shuffle: shuffle, signed: signed, coef: coef, ax: ax, lin: lin, equation: equation,
        newRoute: newRoute, newMachine: newMachine, machineValue: machineValue, newTiles: newTiles, newError: newError, repairTarget: repairTarget,
        numericOptions: numericOptions, makeFinal: makeFinal, finalOrder: finalOrder, newFraction: newFraction, gcd: gcd
      };
};
