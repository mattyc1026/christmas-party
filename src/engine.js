// Pure game rules. step(S, action, rng) mutates S and returns the list of events for the screens to play.
import {B,NODES,START,gateAt,STARS,GATES,setBoard,setShut,canGo} from './board.js';
import {MGS} from './mg/list.js';
export const COST=20, MAXI=3;
export const ITEM={dice:{n:'Double Dice',d:'Roll two dice'},key:{n:'Golden Key',d:'Opens a locked gate'},coaltrap:{n:'Coal Trap',d:'Steals 10 ornaments'},icetrap:{n:'Ice Trap',d:'Freezes a player in place'},warp:{n:'Magic Snowflake',d:'Fly straight to the star'}};
export const WHEEL=[['+5','orn',5,16],['+10','orn',10,14],['Item','item',0,14],['-5','orn',-5,12],['+20','orn',20,5],['-10','orn',-10,10],['All +5','all',5,10],['Item','item',0,8],['+8','orn',8,8],['Star','star',1,3]];
export const BONUS=[['mg','Minigame Champ','Won the most minigames'],['steps','Marathon Runner','Moved the most spaces'],['gifts','Gift Magnet','Found the most gifts']];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const wpick=(r,a)=>{let t=0;for(const x of a)t+=x[x.length-1];let v=r()*t;for(const x of a){v-=x[x.length-1];if(v<=0)return x;}return a[0];};
const shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const G=(S,id)=>gateAt(id[0],id[1]);
export function dist(from,to,key=false){if(from===to)return 0;const q=[[from,0]],s=new Set([from]);while(q.length){const[n,d]=q.shift();for(const m of NODES[n].next){if(s.has(m)||!canGo(n,m,key))continue;if(m===to)return d+1;s.add(m);q.push([m,d+1]);}}return 99;}
export function ahead(from,k){const o=new Set();let f=[from];for(let i=0;i<k;i++){const g=[];for(const n of f)for(const m of NODES[n].next)if(canGo(n,m)&&!o.has(m)&&m!==from){o.add(m);g.push(m);}f=g;}return[...o];}
// everything but walking is stretched by PACE so there is time to take it in
export const PACE=1.28;
export const DUR={intro:2900,order:4300,round:1700,turn:1600,roll:2100,orn:900,buy:2400,starmove:3000,gift:3100,item:1300,trap:1400,trapHit:2000,gate:1300,k:5700,train:6200,sleigh:3600,slope:3400,lake:3200,swap:2900,thief:3300,wheel:5800,tree:2900,mgcard:7600,mgres:5800,warp:2300,none:900,say:1900,freeze:2500,yetistar:3400,shop:1900,link:2500,flip:2800,season:4300,clash:6400,pledge:2300,burn:1700,geyser:3000,house:4200,houses:2600,shake:4400,fall:3000,jump:1700,miss:4300,skip:1900,snap:2300,jack:3100,zap:2600,hook:2600,
  river:3400,cannon:3500,spin:3500,caramel:2900,slide:3000,bliz:3600,yeti:4400,aurora:3500,bonus:9750,place:6000,end:600};
// ---- what makes each board its own game
export const useBoard=S=>{setBoard(S.b);setShut(S.thaw?B.season:null);};
export const links=S=>S.lk||(B.LINKS||[]).map(l=>({a:l.a,b:l.b,up:S.flip?!l.up:l.up}));
// the space a player really lands on: ladders flip, borders change hands, the tree rearranges itself
export const typ=(S,id)=>{if(S.tt)return S.tt[id];if(B.LINKS)for(const l of links(S))if(l.a===id||l.b===id)return l.up?(l.a===id?'up':'g'):(l.b===id?'dn':'g');const t=NODES[id].t;return t==='con'?(S.rg==='f'?'fl':'fr'):t;};
// where stars can be had right now, for how much, and how many you get
export const targets=S=>B.id==='candy'?B.HOUSES.filter(n=>!(S.dud||[]).includes(n)).map(n=>({n,c:12,w:1})):B.id==='ice'?[{n:S.star,c:COST,w:1},{n:B.TOP,c:35,w:2}]:B.id==='realm'?[{n:S.star,c:S.rg==='i'?26:12,w:1},{n:S.star2,c:S.rg==='f'?26:12,w:1}]:B.id==='xmas'?[{n:B.TOP,c:10,w:1}]:[{n:S.star,c:COST,w:1}];
export const starAt=(S,n)=>B.id==='candy'?null:targets(S).find(t=>t.n===n);
export const price=(q,t)=>q.deal?Math.ceil(t.c/2):t.c;
export const toStar=(S,n,key)=>Math.min(99,...targets(S).map(t=>dist(n,t.n,key)));
// how a roll works for this player: mx is the highest number, plus is added on top
export const riding=(S,p)=>S.pl[p].pos===START&&!!B.RAIL;
export const rollInfo=(S,p)=>{const q=S.pl[p];if(q.slow)return{mx:3,k:q.slow};if(B.id==='realm')return NODES[q.pos].rl===S.rg?{mx:10,plus:3,k:S.rg}:{mx:6,k:'l'};if(B.id==='xmas')return{mx:10,plus:2,k:'t'};return{mx:10};};
const CLIMB=5,TICKET=10;
export const dur=evs=>evs.reduce((a,e)=>a+(e.t==='move'?e.path.length*340+80:(DUR[e.t]||0)*PACE+(e.t==='place'&&e.k===1?2600:0)),0);

