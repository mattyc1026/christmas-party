// Room sync. One small interface; Firebase in the real app, a local relay in tests.
import {initializeApp} from 'firebase/app';
import {getDatabase,ref,set,update,push,remove,get,onValue,onChildAdded,onDisconnect,runTransaction,serverTimestamp,goOffline,goOnline,forceWebSockets} from 'firebase/database';
let db,offs=0,base='';
const R=p=>ref(db,base+(p?'/'+p:''));
export const net={
  // without this a dropped connection comes back on a much slower kind
  init(){forceWebSockets();const app=initializeApp({databaseURL:'https://christmas-party-9c553-default-rtdb.firebaseio.com'});db=getDatabase(app);onValue(ref(db,'.info/serverTimeOffset'),s=>{offs=s.val()||0;});},
  now:()=>Date.now()+offs,
  room(c){base='rooms/'+c;},
  set:(p,v)=>set(R(p),v),update:(p,v)=>update(R(p),v),push:(p,v)=>push(R(p),v),remove:p=>remove(R(p)),
  get:async p=>(await get(R(p))).val(),
  on(p,cb){const r=R(p);const u=onValue(r,s=>cb(s.val()));return u;},
  onAdd(p,cb){return onChildAdded(R(p),s=>cb(s.val(),s.key));},
  tx:async(p,fn)=>{const r=await runTransaction(R(p),fn,{applyLocally:false});return r.committed;},
  online(cb){return onValue(ref(db,'.info/connected'),s=>cb(!!s.val()));},
  onDrop(p){return onDisconnect(R(p)).remove();},
  // drops a connection that has gone quiet and opens a new one
  kick(){goOffline(db);goOnline(db);},
  stamp:()=>serverTimestamp(),
};
