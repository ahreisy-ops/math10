/* سازندهٔ مشترک دکمه
   UI.btn({ text, type, color, border, effect, hover, cls, data, attrs, raw, aria, disabled })
   type  : '' | 'primary' | 'opt' | 'chip' | 'icon' | 'round'  (ظاهر پیش‌فرضِ فعلی)
   color : 'white' | 'green' | 'yellow'
   border: 'ink' | 'line' | 'none'
   effect: 'shadow' | 'press' | 'flat'
   hover : 'border' | 'tint'
   پارامترهای ظاهری اختیاری‌اند؛ بدون آن‌ها ظاهر تغییری نمی‌کند. */
(function () {
  'use strict';
  var TYPES = { '': 'btn', primary: 'btn primary', opt: 'btn opt', chip: 'chip', icon: 'btn btn-ic', round: 'btn btn-ic round', tile: 'ui-tile', close: 'x', plain: '' };
  var LOOK = { color: 'c', border: 'b', effect: 'e', hover: 'h', size: 's', font: 'f' };
  function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  window.UI = window.UI || {};
  window.UI.btn = function (o) {
    var cls = TYPES[o.type || ''], look = '';
    Object.keys(LOOK).forEach(function (k) { if (o[k]) { look += ' ub-' + LOOK[k] + '-' + o[k]; } });
    if (look) { cls += ' ub' + look; }
    if (o.cls) { cls += ' ' + o.cls; }
    var h = '<button type="button" class="' + cls.trim() + '"';
    Object.keys(o.data || {}).forEach(function (k) { h += ' data-' + k + '="' + esc(o.data[k]) + '"'; });
    Object.keys(o.attrs || {}).forEach(function (k) { if (o.attrs[k] !== null && o.attrs[k] !== undefined) { h += ' ' + k + '="' + esc(o.attrs[k]) + '"'; } });
    if (o.aria) { h += ' aria-label="' + esc(o.aria) + '" title="' + esc(o.aria) + '"'; }
    return h + (o.raw && String(o.raw).trim() ? ' ' + String(o.raw).trim() : '') + (o.disabled ? ' disabled' : '') + '>' + (o.text || '') + '</button>';
  };
  /* کلید مثبت/منفی: UI.pm({ value: 1 | -1, data, disabled }) */
  window.UI.pm = function (o) {
    var d = '';
    Object.keys(o.data || {}).forEach(function (k) { d += ' data-' + k + '="' + esc(o.data[k]) + '"'; });
    return '<span class="ub-pm">' + [1, -1].map(function (v) {
      return '<button type="button"' + d + ' data-v="' + v + '" class="' + (o.value === v ? 'on' : '') + '" aria-label="' + (v > 0 ? 'مثبت' : 'منفی') + '"' + (o.disabled ? ' disabled' : '') + '>' + (v > 0 ? '+' : '\u2212') + '</button>';
    }).join('') + '</span>';
  };
})();
