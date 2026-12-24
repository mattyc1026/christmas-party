// Runs one minigame: clock, input, live sync, computer players.
import {drawChar,drawItem,drawBig,COLOR,TEAM} from '../gfx.js';
import {sfx} from '../audio.js';
export const rngOf=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,PI2=Math.PI*2;
export const gauss=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(PI2*Math.random());
// what a TV shows while everyone plays on their own phone
function race(c){const X={};return{draw(g,t){const n=c.order.length;const mx=Math.max(5,...c.order.map(p=>c.scoreOf(p)));c.rr(20,130,960,840,50,'rgba(16,10,50,.55)');c.order.forEach((p,i)=>{const y=150+(i+.5)*(800/n),h=Math.min(150,760/n),q=c.pl[p],s=c.scoreOf(p);X[p]=(X[p]||0)+((s/mx)-(X[p]||0))*.08;const w=130+640*Math.max(0,X[p]);c.rr(110,y-h*.2,760,h*.42,h*.2,'rgba(255,255,255,.12)');c.rr(110,y-h*.2,w,h*.42,h*.2,q.color);c.chr(q.ch,Math.sin(t*9+i)>0?'hop':'idle',110+w-20,y+h*.42,h*1.02);c.txt(c.def.show?c.def.show(s):s,c.def.show?905:930,y,h*(c.def.show?.32:.4));});}};}
export class Run{
  constructor(o){Object.assign(this,o);// mg def players order me host() bots() at net cv onDone
    const c=this;c.type=c.mg.type;c.solo=c.mg.solo;c.isSolo=c.me&&c.me===c.solo;c.dur=c.def.dur;c.rng=rngOf(c.mg.seed);c.rnd=Math.random;c.R={};c.L={};c.dirty=new Set();c.sc=0;c.parts=[];c.pops=[];c.shk=0;c.done=false;c.t=-9;c.evs=[];c.keys={};
    c.pl={};c.order.forEach((p,i)=>{const side=c.mg.sides?c.mg.sides.findIndex(s=>s.includes(p)):i;const ch=c.players[p].ch;c.pl[p]={id:p,i,ch:(p===c.solo&&c.def.soloAs)||ch,n:c.players[p].n,side,color:c.type==='team'?TEAM[side]:COLOR[ch]};});
    c.group=c.solo?c.mg.sides[1]:c.order;const cs=c.def.ctl;c.stick=!!c.me&&(c.def.arena?!(c.isSolo&&cs?.solo===0):!!cs?.stick);c.btns=c.stick&&(c.isSolo?cs?.solo:cs?.btn)||null;c.finals={};c.botGoal={};
    c.g=c.cv.getContext('2d');c.resize();
    c.U=[c.net.on('m/'+c.mg.n,v=>{if(v)for(const p in v)if(!c.mine(p)||!c.L[p])c.R[p]=v[p];}),c.net.onAdd('e/'+c.mg.n,v=>{if(v.end){c.end=true;return;}if(c.G)c.G.ev?.(v);else c.evs.push(v);})];
    c.G=(!c.me&&!c.def.arena&&!c.def.tv&&c.type!=='solo')?race(c):c.def.make(c);c.evs.forEach(v=>c.G.ev?.(v));
    const pt=e=>[(e.clientX-c.ox)/c.k,(e.clientY-c.oy)/c.k];let pid=null;
    let bid=null;const stk=e=>{let dx=(e.clientX-c.jx)/c.jr,dy=(e.clientY-c.jy)/c.jr;const l=hyp(dx,dy);if(l>1){dx/=l;dy/=l;}c.joy=l<.12?[0,0]:[dx,dy];if(l>1.7){c.jx=e.clientX-dx*c.jr*1.7;c.jy=e.clientY-dy*c.jr*1.7;}};
    c.hd={pointerdown:e=>{e.preventDefault();if(c.t<0||c.done||!c.me)return;if(c.stick){if(c.btns&&hyp(e.clientX-c.bx,e.clientY-c.by)<c.br*1.45){bid=e.pointerId;c.bh=true;c.G.btn?.(1);}else if(pid==null){pid=e.pointerId;c.held=true;c.jx=e.clientX;c.jy=c.jz?Math.max(c.jz,e.clientY):e.clientY;c.joy=[0,0];}return;}pid=e.pointerId;const[x,y]=pt(e);c.px=c.sx=x;c.py=c.sy=y;c.st0=performance.now();c.held=true;c.G.dn?.(x,y);},
      pointermove:e=>{if(!c.held||e.pointerId!==pid)return;if(c.stick){stk(e);return;}const[x,y]=pt(e);c.G.mv?.(x,y,x-c.px,y-c.py);c.px=x;c.py=y;},
      pointerup:e=>{if(c.stick&&e.pointerId===bid){bid=null;c.bh=false;c.G.btn?.(0);return;}if(!c.held||e.pointerId!==pid)return;c.held=false;pid=null;if(c.stick){c.joy=null;c.home();return;}const[x,y]=pt(e);c.G.up?.(x,y,x-c.sx,y-c.sy,performance.now()-c.st0);}};c.hd.pointercancel=c.hd.pointerup;
    for(const k in c.hd)(k==='pointerdown'||k==='pointermove'?c.cv:window).addEventListener(k,c.hd[k],{passive:false});
    c.last=performance.now();c.lp=0;c.cd=9;const f=n=>{if(c.stopped)return;c.raf=requestAnimationFrame(f);c.frame(n);};c.raf=requestAnimationFrame(f);
    c.iv=setInterval(()=>{if(document.hidden)c.frame(performance.now());},250);
  }
  // computer skill: 1 easy, 2 medium, 3 hard
  lv(p){const q=this.players[p];return q.cpu?q.lv||2:2;}
  mine(p){return p===this.me||(this.host()&&this.bots().includes(p));}
  resize(){const c=this,r=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;c.dpr=r;c.W=W;c.H=H;c.cv.width=W*r;c.cv.height=H*r;const port=H>W;const top=port?Math.max(96,H*.13):Math.max(64,H*.1);const s=port?Math.min(W,H-top-(c.stick?170:40)):Math.min(H-top,W*.8);c.k=s/1000;c.ox=(W-s)/2;c.oy=top+(port?(H-top-s)*(c.stick?0:.2):0);c.port=port;const lo=H-c.oy-s;c.jr=port?cl(lo*.3,44,76):cl(H*.13,46,80);c.br=c.jr*.82;c.jz=port?c.oy+s+c.jr*.55:0;c.rx=port?(c.btns?W*.29:W*.5):Math.max(c.jr+26,c.ox*.5);c.ry=port?c.oy+s+lo*.5:H*.68;c.bx=port?W*.77:W-Math.max(c.br+26,c.ox*.5);c.by=c.ry;c.home();c.layout?.(c.ox,c.oy,s);}
  home(){this.jx=this.rx;this.jy=this.ry;}
  // the joystick sits under the action so thumbs never cover it
  pad(g){const c=this,d=c.dpr,r=c.jr;g.setTransform(d,0,0,d,0,0);const on=c.held&&c.joy;g.globalAlpha=on?.95:.72;c.circ(c.jx,c.jy,r,'rgba(20,12,56,.5)','rgba(255,255,255,.85)',4);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();for(const[q,w]of[[.9,0],[.74,.13],[.74,-.13]])g.lineTo(c.jx+Math.cos(a+w)*r*q,c.jy+Math.sin(a+w)*r*q);g.fill();}const x=c.jx+(on?c.joy[0]:0)*r*.72,y=c.jy+(on?c.joy[1]:0)*r*.72;c.circ(x,y+3,r*.46,'rgba(0,0,0,.35)');c.circ(x,y,r*.46,c.pl[c.me]?.color||'#ff4757','#fff',4);
    if(c.btns){g.globalAlpha=1;const p=c.bh?3:0;c.circ(c.bx,c.by+6,c.br,'#8f1020');c.circ(c.bx,c.by+p,c.br,c.G.ready&&!c.G.ready()?'#8a86a8':'#e0243a','#fff',4);c.txt(c.btns,c.bx,c.by+p+1,c.br*(c.btns.length>5?.42:.52),'#fff','center',null);}g.globalAlpha=1;}
  pub(p,o){this.L[p]=Object.assign(this.L[p]||{},o);this.dirty.add(p);}
  emit(o){this.net.push('e/'+this.mg.n,o);}
  st(p){return this.L[p]||this.R[p]||{};}
  scoreOf(p){return this.st(p).s||0;}
  add(n,x,y,txt){const c=this;c.sc+=n;c.pub(c.me,{s:Math.round(c.sc*10)/10});if(x!=null)c.pop(txt||(n>0?'+'+n:''+n),x,y,n>0?'#fff04a':'#ff6b6b');sfx(n>0?'good':'bad');if(n<0)c.shk=.25;}
  set(n){if(n!==this.sc){this.sc=n;this.pub(this.me,{s:Math.round(n*10)/10});}}
  pop(s,x,y,c='#fff'){this.pops.push({s,x,y,c,t:0});}
  burst(x,y,c=['#ffd24a','#ff5b5b','#7fd6ff','#fff'],n=12,v=420){for(let i=0;i<n;i++){const a=Math.random()*PI2,q=v*(.3+Math.random()*.7);this.parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-120,t:0,l:.5+Math.random()*.3,r:5+Math.random()*8,c:Array.isArray(c)?c[i%c.length]:c});}if(this.parts.length>160)this.parts.splice(0,this.parts.length-160);}
  frame(now){const c=this,dt=c.paused?0:Math.min(.05,(now-c.last)/1000);c.last=now;const t=(c.net.now()-c.at)/1000;c.t=t;
    if(t<0){const k=Math.ceil(-t);if(k<=3&&k!==c.cd){c.cd=k;c.hud.count(k);sfx('tick');}}else if(c.cd!==0){c.cd=0;c.hud.count(0);sfx('go');}
    if(!c.done&&!c.paused){if(t>=0){c.dt=dt;c.G.tick?.(dt,t);c.botTick(t,dt);if(t>=c.dur||c.end)c.finish();}}
    if(now-c.lp>95&&c.dirty.size){c.lp=now;const u={};for(const p of c.dirty)u[p]=c.L[p];c.dirty.clear();c.net.update('m/'+c.mg.n,u);}
    c.hud.time(Math.max(0,Math.ceil(c.dur-Math.max(0,t))));c.hud.scores(c);
    if(document.hidden)return;
    const g=c.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.cv.width,c.cv.height);let sx=0,sy=0;if(c.shk>0){c.shk-=dt;sx=(Math.random()-.5)*18;sy=(Math.random()-.5)*18;}
    g.setTransform(c.k*c.dpr,0,0,c.k*c.dpr,(c.ox+sx*c.k)*c.dpr,(c.oy+sy*c.k)*c.dpr);c.G.draw(g,Math.max(0,t),dt);
    for(let i=c.parts.length-1;i>=0;i--){const p=c.parts[i];p.t+=dt;if(p.t>p.l){c.parts.splice(i,1);continue;}p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,PI2);g.fill();}g.globalAlpha=1;
    for(let i=c.pops.length-1;i>=0;i--){const p=c.pops[i];p.t+=dt;if(p.t>.9){c.pops.splice(i,1);continue;}g.globalAlpha=cl((.9-p.t)*3,0,1);c.txt(p.s,p.x,p.y-p.t*110,64*(p.t<.12?.6+p.t*3.5:1),p.c);}g.globalAlpha=1;if(c.stick&&!c.done)c.pad(g);}
  botTick(t,dt){const c=this;if(!c.host())return;if(c.def.allAt){if(c.order.every(p=>c.scoreOf(p)>=c.def.allAt)){c.wt=(c.wt||0)+dt;if(c.wt>2.2&&!c.es){c.es=1;c.emit({end:1});}}else c.wt=0;}for(const b of c.bots()){if(b===c.me)continue;if(c.G.bot){const s=c.B=c.B||{};c.G.bot(b,s[b]=s[b]||{s:0,k:[.45,.75,1.1][c.lv(b)-1]+Math.random()*[.25,.5,.2][c.lv(b)-1]},t,dt);continue;}if(!c.def.bot)continue;
      const G=c.botGoal[b]??(c.botGoal[b]=Math.max(1,Math.round(Math.min(c.def.cap||1e9,gauss(c.def.bot[0]*(c.def.luck?1:[.6,1,1.3][c.lv(b)-1]),c.def.bot[1]*(c.lv(b)===2?1:.7))))));const v=Math.floor(G*cl(t/(c.dur-.6),0,1));if(v!==(c.L[b]?.s)&&(c.L[b]?.at||0)<t-.35){c.L[b]=c.L[b]||{};c.L[b].at=t;c.pub(b,{s:v});}}}
  finish(){const c=this;c.done=true;c.held=false;const out={};const F=p=>{let v=c.G.final?c.G.final(p):undefined;if(v===undefined)v=c.scoreOf(p);return Number.isFinite(v)?Math.round(v*10)/10:0;};
    if(c.G.hostScore){if(c.host())for(const p of c.order)out[p]=F(p);}else{if(c.me)out[c.me]=F(c.me);if(c.host())for(const b of c.bots())out[b]=F(b);}c.G.over?.();c.hud.count('Time!');sfx('stop');c.onDone(out);}
  stop(){const c=this;c.stopped=true;cancelAnimationFrame(c.raf);clearInterval(c.iv);c.U.forEach(u=>u&&u());for(const k in c.hd)(k==='pointerdown'||k==='pointermove'?c.cv:window).removeEventListener(k,c.hd[k]);c.g.setTransform(1,0,0,1,0,0);c.g.clearRect(0,0,c.cv.width,c.cv.height);}
  // drawing helpers in the 1000 x 1000 play space
  item(n,x,y,s,r,a,sx){drawItem(this.g,n,x,y,s,r,a,sx);}
  big(n,x,y,w,f){drawBig(this.g,n,x,y,w,f);}
  chr(id,pose,x,y,h,f,r,a){drawChar(this.g,id,pose,x,y,h,f,r,a);}
  txt(s,x,y,z=48,c='#fff',al='center',o='rgba(20,12,50,.85)'){const g=this.g;g.font=`${z}px Lilita One,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(o){g.lineWidth=z*.2;g.strokeStyle=o;g.strokeText(s,x,y);}g.fillStyle=c;g.fillText(s,x,y);}
  rr(x,y,w,h,r,f,s,lw=6){const g=this.g;g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke();}}
  circ(x,y,r,f,s,lw=6){const g=this.g;g.beginPath();g.arc(x,y,Math.max(0,r),0,PI2);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke();}}
  shade(x,y,r,a=.22){const g=this.g;g.fillStyle=`rgba(30,30,80,${a})`;g.beginPath();g.ellipse(x,y,r,r*.42,0,0,PI2);g.fill();}
  bar(x,y,w,h,k,f){this.rr(x,y,w,h,h/2,'rgba(20,14,50,.55)');if(k>.02)this.rr(x+4,y+4,Math.max(h-8,(w-8)*cl(k,0,1)),h-8,h/2-4,f);}
}
// Shared arena: each device moves its own players, everyone sees everyone.
export class Arena{
  constructor(c,o){const A=this;A.c=c;A.o=Object.assign({spd:290,acc:9,r:34,h:135},o);A.E={};const n=c.order.length;
    c.order.forEach((p,i)=>{const a=i/n*PI2-Math.PI/2;const s=o.spawn?o.spawn(p,i,n):[500+Math.cos(a)*270,520+Math.sin(a)*270];if(!s)return;A.E[p]={id:p,x:s[0],y:s[1],vx:0,vy:0,dx:0,dy:0,live:true,f:false,s:0,w:0,st:0,ph:Math.random()*6,lv:c.lv(p),sk:[.3,.7,1][c.lv(p)-1]+Math.random()*[.25,.3,.08][c.lv(p)-1]};});}
  get all(){return Object.values(this.E);}
  live(){return this.all.filter(e=>e.live);}
  tick(dt,t){const A=this,c=A.c,o=A.o;for(const e of A.all){const mine=c.mine(e.id);
      if(!mine){const r=c.R[e.id];if(r&&r.x!=null){if(e.rx!==r.x||e.ry!==r.y){const q=(t-(e.rt||0));if(e.rt&&q>.04&&q<.6){e.vx=(r.x-e.rx)/q;e.vy=(r.y-e.ry)/q;}else{e.vx=e.vy=0;}e.rx=r.x;e.ry=r.y;e.rt=t;}else if(t-e.rt>.25){e.vx=e.vy=0;}
          const k=1-Math.exp(-dt*12),tx=e.rx+e.vx*.06,ty=e.ry+e.vy*.06;e.x+=(tx-e.x)*k;e.y+=(ty-e.y)*k;if(r.d&&e.live){e.live=false;e.dt=t;A.fx(e);}e.s=r.s||0;e.cy=r.c;}
        A.anim(e,dt);continue;}
      if(!e.live)continue;let dx=0,dy=0;if(e.st>0)e.st-=dt;else if(e.id===c.me){if(c.held&&c.joy){dx=c.joy[0];dy=c.joy[1];}}
      else if(e.id!==c.me){e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=[.26,.1,.06][e.lv-1]+Math.random()*.12;const v=o.think?o.think(e,A,t):[0,0];const l=hyp(v[0],v[1])||1;const m=Math.min(1,l);e.dx=v[0]/l*m;e.dy=v[1]/l*m;}dx=e.dx;dy=e.dy;}if(o.drive&&e.st<=0)[dx,dy]=o.drive(e,dx,dy,dt);
      const sp=(o.speed?o.speed(e):o.spd)*(e.id!==c.me&&e.lv===1?.84:1);const k=1-Math.exp(-dt*o.acc);e.vx+=(dx*sp-e.vx)*k;e.vy+=(dy*sp-e.vy)*k;e.x+=e.vx*dt;e.y+=e.vy*dt;(o.bound||A.box)(e,A);o.each?.(e,A,dt,t);A.anim(e,dt);
      c.pub(e.id,{x:Math.round(e.x),y:Math.round(e.y),s:Math.round(e.s*10)/10,...(e.live?{}:{d:1}),...(e.cy!=null?{c:e.cy}:{})});}
    if(c.host()&&!A.ending){const L=A.live().filter(e=>e.id!==c.solo);if((c.def.last&&L.length<=1&&c.order.length>1)||(c.solo&&o.kill&&!L.length)){A.ending=1;setTimeout(()=>c.emit({end:1}),900);}}}
  anim(e,dt){const v=hyp(e.vx,e.vy);if(Math.abs(e.vx)>30)e.f=e.vx<0;e.w=v>40?e.w+dt*11:0;}
  box(e){e.x=cl(e.x,100,900);e.y=cl(e.y,150,890);}
  rink(e,R=395){const d=hyp(e.x-500,e.y-500);if(d>R){e.x=500+(e.x-500)/d*R;e.y=500+(e.y-500)/d*R;}}
  kill(e,t){if(!e.live)return;e.live=false;e.dt=t;e.s=this.c.def.last?t:e.s;this.fx(e);this.c.pub(e.id,{d:1,s:Math.round(e.s*10)/10});}
  fx(e){this.c.burst(e.x,e.y-40,['#fff','#bfe8ff','#ffd24a'],16);sfx('hit');if(e.id===this.c.me)this.c.shk=.4;}
  near(e,f){let b=null,d=1e9;for(const q of this.all)if(q!==e&&q.live&&(!f||f(q))){const k=hyp(q.x-e.x,q.y-e.y);if(k<d){d=k;b=q;}}return[b,d];}
  draw(g,t){const c=this.c,o=this.o;for(const e of this.all.slice().sort((a,b)=>a.y-b.y)){if(!e.live&&t-(e.dt||0)>.7)continue;const p=c.pl[e.id];const q=e.live?0:(t-e.dt)/.7;
      c.shade(e.x,e.y,o.r*1.1*(1-q));if(c.type==='team'||e.id===c.me){g.strokeStyle=p.color;g.lineWidth=7;g.beginPath();g.ellipse(e.x,e.y,o.r*1.25,o.r*.56,0,0,PI2);g.stroke();}
      const b=e.w?Math.abs(Math.sin(e.w))*16:0;const h=(o.hOf?o.hOf(e):o.h);const pose=!e.live?'lose':e.st>0?'lose':e.w&&Math.sin(e.w*2)>0?'hop':'idle';c.chr(p.ch,pose,e.x,e.y+8-b+(o.fall?q*60:-q*120),h*(1-q*.6),e.f,q*(o.fall?0:4)+(e.w?Math.sin(e.w)*.05:0),1-q*.8);o.deco?.(e,g,t);
      if(e.id===c.me&&e.live){g.fillStyle='#fff04a';g.beginPath();const y=e.y-h-6+Math.sin(t*6)*6;g.moveTo(e.x-15,y-20);g.lineTo(e.x+15,y-20);g.lineTo(e.x,y);g.fill();}}}
  input(){return{dn(){},mv(){},up(){}};}
}
