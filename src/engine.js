// Pure game rules. step(S, action, rng) mutates S and returns the list of events for the screens to play.
import {B,NODES,START,gateAt,STARS,setBoard} from './board.js';
import {MGS} from './mg/list.js';
export const COST=20, MAXI=3;
export const ITEM={dice:{n:'Double Dice',d:'Roll two dice'},key:{n:'Golden Key',d:'Opens a locked gate'},coaltrap:{n:'Coal Trap',d:'Steals 10 ornaments'},icetrap:{n:'Ice Trap',d:'Freezes a player in place'},warp:{n:'Magic Snowflake',d:'Fly straight to the star'}};
export const WHEEL=[['+5','orn',5,16],['+10','orn',10,14],['Item','item',0,14],['-5','orn',-5,12],['+20','orn',20,5],['-10','orn',-10,10],['All +5','all',5,10],['Item','item',0,8],['+8','orn',8,8],['Star','star',1,3]];
export const BONUS=[['mg','Minigame Champ','Won the most minigames'],['steps','Marathon Runner','Moved the most spaces'],['gifts','Gift Magnet','Found the most gifts']];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const wpick=(r,a)=>{let t=0;for(const x of a)t+=x[x.length-1];let v=r()*t;for(const x of a){v-=x[x.length-1];if(v<=0)return x;}return a[0];};
const shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const G=(S,id)=>gateAt(id[0],id[1]);
export function dist(from,to,key=false){if(from===to)return 0;const q=[[from,0]],s=new Set([from]);while(q.length){const[n,d]=q.shift();for(const m of NODES[n].next){if(s.has(m)||(!key&&gateAt(n,m)))continue;if(m===to)return d+1;s.add(m);q.push([m,d+1]);}}return 99;}
export function ahead(from,k){const o=new Set();let f=[from];for(let i=0;i<k;i++){const g=[];for(const n of f)for(const m of NODES[n].next)if(!gateAt(n,m)&&!o.has(m)&&m!==from){o.add(m);g.push(m);}f=g;}return[...o];}
// everything but walking is stretched by PACE so there is time to take it in
export const PACE=1.28;
export const DUR={intro:2900,order:4300,round:1700,turn:1600,roll:2100,orn:900,buy:2400,starmove:3000,gift:3100,item:1300,trap:1400,trapHit:2000,gate:1300,k:5700,train:6200,sleigh:3600,slope:3400,lake:3200,swap:2900,thief:3300,wheel:5800,tree:2900,mgcard:7600,mgres:5800,warp:2300,none:900,say:1900,freeze:2500,yetistar:3400,
  river:3400,cannon:3500,spin:3500,caramel:2900,slide:3000,bliz:3600,yeti:4400,aurora:3500,bonus:9750,place:6000,end:600};
export const HALF=10,price=q=>q.deal?HALF:COST;
export const dur=evs=>evs.reduce((a,e)=>a+(e.t==='move'?e.path.length*340+80:(DUR[e.t]||0)*PACE+(e.t==='place'&&e.k===1?2600:0)),0);

export function newGame(players,turns,rng,board='north'){
  setBoard(board);const S={b:board,turns,round:1,order:[],cur:0,phase:'order',pl:{},star:0,traps:[],left:0,opts:null,mg:null,mgn:0,bag:{},after:null,skip:0,pot:B.TREE?8:0,ek:null};
  for(const p of players)S.pl[p.id]={id:p.id,n:p.n,ch:p.ch,cpu:!!p.cpu,lv:p.lv||2,orn:10,st:0,items:[],pos:START,steps:0,mg:0,gifts:0,kr:0,slow:0,deal:0};
  S.order=shuffle(rng,players.map(p=>p.id));
  S.star=pick(rng,STARS.filter(n=>dist(START,n,false)<99&&n!==START&&dist(START,n)>5&&dist(START,n)<(B.big?30:99)));
  return S;}
