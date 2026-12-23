"""Original pixel environments, creature cells, world props and choice runes."""
from PIL import Image,ImageDraw,ImageColor,ImageFilter
from math import sin,cos,pi
import random
palettes=[
 ('101820','283737','6b7765','a9ed56','4f862e','bb7746'),
 ('1b101b','443845','a49278','ffe3a0','962939','ca9555'),
 ('100e23','30293c','6e6184','bda1ff','643a92','c4aa88'),
 ('081717','204441','4a7861','7dffcb','397c58','c4774f'),
 ('09182a','223b55','628ea4','a2f8ff','278bc7','9d745e'),
 ('071722','133c51','468c98','76ebff','19648a','c18763'),
 ('180d21','342440','725777','f6adff','823959','ae7850'),
 ('1c1016','432d2b','826251','ffcd69','b0351b','b38661'),
]
ink='#080c17'
gold='#ffc576'
bone='#fff0bf'
blood='#e74439'
def rgb(c):
 return ImageColor.getrgb(c) if isinstance(c,str) else c
def tint(c,n):
 return tuple(max(0,min(255,int(v*n))) for v in rgb(c))
def box(c,x,y,w,h):
 d.rectangle((x,y,x+w-1,y+h-1),c)
def oval(c,x,y,w,h):
 d.ellipse((x-w,y-h,x+w,y+h),c)
def poly(c,*p):
 d.polygon(p,c)
def line(c,*p,w=1):
 d.line(p,c,width=w)
