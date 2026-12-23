import {M,sph,cyl,cone,tor,cap,box,lathe,tube,shape,starShape,G,at,stripes,texM,canvasTex,mesh,PI,THREE,rnd,reseed,render} from './kit.js';
import {buildItem,buildBig} from './items.js';
import {NODES,IDS,IMG,TRACK_Z,GATES} from '../src/board.js';
const WH=M('#fff',{r:.9}),SN=M('#eef4ff',{r:.95}),GOLD=M('#ffc02e',{r:.25,m:.7,env:1}),RED=M('#dc1f2e',{r:.4,cc:.4}),GRN=M('#1f9b4d',{r:.5}),BLK=M('#23222b',{r:.5}),WD=M('#7a4d2c',{r:.9}),WD2=M('#a9713f',{r:.85}),ROCK=M('#6b6f8c',{r:1}),PINES=['#1c5f45','#236e4b','#195240','#2a7a52'].map(c=>M(c,{r:.95}));
const W=52,H=52,TX=80; // ground size, texture px per unit
const N=id=>NODES[id];
// icons drawn on the tiles
function icon(g,t){g.save();g.translate(128,128);g.lineCap=g.lineJoin='round';g.fillStyle=g.strokeStyle='#fff';
  const line=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke();};const circ=(x,y,r,f=1)=>{g.beginPath();g.arc(x,y,r,0,7);f?g.fill():g.stroke();};
  if(t==='g'||t==='r'){circ(0,8,46);g.fillRect(-13,-54,26,18);g.lineWidth=7;circ(0,-60,9,0);g.strokeStyle=t==='g'?'#1f9d50':'#d9252f';line(15,[-24,8],[24,8]);if(t==='g')line(15,[0,-16],[0,32]);}
  if(t==='k'){g.fillStyle='#ff4b3e';g.beginPath();g.moveTo(-40,-2);g.quadraticCurveTo(-40,-24,0,-24);g.quadraticCurveTo(40,-24,40,-2);g.quadraticCurveTo(38,44,0,66);g.quadraticCurveTo(-38,44,-40,-2);g.fill();for(const d of[-1,1]){g.beginPath();g.moveTo(d*14,-20);g.quadraticCurveTo(d*70,-26,d*48,-82);g.quadraticCurveTo(d*100,-20,d*36,8);g.fill();g.save();g.fillStyle='#1b1020';g.beginPath();g.moveTo(d*8,12);g.lineTo(d*32,-2);g.lineTo(d*27,20);g.fill();g.beginPath();g.moveTo(d*12,36);g.lineTo(d*22,36);g.lineTo(d*16,52);g.fill();g.restore();}}
  if(t==='mini'){for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2+PI/4);g.beginPath();g.moveTo(0,0);g.lineTo(-24,-58);g.lineTo(24,-58);g.fill();g.restore();}g.fillStyle='#ffb01f';circ(0,0,20);g.fillStyle='#fff';circ(0,0,11);}
  if(t==='train'){g.fillRect(-46,-16,58,40);g.fillRect(6,-46,42,70);g.fillRect(-40,-42,16,28);g.fillStyle='#5a49d6';g.fillRect(16,-36,22,22);g.fillStyle='#fff';circ(-30,36,13);circ(-2,36,13);circ(32,36,13);}
  if(t==='thief'){circ(0,14,38);g.fillRect(-15,-36,30,22);line(9,[-24,-44],[24,-44]);g.fillStyle='#5a49d6';g.font='bold 52px sans-serif';g.textAlign='center';g.fillText('?',0,32);}
  if(t==='sleigh'){g.beginPath();g.moveTo(-44,-26);g.quadraticCurveTo(-34,8,-10,4);g.quadraticCurveTo(14,2,24,-30);g.lineTo(46,-34);g.quadraticCurveTo(48,20,20,22);g.lineTo(-26,22);g.quadraticCurveTo(-50,18,-44,-26);g.fill();line(9,[-46,42],[36,42],[50,30]);line(8,[-18,22],[-18,42]);line(8,[18,22],[18,42]);}
  if(t==='slope'){g.beginPath();g.moveTo(-60,44);g.lineTo(-12,-48);g.lineTo(12,-10);g.lineTo(26,-30);g.lineTo(60,44);g.fill();g.fillStyle='#5a49d6';circ(4,22,17);}
  if(t==='wheel'){for(let i=0;i<8;i++){g.fillStyle=i%2?'#fff':'#ffd34d';g.beginPath();g.moveTo(0,0);g.arc(0,0,54,i*PI/4,i*PI/4+PI/4);g.fill();}g.fillStyle='#d9252f';circ(0,0,13);}
  if(t==='globe'){g.lineWidth=9;circ(0,-8,42,0);g.fillRect(-38,34,76,20);for(let i=0;i<3;i++){g.save();g.translate(0,-8);g.rotate(i*PI/3);line(7,[0,-24],[0,24]);g.restore();}}
  if(t==='tree'){for(let i=0;i<3;i++){g.beginPath();g.moveTo(0,-62+i*24);g.lineTo(30+i*9,-14+i*24);g.lineTo(-30-i*9,-14+i*24);g.fill();}g.fillRect(-9,34,18,20);}
  if(t==='lake'){line(10,[-56,-8],[-22,4],[-8,-24],[14,6],[56,-6]);line(8,[-8,-24],[-2,-54]);line(8,[14,6],[4,34],[18,54]);line(8,[-22,4],[-32,34]);}
  g.restore();}
