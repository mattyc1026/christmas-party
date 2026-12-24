# turns the raw renders into the small files the game loads
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys
B='/tmp/bake/F_';A='a/'
c=Image.open(B+'chars.png');e=Image.open(B+'extra.png')
s=Image.new('RGBA',(960,250*13));s.paste(c,(0,0));s.paste(e,(0,2500));s.save(A+'chars.webp',quality=86,alpha_quality=90,method=6)
Image.open(B+'items.png').save(A+'items.webp',quality=86,alpha_quality=90,method=6)
Image.open(B+'big.png').save(A+'big.webp',quality=86,alpha_quality=90,method=6)
Image.open(B+'yeti.png').save(A+'yeti.webp',quality=88,alpha_quality=92,method=6)
Image.open(B+'tiles.png').save(A+'tiles.webp',quality=88,alpha_quality=92,method=6)
Image.open(B+'rulers.png').save(A+'rulers.webp',quality=86,alpha_quality=92,method=6)
Image.open(B+'train.png').save(A+'train.webp',quality=72,alpha_quality=90,method=6)
# two sizes of every board, and a small picture for the lobby
for k in ['north','candy','ice','work','realm','xmas']:
  for z in ['','L']:Image.open(B+k+z+'.png').convert('RGB').save(A+f'm_{k}{z}.webp',quality=76,method=6)
  t=Image.open(B+k+'.png').convert('RGB');w,h=t.size;H=min(h,round(w/1.28));t=t.crop((0,(h-H)//2,w,(h-H)//2+H));t.resize((360,round(360*H/w)),Image.LANCZOS).save(A+f't_{k}.webp',quality=80,method=6)
for k in ['snow','ice','shop','room','roof','slope']:Image.open(B+f'bg_{k}.png').convert('RGB').save(A+f'bg_{k}.webp',quality=80,method=6)
Image.open(B+'chase.png').save(A+'chase.webp',quality=88,alpha_quality=92,method=6)
# app icon: square off the white corners by extending the artwork's own colors outward
ic=Image.open(sys.argv[1]).convert('RGB');W=ic.width;S=4
m=Image.new('L',(W*2,W*2),0);ImageDraw.Draw(m).rounded_rectangle((16,16,W*2-16,W*2-16),radius=int(W*2*.232),fill=255);m=m.resize((W,W),Image.LANCZOS)
a=np.asarray(ic).astype(float);w=(np.asarray(m)>250).astype(float)[...,None];num=a*w;den=w.copy()
fill=np.zeros_like(a);have=np.zeros((W,W,1))
import cv2
for r in (6,14,30,60,120,240):
  k=(2*r+1,2*r+1);n=cv2.blur(num,k);d=cv2.blur(den,k).reshape(W,W,1)
  ok=(d>.02)&(have==0);fill=np.where(ok,n/np.maximum(d,1e-6),fill);have=np.where(ok,1,have)
fill=cv2.blur(fill,(25,25))
mm=(np.asarray(m)/255.)[...,None];full=Image.fromarray(np.clip(a*mm+fill*(1-mm),0,255).astype('uint8'))
for z in (64,180,192,512):full.resize((z,z),Image.LANCZOS).save(A+f'icon-{z}.png')
lg=ic.convert('RGBA');lg.putalpha(m);lg.resize((720,720),Image.LANCZOS).save(A+'logo.webp',quality=86,method=6)
full.save('/tmp/bake/iconfull.png')