def block(x,y,w,h,c):
 box(ink,x,y,w,h)
 box(tint(c,.6),x+1,y+1,w-2,h-2)
 box(c,x+1,y+1,w-3,h-4)
 line(tint(c,1.44),x+2,y+1,x+w-4,y+1)
 line(tint(c,1.18),x+1,y+2,x+1,y+h-4)
 for _ in range(w*h//14):
  box(tint(c,R(.7,1.22)),I(x+2,x+w-4),I(y+2,y+h-4),I(1,2),1)
def halo(im,x,y,r,c,v):
 g=Image.new('L',(2*r,2*r))
 f=ImageDraw.Draw(g)
 for j in range(r,0,-1):
  f.ellipse((r-j,r-j,r+j,r+j),int(255*v*(1-j/r)**2))
 im.paste(c,(x-r,y-r,x+r,y+r),g)
def arch(x):
 for r,col in [(37,ink),(34,hi),(32,mid),(26,ink),(23,tint(lo,.5))]:
  oval(col,x,51,r,r)
  box(col,x-r,51,2*r+1,39)
 for j in range(11):
  a=pi*j/10
  line(ink,x+int(25*cos(a)),51-int(25*sin(a)),x+int(35*cos(a)),51-int(35*sin(a)))
 for u in range(-20,21,6):
  y=51-int((529-u*u)**.5)
  box(hi,x+u,y,2,85-y);box(mid,x+u+1,y,2,85-y)
 for y in [53,71]:
  box(mid,x-22,y,46,4);line(hi,x-21,y,x+21,y)
 block(x-32,84,66,10,mid)
def chain(x,y,h):
 for j in range(y,y+h,6):
  oval(ink,x,j,3,4);oval('#a68259',x,j,2,3);oval('#2b2026',x,j,1,2)
  line(ink,x,j+1,x,j+4)
def crystal(x,y,h,w):
 poly(shade,x-w,y-3,x-w,y-h+6,x+2,y-h,x+w,y-7,x+w-2,y)
 poly(light,x-w,y-h+6,x+2,y-h,x,y-5,x-w,y-3)
 line(bone,x-w,y-h+6,x+1,y-h,x+w,y-7)
 line(hi,x,y-3,x+1,y-h+4)
def banner(x,y,h):
 poly(shade,x-16,y,x+16,y,x+16,y+h-10,x,y+h,x-16,y+h-10)
 for u in [-14,-9,10,14]:line(gold if abs(u)>12 else tint(shade,1.44),x+u,y,x+u,y+h-abs(u)//2-3)
 for r,c in [(9,gold),(6,mid),(3,light)]:poly(c,x-r,y+23,x,y+23-r*2,x+r,y+23,x,y+23+r*2)
 line(metal,x-19,y,x+19,y,w=3)
def cap(x,y,r):
 line(metal,x,y,x-1,y-r,w=4)
 oval(shade,x,y-r,r,r//2)
 poly(light,x-r,y-r,x-3,y-r-r//2,x+5,y-r-r//3,x,y-r)
 line(bone,x-r+2,y-r+2,x+r-2,y-r+2)
 box(bone,x+2,y-r-2,2,2)
def shelf(x,y,w,h):
 box(ink,x,y,w,h)
 for v in range(y+15,y+h,16):
  for u in range(x+3,x+w-5,5):
   a=I(6,13)
   box(random.choice([shade,metal,hi,'#914444','#176670']),u,v-a,4,a)
   line(gold,u,v-a+3,u+2,v-a+3)
  line(metal,x,v,x+w,v,w=2)
 for u in [x,x+w]:line(hi,u,y,u,y+h,w=3)
def wheel(x,y,r):
 for rad,c in [(r,ink),(r-2,metal),(r-5,lo),(4,hi)]:oval(c,x,y,rad,rad)
 for j in range(8):line(metal,x,y,x+int((r-2)*cos(j*pi/4)),y+int((r-2)*sin(j*pi/4)),w=2)
def scene(i,im):
 if i==1:
  for x in range(66,558,36):
   for y in range(98,304,30):
    poly(tint(hi,.46),x,y+15,x+17,y+1,x+34,y+15,x+17,y+29)
    line(hi,x+16,y+14,x+18,y+14)
  for x in [120,215,410,505]:banner(x,13,71)
  for x in [143,312,482]:
   box(tint(shade,.75),x-39,96,79,219)
   for u in [-36,-33,33,36]:line(metal,x+u,96,x+u,315)
   for y in range(110,306,33):
    for r,c in [(16,metal),(14,shade),(9,tint(shade,.7)),(4,metal)]:
     poly(c,x-r,y,x,y-r,x+r,y,x,y+r)
 elif i==2:
  for x in [120,215,410,505]:
   for y in [48,69,364]:
    for u in [-14,0,14]:skull(x+u,y,6,'#ae9b87')
    line(metal,x-23,y+9,x+23,y+9,w=3)
  for x in [142,312,482]:
   for y in [149,256]:
    for r,c in [(48,lo),(46,hi),(44,mid),(37,shade),(35,lo),(32,mid)]:oval(c,x,y,r,int(.79*r))
    for j in range(16):
     a=j*pi/8;line(hi,x+int(37*cos(a)),y+int(29*sin(a)),x+int(43*cos(a)),y+int(34*sin(a)))
    skull(x,y,12,hi)
 elif i in [3,5]:
  for _ in range(350):
   x=I(69,554);y=I(101,308)
   if i==3 and abs(x-312)<53:continue
   w=I(5,18);oval(tint(shade,R(.35,.63)),x,y,w,w//3)
   box(tint(light,R(.27,.72)),x-w,y,I(3,w),1)
  for x in [120,215,410,505]:
   for j in range(28):
    u=x+I(-33,33);h=I(14,92)
    if i==3:
     line(shade,u,0,u,h)
     for y in range(10,h,11):oval(tint(light,R(.36,.65)),u+I(-3,3),y,3,5)
    else:
     poly(mid,u-6,0,u+6,0,u,h)
     line(hi,u+5,0,u,h)
   for j in range(13):
    u=x+I(-37,37);v=I(91,122)
    if i==3:cap(u,v,I(4,12))
    else:
     for a in [-1,1]:line(random.choice([metal,'#ff876d']),u,v,u+a*6,v-8,u+a*6,v-I(9,27),w=3)
  if i==5:
   for y in [141,246]:
    for x in range(64,545,4):
     v=y+int(9*sin(x/27));line(tint(light,.6),x,v,x+4,v+I(-2,2))
     box(hi,x,v+I(1,5),2,1)
   for x in [120,465]:wheel(x,86,24)
 elif i==4:
  for x in [153,450]:
   for y in range(99,312,16):block(x-32,y,64,9,metal)
   for u in [-23,23]:
    line(lo,x+u,98,x+u,315,w=8);line(hi,x+u,98,x+u,315,w=4)
    line(bone,x+u,98,x+u,315)
  for x in [120,215,410,505]:
   for j in range(10):crystal(x+I(-30,30),I(90,106),I(19,69),I(5,13))
   for j in range(6):crystal(x+I(-26,26),I(334,360),I(15,48),I(4,8))
  for _ in range(38):
   x=I(80,539);y=I(112,302)
   line(hi,x,y,x+3,y-6,x+15,y-9,x+19,y-17)
 elif i==6:
  for x in [120,215,410,505]:
   shelf(x-33,3,66,86);shelf(x-34,324,68,64)
  for r in [65,70,96,101,116,119]:
   d.ellipse((312-r*2,198-int(r*.83),312+r*2,198+int(r*.83)),outline=metal if r%2 else hi)
  for j in range(52):
   a=j*pi/26;x=312+int(215*cos(a));y=198+int(89*sin(a))
   line(light,x-3,y-2,x+3,y-2,x-3,y+3,x+4,y+3)
  for j in range(47):
   x=I(68,535);y=random.choice([I(95,126),I(270,306)])
   box(metal,x,y,10,9)
   for v in range(2,8,2):line(lo,x+2,y+v,x+7,y+v)
 elif i==7:
  for x in [120,215,410,505]:
   banner(x,8,I(54,80))
   wheel(x-24,82,18)
   for j in range(8):
    u=x+I(-34,34);v=I(98,123)
    line(hi,u,v,u+9,v-43,w=2);poly(metal,u+5,v-40,u+11,v-53,u+13,v-40)
  for j in range(23):
   x=I(73,538);y=I(132,309)
   oval(lo,x,y,22,9)
   for a in range(11):box(random.choice([shade,light,metal]),x+I(-16,16),y+I(-6,6),3,1)
   halo(im,x,y,32,shade,.48)
  for y in [123,288]:
   for x in range(123,530,43):block(x,y,42,12,hi)
def relic(i,k):
 x=40
 if i==1:
  if k==0:banner(40,17,48)
  else:
   for j in range(k+1):block(x-10,54-j*13,20,13,hi)
   block(x-14,51-13*k,28,9,metal);oval(gold,x,46-13*k,5,5)
 elif i==2:
  block(27,34-k*6,26,31+k*6,mid)
  for j in range(k+1):skull(x+(j-k//2)*6,39-j*6,6,metal)
  for v in [46,51,56]:line(hi,31,v,49,v)
 elif i==3:
  for j in range(4+k):cap(I(28,52),I(54,65),I(7,11+k*5))
 elif i==4:
  for j in range(4):crystal(I(30,51),I(57,66),I(17,38+k*7),I(5,11))
 elif i==5:
  if k==0:wheel(x,47,18)
  elif k==1:
   line(metal,x,28,x,65,w=5);line(hi,x-17,49,x-13,59,x,65,x+13,59,x+17,49,w=4)
   oval(gold,x,25,6,6);oval(ink,x,25,3,3)
  else:
   for j in range(6):line('#e88081',40,64,24+6*j,48,24+6*j,23+j*3,w=4)
 elif i==6:shelf(23,48-k*16,34,17+k*16)
 elif i==7:
  if k==0:wheel(x,49,15)
  elif k==1:banner(x,20,45)
  else:
   for j in range(4):
    u=22+j*12;line(metal,u,61,u+9,31,w=4);poly(hi,u+4,37,u+11,22,u+13,37)
   block(17,55,48,10,hi)

def ground(i):
 global d
 im=Image.new('RGB',(624,416),lo)
 d=ImageDraw.Draw(im)
 for row in range(35):
  for x in range(-42+(row%2)*19,624,38):
   block(x,row*12,38,12,tint(mid,R(.53,.97)))
 for row in range(12):
  for x in range(39+(row%2)*-16,575,32):
   block(x,90+row*19,32,19,tint(mid,R(.72,1.1)))
 for x in range(52,560,32):
  block(x,86,32,11,hi);block(x,315,32,13,hi)
 for x in [50,558]:
  for y in range(96,318,17):block(x,y,14,17,hi)
 for x in [120,215,410,505]:arch(x)
 for x in [66,164,264,360,460,557]:
  for y in range(6,96,16):block(x-12,y,24,16,mid)
  for y in [0,16,73,86]:block(x-16,y,32,11,hi)
  box(ink,x-4,29,9,32)
  box(metal,x-3,32,7,21);box(light,x-2,36,5,13);box(bone,x,38,2,9)
  for y in [33,49]:line(gold,x-5,y,x+5,y)
 # Floor is chipped and littered up to the wall footing.
 for _ in range(670):
  x=I(66,551);y=I(99,312)
  if 122<y<292 and 100<x<521:continue
  w=I(2,7);box(lo,x,y,w,3);box(tint(hi,R(.48,1)),x,y,w-1,1)
 for x in [26,596]:
  for y in [119,253]:
   for j in range(4):block(x-15,y+12*j,31,12,hi)
   box(ink,x-9,y+6,19,28)
   box(mid,x-6,y+9,13,23)
   poly(light,x,y+12,x+3,y+20,x,y+27,x-3,y+20)
 if i==0:
  for y in [136,251,350]:
   box(ink,0,y,624,30)
   box(tint(shade,.47),0,y+3,624,23)
   for _ in range(290):
    box(tint(shade,R(.42,1.1)),I(0,623),I(y+4,y+24),I(2,13),1)
   for x in [88,245,443]:
    for j in range(10):
     block(x+j*9,y-6,9,40,tint('#714729',R(.78,1.15)))
     for v in [-2,27]:box('#b78e64',x+j*9+3,y+v,2,2)
   for x in [201,397]:
    line(metal,x,y,x,y+27,w=3)
    line(ink,x+2,y,x+2,y+27)
  for x in [96,157,203,419,475,540]:
   chain(x,0,I(46,87))
  for x in [126,475]:
   for j in range(27):
    v=I(2,23)
    line(shade,x+j,94,x+j,94+v);line(light,x+j,94,x+j,94+v//4)
  for x in [138,453]:
   for j in range(6):
    u=x+I(-18,18);v=I(173,235)
    line('#b1a07f',u,v,u+5,v-4,w=2)
    oval('#cab799',u,v,1,1)
   oval('#c7bd93',x,207,5,4)
   for u in [x-2,x+2]:box(ink,u,206,2,2)
 if i:scene(i,im)
 # Corners fall away into shadow. Preserve the four doorway axes.
 for x,y in [(312,50),(312,356),(29,194),(593,194)]:
  box(ink,x-24,y-37,48,74)
  for j in range(8):block(x-21,y-30+8*j,43,8,tint(mid,.48+.07*j))
 for x in range(0,625,28):
  for y in [328,392]:block(x,y,28,16,mid)
 for x in [66,164,264,360,460,557]:
  halo(im,x,43,64,light,.54);halo(im,x,103,82,shade,.25)
 for x in [28,595]:
  for y in (138,272):halo(im,x,y,51,light,.43)
 for x in range(0,624):
  factor=.37+.63*min(1,x/108,(624-x)/108)
  if factor<1:im.paste(ink,(x,0,x+1,416),Image.new('L',(1,416),int(255*(1-factor))))
 for y in range(416):
  v=max(0,1-y/40,(y-305)/110)
  if v>0:im.paste(ink,(0,y,624,y+1),Image.new('L',(624,1),int(218*v)))
 return im
def cell(fn,*args):
 global d
 im=Image.new('RGBA',(80,80));d=ImageDraw.Draw(im)
 fn(*args)
 alpha=im.getchannel('A')
 out=Image.new('RGBA',im.size,ink)
 out.putalpha(alpha.filter(ImageFilter.MaxFilter(3)));out.paste(im,(0,0),alpha)
 u,v,r,b=out.getbbox()
 assert min(u,v,80-r,80-b)>0,(args,out.getbbox())
 return out
def skull(x,y,r,col):
 oval(ink,x,y,r+1,r)
 oval(col,x,y-1,r,r-1)
 line(tint(col,1.3),x-r+2,y-3,x,y-r+1,x+r-2,y-3)
 for j in (-1,1):
  oval(ink,x+j*int(r*.45),y,2,2)
  box(light,x+j*int(r*.45),y,2,1)
 box(ink,x-2,y+3,5,3)
 for j in (-2,0,2):box(col,x+j,y+3,1,2)
def rat(x,y,r,m):
 tail=[x-r,y]
 for j in range(9):tail.extend([x-r-2-j*(1+r//14),y+int(sin(j*.46+m)*r*.28)])
 line('#e18374',*tail,w=2)
 oval('#462637',x,y-r//2,r,r*2//3)
 oval('#855060',x,y-r//2-2,r-2,r*2//3-2)
 for j in range(-r+3,r-3,3):
  v=y-r+abs(j)//3
  line('#ad7770',x+j,v+1,x+j+3,v-2)
 poly('#ab6b63',x+2,y-r,x+r+5,y-1,x+r,y+2,x,y)
 oval('#b57a72',x+r//3,y-r,4,4);oval('#6e323f',x+r//3,y-r,2,2)
 line(bone,x+r,y+1,x+r-1,y+4,w=2);box(ink,x+r+4,y-2,3,3)
 box(light,x+r-2,y-r//2,3,2)
 for j in (-1,1):line('#d57e6b',x+j*4,y-2,x+j*5+m,y+3,x+j*5+3+m,y+3,w=2)
def beast(i,k,x,y,m,f):
 boss=k==3
 r=15 if boss else 9
 head=y-(35 if boss else 23)
 arm=5 if f==5 else -3 if f==4 else m
 armor=tint(hi,1.5)
 if i==3 or (i==5 and k in [0,3]):
  for side in [-1,1]:
   for j in range(3):
    u=x+side*(r+j*4)
    line(metal,x,y-8,u,y-25+j*5+m,u+side*5,y-1-j%2*m,w=3)
    line(gold,x,y-9,u,y-26+j*5+m)
   if i==5:
    u=x+side*(r+9+arm//2)
    oval(metal,u,y-21,8,9);poly(ink,u-6,y-30,u,y-20,u+5,y-30)
    line(bone,u-7,y-24,u-6,y-19)
  oval(shade,x,y-r,r+2,r)
  oval(hi,x,y-r-2,r,r-4)
  for v in [-1,1]:
   box(ink,x+v*5-3,y-r-2,6,5);box(light,x+v*5-1,y-r,3,2)
   line(bone,x+v*3,y-6,x+v*4,y-1,w=2)
  if i==3 and k in [1,3]:
   cap(x,y-r,2*r-4)
   if boss:
    for j in range(-2,3):oval(ink,x+j*8,y-37,3,3);oval(gold,x+j*8,y-37,1,2)
  if i==3 and k==2:
   for v in [-1,1]:line(hi,x,y-13,x+9*v,y-24,x+14*v,y-30+m,w=3)
   skull(x,y-17,7,metal)
  if i==5 and boss:
   wheel(x,y-36,17)
   skull(x,y-34,10,metal)
   poly(ink,x-19,y-45,x,y-56,x+19,y-45,x,y-41)
   line(gold,x-18,y-45,x,y-55,x+18,y-45)
  return
 if i==6 and k in [0,3]:
  y-=12
  for v in [-1,1]:
   for j in range(3):
    u=x+v*(r+2*j)
    poly(tint(metal,1+.25*j),x,y,x,y-r,u,y-r-6-m-j*2,u,y-4-j*2)
    line(mid,x+v*3,y-6,u-v*2,y-10-j*2)
   if boss:
    chain(x+v*17,y-28,39)
    oval(light,x+v*17,y+11,3,4)
  if boss:
   oval(shade,x,y-32,14,14);oval(ink,x,y-32,12,12)
   for j in [-1,0,1]:crystal(x+j*9,y-37,9-abs(j)*2,4)
  oval(ink,x,y-r,8,7);oval(light,x,y-r,6,4);oval(ink,x,y-r,2,4)
  return
 if i==7 and k==0:
  line(hi,x-10,y-8,x+18,y-15+m,w=11)
  line(armor,x-10,y-11,x+18,y-18+m,w=2)
  oval(ink,x+18,y-15+m,4,6);oval(light,x+18,y-15+m,2,3)
  wheel(x-6,y-7,9)
  return
 if i==2 and boss:
  for v in [-1,1]:
   for j in range(4):
    u=x+v*(29-j*4)
    line(metal,x+v*6,y-23,u,y-43+j*7+m,u-v*2,y-25+j*6,w=3)
    line(bone,x+v*6,y-24,u,y-44+j*7+m)
   skull(x+v*21,y-42-m,5,bone)
 if i in [1,7] and boss:
  for v in [-1,1]:
   line(gold,x+v*10,y-12,x+v*21,y-50,w=2)
   poly(shade,x+v*21,y-49,x+v*32,y-46,x+v*28,y-29,x+v*17,y-34)
   box(light,x+v*24,y-43,3,6)
 for v in [-1,1]:
  u=x+v*(5+m)
  line(hi,x+v*4,y-9,u,65,w=5);line(armor,u-2,64,u+3,64)
  if i==4:crystal(x+v*r,head+7,15+abs(m)+boss*8,5)
 poly(shade,x-r,y-1,x-r+3,head+3,x+r-3,head+3,x+r,y-1,x,y-6)
 for j in range(3+boss*2):
  u=r-2-j;v=head+5+j*4
  poly(hi,x-u,v,x+u,v,x,v+8)
  line(metal,x-u,v,x,v+5,x+u,v,w=2)
 for v in [-1,1]:
  oval(metal,x+v*r,head+6,5+boss*2,5+boss*2)
  line(bone,x+v*r-3,head+3,x+v*r+2,head+2)
 skull(x+1,head,6+boss*3,bone if i==2 else armor)
 if i in [1,7]:
  poly(hi,x-r+1,head-1,x,head-r-4,x+r,head-1)
  line(gold,x-r+1,head-2,x+r-1,head-2)
  line(shade,x,head-r,x-4,head-r-5,x-13,head-r-2+m,w=4)
  if boss:
   for j in [-1,0,1]:crystal(x+j*6,head-5,12-abs(j)*4,3)
 if i==4:crystal(x,head-3,12+boss*6,4)
 if i==5 or i==6:
  poly(shade,x-r,head-1,x+2,head-r-9,x+r,head-1)
  line(light,x-r,head-2,x+2,head-r-8,x+r,head-2)
 u=x+r+3+arm;v=y-r
 if i==1 and k==0:
  poly(metal,u-10,v-12,u+9,v-12,u+8,v+3,u,v+10,u-9,v+3)
  poly(shade,u-8,v-10,u+7,v-10,u+6,v+1,u,v+7,u-7,v+1)
  line(gold,u,v-9,u,v+3);line(gold,u-5,v-5,u+5,v-5)
 elif (i,k) in [(1,1),(4,0),(7,1)]:
  line(metal,x-13,v,x+20,v-7+m,w=3)
  poly(bone,x+14,v-11+m,x+30+arm,v-9+m,x+14,v-2+m)
  if i==4:
   for j in range(3):line(hi,x+16+j*4,v-10+m,x+18+j*4,v-3+m)
 elif (i,k) in [(2,1),(4,2)]:
  line(metal,u-4,v-19,u+4,v-9,u-4,v+7,w=2)
  line(bone,u-4,v-19,u-8,v-9,u-4,v+7)
  line(light,u-8,v-9,u+9,v-9)
 elif (i,k) in [(1,2),(6,1),(5,2),(2,3)]:
  line(gold,u,y,u,head-7,w=2)
  oval(shade,u,head-7,6,6);oval(light,u,head-8,4,4);box(bone,u-1,head-10,2,2)
 elif k in [2,3] and i!=1:
  line(metal,u,y-2,u,head-2,w=4)
  block(u-9,head-6,18,14,hi)
  line(light,u-6,head,u+5,head,w=2)
 else:
  line(gold,u-6,v,u+5,v,w=3)
  poly(armor,u-3,v,u+1,head-11,u+4,v)
  line(bone,u+1,head-11,u+3,v)

def actor(i,k,f):
 m=[0,2,1,0,-2,-1][f];s=1 if k==3 else 0
 x=40;y=63-abs(m)
 if i:return beast(i,k,x,y,m,f)
 if i==0 and k==0:rat(x,y,11,m);return
 if i==0 and s:
  rat(x,58-abs(m),17,m)
  oval('#4d3430',x,y-27,16,16)
  for j in [-1,1]:
   oval('#7f5055',x+13*j,y-31,8,8)
   oval('#df8369',x+13*j,y-31,5,5)
   line(metal,x+14*j,y-24,x+18*j,y-10,x+21*j,y-7,w=6)
   for a in range(3):line(bone,x+18*j+a*2,y-9,x+20*j+a*2,y-3)
  skull(x,y-26,10,'#cdb17f')
  for j in range(-2,3):
   u=x+5*j
   poly(gold,u-3,y-34,u,y-46+abs(j)*2,u+3,y-34)
   box(blood,u-1,y-38,2,3)
  line(metal,x-9,y-15,x,y-10,x+10,y-15,w=3)
  oval(light,x,y-12,3,3)
  return
 r=6+k*2
 for j in (-1,1):
  u=x+j*4+j*m
  line(metal,x+j*3,y-9,u,65,w=4)
  line(hi,u-2,65,u+3,65,w=2)
 poly(shade,x-r,y,x-r+1,y-18,x+r-1,y-18,x+r+1,y,x,y-3)
 for j in (-1,1):
  line(mid,x+j*2,y-16,x+j*(r-2),y-2,w=3)
  oval(metal,x+j*r,y-16,4,4);line(gold,x+j*r-2,y-19,x+j*r+2,y-18)
 line(gold,x-r,y-8,x+r,y-8)
 skull(x+1,y-22,6,'#b8a591')
 if k==1:
  line(metal,x-10,y-10,x+17,y-12+m,w=4)
  line(gold,x+14,y-20+m,x+17,y-12+m,x+14,y-4+m)
  box(light,x+16,y-13+m,5,2)
 else:
  chain(x+12,y-17,12+m)
  oval(hi,x+12,y-3+m,6,6)
  line(bone,x+9,y-6+m,x+12,y-8+m)
  for j in range(3):line(metal,x-4+j*4,y-30,x-3+j*4,y-20,w=2)
def prop(i,k):
 if i:return relic(i,k)
 x=40
 if k==0:
  for j in range(4):block(29,31+8*j,22,9,mid)
  for y in [27,55]:block(25,y,30,10,hi)
  oval(ink,x,30,12,5);oval(shade,x,30,10,3)
  for j in range(4):oval(light,34+j*4,29-j%2*5,2,1)
 elif k==1:
  box(ink,28,34,24,27)
  skull(x,47,6,'#97836b')
  for j in range(5):line(hi,27+j*6,34,27+j*6,61,w=2)
  for y in [32,58]:block(25,y,31,8,metal)
  chain(x,19,14)
 else:
  for x,y in [(48,57),(33,61)]:
   oval(shade,x,y-8,10,10)
   for j in range(5):line('#765034',x-8+j*4,y-15,x-8+j*4,y,w=3)
   for v in [-13,-4]:line(hi,x-9,y+v,x+9,y+v,w=2)
   oval(metal,x,y-16,9,4);oval(shade,x,y-16,7,2);box(light,x-3,y-17,4,2)
N=len(palettes)
walls=Image.new('RGB',(624,416*N))
units=Image.new('RGBA',(80*6,80*4*N))
things=Image.new('RGBA',(240,80*N))
I=random.randint;R=random.uniform
for i,colors in enumerate(palettes):
 random.seed(561+i)
 lo,mid,hi,light,shade,metal=['#'+c for c in colors]
 walls.paste(ground(i),(0,i*416))
 for k in range(4):
  for f in range(6):units.paste(cell(actor,i,k,f),(f*80,(i*4+k)*80))
 for k in range(3):things.paste(cell(prop,i,k),(k*80,i*80))
walls.save('public/regions.png');units.save('public/denizens.png');things.save('public/scatter.png')
runes=Image.new('RGBA',(32*32,32))
for j in range(32):
 im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
 c=['#67efff','#ffe991','#ff7654','#a4e269','#d29dff'][j%5]
 for r,col in [(15,ink),(14,gold),(13,ink),(11,tint(c,.28))]:oval(col,16,16,r,r)
 for k in range(3+j%6):
  a=2*pi*k/(3+j%6)-pi/2;b=a+(.35 if j%2 else -.36)
  line(c,16+int(10*cos(a)),16+int(10*sin(a)),16+int(6*cos(b)),16+int(6*sin(b)),16,16,w=2)
 for r,col in [(5,ink),(3,c),(1,bone)]:
  if (j//6)%2:oval(col,16,16,r,r)
  else:poly(col,16,16-r,16+r,16,16,16+r,16-r,16)
 runes.paste(im,(j*32,0))
runes.save('public/boons.png')
