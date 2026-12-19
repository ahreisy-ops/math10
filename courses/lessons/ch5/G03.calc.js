/* محاسبهٔ درس G03 (قضیهٔ فیثاغورس) — توابع خالص، بدون DOM؛ ورودی و خروجی فقط داده‌های ساده.
   u = { R, pick }. ترتیب و تعداد فراخوانی‌های تصادفی را تغییر نده. */
window.CALC = window.CALC || {};
window.CALC.G03 = function (u) {
  var R = u.R, pick = u.pick, abs = Math.abs;
  var TRP = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [15, 20, 25]];
  var NAMES = [['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R'], ['D', 'E', 'F']];
  return {
    TRP: TRP,
    /* تمرین عددی «ضلع گمشده»: a و b قائم، c وتر؛ hyp = ۱ یعنی x وتر است (وگرنه x همان a است) */
    newMissingQ: function () {
      var t = pick(TRP), a = t[0], b = t[1], c = t[2], r = R(0, 2), rot = R(0, 359), nm = pick(NAMES), hyp = R(0, 1);
      if (R(0, 1)) { var z = a; a = b; b = z; }
      return { a: a, b: b, c: c, r: r, rot: rot, nm: nm, hyp: hyp, ans: hyp ? c : a };
    },
    /* پیداکردن وتر */
    newHypQ: function () {
      var t = pick(TRP), a = t[0], b = t[1], c = t[2], r = R(0, 2), rot = R(0, 359), nm = pick(NAMES);
      return { a: a, b: b, c: c, r: r, rot: rot, nm: nm, ans: c, wrong: [{ v: a + b, why: 'sum' }, { v: c * c, why: 'sq' }, { v: abs(a - b), why: 'diff' }, { v: a * a + b, why: 'mix' }] };
    },
    /* پیداکردن ضلع قائم */
    newLegQ: function () {
      var t = pick(TRP), a = t[0], b = t[1], c = t[2], r = R(0, 2), rot = R(0, 359), nm = pick(NAMES);
      return { a: a, b: b, c: c, r: r, rot: rot, nm: nm, ans: a, wrong: [{ v: c - b, why: 'diff' }, { v: a * a, why: 'sq' }, { v: c + b, why: 'sum' }, { v: Math.round(Math.sqrt(c * c + b * b)), why: 'mix' }] };
    },
    /* «رابطه و شرط آن»: kind = 'rule' (کدام رابطه؛ hyp = ۱ یعنی x وتر است) یا 'notRight' (مثلث غیرقائم با زاویهٔ A و ضلع‌های u) */
    newRuleQ: function () {
      if (R(0, 1)) {
        var t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]), a = t[0], b = t[1], c = t[2], r = R(0, 2), hyp = R(0, 1), rot = R(0, 359);
        return { kind: 'rule', a: a, b: b, c: c, r: r, hyp: hyp, rot: rot };
      }
      var up = pick([[5, 7], [6, 9], [4, 7], [5, 8]]), A = pick([55, 60, 70, 75]), B = pick([60, 65, 50]);
      return { kind: 'notRight', u: up, A: A, B: B };
    }
  };
};