const TC={g:['#2cb45c','#16753a','#8ff0ab'],r:['#ee3f47','#9c1722','#ffb1ae'],k:['#2a1a33','#140a1b','#ff4b3e'],mini:['#ffb01f','#b26a00','#fff0b8']};
const EC=['#7566f0','#4231b0','#d6cfff'];
function tile(n){const [c,sd,rim]=TC[n.t]||EC;const top=canvasTex(256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);const gr=g.createRadialGradient(100,90,10,128,128,140);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=gr;g.fillRect(0,0,256,256);g.lineWidth=11;g.strokeStyle=rim;g.beginPath();g.arc(128,128,112,0,7);g.stroke();icon(g,n.t);});
  const big=(n.t==='g'||n.t==='r')?1:1.13;const t=new THREE.Mesh(new THREE.CircleGeometry(.97*big,48),texM(top,{r:.3,cc:.8,env:.35}));t.rotation.x=-PI/2;t.position.y=.345;t.receiveShadow=true;
  return at(G(cyl(1.2*big,1.28*big,.16,M('#fdfeff',{r:.9}),[0,.08,0]),lathe([[0,.05],[1.03*big,.05],[1.06*big,.12],[1.06*big,.26],[.97*big,.34],[0,.34]],M(sd,{r:.35,cc:.7})),t),n.x,0,n.z);}
