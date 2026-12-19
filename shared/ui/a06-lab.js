/* A06 — کارگاه اختصاصی تجزیه با عامل مشترک؛ فقط نمایش و تعامل (تولید سؤال در courses/lessons/ch2/A06.calc.js — آبجکت C که درس می‌دهد). بدون وابستگی آنلاین. */
(function(){'use strict';
const M=t=>window.MathLite.renderRich('$'+t+'$');
function inlinePrompt(q,m=M){const e=m(q.expr);switch(q.type){
case 'number':case 'letter':case 'both':return 'بزرگ‌ترین عامل مشترک عبارت '+e+' کدام است؟';
case 'negative':return 'برای اینکه پس از خارج‌کردن بزرگ‌ترین عامل مشترک عددی از عبارت '+e+'، ضریب '+m('x')+' در پرانتز مثبت باشد، کدام عامل را باید بیرون بکشیم؟';
case 'bracket':return 'در عبارت '+e+' کدام پرانتز به‌طور کامل مشترک است؟';
case 'complete':return 'کدام تجزیهٔ عبارت '+e+' درست و کامل است؟';
case 'choice':return 'کدام حاصل‌ضرب با عبارت '+e+' برابر است؟';
case 'verify':return 'کدام تجزیه با بسط‌کردن به عبارت '+e+' برمی‌گردد؟';
default:return q.prompt.replace('؟',' '+e+'؟');}}
function init(panel,C){let lab=panel.querySelector('#A06-explore'),test=panel.querySelector('#A06-practice');
const H=window.CourseKit.lk(window.CourseKit),tx=t=>'$'+t+'$';let lq=[];
H.final(lab,C.KINDS.map((_,i)=>()=>{if(!i)lq=C.newRound(C.KINDS);const q=lq[i];
 return{ask:inlinePrompt(q,tx),opts:q.opts.map(o=>({h:tx(o),ok:C.isRight(q,o)})),expl:()=>'<p>با تقسیم جمله‌ها بر عامل، عبارت داخل پرانتز به دست می‌آید:</p><div class="dm">'+tx(q.st)+'</div><p>حالا اگر عامل بیرون پرانتز را دوباره پخش کنی، همان عبارت آغازین ساخته می‌شود.</p>'};}));
let qs=[];
H.final(test,C.TYPES.map((_,i)=>()=>{if(!i)qs=C.newRound(C.TYPES);const q=qs[i];
 return{ask:inlinePrompt(q,tx),opts:q.opts.map(o=>({h:tx(o),ok:C.isRight(q,o)})),expl:()=>'<div class="dm">'+tx(q.st)+'</div><p class="a06-goal"><b>هدف این سؤال:</b> '+C.goal[q.type]+'</p>'};}));}
window.A06Lab={init};
})();