const add=(S,p,d)=>{const q=S.pl[p],b=q.orn;q.orn=Math.max(0,q.orn+d);return q.orn-b;};
const giveItem=(S,p,k)=>{const q=S.pl[p];if(q.items.length>=MAXI)return false;q.items.push(k);return true;};
const rItem=r=>wpick(r,[['dice',38],['key',22],['coaltrap',19],['icetrap',15],['warp',3]])[0];
const others=(S,p)=>S.order.filter(q=>q!==p);
function newStar(S,ev,r){const o=S.star;const key=S.order.some(p=>S.pl[p].items.includes('key'));const c=STARS.filter(n=>n!==o&&(key||!B.closed.includes(NODES[n].path))&&!S.order.some(p=>S.pl[p].pos===n));const nr=c.filter(n=>S.order.some(p=>{const d=dist(S.pl[p].pos,n,key);return d>3&&d<17;}));S.star=pick(r,nr.length?nr:c.length?c:STARS.filter(n=>n!==o));ev.push({t:'starmove',from:o,to:S.star});}

// walk until a decision, or land
function walk(S,ev,r){const p=S.order[S.cur],q=S.pl[p];let path=[];const flush=()=>{if(path.length){ev.push({t:'move',p,path,left:S.left});path=[];}};
  while(S.left>0){let to;
    if(S.go!=null){to=S.go;S.go=null;}
    else{const nx=NODES[q.pos].next.filter(m=>!gateAt(q.pos,m)||q.items.includes('key'));
      if(nx.length>1){flush();S.phase='junction';S.opts=nx;return;}to=nx[0];}
    const g=gateAt(q.pos,to);if(g){flush();q.items.splice(q.items.indexOf('key'),1);ev.push({t:'gate',p,id:g.id});}
    q.pos=to;q.steps++;S.left--;path.push(to);
    const ti=S.traps.findIndex(t=>t.n===to&&t.k==='icetrap'&&t.by!==p);
    if(ti>=0){const t=S.traps.splice(ti,1)[0];flush();S.left=0;ev.push({t:'trapHit',p,n:to,k:'icetrap',by:t.by});S.phase='end';return;}
    if(to===S.star){if(q.orn>=price(q)){flush();S.phase='star';return;}}
  }flush();land(S,ev,r);}
function gift(S,ev,r,p){const q=S.pl[p];q.gifts++;const box=pick(r,['gift_red','gift_green','gift_blue','gift_gold','gift_purple','bag','bag']);const x=r();
  if(x<.02){q.st++;ev.push({t:'gift',p,box,k:'star'});return;}
  if(x<.47&&q.items.length<MAXI){const k=rItem(r);giveItem(S,p,k);ev.push({t:'gift',p,box,k});return;}
  const v=5+Math.floor(r()*8);add(S,p,v);ev.push({t:'gift',p,box,k:'orn',v});}
function land(S,ev,r){const p=S.order[S.cur],q=S.pl[p],n=NODES[q.pos];S.phase='end';
  const ti=S.traps.findIndex(t=>t.n===q.pos&&t.k==='coaltrap'&&t.by!==p);
  if(ti>=0){const t=S.traps.splice(ti,1)[0];const d=-add(S,p,-10);if(S.pl[t.by])add(S,t.by,d);ev.push({t:'trapHit',p,n:q.pos,k:'coaltrap',by:t.by,d});}
  switch(n.t){
    case 'g':ev.push({t:'orn',p,d:add(S,p,3)});if(r()<(B.closed.includes(n.path)?1:.27))gift(S,ev,r,p);break;
    case 'r':{const d=add(S,p,-3),e={t:'orn',p,d};if(B.TREE){S.pot=Math.min(40,(S.pot||0)-d);e.pot=S.pot;}ev.push(e);break;}
    case 'k':case 'train':case 'sleigh':case 'slope':case 'lake':case 'globe':case 'river':case 'cannon':case 'spin':case 'caramel':case 'slide':case 'bliz':case 'yeti':case 'aurora':{
      const o=choices(S,p,n.t);S.ek=n.t;if(o.length===1){resolve(S,ev,r,p,o[0]);break;}S.phase='ev';S.opts=o;break;}
    case 'mini':S.phase='mini';ev.push({t:'none',p,x:'mini'});break;
    case 'tree':{const v=S.pot||8;add(S,p,v);S.pot=5;ev.push({t:'tree',p,m:{[p]:v},pot:5});break;}
    case 'wheel':{const w=wpick(r,WHEEL),i=WHEEL.indexOf(w);const e={t:'wheel',p,i,x:w[0]};if(w[1]==='orn')e.d=add(S,p,w[2]);if(w[1]==='all'){e.m={};for(const o of S.order)e.m[o]=add(S,o,w[2]);}if(w[1]==='star')q.st++;if(w[1]==='item'){const k=rItem(r);if(giveItem(S,p,k))e.k=k;else e.d=add(S,p,8);}ev.push(e);break;}
    case 'thief':{const c=others(S,p).filter(o=>S.pl[o].orn>0||S.pl[o].st>0);if(!c.length){ev.push({t:'orn',p,d:add(S,p,5)});break;}S.phase='steal';S.opts=c;break;}
  }}
