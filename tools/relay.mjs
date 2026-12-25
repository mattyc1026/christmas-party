import {WebSocketServer} from 'ws';
let T={};const S=new Set();const seg=p=>p.split('/').filter(Boolean);let kc=0;
const get=p=>{let o=T;for(const k of seg(p)){if(o==null||typeof o!=='object')return null;o=o[k];}return o===undefined?null:o;};
const sv=v=>Array.isArray(v)&&v.length?v.map(sv):v&&typeof v==='object'?(v['.sv']?Date.now():Object.fromEntries(Object.entries(v).map(([k,x])=>[k,sv(x)]).filter(([,x])=>x!=null))):v;
const put=(p,v)=>{v=sv(v);if(v&&typeof v==='object'&&!Object.keys(v).length)v=null;const s=seg(p),l=s.pop();const st=[];let o=T;for(const k of s){if(o[k]==null||typeof o[k]!=='object')o[k]={};st.push([o,k]);o=o[k];}if(v==null)delete o[l];else o[l]=v;for(let i=st.length-1;i>=0;i--){const[a,k]=st[i];if(!Object.keys(a[k]).length)delete a[k];}};
const LAG=+process.env.LAG||40;const tell=(w,o)=>setTimeout(()=>w.readyState===1&&w.send(JSON.stringify(o)),LAG);
const fire=ps=>{for(const w of S)for(const[s,p,k]of w.subs){if(!ps.some(q=>(q+'/').startsWith(p+'/')||(p+'/').startsWith(q+'/')))continue;if(k==='on'){const v=JSON.stringify(get(p));if(w.last.get(s)!==v){w.last.set(s,v);tell(w,{s,v:JSON.parse(v)});}}else adds(w,s,p);}};
const adds=(w,s,p)=>{const v=get(p)||{};let seen=w.last.get(s);if(!seen)w.last.set(s,seen=new Set());for(const k of Object.keys(v))if(!seen.has(k)){seen.add(k);tell(w,{a:s,k,v:v[k]});}for(const k of seen)if(!(k in v))seen.delete(k);};
new WebSocketServer({port:8124}).on('connection',w=>{w.subs=[];w.last=new Map();w.drop=[];S.add(w);w.send(JSON.stringify({now:Date.now()}));
 w.on('message',m=>{const d=JSON.parse(m);let v=true,ch=[];if(d.o==='set'){put(d.p,d.v);ch=[d.p];}if(d.o==='upd'){for(const k in d.v){put(d.p+'/'+k,d.v[k]);ch.push(d.p+'/'+k);}}if(d.o==='push'){const k='k'+String(++kc).padStart(8,'0');put(d.p+'/'+k,d.v);ch=[d.p+'/'+k];}if(d.o==='get')v=get(d.p);if(d.o==='cas'){if(JSON.stringify(get(d.p))===JSON.stringify(d.c)){put(d.p,d.v);ch=[d.p];}else v=false;}
  if(d.o==='on'){w.subs.push([d.s,d.p,'on']);const x=JSON.stringify(get(d.p));w.last.set(d.s,x);tell(w,{s:d.s,v:JSON.parse(x)});}if(d.o==='add'){w.subs.push([d.s,d.p,'add']);adds(w,d.s,d.p);}if(d.o==='off')w.subs=w.subs.filter(x=>x[0]!==d.s);if(d.o==='drop')w.drop.push(d.p);
  if(ch.length)fire(ch);if(d.i)tell(w,{i:d.i,v});});
 w.on('close',()=>{S.delete(w);w.drop.forEach(p=>put(p,null));fire(w.drop);});});