export const pine=(s,k=0,snow=true)=>{const m=PINES[k%4];return G(cyl(.16*s,.2*s,.6*s,WD,[0,.3*s,0]),[0,1,2,3].map(i=>{const r=(1-.21*i)*s,y=(.8+i*.52)*s;return G(mesh(new THREE.ConeGeometry(r,.95*s,14),m,[0,y,0],[0,i,0]),snow&&mesh(new THREE.ConeGeometry(r*.8,.5*s,14),SN,[0,y+.25*s,0],[0,i,0]));}));};
const glow=(c,e=2)=>M(c,{e,ec:c,r:.4});
const WIN=M('#ffd98a',{e:1.7,ec:'#ff9d2e'});
export function house(w,h,d,wall,roof,o={}){const R=M(roof,{r:.7}),rh=w*.52;return G(box(w,h,d,M(wall,{r:.9}),[0,h/2,0],[0,0,0],.05),
  shape(s=>{s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rh);s.closePath();},d-.04,M(wall,{r:.9}),[0,h-.02,0],[0,0,0],1,.01),
  [-1,1].map(q=>G(box(w*.8,.12,d+.45,R,[q*w*.285,h+rh*.44,0],[0,0,-q*Math.atan2(rh,w/2)],.03),box(w*.79,.17,d+.5,SN,[q*w*.29,h+rh*.44+.13,0],[0,0,-q*Math.atan2(rh,w/2)],.08))),
  [...Array(9)].map((_,i)=>sph(.075,glow(['#ff4a4a','#ffd24a','#56e07a','#5ab4ff'][i%4],1.6),[-w*.56+i*w*.14,h+rh*(1-Math.abs(i-4)/4)*.98-.12,d/2+.25])),
  box(w*.22,h*.62,.08,RED,[0,h*.31,d/2]),tor(w*.07,.035,GRN,[0,h*.42,d/2+.06]),[-1,1].map(q=>[box(w*.2,h*.32,.06,WIN,[q*w*.3,h*.52,d/2]),box(w*.24,.06,.12,WH,[q*w*.3,h*.34,d/2+.02])]),box(w*.2,h*.26,.06,WIN,[0,h+rh*.32,d/2]),
  [-1,1].map(q=>box(.06,h*.3,d*.3,WIN,[q*w/2,h*.52,0])),!o.nochim&&G(box(.32,.8,.32,M('#a5483b',{r:.9}),[w*.27,h+rh*.75,-d*.15]),box(.4,.12,.4,SN,[w*.27,h+rh*.75+.42,-d*.15])));}
