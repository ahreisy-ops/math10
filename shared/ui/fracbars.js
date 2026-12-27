/* دو نوار کسر با مخرج مشترک.  FracBars.html([n,d], [n,d], { eq: true }) */
(function () {
    'use strict';
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    window.FracBars = {
        /* نوارهای تعاملی. S=[{n,d,c}], foot(S) متنِ زیر نوارها */
        lab: function (host, S, foot) {
            function paint() {
                var h = '';
                S.forEach(function (s, i) {
                    var svg = '<svg viewBox="0 0 600 56" role="img" aria-label="نوار کسری ' + (i + 1) + '">', k;
                    for (k = 0; k < s.d; k++) svg += '<rect class="seg" data-i="' + i + '" data-k="' + k + '" x="' + (2 + k * 596 / s.d) + '" y="2" width="' + (596 / s.d) + '" height="52" fill="' + (k < s.n ? s.c : '#fff') + '" stroke="#14213d" stroke-width="2.5"/>';
                    h += '<div class="fbrow"><div class="fctl" style="--c:' + s.c + '">' + window.FracStepper(i, s.n, s.d) + '</div>' + svg + '</svg></div>';
                });
                host.innerHTML = '<div class="fbars">' + h + window.MathLite.renderRich(foot(S)) + '</div>';
            }
            host.addEventListener('click', function (e) {
                var b = e.target.closest('.seg, .pm-step'), s, a, k;
                if (!b) return;
                s = S[+b.dataset.i]; a = b.dataset.a;
                if (!a) { k = +b.dataset.k + 1; s.n = s.n === k ? k - 1 : k; }
                else if (a === 'n+') s.n = Math.min(s.d, s.n + 1);
                else if (a === 'n-') s.n = Math.max(0, s.n - 1);
                else if (a === 'd+') s.d = Math.min(12, s.d + 1);
                else { s.d = Math.max(1, s.d - 1); s.n = Math.min(s.n, s.d); }
                paint();
            });
            paint();
        },
        html: function (a, b, o) {
            var fa = window.MathLite.fa, L = a[1] * b[1] / gcd(a[1], b[1]), W = 288, w = W / L, s = '';
            var n1 = a[0] * L / a[1], n2 = b[0] * L / b[1];
            [[a, n1, '#7fd0c3', 14], [b, n2, '#f2a6c0', 78]].forEach(function (rw) {
                var x = rw[0], nn = rw[1], y = rw[3], step = L / x[1], i;
                s += '<text x="146" y="' + (y - 4) + '" text-anchor="middle" direction="rtl" unicode-bidi="bidi-override" font-size="13" font-weight="bold" font-family="Vazirmatn" fill="#14213d">' + window.MathLite.rtl('از ' + fa(L) + ' قسمت، ' + fa(nn) + ' قسمت') + '</text>';
                s += '<rect x="2" y="' + y + '" width="' + (nn * w) + '" height="38" fill="' + rw[2] + '"/>';
                for (i = 0; i <= L; i++) s += '<line x1="' + (2 + i * w) + '" y1="' + y + '" x2="' + (2 + i * w) + '" y2="' + (y + 38) + '" stroke="#14213d" stroke-width="' + (i % step ? 1 : 2.6) + '"' + (i % step ? ' stroke-opacity=".45"' : '') + '/>';
                s += '<rect x="2" y="' + y + '" width="' + W + '" height="38" fill="none" stroke="#14213d" stroke-width="2.5"/>';
            });
            function eq(x, n) { return '$\\dfrac{' + x[0] + '}{' + x[1] + '}=\\dfrac{' + n + '}{' + L + '}$'; }
            return '<div class="figs one"><figure><svg viewBox="0 0 296 130" aria-hidden="true">' + s + '</svg><figcaption>خط‌های پررنگ، تقسیم‌بندی اصلی است؛ با تکه‌های $\\dfrac{1}{' + L + '}$ هر دو نوار را می‌شماریم' + (o && o.eq ? ': ' + eq(a, n1) + ' و ' + eq(b, n2) : '.') + '</figcaption></figure></div>';
        }
    };
})();