export function newGame(players,turns,rng,board='north'){
  setBoard(board);setShut(null);const S={b:board,turns,round:1,order:[],cur:0,phase:'order',pl:{},star:0,traps:[],left:0,opts:null,mg:null,mgn:0,bag:{},after:null,skip:0,pot:B.TREE?8:0,ek:null};
  if(B.id==='north')S.tr=3;if(B.id==='candy')S.dud=[];if(B.id==='ice')S.sn=2;if(B.id==='work')S.flip=0;if(B.id==='realm'){S.wc=2;S.war=0;S.rg=rng()<.5?'f':'i';}if(B.id==='xmas')dress(S,rng);
  for(const p of players)S.pl[p.id]={id:p.id,n:p.n,ch:p.ch,cpu:!!p.cpu,lv:p.lv||2,orn:10,st:0,items:[],pos:START,steps:0,mg:0,gifts:0,kr:0,slow:0,deal:0,skip:0};
  S.order=shuffle(rng,players.map(p=>p.id));
  const fr=n=>n!==START&&!B.closed.includes(NODES[n].path),far=n=>fr(n)&&dist(START,n)>5&&dist(START,n)<(B.big?34:99);
  if(B.id==='candy')S.star=pick(rng,B.HOUSES);else if(B.id==='xmas')S.star=B.TOP;else if(B.id==='realm'){S.star=pick(rng,STARS.filter(n=>fr(n)&&NODES[n].rl==='i'));S.star2=pick(rng,STARS.filter(n=>fr(n)&&NODES[n].rl==='f'&&dist(START,n)>5));}else S.star=pick(rng,STARS.filter(far));
  return S;}
const add=(S,p,d)=>{const q=S.pl[p],b=q.orn;q.orn=Math.max(0,q.orn+d);return q.orn-b;};
const giveItem=(S,p,k)=>{const q=S.pl[p];if(q.items.length>=MAXI)return false;q.items.push(k);return true;};
const rItem=r=>wpick(r,[['dice',38],['key',GATES.length?22:0],['coaltrap',19],['icetrap',15],['warp',B.id==='xmas'?0:3]])[0];
const others=(S,p)=>S.order.filter(q=>q!==p);
function newStar(S,ev,r,w=1){const f=w===2?'star2':'star',o=S[f];const key=S.order.some(p=>S.pl[p].items.includes('key'));const mine=STARS.filter(n=>B.id!=='realm'||NODES[n].rl===(w===2?'f':'i'));const c=mine.filter(n=>n!==o&&(key||!B.closed.includes(NODES[n].path))&&!S.order.some(p=>S.pl[p].pos===n));const nr=c.filter(n=>S.order.some(p=>{const d=dist(S.pl[p].pos,n,key);return d>3&&d<17;}));S[f]=pick(r,nr.length?nr:c.length?c:mine.filter(n=>n!==o));ev.push({t:'starmove',from:o,to:S[f],w});}
// hang the decorations on the tree: which spaces are what, and which tinsel or garland joins the tiers
function dress(S,r){const L=B.IDS.main,rows=Math.max(...L.map(n=>NODES[n].row)),t={},lk=[],used=new Set([START,B.TOP]);const at=k=>L.filter(n=>NODES[n].row===k&&!used.has(n));const link=(k,up)=>{for(const a of shuffle(r,at(k))){const A=NODES[a];const b=at(k+1).map(n=>[Math.abs(NODES[n].x-A.x),n]).sort((x,y)=>x[0]-y[0])[0];if(!b||b[0]>3.4||b[1]-a<5||(k<0&&b[1]-a>16)||lk.some(q=>Math.abs(NODES[q.a].x-A.x)<4&&NODES[q.a].row===k))continue;used.add(a);used.add(b[1]);lk.push({a,b:b[1],up});return;}};
  for(let k=-1;k<rows;k++){link(k,true);if(k>=0||B.big)link(k,true);if(k>=0&&(k%2===0||!B.big))link(k,false);}
  const bag=()=>wpick(r,[['g',42],['r',13],['poi',8],['bulb',9],['cane',11],['gift',6],['k',7],['thief',4],['mini',4]])[0];
  L.forEach(n=>{t[n]=used.has(n)?'g':bag();});low(r,t,used);for(const l of lk){t[l.a]=l.up?'up':'g';t[l.b]=l.up?'g':'dn';}t[B.TOP]='king';S.tt=t;S.lk=lk;}
// the lower level: a handful of safe spaces, a perk or two, and trouble everywhere else
const LOWT=['jack','snap','poi','r','k','jack','bulb','r','snap','poi','jack'];
export const GOOD=['g','up','gift'];
function low(r,t,used){const L=B.LOW,f=L.filter(n=>!used.has(n)),k=['gift',...Array(B.big?5:4).fill('g')];while(k.length<f.length)k.push(LOWT[(k.length-(B.big?6:5))%LOWT.length]);let best=null,bs=99;
  for(let i=0;i<60&&bs;i++){const s=shuffle(r,k),m={};f.forEach((n,j)=>m[n]=s[j]);const ok=n=>!m[n]||GOOD.includes(m[n]);let c=0;for(let j=1;j<L.length;j++){if(ok(L[j-1])&&ok(L[j]))c+=2;if(m[L[j]]&&m[L[j]]===m[L[j-1]])c++;}if(c<bs){bs=c;best=m;}}Object.assign(t,best);}
// reached the top without buying: only that player tumbles back down
function fall(S,ev,p,no){const q=S.pl[p];ev.push({t:'fall',p,no:no?1:0});q.pos=START;q.slow=0;S.left=0;}
function shakeTree(S,ev,r){for(const p of S.order){S.pl[p].pos=START;S.pl[p].slow=0;}S.traps=[];S.left=0;dress(S,r);ev.push({t:'shake',tt:S.tt,lk:S.lk});}
const dst=(S,n,p)=>{const d=toStar(S,n,S.pl[p].items.includes('key'));return d<99?d:null;};
// things offered as you walk by
function offer(S,p,n){const q=S.pl[p],t=typ(S,n);let e,o;
  if(t==='shop'&&q.items.length<MAXI){o=[['dice',6],['key',6],['coaltrap',5],['icetrap',7]].filter(([k,c])=>q.orn>=c&&(k!=='key'||(GATES.length&&!q.items.includes('key')))).map(([k,c])=>({k,c}));if(!o.length)return false;e='shop';o.push({k:'stay'});}
  else if(t==='house'&&!S.dud.includes(n)&&q.orn>=price(q,{c:12})){e='house';o=[{k:'knock',c:price(q,{c:12}),odds:B.HOUSES.length-S.dud.length},{k:'stay'}];}
  else if(t==='up'&&S.left>0&&q.orn>=CLIMB){const l=links(S).find(l=>l.a===n);e='climb';o=[{k:'climb',c:CLIMB,to:l.b,d:dst(S,l.b,p)},{k:'stay',d:dst(S,n,p)}];}
  else return false;S.phase='ev';S.ek=e;S.opts=o;S.pas=1;return true;}
