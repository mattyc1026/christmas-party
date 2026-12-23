// Board layouts shared by the rules, the art baking and the client.
// World units: x right, z toward the viewer, y up. Every board comes in two sizes: small (8 turns) and large (key ends in L).
export const BOARDS=[['north','North Pole Village'],['candy','Gingerbread Valley'],['ice','Frozen Palace']];
export const SCALE=1.42;
const DEF={
 north:{closed:['shop','lane'],track:9.55,tree:[2.3,-2.1],
  paths:{
   main:[[0,14.2],[6.5,14.8],[12.5,13.6],[16.6,9.8],[17,4.5],[15.2,-0.5],[12.4,-5.2],[8.2,-9.6],[2.5,-11.9],[-3.5,-13.4],[-10,-14],[-15.4,-11.6],[-17.6,-6.5],[-16.4,-1.2],[-15.2,4],[-16.8,9],[-12.6,13.2],[-6.4,14.6]],
   tree:[[15.2,-0.5],[11.2,-0.6],[8,1],[5,3.6],[0.4,4.9],[-4.4,4],[-8,1.4],[-11.6,0.2],[-16.4,-1.2]],
   hollow:[[15.2,-0.5],[18.8,-4.2],[20,-9.2],[17.4,-13.6],[12.4,-15.6],[7,-15.2],[2.5,-11.9]],
   lake:[[6.5,14.8],[9.6,11.2],[10.6,7.6],[8.6,4.4],[5,3.6]],
   shop:[[-3.5,-13.4],[-7.6,-10.4],[-10.4,-6.8],[-9.4,-2.6],[-8,1.4]],
   lane:[[0.4,4.9],[0,8],[0,11.2],[0,14.2]]},
  // exact hand placed small version
  n:{main:34,tree:9,hollow:7,lake:3,shop:4,lane:2},
  T:{main:'g g r g g train g r g thief g k g g sleigh r g g slope g r slope g g mini g train r g g k g wheel g',tree:'g r g globe tree g mini r g',hollow:'g k g g r k g',lake:'g lake g',shop:'g g g g',lane:'g g'},
  stars:[['main',4],['main',12],['main',17],['main',22],['main',28],['tree',2],['tree',5],['hollow',3],['shop',2],['lake',2]],
  // the large version adds a ridge trail across the middle
  big:{paths:{ridge:[[8.2,-9.6],[4.6,-7.6],[0,-7.4],[-3.2,-9.4],[-7.6,-10.4]]},
   spec:[['train',15.4,11.8],['train',-15.2,3.4],['thief',15.9,1.6],['k',13.6,-3.6],['sleigh',5.4,-10.8],['slope',-6.4,-13.9],['slope',-15.4,-11.6],['mini',-17,-3.4],['k',-13.2,12.8],['wheel',-5.2,14.6],['globe',5,3.6],['tree',0.4,4.9],['mini',-6,3],['k',19.6,-6.6],['k',9,-15.6],['lake',10.6,7.4],['thief',-15.7,6.6],['wheel',12.4,-15.6],['mini',2,-7.4],['sleigh',-17.6,-7.4],['k',-1.4,-7.9],['k',10.5,14.2]]}},
 candy:{closed:['shop','lane'],river:2.6,
  paths:{
   main:[[-12,14.2],[-4,14.9],[4,14.3],[11.5,14],[17.2,11.4],[16.9,7.6],[12.2,6.2],[6,6.8],[0,6.9],[-6,5.7],[-9.2,2.2],[-6.4,-1.3],[0,-1.9],[6.4,-1.5],[12.6,-1.9],[17.2,-4.6],[17.6,-9.6],[13,-12.9],[6,-12.4],[-1,-13],[-8,-13.3],[-14.2,-11.8],[-17.6,-7],[-17.2,-1],[-17.8,5],[-17,10.8]],
   river:[[7.2,6.7],[6.9,4.2],[7,1.2],[7.4,-1.5]],
   hollow:[[11.4,-1.8],[11.2,-4.6],[8.6,-7.4],[5.4,-9.2],[2.6,-12.6]],
   shop:[[-5.4,-1.5],[-7.2,-4.6],[-8.6,-8.4],[-8,-13.3]],
   lane:[[-17.3,0.4],[-13.9,2.8],[-13.2,6.6],[-13,10.4],[-12,14.2]]},
  spec:[['caramel',1.6,14.6],['mini',17,7.6],['k',0,6.9],['spin',-9.2,2.2],['river',6.9,4.2],['thief',16.4,-3.8],['wheel',17.4,-10.2],['k',9.6,-12.5],['caramel',-3.6,-13],['mini',-14.2,-11.8],['cannon',-17.5,-5.2],['k',8.6,-7.2],['k',-17.4,8.2],['globe',12.4,13.8]],
  big:{paths:{hill:[[-14.2,-11.8],[-12.6,-8.2],[-13,-4.2],[-17.2,-1]]},spec:[['caramel',13.6,6.2],['river',7,1.2],['spin',12.6,-12.9],['cannon',4.6,6.8],['k',-13,-5.6],['mini',-1.6,-1.9],['thief',-8.4,14.6],['wheel',-17.7,3.8],['globe',-10.6,-12.7]]}},
 ice:{closed:['shop','lane'],
  paths:{
   main:[[11,13.8],[4,14.7],[-3.5,13.6],[-9.5,14.9],[-15.5,12.6],[-18,7.4],[-15.4,1.8],[-17.6,-4],[-17.2,-9.6],[-12,-12.8],[-5.5,-11.8],[0.8,-13.6],[7.5,-12.6],[13.8,-13.8],[18.4,-10.2],[16.4,-4.6],[18.6,0.8],[17.4,7],[15.6,11.4]],
   tree:[[-15.4,1.8],[-11,3.4],[-7,6.2],[-1.5,7.8],[4.6,7.2],[8.8,3.4],[8.8,-1.8],[7,-6.2],[7.5,-12.6]],
   hollow:[[-17.2,-9.6],[-20,-13],[-16.4,-16.4],[-10,-16.6],[-3.4,-17],[0.4,-16.3],[0.8,-13.6]],
   floe:[[4,14.7],[3.6,11.4],[4.6,7.2]],
   shop:[[-4.6,7.2],[-5.6,3.4],[-8.2,-0.6],[-7.4,-6.2],[-5.5,-11.8]],
   lane:[[18.6,0.8],[13.8,2.6],[12.6,7.4],[11,13.8]]},
  slides:[[[12.6,-13.5],[8.9,-2.4]],[[-1.6,7.8],[-3.4,13.6]],[[-17.4,-5.2],[-8.9,-2.4]]],
  spec:[['yeti',-9.5,14.9],['mini',-18,7.2],['bliz',16.4,-4.8],['aurora',-9,-12.2],['thief',17.4,7],['wheel',3.6,-13.4],['mini',8.9,3.2],['globe',-11,3.4],['k',-19,-14.6],['k',-7,-16.6],['k',18,-9.6],['bliz',3.7,11.2],['k',1.6,7.8]],
  big:{paths:{pass:[[13.8,-13.8],[12.6,-9.6],[13,-6.4],[16.4,-4.6]]},slides:[[[17.6,3.6],[12.8,5]]],spec:[['yeti',7.4,-7.6],['aurora',-12.8,14.2],['k',-16.6,-2],['mini',-3,-12.8],['wheel',-15.8,3.4],['thief',-13.4,-16.6],['k',12.8,-8],['globe',15.8,10.8]]}},
};
function cr(p0,p1,p2,p3,t){const a=t*t,b=a*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*a+(-p0+3*p1-3*p2+p3)*b);}
function sample(pts,closed){const out=[];const n=pts.length;const seg=closed?n:n-1;
  for(let i=0;i<seg;i++)for(let k=0;k<40;k++){const g=j=>closed?pts[(j+n)%n]:pts[Math.max(0,Math.min(n-1,j))];const t=k/40;
    out.push([cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t)]);}
  out.push(closed?pts[0]:pts[n-1]);return out;}
