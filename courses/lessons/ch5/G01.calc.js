/* محاسبهٔ درس G01 (انواع زاویه و اندازه‌گیری زاویه) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick } (از utils / lessonkit). ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.G01 = function (u) {
  var R = u.R, pick = u.pick, D2R = Math.PI / 180;
  return {
    /* نوع زاویه: ۰ تند، ۱ قائمه، ۲ باز، ۳ مستقیم */
    tyOf: function (d) { return d < 90 ? 0 : d === 90 ? 1 : d < 180 ? 2 : 3; },
    /* زاویهٔ بین دو عقربهٔ ساعتِ تمام (۱۲ ← ۰) */
    clockAngle: function (h) { return h === 12 ? 0 : Math.min(30 * h, 360 - 30 * h); },
    /* آزمایشگاه «روی هم بگذار»: دو زاویه (a, b) و طول ضلع‌ها؛ ضلعِ زاویهٔ کوچک‌تر بلند است تا «بلندتر = بزرگ‌تر» نشود */
    newOverPair: function () {
      var a = pick([35, 40, 45, 50, 55]), b = a + pick([20, 25, 30]), t, sm, ls, ll;
      if (R(0, 1)) { t = a; a = b; b = t; }
      sm = Math.min(a, b); ls = Math.round(100 / Math.sin(sm * D2R)); ll = R(60, 80);
      return { a: a, b: b, la: a < b ? ls : ll, lb: a < b ? ll : ls };
    },
    /* سؤال «نوع زاویه»: c = نوع درست؛ wrong = نوع‌های نادرست */
    newTypeQ: function () {
      var c = R(0, 3), d = c === 0 ? pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75]) : c === 1 ? 90 : c === 2 ? pick([105, 110, 120, 125, 135, 140, 150, 160]) : 180, rot, l1, l2;
      rot = c === 3 ? pick([0, 30, 150, 210]) : R(0, 359);
      l1 = R(75, 120); l2 = R(75, 120);
      return { c: c, d: d, rot: rot, l1: l1, l2: l2, wrong: [0, 1, 2, 3].filter(function (j) { return j !== c; }) };
    },
    /* سؤال «خواندن نقاله»: d جواب درست؛ wrong = [{v, why}] به ترتیب ثابت */
    newReadQ: function () {
      var base = R(0, 1) ? 'R' : 'L', d = pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160]);
      return { base: base, d: d, ans: d, wrong: [{ v: 180 - d, why: 'scale' }, { v: d + 5, why: 'plus1' }, { v: d - 5, why: 'minus1' }, { v: d + 10, why: 'plus2' }, { v: d - 10, why: 'minus2' }] };
    },
    /* سؤال «مقایسه / خط راست»: kind = 'cmp' (کدام بزرگ‌تر؛ big = ۰ یعنی الف) یا 'line' (زاویهٔ مکمل روی خط راست) */
    newCompareQ: function () {
      if (R(0, 1)) {
        var a = pick([35, 40, 45, 50, 55]), b = a + pick([20, 25, 30]), sw = R(0, 1), da = sw ? b : a, db = sw ? a : b, la = da < db ? R(110, 135) : R(60, 80), lb = da < db ? R(60, 80) : R(110, 135);
        return { kind: 'cmp', da: da, db: db, la: la, lb: lb, big: da > db ? 0 : 1 };
      }
      var x = pick([30, 40, 50, 55, 65, 70, 110, 120, 125, 130, 140]);
      return { kind: 'line', x: x, ans: 180 - x, wrong: [{ v: 90 - x, why: 'comp' }, { v: x, why: 'same' }, { v: 360 - x, why: 'full' }, { v: 180 + x, why: 'plus' }] };
    }
  };
};