function passed(S,ev,r,p,x){const q=S.pl[p],k=S.ek;S.phase='end';S.opts=null;S.ek=null;S.pas=0;
  if(k==='shop'&&x.k!=='stay'){add(S,p,-x.c);giveItem(S,p,x.k);ev.push({t:'shop',p,k:x.k,c:x.c});}
  if(x.k==='climb'){const f=q.pos;add(S,p,-x.c);q.pos=x.to;S.left=0;ev.push({t:'link',p,from:f,to:x.to,up:1,c:x.c});arrive(S,ev,r,p,f);return;}
  if(x.k==='knock'){const n=q.pos;add(S,p,-x.c);q.deal=0;if(n===S.star){const w=S.dud.length>1?2:1;q.st+=w;S.dud=[];S.star=pick(r,B.HOUSES.filter(h=>h!==n));ev.push({t:'house',p,n,win:1,c:x.c,w});}else{S.dud.push(n);S.left=0;q.pos=B.back(n,5);ev.push({t:'house',p,n,win:0,c:x.c,to:q.pos});return;}}
  if(S.left>0)walk(S,ev,r);else land(S,ev,r);}
// dropped right on a star by something other than walking
function arrive(S,ev,r,p,from){const q=S.pl[p],t=q.pos!==from&&starAt(S,q.pos);if(!t)return;if(q.orn>=price(q,t)){S.phase='star';S.sk=t.n;}else if(B.id==='xmas')fall(S,ev,p);}
const runOver=(S,p)=>others(S,p).filter(o=>B.CROSS.includes(S.pl[o].pos)).map(o=>{const a=S.pl[o].pos,b=B.back(a,3);S.pl[o].pos=b;return[o,add(S,o,-10),a,b];});
// things that happen to the whole board as a new turn begins
function boardTurn(S,ev,r){
  if(B.id==='north'&&--S.tr<=0){S.tr=3;ev.push({t:'train',p:null,from:B.TRAINS[0],to:B.TRAINS[1],hit:runOver(S,null),g:0,stay:1,auto:1});}
  if(B.id==='ice'&&--S.sn<=0){S.sn=2;S.thaw=S.thaw?0:1;const who=S.thaw?S.order.filter(p=>B.FLOE.includes(S.pl[p].pos)).map(p=>{const f=S.pl[p].pos;S.pl[p].pos=B.FLOE_OUT;return[p,add(S,p,-6),f];}):[];if(S.thaw)S.traps=S.traps.filter(t=>!B.FLOE.includes(t.n));setShut(S.thaw?B.season:null);ev.push({t:'season',thaw:S.thaw,who,to:B.FLOE_OUT});}
  if(B.id==='realm'&&--S.wc<=0){S.wc=2;S.war+=Math.floor(r()*3)-1;const win=S.war>0?'f':S.war<0?'i':S.rg==='f'?'i':'f',lose=win==='f'?'i':'f',flip=win!==S.rg?1:0;S.rg=win;S.war=0;
    const hit=S.order.filter(p=>NODES[S.pl[p].pos].rl===lose).map(p=>{const a=S.pl[p].pos,b=B.back(a,3);S.pl[p].pos=b;return[p,add(S,p,-4),a,b];});const al=S.order.filter(p=>S.pl[p].al).map(p=>{const w=S.pl[p].al===win;S.pl[p].al=0;return[p,add(S,p,w?10:-3)];});ev.push({t:'clash',win,flip,hit,al});}}

// walk until a decision, or land
function walk(S,ev,r){const p=S.order[S.cur],q=S.pl[p];let path=[];const flush=()=>{if(path.length){ev.push({t:'move',p,path,left:S.left});path=[];}};
  while(S.left>0){let to;
    if(S.go!=null){to=S.go;S.go=null;}
    else{const nx=NODES[q.pos].next.filter(m=>canGo(q.pos,m,q.items.includes('key')));
      if(nx.length>1){flush();S.phase='junction';S.opts=nx;return;}to=nx[0];}
    const g=gateAt(q.pos,to);if(g){flush();q.items.splice(q.items.indexOf('key'),1);ev.push({t:'gate',p,id:g.id});}
    q.pos=to;q.steps++;S.left--;path.push(to);
    const ti=S.traps.findIndex(t=>t.n===to&&t.k==='icetrap'&&t.by!==p);
    if(ti>=0){const t=S.traps.splice(ti,1)[0];flush();S.left=0;ev.push({t:'trapHit',p,n:to,k:'icetrap',by:t.by});S.phase='end';return;}
    const st=starAt(S,to);if(st){if(B.id==='xmas')S.left=0;if(q.orn>=price(q,st)){flush();S.phase='star';S.sk=to;return;}if(B.id==='xmas'){flush();fall(S,ev,p);S.phase='end';return;}}
    if(S.left>0&&offer(S,p,to)){flush();return;}
  }flush();land(S,ev,r);}
function gift(S,ev,r,p){const q=S.pl[p];q.gifts++;const box=pick(r,['gift_red','gift_green','gift_blue','gift_gold','gift_purple','bag','bag']);const x=r();
  if(x<.02){q.st++;ev.push({t:'gift',p,box,k:'star'});return;}
  if(x<.47&&q.items.length<MAXI){const k=rItem(r);giveItem(S,p,k);ev.push({t:'gift',p,box,k});return;}
  const v=5+Math.floor(r()*8);add(S,p,v);ev.push({t:'gift',p,box,k:'orn',v});}
