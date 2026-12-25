/* دکمه‌های کم و زیاد. رویداد کلیک با خودِ درس است (data-s نام، data-d گام). */
window.PmStep = {
  html: function (name, label, step) {
    step = step || 1;
    function b(d, aria, sign) { return '<button type="button" class="btn btn-ic round pm-step" data-s="' + name + '" data-d="' + d + '" aria-label="' + aria + '">' + sign + (step === 1 ? '' : step) + '</button>'; }
    return b(-step, 'کم کن', '\u2212') + '<span>' + label + '</span>' + b(step, 'زیاد کن', '+');
  }
};
