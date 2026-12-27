/* RuleCards.html(rows, color) — row: [متن, tex, color?] ؛ color: pink|blue|teal|gold یا هر رنگ CSS */
(function () {
    var C = { pink: '#d6457a', blue: '#4c5fd5', teal: '#0e8f7e', gold: '#b8860b' };
    function sc(c) { return ' style="--sc:' + (C[c] || c) + '"'; }
    window.RuleCards = {
        html: function (rows, color) {
            return '<div class="rcards"' + sc(color || 'pink') + '>' + rows.map(function (r) {
                return '<div class="rcard"' + (r[2] ? sc(r[2]) : '') + '><div class="eq" dir="ltr">$' + r[1] + '$</div><p>' + r[0] + '</p></div>';
            }).join('') + '</div>';
        }
    };
})();