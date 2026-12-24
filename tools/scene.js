import {M,sph,cyl,cone,tor,cap,box,lathe,tube,shape,starShape,G,at,stripes,texM,canvasTex,mesh,PI,THREE,rnd,reseed,render} from './kit.js';
import {buildItem,buildBig} from './items.js';
import {B,NODES,IDS,IMG,GATES,setBoard} from '../src/board.js';import {buildChar} from './chars.js';
const WH=M('#fff',{r:.9}),SN=M('#eef4ff',{r:.95}),GOLD=M('#ffc02e',{r:.25,m:.7,env:1}),RED=M('#dc1f2e',{r:.4,cc:.4}),GRN=M('#1f9b4d',{r:.5}),BLK=M('#23222b',{r:.5}),WD=M('#7a4d2c',{r:.9}),WD2=M('#a9713f',{r:.85}),ROCK=M('#6b6f8c',{r:1}),PINES=['#1c5f45','#236e4b','#195240','#2a7a52'].map(c=>M(c,{r:.95}));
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
  if(t==='river'){for(const y of[-30,2,34]){g.lineWidth=13;g.beginPath();g.moveTo(-56,y);g.bezierCurveTo(-36,y-24,-20,y-24,0,y);g.bezierCurveTo(20,y+24,36,y+24,56,y);g.stroke();}}
  if(t==='cannon'){g.save();g.rotate(-.6);g.fillRect(-46,-20,86,40);g.restore();circ(-14,34,24);g.fillStyle='#5a49d6';circ(-14,34,9);g.fillStyle='#fff';circ(54,-46,13);}
  if(t==='spin'){for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,-40,54,-34);g.arc(0,0,64,-.56,.1);g.quadraticCurveTo(30,-8,0,0);g.fill();g.restore();}}
  if(t==='caramel'){g.beginPath();g.moveTo(-54,-34);g.lineTo(54,-34);g.lineTo(54,4);g.arc(41,4,13,0,PI);g.lineTo(28,-4);g.lineTo(20,-4);g.lineTo(20,34);g.arc(4,34,16,0,PI);g.lineTo(-12,-4);g.lineTo(-22,-4);g.lineTo(-22,14);g.arc(-38,14,16,0,PI);g.fill();}
  if(t==='slide'){line(13,[-52,-44],[-30,-44],[0,6],[30,36],[56,36]);line(9,[-52,-14],[-40,-14],[-12,34],[16,60],[56,60]);circ(-14,-44,14);}
  if(t==='bliz'){for(const[y,x]of[[-28,40],[2,58],[32,26]]){g.lineWidth=12;g.beginPath();g.moveTo(-58,y);g.lineTo(x-18,y);g.arc(x-18,y-15,15,PI/2,-PI*.9,true);g.stroke();}}
  if(t==='yeti'){circ(0,4,46);for(const d of[-1,1]){g.beginPath();g.moveTo(d*22,-34);g.lineTo(d*52,-62);g.lineTo(d*46,-14);g.fill();}g.fillStyle='#5a49d6';circ(-17,-4,9);circ(17,-4,9);g.fillRect(-22,20,44,14);g.fillStyle='#fff';g.fillRect(-16,18,9,13);g.fillRect(7,18,9,13);}
  if(t==='aurora'){for(const[o,a]of[[0,1],[1,.7],[2,.45]]){g.globalAlpha=a;g.lineWidth=13;g.beginPath();g.moveTo(-56,20-o*26);g.bezierCurveTo(-24,-16-o*26,8,46-o*26,56,2-o*26);g.stroke();}g.globalAlpha=1;for(const[x,y]of[[-34,46],[2,54],[36,42]])circ(x,y,6);}
  if(t==='shop'){g.fillRect(-44,-4,88,52);g.beginPath();g.moveTo(-54,-4);g.lineTo(-40,-46);g.lineTo(40,-46);g.lineTo(54,-4);g.fill();g.fillStyle='#e0243a';for(const x of[-36,0,36]){g.beginPath();g.moveTo(x-9,-46);g.lineTo(x+9,-46);g.lineTo(x+11,-4);g.lineTo(x-11,-4);g.fill();}g.fillStyle='#5a49d6';g.fillRect(-32,12,28,36);g.fillRect(8,12,26,18);}
  if(t==='house'){g.beginPath();g.moveTo(-58,-2);g.lineTo(0,-58);g.lineTo(58,-2);g.lineTo(42,-2);g.lineTo(42,50);g.lineTo(-42,50);g.lineTo(-42,-2);g.fill();g.fillStyle='#d9701c';g.font='bold 62px sans-serif';g.textAlign='center';g.fillText('?',0,40);}
  if(t==='king'){g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?26:62;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}g.closePath();g.lineWidth=12;g.stroke();g.fill();}
  if(t==='up'||t==='dn'){if(t==='dn')g.rotate(PI);g.lineWidth=17;for(const y of[-30,4,38]){g.beginPath();g.moveTo(-40,y+16);g.lineTo(0,y-20);g.lineTo(40,y+16);g.stroke();}}
  if(t==='lever'){g.fillRect(-44,26,88,24);line(15,[0,30],[30,-34]);circ(32,-40,18);line(9,[-52,-6],[-34,-30],[-10,-42]);g.beginPath();g.moveTo(-60,-18);g.lineTo(-38,4);g.lineTo(-62,10);g.fill();}
  if(t==='war'){for(const d of[-1,1]){g.save();g.rotate(d*PI/4);g.fillRect(-7,-62,14,86);g.fillRect(-24,18,48,12);g.fillRect(-7,28,14,30);g.restore();}}
  if(t==='fl'){g.beginPath();g.moveTo(0,-64);g.bezierCurveTo(14,-34,48,-14,44,20);g.bezierCurveTo(42,50,20,62,0,62);g.bezierCurveTo(-24,62,-44,46,-44,18);g.bezierCurveTo(-44,-4,-28,-14,-22,-34);g.bezierCurveTo(-12,-22,-8,-14,-4,-6);g.bezierCurveTo(6,-24,4,-44,0,-64);g.fill();g.fillStyle='#ff5a1c';g.beginPath();g.ellipse(2,34,17,23,0,0,7);g.fill();}
  if(t==='fr'){for(let i=0;i<3;i++){g.save();g.rotate(i*PI/3);line(12,[0,-58],[0,58]);line(9,[-18,-50],[0,-32],[18,-50]);line(9,[-18,50],[0,32],[18,50]);g.restore();}}
  if(t==='wet'){g.globalAlpha=.9;for(const[x,y,q,w]of[[-26,-18,40,26],[24,6,34,22],[-14,36,30,18]]){g.save();g.translate(x,y);g.rotate(q);g.fillRect(-w,-w*.7,w*2,w*1.4);g.restore();}g.globalAlpha=1;}
  if(t==='gey'){g.fillRect(-10,-20,20,66);for(const[x,y,q]of[[0,-34,26],[-26,-20,18],[26,-20,18]])circ(x,y,q);for(const d of[-1,1])line(9,[d*20,4],[d*30,34]);g.beginPath();g.ellipse(0,48,44,11,0,0,7);g.fill();}
  if(t==='poi'){for(let i=0;i<6;i++){g.save();g.rotate(i*PI/3);g.fillStyle=i%2?'#ff5a6a':'#ff2f45';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-30,-32,0,-66);g.quadraticCurveTo(30,-32,0,0);g.fill();g.restore();}g.fillStyle='#ffd34d';for(let i=0;i<5;i++)circ(Math.cos(i*1.257)*11,Math.sin(i*1.257)*11,7);}
  if(t==='bulb'){g.beginPath();g.moveTo(0,-62);g.bezierCurveTo(44,-34,40,14,16,30);g.lineTo(-16,30);g.bezierCurveTo(-40,14,-44,-34,0,-62);g.fill();g.fillRect(-17,34,34,24);g.fillStyle='#ffd34d';g.beginPath();g.moveTo(8,-38);g.lineTo(-16,-4);g.lineTo(-1,-4);g.lineTo(-8,22);g.lineTo(18,-14);g.lineTo(3,-14);g.fill();}
  if(t==='cane'){g.lineWidth=24;g.beginPath();g.moveTo(22,56);g.lineTo(22,-22);g.arc(-6,-22,28,0,PI,true);g.lineTo(-34,-6);g.stroke();g.strokeStyle='#e0243a';g.lineWidth=9;for(const[x,y]of[[22,42],[22,14],[22,-14]]){g.beginPath();g.moveTo(x-13,y+8);g.lineTo(x+13,y-8);g.stroke();}}
  if(t==='gift'||t==='wrap'){g.fillRect(-42,-14,84,62);g.fillRect(-50,-30,100,22);g.fillStyle=t==='gift'?'#e0243a':'#5a49d6';g.fillRect(-9,-30,18,78);g.strokeStyle='#fff';g.lineWidth=10;for(const d of[-1,1]){g.beginPath();g.ellipse(d*20,-44,18,12,d*.5,0,7);g.stroke();}if(t==='wrap'){g.fillStyle='#5a49d6';g.fillRect(-42,8,84,14);}}
  if(t==='lake'){line(10,[-56,-8],[-22,4],[-8,-24],[14,6],[56,-6]);line(8,[-8,-24],[-2,-54]);line(8,[14,6],[4,34],[18,54]);line(8,[-22,4],[-32,34]);}
  g.restore();}
