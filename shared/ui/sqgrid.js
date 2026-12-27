/* شبکهٔ n×n؛ on تعدادِ خانه‌های رنگی، width بیشترین عرض (px) */
window.SqGrid = {
    html: function (n, on, width) {
        var h = '', i;
        for (i = 0; i < n * n; i++) h += '<i class="' + (i < on ? 'on' : '') + '"></i>';
        return '<div class="sqg" style="grid-template-columns:repeat(' + n + ',1fr);width:min(100%,' + width + 'px)">' + h + '</div>';
    }
};