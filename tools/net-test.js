// test only: same interface over a local websocket relay
let ws,base='',id=0,offs=0;const wait={},subs={},adds={};let ready;const oc=[];
const P=p=>base+(p?'/'+p:'');const send=o=>{const f=()=>{if(net.mute||ws.readyState!==1){pend.push(o);return;}ws.send(JSON.stringify(o));};ready.then(f);};const pend=[],live=new Map();
const call=o=>new Promise(r=>{const i=++id;wait[i]=r;send({...o,i});});
export const net={
  init(){const go=()=>{ready=new Promise(res=>{ws=new WebSocket('ws://'+location.hostname+':8124');ws.onopen=()=>{res();for(const o of live.values())ws.send(JSON.stringify(o));for(const o of pend.splice(0))if(o.o!=='on'&&o.o!=='add')ws.send(JSON.stringify(o));oc.forEach(c=>c(true));};ws.onclose=()=>{oc.forEach(c=>c(false));if(!net.dead)setTimeout(go,300);};ws.onmessage=m=>{if(net.mute)return;const d=JSON.parse(m.data);if(d.i){wait[d.i]?.(d.v);delete wait[d.i];}if(d.s)subs[d.s]?.(d.v);if(d.a)adds[d.a]?.(d.v,d.k);if(d.now)offs=d.now-Date.now();};});};go();},
  now:()=>Date.now()+offs,room(c){base='rooms/'+c;},
  set:(p,v)=>call({o:'set',p:P(p),v}),update:(p,v)=>call({o:'upd',p:P(p),v}),push:(p,v)=>call({o:'push',p:P(p),v}),remove:p=>call({o:'set',p:P(p),v:null}),get:p=>call({o:'get',p:P(p)}),
  on(p,cb){const s=++id;subs[s]=cb;{const o={o:'on',p:P(p),s};live.set(s,o);if(ws.readyState===1)send(o);}return()=>{delete subs[s];live.delete(s);send({o:'off',s});};},
  onAdd(p,cb){const s=++id;adds[s]=cb;{const o={o:'add',p:P(p),s};live.set(s,o);if(ws.readyState===1)send(o);}return()=>{delete adds[s];live.delete(s);send({o:'off',s});};},
  tx:async(p,fn)=>{for(let k=0;k<8;k++){const c=await call({o:'get',p:P(p)});const n=fn(c===undefined?null:c);if(n===undefined)return false;if(await call({o:'cas',p:P(p),c,v:n}))return true;}return false;},
  online(cb){oc.push(cb);if(ws&&ws.readyState===1)cb(true);return()=>{};},onDrop:p=>call({o:'drop',p:P(p)}),stamp:()=>({'.sv':1}),
  kicks:0,kick(){net.kicks++;net.mute=false;ws.onmessage=null;const c=ws.onclose;ws.onclose=null;ws.close();c?.();},
  _kill(){net.dead=true;ws.close();},_back(){net.dead=false;net.init();}
};