export const TC={g:['#2cb45c','#16753a','#8ff0ab'],r:['#ee3f47','#9c1722','#ffb1ae'],k:['#2a1a33','#140a1b','#ff4b3e'],mini:['#ffb01f','#b26a00','#fff0b8'],king:['#ffc233','#b57a00','#fff6c9'],house:['#e8792a','#8f3d0a','#ffe0b8'],up:['#17b7a6','#0a6f66','#b6fff4'],dn:['#ff6a3d','#a5330d','#ffd6c4'],fl:['#ff5a1c','#8f2200','#ffd38a'],fr:['#4fb8ff','#1564a8','#e4f7ff'],war:['#7a2f8f','#46105a','#f0c4ff'],wet:['#1f6fd0','#0f3f86','#9fd4ff'],shop:['#2a7fe0','#124a94','#cfe6ff'],bulb:['#8a5bff','#4f22c4','#e3d6ff'],poi:['#1f8a4a','#0d5229','#b9f5cf'],cane:['#2a9be0','#12609a','#d3efff'],gift:['#ffb01f','#b26a00','#fff0b8']};
const EC=['#7566f0','#4231b0','#d6cfff'];
export function tile(n){const [c,sd,rim]=TC[n.t]||EC;const top=canvasTex(256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);const gr=g.createRadialGradient(100,90,10,128,128,140);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=gr;g.fillRect(0,0,256,256);g.lineWidth=11;g.strokeStyle=rim;g.beginPath();g.arc(128,128,112,0,7);g.stroke();icon(g,n.t);});
  const big=(n.t==='g'||n.t==='r')?1:1.13;const t=new THREE.Mesh(new THREE.CircleGeometry(.97*big,48),texM(top,{r:.3,cc:.8,env:.35}));t.rotation.x=-PI/2;t.position.y=.345;t.receiveShadow=true;
  return at(G(cyl(1.2*big,1.28*big,.16,M('#fdfeff',{r:.9}),[0,.08,0]),lathe([[0,.05],[1.03*big,.05],[1.06*big,.12],[1.06*big,.26],[.97*big,.34],[0,.34]],M(sd,{r:.35,cc:.7})),t),n.x,n.y||0,n.z);}