function land(S,ev,r){const p=S.order[S.cur],q=S.pl[p],n=NODES[q.pos],ty=typ(S,q.pos);S.phase='end';if((ty==='shop'||ty==='house')&&S.seen!==q.pos&&offer(S,p,q.pos)){S.seen=q.pos;return;}S.seen=null;
  const ti=S.traps.findIndex(t=>t.n===q.pos&&t.k==='coaltrap'&&t.by!==p);
  if(ti>=0){const t=S.traps.splice(ti,1)[0];const d=-add(S,p,-10);if(S.pl[t.by])add(S,t.by,d);ev.push({t:'trapHit',p,n:q.pos,k:'coaltrap',by:t.by,d});}
  switch(ty){
    case 'g':ev.push({t:'orn',p,d:add(S,p,3)});if(r()<(B.closed.includes(n.path)?1:.27))gift(S,ev,r,p);break;
    case 'r':{const d=add(S,p,-3),e={t:'orn',p,d};if(B.TREE){S.pot=Math.min(40,(S.pot||0)-d);e.pot=S.pot;}ev.push(e);break;}
    case 'k':case 'train':case 'sleigh':case 'slope':case 'lake':case 'globe':case 'river':case 'cannon':case 'spin':case 'caramel':case 'slide':case 'bliz':case 'yeti':case 'aurora':case 'dn':case 'lever':case 'war':case 'gey':case 'poi':case 'bulb':case 'cane':case 'wrap':{
      const o=choices(S,p,ty);S.ek=ty;if(o.length===1){resolve(S,ev,r,p,o[0]);break;}S.phase='ev';S.opts=o;break;}
    case 'up':{const l=links(S).find(l=>l.a===q.pos),f=q.pos;q.pos=l.b;ev.push({t:'link',p,from:f,to:l.b,up:1});arrive(S,ev,r,p,f);break;}
    case 'gift':gift(S,ev,r,p);break;
    case 'snap':q.skip=1;ev.push({t:'snap',p});break;
    case 'jack':q.pos=START;ev.push({t:'jack',p,from:n.id});break;
    case 'fl':ev.push({t:'burn',p,d:add(S,p,-6)});break;
    case 'fr':q.slow='i';ev.push({t:'freeze',p,o:p});break;
    case 'shop':case 'house':case 'king':ev.push({t:'none',p});break;
    case 'mini':S.phase='mini';ev.push({t:'none',p,x:'mini'});break;
    case 'tree':{const v=S.pot||8;add(S,p,v);S.pot=5;ev.push({t:'tree',p,m:{[p]:v},pot:5});break;}
    case 'wheel':{const w=wpick(r,WHEEL),i=WHEEL.indexOf(w);const e={t:'wheel',p,i,x:w[0]};if(w[1]==='orn')e.d=add(S,p,w[2]);if(w[1]==='all'){e.m={};for(const o of S.order)e.m[o]=add(S,o,w[2]);}if(w[1]==='star')q.st++;if(w[1]==='item'){const k=rItem(r);if(giveItem(S,p,k))e.k=k;else e.d=add(S,p,8);}ev.push(e);break;}
    case 'thief':{const c=others(S,p).filter(o=>S.pl[o].orn>0||S.pl[o].st>0);if(!c.length){ev.push({t:'orn',p,d:add(S,p,5)});break;}S.phase='steal';S.opts=c;break;}
  }}
// Event spaces: what the player may choose, then what the choice does.
// c = price, g = gain, o = the player it hits, d = steps to the star from where it leaves you
const rank=(S,l)=>l.slice().sort((x,y)=>S.pl[y].st-S.pl[x].st||S.pl[y].orn-S.pl[x].orn);
export function choices(S,p,t){const q=S.pl[p],can=c=>q.orn>=c,key=q.items.includes('key');const D=n=>dst(S,n,p);const top=rank(S,others(S,p)).sort((x,y)=>riding(S,x)-riding(S,y))[0],o=[];const put=(k,x={})=>o.push({k,...x});
  switch(t){
    case 'k':if(can(8))put('pay',{c:8});put('face');break;
    case 'train':{const to=B.TRAINS.find(x=>x!==q.pos);put('ride',{to,d:D(to)});put('send',{d:D(q.pos)});break;}
    case 'sleigh':{const n=B.back(S.star,2),now=D(q.pos)??99;if(can(10)&&n!==q.pos&&D(n)!=null&&D(n)<=3&&now-D(n)>=3&&!B.closed.includes(NODES[n].path))put('star',{c:10,to:n,d:D(n)});put('free',{g:4});break;}
    case 'slope':put('go',{d:D(B.SLOPE_END)});put('stay',{d:D(q.pos)});break;
    case 'lake':put('dash',{g:12});put('safe',{c:3});break;
    case 'globe':for(const x of rank(S,others(S,p)))if(S.pl[x].pos!==q.pos)put('swap',{o:x,d:D(S.pl[x].pos)});put('stay',{d:D(q.pos)});break;
    case 'river':put('ride',{d:D(B.RIVER_OUT)});put('drink',{g:6});break;
    case 'cannon':for(const n of[5,10,15]){const to=B.fwd(q.pos,n);put('fire',{n,to,d:D(to)});}break;
    case 'spin':{const i=S.order.indexOf(p),k=S.order.length;const a=S.order[(i+1)%k],b=S.order[(i+k-1)%k];put('next',{o:a,d:D(S.pl[a].pos)});if(b!==a)put('prev',{o:b,d:D(S.pl[b].pos)});put('stay',{d:D(q.pos)});break;}
    case 'caramel':if(can(5))put('free',{c:5});if(can(8)&&!S.pl[top].slow)put('fling',{c:8,o:top});put('stuck');break;
    case 'slide':{const to=B.SLIDE[q.pos];put('go',{to,d:D(to)});put('stay',{d:D(q.pos)});break;}
    case 'bliz':put('blow');if(!S.pl[top].slow)put('freeze',{o:top});break;
    case 'yeti':if(rank(S,S.order)[0]===p)put('lose',{c:Math.min(8,q.orn)});else put('rob',{o:top,g:Math.min(8,S.pl[top].orn)});if(can(5))put('star',{c:5});break;
    case 'dn':{const l=links(S).find(l=>l.b===q.pos);if(can(5))put('hold',{c:5,d:D(q.pos)});put('drop',{to:l.a,d:D(l.a)});break;}
    case 'lever':put('flip');put('oil',{g:5});break;
    case 'war':put('f',{al:'f'});put('i',{al:'i'});break;
    case 'gey':{const to=B.GEY[q.pos];put('go',{to,d:D(to)});put('stay',{d:D(q.pos)});break;}
    case 'poi':case 'wrap':if(can(5))put('free',{c:5});if(can(8)&&!S.pl[top].slow&&!riding(S,top))put('fling',{c:8,o:top});put('stuck');break;
    case 'bulb':put('plug',{g:12});put('skip',{g:3});break;
    case 'cane':{const up=others(S,p).filter(o=>S.pl[o].pos>q.pos).sort((x,y)=>S.pl[y].pos-S.pl[x].pos)[0];if(up)put('pull',{o:up});const to=B.fwd(q.pos,Math.min(6,B.TOP-q.pos));put('swing',{to,d:D(to)});break;}
    case 'aurora':put('orn',{g:8});if(q.items.length<MAXI)put('item');if(!q.deal)put('deal');break;
  }return o;}