// Event spaces: what the player may choose, then what the choice does.
// c = price, g = gain, o = the player it hits, d = steps to the star from where it leaves you
const rank=(S,l)=>l.slice().sort((x,y)=>S.pl[y].st-S.pl[x].st||S.pl[y].orn-S.pl[x].orn);
export function choices(S,p,t){const q=S.pl[p],can=c=>q.orn>=c,key=q.items.includes('key');const D=n=>{const d=dist(n,S.star,key);return d<99?d:null;};const top=rank(S,others(S,p))[0],o=[];const put=(k,x={})=>o.push({k,...x});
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
    case 'aurora':put('orn',{g:8});if(q.items.length<MAXI)put('item');if(!q.deal)put('deal');break;
  }return o;}
function resolve(S,ev,r,p,x){const q=S.pl[p],t=S.ek,from=q.pos;S.phase='end';S.opts=null;S.ek=null;S.left=0;const say=(k,d=0)=>ev.push({t:'say',p,k,d});
  // dropped next to a star you can afford: buy it
  const arrive=()=>{if(q.pos!==from&&q.pos===S.star&&q.orn>=price(q))S.phase='star';};
  const sweep=(L,out,d)=>others(S,p).filter(o=>L.includes(S.pl[o].pos)).map(o=>{const f=S.pl[o].pos;S.pl[o].pos=out;return[o,add(S,o,d),f];});
  const sum=w=>w.reduce((a,x)=>a-x[1],0);
  switch(t+'.'+x.k){
    case 'k.pay':say('bribe',add(S,p,-8));break;
    case 'k.face':krampus(S,ev,r,p);break;
    case 'train.ride':case 'train.send':{const to=B.TRAINS.find(n=>n!==from),hit=others(S,p).filter(o=>B.CROSS.includes(S.pl[o].pos)).map(o=>{const a=S.pl[o].pos,b=B.back(a,3);S.pl[o].pos=b;return[o,add(S,o,-10),a,b];});const g=hit.reduce((a,h)=>a-h[1],0);add(S,p,g);const e={t:'train',p,from,to,hit,g};if(x.k==='send')e.stay=1;else q.pos=to;ev.push(e);break;}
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
    default:ev.push({t:'none',p});
  }arrive();}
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
function nextTurn(S,ev,r){S.cur++;S.opts=null;S.left=0;S.go=null;
  if(S.cur>=S.order.length){startMg(S,ev,r,'round');return;}
  S.phase='turn';ev.push({t:'turn',p:S.order[S.cur]});}