export const lamp=()=>G(cyl(.05,.07,1.7,BLK,[0,.85,0]),box(.26,.34,.26,M('#ffdc92',{e:2.4,ec:'#ffa63a'}),[0,1.82,0]),cone(.26,.2,BLK,[0,2.1,0],[0,PI/4,0],1,4),tor(.13,.04,GRN,[0,1.5,.06]),sph(.05,RED,[0,1.38,.1]));
export const mound=(r,h,m=SN)=>sph(1,m,[0,0,0],[r,h,r]);
const rock=(s,m=ROCK)=>{const x=new THREE.MeshStandardMaterial({color:'#767a99',roughness:1,flatShading:true});return G(mesh(new THREE.DodecahedronGeometry(s,0),x,[0,s*.4,0],[rnd()*3,rnd()*3,0]),sph(s*.75,SN,[0,s*.95,0],[1,.42,1]));};
export function buildBoard(){
  reseed(11);const S=new THREE.Scene();const put=(o,x,z,ry=0,s=1,y=0)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.multiplyScalar(s);S.add(o);return o;};
  const edges=[];NODES.forEach(n=>n.next.forEach(q=>edges.push([n,N(q)])));
  const dPath=(x,z)=>{let b=99;for(const[a,c]of edges){const vx=c.x-a.x,vz=c.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz)));b=Math.min(b,Math.hypot(x-a.x-vx*t,z-a.z-vz*t));}return b;};
  const LK={x:10,z:7.05,a:4.5,b:2.25};const inLake=(x,z,p=0)=>((x-LK.x)/(LK.a+p))**2+((z-LK.z)/(LK.b+p))**2<1;
  // painted ground
  const gt=canvasTex(W*TX,H*TX,(g,w,h)=>{const X=x=>(x+W/2)*TX,Z=z=>(z+H/2)*TX;g.fillStyle='#eaf1ff';g.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){const r=(1+rnd()*4)*TX,x=rnd()*w,y=rnd()*h;const q=g.createRadialGradient(x,y,0,x,y,r);const c=rnd()<.5?'255,255,255':'205,220,250';q.addColorStop(0,`rgba(${c},.35)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);}
    g.lineCap='round';const st=(w0,c)=>{g.strokeStyle=c;g.lineWidth=w0*TX;for(const[a,b]of edges){g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z));g.stroke();}};
    g.filter='blur(14px)';st(2.35,'#b9c6ea');g.filter='none';st(1.72,'#a98d78');st(1.5,'#d8bfa5');
    g.save();for(const[a,b]of edges){const L=Math.hypot(b.x-a.x,b.z-a.z),n=L*26|0;for(let i=0;i<n;i++){const t=rnd(),o=(rnd()-.5)*1.36,ux=(b.x-a.x)/L,uz=(b.z-a.z)/L;g.fillStyle=['#c9ab8d','#e8d4bd','#bf9f82','#f0e2d2'][rnd()*4|0];g.globalAlpha=.75;g.beginPath();g.ellipse(X(a.x+ux*L*t-uz*o),Z(a.z+uz*L*t+ux*o),(.07+rnd()*.1)*TX,(.05+rnd()*.07)*TX,rnd()*3,0,7);g.fill();}}g.restore();
    for(const[a,b]of edges){const m=[(a.x+b.x)/2,(a.z+b.z)/2],an=Math.atan2(b.z-a.z,b.x-a.x);g.save();g.translate(X(m[0]),Z(m[1]));g.rotate(an);g.strokeStyle='#fff';g.lineWidth=.15*TX;g.lineJoin='round';g.shadowColor='rgba(90,50,30,.5)';g.shadowBlur=6;for(const o of[-.14,.14]){g.beginPath();g.moveTo((o-.1)*TX,-.25*TX);g.lineTo((o+.1)*TX,0);g.lineTo((o-.1)*TX,.25*TX);g.stroke();}g.restore();}
  });
  const pg=new THREE.PlaneGeometry(W,H,208,208);pg.rotateX(-PI/2);const ps=pg.attributes.position;for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i);const d=Math.min(dPath(x,z),Math.abs(z-TRACK_Z)+.3);const k=Math.max(0,Math.min(1,(d-1.5)/2.2));let y=k*(.28+.32*Math.sin(x*.55+1)*Math.cos(z*.48)+.14*Math.sin(x*1.7)*Math.sin(z*1.4));if(inLake(x,z,.9))y=Math.min(y,.02);if(inLake(x,z,.15))y=-.3;ps.setY(i,y);}pg.computeVertexNormals();
  const gm=new THREE.MeshPhysicalMaterial({map:gt,roughness:.95,envMapIntensity:.4});const ground=new THREE.Mesh(pg,gm);ground.receiveShadow=true;S.add(ground);
  // frozen lake
  const it=canvasTex(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#8fd6f7');q.addColorStop(.5,'#c9f1ff');q.addColorStop(1,'#74c3ee');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.strokeStyle=`rgba(255,255,255,${.35+rnd()*.5})`;g.lineWidth=1+rnd()*4;g.beginPath();let x=rnd()*w,y=rnd()*h,a=rnd()*6;g.moveTo(x,y);for(let k=0;k<6;k++){a+=(rnd()-.5)*1.2;x+=Math.cos(a)*50;y+=Math.sin(a)*40;g.lineTo(x,y);}g.stroke();}});
  const lk=new THREE.Mesh(new THREE.CircleGeometry(1,72),texM(it,{r:.08,cc:1,env:1.1}));lk.rotation.x=-PI/2;lk.scale.set(LK.a+.3,LK.b+.3,1);lk.position.set(LK.x,.03,LK.z);lk.receiveShadow=true;S.add(lk);
  for(let i=0;i<46;i++){const a=i/46*PI*2;const x=LK.x+Math.cos(a)*(LK.a+.35),z=LK.z+Math.sin(a)*(LK.b+.32);if(dPath(x,z)<1.15)continue;put(mound(.42+rnd()*.25,.26+rnd()*.1),x,z);}
  NODES.forEach(n=>S.add(tile(n)));
  // railway
  for(let x=-26;x<26;x+=.62)put(box(.24,.1,1.5,WD,[0,.09,0]),x,TRACK_Z);for(const d of[-.48,.48])S.add(box(54,.1,.09,M('#aab0c6',{m:.85,r:.25}),[0,.19,TRACK_Z+d]));
  // giant tree
  {const t=G(cyl(.55,.75,1.4,WD,[0,.7,0]));for(let i=0;i<6;i++){const r=3.15-i*.5,y=1.9+i*1.12;t.add(mesh(new THREE.ConeGeometry(r,2.0,22),PINES[i%4],[0,y,0],[0,i*.4,0]),mesh(new THREE.ConeGeometry(r*.74,.95,22),SN,[0,y+.56,0],[0,i*.4,0]));
     const n=20-i*2;for(let k=0;k<n;k++){const a=k/n*PI*2+i*.5,rr=r*.93,yy=y-.86;t.add(k%3?sph(.1,glow(['#ffdb6e','#ff5b5b','#6fd0ff','#ffdb6e'][k%4],2.6),[Math.cos(a)*rr,yy,Math.sin(a)*rr]):sph(.22,M(['#e0182a','#ffb81c','#2573e8','#c03be0'][(k/3+i)%4|0],{r:.1,cc:1,m:.2,env:1.1}),[Math.cos(a)*rr*.95,yy+.02,Math.sin(a)*rr*.95]));}}
   const st=buildItem('star');st.scale.setScalar(1.25);st.position.y=8.3;t.add(st);put(t,2.3,-2.1,0,.92);const L=new THREE.PointLight('#ffcf7a',40,12,1.8);L.position.set(2.3,2.2,2.2);S.add(L);
   [['gift_red',-.3,.9],['gift_blue',1.0,1.5],['gift_gold',3.0,1.45],['gift_purple',4.5,.7],['gift_green',2.0,1.6]].forEach(([k,x,z],i)=>put(buildItem(k),x,z-.1,i,.62));}
  // workshop
  {const w=G(house(4.6,2.3,3,'#b5533f','#1f7a49',{}),at(house(2.2,1.6,2.2,'#c9774a','#c02634',{nochim:1}),3.0,0,.5),at(house(1.9,2.9,1.9,'#a54a3a','#c02634',{nochim:1}),-2.7,0,.2),box(1.9,.5,.14,M('#7a2f1e'),[0,2.15,1.62],[0,0,0],.08),cyl(.3,.34,1.2,M('#8f3b30'),[1.2,4.1,-.6]));
   const sg=canvasTex(512,128,g=>{g.fillStyle='#7a2418';g.fillRect(0,0,512,128);g.fillStyle='#ffe9b0';g.font='bold 78px Georgia,serif';g.textAlign='center';g.fillText('WORKSHOP',256,92);});const p=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.5),texM(sg,{e:.35}));p.position.set(0,2.15,1.71);w.add(p);put(w,-3.6,-7.4,.04,.94);const L=new THREE.PointLight('#ffb05a',26,8,1.8);L.position.set(-3.6,1.6,-4.4);S.add(L);}
  // village
  [[-11.2,7.0,.1,2,1.25,1.7,'#d6a26a','#c02634'],[-7.6,7.3,-.1,1.7,1.15,1.6,'#8fb3d9','#6b3fa0'],[-4.2,7.2,.05,1.8,1.3,1.6,'#e3b7a0','#1f7a49'],[3.6,18.6,-.12,2.3,1.4,1.8,'#d6a26a','#1f7a49'],[-3.8,18.8,.1,2.2,1.3,1.8,'#e6c9a8','#c02634'],[9,18.6,-.05,2.2,1.5,1.8,'#9fc0dd','#c02634'],[-9.6,18.4,.12,2.3,1.4,1.8,'#c98a8a','#2c5fae'],[14.4,17.7,-.2,2.1,1.3,1.7,'#e3b7a0','#6b3fa0'],[-15.2,17.6,.2,2.2,1.3,1.7,'#d6a26a','#1f7a49']].forEach(([x,z,r,w,h,d,a,b],i)=>{put(house(w,h,d,a,b),x,z,r);if(i<9){const L=new THREE.PointLight('#ffb45e',9,5,1.8);L.position.set(x,1,z+1.8);S.add(L);}});
  // mountain and slope
  {const mt=(x,z,r,h)=>{const g=new THREE.ConeGeometry(r,h,11,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1-(p.getY(i)/h+.5);p.setX(i,p.getX(i)+(rnd()-.5)*r*.16*k);p.setZ(i,p.getZ(i)+(rnd()-.5)*r*.16*k);}const col=[];for(let i=0;i<p.count;i++){const k=p.getY(i)/h+.5+(rnd()-.5)*.24;const c=new THREE.Color(k>.42?'#f3f8ff':k>.25?'#a6b2d6':'#7f8bb4');col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const n=g.toNonIndexed();n.computeVertexNormals();S.add(mesh(n,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),[x,h/2-.4,z]));};
   mt(-15,-20.2,5.2,8);mt(-20.5,-17.5,5,6.6);mt(-9.5,-20.6,4,5.2);mt(-23,-11,3.4,4.4);mt(1,-22.5,4.4,4.6);mt(9,-23,5,5);mt(18,-22,5,5.6);
   for(const[x,z,s]of[[-13.2,-16.4,1.1],[-16.8,-14.6,.8],[-11.2,-16.4,.7]])put(buildItem('snowball'),x,z,1,s*1.2);}
  // krampus hollow
  {const DK=M('#3c3448',{r:1});const fl=(s)=>mesh(new THREE.DodecahedronGeometry(s,0),new THREE.MeshStandardMaterial({color:'#4a4258',roughness:1,flatShading:true}),[0,0,0],[rnd()*3,rnd()*3,rnd()*3]);
   const c=G();for(let i=0;i<13;i++){const a=i/12*PI;c.add(at(fl(.78+rnd()*.3),Math.cos(a)*1.75,Math.sin(a)*1.75+.2,-.2+rnd()*.3));}for(let i=0;i<9;i++)c.add(at(fl(1),(rnd()-.5)*3.6,.6+rnd()*1.2,-1.1));c.add(...[sph(1.5,M('#14080f',{r:1}),[0,.9,-.6],[1,1,.6]),[-1,1].map(d=>sph(.16,glow('#ff5a2a',4),[d*.36,1.2,.4],[1.3,.7,.5])),[-1,1].map(d=>[...Array(12)].map((_,i)=>{const t=i/11;return sph(.26*(1-t)+.04,M('#cdb99a',{r:.5}),[d*(1.0+Math.sin(t*2.6)*1.0),2.3+t*1.7,.1]);}))].flat(9));
   put(c,14.9,-10.3,-.12,1.02);const L=new THREE.PointLight('#ff4420',60,9,1.7);L.position.set(14.9,1.5,-8.4);S.add(L);
   const dead=()=>{const b=M('#3a2c33',{r:1});const g=G(cyl(.08,.2,1.7,b,[0,.85,0]));for(let i=0;i<6;i++){const a=rnd()*6.28,y=.9+rnd()*.8;g.add(tube([[0,y,0],[Math.cos(a)*.35,y+.35,Math.sin(a)*.35],[Math.cos(a)*.75,y+.5+rnd()*.35,Math.sin(a)*.75]],.045,b));}return g;};
   [[17.8,-9.3],[17.2,-6.6],[13.1,-13.2],[21.9,-13],[22.3,-6.4],[20.6,-15.6],[14.9,-18]].forEach(([x,z])=>put(dead(),x,z,rnd()*6,.9+rnd()*.4));}
  // landmarks beside special spaces
  const by=(id,o,dx,dz,ry=0,s=1)=>put(o,N(id).x+dx,N(id).z+dz,ry,s);const M0=IDS.main;
  by(M0[5],G(box(2.4,.16,1.2,WD2,[0,.1,0]),[-1,1].map(d=>cyl(.07,.07,1.5,RED,[d*1.0,.9,-.4])),box(2.7,.12,1.5,M('#1f7a49'),[0,1.7,-.1],[.18,0,0]),box(2.7,.12,1.45,SN,[0,1.8,-.1],[.18,0,0],.05),box(1.4,.36,.4,WD,[0,.35,-.3])),3.4,.4,-.3);
  by(M0[26],G(box(2.4,.16,1.2,WD2,[0,.1,0]),[-1,1].map(d=>cyl(.07,.07,1.5,RED,[d*1.0,.9,-.4])),box(2.7,.12,1.5,M('#1f7a49'),[0,1.7,-.1],[.18,0,0]),box(2.7,.12,1.45,SN,[0,1.8,-.1],[.18,0,0],.05),box(1.4,.36,.4,WD,[0,.35,-.3])),-3.0,1.2,.4);
  put(G(cyl(1.5,1.6,.14,M('#d81f2e'),[0,.07,0]),tor(1.3,.07,WH,[0,.16,0],[PI/2,0,0])),9.4,-12.1);put(buildBig('sleigh'),9.5,-12.1,.3,.78).position.y=.15;
  put(buildBig('globe'),3.9,7.5,0,.8);
  {const w=G([-1,1].map(d=>cap(.1,2.2,RED,[d*.62,1.0,-.1],[0,0,d*.32])),cyl(1.22,1.22,.2,GOLD,[0,2.0,0],[PI/2,0,0]));const cs=['#d81f2e','#1f9d50','#ffc233','#2b7be6','#8748d6','#ff7a1c','#1f9d50','#d81f2e','#2b7be6','#ffc233'];cs.forEach((c,i)=>{const m=mesh(new THREE.CircleGeometry(1.1,12,i*PI/5,PI/5),M(c,{r:.35,cc:.5}),[0,2.0,.112]);w.add(m);const a=i*PI/5;w.add(sph(.075,glow('#ffe9a8',2),[Math.cos(a)*1.17,2+Math.sin(a)*1.17,.12]));});w.add(sph(.18,GOLD,[0,2,.15]),cone(.12,.4,M('#fff'),[0,3.25,.15],[PI,0,0]));by(M0[32],w,-.2,3.7,0,.95);}
  {const d=G(mound(1.5,1.2),sph(.62,BLK,[0,.32,1.15],[1,1,.4]),at(buildItem('bag'),1.2,.1,.8,0,.4,0,.55),at(buildItem('ornbox'),-1.25,.1,.9,0,-.3,0,.6));put(d,20.8,2.3);}
  by(M0[24],G(box(1.7,.12,.12,WD,[0,.05,0]),at(buildItem('drum'),-.5,0,0,0,0,0,.7),at(buildItem('robot'),.55,0,0,0,0,0,.7)),-2.7,-.4,.4);
  by(IDS.tree[6],G(at(buildItem('teddy'),-.45,0,0,0,.2,0,.75),at(buildItem('car'),.6,0,.2,0,-.4,0,.6)),.6,-2.0);
  // candy cane forest
  for(const[x,z,s]of[[21.6,-1.4,1.5],[23,3.4,1.3],[12.7,2.5,1.0],[20.2,6.4,1.3],[22.6,7.2,1.1],[22.9,-3.6,1.2]])put(G(at(buildItem('cane'),0,0,0,0,0,0,1.35*s),mound(.4,.2)),x,z,(rnd()-.5)*1.2);
  // lamps, snowmen, small things
  [[4.3,12.2],[-4.4,12.3],[-1.9,9.0-1.6],[-13.4,2.7],[-14.2,-3.2],[5.3,-7.2],[9.9,-4.5],[-13.8,-9.0],[-12.2,10.6],[13.5,9.9],[-6.1,-.4]].forEach(([x,z],i)=>{put(lamp(),x,z);const L=new THREE.PointLight('#ffb65c',8,4.6,1.8);L.position.set(x,1.7,z+.5);S.add(L);});
  put(buildItem('minisnow'),-13.8,7.4,.4,1.1);put(buildItem('minisnow'),6.6,17,-.3,1.1);put(buildItem('minisnow'),19.4,9,-.4,1);
  for(const g of GATES){const n=N(g.to);put(G([-1,1].map(d=>mound(.5,.3))),n.x,n.z);}
  // evergreens fill the rest, kept clear of anything they could hide
  const taken=[[2.3,-2.1,4],[-3.6,-7.4,4.6],[14.9,-10.3,3.3],[-11.2,7,1.9],[-7.6,7.3,1.7],[-4.2,7.2,1.8],[3.6,18.6,2],[-3.8,18.8,2],[9,18.6,2],[-9.6,18.4,2],[14.4,17.7,2],[-15.2,17.6,2],[9.4,-12.1,2.2],[3.9,7.5,1.3],[-15,-20.2,5.6],[-20.5,-17.5,5.2],[-9.5,-20.6,4.2],[-23,-11,3.4],[1,-22.5,4.4],[9,-23,5],[18,-22,5],[N(M0[5]).x+3.4,N(M0[5]).z+.4,2],[N(M0[26]).x-3,N(M0[26]).z+1.2,2],[N(M0[32]).x,N(M0[32]).z+3.7,1.8],[20.8,2.3,1.9],[N(M0[24]).x-2.7,N(M0[24]).z-.4,1.5],[0,16.6,1.6]];
  const dots=[];let tries=0;while(dots.length<235&&tries++<9000){const x=(rnd()-.5)*49,z=-24+rnd()*47,out=Math.hypot(x/19,z/16)>1.08;const s=out?.75+rnd()*.65:.45+rnd()*.35;if(Math.abs(z-TRACK_Z)<1.2+s||inLake(x,z,1))continue;
    let ok=dPath(x,z)>1.35+s*.8;for(let q=0;ok&&q<=3*s;q+=.4)if(dPath(x,z-q*.95)<1.0+.5*s*(1-q/(3.2*s)))ok=false;
    for(const[a,b,r]of taken)if(Math.hypot(x-a,z-b)<r+s*.5||(z>b&&z<b+r+2.2*s&&Math.abs(x-a)<r))ok=false;for(const d of dots)if(Math.hypot(d[0]-x,d[1]-z)<(d[2]+s)*.72)ok=false;if(!ok)continue;dots.push([x,z,s]);put(rnd()<.06?rock(.5*s):pine(s,dots.length),x,z,rnd()*6);}
  // string lights along the lower path
  const cols=['#ff5252','#ffd24a','#5be38a','#62b8ff'];for(let i=29;i<38;i++){const a=N(M0[i%34]),b=N(M0[(i+1)%34]);const o=[1.65,1.65],q=(n,m)=>{const d=Math.hypot(b.x-a.x,b.z-a.z);return[n.x-(b.z-a.z)/d*-m,n.z+(b.x-a.x)/d*-m];};const p=q(a,-1.75),r=q(b,-1.75);if(p[1]<12)continue;put(cap(.05,1.1,WD,[0,.55,0]),p[0],p[1]);const pts=[0,.25,.5,.75,1].map(t=>[p[0]+(r[0]-p[0])*t,1.12-.35*Math.sin(t*PI),p[1]+(r[1]-p[1])*t]);S.add(tube(pts,.02,BLK));for(let k=0;k<7;k++){const t=(k+.5)/7;S.add(sph(.085,glow(cols[k%4],2.6),[p[0]+(r[0]-p[0])*t,1.04-.35*Math.sin(t*PI),p[1]+(r[1]-p[1])*t]));}}
  return S;}
export function boardCam(){const h=IMG.h/IMG.S,w=IMG.w/IMG.S;const cam=new THREE.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,140);const el=IMG.el,d=60;
  // image center in world: py=h/2 -> z offset
  const zc=(IMG.h/2-IMG.cy)/(IMG.S*Math.sin(el)),xc=(IMG.w/2-IMG.cx)/IMG.S;cam.position.set(xc,Math.sin(el)*d,zc+Math.cos(el)*d);cam.lookAt(xc,0,zc);cam.updateMatrixWorld();return cam;}
export const renderBoard=(passes,scale=1)=>render(buildBoard(),boardCam(),IMG.w*scale|0,IMG.h*scale|0,{passes,size:27,center:[0,0,-1],shadow:4096,sun:[-.75,.8,.5],sunC:'#ffb58a',sunI:1.6,sky:'#6f8dff',skyI:1.35,envI:.22,fill:.18,exp:.8,sat:1.2,soft:.05});