function resolve(S,ev,r,p,x){const q=S.pl[p],t=S.ek,from=q.pos;S.phase='end';S.opts=null;S.ek=null;S.left=0;const say=(k,d=0)=>ev.push({t:'say',p,k,d});
  const sweep=(L,out,d)=>others(S,p).filter(o=>L.includes(S.pl[o].pos)).map(o=>{const f=S.pl[o].pos;S.pl[o].pos=out;return[o,add(S,o,d),f];});
  const sum=w=>w.reduce((a,x)=>a-x[1],0);
  switch(t+'.'+x.k){
    case 'k.pay':say('bribe',add(S,p,-8));break;
    case 'k.face':krampus(S,ev,r,p);break;
    case 'train.ride':case 'train.send':{const to=B.TRAINS.find(n=>n!==from),hit=runOver(S,p);const g=hit.reduce((a,h)=>a-h[1],0);add(S,p,g);const e={t:'train',p,from,to,hit,g};if(x.k==='send')e.stay=1;else q.pos=to;ev.push(e);break;}
    case 'sleigh.star':q.pos=x.to;ev.push({t:'sleigh',p,to:x.to,d:add(S,p,-10)});break;
    case 'sleigh.free':{const c=NODES.filter(m=>m.id!==from&&m.t==='g'&&!B.closed.includes(m.path)&&m.id!==S.star).map(m=>m.id);const to=pick(r,c);q.pos=to;ev.push({t:'sleigh',p,to,d:add(S,p,4)});break;}
    case 'slope.go':{const w=sweep(B.SLOPE,B.SLOPE_END,-6),g=sum(w);q.pos=B.SLOPE_END;add(S,p,g);ev.push({t:'slope',p,who:[[p,0,from],...w],to:B.SLOPE_END,g});break;}
    case 'slope.stay':say('sneak');break;
    case 'lake.safe':say('crawl',add(S,p,-3));break;
    case 'lake.dash':if(r()<.5){say('dash',add(S,p,12));break;}{const w=[[p,add(S,p,-6)],...sweep(B.LAKE,B.LAKE_OUT,-6)];q.pos=B.LAKE_OUT;q.slow='i';ev.push({t:'lake',p,who:w,to:B.LAKE_OUT,ice:1});break;}
    case 'globe.swap':{const o=S.pl[x.o];q.pos=o.pos;o.pos=from;ev.push({t:'swap',p,o:x.o,a:q.pos,b:from});break;}
    case 'river.ride':{const w=sweep(B.RIVER,B.RIVER_OUT,-5),g=sum(w);q.pos=B.RIVER_OUT;add(S,p,g);ev.push({t:'river',p,who:[[p,0],...w],to:B.RIVER_OUT,g});break;}
    case 'river.drink':say('drink',add(S,p,6));break;
    case 'cannon.fire':q.pos=x.to;ev.push({t:'cannon',p,from,to:x.to});break;
    case 'spin.next':case 'spin.prev':{const L=S.order.map(o=>S.pl[o].pos),k=S.order.length,j=x.k==='next'?1:k-1;ev.push({t:'spin',p,m:S.order.map((o,i)=>{const b=L[(i+j)%k];S.pl[o].pos=b;return[o,L[i],b];})});break;}
    case 'caramel.free':say('free',add(S,p,-5));break;
    case 'caramel.fling':add(S,p,-8);S.pl[x.o].slow='c';ev.push({t:'caramel',p:x.o,by:p,c:8});break;
    case 'caramel.stuck':q.slow='c';ev.push({t:'caramel',p});break;
    case 'slide.go':{const hit=others(S,p).filter(o=>S.pl[o].pos===x.to).map(o=>[o,add(S,o,-5)]),g=sum(hit);q.pos=x.to;add(S,p,g);ev.push({t:'slide',p,from,to:x.to,hit,g});break;}
    case 'bliz.blow':ev.push({t:'bliz',p,m:others(S,p).map(o=>{const a=S.pl[o].pos,b=B.back(a,4);S.pl[o].pos=b;return[o,a,b];})});break;
    case 'bliz.freeze':S.pl[x.o].slow='i';ev.push({t:'freeze',p,o:x.o});break;
    case 'yeti.lose':ev.push({t:'yeti',p,o:p,d:add(S,p,-8),g:0});break;
    case 'yeti.rob':{const d=add(S,x.o,-8);add(S,p,-d);ev.push({t:'yeti',p,o:x.o,d,g:-d});break;}
    case 'yeti.star':ev.push({t:'yetistar',p,d:add(S,p,-5)});newStar(S,ev,r);break;
    case 'aurora.orn':case 'aurora.item':case 'aurora.deal':{const l=rank(S,S.order).at(-1),m={};if(x.k==='orn')m[p]=add(S,p,8);m[l]=(m[l]||0)+add(S,l,5);ev.push({t:'aurora',p,o:l,m});if(x.k==='item'){const k=rItem(r);giveItem(S,p,k);ev.push({t:'gift',p,box:'gift_blue',k});}if(x.k==='deal'){q.deal=1;say('deal');}break;}
    case 'dn.hold':say('hold',add(S,p,-5));break;
    case 'dn.drop':q.pos=x.to;ev.push({t:'link',p,from,to:x.to,up:0});break;
    case 'lever.flip':S.flip=S.flip?0:1;ev.push({t:'flip',p,f:S.flip});break;
    case 'lever.oil':say('oil',add(S,p,5));break;
    case 'war.f':case 'war.i':S.war+=x.k==='f'?2:-2;q.al=x.k;ev.push({t:'pledge',p,k:x.k,war:S.war});break;
    case 'gey.go':q.pos=x.to;ev.push({t:'geyser',p,from,to:x.to});break;
    case 'poi.free':case 'wrap.free':say('free',add(S,p,-5));break;
    case 'poi.fling':case 'wrap.fling':add(S,p,-8);S.pl[x.o].slow=t==='poi'?'p':'w';ev.push({t:'caramel',p:x.o,by:p,c:8,k:S.pl[x.o].slow});break;
    case 'poi.stuck':case 'wrap.stuck':q.slow=t==='poi'?'p':'w';ev.push({t:'caramel',p,k:q.slow});break;
    case 'bulb.plug':if(r()<.6)ev.push({t:'zap',p,ok:1,d:add(S,p,12)});else ev.push({t:'zap',p,ok:0,d:add(S,p,-6)});break;
    case 'bulb.skip':say('skip',add(S,p,3));break;
    case 'cane.pull':{const o=S.pl[x.o],a=o.pos;o.pos=from;ev.push({t:'hook',p,o:x.o,a,b:from});break;}
    case 'cane.swing':q.pos=x.to;ev.push({t:'cannon',p,from,to:x.to,k:'cane'});break;
    default:ev.push({t:'none',p});
  }if(S.phase==='end')arrive(S,ev,r,p,from);}
