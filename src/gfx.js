import {ITEMS,BIG,CHARS,EXTRA,POSES} from './names.js';
export const CW=240,CH=250,IS=160,BW=360,BH=260;
export const COLOR={reindeer:'#d98a4b',snowman:'#55b4ff',santa:'#ff4353',mrsclaus:'#ff9ecb',candycane:'#ff7f5e',elf:'#2fcf6d',gingerman:'#ffae34',gingerwoman:'#ff66c8',nutcracker:'#4a72ff',princess:'#a98bff',krampus:'#8b2f4a'};
export const CNAME={reindeer:'Reindeer',snowman:'Snowman',santa:'Santa',mrsclaus:'Mrs. Claus',candycane:'Candy Cane',elf:'Elf',gingerman:'Gingerbread Man',gingerwoman:'Gingerbread Woman',nutcracker:'Nutcracker',princess:'Ice Princess'};
export const TEAM=['#ff4757','#2e8bff','#ffb300','#a05cff'];
export const IM={};const row=id=>{const i=CHARS.indexOf(id);return i>=0?i:CHARS.length+EXTRA.indexOf(id);};
const col=(id,p)=>CHARS.includes(id)?Math.max(0,POSES.indexOf(p)):(p==='idle'?0:1);
export const ROWS=CHARS.length+EXTRA.length;
export function load(k,src){if(IM[k])return IM[k].p;const im=new Image();im.decoding='async';im.src=src;IM[k]=im;return im.p=im.decode().catch(()=>new Promise(r=>{if(im.complete)r();else im.onload=im.onerror=r;}));}
// puts a picture in the browser's cache without unpacking it into memory
export const warm=src=>{fetch(src).then(r=>r.blob()).catch(()=>{});};
// a soft backdrop: shrunk to a few pixels and smoothed back up once, instead of a live blur
export function soft(c,im){if(!im?.naturalWidth||!c.getContext)return;const s=document.createElement('canvas');s.width=s.height=18;const a=s.getContext('2d');a.drawImage(im,0,0,18,18);c.width=c.height=160;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,160,160);}
export const core=()=>Promise.all([load('chars','a/chars.webp'),load('items','a/items.webp')]);
export function drawChar(g,id,pose,x,y,h,flip,rot=0,al=1){const w=h*CW/CH;g.save();g.globalAlpha*=al;g.translate(x,y);if(rot)g.rotate(rot);if(flip)g.scale(-1,1);g.drawImage(IM.chars,col(id,pose)*CW,row(id)*CH,CW,CH,-w/2,-h*.955,w,h);g.restore();}
export function drawItem(g,n,x,y,s,rot=0,al=1,sx=1){const i=ITEMS.indexOf(n);if(rot||al!==1||sx!==1){g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);if(sx!==1)g.scale(sx,1);g.drawImage(IM.items,(i%8)*IS,(i/8|0)*IS,IS,IS,-s/2,-s/2,s,s);g.restore();}else g.drawImage(IM.items,(i%8)*IS,(i/8|0)*IS,IS,IS,x-s/2,y-s/2,s,s);}
export function drawBig(g,n,x,y,w,flip){const i=BIG.indexOf(n),h=w*BH/BW;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(IM.big,i*BW,0,BW,BH,-w/2,-h/2,w,h);g.restore();}
const el=(c)=>{const d=document.createElement('div');d.className=c;return d;};
export function domChar(id,pose,h){const d=el('sp');setChar(d,id,pose,h);return d;}
export function setChar(d,id,pose,h){const k=h/CH;d.style.cssText+=`;width:${CW*k}px;height:${h}px;background:url(a/chars.webp) ${-col(id,pose)*CW*k}px ${-row(id)*h}px/${CW*4*k}px ${ROWS*h}px no-repeat`;}
export function domItem(n,s){const d=el('sp');const i=ITEMS.indexOf(n);d.style.cssText=`width:${s}px;height:${s}px;background:url(a/items.webp) ${-(i%8)*s}px ${-(i/8|0)*s}px/${8*s}px ${Math.ceil(ITEMS.length/8)*s}px no-repeat`;return d;}
export function domBig(n,w){const d=el('sp');const i=BIG.indexOf(n),h=w*BH/BW;d.style.cssText=`width:${w}px;height:${h}px;background:url(a/big.webp) ${-i*w}px 0/${BIG.length*w}px ${h}px no-repeat`;return d;}
