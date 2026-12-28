/* محاسبهٔ درس A03 (خاصیت توزیع) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است (عدد، متن، آرایه، آبجکت). u = { R, NZ, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/expand-lab.js) است؛ تغییرش نده.
   متن‌های tex/ex/okMsg/badMsg رشتهٔ ساده‌اند (با $…$ برای فرمول) و نمایش آن‌ها کار expand-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A03 = function (u) {
  var R = u.R, N = u.NZ, shuf = u.shuffled;
  const plus=n=>n<0?String(n):'+'+n, T=(a,x)=>a===1?x:a===-1?'-'+x:''+a+x;
  const P=(c2,c1,c0)=>{let s='';[[c2,'x^2'],[c1,'x'],[c0,'']].forEach(([c,v])=>{if(!c)return;let m=Math.abs(c),body=v?(m===1?v:m+v):String(m);s+=(c<0?'-':s?'+':'')+body});return s||'0'};
  const uniq=(ans,list)=>{let seen=new Set([String(ans)]),out=[];list.forEach(v=>{v=String(v);if(!seen.has(v)){seen.add(v);out.push(v)}});return out;};
  /* سؤال تازه. part (اختیاری) نوع خواسته‌شده در آزمون پایانی است؛ خروجی: {tex, answer, opts (چهار گزینه، مخلوط), ex, mode, part, a, b, kind, t, okMsg, badMsg} */
  function newQ(requestedPart) {
    let a,b,c,x,answer,opts,tex,ex,mode='number',part=null,kind=null,t=null,okMsg=null,badMsg=null;
 {part=requestedPart||['x','x^2','xy','expand'][R(0,3)];if(part==='expand'){do{a=N(-6,6)}while(Math.abs(a)===1);b=N(-6,6);c=N(-6,6);tex=a+'('+T(b,'x')+plus(c)+')';answer=P(0,a*b,a*c);opts=[answer,...uniq(answer,[P(0,a*b,c),P(0,a*b,-a*c),P(0,a+b,a+c),P(0,-a*b,a*c)])];ex='ضریب بیرون پرانتز را در هر دو جمله ضرب می‌کنیم: $'+a+'\\times('+T(b,'x')+')='+T(a*b,'x')+'$ و $'+a+'\\times('+c+')='+a*c+'$.';okMsg='درست است؛ ضریب بیرون پرانتز را در هر دو جمله ضرب کردی.';badMsg='ضریب بیرون پرانتز، همراه با علامتش، باید در هر دو جمله ضرب شود.';mode='choice';}else{a=N(-5,5);b=N(-6,6);c=N(-6,6);tex=a+'('+T(b,part)+plus(c)+')';answer=a*b;opts=[answer,a+b,b,-a*b];ex='ضریب بیرون پرانتز را در ضریب جملهٔ دارای $'+part+'$ ضرب می‌کنیم: $'+a+'\\times('+b+')='+answer+'$.';}}
opts=[answer,...opts.filter(v=>String(v)!==String(answer))];opts=opts.filter((v,i,ar)=>ar.findIndex(w=>String(w)===String(v))===i);let pads=mode==='choice'?['x^3','x','2x','-x^2','x+9']: [0,1,-1,2,-2,3,-3,7,-7,12,-12];for(let p of pads){if(opts.length===4)break;if(!opts.some(v=>String(v)===String(p)))opts.push(p)}opts=shuf(opts.slice(0,4));return{tex,answer,opts,ex,mode,part,a,b,kind,t,okMsg,badMsg};}
  /* نوع سؤال‌های پنج‌گانهٔ آزمون پایانی (به ترتیب) */
  function practiceParts() { return shuf(['x','x^2','expand','expand',['x','x^2','xy'][R(0,2)]]); }
  /* آیا گزینهٔ o جواب درست سؤال item است؟ */
  function isRight(item, o) { return String(o) === String(item.answer); }
  /* اندیس گزینهٔ درست در item.opts */
  function answerIndex(item) { return item.opts.findIndex(function (v) { return String(v) === String(item.answer); }); }
  return { newQ: newQ, practiceParts: practiceParts, isRight: isRight, answerIndex: answerIndex };
};
