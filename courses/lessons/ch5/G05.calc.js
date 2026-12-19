/* محاسبهٔ درس G05 (مساحت مثلث) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده.
   kind: 'acute' (ارتفاع داخل؛ نقطهٔ px روی قاعده، slant = ضلع کج اگر داده شده) ، 'right' (a و b قائم، c وتر) ، 'obt' (ارتفاع روی امتداد؛ t = فاصلهٔ پا تا قاعده). */
window.CALC = window.CALC || {};
window.CALC.G05 = function (u) {
  var R = u.R, pick = u.pick;
  function areaData() {
    var k = R(0, 2), d = {}, t;
    if (k === 0) { d.b = pick([6, 8, 10, 12]); d.h = pick([3, 4, 5, 6]); d.px = R(1, d.b - 1); if (R(0, 1)) { d.px = 3; d.h = 4; d.slant = 5; d.b = pick([8, 10, 12]); } d.area = d.b * d.h / 2; d.kind = 'acute'; }
    else if (k === 1) { t = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [3, 4, 5], [6, 8, 10]]); d.a = t[0]; d.b = t[1]; d.c = t[2]; if (R(0, 1)) { var z = d.a; d.a = d.b; d.b = z; } d.area = d.a * d.b / 2; d.kind = 'right'; }
    else { d.b = pick([4, 6, 8]); d.h = pick([3, 4, 5]); d.t = pick([2, 3]); d.area = d.b * d.h / 2; d.kind = 'obt'; }
    return d;
  }
  return {
    /* تمرین عددی «مساحت» */
    areaData: areaData,
    /* «محاسبهٔ مساحت»: d = areaData ؛ wrong = جواب‌های غلطِ رایج (ترتیب ثابت) */
    newAreaQ1: function () {
      var d = areaData(), w = [{ v: d.kind === 'right' ? d.a * d.b : d.b * d.h, why: 'full' }];
      if (d.kind === 'right') { w.push({ v: d.a + d.b, why: 'sum' }, { v: d.a * d.c / 2, why: 'hyp' }, { v: d.a * d.b / 4, why: 'quarter' }); }
      else { w.push({ v: d.b + d.h, why: 'sum' }, { v: d.b * d.h / 4, why: 'quarter' }); if (d.slant) { w.push({ v: d.b * d.slant / 2, why: 'slant' }); } else { w.push({ v: d.b * d.h / 2 + d.h, why: 'plusH' }); } }
      return { d: d, ans: d.area, wrong: w };
    },
    /* «شناختن ارتفاع»: A = [px, h] ، B = [0,0] ، C = [b,0] ؛ D پای ارتفاع [px,0] و E نقطهٔ غیرعمود [ex,0] ؛ obt = ۱ یعنی پا روی امتداد قاعده است */
    newHeightQ: function () {
      var obt = R(0, 1), b = pick([6, 8, 10]), h = pick([4, 5, 6]), px = obt ? -pick([2, 3]) : pick([2, 3, 4]), ex = obt ? pick([2, 3]) : (px >= b / 2 ? 1 : b - 1);
      return { obt: obt, b: b, h: h, px: px, ex: ex };
    },
    /* «قائمه و ارتفاع بیرونی»: مثل areaData ولی مثلث تند به منفرجه تبدیل می‌شود (کد قدیمی همین کار را می‌کرد) */
    newAreaQ3: function () {
      var d = areaData(); if (d.kind === 'acute') { d.kind = 'obt'; d.t = pick([2, 3]); d.slant = 0; }
      var w = d.kind === 'right' ? [{ v: d.a * d.b, why: 'half' }, { v: d.a + d.b, why: 'sum' }, { v: d.a * d.c / 2, why: 'hyp' }] : [{ v: d.b * d.h, why: 'half' }, { v: d.b + d.h, why: 'sum' }, { v: d.b * d.h / 2 + d.t, why: 'plusT' }];
      return { d: d, ans: d.area, wrong: w };
    }
  };
};
