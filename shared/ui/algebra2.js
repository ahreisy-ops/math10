/* کارگاه‌های A02 تا A04 — فقط نمایش و تعامل؛ تولید سؤال و محاسبه در courses/lessons/ch2/A02|A03|A04.calc.js (آبجکت C که درس می‌دهد).
   بدون اینترنت و وابستگی بیرونی */
(function(){'use strict';
const math=t=>window.MathLite.renderRich('$'+t+'$');
function qParts(p,m){
 const expr='<span class="a78-inline-math">'+m(p.tex)+'</span>';
 const part=p.part||'x';
 const dm='<div class="dm">'+m(p.tex)+'</div>';
 if(p.id==='A02'&&p.kind==='simplify')return{ask:'پس از ساده‌کردن عبارت، ضریب '+m(p.t)+' چند است؟',fig:dm};
 if(p.id==='A03'&&p.part==='expand')return{ask:'پس از بازکردن پرانتز و ساده‌سازی، حاصل کدام است؟',fig:dm};
 if(p.id==='A03')return{ask:'پس از بازکردن پرانتز، ضریب '+m(part)+' چند است؟',fig:dm};
 const prompts={
 A02:'کدام‌یک از جمله‌های زیر با جملهٔ '+expr+' هم‌نوع است؟',
 A04:'حاصل ضرب عبارتِ '+expr+' کدام است؟'
 };
 return{ask:prompts[p.id],fig:''};
}
function questionMarkup(p, exploration=false){const t=qParts(p,math);return '<p class="ask'+(exploration?'':' a2-question')+'">'+t.ask+'</p>'+t.fig;}
function choiceMark(done, selected, correct, i){return !done?'':(String(correct)===String(i)?' choice-correct':selected===i?' choice-wrong':'');}

function init(panel,id,C,options){let lab=panel.querySelector('#'+id+'-explore'),test=panel.querySelector('#'+id+'-practice');
function practice(){const H=window.CourseKit.lk(window.CourseKit),tx=t=>'$'+t+'$';let parts=null;
  H.final(test,[0,1,2,3,4].map(i=>()=>{if(!i)parts=C.practiceParts();
   const it={...C.newQ(parts&&parts[i]),id},t=qParts(it,tx);
   return{ask:t.ask,fig:t.fig,opts:it.opts.map(o=>({h:tx(String(o)),ok:C.isRight(it,o)})),expl:()=>it.ex};}));}
 // Exploration: incremental disclosure, different workbench prompt and visual model per skill
 function explore(){let item={...C.newQ(),id},done=false,chosen=-1;function paint(){let vis='';if(id==='A04'){let qmark=math('?'),g=C.gridCells(item),c11=done?math(g.c11):qmark,c12=done?math(g.c12):qmark,c21=done?math(g.c21):qmark,c22=done?math(g.c22):qmark,sumtxt=done?math(g.sum):qmark;vis='<div class="a04-workbench"><p class="a04-caption">هر خانه = سطر × ستون</p><div class="a04-grid"><div class="a04-head">'+math('\\times')+'</div><div class="a04-head">'+math('x')+'</div><div class="a04-head">'+math(String(item.a))+'</div><div class="a04-head">'+math('x')+'</div><div class="a04-cell">'+c11+'</div><div class="a04-cell">'+c12+'</div><div class="a04-head">'+math(String(item.b))+'</div><div class="a04-cell">'+c21+'</div><div class="a04-cell">'+c22+'</div></div><p class="a04-caption">جمع چهار خانه: '+sumtxt+'</p></div>'; }
 if(id==='A03')vis='<div class="alg2-strip">ضریب بیرونی ← جملهٔ اول و جملهٔ دوم</div>';
 if(id==='A02')vis='<div class="alg2-strip">به توانِ حرف‌ها نگاه کن؛ نه به ضریبشان</div>';

 lab.innerHTML=questionMarkup(item,true)+vis+'<div class="alg2-options">'+item.opts.map((o,i)=>'<button class="btn'+choiceMark(done,chosen,C.answerIndex(item),i)+'" data-pick="'+i+'" '+(done?'disabled':'')+'>'+math(String(o))+'</button>').join('')+'</div>'+(done?'<div class="fb '+(C.isRight(item,item.opts[chosen])?'ok':'bad')+'">'+(C.isRight(item,item.opts[chosen])?(item.okMsg?item.okMsg:id==='A03'?'درست است؛ ضریب جملهٔ دارای '+math(item.part)+' را درست پیدا کردی.':id==='A04'?'درست است؛ چهار حاصل‌ضرب را درست پیدا کردی و بعد جمله‌های هم‌نوع را با هم جمع کردی.':'درست است؛ این دو جمله هم‌نوع‌اند.'):(item.badMsg?item.badMsg:id==='A03'?'ضریب را دوباره بررسی کن.':id==='A04'?'ضربِ هر سطر در هر ستون را دوباره بررسی کن.':'انتخابت را دوباره بررسی کن.'))+'</div><div class="ex">'+window.MathLite.renderRich(item.ex)+'</div>':'')+'<div class="opts alg2-actions"><button class="btn primary" data-fresh data-scroll=".ask">مثال جدید</button></div>';}
 lab.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-fresh')){item={...C.newQ(),id};done=false;chosen=-1;paint()}else if(b.dataset.pick!==undefined&&!done){chosen=+b.dataset.pick;done=true;paint()}});paint();}
 if(!options||!options.practiceOnly)explore();practice();}
window.Algebra2={init};
})();
