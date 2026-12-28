/* محاسبهٔ درس A04 (ضرب عبارت‌های جبری) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است (عدد، متن، آرایه، آبجکت). u = { R, NZ, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/expand-lab.js) است؛ تغییرش نده.
   متن‌های tex/ex/okMsg/badMsg رشتهٔ ساده‌اند (با $…$ برای فرمول) و نمایش آن‌ها کار expand-lab.js است. */
window.CALC = window.CALC || {};
window.CALC.A04 = function (u) {
  var R = u.R, N = u.NZ, shuf = u.shuffled;
  const plus=n=>n<0?String(n):'+'+n, T=(a,x)=>a===1?x:a===-1?'-'+x:''+a+x;
  const S=(n,x)=>(n<0?'-':'+')+T(Math.abs(n),x),Vx=k=>k===1?'x':'x^'+k;
  const P=(c2,c1,c0)=>{let s='';[[c2,'x^2'],[c1,'x'],[c0,'']].forEach(([c,v])=>{if(!c)return;let m=Math.abs(c),body=v?(m===1?v:m+v):String(m);s+=(c<0?'-':s?'+':'')+body});return s||'0'};
  const uniq=(ans,list)=>{let seen=new Set([String(ans)]),out=[];list.forEach(v=>{v=String(v);if(!seen.has(v)){seen.add(v);out.push(v)}});return out;};
  /* سؤال تازه. part (اختیاری) نوع خواسته‌شده در آزمون پایانی است؛ خروجی: {tex, answer, opts (چهار گزینه، مخلوط), ex, mode, part, a, b, kind, t, okMsg, badMsg} */
  function newQ(requestedPart) {
    let a,b,c,x,answer,opts,tex,ex,mode='number',part=null,kind=null,t=null,okMsg=null,badMsg=null;
 {kind=requestedPart||'bin';
  if(kind==='mono'){let mn=[[1,2],[2,1],[1,1]][R(0,2)],m=mn[0],n=mn[1];a=N(-5,5);b=N(-5,5);tex='('+T(a,Vx(m))+')('+T(b,Vx(n))+')';answer=T(a*b,Vx(m+n));opts=[answer,...uniq(answer,[T(a*b,Vx(m*n)),a+b?T(a+b,Vx(m+n)):T(a*b,Vx(m)),T(a*b,Vx(Math.max(m,n))),T(-a*b,Vx(m+n))])];ex='ضرایب را ضرب می‌کنیم: $'+a+'\\times('+b+')='+a*b+'$؛ توان‌های $x$ را جمع می‌کنیم: $'+m+'+'+n+'='+(m+n)+'$.';}
  else if(kind==='poly'){do{a=N(-5,5)}while(Math.abs(a)===1);b=N(-5,5);c=N(-6,6);tex=T(a,'x')+'('+T(b,'x')+plus(c)+')';answer=P(a*b,a*c,0);opts=[answer,...uniq(answer,[P(a*b,0,a*c),P(a*b,-a*c,0),P(a*b,c,0),P(-a*b,a*c,0)])];ex='$'+T(a,'x')+'$ را در هر جملهٔ داخل پرانتز ضرب می‌کنیم: جملهٔ اول $'+T(a*b,'x^2')+'$ و جملهٔ دوم $'+T(a*c,'x')+'$ می‌شود.';}
  else if(kind==='binc'){let p=[2,3,-2,-3][R(0,3)];a=N(-5,5);b=N(-5,5);tex='('+T(p,'x')+plus(a)+')(x'+plus(b)+')';answer=P(p,p*b+a,a*b);opts=[answer,...uniq(answer,[P(p,a+b,a*b),P(1,p*b+a,a*b),P(p,p*b+a,a+b),P(p,p*b-a,a*b)])];ex='حاصل چهار ضرب $'+T(p,'x^2')+plus(p*b)+'x'+S(a,'x')+plus(a*b)+'$ است؛ جمله‌های دارای $x$ را جمع کن.';}
  else{a=N(-5,5);b=N(-5,5);tex='(x'+plus(a)+')(x'+plus(b)+')';answer=P(1,a+b,a*b);opts=[answer,...uniq(answer,[P(1,a*b,a+b),P(1,a+b,a+b),P(1,a,b)])];ex='حاصل چهار ضرب $x^2'+plus(b)+'x'+plus(a)+'x'+plus(a*b)+'$ است؛ جمله‌های هم‌نوع را جمع کن.';}
  mode='choice';}
opts=[answer,...opts.filter(v=>String(v)!==String(answer))];opts=opts.filter((v,i,ar)=>ar.findIndex(w=>String(w)===String(v))===i);let pads=mode==='choice'?['x^3','x','2x','-x^2','x+9']: [0,1,-1,2,-2,3,-3,7,-7,12,-12];for(let p of pads){if(opts.length===4)break;if(!opts.some(v=>String(v)===String(p)))opts.push(p)}opts=shuf(opts.slice(0,4));return{tex,answer,opts,ex,mode,part,a,b,kind,t,okMsg,badMsg};}
  /* نوع سؤال‌های پنج‌گانهٔ آزمون پایانی (به ترتیب) */
  function practiceParts() { return shuf(['mono','poly','bin','binc',['bin','binc'][R(0,1)]]); }
  /* خانه‌های جدول ضرب ۲×۲ (tex) برای سؤال از نوع دوجمله‌ای؛ item.a و item.b همان a,b سؤال‌اند */
  function gridCells(item) {
    return { c11: 'x^2', c12: item.a + 'x', c21: item.b + 'x', c22: String(item.a * item.b),
      sum: 'x^2' + (item.a + item.b === 0 ? '' : plus(item.a + item.b) + 'x') + plus(item.a * item.b) };
  }
  /* آیا گزینهٔ o جواب درست سؤال item است؟ */
  function isRight(item, o) { return String(o) === String(item.answer); }
  /* اندیس گزینهٔ درست در item.opts */
  function answerIndex(item) { return item.opts.findIndex(function (v) { return String(v) === String(item.answer); }); }
  return { newQ: newQ, practiceParts: practiceParts, isRight: isRight, answerIndex: answerIndex, gridCells: gridCells };
};