const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s;};
function even(poly,n){const d=[0];for(let i=1;i<poly.length;i++)d.push(d[i-1]+Math.hypot(poly[i][0]-poly[i-1][0],poly[i][1]-poly[i-1][1]));
  const L=d[d.length-1],o=[];let j=0;for(let k=0;k<n;k++){const s=L*k/(n-1);while(j<d.length-2&&d[j+1]<s)j++;const t=(s-d[j])/((d[j+1]-d[j])||1);
    o.push([poly[j][0]+(poly[j+1][0]-poly[j][0])*t,poly[j][1]+(poly[j+1][1]-poly[j][1])*t]);}return o;}

function make(key){
  const big=key.endsWith('L'),id=big?key.slice(0,-1):key,D=DEF[id],f=big?SCALE:1,N=[],ids={},exact=!big&&D.T;
  const B={key,id,big,f,name:BOARDS.find(b=>b[0]===id)[1],NODES:N,IDS:ids};
  const sc=p=>p.map(([x,z])=>[x*f,z*f]);const P={...D.paths,...(big?D.big?.paths:{})};
  const GAP=3.02;
  {const poly=sample(sc(P.main),true),n=exact?D.n.main:Math.round(len(poly)/GAP);const pos=even(poly,n+1).slice(0,n);
   ids.main=pos.map(([x,z],i)=>{N.push({id:N.length,x,z,path:'main',i,next:[]});return N.length-1;});ids.main.forEach((q,i)=>N[q].next.push(ids.main[(i+1)%n]));}
  const near=(x,z,list=N.map(n=>n.id))=>{let b=-1,bd=1e9;for(const n of list){const d=Math.hypot(N[n].x-x,N[n].z-z);if(d<bd){bd=d;b=n;}}return b;};
  for(const k of Object.keys(P)){if(k==='main')continue;const pts=sc(P[k]);const a=pts[0],b=pts[pts.length-1];const from=near(a[0],a[1]),to=near(b[0],b[1]);
    pts[0]=[N[from].x,N[from].z];pts[pts.length-1]=[N[to].x,N[to].z];const poly=sample(pts,false);const n=exact?D.n[k]:Math.max(1,Math.round(len(poly)/GAP)-1);
    const pos=even(poly,n+2).slice(1,-1);ids[k]=pos.map(([x,z],i)=>{N.push({id:N.length,x,z,path:k,i,next:[]});return N.length-1;});
    N[from].next.push(ids[k][0]);ids[k].forEach((q,i)=>N[q].next.push(i+1<ids[k].length?ids[k][i+1]:to));B[k+'Out']=to;}
  B.START=ids.main[0];
  const SL={};
  if(exact)for(const k in D.T)D.T[k].split(' ').forEach((t,i)=>{N[ids[k][i]].t=t;});
  else{
    const spec=(big?(D.spec||[]).concat(D.big?.spec||[]):D.spec),used=new Set([B.START]);const open=t=>N.filter(n=>!used.has(n.id)&&!D.closed.includes(n.path)).map(n=>n.id);
    for(const[a,b]of(D.slides||[]).concat(big?D.big?.slides||[]:[])){const s=near(a[0]*f,a[1]*f,open()),e=near(b[0]*f,b[1]*f);N[s].t='slide';used.add(s);SL[s]=e;used.add(e);N[e].t='g';}
    for(const[t,x,z]of spec){const n=near(x*f,z*f,open());N[n].t=t;used.add(n);}
    let c=0;for(const k in ids)ids[k].forEach((q,i)=>{const n=N[q];if(n.t)return;c++;n.t=D.closed.includes(k)?'g':(c%5===3?'r':'g');});N[B.START].t='g';}
  B.SLIDE=SL;
  B.GATES=D.closed.map((k,i)=>({id:i,to:ids[k][0]}));B.closed=D.closed;
  const G=(a,b)=>B.GATES.find(g=>g.to===b&&N[a].path!==N[b].path);B.gateAt=G;
  const pre={};N.forEach(n=>n.next.forEach(m=>(pre[m]??=[]).push(n.id)));
  B.back=(n,k)=>{for(let i=0;i<k;i++){const p=pre[n]||[];n=p.find(q=>N[q].path===N[n].path)??p.find(q=>!G(q,n))??p[0]??n;}return n;};
  B.fwd=(n,k)=>{for(let i=0;i<k;i++)n=N[n].next.find(m=>!G(n,m))??N[n].next[0];return n;};
  const dist=(a,b)=>{const q=[[a,0]],s=new Set([a]);while(q.length){const[n,d]=q.shift();if(n===b)return d;for(const m of N[n].next)if(!s.has(m)&&!G(n,m)){s.add(m);q.push([m,d+1]);}}return 99;};
  if(exact)B.STARS=D.stars.map(([p,i])=>ids[p][i]);
  else{B.STARS=[];for(const k in ids){let last=-9;ids[k].forEach((q,i)=>{if(N[q].t!=='g'||N[q].next.length>1||i-last<(k==='main'?5:3)||(k==='main'&&(i<4||i>ids[k].length-2)))return;if(B.STARS.some(s=>Math.hypot(N[s].x-N[q].x,N[s].z-N[q].z)<5))return;last=i;B.STARS.push(q);});}}
  // places the moving events use
  if(id==='north'){B.TRACK_Z=D.track*f;B.TRAINS=N.filter(n=>n.t==='train').map(n=>n.id);B.CROSS=N.filter(n=>Math.abs(n.z-B.TRACK_Z)<1.75).map(n=>n.id);B.LAKE=ids.lake;B.LAKE_OUT=near(6.5*f,14.8*f,ids.main);B.TREE=[D.tree[0]*f,D.tree[1]*f];
    const s=N.filter(n=>n.t==='slope'&&n.path==='main').map(n=>n.i).sort((a,b)=>a-b);const a=exact?17:s[0]-1,b=s[s.length-1]+1;B.SLOPE=ids.main.filter((_,i)=>i>=a&&i<=b);B.SLOPE_END=ids.main[b+1];}
  if(id==='candy'){B.RIVER=ids.river;B.RIVER_OUT=near(17.1*f,9.6*f,ids.main);B.RIVER_Z=D.river*f;}
  // baked picture: 47 px per unit, seen from 52 degrees up
  const S=47,el=52*Math.PI/180;B.IMG=big?{w:3060,h:2360,S,cx:1530,cy:1275,el}:{w:2200,h:1720,S,cx:1100,cy:930,el};
  B.proj=(x,z,y=0)=>[B.IMG.cx+x*S,B.IMG.cy+z*S*Math.sin(el)-y*S*Math.cos(el)];
  for(const n of N){const p=B.proj(n.x,n.z,.32);n.px=p[0];n.py=p[1];}
  return B;}
const cache={};export const getBoard=k=>cache[k]||(cache[k]=make(DEF[String(k).replace(/L$/,'')]?k:'north'));
// the board in play. Everything that imports these sees the current one.
export let B,NODES,IDS,START,GATES,STARS,IMG,gateAt,proj;
export function setBoard(k){if(B&&B.key===(k||'north'))return B;B=getBoard(k||'north');({NODES,IDS,START,GATES,STARS,IMG,gateAt,proj}=B);return B;}
export const boardKey=(b,turns)=>(DEF[b]?b:'north')+(turns===8?'':'L');
setBoard('north');
