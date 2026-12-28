/* محاسبهٔ درس A06 (تجزیه با عامل مشترک) — توابع خالص، بدون DOM و بدون MathLite.
   ورودی و خروجی فقط داده‌های ساده است. u = { R, shuffled } (از shared/core/utils.js: K0._u).
   ترتیب و تعداد فراخوانی‌های تصادفی همان کد قبلی (shared/ui/commonfactor-lab.js) است؛ تغییرش نده. */
window.CALC = window.CALC || {};
window.CALC.A06 = function (u) {
  var R = u.R, shuf = u.shuffled;
  var gcd = function (a, b) { return b ? gcd(b, a % b) : Math.abs(a); };
  /* هشت نوع سؤال آزمون پایانی و پنج نوع کارگاه */
  var TYPES = ['number', 'letter', 'both', 'negative', 'bracket', 'complete', 'choice', 'verify'];
  var KINDS = ['number', 'letter', 'both', 'negative', 'bracket'];
  var goal = {
  number:'پیداکردن بزرگ‌ترین عامل مشترک عددیِ ضرایب.',
  letter:'تشخیص حرف مشترک و انتخاب توان مناسب آن.',
  both:'پیداکردن عامل مشترک عددی و حرفی با هم.',
  negative:'انتخاب عامل منفی و رعایت علامت جمله‌های داخل پرانتز.',
  bracket:'تشخیص یک پرانتز کامل به‌عنوان عامل مشترک.',
  complete:'تشخیص تجزیهٔ درست و کامل، بدون عامل مشترک باقی‌مانده.',
  choice:'انتخاب حاصل‌ضربی که پس از بسط با عبارت اصلی برابر شود.',
  verify:'بررسی درستی تجزیه با بسط‌کردن و کنترل علامت‌ها.'
  };
  /* یک سؤال از نوع type؛ خروجی: {type, expr, answer, opts (چهار رشتهٔ مخلوط), prompt, st} (expr و st و گزینه‌ها tex‌اند) */
  function make(type) {let a,b,c,f,expr,answer,wrong=[],st='',prompt='بزرگ‌ترین عامل مشترک کدام است؟';
 if(type==='number'){f=R(2,8);a=R(2,6);b=R(2,6);while(gcd(a,b)!==1)b=R(2,7);expr=f*a+'x+'+f*b;answer=String(f);wrong=[String(a),String(f*a),String(f*b)];st=(expr+'='+f+'('+a+'x+'+b+')');}
 if(type==='letter'){a=R(2,8);b=R(2,8);while(gcd(a,b)!==1)b=R(2,9);expr=a+'x^2+'+b+'x';answer='x';wrong=['x^2',String(gcd(a,b))+'x','1'];st=(expr+'=x('+a+'x+'+b+')');}
 if(type==='both'){f=R(2,6);a=R(2,5);b=R(2,6);while(gcd(a,b)!==1)b=R(2,7);expr=f*a+'x^2+'+f*b+'x';answer=f+'x';wrong=[String(f),'x',f+'x^2'];st=(expr+'='+f+'x('+a+'x+'+b+')');}
 if(type==='negative'){f=R(2,7);a=R(1,4);b=R(1,7);while(gcd(a,b)!==1)b=R(1,7);expr='-'+f*a+'x+'+f*b;answer='-'+f;wrong=[String(f),'-'+f*a, '-1'];st=(expr+'=-'+f+'('+a+'x-'+b+')');prompt='برای اینکه پس از خارج‌کردن بزرگ‌ترین عامل مشترک عددی، ضریب x در پرانتز مثبت باشد، کدام عامل را باید بیرون بکشیم؟';}
 if(type==='bracket'){a=R(2,6);b=R(2,6);while(gcd(a,b)!==1)b=R(2,7);c=R(1,5);expr=a+'a(x-'+c+')+'+b+'b(x-'+c+')';answer='x-'+c;wrong=['x+'+c,'a+b',String(c)];st=(expr+'=(x-'+c+')('+a+'a+'+b+'b)');prompt='در این عبارت کدام پرانتز به‌طور کامل مشترک است؟';}
 if(type==='complete'){f=R(2,6);a=R(2,5);b=R(2,5);while(gcd(a,b)!==1)b=R(2,7);expr=f*a+'x+'+f*b;answer=f+'('+a+'x+'+b+')';wrong=['2('+f*a/2+'x+'+f*b/2+')',f+'('+a+'x+'+f*b+')',f+'('+a+'x-'+b+')'];wrong=wrong.filter(v=>!v.includes('.'));st=(expr+'='+answer);prompt='کدام تجزیه کامل و درست است؟';}
 if(type==='choice'){f=R(2,7);a=R(2,5);b=R(2,6);expr=f*a+'x^2-'+f*b+'x';answer=f+'x('+a+'x-'+b+')';wrong=[f+'('+a+'x-'+b+')',f+'x('+a+'x+'+b+')',f+'x^2('+a+'x-'+b+')'];st=(expr+'='+answer);prompt='کدام حاصل‌ضرب با عبارت داده‌شده برابر است؟';}
 if(type==='verify'){f=R(2,6);a=R(2,5);b=R(1,6);expr='-'+f*a+'x+'+f*b;answer='-'+f+'('+a+'x-'+b+')';wrong=['-'+f+'('+a+'x+'+b+')',f+'('+a+'x-'+b+')','-'+f+'('+a+'x-'+f*b+')'];st=(expr+'='+answer);prompt='کدام تجزیه با بسط‌کردن به عبارت اولیه برمی‌گردد؟';}
 wrong=wrong.filter(v=>v!==answer);let opts=[answer,...wrong];for(const extra of ['1','2','x','-x','3x','x^2']){if(opts.length>=4)break;if(!opts.includes(extra))opts.push(extra)}opts=shuf(opts.slice(0,4));return{type,expr,answer,opts,prompt,st};}
  /* سؤال‌های یک دور: همان نوع‌ها به ترتیب تصادفی */
  function newRound(types) { return shuf(types).map(function (t) { return make(t); }); }
  /* آیا گزینهٔ o جواب درست سؤال q است؟ */
  function isRight(q, o) { return o === q.answer; }
  return { TYPES: TYPES, KINDS: KINDS, goal: goal, make: make, newRound: newRound, isRight: isRight };
};