export function step(S,a,r){setBoard(S.b);const ev=[];const p=S.order[S.cur],q=S.pl[p];
  switch(S.phase){
    case 'order':ev.push({t:'intro'},{t:'order',o:S.order.slice()},{t:'starmove',to:S.star},{t:'round',n:1},{t:'turn',p:S.order[0]});S.cur=0;S.phase='turn';return ev;
    case 'turn':
      if(a.a==='item'){const i=q.items.indexOf(a.k);if(i<0||S.used||a.k==='key')return null;
        if(a.k==='coaltrap'||a.k==='icetrap'){if(!ahead(q.pos,6).includes(a.n)||S.traps.some(t=>t.n===a.n)||a.n===S.star)return null;q.items.splice(i,1);S.traps.push({n:a.n,k:a.k,by:p});ev.push({t:'trap',p,n:a.n,k:a.k});S.used=1;return ev;}
        q.items.splice(i,1);S.used=1;
        if(a.k==='dice'){S.dbl=1;ev.push({t:'item',p,k:'dice'});return ev;}
        if(a.k==='warp'){ev.push({t:'warp',p,from:q.pos,to:S.star});q.pos=S.star;S.used=0;S.left=0;if(q.orn>=price(q))S.phase='star';else S.phase='end';return ev;}
        return null;}
      if(a.a!=='roll')return null;
      {const sl=q.slow;q.slow=0;S.ek=null;const d=[1+Math.floor(r()*(sl?3:10))];if(S.dbl)d.push(1+Math.floor(r()*10));S.left=d.reduce((x,y)=>x+y);S.dbl=0;S.used=0;ev.push({t:'roll',p,d});walk(S,ev,r);return ev;}
    case 'junction':if(a.a!=='dir'||!S.opts.includes(a.to))return null;S.go=a.to;S.opts=null;walk(S,ev,r);return ev;
    case 'star':if(a.a!=='buy')return null;
      if(a.y){const c=price(q);add(S,p,-c);q.deal=0;q.st++;ev.push({t:'buy',p,c});newStar(S,ev,r);}else ev.push({t:'none',p});
      if(S.left>0)walk(S,ev,r);else if(a.w)S.phase='end';else land(S,ev,r);return ev;
    case 'steal':{if(a.a!=='steal')return null;if(!S.opts.includes(a.o))return null;const o=S.pl[a.o];S.opts=null;S.phase='end';
      if(a.w==='star'){if(q.orn<30||o.st<1){S.phase='steal';S.opts=others(S,p).filter(x=>S.pl[x].orn>0||S.pl[x].st>0);return null;}add(S,p,-30);o.st--;q.st++;ev.push({t:'thief',p,o:a.o,w:'star'});}
      else{const v=Math.min(o.orn,5+Math.floor(r()*8));add(S,a.o,-v);add(S,p,v);ev.push({t:'thief',p,o:a.o,w:'orn',v});}return ev;}
    case 'ev':{if(a.a!=='ev'||!S.opts[a.i])return null;resolve(S,ev,r,p,S.opts[a.i]);return ev;}
    case 'mini':startMg(S,ev,r,'turn');return ev;
    case 'end':nextTurn(S,ev,r);return ev;
    case 'mg':{if(a.a!=='mgdone')return null;const def=MGS.find(m=>m.id===S.mg.id),{win,pay}=rankMg(S.mg,def,a.sc||{},S.order);const m={};for(const x of S.order)m[x]=add(S,x,pay[x]);for(const w of win)S.pl[w].mg++;
      ev.push({t:'mgres',mg:S.mg,sc:a.sc||{},win,m});const af=S.after;S.mg=null;S.after=null;
      if(af==='turn'){S.phase='end';return ev;}
      S.round++;if(S.round>S.turns){S.round=S.turns;S.phase='final';return ev;}
      S.cur=0;S.phase='turn';S.left=0;ev.push({t:'round',n:S.round},{t:'turn',p:S.order[0]});return ev;}
    case 'final':{for(const[k,n,d]of BONUS){const mx=Math.max(...S.order.map(x=>S.pl[x][k]));if(mx<1)continue;const w=S.order.filter(x=>S.pl[x][k]===mx);for(const x of w)S.pl[x].st++;ev.push({t:'bonus',k,n,d,w,v:mx});}
      endNow(S);S.ended=0;ev.push(...placing(S));return ev;}
  }return null;}