function krampus(S,ev,r,p){const q=S.pl[p];q.kr++;const o=wpick(r,[['lose',30],['half',13],['share',15],['start',12],['star',q.st>0?9:0],['items',q.items.length?14:0],['all',9],['nice',9]])[0];const e={t:'k',p,o,m:{}};
  if(o==='lose')e.m[p]=add(S,p,-10);
  if(o==='half')e.m[p]=add(S,p,-Math.floor(q.orn/2));
  if(o==='share'){const k=others(S,p),v=Math.min(3,Math.floor(q.orn/k.length));if(v<1)e.m[p]=add(S,p,-q.orn);else{e.m[p]=add(S,p,-v*k.length);for(const x of k)e.m[x]=add(S,x,v);}}
  if(o==='start'){e.from=q.pos;q.pos=START;}
  if(o==='star')q.st--;
  if(o==='items')q.items=[];
  if(o==='all')for(const x of S.order)e.m[x]=add(S,x,-5);
  if(o==='nice')e.m[p]=add(S,p,10);
  ev.push(e);}
function startMg(S,ev,r,after){const n=S.order.length;let type='ffa';
  if(n>=3){const x=r();if(n%2===0&&n>=4)type=x<.52?'ffa':x<.78?'team':'solo';else type=x<.68?'ffa':'solo';}
  let bag=S.bag[type];if(!bag||!bag.length)bag=S.bag[type]=shuffle(r,MGS.filter(m=>m.type===type).map(m=>m.id));
  const id=bag.pop(),o=shuffle(r,S.order);S.mgn++;
  const mg={id,type,n:S.mgn,seed:Math.floor(r()*1e9),sides:null,solo:null};
  if(type==='team'){mg.sides=[];for(let i=0;i<n;i+=2)mg.sides.push([o[i],o[i+1]]);}
  if(type==='solo'){mg.solo=o[0];mg.sides=[[o[0]],o.slice(1)];}
  S.mg=mg;S.phase='mg';S.after=after;ev.push({t:'mgcard',mg});}
export function rankMg(mg,def,sc,order){ // -> {win:[pid], pay:{pid:ornaments}}
  const v=p=>Number.isFinite(sc[p])?sc[p]:-1e6,pay={},win=[];for(const p of order)pay[p]=0;
  if(mg.type==='ffa'){const u=[...new Set(order.map(v))].sort((a,b)=>b-a),n=order.length;const zero=u[0]<=(def.floor??0);
    for(const p of order){const k=u.indexOf(v(p));if(zero)continue;if(k===0){pay[p]=10;win.push(p);}else if(k===1&&n>=4)pay[p]=5;else if(k===2&&n>=5)pay[p]=2;else if(def.pay&&k===u.length-1&&n>=3)pay[p]=-3;}}
  else if(mg.type==='team'){const t=mg.sides.map(s=>s.reduce((a,p)=>a+Math.max(v(p),-50),0)),m=Math.max(...t);mg.sides.forEach((s,i)=>s.forEach(p=>{if(t[i]===m&&m>(def.floor??0)){pay[p]=10;win.push(p);}else if(def.pay)pay[p]=-3;}));}
  else{const o=mg.sides[1],s=def.soloWin?def.soloWin(v(mg.solo),o.map(v),o.length):v(mg.solo)>Math.max(...o.map(v));if(s){pay[mg.solo]=15;win.push(mg.solo);if(def.pay)for(const p of o)pay[p]=-3;}else{for(const p of o){pay[p]=7;win.push(p);}if(def.pay)pay[mg.solo]=-5;}}
  return{win,pay};}
function nextTurn(S,ev,r){S.cur++;S.opts=null;S.left=0;S.go=null;S.pas=0;S.seen=null;S.sk=null;
  if(S.cur>=S.order.length){startMg(S,ev,r,'round');return;}
  begin(S,ev);}
// a caught or broke player sits this one out
function begin(S,ev){const p=S.order[S.cur],q=S.pl[p];if(q.skip){q.skip=0;S.phase='end';ev.push({t:'skip',p});return;}S.phase='turn';ev.push({t:'turn',p});}
// leap off the train at angle a. Nothing beside it means a new ticket, or a lost turn for anyone who can't pay
function jump(S,ev,r,p,a){const q=S.pl[p],n=B.hop(a);q.slow=0;S.left=0;S.used=0;S.dbl=0;S.ek=null;S.seen=null;S.phase='end';
  if(n==null){if(q.orn>=TICKET)ev.push({t:'miss',p,x:a,d:add(S,p,-TICKET)});else{q.skip=1;ev.push({t:'miss',p,x:a,d:0});}return;}
  q.pos=n;q.steps++;ev.push({t:'jump',p,x:a,n});const i=S.traps.findIndex(t=>t.n===n&&t.k==='icetrap'&&t.by!==p);if(i>=0){const t=S.traps.splice(i,1)[0];ev.push({t:'trapHit',p,n,k:'icetrap',by:t.by});return;}land(S,ev,r);}

