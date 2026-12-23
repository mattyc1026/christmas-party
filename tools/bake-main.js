import {init,render,THREE,G,PI} from './kit.js';
import {ROSTER,EXTRA,POSES,buildChar} from './chars.js';
init();
export function sprite(obj,w,h,span,cy,o={}){const s=new THREE.Scene();s.add(obj);const el=o.el??.2,d=20;const cam=new THREE.OrthographicCamera(-span*w/h/2,span*w/h/2,span/2,-span/2,.1,60);const cx=o.cx||0;
  cam.position.set(cx,cy+Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(cx,cy,0);cam.updateMatrixWorld();const c=render(s,cam,w,h,{size:span*.8,center:[0,cy,0],passes:o.passes||20,sunI:2.7,skyI:1.5,envI:.6,fill:.5,...o});return c;}
window.chars=(list,poses,w,h,passes)=>{const c=document.createElement('canvas');c.width=w*poses.length;c.height=h*list.length;const g=c.getContext('2d');list.forEach((id,j)=>poses.forEach((p,i)=>{const o=buildChar(id,p);const big=id==='krampus';o.rotation.y=-.22;if(p==='hop')o.position.y=.08;g.drawImage(sprite(o,w,h,big?3.7:2.95,big?1.6:1.36,{passes}),i*w,j*h);}));return c.toDataURL('image/png');};
import {buildItem,buildBig} from './items.js';import {ITEMS,BIG} from '../src/names.js';
window.items=(sz,cols,passes)=>{const c=document.createElement('canvas');c.width=sz*cols;c.height=sz*Math.ceil(ITEMS.length/cols);const g=c.getContext('2d');ITEMS.forEach((n,i)=>{const o=buildItem(n);o.rotation.y=-.35+(n==='star'||n==='warp'||n==='target'?.2:0);g.drawImage(sprite(o,sz,sz,2.15,.9,{el:.38,passes}),(i%cols)*sz,(i/cols|0)*sz);});return c.toDataURL('image/png');};
window.bigs=(w,h,passes)=>{const c=document.createElement('canvas');c.width=w*BIG.length;c.height=h;const g=c.getContext('2d');BIG.forEach((n,i)=>g.drawImage(sprite(buildBig(n),w,h,3.1,1.25,{el:.5,passes}),i*w,0));return c.toDataURL('image/png');};
import {renderBoard} from './scene.js';window.board=(p,s)=>renderBoard(p,s).toDataURL('image/png');
import {bg} from './bgs.js';window.bg=(k,px,p)=>bg(k,px,p).toDataURL('image/png');
window.ITEMS=ITEMS;window.chase=passes=>{const L=[['granny','idle'],['granny','hop'],['granny','win'],['granny','lose'],['mount','idle'],['mount','hop'],['mount','win']];const c=document.createElement('canvas');c.width=240*L.length;c.height=250;const g=c.getContext('2d');L.forEach(([k,p],i)=>{const o=buildChar(k,p);o.rotation.y=0;g.drawImage(sprite(o,240,250,k==='mount'?2.75:2.95,k==='mount'?1.22:1.36,{passes,el:k==='mount'?.34:.26}),i*240,0);});return c.toDataURL('image/png');};
window.ROSTER=ROSTER;window.EXTRA=EXTRA;window.POSES=POSES;window.ready=1;
