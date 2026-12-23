// tiny synth: bells, pops and three public domain carols (all written before 1900)
let ac,out,mus,muted=false;try{muted=localStorage.getItem('cp_mute')==='1';}catch{}
export const isMuted=()=>muted;
export function setMute(v){muted=v;try{localStorage.setItem('cp_mute',v?'1':'0');}catch{}if(out)out.gain.value=v?0:.8;}
export function unlock(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=muted?0:.8;out.connect(ac.destination);mus=ac.createGain();mus.gain.value=.16;mus.connect(out);}if(ac.state!=='running')ac.resume?.();}
function tone(f,t,d,type='sine',v=.3,to=null,dst=out){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(dst);o.start(t);o.stop(t+d+.03);}
let nb;function noise(t,d,v,f=2000,q=1){if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.5,d+.05);}
export const bell=(f,v=.25,dst)=>{if(!ac)return;const t=ac.currentTime;tone(f,t,.9,'sine',v,null,dst);tone(f*2.76,t,.4,'sine',v*.3,null,dst);tone(f*5.4,t,.15,'sine',v*.15,null,dst);};
export const N=n=>440*2**((n-69)/12);
const seq=(ns,dt,type='triangle',v=.22,d=.25)=>ns.forEach((n,i)=>tone(N(n),ac.currentTime+i*dt,d,type,v));
let last={};
export function sfx(k){if(!ac||muted||ac.state!=='running')return;const n=performance.now();if(last[k]&&n-last[k]<45)return;last[k]=n;const t=ac.currentTime;
  ({tap:()=>tone(620,t,.07,'triangle',.18,420),hop:()=>tone(300,t,.12,'sine',.22,620),good:()=>seq([79,84],.06,'triangle',.2,.16),bad:()=>tone(190,t,.25,'sawtooth',.12,90),orn:()=>seq([84,88,91],.055,'sine',.2,.3),lose:()=>seq([67,63,58],.09,'triangle',.18,.25),
   star:()=>seq([72,76,79,84,88,91,96],.08,'triangle',.24,.5),gift:()=>{noise(t,.18,.2,3000);seq([72,79,84],.09,'triangle',.2,.3);},roll:()=>{for(let i=0;i<6;i++)noise(t+i*.07,.04,.22,900+i*160,3);},stop:()=>seq([72,84],.05,'square',.09,.12),
   krampus:()=>{tone(70,t,1.3,'sawtooth',.3,42);tone(74,t,1.3,'square',.12,40);noise(t,1,.12,300);},train:()=>{tone(620,t,.7,'triangle',.12);tone(780,t,.7,'triangle',.12);tone(620,t+.8,.9,'triangle',.12);tone(780,t+.8,.9,'triangle',.12);for(let i=0;i<12;i++)noise(t+1+i*.16,.08,.16,500);},
   whoosh:()=>noise(t,.45,.25,900,.6),boom:()=>{noise(t,.5,.5,220,.6);tone(120,t,.45,'sine',.45,34);},crash:()=>{noise(t,1.3,.34,5200,.5);noise(t,.5,.3,2600,.6);tone(96,t,.5,'sine',.4,44);},twinkle:()=>{for(let i=0;i<14;i++)tone(N(84+[0,4,7,11,12,16,19][i%7]+(i>6?5:0)),t+i*.13,.5,'sine',.1);},crack:()=>{noise(t,.12,.4,2600,2);noise(t+.12,.2,.25,1500,2);},hit:()=>{noise(t,.1,.35,700);tone(160,t,.13,'sine',.3,70);},tick:()=>tone(880,t,.05,'square',.06),go:()=>seq([72,79,84],.03,'square',.09,.3),
   win:()=>seq([72,72,72,76,79,84],.11,'triangle',.24,.4),card:()=>noise(t,.07,.2,4000,1),spin:()=>tone(1200,t,.025,'square',.05),avalanche:()=>{noise(t,1.6,.4,200,.5);noise(t,1.6,.2,600,.5);},splash:()=>noise(t,.4,.3,1100,.7),
  })[k]?.();}
// a snare roll that swells until the reveal
export function drumroll(ms){if(!ac||muted||ac.state!=='running')return;const t=ac.currentTime,n=Math.floor(ms/42);for(let i=0;i<n;i++){const k=i/n;noise(t+i*.042,.05,(.05+.2*k*k)*(i%2?1:.8),1500+k*900,.8);if(i%6===0)tone(92,t+i*.042,.12,'sine',.1+.22*k,60);}}
// melody: [midi, beats]
const J='76 1,76 1,76 2,76 1,76 1,76 2,76 1,79 1,72 1.5,74 .5,76 4,77 1,77 1,77 1.5,77 .5,77 1,76 1,76 1,76 .5,76 .5,76 1,74 1,74 1,76 1,74 2,79 2,76 1,76 1,76 2,76 1,76 1,76 2,76 1,79 1,72 1.5,74 .5,76 4,77 1,77 1,77 1.5,77 .5,77 1,76 1,76 1,76 .5,76 .5,79 1,79 1,77 1,74 1,72 4';
const D='79 1.5,77 .5,76 1,74 1,72 1,74 1,76 1,72 1,74 .5,76 .5,77 .5,74 .5,76 1.5,74 .5,72 1,71 1,72 2,79 1.5,77 .5,76 1,74 1,72 1,74 1,76 1,72 1,74 .5,76 .5,77 .5,74 .5,76 1.5,74 .5,72 1,71 1,72 2,74 1.5,76 .5,77 1,74 1,76 1.5,77 .5,79 1,74 1,76 .5,78 .5,79 1,81 .5,83 .5,84 1,83 1,81 1,79 2,79 1.5,77 .5,76 1,74 1,72 1,74 1,76 1,72 1,81 .5,81 .5,81 .5,81 .5,79 1.5,77 .5,76 1,74 1,72 2';
const W='67 1,72 1,72 .5,74 .5,72 .5,71 .5,69 1,69 1,69 1,74 1,74 .5,76 .5,74 .5,72 .5,71 1,67 1,67 1,76 1,76 .5,77 .5,76 .5,74 .5,72 1,69 1,67 .5,67 .5,69 1,74 1,71 1,72 2';
export const parse=s=>s.split(',').map(x=>x.trim().split(' ').map(Number));
export const JINGLE=parse(J);const SONGS=[[JINGLE,.27],[parse(D),.25],[parse(W),.3]];
let on=false,tm=0,si=0,ni=0,nt=0;
export function music(v){if(v===on)return;on=v;clearInterval(tm);if(!v||!ac)return;nt=ac.currentTime+.1;tm=setInterval(()=>{if(!on||ac.state!=='running'||document.hidden)return;if(nt<ac.currentTime)nt=ac.currentTime+.05;while(nt<ac.currentTime+.4){const[s,b]=SONGS[si];const[n,l]=s[ni];tone(N(n),nt,l*b*1.5+.15,'triangle',.5,null,mus);tone(N(n+12),nt,.18,'sine',.16,null,mus);if(l>=1)tone(N((n%12)+36+((n%12)>7?0:12)),nt,l*b,'sine',.42,null,mus);nt+=l*b;if(++ni>=s.length){ni=0;si=(si+1)%SONGS.length;nt+=.9;}}},120);}
