/* دکمهٔ «برو بالا» (مشترک): پایین‌چپ، فقط بعد از حدود یک صفحه اسکرول دیده می‌شود. */
(function () {
  'use strict';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'totop'; b.hidden = true; b.setAttribute('aria-label', 'برگشت به بالای صفحه');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  var check = function () { b.hidden = window.scrollY < window.innerHeight * 0.8; };
  window.addEventListener('scroll', check, { passive: true });
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  check();
})();
