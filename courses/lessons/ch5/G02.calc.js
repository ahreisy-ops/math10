/* محاسبهٔ درس G02 (اجزای مثلث و مثلث قائم‌الزاویه) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده. مثلث‌ها به‌صورت «پارامتر» برمی‌گردند؛ ساختن نقطه‌ها کار نمایش است. */
window.CALC = window.CALC || {};
window.CALC.G02 = function (u) {
  var R = u.R, pick = u.pick;
  var NAMES = [['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R'], ['D', 'E', 'F'], ['X', 'Y', 'Z']];
  /* مثلث دلخواه: رأس‌ها [0,0] ، [w,0] ، [x,y] و سپس چرخش rot درجه */
  function randTri() { var rot = R(0, 359), w = R(70, 105), x = R(15, 85), y = R(48, 90); return { rot: rot, w: w, x: x, y: y }; }
  /* مثلث قائم‌الزاویه: ضلع‌های قائم a و b ، رأس قائمه روی اندیس r ، چرخش rot */
  function randRight() { var t = pick([[3, 4], [4, 3], [5, 3], [3, 5], [6, 4], [4, 6]]), k = R(18, 24); return { a: t[0] * k / 3, b: t[1] * k / 3, r: R(0, 2), rot: R(0, 359) }; }
  return {
    /* ضلعِ روبه‌رو به رأس v: ضلع شمارهٔ (v+1)%3 (ضلع i از رأس i به رأس i+1 می‌رود) */
    opp: function (v) { return (v + 1) % 3; },
    /* جای تازهٔ رأس بالایی در «مثلثِ زنده» */
    randApex: function () { return [R(60, 240), R(48, 110)]; },
    /* سؤال «ضلعِ روبه‌رو» */
    newSideQ: function () { var nm = pick(NAMES), t = randTri(), v = R(0, 2); return { nm: nm, tri: t, v: v }; },
    /* سؤال «وتر» (و آزمایشگاه وترشناس): hy = اندیس وتر = ضلعِ روبه‌رو به رأس قائمه */
    newRightQ: function () { var t = randRight(), nm = pick(NAMES); return { t: t, nm: nm, hy: (t.r + 1) % 3 }; },
    /* سؤال «زاویهٔ سوم / قائم‌الزاویه است؟»: numv = ۱ یعنی پرسش عددی؛ در پرسش «بله/خیر» (numv = ۰) isR = ۱ یعنی مثلث قائم‌الزاویه است */
    newThirdQ: function () {
      var isR = R(0, 1), numv = R(0, 1), pr = pick([[40, 50], [35, 55], [30, 60], [25, 65], [20, 70], [45, 45]]), pn = pick([[40, 60], [50, 60], [30, 50], [35, 45], [40, 65], [55, 55], [25, 50]]), pp = (isR && !numv) ? pr : pn, a = pp[0], b = pp[1], c = 180 - a - b;
      return { isR: isR, numv: numv, a: a, b: b, c: c, ans: c, wrong: [{ v: a + b, why: 'sum' }, { v: 360 - a - b, why: 'full' }, { v: 90, why: 'right' }, { v: 90 - a, why: 'half' }] };
    }
  };
};