export const pine=(s,k=0,snow=true)=>{const m=PINES[k%4];return G(cyl(.16*s,.2*s,.6*s,WD,[0,.3*s,0]),[0,1,2,3].map(i=>{const r=(1-.21*i)*s,y=(.8+i*.52)*s;return G(mesh(new THREE.ConeGeometry(r,.95*s,14),m,[0,y,0],[0,i,0]),snow&&mesh(new THREE.ConeGeometry(r*.8,.5*s,14),SN,[0,y+.25*s,0],[0,i,0]));}));};
export const glow=(c,e=2)=>M(c,{e,ec:c,r:.4});
const WIN=M('#ffd98a',{e:1.7,ec:'#ff9d2e'});
export function house(w,h,d,wall,roof,o={}){const R=M(roof,{r:.7}),rh=w*.52,SN=o.snow||M('#eef4ff',{r:.95});return G(box(w,h,d,M(wall,{r:.9}),[0,h/2,0],[0,0,0],.05),
  shape(s=>{s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rh);s.closePath();},d-.04,M(wall,{r:.9}),[0,h-.02,0],[0,0,0],1,.01),
  [-1,1].map(q=>G(box(w*.8,.12,d+.45,R,[q*w*.285,h+rh*.44,0],[0,0,-q*Math.atan2(rh,w/2)],.03),box(w*.79,.17,d+.5,SN,[q*w*.29,h+rh*.44+.13,0],[0,0,-q*Math.atan2(rh,w/2)],.08))),
  [...Array(9)].map((_,i)=>sph(.075,glow(['#ff4a4a','#ffd24a','#56e07a','#5ab4ff'][i%4],1.6),[-w*.56+i*w*.14,h+rh*(1-Math.abs(i-4)/4)*.98-.12,d/2+.25])),
  box(w*.22,h*.62,.08,RED,[0,h*.31,d/2]),tor(w*.07,.035,GRN,[0,h*.42,d/2+.06]),[-1,1].map(q=>[box(w*.2,h*.32,.06,WIN,[q*w*.3,h*.52,d/2]),box(w*.24,.06,.12,WH,[q*w*.3,h*.34,d/2+.02])]),box(w*.2,h*.26,.06,WIN,[0,h+rh*.32,d/2]),
  [-1,1].map(q=>box(.06,h*.3,d*.3,WIN,[q*w/2,h*.52,0])),!o.nochim&&G(box(.32,.8,.32,M('#a5483b',{r:.9}),[w*.27,h+rh*.75,-d*.15]),box(.4,.12,.4,SN,[w*.27,h+rh*.75+.42,-d*.15])));}
export const lamp=()=>G(cyl(.05,.07,1.7,BLK,[0,.85,0]),box(.26,.34,.26,M('#ffdc92',{e:2.4,ec:'#ffa63a'}),[0,1.82,0]),cone(.26,.2,BLK,[0,2.1,0],[0,PI/4,0],1,4),tor(.13,.04,GRN,[0,1.5,.06]),sph(.05,RED,[0,1.38,.1]));
export const mound=(r,h,m=SN)=>sph(1,m,[0,0,0],[r,h,r]);
export const rock=(s,m=ROCK)=>{const x=new THREE.MeshStandardMaterial({color:'#767a99',roughness:1,flatShading:true});return G(mesh(new THREE.DodecahedronGeometry(s,0),x,[0,s*.4,0],[rnd()*3,rnd()*3,0]),sph(s*.75,SN,[0,s*.95,0],[1,.42,1]));};

// an empty saucer for spaces that change during play
export const plate=n=>at(G(cyl(1.2*1.13,1.28*1.13,.16,M('#fdfeff',{r:.9}),[0,.08,0])),n.x,n.y||0,n.z);
