// Board layout shared by rules, art baking and the client.
// World units: x right, z toward the viewer, y up.
const PATHS = {
  main: { closed: true, n: 34, pts: [[0,14.2],[6.5,14.8],[12.5,13.6],[16.6,9.8],[17,4.5],[15.2,-0.5],[12.4,-5.2],[8.2,-9.6],[2.5,-11.9],[-3.5,-13.4],[-10,-14],[-15.4,-11.6],[-17.6,-6.5],[-16.4,-1.2],[-15.2,4],[-16.8,9],[-12.6,13.2],[-6.4,14.6]] },
  tree: { n: 9, pts: [[15.2,-0.5],[11.2,-0.6],[8,1],[5,3.6],[0.4,4.9],[-4.4,4],[-8,1.4],[-11.6,0.2],[-16.4,-1.2]], skipEnds: true },
  hollow: { n: 7, pts: [[15.2,-0.5],[18.8,-4.2],[20,-9.2],[17.4,-13.6],[12.4,-15.6],[7,-15.2],[2.5,-11.9]], skipEnds: true },
  lake: { n: 3, pts: [[6.5,14.8],[9.6,11.2],[10.6,7.6],[8.6,4.4],[5,3.6]], skipEnds: true },
  shop: { n: 4, pts: [[-3.5,-13.4],[-7.6,-10.4],[-10.4,-6.8],[-9.4,-2.6],[-8,1.4]], skipEnds: true },
  lane: { n: 2, pts: [[0.4,4.9],[0,8],[0,11.2],[0,14.2]], skipEnds: true },
};
function cr(p0,p1,p2,p3,t){const a=t*t,b=a*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*a+(-p0+3*p1-3*p2+p3)*b);}
function sample(pts,closed){const out=[];const n=pts.length;const seg=closed?n:n-1;
  for(let i=0;i<seg;i++)for(let k=0;k<40;k++){const g=j=>closed?pts[(j+n)%n]:pts[Math.max(0,Math.min(n-1,j))];const t=k/40;
    out.push([cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t)]);}
  out.push(closed?pts[0]:pts[n-1]);return out;}
function even(poly,n){const d=[0];for(let i=1;i<poly.length;i++)d.push(d[i-1]+Math.hypot(poly[i][0]-poly[i-1][0],poly[i][1]-poly[i-1][1]));
  const L=d[d.length-1],o=[];let j=0;for(let k=0;k<n;k++){const s=L*k/(n-1);while(j<d.length-2&&d[j+1]<s)j++;const t=(s-d[j])/((d[j+1]-d[j])||1);
    o.push([poly[j][0]+(poly[j+1][0]-poly[j][0])*t,poly[j][1]+(poly[j+1][1]-poly[j][1])*t]);}return o;}

export const NODES=[]; // {id,x,z,t,next:[...],path,i}
const ids={};
{ const P=PATHS.main, pos=even(sample(P.pts,true),P.n+1).slice(0,P.n);
  ids.main=pos.map(([x,z],i)=>{NODES.push({id:NODES.length,x,z,path:'main',i,next:[]});return NODES.length-1;});
  ids.main.forEach((n,i)=>NODES[n].next.push(ids.main[(i+1)%P.n])); }
const near=(x,z,list)=>{let b=-1,bd=1e9;for(const n of list){const d=Math.hypot(NODES[n].x-x,NODES[n].z-z);if(d<bd){bd=d;b=n;}}return b;};
for(const k of ['tree','hollow','lake','shop','lane']){
  const P=PATHS[k],a=P.pts[0],b=P.pts[P.pts.length-1];
  const all=NODES.map(n=>n.id); const from=near(a[0],a[1],all), to=near(b[0],b[1],all);
  const pts=P.pts.slice(); pts[0]=[NODES[from].x,NODES[from].z]; pts[pts.length-1]=[NODES[to].x,NODES[to].z];
  const pos=even(sample(pts,false),P.n+2).slice(1,-1);
  ids[k]=pos.map(([x,z],i)=>{NODES.push({id:NODES.length,x,z,path:k,i,next:[]});return NODES.length-1;});
  NODES[from].next.push(ids[k][0]);
  ids[k].forEach((n,i)=>NODES[n].next.push(i+1<ids[k].length?ids[k][i+1]:to));
}
export const IDS=ids;
// types: g green, r red, k krampus, m minigame, e:* event
const T={
  main:'g g r g g train g r g thief g k g g sleigh r g g slope g r slope g g mini g train r g g k g wheel g'.split(' '),
  tree:'g r g globe tree g mini r g'.split(' '),
  hollow:'g k g g r k g'.split(' '),
  lake:'g lake g'.split(' '),
  shop:'g g g g'.split(' '),
  lane:'g g'.split(' '),
};
for(const k in T)T[k].forEach((t,i)=>{NODES[ids[k][i]].t=t;});
export const START=ids.main[0];
export const GATES=[{id:0,to:ids.shop[0]},{id:1,to:ids.lane[0]}];   // closed areas: entering needs a key
export const gateAt=(from,to)=>GATES.find(g=>g.to===to&&NODES[from].path!==NODES[to].path);
export const STARS=[ids.main[4],ids.main[12],ids.main[17],ids.main[22],ids.main[28],ids.tree[2],ids.tree[5],ids.hollow[3],ids.shop[2],ids.lake[2]];
export const LAKE=ids.lake, SLOPE=ids.main.filter((_,i)=>i>=17&&i<=22), SLOPE_END=ids.main[23], LAKE_OUT=ids.main[2];
export const TRAINS=ids.main.filter((_,i)=>T.main[i]==='train');
export const TRACK_Z=9.55;
export const CROSS=NODES.filter(n=>Math.abs(n.z-TRACK_Z)<1.75).map(n=>n.id);
export const SPECIAL={train:'North Pole Train',thief:'Sneaky Raccoon',sleigh:'Sleigh Ride',slope:'Avalanche',mini:'Minigame',wheel:'Prize Wheel',globe:'Snow Globe Swap',tree:'Tree Shake',lake:'Cracking Ice',k:'Krampus'};
// projection to the baked image
export const IMG={w:2200,h:1720,S:47,cx:1100,cy:930,el:52*Math.PI/180};
const s=Math.sin(IMG.el),c=Math.cos(IMG.el);
export const proj=(x,z,y=0)=>[IMG.cx+x*IMG.S, IMG.cy+z*IMG.S*s-y*IMG.S*c];
for(const n of NODES){const p=proj(n.x,n.z,.32);n.px=p[0];n.py=p[1];}
