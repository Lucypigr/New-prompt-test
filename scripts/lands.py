"""Draw original pixel tiles, relief, edge banks, props and layered poses. Run from repo root."""
import json,random,math,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageColor,ImageFilter
import numpy as np
from math import pi,cos,sin
rows=json.load(open('src/frontier.json'))
root=Path('public/lands');root.mkdir(exist_ok=True)
R=random.uniform;I=random.randint;pick=random.choice
ink='#090c19';gold='#e4a454';cream='#fff4bf';iron='#a3b0bd'
def rgb(c):return ImageColor.getrgb(c) if isinstance(c,str) else c
def mix(a,b,t):return tuple(min(255,max(0,round(x+(y-x)*t))) for x,y in zip(rgb(a),rgb(b)))
def tone(a,t):return mix('#000000',a,t)
def canvas(w,h,bg=None):
 global im,d
 im=Image.new('RGBA',(w,h),bg);d=ImageDraw.Draw(im)
def rect(c,x,y,w,h):
 if w>=1 and h>=1:d.rectangle((int(x),int(y),int(x)+w-1,int(y)+h-1),fill=c)
def dot(c,x,y,r=1,h=None):
 h=r if h==None else h
 d.ellipse((x-r,y-h,x+r,y+h),fill=c)
def line(c,*pts,w=1):d.line(pts,fill=c,width=w)
def poly(c,*pts):d.polygon(pts,fill=c)
def glow(x,y,r,c,power=.55):
 if im.width==80:return
 m=Image.new('L',(2*r+1,2*r+1))
 g=ImageDraw.Draw(m)
 for a in range(r,0,-1):g.ellipse((r-a,r-a,r+a,r+a),int(255*power*(1-a/r)**2))
 im.paste(rgb(c)+(255,),(x-r,y-r,x+r+1,y+r+1),m)