export function step(S,a,r){useBoard(S);const ev=[];const p=S.order[S.cur],q=S.pl[p];
  switch(S.phase){
    case 'order':ev.push({t:'intro'},{t:'order',o:S.order.slice()},...(B.id==='candy'?[{t:'houses'}]:B.id==='realm'?[{t:'starmove',to:S.star,w:1},{t:'starmove',to:S.star2,w:2}]:[{t:'starmove',to:S.star,w:1}]),{t:'round',n:1},{t:'turn',p:S.order[0]});S.cur=0;S.phase='turn';return ev;
    case 'turn':
      if(riding(S,p)){if(a.a!=='jump'||!Number.isFinite(a.x))return null;jump(S,ev,r,p,a.x);return ev;}
      if(a.a==='item'){const i=q.items.indexOf(a.k);if(i<0||S.used||a.k==='key')return null;
        if(a.k==='coaltrap'||a.k==='icetrap'){if(!ahead(q.pos,6).includes(a.n)||S.traps.some(t=>t.n===a.n)||starAt(S,a.n))return null;q.items.splice(i,1);S.traps.push({n:a.n,k:a.k,by:p});ev.push({t:'trap',p,n:a.n,k:a.k});S.used=1;return ev;}
        q.items.splice(i,1);S.used=1;
        if(a.k==='dice'){S.dbl=1;ev.push({t:'item',p,k:'dice'});return ev;}
        if(a.k==='warp'){const T=targets(S).map(t=>[dist(q.pos,t.n,true),t]).sort((x,y)=>x[0]-y[0])[0][1],f=q.pos;ev.push({t:'warp',p,from:f,to:T.n});q.pos=T.n;S.used=0;S.left=0;S.phase='end';if(B.id==='candy'){if(offer(S,p,T.n))S.seen=T.n;}else arrive(S,ev,r,p,f);return ev;}
        return null;}
      if(a.a!=='roll')return null;
      {const ri=rollInfo(S,p);q.slow=0;S.ek=null;S.seen=null;const d=[1+Math.floor(r()*ri.mx)];if(S.dbl)d.push(1+Math.floor(r()*10));S.left=d.reduce((x,y)=>x+y)+(ri.plus||0);S.dbl=0;S.used=0;ev.push({t:'roll',p,d,...(ri.plus?{x:ri.plus}:{})});walk(S,ev,r);return ev;}
    case 'junction':if(a.a!=='dir'||!S.opts.includes(a.to))return null;S.go=a.to;S.opts=null;walk(S,ev,r);return ev;
    case 'star':{if(a.a!=='buy')return null;const T=starAt(S,S.sk??q.pos);S.sk=null;
      if(a.y&&T){const c=price(q,T);add(S,p,-c);q.deal=0;q.st+=T.w;ev.push({t:'buy',p,c,n:T.n,w:T.w});if(B.id==='xmas'){shakeTree(S,ev,r);S.phase='end';return ev;}if(T.n===B.TOP){S.left=0;q.pos=START;ev.push({t:'slide',p,from:T.n,to:START,k:'top'});S.phase='end';return ev;}newStar(S,ev,r,T.n===S.star2?2:1);}
      else{if(B.id==='xmas'){fall(S,ev,p,1);S.phase='end';return ev;}ev.push({t:'none',p});}
      if(S.left>0)walk(S,ev,r);else land(S,ev,r);return ev;}
    case 'steal':{if(a.a!=='steal')return null;if(!S.opts.includes(a.o))return null;const o=S.pl[a.o];S.opts=null;S.phase='end';
      if(a.w==='star'){if(q.orn<30||o.st<1){S.phase='steal';S.opts=others(S,p).filter(x=>S.pl[x].orn>0||S.pl[x].st>0);return null;}add(S,p,-30);o.st--;q.st++;ev.push({t:'thief',p,o:a.o,w:'star'});}
      else{const v=Math.min(o.orn,5+Math.floor(r()*8));add(S,a.o,-v);add(S,p,v);ev.push({t:'thief',p,o:a.o,w:'orn',v});}return ev;}
    case 'ev':{if(a.a!=='ev'||!S.opts[a.i])return null;if(S.pas)passed(S,ev,r,p,S.opts[a.i]);else resolve(S,ev,r,p,S.opts[a.i]);return ev;}
    case 'mini':startMg(S,ev,r,'turn');return ev;
    case 'end':nextTurn(S,ev,r);return ev;
    case 'mg':{if(a.a!=='mgdone')return null;const def=MGS.find(m=>m.id===S.mg.id),{win,pay}=rankMg(S.mg,def,a.sc||{},S.order);const m={};for(const x of S.order)m[x]=add(S,x,pay[x]);for(const w of win)S.pl[w].mg++;
      ev.push({t:'mgres',mg:S.mg,sc:a.sc||{},win,m});const af=S.after;S.mg=null;S.after=null;
      if(af==='turn'){S.phase='end';return ev;}
      S.round++;if(S.round>S.turns){S.round=S.turns;S.phase='final';return ev;}
      S.cur=0;S.left=0;ev.push({t:'round',n:S.round});boardTurn(S,ev,r);begin(S,ev);return ev;}
    case 'final':{for(const[k,n,d]of BONUS){const mx=Math.max(...S.order.map(x=>S.pl[x][k]));if(mx<1)continue;const w=S.order.filter(x=>S.pl[x][k]===mx);for(const x of w)S.pl[x].st++;ev.push({t:'bonus',k,n,d,w,v:mx});}
      endNow(S);S.ended=0;ev.push(...placing(S));return ev;}
  }return null;}
