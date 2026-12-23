import {cl} from './core.js';import {sfx,bell,N} from '../audio.js';import {IM} from '../gfx.js';
// Granny Mow-Down: ride a reindeer down a four lane track and flatten Granny before the finish line
const LX=[215,405,595,785],VG=560,GAP0=2650,TF=27,LOW={log:1,coal:1},PY=235;export const BASE=TF;
const X=['g0','g1','gw','gl','m0','m1','mj'];
export const granny=c=>{
  const spr=(n,x,y,h,r=0,al=1)=>{const im=IM.chase;if(!im?.complete||!im.naturalWidth)return;const g=c.g,w=h*.96;g.save();g.globalAlpha*=al;g.translate(x,y);if(r)g.rotate(r);g.drawImage(im,X.indexOf(n)*240,0,240,250,-w/2,-h*.94,w,h);g.restore();};
  const R=[],F=GAP0+VG*TF;let w=820,prev=0;
  while(w<F-250){const p=c.rng(),k=(w/F),row={w,o:[null,null,null,null]};
    if(p<.15&&prev!==1){row.o=row.o.map(()=>({k:'log'}));prev=1;}
    else{prev=0;const n=c.rng()<.35+k*.3?3:c.rng()<.75?2:1;const L=[0,1,2,3].sort(()=>c.rng()-.5);L.slice(0,n).forEach(i=>{const q=c.rng();row.o[i]={k:q<.3?'pine':q<.5?'minisnow':q<.64?'wall':q<.86?'log':'coal'};});const f=L.slice(n);if(c.rng()<.66){const q=c.rng();row.o[f[Math.floor(c.rng()*f.length)]]={k:q<.56?'pad':q<.9?'cane':'star',up:1};}}
    R.push(row);w+=355+c.rng()*95;}
  let P=0,lane=1,x=LX[1],z=0,vz=0,boost=0,stun=0,rush=0,run=0,G=GAP0,gl=2,gx=LX[2],gh=0,think=0,done=0,tc=0,best=0,sx=0,sy=0,sw=0,shown=0,v=0;
  const jump=()=>{if(z<=0&&!done){vz=1050;z=.1;sfx('hop');}};const go=d=>{const n=cl(lane+d,0,3);if(n!==lane){lane=n;sfx('card');}};
  return{state:()=>({P,G,lane,z,gl,R,x,done,boost,LX}),
  dn(a,b){sx=a;sy=b;sw=0;},mv(a,b){const dx=a-sx,dy=b-sy;if(Math.abs(dx)>85&&Math.abs(dx)>Math.abs(dy)){go(Math.sign(dx));sx=a;sy=b;sw=1;}else if(dy<-85&&!sw){jump();sx=a;sy=b;sw=1;}},up(a,b,dx,dy,ms){if(!sw&&Math.hypot(dx,dy)<50&&ms<450)jump();sw=0;},
  tick(dt,t){if(!c.me)return;run+=dt;
    G=GAP0+VG*Math.min(t,TF+.6);think-=dt;
    if(!done){boost*=Math.exp(-dt*.95);if(boost<2)boost=0;stun=Math.max(0,stun-dt);rush=Math.max(0,rush-dt);v=(568+Math.min(rush>0?470:400,boost+(rush>0?240:0)))*(stun>0?1-.62*Math.min(1,stun/.95):1);P+=v*dt;x+=(LX[lane]-x)*Math.min(1,dt*17);if(z>0){z+=vz*dt;vz-=3100*dt;if(z<=0){z=0;}}
      for(const q of R){const d=q.w-P;if(d<-90||d>60)continue;for(let i=0;i<4;i++){const o=q.o[i];if(!o||o.h||Math.abs(LX[i]-x)>74)continue;
          if(o.up){if(d<34){o.h=t;if(o.k==='star'){rush=2.3;sfx('star');c.pop('Unstoppable!',x,PY+120,'#fff04a');}else{boost+=o.k==='pad'?330:235;sfx(o.k==='pad'?'whoosh':'good');c.pop(o.k==='pad'?'Boost!':'Speed up!',x,PY+120,'#8dffb0');}c.burst(x,PY,undefined,12);}}
          else if(d<30&&d>-34&&!(LOW[o.k]&&z>34)){o.h=t;if(rush>0){c.burst(x,PY+30,'#fff',14);sfx('hit');}else{stun=.95;boost*=.25;c.shk=.35;c.burst(x,PY+30,['#fff','#cfe3ff'],14);sfx('hit');}}}}
      // Granny weaves around things, and away from you when you are on her tail
      const gap=G-P;if(think<=0){think=gap<520?.85:.45;const nx=R.find(q=>q.w>G+20&&q.w<G+480);const ok=[0,1,2,3].filter(i=>Math.abs(i-gl)<=1&&(!nx||!nx.o[i]||nx.o[i].up||LOW[nx.o[i].k]));const pick=ok.filter(i=>gap>520||i!==lane);const L=pick.length?pick:ok;if(L.length&&(gap<520||!L.includes(gl)||c.rnd()<.3))gl=L[Math.floor(c.rnd()*L.length)];}
      gx+=(LX[gl]-gx)*Math.min(1,dt*8);const on=R.find(q=>Math.abs(q.w-G)<85&&q.o[gl]&&LOW[q.o[gl].k]);gh+=((on?70:0)-gh)*Math.min(1,dt*14);
      if(gap<=86){if(Math.abs(gx-x)<92&&t<TF){done=1;tc=t;c.set(Math.round(100+(TF-t)*10));c.shk=.6;c.burst(gx,PY+90,undefined,34,700);sfx('hit');sfx('star');[76,79,84].forEach((n,i)=>setTimeout(()=>bell(N(n)),i*110));c.pop('Mowed down!',500,520,'#fff04a');}else P=G-86;}
      else{const s=cl(Math.floor(99*(1-(gap-86)/GAP0)),0,99);if(s!==shown){shown=s;c.sc=s;c.pub(c.me,{s});}}
    }else{P+=520*dt;x+=(LX[lane]-x)*Math.min(1,dt*17);if(z>0){z+=vz*dt;vz-=3100*dt;if(z<0)z=0;}}},
  // computer players: skill decides if and when they catch her
  bot(p,s,t){const l=c.lv(p);if(s.T==null){const ok=Math.random()<[.3,.68,.93][l-1];s.T=ok?[23,20,16.5][l-1]+Math.random()*[3.5,5.5,5][l-1]:99;s.m=ok?99:55+Math.random()*40;s.n=0;}if(t<s.n)return;s.n=t+.35;const q=t>=s.T?Math.round(100+(TF-s.T)*10):Math.floor(Math.min(s.m,s.m*t/Math.min(s.T,TF)));if(q!==s.s){s.s=q;c.pub(p,{s:q});}},
  final(p){return c.scoreOf(p);},
  draw(g,t){const Y=q=>PY+(q-P),T0=-c.oy/c.k,B0=Math.max(1000,(c.H-c.oy)/c.k),H0=B0-T0,wr=(k,n,gap)=>T0+((k*gap-P-T0)%(n*gap)+n*gap)%(n*gap)-gap;g.save();
    g.fillStyle='#c3cce6';g.fillRect(-c.ox/c.k-2,T0,c.W/c.k+4,H0);c.rr(105,T0,790,H0,0,'#cdd9f3');c.rr(120,T0,760,H0,0,'#e6eefd');const nd=Math.ceil(H0/160)+2,ns=Math.ceil(H0/190)+2;g.fillStyle='#b4c5ea';for(let i=1;i<4;i++)for(let k=0;k<nd;k++){const y=wr(k,nd,160);g.fillRect(120+i*190-5,y,10,84);}
    for(let k=0;k<ns;k++){const y=wr(k,ns,190);c.item(k%2?'cane':'pine',52,y,150);c.item(k%2?'pine':'cane',948,y+60,150);}
    const f=Y(F);if(f<B0+140){for(let i=0;i<20;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#1c1440':'#fff';g.fillRect(120+i*38,f+j*30,38,30);}c.rr(120,f-120,760,74,20,'#e0243a','#fff',7);c.txt('Finish',500,f-82,56);}
    if(v>800&&!done){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=6;for(let i=0;i<10;i++){const y=((i*137-P*1.7)%1200+1200)%1200,a=130+(i*271)%740;g.beginPath();g.moveTo(a,y);g.lineTo(a,y+90);g.stroke();}}
    const me=()=>{const hop=Math.sin(run*17),b=done||stun>0?0:Math.abs(hop)*10,y=PY-z*.62-b;c.shade(x,PY+4,70*(1-Math.min(.5,z/400)),.3);if(rush>0){g.globalAlpha=.45+.2*Math.sin(t*30);c.circ(x,y-80,118,['#ffe14a','#7dffa8','#8fe6ff'][Math.floor(t*12)%3]);g.globalAlpha=1;}const til=(LX[lane]-x)*-.0022+(stun>0?Math.sin(t*50)*.07:0);c.chr(c.me?c.pl[c.me].ch:'elf',stun>0?'lose':done||z>0||boost>120?'win':'idle',x,y-104,176,false,til);spr(z>0?'mj':hop>0?'m0':'m1',x,y+6,205,til);};
    const gy=Y(G);let drew=0,gd=0;const gran=()=>{gd=1;if(done){const u=t-tc;if(u<1.6)spr('gl',gx+u*(gx>500?-260:260),PY+80-Math.sin(Math.min(1,u/1.1)*Math.PI)*330+(u>1.1?(u-1.1)*900:0),205,u*11);return;}if(gy>B0+200)return;c.shade(gx,gy+4,58,.3);const won=t>=TF;spr(won?'gw':Math.sin(run*20)>0?'g0':'g1',gx,gy+4-gh-Math.abs(Math.sin(run*20))*9,190,Math.sin(run*10)*.05);};
    for(const q of R){const y=Y(q.w);if(y<-160)continue;if(y>B0+90)break;if(done&&t-tc>.15)continue;if(!drew&&y>PY){me();drew=1;}if(!gd&&y>gy){gran();}for(let i=0;i<4;i++){const o=q.o[i];if(!o)continue;const a=LX[i];if(o.k==='pad'){g.globalAlpha=o.h?.35:1;c.rr(a-72,y-52,144,112,22,'#19b35a','#fff',7);g.strokeStyle='#fff04a';g.lineWidth=15;g.lineJoin='round';for(const e of[-22,16]){g.beginPath();g.moveTo(a-36,y+e-10);g.lineTo(a,y+e+16);g.lineTo(a+36,y+e-10);g.stroke();}g.globalAlpha=1;}else if(o.up){if(!o.h){const b=Math.sin(t*6+q.w)*7;c.shade(a,y+8,40);c.circ(a,y-46+b,62,'rgba(255,240,120,.4)');c.item(o.k,a,y-46+b,112);}}else{const u=o.h?t-o.h:0;if(u>.5)continue;c.shade(a,y+6,66*(1-u*2));c.item(o.k,a+u*(i<2?-500:500),y-(o.k==='log'?34:o.k==='coal'?46:62)-u*300,o.k==='log'?180:o.k==='coal'?130:176,u*9,1-u*2);}}}
    if(!gd)gran();if(!drew)me();
    if(!done&&t<TF){const m=Math.max(0,Math.round((G-P-86)/12));if(gy>B0-20){const y=B0-96+Math.sin(t*7)*8;c.circ(gx,y-14,62,'rgba(27,17,69,.8)','#ffd34d',6);spr('g0',gx,y+38,104);g.fillStyle='#ffd34d';g.beginPath();g.moveTo(gx-20,y+52);g.lineTo(gx+20,y+52);g.lineTo(gx,y+78);g.fill();}c.txt(m+'m',gx,Math.min(gy-215,B0-198),48,'#ffd34d');}
    g.restore();if(!done&&t>=TF)c.txt('Granny got away!',500,560,84,'#ff8a8a');else if(done&&t-tc>1.1)c.txt('Mowed down in '+tc.toFixed(1)+'s',500,560,68,'#fff04a');}};};