def bevel(x,y,w,h,c):
 rect(tone(c,.38),x,y,w,h);rect(tone(c,.71),x+1,y+1,w-2,h-2)
 rect(c,x+1,y+1,w-3,h-4)
 line(tone(c,1.44),x+2,y+1,x+w-4,y+1)
 line(tone(c,1.16),x+1,y+2,x+1,y+h-4)
 for _ in range(w*h//19):
  u,v=x+I(2,w-3),y+I(2,h-3)
  rect(tone(c,R(.72,1.23)),u,v,I(1,3),1)
def facet(x,y,w,h,c):
 poly(tone(c,.45),x,y-h,x+w,y-h*.6,x+w*.78,y-2,x,y,x-w,y-3,x-w,y-h*.65)
 poly(tone(c,.89),x,y-h,x+w*.45,y-h*.5,x,y,x-w,y-h*.22,x-w,y-h*.65)
 poly(mix(c,cream,.42),x,y-h,x-w*.48,y-h*.43,x-w,y-h*.65)
 line(cream,x-w,y-h*.65,x,y-h)
def cedar(x,y,h,c):
 line(tone(c,.55),x,y,x,y-h,w=3)
 for j in range(6):
  w=h*(.20-.021*j)
  v=y-j*h*.145
  for side in [-1,1]:
   poly(c,x,v-h*.37,x+side*w,v,x+side*w*.46,v-3,x+side*w*.66,v+2,x,v-3)
   for n in range(4):line(tone(c,R(.9,1.15)),x,v-h*.22+n*3,x+side*w*.65,v-4+n*2)
def cluster(x,y,w,h,c):
 for _ in range(w*h//3+7):
  u=R(-1,1);v=R(-1,1)
  if u*u+v*v>1:continue
  a=x+w*u;b=y+h*v
  col=tone(c,1-.26*v-.15*u+R(-.2,.12))
  rect(col,a,b,I(2,5),I(2,3));rect(tone(col,1.25),a,b,2,1)
def oak(x,y,h):
 trunk=mix(lo,rim,.21)
 for s in [-1,1]:
  for i in range(5):
   u=x+s*I(13,35);b=y-I(h//2,h)
   line(trunk,x,y-16,x+s*6,y-h//2,u,b,w=6)
   line(tone(trunk,1.55),x-3,y-22,x+s*6-3,y-h//2,u-2,b)
   cluster(u,b,24,15,mix(mid,rim,R(.03,.48)))
  poly(trunk,x,y,x+s*24,y+2,x+s*10,y-10,x+s*6,y-h*.73,x-s*2,y-h)
  for j in range(4):
   a=x+s*I(1,6)
   line(tone(trunk,R(.62,1.65)),a,y-h*.69,a+I(-2,2),y-10,x+s*I(9,23),y)
  cluster(x+s*9,y-2,14,5,rim)
def window(x,y,w,h,c):
 dot(ink,x,y,w,w);rect(ink,x-w,y,w*2+1,h)
 dot(c,x,y,w-2,w-2);rect(c,x-w+2,y,w*2-3,h-2)
 rect(ink,x,y-w,1,h+w);rect(ink,x-w,y+2,w*2,1)
def mansion(x,y,w,h):
 c=mix(mid,rim,R(.08,.56))
 bevel(x,y-h,w,h,c)
 poly(lo,x-5,y-h,x+5,y-h-16,x+w-11,y-h-16,x+w+4,y-h)
 for i in range(4):line(tone(c,.9),x+i*2-4,y-h-i*4,x+w+3-i*3,y-h-i*4)
 for a in range(x+7,x+w-5,13):
  for b in range(y-h+10,y-6,21):window(a,b,4,10,pick([lo,lo,accent,gold]))
 bevel(x-3,y-8,w+6,10,mix(c,ink,.16))
def wheel(x,y,r,c):
 for w,col in [(0,lo),(2,c),(3,tone(c,.48)),(6,lo)]:
  d.ellipse((x-r+w,y-r+w,x+r-w,y+r-w),outline=col,width=2)
 for j in range(12):
  a=j*pi/6;u=cos(a);v=sin(a)
  line(tone(c,.72),x,y,x+u*(r-4),y+v*(r-4),w=3)
  line(c,x+u*(r-2),y+v*(r-2),x+u*(r+3),y+v*(r+3),w=4)
 dot(ink,x,y,6);dot(c,x,y,4);dot(lit,x,y,2)
def flame(x,y,r):
 for j in range(11):
  a=I(-r,r);h=I(4,r*3)+r-abs(a)
  poly(mix(accent,lit,R(.1,.8)),x+a-2,y,x+a+2,y,x+a+I(-3,3),y-h)
 dot(cream,x,y-2,r*.64,r*.6);glow(x,y-4,r*5,lit)
def vista():
 for y in range(416):rect(mix(lo,rim,min(1,y/110)*.87),0,y,624,1)
 for j in range(4):
  c=mix(rim,lo,.46+.15*j)
  for x in range(-20,646,14):
   h=I(22,77)+15-j*9
   if style=='oak': cedar(x,103,h,c)
   elif style=='venice':
    rect(c,x,108-h,15,h);poly(c,x-3,108-h,x+7,96-h,x+18,108-h)
   else:poly(c,x-30,103,x+I(-21,19),103-h,x+39,103)
def scene():
 if style=='oak':
  for x in [24,97,174,242,393,457,536,601]:
   oak(x,I(91,108),I(74,122))
  for x in [132,212,413,487]:
   line(lo,x,0,x,68)
   for j in range(6):dot(rim,x+I(-3,3),44+j*4,2,3)
   facet(x,85,5,18,lit);glow(x,79,28,lit)
 elif style=='smelter':
  for x in range(-20,665,64):
   bevel(x-6,8,57,98,mid)
   for u in range(3):
    rect(lo,x+u*14,33,12,62);rect(accent,x+u*14+2,55,7,38)
    flame(x+u*14+5,86,5)
   bevel(x-10,91,62,12,rim);bevel(x-9,20,60,11,rim)
   for y in [37,57,77]:bevel(x-19,y,15,20,rim)
  for x in [157,461]:
   wheel(x,63,37,rim)
   for a in range(-2,3):
    line(ink,x+a*4,63,x+a*4,96,w=2)
  for x in (226,392):
   for y in range(-4,70,7):d.ellipse((x,y,x+5,y+10),outline=iron,width=2)
 elif style=='venice':
  for x in range(-10,640,58):mansion(x,86,55,I(53,98))
  rect(lo,0,86,624,30)
  for j in range(600):
   u=I(0,623);rect(pick([mid,rim,accent,lo]),u,I(87,104),I(2,9),1)
  for x in [135,478]:
   line(lo,x,35,x,91,w=3)
   poly(accent,x-28,82,x-1,32,x-3,80)
   line(cream,x-28,82,x-1,32)
   poly(ink,x-44,78,x-25,90,x+23,90,x+38,76,x+20,82,x-31,82)
   glow(x+14,82,30,gold);rect(gold,x+13,76,3,6)
 else:landmark()
def stone(x,y,w,h,c):
 a=I(1,4);v=I(1,3)
 poly(tone(c,.39),x+a,y,x+w-3,y,x+w,y+3,x+w-v,y+h-1,x+2,y+h,x,y+h-3)
 poly(c,x+a,y,x+w-4,y,x+w-1,y+3,x+w-v-1,y+h-3,x+2,y+h-2,x,y+h-5)
 line(tone(c,1.32),x+1,y+4,x+a,y,x+w-I(4,9),y)
 if I(0,3)==0:line(tone(c,.69),x+w*.55,y,x+w*.45,y+5,x+w*.58,y+9)
def surface():
 c=mix(mid,rim,.08)
 rect(tone(mid,.76),50,103,530,220)
 if skin=='glade':
  # Old flagstones beneath a carpet of leaves.
  for j in range(18):
   for x in range(60-(j%2)*14,554,28):stone(x,103+j*12,28,12,tone(c,R(.8,1.09)))
  for j in range(180):
   u,v=I(58,558),I(104,315)
   if abs(u-312)>88 and abs(v-194)>22 or I(0,5)==0:
    cluster(u,v,I(9,37),I(4,12),mix(mid,rim,R(.04,.37)))
 elif skin=='basalt':
  rect(tone(accent,.89),61,100,501,218)
  for y in range(98,319,18):
   for x in range(58-(y//18%2)*12,564,24):
    poly(tone(c,R(.7,1.14)),x,y+6,x+12,y,x+24,y+6,x+24,y+18,x+12,y+24,x,y+18)
    line(tone(mid,.55),x,y+6,x+12,y,x+24,y+6)
    line(tone(rim,.88),x,y+7,x+11,y+1)
    if I(0,6)==1:line(accent,x+24,y+7,x+24,y+18,x+14,y+23)
 else:
  for j in range(14):
   x=41-(j%2)*20
   while x<564:
    w=pick([22,33,45,54])
    stone(x,100+j*16,w,16,tone(c,R(.8,1.12)));x+=w
 inlay()
 for j in range(5100):
  x=I(52,572);y=I(106,314)
  rect(tone(im.getpixel((x,y)),R(.72,1.22)),x,y,I(1,3),1)
 if skin=='flagstone':
  for x in [106,190,418,510]:
   for i in range(32):rect(pick([mid,tone(lit,.48),lo]),x+I(-23,21),I(249,268),I(1,10),1)
  for y in [118,274]:
   for x in range(67,551,17):poly(tone(rim,.88),x,y+4,x+8,y,x+16,y+4,x+8,y+8)
 for y in [96,314]:
  for x in range(48,578,32):bevel(x,y,32,9,mix(mid,rim,.46))
def margins():
 for side in [0,1]:
  x=0 if not side else 559
  rect(lo,x,98,65,225)
  for j in range(12):
   bevel(x,96+j*19,64,20,tone(mid,.6))
  for y in [115,161,248,303]:pillar(46 if not side else 579,y,1)
 for x in range(0,630,33):
  bevel(x,323,33,I(9,31),mid)
  if style=='oak':cluster(x,332,28,16,rim)
  elif style=='smelter':flame(x,353,8)
  else:bevel(x,338,10,26,rim)
 for j in range(400):
  x,y=I(66,556),I(104,314)
  if abs(y-194)>61 or abs(x-312)>204:
   rect(pick([tone(rim,.83),lo,tone(lit,.64),mid]),x,y,I(1,3),1)
def pillar(x,y,s):
 bevel(x-12,y-10,25,11,rim);bevel(x-8,y-39,17,30,mid)
 bevel(x-12,y-46,25,9,rim);bevel(x-10,y-52,21,8,mid)
 for j in range(3):line(rim,x-6+j*5,y-37,x-6+j*5,y-12)
 if s:facet(x,y-21,4,14,lit);glow(x,y-27,18,lit)
def banks():
 rect(lo,0,0,624,96)
 for j in range(1500):
  x,y=I(0,621),I(0,95)
  rect(tone(pick([mid,lit,accent]),R(.19,.58)),x,y,I(1,12),1)
 ravine()
 for x in range(0,624,17):
  bevel(x,96,17,9,mix(mid,rim,.33))
  bevel(x,105,17,10,mix(mid,rim,.57))
  line(tone(lit,.75),x+1,105,x+13,105)
  for u in range(4):bevel(x,115+u*9,17,9,mix(mid,rim,.34))
def decor(x,y,j):
 if style=='oak':
  if j==0:oak(x,y,41)
  elif j==1:
   for u in [-10,0,12]:facet(x+u,y,6,23 if u else 39,lit)
   cluster(x,y-2,16,6,rim)
  else:
   for u in [-10,0,12]:cedar(x+u,y,49-abs(u)*2,rim)
 elif style=='smelter':
  if j==0:wheel(x,y-21,18,rim)
  elif j==1:
   for u in [-10,0,10]:facet(x+u,y,8,24 if u else 42,accent)
  else:pillar(x,y,1);flame(x,y-50,4)
 elif style=='venice':
  if j==0:pillar(x,y,1)
  elif j==1:
   for u,v in [(0,0),(-10,-10),(10,-11)]:
    bevel(x+u-9,y+v-17,20,17,'#956044')
    line(gold,x+u-7,y+v-15,x+u+7,y+v-4)
  else:
   line(ink,x,y,x,y-57,w=4);line(gold,x-1,y,x-1,y-57)
   for u in [-11,11]:
    line(ink,x,y-52,x+u,y-52,x+u,y-47,w=3)
    bevel(x+u-5,y-46,11,16,gold);rect(cream,x+u-3,y-44,7,11);glow(x+u,y-40,14,gold)
 else:localProp(x,y,j)
def plate(x,y,w,h,c):
 poly(ink,x-w-1,y-h*.6,x,y-h-1,x+w+1,y-h*.6,x+w,y+h*.5,x,y+h+1,x-w,y+h*.6)
 poly(tone(c,.61),x-w,y-h*.6,x,y-h,x+w,y-h*.6,x+w-1,y+h*.48,x,y+h,x-w+1,y+h*.6)
 poly(c,x-w,y-h*.6,x,y-h,x+w,y-h*.6,x+w*.6,y,x,y+h*.5,x-w,y)
 line(mix(c,cream,.68),x-w,y-h*.6,x,y-h,x+w*.55,y-h*.7)
 line(tone(c,1.23),x-w+2,y,x,y+h*.42,x+w-2,y)
def eyes(x,y,r):
 rect(ink,x-r-1,y-2,r*2+4,5)
 for s in [-1,1]:
  line(lit,x+s*r,y-1,x+s,y,w=2);rect(cream,x+s*2,y,1,1)
def horn(x,y,s,l,c):
 poly(tone(c,.56),x,y+3,x+s*l*.75,y-2,x+s*l,y-l,x+s*l*.45,y-6,x,y-4)
 line(c,x,y-4,x+s*l*.45,y-6,x+s*l,y-l,w=2);line(cream,x+s*l*.45,y-6,x+s*l*.67,y-8)
def crown(x,y,r):
 for j in range(-2,3):
  u=x+j*r*.47
  facet(u,y+2,3,6+(3-abs(j))*2,gold if j else lit)
 line(cream,x-r,y,x+r,y,w=2)
def frond(x,y,s,t,c):
 for j in range(6):
  u=x+s*(18+2*j);v=y+t+j*5
  poly(tone(c,.67),x,y+11,u,v,u-s*2,v+6,x,y+16)
  line(mix(c,cream,.39),x,y+10,u,v)
def face(x,y,r,name,f):
 skin=mix('#c8baa5',rim,.31)
 if name in ['stag','wolf','fox','hound','jackal','lynx']:
  for s in [-1,1]:
   poly(tone(skin,.55),x+s*r,y,x+s*(r+2),y-r-5,x+s*2,y-r)
   line(skin,x+s*(r+2),y-r-5,x+s*2,y-r)
   if name=='stag':
    u=x+s*10;v=y-7
    line(gold,u,v,x+s*20,v-5,x+s*25,v-15,x+s*25,v-21,w=3)
    for j in range(3):
     a=x+s*(11+j*6)
     line(cream,a,v-j*5,a-s*2,v-j*6-8,a+s*2,v-j*6-12,w=2)
    line(cream,u,v-2,x+s*18,v-6,x+s*21,v-10)
    dot(lit,x+s*25,v-21,2)
  plate(x,y,r,r,skin)
  poly(tone(skin,.78),x,y,x+r*1.5,y+4,x+r,y+8,x-2,y+5)
  rect(ink,x+r+1,y+3,4,3);eyes(x+2,y-1,r-3)
  if name=='stag':facet(x+1,y,3,10,lit)
 elif name in ['drake','wyrm','asp','basilisk']:
  for j in range(3):horn(x-3,y+j*3,-1,10-j,accent)
  plate(x,y,r,r,scale)
  poly(scale,x-2,y-2,x+r+6,y,x+r+7,y+5,x-3,y+7)
  line(ink,x+1,y+4,x+r+6,y+3,w=2)
  for j in range(3):rect(cream,x+3+j*3,y+3,1,3)
  eyes(x+2,y-2,r-2)
 elif name in ['mage','shaman','oracle','wraith','monk']:
  poly(tone(accent,.5),x-r-2,y+8,x-r,y-6,x+1,y-r-6,x+r,y-4,x+r+3,y+8)
  line(mix(accent,cream,.45),x-r-1,y+7,x-r+2,y-4,x,y-9,x+r-2,y-4,x+r+2,y+8)
  dot(ink,x+1,y,r-2,r-1);eyes(x+2,y,r-3)
  facet(x,y-5,2,5,lit)
 elif name in ['admiral','pirate']:
  dot(bone,x,y,r,r);eyes(x+1,y-1,r-2)
  for j in range(-2,3):line(lo,x+j*2,y+4,x+j*2,y+8)
  poly(ink,x-r-7,y-12,x-5,y-9,x,y-18,x+7,y-10,x+r+7,y-14,x+r,y-3,x-r,y-3)
  line(gold,x-r-7,y-12,x-r,y-4,x+r,y-4,x+r+7,y-14,w=2)
  facet(x,y-5,3,7,lit)
 else:
  plate(x,y,r,r,metal)
  for s in [-1,1]:
   if name in ['colossus','giant','demon','bull','ram']:horn(x+s*(r-2),y-3,s,r+3,gold)
   elif name in ['archer','lancer','pike']:line(accent,x,y-r,x-6,y-r-5,x-12,y-r-3,w=3)
   else:line(gold,x+s*r,y-2,x+s*(r+3),y-9,w=2)
  eyes(x+1,y,r-2)
  for j in [-2,0,2]:line(ink,x+j,y+2,x+j,y+r-1)
  line(gold,x,y-r,x,y-2)
def armament(x,y,name,f,s):
 hit=f==5;wind=f==4
 if name in ['bow','archer','hunter','sniper']:
  line(gold,x-3,y-13,x+4,y-6,x+5,y+6,x-3,y+13,w=2)
  line(iron,x-3,y-13,x-(11 if wind else 4),y,x-3,y+13)
  line(lit,x-9,y,x+9,y);poly(cream,x+12,y,x+6,y-3,x+6,y+3)
 elif name in ['mage','shaman','oracle','wraith','monk','seer']:
  line(ink,x-4,y+14,x+2,y-15,w=4);line(gold,x-5,y+13,x+1,y-14)
  for a in [-1,1]:horn(x+2,y-11,a,7,gold)
  facet(x+2,y-10,4,10,lit)
  if wind:dot(cream,x+2,y-16,3)
 elif name in ['pike','lancer','knight','admiral','pirate','reaper']:
  shift=1 if hit else 0
  if name in ['lancer','pike']:
   line(gold,x-20,y+11*(1-shift),x+10,y-8*(1-shift),w=2)
   poly(iron,x+8,y-6*(1-shift)+4,x+18,y-14*(1-shift),x+6,y-7*(1-shift)-3)
   line(cream,x+6,y-7*(1-shift)-3,x+18,y-14*(1-shift))
  else:
   line(gold,x-5,y-5,x+6,y-1,w=2)
   poly(iron,x-2,y-4,x+3,y-20,x+9,y-24,x+2,y-3)
   line(cream,x+9,y-24,x+2,y-3)
 else:
  plate(x,y-1,6+3*s,6+3*s,metal);facet(x,y+2,3+s,7,lit)
def creature(k,f):
 name=arts[k];big=int(k==3)
 m=[-2,0,2,0,-3,3,-2][f]
 x=39+(3 if f==5 else -3 if f in [4,6] else 0);y=64
 b=big;head=7+3*b
 if name in ['wolf','drake','fox','hound','jackal','lynx','asp','basilisk','wyrm']:
  r=12+7*b
  for s in [-1,1]:
   line(tone(scale,.57),x+s*r*.6,y-13,x+s*(r-3)-m,y-5,x+s*(r-3)+m,y,w=5)
   line(bone,x+s*(r-3)+m,y,x+s*(r-3)+m+4,y,w=2)
  if name=='jackal':
   for j in [-1,1]:line(brass,x+9+j*4,y-20,x+10+j*8,y-38,w=4)
  line(scale,x-r+3,y-13,x-r-8,y-11,x-r-10,y-21+m,w=4)
  plate(x,y-12-abs(m),r,8+4*b,scale)
  for j in range(4):line(mix(scale,cream,.44),x-11+j*5,y-16,x-16+j*5,y-22-abs(m),w=2)
  if name=='hound':
   for j in range(3):line(bone,x-8+j*5,y-20,x-5+j*5,y-12,w=2)
  if name=='basilisk':
   for j in [-1,1]:horn(x+9,y-23,j,11,accent)
  if name=='lynx':
   for j in range(5):rect(lo,x-8+j*3,y-14-j%2*3,2,5)
  if name=='drake' or b:frond(x-4,y-21,-1,m-14,accent)
  if name=='wyrm':
   for j in range(3):
    line(brass,x-4,y-19,x-15+j*6,y-50+j*3+m,x-28+j*6,y-38+j*3+m,w=3)
    facet(x+j*7,y-18,4,26-j*3,lit)
  face(x+r-1,y-16-abs(m)-6*b,head,name,f);return
 if name=='stag':
  for s in [-1,1]:
   for j in range(2):
    u=x+s*(4+7*j)
    line(bone,x+s*7,43,u+s*m,54,u-s*m,65,w=3)
    line(gold,u-s*m-2,65,u-s*m+2,65,w=2)
   frond(x+s*5,34,s,m-6,rim)
  plate(x,44,14,10,rim)
  for j in [-1,0,1]:facet(x+6*j,54-abs(j)*3,3,10,lit)
  face(x,38-abs(m),9,name,f);return
 if name not in ['pike','lancer','archer','bow','shaman','mage','giant','admiral','colossus','hunter','knight','monk','wraith','oracle','pirate','sniper','seer','reaper']:
  special(name,k,f,x,y,m);return
 giant=name in ['giant','colossus']
 r=8+5*b+3*int(giant)
 t=y-16-9*b-abs(m)
 for s in [-1,1]:
  u=x+s*(5+3*b)+m*s
  line(tone(metal,.65),x+4*s,t+4,u,y-2,w=5+3*b)
  line(iron,u-2,y-3,u+3,y-3,w=2)
  rect(ink,u-3,y-1,8,3)
 if not giant:
  poly(tone(accent,.57),x-r,t-7,x+r,t-7,x+r+2,y-4,x+3,y-9,x-r-5,y-4)
  for s in [-1,1]:line(gold,x+s*6,t-4,x+s*(r+2),y-5,w=2)
 plate(x,t,r,r,metal if giant else mix(accent,lo,.18))
 for j in range(2):
  line(gold,x-r+2,t+j*4-3,x,t+j*4+1,x+r-2,t+j*4-3)
 facet(x,t+4,2+b,6+4*b,lit)
 for s in [-1,1]:
  u=x+s*(r+1)
  v=t-3
  end=u+s*(3+3*b)+(3 if f==5 else 0);z=t+(5 if f!=4 else -6)+m*s
  line(tone(metal,.72),u,v,end,z,w=6+3*b)
  plate(u,v,5+3*b,5+2*b,metal)
  if giant or b:horn(u,v,s,8,gold)
  dot(iron,end,z,3)
  if s==1 or giant:armament(end,z,name,f,b)
  elif name=='admiral':
   line(gold,end,z-16,end,z+16,w=2)
   line(gold,end-9,z+8,end,z+17,end+9,z+8,w=3)
  elif name=='pike':plate(end,z,7,10,rim);facet(end,z+4,3,9,lit)
 face(x+1,t-r-2,head,name,f)
 if name=='colossus':
  for s in [-1,1]:
   bevel(x+14*s-4,t-26,9,18,brass);flame(x+14*s,t-21,3)
  dot(lo,x,t+3,9);dot(accent,x,t+3,7);facet(x,t+10,5,16,lit)
 if name=='admiral':
  for s in [-1,1]:line(gold,x+s*9,t-12,x+s*14,t+3,x+s*18,y-1,w=3)
 if name=='reaper':
  line(brass,x-15,t+12,x+14,t-19,w=3)
  poly(iron,x+18,t-23,x+9,t-27,x-6,t-21,x+13,t-20)
 if name=='seer':eye(x,t-10,9,accent)
def web(x,y,r):
 for j in range(9):
  a=j*pi*2/9
  line(rim,x,y,x+r*cos(a),y+r*sin(a))
  for h in range(6,r,8):
   u=a+pi/9
   line(tone(rim,.77),x+h*cos(a),y+h*sin(a),x+h*.84*cos(u),y+h*.84*sin(u),x+h*cos(u+pi/9),y+h*sin(u+pi/9))
 dot(lit,x,y,2)
def reef(x,y,h,c):
 for s in [-1,1]:
  u=x
  for j in range(5):
   v=y-j*h/6
   a=x+s*I(3,14)
   line(tone(c,.64),u,v,a,v-h/6,w=5)
   line(c,u-1,v,a-1,v-h/6,w=2)
   line(c,u,v,u+s*7,v-3,u+s*8,v-11,w=3)
   dot(mix(c,cream,.5),u+s*8,v-11,2)
   u=a
def dial(x,y,r):
 wheel(x,y,r,gold);dot(lo,x,y,r-7)
 for j in range(12):
  a=j*pi/6
  line(cream,x+(r-8)*cos(a),y+(r-8)*sin(a),x+(r-12)*cos(a),y+(r-12)*sin(a))
 line(gold,x-r*.4,y-r*.33,x,y,x+r*.25,y-r*.6,w=3)
 dot(lit,x,y,3)
def wheat(x,y,h):
 for _ in range(15):
  a=x+I(-10,10);b=y-I(h//2,h)
  v=I(1,6);c=pick([rim,brass,gold])
  line(tone(c,.74),a,y,a+v,b)
  for i in range(4):line(c,a+v,b+2*i,a+v+(-2 if i%2 else 2),b+2*i-3,w=2)
def lantern(x,y):
 line(ink,x,y-25,x,y,w=2)
 dot(accent,x,y,9,13)
 for j in range(-1,2):line(lit,x+j*3,y-10,x+j*4,y,x+j*3,y+10)
 for j in [-1,1]:bevel(x-6,y+10*j-2,13,5,gold)
 line(accent,x,y+12,x,y+22,w=3);glow(x,y,24,lit,.46)
def tooth(x,y,h,s=1):
 poly(tone(bone,.55),x-h*.22,y,x+h*.23,y,x+h*.21,y-s*h*.43,x-h*.1,y-s*h,x-h*.14,y-s*h*.5)
 poly(bone,x-h*.22,y,x-h*.08,y-s*h,x+h*.05,y-s*h*.38,x-h*.1,y-s*h*.27)
def honey(x,y,r,c):
 v=[(x+r*cos(j*pi/3),y+r*sin(j*pi/3)) for j in range(6)]
 poly(c,*v);d.line(v+[v[0]],tone(c,1.48),2);d.line(v[:4],tone(c,.55),2)
def monolith(x,y,h):
 w=h*.16
 poly(tone(rim,.56),x-w,y,x-w*.65,y-h*.83,x,y-h,x+w*.65,y-h*.83,x+w,y)
 poly(rim,x-w,y,x-w*.65,y-h*.83,x,y-h,x,y)
 poly(lit,x-w*.65,y-h*.83,x,y-h,x+w*.65,y-h*.83,x,y-h*.77)
 for j in range(5):
  a=y-h*(.17+j*.116)
  line(lo,x-3,a,x,a+2,x+3,a-2,w=2)
 bevel(x-int(w)-4,y-6,int(w*2)+9,8,brass)
def eye(x,y,r,c):
 dot(ink,x,y,r+1,r*.68);dot(bone,x,y,r-1,r*.55);dot(c,x+1,y,r*.52);dot(ink,x+1,y,r*.19,r*.43);dot(cream,x-1,y-2,1)
def localProp(x,y,j):
 if style in ('glacier','geode'):
  for u in [-11,9,0]:facet(x+u,y-I(0,7),8,I(18,31) if u else 41+j*4,pick([rim,lit,brass]))
 elif style in ('bog','coral'):reef(x,y,34+j*9,[rim,accent,lit][j]);cluster(x,y-3,19,7,rim)
 elif style=='silk':web(x,y-24,21);facet(x,y,7,18,brass)
 elif style=='comb':
  for a,b in [(0,0),(15,-8),(-15,-8),(0,-17)]:honey(x+a,y-10+b,10,pick([accent,rim,mid]))
 elif style=='obelisk':monolith(x,y,40+j*8)
 elif style=='mill':wheat(x,y,40+j*7)
 elif style=='fang':
  for a in [-10,0,10]:tooth(x+a,y,I(22,36)+j*3)
  cluster(x,y,18,6,mid)
 elif style=='grave':
  bevel(x-6,y-39,13,38,rim);bevel(x-14,y-30,29,10,rim)
  facet(x,y-19,4,10,lit);cluster(x,y,20,7,mid)
 elif style=='clock':dial(x,y-22,19)
 elif style in ('tower','arena','pagoda','mast'):
  line(ink,x-8,y,x-8,y-56,w=4);line(gold,x-9,y,x-9,y-57)
  if style=='pagoda':
   line(brass,x-9,y-54,x+8,y-54,w=3);lantern(x+6,y-31)
  else:
   poly(accent,x-7,y-53,x+19,y-49,x+11,y-39,x+17,y-25,x-7,y-29)
   line(gold,x-7,y-53,x+18,y-49);facet(x+3,y-33,4,14,brass)
   if style=='tower':facet(x-8,y-48,5,15,lit)
 else:
  pillar(x,y,1)
  if style=='void':eye(x,y-37,11,lit)
  elif style=='planet':wheel(x,y-38,16,brass)
  elif style=='organ':flame(x,y-49,4)
  else:facet(x,y-17,8,37,lit)
def landmark():
 if style in ['planet','void','tower']:
  for j in range(380):rect(pick([rim,lit,cream]),I(0,623),I(2,94),1,1)
  for x in (170,452):
   if style=='tower':
    line(lit,x-13,0,x+4,24,x-8,25,x+12,46,w=3)
    mansion(x-24,99,51,53);glow(x,41,46,lit)
   else:
    for r in [36,42,50]:
     d.ellipse((x-r,53-r,x+r,53+r),outline=brass)
     for a in range(0,360,36):dot(lit,x+r*cos(a),53+r*sin(a),2)
    if style=='planet':
     dot(accent,x,53,28);dot(lo,x+4,48,26)
     d.ellipse((x-52,45,x+52,61),outline=lit,width=2)
    else:eye(x,53,30,lit)
    glow(x,54,59,lit,.27)
  for x in range(0,631,23):cluster(x,97,30,I(5,18),mid)
 elif style=='obelisk':
  dot(lit,306,51,41)
  for x in [33,231,350,562]:
   poly(mid,x-84,98,x,21,x+96,98);poly(rim,x-84,98,x,21,x-12,98)
   for j in range(11):line(tone(mid,.9),x-7*j,21+j*7,x+8*j,21+j*7)
  for x in range(37,650,97):monolith(x,103,I(64,101))
 elif style=='comb':
  for j in range(13):
   for k in range(6):
    x=j*54+(27 if k%2 else 0);y=k*31
    honey(x,y,18,pick([lo,mid,accent,rim]))
    honey(x,y,13,pick([lo,mid,mid]))
  for x in range(5,630,25):
   h=I(21,72);line(brass,x,0,x,h,w=3);dot(lit,x,h,3,5)
 elif style in ('mast','mill','pagoda'):
  for x in [30,159,254,376,460,596]:
   if style=='mast':
    line(ink,x,0,x,99,w=6)
    for y in [18,53]:
     line(gold,x-40,y,x+42,y,w=3)
     poly(brass,x-33,y+1,x+32,y+1,x+24,y+15,x+31,y+30,x,y+26,x-37,y+34,x-29,y+16)
     for a in range(-27,32,6):line(mid,x+a,y+1,x+a-5,y+28)
    line(ink,x-58,94,x,4,x+56,94,w=2)
    bevel(x-52,86,106,18,rim)
   elif style=='mill':
    mansion(x-19,97,38,I(45,65))
    for j in range(4):
     a=j*pi/2+.63
     for v in range(11,51,5):
      u=x+v*cos(a);w=46+v*sin(a)
      line(brass,u,w,u+10*cos(a+pi/2),w+10*sin(a+pi/2),w=4)
     line(ink,x,46,x+52*cos(a),46+52*sin(a),w=3)
    dot(gold,x,46,5);wheat(x-23,97,32);wheat(x+27,97,25)
   else:
    for y in (89,55):
     bevel(x-30,y-28,60,35,accent)
     for a in [-17,0,17]:window(x+a,y-17,6,16,lit)
     poly(lo,x-48,y-39,x-25,y-36,x,y-52,x+25,y-36,x+48,y-39,x+36,y-26,x-36,y-26)
     line(gold,x-48,y-39,x-36,y-27,x+36,y-27,x+48,y-39,w=2)
    lantern(x+36,76)
 elif style in ('arena','organ','clock','looking'):
  for x in range(6,666,69):
   pillar(x,102,1);pillar(x,55,0)
   if style=='clock':
    wheel(x+23,38,26,brass);dial(x+36,66,30)
   elif style=='organ':
    for j in range(-3,4):
     u=x+35+6*j;v=13+9*abs(j)
     bevel(u-3,v,7,94-v,brass);rect(ink,u-1,v+6,3,10)
    flame(x,56,6)
   elif style=='looking':
    dot(brass,x+34,58,25,41);dot(lo,x+34,58,22,38);dot(rim,x+34,58,19,34)
    for a in [-9,1,5]:line(lit,x+22,61+a,x+46,39+a,w=2)
    crown(x+34,22,16)
   else:
    window(x+35,42,24,53,lo)
    for a in range(-14,16,7):line(rim,x+35+a,29,x+35+a,96,w=3)
    for j in range(7):bevel(x+j*10,8,10,13,rim)
    flame(x,63,7)
 else:
  for x in range(0,649,43):
   if style=='grave':
    cedar(x,100,99,mid);localProp(x+13,I(90,104),1)
   elif style in ('coral','bog'):
    if style=='bog':oak(x,95,77)
    reef(x,101,I(43,108),pick([accent,rim,brass]))
   elif style=='silk':
    line(lo,x,0,x+12,102,w=9);web(x,57,I(27,55))
   elif style=='fang':
    tooth(x,98,I(39,84));tooth(x+18,0,I(26,77),-1)
   else:
    for u in [-14,6,19]:facet(x+u,105,I(12,21),I(52,119),pick([mid,rim,brass]))
    if style=='geode':facet(x,100,8,I(23,49),lit)
    else:cluster(x,98,36,13,bone)

def inlay():
 c=mix(mid,rim,.19)
 if skin in ('sand','dust','bone','field','mulch','moss','cloud','tide'):
  for y in range(99,318):
   rect(tone(mid,1+.07*sin(y/17)),60,y,510,1)
  for j in range(720):
   x,y=I(54,564),I(100,310)
   if skin in ('sand','dust','tide','bone'):
    w=I(6,43)
    line(tone(c,R(.62,1.18)),x,y,x+w*.53,y-2,x+w,y)
    if skin=='tide' and j%7==0:line(tone(lit,.63),x,y,x+w*.6,y-2)
   elif j%3==0:cluster(x,y,I(7,23),I(4,9),mix(mid,rim,R(.03,.33)))
  for x in range(72,561,31):
   for y in [114,302]:
    if skin=='field':wheat(x,y+6,15)
    elif skin in ('moss','mulch'):cluster(x,y,20,7,rim);dot(accent,x,y-6,3)
    elif skin=='bone':
     for j in range(4):line(tone(bone,.65),x+j*4,y,x+4+j*4,y-8,w=2)
    elif skin=='sand':poly(rim,x,y-5,x+9,y,x,y+5,x-9,y);dot(mid,x,y,2)
    elif skin=='dust':line(accent,x,y,x+6,y-4,x+12,y,w=2)
 elif skin=='wax':
  for j in range(21):
   for k in range(9):
    honey(j*30+51,k*34+97+(17 if j%2 else 0),20,tone(mid,R(.83,1.13)))
 elif skin=='plank':
  for j in range(18):
   for x in range(46-j%2*42,565,86):
    y=102+j*12
    bevel(x,y,86,12,tone(c,R(.81,1.09)))
    for a in [6,79]:dot(lo,x+a,y+4,1)
    for i in range(3):rect(mid,x+I(8,46),y+I(2,8),I(5,31),1)
 elif skin in ('ice','shard','glass','mosaic','court'):
  for j in range(22):
   for x in range(48+(j%2)*20,585,40):
    y=99+j*11
    col=tone(mid,R(.82,1.21))
    if skin=='mosaic' and j%2:col=mix(accent,mid,.61)
    poly(col,x-20,y,x,y-11,x+20,y,x,y+11)
    line(tone(col,1.55),x-20,y,x,y-11,x+20,y)
    if skin=='court':rect(rim,x-1,y-12,3,3)
  if skin in ['glass','ice','shard']:
   for j in range(70):
    x,y=I(60,551),I(122,311)
    line(mix(mid,lit,R(.1,.46)),x-14,y,x,y-8,x+8,y-7,x+23,y-17,w=pick([1,1,2]))
  elif skin=='mosaic':
   for y in [124,289]:
    for x in range(62,561,10):rect(brass,x,y,7,3);rect(accent,x+4,y+6,6,4)
 if skin in ('cosmos','void','brass','strand'):
  for x in [145,479]:
   if skin=='strand':web(x,172,96);web(x+27,279,57)
   elif skin=='brass':
    wheel(x,189,69,tone(brass,.67));wheel(x+55,258,27,tone(brass,.67))
   else:
    for r in (54,91,97):
     d.ellipse((x-r,200-r*.8,x+r,200+r*.8),outline=tone(brass,.61))
    for j in range(280):
     u=R(0,2*pi);r=R(13,98)
     dot(mix(mid,lit,R(.2,.76)),x+cos(u)*r,200+sin(u)*r*.8,1)
 if skin=='glade':
  for x in range(62,555,46):
   for y in [116,296]:
    cluster(x,y,22,10,mix(mid,rim,.51))
    for j in range(6):rect(pick([accent,rim]),x+I(-20,20),y+I(-12,5),2,2)
def ravine():
 if skin in ('basalt','wax'):
  for j in range(102):
   a=I(0,363);b=I(4,91)
   line(tone(accent,.87),a,b,a+12,b+4,a+21,b+2,a+31,b+8,w=3)
   line(lit,a,b,a+12,b+4,a+21,b+2)
 elif skin in ('tide','flagstone','plank','ice'):
  for j in range(58):
   x,y=I(0,365),I(1,90)
   for u in range(6):
    w=I(2,15);rect(tone(pick([rim,lit,mid]),R(.26,.78)),x-w//2,y+u*2,w,1)
 elif skin in ('glade','field','moss','mulch'):
  for j in range(102):
   x,y=I(0,366),I(4,90);line(mid,x,y,x+11,y-12,x+32,y-15,w=4);cluster(x,y,11,6,tone(rim,.62))
 else:
  for j in range(54):
   x,y=I(0,369),I(0,94)
   if skin in ('cosmos','void','cloud'):dot(lit,x,y,1)
   else:stone(x,y,13,11,tone(rim,.44))

def special(n,k,f,x,y,m):
 b=int(k==3);r=8+5*b;w=12+6*b
 hit=f==5;wind=f==4
 t=y-15-10*b-abs(m)
 def limb(u,v,a,z,c,size):
  line(ink,u,v,a,z,w=size+2);line(c,u,v,a,z,w=size)
  line(mix(c,bone,.45),u,v-1,a,z-1)
 def shell(u,v,a,c):
  plate(u,v,a,a,c)
  line(gold,u,v-a,u,v+a)
  for s in [-1,1]:
   for j in [-4,1,6]:line(tone(c,.51),u+s*2,v+j,u+s*(a-2),v+j-4,w=2)
 def legs():
  for s in [-1,1]:
   for j in range(3):
    u=x+s*(w+j*4)
    v=t+(2-j)*4+s*m
    limb(x+s*r*.6,t+7,u,v,metal,3+b)
    limb(u,v,u+s*4-m,y-j*2,scale,2+b)
    dot(brass,u,v,2)
 def tentacle(u,v,s,h):
  for j in range(11):
   a=u+s*(1 if j<6 else -1)*2
   z=v+h
   limb(u,v,a,z,scale,5-j//3+b)
   if j%2==0:dot(bone,a-1,z,1)
   u,v=a,z
 if n in ['scarab','sunbug','crab','tidecrab','spider','widow','scorpion','emperor']:
  legs()
  if n=='sunbug':
   for s in [-1,1]:frond(x+4*s,t-8,s,m-11,gold)
   dot(gold,x,t-19,12);dot(lo,x,t-20,10);dot(accent,x,t-20,6)
  if n in ['scorpion','emperor']:
   u=x;v=t
   for j in range(8):
    a=x-23*sin(j*.55);z=t-13+14*cos(j*.55)
    limb(u,v,a,z,scale,6);plate(a,z,4,4,metal);u,v=a,z
   facet(a,z+6,4,13,accent)
  if n in ['widow','spider']:
   shell(x-6,t-4,r+3,metal)
   for j in [-1,0,1]:dot(accent,x+j*5-4,t-r+3,2)
  shell(x,t,r,scale)
  for s in [-1,1]:
   if n in ['crab','tidecrab','scorpion','emperor']:
    u=x+s*(r+9);v=t-4+(7 if hit else -6 if wind else s*m)
    limb(x+s*6,t,u,v,metal,6)
    plate(u,v,7+b,6+b,accent)
    horn(u,v-1,s,8,brass);horn(u,v-1,-s,6,brass)
   else:horn(x+s*3,t+10,s,7,bone)
   if n=='widow':
    u=x+s*26
    limb(x+s*r,t,u,t-19+m,accent,4);limb(u,t-19+m,u+s*5,t-4,metal,3)
  if n=='emperor':
   for s in [-1,1]:horn(x+10*s,t-5,s,11,accent)
  if n=='tidecrab':reef(x,t-4,26,brass)
  eyes(x,t+3,r-3)
  if b:crown(x,t-9,8)
  return
 if n in ['jelly','kraken','vine','bloom','pod','watcher','eye']:
  for s in [-1,1]:
   for j in range(1+b):
    tentacle(x+s*(4+j*6),t+(j*3)+m*s,s,1+b)
   if n in ['kraken','bloom','vine','watcher']:
    tentacle(x+s*r,t+9,s,-2 if wind else -1)
  if n in ['bloom','pod','vine']:
   for j in range(9):
    a=2*pi*j/9+m*.04
    u=x+cos(a)*(r+5);v=t+sin(a)*(r+5)-6
    plate(u,v,5+b,7+b,accent if n!='vine' else rim)
    line(lit,x,t,u,v)
   plate(x,t-4,r,r,mid)
   for j in range(12):dot(bone,x+.78*r*cos(j*pi/6),t-4+.78*r*sin(j*pi/6),2)
   dot(ink,x,t-4,r*.5)
  elif n in ['eye','watcher']:
   if b:
    for j in range(7):
     a=2*pi*j/7+m*.07;u=x+cos(a)*24;v=t+sin(a)*22-6
     limb(x,t,u,v,metal,3);eye(u,v,6,accent)
    wheel(x,t-5,20,brass)
   eye(x,t-5,r+3,lit)
  else:
   dot(tone(scale,.64),x,t-6,r+3,r+6)
   for j in range(-2,3):facet(x+j*5,t+3-abs(j)*2,4,16+b*9,scale)
   eyes(x,t-6,r-2)
   if b:
    for s in [-1,1]:horn(x+8*s,t-11,s,13,gold)
    crown(x,t-14,11)
  return
 if n in ['angel','seraph','wasp','moth','queen','bat','bird','roc','owl','fish','banshee']:
  t-=5
  for s in [-1,1]:
   u=x+s*4
   if n=='wasp':
    poly(iron,x,t,x+s*8,t-18+m*2,x+s*22,t-25+m*2,x+s*19,t-13+m*2)
    line(cream,x,t,x+s*20,t-23+m*2)
    limb(x,t+5,x+s*13,t+13+m,brass,2)
   elif n=='banshee':
    for j in range(5):
     limb(x+s*7,t+j*3,x+s*(29-j*3),t-20+j*8+m,metal,2)
   elif n in ['moth','queen']:
    for j in [0,1]:
     a=x+s*(18+7*b-4*j)
     v=t-11+18*j+m*3
     plate(a,v,9,9 if not j else 7,brass if j else metal);dot(lit,a,v,3)
     line(ink,u,t,a,v)
   elif n=='bat':
    poly(accent,x,t,x+s*18,t-14+m,x+s*27,t+5+m,x+s*15,t,x+s*10,t+7)
    for a in [9,17,26]:line(brass,x+s*18,t-14+m,x+s*a,t+5+m)
   elif n=='fish':
    poly(rim,x,t,x-24,t-10+m,x-20,t,x-24,t+10+m)
   else:
    if b:frond(u,t-10,s,m*3-6,brass)
    frond(u,t-2,s,m*3-5,metal)
  plate(x,t+4,r-2,r+3,accent)
  if n in ['angel','seraph','banshee']:
   for j in range(-2,3):facet(x+j*4,t+20-abs(j)*2,3,20,metal)
   face(x,t-8,8,'wraith' if n=='banshee' else 'knight',f)
   if n=='banshee':
    for j in range(-3,4):line(bone,x+2*j,t-1,x+3*j,t+12+m*j*.5)
    for s in [-1,1]:horn(x+8*s,t-10,s,11,rim)
   if n=='seraph':
    d.ellipse((x-17,t-27,x+17,t-19),outline=lit,width=2)
    for s in [-1,1]:facet(x+s*18,t+16,4,29,gold)
  elif n in ['bird','roc','owl','fish']:
   plate(x+3,t-5,r,r,metal);eyes(x+4,t-6,r-3)
   if n=='fish':
    poly(brass,x+7,t-7,x+22,t-4,x+8,t+3)
    line(ink,x+9,t-1,x+17,t-3)
    for u in range(3):line(bone,x+10+u*2,t,x+11+u*2,t+2)
    dot(ink,x+6,t-6,3);dot(accent,x+6,t-6,2)
    for s in [-1,1]:poly(brass,x-5,t,x-12,t+s*16,x+5,t+s*7)
   else:
    poly(gold,x,t-3,x+12,t-3,x+8,t+5)
    for s in [-1,1]:horn(x+r*s,t-9,s,7,brass)
    for u in [-6,5]:line(gold,x+u,t+r,x+u+m,t+r+6,x+u+m+4,t+r+5,w=2)
  else:
   for j in range(3):line(ink,x-5,t+5+j*4,x+5,t+5+j*4,w=2)
   facet(x,t+20,3,10,iron)
   plate(x,t-6,r,r,metal)
   for s in [-1,1]:
    dot(lit,x+5*s,t-6,3);line(brass,x+4*s,t-10,x+s*11,t-22+m,w=2)
   if b:
    crown(x,t-15,10)
    for s in [-1,1]:
     line(gold,x+s*9,t+1,x+s*19,t+14+m,w=3)
     facet(x+s*19,t+23+m,3,13,bone)
  return
 if n in ['rhino','lion','guardian']:
  for s in [-1,1]:
   limb(x+s*10,t,x+s*13+m*s,y,metal,7)
   plate(x+s*13+m*s,y-3,5,4,brass)
  plate(x,t,w,r,metal)
  for j in range(9):
   a=j*2*pi/9;plate(x+5+cos(a)*r,t-7+sin(a)*r,6,6,accent if n!='rhino' else rim)
  if n=='guardian':
   for s in [-1,1]:horn(x+5+9*s,t-15,s,12,brass)
   for j in range(4):line(gold,x-11,t+7,x-22-j*3,t-9-j*3+m,w=3)
  face(x+6,t-7,r-1,'wolf',f)
  if n=='rhino':horn(x+14,t-4,1,12,bone)
  return
 if n in ['wheel','orrery','timekeeper','crystal','lamp','turret']:
  if n=='lamp':lantern(x,t-5);eyes(x,t-4,6);return
  if n=='crystal':
   for j in range(-2,3):facet(x+7*j,y-2,5,36-abs(j)*8+m,scale)
   eyes(x,t,6);return
  if n=='orrery':
   for j in range(7):
    a=2*pi*j/7+m*.12;u=x+25*cos(a);v=t-4+21*sin(a)
    line(brass,x,t-5,u,v);dot(ink,u,v,7);dot(scale,u,v,5);dot(cream,u-2,v-2,2)
  if n=='timekeeper':
   for s in [-1,1]:
    u=x+s*24
    limb(x+s*8,t,u,t+s*m,brass,8)
    wheel(u,t+s*m,8,brass)
    limb(x+s*8,t+5,x+s*(9+m),y,metal,9)
   crown(x,t-20,14)
  if n=='turret':
   for j in [-1,1]:wheel(x+j*8,y-8,7,metal)
   bevel(x-4,t-10,26,9,brass);rect(lit,x+20,t-8,3,5)
  if n=='timekeeper':dial(x,t-4,20)
  else:wheel(x,t-4,12+5*b,brass);facet(x+m,t,4,11,lit)
  return
 # Mantles, plated torsos and articulated tools.
 t-=3
 if n in ['countess','lich','veil']:
  for j in range(-3,4):facet(x+j*5+m,y-1-abs(j),5,17+b*10,accent if j%2 else metal)
  if b:
   for s in [-1,1]:
    for j in range(3):
     u=x+s*(18+j*5);v=t-9+j*9+m*s
     if n=='lich':facet(u,v,4,17,lit)
     else:plate(u,v,4,10,brass);facet(u,v+6,3,14,accent)
 else:
  for s in [-1,1]:
   limb(x+4*s,t,x+s*(8+m),y-2,metal,6+b);plate(x+s*(8+m),y-3,5,4,metal)
 if n in ['harvest','scare']:
  line(brass,x-24,t-7,x+24,t-7,w=4)
  for j in range(8):line(gold,x-16+4*j,t,x-20+4*j,y-I(4,12),w=2)
 plate(x,t,r,r,metal);facet(x,t+6,4,12,lit)
 for s in [-1,1]:
  u=x+s*(w+2);v=t+4+m*s*2
  limb(x+s*r,t-4,u,v,scale,6+b)
  plate(x+s*r,t-5,6,6,metal)
  if n in ['axe','minotaur','harvest','anchor'] and s==1:
   line(brass,u,v-21,u,v+12,w=3)
   if n=='anchor':line(iron,u-10,v,u,v+10,u+10,v,w=4)
   elif n=='harvest':
    poly(iron,u+3,v-25,u-13,v-26,u-28,v-17,u-13,v-21,u+3,v-19)
    line(cream,u-28,v-17,u-13,v-21,u+3,v-19)
   else:
    for a in [-1,1]:poly(iron,u,v-20,u+a*9,v-24,u+a*10,v-11,u,v-15)
  elif n=='statue':plate(u,v,6,8,metal)
  else:dot(lit,u,v,3)
 face(x,t-r-1,7+2*b,'bull' if n=='minotaur' else 'wraith' if n in ['veil','countess','lich'] else 'knight',f)
 if n in ['harvest','scare']:
  dot(brass,x,t-r-6,15,4);poly(brass,x-8,t-r-6,x-2,t-r-18,x+8,t-r-6)
 if n=='lich':
  plate(x,t-r,8,8,bone)
  for s in [-1,1]:
   dot(ink,x+4*s,t-r-1,3);dot(lit,x+4*s,t-r,1)
  for j in range(-2,3):rect(ink,x+j*2,t-r+4,1,4)
 if n=='countess':
  for s in [-1,1]:
   line(brass,x+s*6,t-r-5,x+s*12,t-r+1,x+s*8,t+5,x+s*15,t+17,w=3)
   facet(x+s*14,t+11,3,10,lit)
  for j in range(-3,4):line(gold,x+j*3,t+7,x+j*6,y-4)
 if n=='minotaur':
  for s in [-1,1]:
   line(bone,x+s*5,t-15,x+s*20,t-12,x+s*29,t-23,w=4)
   line(brass,x+s*15,t-10,x+s*22,t-5,w=5)
  dot(brass,x,t-8,6,4);dot(ink,x+2,t-8,1);dot(ink,x-2,t-8,1)
 if n in ['countess','lich']:crown(x,t-r-9,11)


def build(i):
 global lo,mid,rim,lit,accent,brass,style,skin,arts,scale,metal,bone
 data=rows[i];style,skin,*arts=data['art']
 if data['id']=='kiln':
  # Hybrid atlas is generated by scripts/kiln/pack.py. Preserve catalogue cells.
  atlas=Image.new('RGBA',(624,1296))
  atlas.paste(Image.open(root/'kiln.webp').crop((72,26,552,186)),(72,44))
  atlas.paste(Image.open(root/'kiln-cast.webp').crop((0,240,80,320)),(0,656))
  return atlas
 lo,mid,rim,lit,accent,brass=data['colors']
 bone=mix(cream,rim,.24)
 atlas=Image.new('RGBA',(624,1296))
 random.seed(997+i)
 canvas(624,416,lo);vista();scene();surface();margins()
 # Height-derived static key light and ambient occlusion, composed at high quality only.
 z=np.asarray(im,dtype=np.float32)[:,:,:3].mean(axis=2)
 dy,dx=np.gradient(z)
 blur=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(3)),dtype=float)
 n=np.clip(128-(dx+dy*1.6)*.76-np.maximum(0,blur-z)*.36,65,202)
 rel=Image.fromarray(n.astype('uint8')).convert('RGB')
 for x in (143,483):glow(x,105,82,lit,.2)
 atlas.paste(im,(0,0));atlas.paste(rel,(0,880))
 canvas(624,144);banks();atlas.paste(im,(0,736))
 for j in range(3):
  canvas(80,80);decor(40,65,j);atlas.paste(im,(384+80*j,736))
 for k in range(4):
  scale=mix([brass,accent,rim,lit][k],iron,.19);metal=mix(scale,iron,.43)
  for f in range(7):
   canvas(80,80);random.seed(i*24+k);creature(k,f)
   a=im.getchannel('A')
   assert min(a.getbbox()[:2])>=1 and max(a.getbbox()[2:])<80,(data['id'],arts[k],f,a.getbbox())
   out=Image.new('RGBA',im.size,ink);out.putalpha(a.filter(ImageFilter.MaxFilter(3)))
   out.paste(im,(0,0),a)
   atlas.paste(out,(f*80,416+k*80))
 atlas.save(root/(data['id']+'.webp'),lossless=True,method=4)
 return atlas
if __name__=='__main__':
 raise SystemExit('Legacy layouts only. Use scripts/realms/pack.py for the current atlas format.')
 thumbs=Image.new('RGB',(192,64*len(rows)));kings=Image.new('RGBA',(80,80*len(rows)))
 for i,row in enumerate(rows):
  tex=build(i)
  thumbs.paste(tex.crop((72,44,552,204)).resize((192,64),Image.Resampling.NEAREST),(0,64*i))
  kings.paste(tex.crop((0,656,80,736)),(0,i*80))
 thumbs.save(root/'ports.webp',lossless=True);kings.save(root/'kings.png')
