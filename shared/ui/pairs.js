/* بازی جفت‌یابی (مشترک)
   PairGame(host, { ask, cards(), face(c), check(a, b) => ({ ok, msg }), finish(mistakes), render(html) }) */
(function () {
    'use strict';
    window.PairGame = function (host, o) {
        var cards, sel, mistakes, msg;
        function build() {
            cards = o.cards(); cards.forEach(function (c) { c.done = false; }); sel = -1; mistakes = 0; msg = ''; paint();
        }
        function paint() {
            var left = cards.filter(function (c) { return !c.done; }).length, h = '<p class="ask">' + o.ask + '</p><div class="lk-pairs">';
            cards.forEach(function (c, k) { h += '<button type="button" class="lk-card' + (c.done ? ' done' : k === sel ? ' sel' : '') + '" data-c="' + k + '"' + (c.done ? ' disabled' : '') + '>' + o.face(c) + '</button>'; });
            h += '</div><div class="lk-cap">' + msg + '</div>' + (left ? '' : o.finish(mistakes) + '<div class="opts">' + window.UI.btn({ text: 'بازیِ جدید', type: 'primary', data: { r: 1, scroll: '' } }) + '</div>');
            host.innerHTML = o.render(h);
        }
        host.addEventListener('click', function (e) {
            var b = e.target.closest('button'); if (!b || b.disabled) { return; }
            if (b.dataset.r) { build(); return; }
            if (b.dataset.c === undefined) { return; }
            var k = +b.dataset.c;
            if (sel < 0 || sel === k) { sel = sel === k ? -1 : k; msg = ''; paint(); return; }
            var res = o.check(cards[sel], cards[k]);
            if (res.ok) { cards[sel].done = cards[k].done = true; } else { mistakes++; }
            msg = res.msg; sel = -1; paint();
        });
        build();
    };
})();