export const needs=S=>({turn:1,junction:1,star:1,steal:1,ev:1}[S.phase]?S.order[S.cur]:null);
export const AUTO={order:'go',mini:'go',end:'go',final:'go'};
// computer choices. lv 1 easy, 2 medium, 3 hard. Dice are always fair.
const value=(from,n)=>{let v=0,c=n;for(let i=0;i<6;i++){const t=NODES[c].t;v+=t==='g'?1:t==='r'?-1.2:t==='k'?-2.5:t==='tree'||t==='thief'?1.5:0;c=NODES[c].next[0];}return v;};
export function cpu(S,r){setBoard(S.b);const p=S.order[S.cur],q=S.pl[p],lv=q.cpu?q.lv||2:2,odds=[.35,.7,1][lv-1];
  if(S.phase==='turn'){if(!S.used&&q.items.length){if(q.items.includes('warp')&&q.orn>=price(q)&&(lv>1||r()<.4))return{a:'item',k:'warp'};if(q.items.includes('dice')&&r()<odds)return{a:'item',k:'dice'};
      for(const k of['coaltrap','icetrap'])if(q.items.includes(k)&&r()<odds*.9){const c=ahead(q.pos,6).filter(n=>n!==S.star&&!S.traps.some(t=>t.n===n));if(!c.length)continue;let n=pick(r,c);if(lv===3){const hits=n=>others(S,p).filter(o=>{const d=dist(S.pl[o].pos,n);return d>0&&d<=10;}).length;n=c.slice().sort((x,y)=>hits(y)-hits(x))[0];}return{a:'item',k,n};}}return{a:'roll'};}
  if(S.phase==='junction'){const key=q.items.includes('key');const d=S.opts.map(n=>[dist(n,S.star,key),n]).sort((x,y)=>x[0]-y[0]);if(lv===1)return{a:'dir',to:pick(r,S.opts)};
    if(lv===3){if(q.orn>=12)return{a:'dir',to:d[0][1]};return{a:'dir',to:S.opts.slice().sort((x,y)=>value(q.pos,y)-value(q.pos,x))[0]};}
    return{a:'dir',to:r()<(q.orn>=14?.92:.6)?d[0][1]:pick(r,S.opts)};}
  if(S.phase==='star')return{a:'buy',y:true};
  if(S.phase==='ev'){if(lv===1)return{a:'ev',i:Math.floor(r()*S.opts.length)};const key=q.items.includes('key'),now=dist(q.pos,S.star,key),rich=q.orn>=price(q)-4;const near=others(S,p).filter(o=>S.pl[o].orn>=COST&&dist(S.pl[o].pos,S.star)<9).length,cnt=L=>others(S,p).filter(o=>(L||[]).includes(S.pl[o].pos)).length;
    const f=x=>{let v=(x.g||0)-(x.c||0);if(x.d!=null&&x.k!=='stay'&&x.k!=='send')v+=Math.max(-14,Math.min(20,now-x.d))*(rich?.8:.3)+(x.d===0&&rich?12:0);const k=S.ek+'.'+x.k;
      return v+({'k.face':-7-q.orn*.12-q.st*2,'lake.dash':-9,'caramel.stuck':rich&&now<4?-1:-5,'caramel.fling':near?7:4,'bliz.blow':2+near*5,'bliz.freeze':4+near*3,'yeti.star':near&&now>9?14:0,'aurora.item':7,'aurora.deal':now<25?8.5:5,'slope.go':cnt(B.SLOPE)*6,'river.ride':cnt(B.RIVER)*5,'train.ride':cnt(B.CROSS)*10,'train.send':cnt(B.CROSS)*10}[k]||0);};
    let L=S.opts.map((x,i)=>[f(x)+r()*(lv===3?.5:9),i]).sort((a,b)=>b[0]-a[0]);return{a:'ev',i:L[0][1]};}
  if(S.phase==='steal'){const s=S.opts.filter(o=>S.pl[o].st>0);const c=S.opts.filter(o=>S.pl[o].orn>0);if(lv===1)return{a:'steal',o:pick(r,c.length?c:S.opts),w:'orn'};if(q.orn>=30&&s.length)return{a:'steal',o:s.sort((x,y)=>S.pl[y].st-S.pl[x].st)[0],w:'star'};return c.length?{a:'steal',o:c.sort((x,y)=>S.pl[y].orn-S.pl[x].orn)[0],w:'orn'}:{a:'steal',o:S.opts[0],w:'orn'};}
}
// 3rd, then 2nd, then the winner
export const placing=S=>[3,2,1].filter(k=>S.rank[k-1]).map(k=>({t:'place',k,p:S.rank[k-1]})).concat({t:'end'});
export function endNow(S){S.rank=S.order.slice().sort((x,y)=>S.pl[y].st-S.pl[x].st||S.pl[y].orn-S.pl[x].orn);S.phase='over';S.mg=null;S.opts=null;S.ended=1;return S;}
