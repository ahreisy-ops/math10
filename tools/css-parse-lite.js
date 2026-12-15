// minimal CSS splitter: returns top-level items with positions
function skipStr(s,i){const q=s[i];i++;while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;i++}return i+1}
function skipBlock(s,i){ // s[i]==='{' ; return index after matching }
  let d=0;
  for(;i<s.length;i++){const c=s[i];
    if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i+2)+1;continue}
    if(c==='"'||c==="'"){i=skipStr(s,i)-1;continue}
    if(c==='{')d++;else if(c==='}'){d--;if(d===0)return i+1}
  }return s.length}
function readPrelude(s,i){ // until { or ; at depth0 of ()[]
  let p=0;const st=i;
  for(;i<s.length;i++){const c=s[i];
    if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i+2)+1;continue}
    if(c==='"'||c==="'"){i=skipStr(s,i)-1;continue}
    if(c==='('||c==='[')p++;else if(c===')'||c===']')p--;
    else if(p===0&&(c==='{'||c===';'))return [st,i]
  }return [st,s.length]}
function items(s,from=0,to=s.length){
  const out=[];let i=from;
  while(i<to){
    // skip ws/comments
    const m=/^\s+/.exec(s.slice(i,to));if(m){i+=m[0].length;continue}
    if(s[i]==='/'&&s[i+1]==='*'){const e=s.indexOf('*/',i+2)+2;out.push({type:'comment',start:i,end:e});i=e;continue}
    const [ps,pe]=readPrelude(s,i);
    if(s[pe]===';'||pe>=s.length){out.push({type:'stmt',start:i,end:pe+1,prelude:s.slice(ps,pe)});i=pe+1;continue}
    const be=skipBlock(s,pe);
    const prelude=s.slice(ps,pe);
    const it={start:i,end:be,pstart:ps,pend:pe,prelude,bodyStart:pe+1,bodyEnd:be-1};
    if(prelude.trim()[0]==='@'){it.type='at';it.name=/^@([\w-]+)/.exec(prelude.trim())[1];
      if(['media','supports','container'].includes(it.name))it.children=items(s,pe+1,be-1)}
    else it.type='rule';
    out.push(it);i=be;
  }return out}
function splitSel(sel){const out=[];let p=0,st=0;
  for(let i=0;i<sel.length;i++){const c=sel[i];
    if(c==='"'||c==="'"){i=skipStr(sel,i)-1;continue}
    if(c==='('||c==='[')p++;else if(c===')'||c===']')p--;
    else if(c===','&&p===0){out.push(sel.slice(st,i));st=i+1}}
  out.push(sel.slice(st));return out}
module.exports={items,splitSel};
