/* دکمه‌های کم و زیاد. رویداد کلیک با خودِ درس است.
   btn(ویژگی‌های data، متن، aria) یک دکمه می‌سازد؛ html(name, label, step) جفتِ کامل. */
window.PmStep = {
  btn: function (attrs, text, aria, cls) {
    return '<button type="button" class="btn pm-step' + (cls ? ' ' + cls : '') + '" ' + attrs + (aria ? ' aria-label="' + aria + '"' : '') + '>' + text + '</button>';
  },
  html: function (name, label, step) {
    step = step || 1;
    var n = step === 1 ? '' : step;
    return this.btn('data-s="' + name + '" data-d="' + -step + '"', '\u2212' + n, 'کم کن') + '<span>' + label + '</span>' + this.btn('data-s="' + name + '" data-d="' + step + '"', '+' + n, 'زیاد کن');
  }
};