export const needs=S=>({turn:1,junction:1,star:1,steal:1,ev:1}[S.phase]?S.order[S.cur]:null);
export const AUTO={order:'go',mini:'go',end:'go',final:'go'};
// computer choices. lv 1 easy, 2 medium, 3 hard. Dice are always fair.
const value=(from,n)=>{let v=0,c=n;for(let i=0;i<6;i++){const t=NODES[c].t;if(c===B.TOP)break;v+=t==='g'?1:t==='r'?-1.2:t==='k'?-2.5:t==='tree'||t==='thief'?1.5:0;c=NODES[c].next[0];}return v;};
export function cpu(S,r){useBoard(S);const p=S.order[S.cur],q=S.pl[p],lv=q.cpu?(q.lv===3&&r()<.18?2:q.lv||2):2,odds=[.35,.7,.9][lv-1];
  if(S.phase==='turn'&&riding(S,p)){const L=B.LOW,V={up:13,gift:9,g:4,bulb:3,r:-3,poi:-6,k:-7,snap:-9,jack:-11},v=i=>L[i]==null?-14:(V[S.tt[L[i]]]??0)+i*.55-(S.traps.some(t=>t.n===L[i]&&t.by!==p)?8:0);
    const s=L.map((n,i)=>[lv===1?r():v(i)*.6+(v(i-1)+v(i+1))*.2+r()*(lv===3?1:5),n]).sort((x,y)=>y[0]-x[0])[0][1];return{a:'jump',x:B.ang(s)+(r()*2-1)*[3,1.5,.8][lv-1]*B.GAPA};}
  if(S.phase==='turn'){if(!S.used&&q.items.length){if(q.items.includes('warp')&&q.orn>=Math.min(...targets(S).map(t=>price(q,t)))&&(lv>1||r()<.4))return{a:'item',k:'warp'};if(q.items.includes('dice')&&r()<odds)return{a:'item',k:'dice'};
      for(const k of['coaltrap','icetrap'])if(q.items.includes(k)&&r()<odds*.9){const c=ahead(q.pos,6).filter(n=>!starAt(S,n)&&!S.traps.some(t=>t.n===n));if(!c.length)continue;let n=pick(r,c);if(lv===3){const hits=n=>others(S,p).filter(o=>{const d=dist(S.pl[o].pos,n);return d>0&&d<=10;}).length;n=c.slice().sort((x,y)=>hits(y)-hits(x))[0];}return{a:'item',k,n};}}return{a:'roll'};}
  if(S.phase==='junction'){const key=q.items.includes('key');const d=S.opts.map(n=>[toStar(S,n,key),n]).sort((x,y)=>x[0]-y[0]);if(lv===1)return{a:'dir',to:pick(r,S.opts)};
    if(lv===3){if(q.orn>=12)return{a:'dir',to:d[0][1]};return{a:'dir',to:S.opts.slice().sort((x,y)=>value(q.pos,y)-value(q.pos,x))[0]};}
    return{a:'dir',to:r()<(q.orn>=14?.92:.6)?d[0][1]:pick(r,S.opts)};}
  if(S.phase==='star')return{a:'buy',y:true};
  if(S.phase==='ev'){if(lv===1)return{a:'ev',i:Math.floor(r()*S.opts.length)};const key=q.items.includes('key'),now=toStar(S,q.pos,key),rich=q.orn>=Math.min(...targets(S).map(t=>price(q,t)))-4;const near=others(S,p).filter(o=>S.pl[o].orn>=COST&&toStar(S,S.pl[o].pos)<9).length,cnt=L=>others(S,p).filter(o=>(L||[]).includes(S.pl[o].pos)).length;
    const f=x=>{let v=(x.g||0)-(x.c||0);if(x.d!=null&&x.k!=='stay'&&x.k!=='send')v+=Math.max(-14,Math.min(20,now-x.d))*(rich?.8:.3)+(x.d===0&&rich?12:0);const k=S.ek+'.'+x.k;
      if(x.o&&S.ek==='cane')v+=(S.pl[x.o].pos-q.pos)*.6;if(B.id==='xmas'&&x.d===0&&q.orn<price(q,targets(S)[0]))v-=25;
      return v+({'shop.dice':10,'shop.key':B.closed.length?6:0,'shop.coaltrap':9,'shop.icetrap':6,'shop.stay':q.orn>24?0:4,'house.knock':x.odds===1?30:x.odds===2?18:12,'climb.climb':2,'dn.drop':2,'lever.flip':links(S).reduce((a,l)=>a+(dist(q.pos,l.up?l.b:l.a)<9?5:0),0),'war.f':S.war*2+(NODES[q.pos].rl==='f'?3:0),'war.i':-S.war*2+(NODES[q.pos].rl==='i'?3:0),'gey.go':S.rg!==NODES[q.pos].rl?5:-4,'poi.stuck':-5,'wrap.stuck':-5,'poi.fling':5,'wrap.fling':5,'bulb.plug':-7.2,'k.face':-7-q.orn*.12-q.st*2,'lake.dash':-9,'caramel.stuck':rich&&now<4?-1:-5,'caramel.fling':near?7:4,'bliz.blow':2+near*5,'bliz.freeze':4+near*3,'yeti.star':near&&now>9?14:0,'aurora.item':7,'aurora.deal':now<25?8.5:5,'slope.go':cnt(B.SLOPE)*6,'river.ride':cnt(B.RIVER)*5,'train.ride':cnt(B.CROSS)*10,'train.send':cnt(B.CROSS)*10}[k]||0);};
    let L=S.opts.map((x,i)=>[f(x)+r()*(lv===3?2:9),i]).sort((a,b)=>b[0]-a[0]);return{a:'ev',i:L[0][1]};}
  if(S.phase==='steal'){const s=S.opts.filter(o=>S.pl[o].st>0);const c=S.opts.filter(o=>S.pl[o].orn>0);if(lv===1)return{a:'steal',o:pick(r,c.length?c:S.opts),w:'orn'};if(q.orn>=30&&s.length)return{a:'steal',o:s.sort((x,y)=>S.pl[y].st-S.pl[x].st)[0],w:'star'};return c.length?{a:'steal',o:c.sort((x,y)=>S.pl[y].orn-S.pl[x].orn)[0],w:'orn'}:{a:'steal',o:S.opts[0],w:'orn'};}
}
// 3rd, then 2nd, then the winner
export const placing=S=>[3,2,1].filter(k=>S.rank[k-1]).map(k=>({t:'place',k,p:S.rank[k-1]})).concat({t:'end'});
export function endNow(S){S.rank=S.order.slice().sort((x,y)=>S.pl[y].st-S.pl[x].st||S.pl[y].orn-S.pl[x].orn);S.phase='over';S.mg=null;S.opts=null;S.ended=1;return S;}
