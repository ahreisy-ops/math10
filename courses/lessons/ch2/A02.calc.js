/* محاسبهٔ درس A02 (جمله‌های هم‌نوع) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است (عدد، متن، آرایه، آبجکت). u = { R, NZ, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/expand-lab.js) است؛ تغییرش نده.
   متن‌های tex/ex/okMsg/badMsg رشتهٔ ساده‌اند (با $…$ برای فرمول) و نمایش آن‌ها کار expand-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A02 = function (u) {
  var R = u.R, N = u.NZ, shuf = u.shuffled;
  const plus=n=>n<0?String(n):'+'+n, T=(a,x)=>a===1?x:a===-1?'-'+x:''+a+x;
  const S=(n,x)=>(n<0?'-':'+')+T(Math.abs(n),x);
  const uniq=(ans,list)=>{let seen=new Set([String(ans)]),out=[];list.forEach(v=>{v=String(v);if(!seen.has(v)){seen.add(v);out.push(v)}});return out;};
  /* سؤال تازه. part (اختیاری) نوع خواسته‌شده در آزمون پایانی است؛ خروجی: {tex, answer, opts (چهار گزینه، مخلوط), ex, mode, part, a, b, kind, t, okMsg, badMsg} */
  function newQ(requestedPart) {
    let a,b,c,x,answer,opts,tex,ex,mode='number',part=null,kind=null,t=null,okMsg=null,badMsg=null;
 {if(R(0,1)){kind='like';let sims={x:['x^2','y','xy'],'x^2':['x','x^3','xy'],xy:['x','y','x^2y'],'x^2y':['xy^2','x^2','xy'],'xy^2':['x^2y','y^2','xy'],'y^2':['y','xy^2','x^2']},ks=Object.keys(sims),v=ks[R(0,ks.length-1)];a=N(-8,8);tex=T(a,v);answer=T(N(-8,8),v);opts=[answer,...sims[v].map(w=>T(N(-8,8),w))];ex='برای هم‌نوعی باید بخش حرفی دقیقاً یکی باشد: $'+v+'$. جمله‌ای مثل $'+sims[v][0]+'$ شبیه است، اما هم‌نوع نیست. ضریب می‌تواند فرق کند.';mode='choice';}
 else{kind='simplify';let pool=['x','x^2','xy'],i=R(0,2),j=(i+R(1,2))%3,tt=pool[i],u=pool[j],c1,c2,c3,c4,ds;do{c1=N(-6,6);c2=N(-6,6);c3=N(-6,6);c4=N(-6,6);answer=c1+c3;ds=uniq(answer,[c1+c2+c3,c2+c4,c1+c2+c3+c4,c1-c3]);}while(answer===0||ds.length<3);let terms=shuf([[c1,tt],[c2,u],[c3,tt],[c4,u]]);tex=terms.map(([c,v],k)=>k?S(c,v):T(c,v)).join('');t=tt;opts=[answer,...ds.slice(0,3).map(Number)];ex='فقط جمله‌های دارای $'+tt+'$ را جمع می‌کنیم: $'+c1+plus(c3)+'='+answer+'$. جمله‌های $'+u+'$ با آن‌ها هم‌نوع نیستند.';okMsg='درست است؛ فقط ضرایب جمله‌های هم‌نوع را جمع کردی.';badMsg='جمله‌های هم‌نوع را پیدا کن و فقط ضرایبشان را جمع کن.';mode='number';}}
opts=[answer,...opts.filter(v=>String(v)!==String(answer))];opts=opts.filter((v,i,ar)=>ar.findIndex(w=>String(w)===String(v))===i);let pads=mode==='choice'?['x^3','x','2x','-x^2','x+9']: [0,1,-1,2,-2,3,-3,7,-7,12,-12];for(let p of pads){if(opts.length===4)break;if(!opts.some(v=>String(v)===String(p)))opts.push(p)}opts=shuf(opts.slice(0,4));return{tex,answer,opts,ex,mode,part,a,b,kind,t,okMsg,badMsg};}
  /* نوع سؤال‌های پنج‌گانهٔ آزمون پایانی (به ترتیب) */
  function practiceParts() { return null; }
  /* آیا گزینهٔ o جواب درست سؤال item است؟ */
  function isRight(item, o) { return String(o) === String(item.answer); }
  /* اندیس گزینهٔ درست در item.opts */
  function answerIndex(item) { return item.opts.findIndex(function (v) { return String(v) === String(item.answer); }); }
  return { newQ: newQ, practiceParts: practiceParts, isRight: isRight, answerIndex: answerIndex };
};
