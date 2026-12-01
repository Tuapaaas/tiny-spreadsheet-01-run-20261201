import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const isE=v=>v?.e,U={e:'#VALUE!'},A={e:'#N/A'},D={e:'#DIV/0!'},N={e:'#NUM!'},P={e:'#REF!'},Q={e:'#NAME?'};
const R=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const ref=v=>{const[p,q]=v.replaceAll('$','').split(':'),a=at(p),b=q?at(q):a;return q?[1,a[0],a[1],b[0],b[1]]:[0,a[0],a[1],a[0],a[1]]};
function parse(s,F,get){
 const t=[];let m,i=0;R.lastIndex=0;
 while(R.lastIndex<s.length){
  if(!s.slice(R.lastIndex).trim())break;
  if(!(m=R.exec(s)))throw 0;
  t.push(m[1]?['l',+m[1]]:m[2]?['l',m[2].slice(1,-1)]:m[3]?ref(m[3]):m[4]?['w',m[4].toUpperCase()]:['o',m[5]]);
 }
 const is=v=>t[i]?.[0]==='o'&&t[i][1]===v;
 const bin=(n,o)=>()=>{let a=n();while(t[i]?.[0]==='o'&&o.includes(t[i][1])){const l=a,op=t[i++][1],r=n();a=()=>B(op,l(),r())}return a};
 const prim=()=>{
  const x=t[i++];
  if(x[0]==='l')return()=>x[1];
  if(x[0]==='w'){
   if(is('(')){i++;const a=[];if(!is(')'))while(a.push(cmp()),is(','))i++;i++;const g=F[x[1]];return()=>g?g(a):Q}
   return()=>x[1]==='TRUE'?true:x[1]==='FALSE'?false:Q;
  }
  if(x[0]!=='o'){const f=()=>x[0]?U:get(x[1],x[2]);f.q=x;return f}
  const e=cmp();i++;return e;
 };
 const un=()=>{if(is('-')||is('+')){const o=t[i++][1],e=un();return()=>{const v=e();if(o==='+')return v;const x=toN(v);return isE(x)?x:-x||0}}return prim()};
 const pc=()=>{let a=un();while(is('%')){i++;const e=a;a=()=>{const v=toN(e());return isE(v)?v:v/100}}return a};
 const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'<=<>=');
 const y=cmp();if(t[i])throw 0;return y;
}
const EP=Date.UTC(1899,11,30);
const toN=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?+v:(t=>{const p=t.at(-1)==='%',u=(p?t.slice(0,-1):t).trim();return!u||u!=+u?U:p?+u/100:+u})(v.trim());
const toT=v=>typeof v=='string'?v:typeof v=='number'?+v.toPrecision(15)+'':v===null?'':isE(v)?v:v?'TRUE':'FALSE';
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:({TRUE:1,FALSE:0}[v.toUpperCase()]??U);
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{
 a??=[0,'',false][rk(b)];
 b??=[0,'',false][rk(a)];
 const x=rk(a),y=rk(b);
 if(x!==y)return x<y?-1:1;
 if(x===1){a=a.toLowerCase();b=b.toLowerCase()}
 return a<b?-1:a>b?1:0;
};
const fin=x=>isFinite(x)?x:N;
const CM={'=':o=>o===0,'<>':o=>o!==0,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
const B=(op,a,b)=>{
 if(op==='&'){const s=toT(a),t=toT(b);return isE(s)?s:isE(t)?t:s+t}
 if(CM[op])return isE(a)?a:isE(b)?b:CM[op](ord(a,b));
 const x=toN(a),y=toN(b);if(isE(x))return x;if(isE(y))return y;
 if(op==='/')return y?fin(x/y):D;
 if(op==='^'){const p=x**y;return x===0&&y===0?N:x===0&&y<0?D:p!==p?N:fin(p)}
 return fin(op==='+'?x+y:op==='-'?x-y:x*y);
};
function workbook(text){
 const cells={},ol=[];
 for(const line of text.trim().split('\n')){
  const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,f:ref};
  if(s[0]==='='){x.s=s.slice(1);ol.push(x)}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:isNaN(+s)?s:+s;
  cells[r*32+c]=x;
 }
 const get=(c,r)=>{
  const x=cells[r*32+c];
  if(!x)return null;
  if(!x.a)return x.v;
  if(x.b)return{e:'#CIRC!'};
  if(!('v'in x))x.b=1,x.v=x.a()??0,x.b=0;
  return x.v;
 };
 function*cellsOf(q){for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)yield get(c,r)}
 const nums=a=>{const o=[];for(const n of a)for(const v of n.q?cellsOf(n.q):[toN(n())]){if(isE(v))return v;if(typeof v=='number')o.push(v)}return o};
 const look=(v,l,t)=>{let f=-1,k=-1;for(const x of l){k++;if(x==null||isE(x)||typeof x!=typeof v)continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
 const side=(a,l)=>{const t=toT(a[0]());if(isE(t))return t;const n=a[1]?W(a[1]):1;return isE(n)?n:n<0?U:l?t.slice(0,n):t.slice(t.length-n)};
 const part=(a,k)=>{const n=W(a[0]);if(isE(n))return n;if(n<61|n>2958465)return N;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const W=n=>{const v=toN(n());return isE(v)?v:Math.trunc(v)};
 const sm=(a,d)=>{const x=nums(a);if(isE(x))return x;if(d&&!x.length)return D;return fin(x.reduce((s,v)=>s+v,0)/(d?x.length:1))};
 const ex=(a,h)=>{const x=nums(a);if(isE(x))return x;return x.length?(h?Math.max(...x):Math.min(...x)):0};
 const F={
  SUM:sm,
  AVERAGE:a=>sm(a,1),
  MIN:ex,
  MAX:a=>ex(a,1),
  COUNT:a=>{let n=0;for(const x of a){const q=x.q;if(q){for(const v of cellsOf(q))if(typeof v=='number')n++}else{const v=x();if(typeof v!=='object'&&!isE(toN(v)))n++}}return n},
  IF:a=>{const c=toB(a[0]());return isE(c)?c:c?a[1]():a[2]?a[2]():false},
  VLOOKUP:a=>{
   const v=a[0]();if(isE(v))return v;if(v==null)return A;
   const q=a[1].q;if(!q)return U;
   const c=W(a[2]);if(isE(c))return c;
   const ap=a[3]?toB(a[3]()):true;if(isE(ap))return ap;
   if(c<1)return U;if(c>q[3]-q[1]+1)return P;
   const k=look(v,cellsOf([0,q[1],q[2],q[1],q[4]]),+ap);
   return k<0?A:get(q[1]+c-1,q[2]+k);
  },
  INDEX:a=>{
   const q=a[0].q;if(!q)return U;
   let r=W(a[1]);if(isE(r))return r;
   let c=1;
   if(a[2]){c=W(a[2]);if(isE(c))return c}
   else if(q[2]===q[4]&&q[3]>q[1])c=r,r=1;
   if(r<1||c<1)return U;
   if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return P;
   return get(q[1]+c-1,q[2]+r-1);
  },
  MATCH:a=>{
   const v=a[0]();if(isE(v))return v;if(v==null)return A;
   const q=a[1].q;if(!q)return U;
   let t=1;
   if(a[2]){t=W(a[2]);if(isE(t))return t;t=Math.sign(t)}
   if(q[2]-q[4]&&q[1]-q[3])return A;
   const k=look(v,cellsOf(q),t);
   return k<0?A:k+1;
  },
  CONCAT:a=>{let s='';for(const n of a){const q=n.q;for(const v of q?cellsOf(q):[n()]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),
  RIGHT:a=>side(a,0),
  LEN:a=>{const t=toT(a[0]());return isE(t)?t:t.length},
  DATE:a=>{
   const[y,m,d]=a.map(W),e=[y,m,d].find(isE);
   if(e)return e;
   if(y<1900|y>9999)return N;
   const s=(Date.UTC(y,m-1,d)-EP)/864e5;
   return s<61|s>2958465?N:s;
  },
  YEAR:a=>part(a,0),
  MONTH:a=>part(a,1),
  DAY:a=>part(a,2),
 };
 ol.forEach(x=>x.a=parse(x.s,F,get));
 const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):v||0;
 return ol.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
 const d=O+'/'+id;
 fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(d+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
