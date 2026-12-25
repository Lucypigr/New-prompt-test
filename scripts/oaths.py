"""Forge 48px oath pieces using the existing indexed metal/enamel workshop."""
from treasury import Image,ImageDraw,ImageFilter,poly,line,oval,gem,enamel,pal,stones,metal,gold,hide
import treasury as t
from math import sin,cos,pi
from pathlib import Path
from hashlib import sha256
A,B,C,D,E=1,2,3,4,5
bone='251a36 51354d 81605a b99271 e4c497 ffe9bc fffceb'
obsidian='0a0c1b 1c1730 373455 4c4d71 767aa8 b3bce6 ecf4ff'
def craft(s,i):
 k,v=i%5,i//5
 t.draw(s,k,0)
 tone=(k+2*v+s)%5
 t.pals=[pal(p) for p in [[metal,obsidian,bone,metal,obsidian][v],[gold,bone,metal,obsidian,gold][v],hide,stones[tone],stones[(tone+2)%5]]]
 # different settings: cat's eye, solar seal, trilobe, cut crystal, skull
 def crest(x,y,r):
  if v==0:
   for a in [-1,1]:
    poly(B,x-a*r,y,x+a*2,y-r-1,x+a*(r+3),y-1,x+a,y+r)
   oval(D,x,y,r-1,r);line(8,2,x,y-r+2,x,y+r-1);line(9,1,x-2,y-2,x-2,y)
  elif v==1:
   for j in range(8):
    u,w=cos(pi*j/4),sin(pi*j/4)
    line(B,3,x,y,x+round(u*(r+3)),y+round(w*(r+3)))
   oval(A,x,y,r+1,r+1);oval(D,x,y,r-1,r-1);oval(9,x-1,y-2,1,1)
  elif v==2:
   for a in [-1,1]:gem(x+3*a,y+1,r-2,D)
   gem(x,y-3,r-1,E)
  elif v==3:
   poly(B,x-r-1,y-4,x,y-r-3,x+r+1,y-4,x,y+r+3)
   poly(D,x-r,y-3,x,y-r-1,x+r,y-3,x,y+r+1)
   line(9,1,x-r,y-3,x,y-2,x+r-1,y-3);line(E,2,x,y-2,x,y+r)
  else:
   oval(B,x,y,r+1,r);oval(A,x,y-1,r,r);line(A,4,x-2,y+r-2,x+2,y+r-2)
   for a in [-1,1]:
    oval(8,x+a*2,y,1,1);line(D,1,x+a*2,y,x+a*3,y-1)
   line(8,1,x,y+2,x,y+3)
 def wings(x,y,w):
  for a in [-1,1]:
   def p(c,*v):poly(c,*[x+a*z if j%2==0 else y+z for j,z in enumerate(v)])
   if k==1:
    p(A,3,6,6,-2,w-2,-12,w-5,3,w,0,w-4,7)
    p(B,4,3,w-4,-6,w-7,3,9,6)
    p(D,4,6,w-3,3,12,9)
   elif k==2:
    for z in range(3):
     p(B,5,1,8+z*4,-10+z*4,10+z*4,2+z,6,6)
     line(D,1,x+a*(8+z*4),y-6+z*4,x+a*(9+z*4),y+1+z)
   elif k==3:
    p(A,2,3,w-7,-6,w,-1,w-4,7,12,11)
    p(B,7,2,w-7,-4,w-3,0,w-7,5)
    oval(D,x+a*(w-7),y,2,2)
    line(B,1,x+a*(w-4),y+3,x+a*(w-3),y+12)
   elif k==4:
    p(A,3,-1,w-4,-2,w,-11,w,3,w-8,7,4,6)
    p(B,3,2,w-2,1,w-5,5,6,6)
    p(D,6,1,w-5,-1,w-7,-10)
   elif v==0:
    for b in [0,4,8]:p(B,2,b,w-b//2,-9+b, w-4-b//2,b,5,b+4)
    p(D,4,1,w-2,-6,7,3)
   elif v==1:
    p(A,2,-1,w,-8,w-3,4,6,9);p(B,4,0,w-1,-5,w-5,3,4,6)
    oval(D,x+a*(w-5),y,2,2)
   elif v==2:
    p(B,2,1,w-4,-2,w,-11,w-1,2,8,7);p(A,5,7,w,1,w-5,9)
    p(D,5,0,w-5,-10,w-7,1)
   elif v==3:
    for j in range(3):p(A,4,2,w-7+j*4,-12+j*4,w-10+j*4,1,4,5)
    p(D,3,3,w,-4,9,6)
   else:
    p(B,3,6,9,-2,w,-9,w-3,1,8,10)
    p(C,6,2,10,-2,w-1,-5,12,5)
    line(D,1,x+5*a,y+3,x+(w-3)*a,y-4)
 if s==0:
  if k in (0,2):
   wings(23,28,19);crest(23,29,4)
   for a in [-1,1]:
    for j in range(v+1):poly(A,23+a*3,25-3*j,23+a*(10-v),18-3*j,23+a*2,21-3*j)
   line(D,2,23,8,23,24);line(9,1,22,11,22,19)
  else:
   if k==1:
    wings(23,14,15)
    for a in [-1,1]:line(B,2,23+13*a,16,23+10*a,3,23+6*a,8)
   if k==3:
    for a in [-1,1]:
     x=23+20*a
     poly(A,x,4+v,23+a*11,12,23+a*12,26,x,31-v,23+18*a,17)
     line(9,1,x,6+v,23+18*a,17,x,29-v)
     line(D,2,23+13*a,13,23+15*a,22)
   if k==4:
    for a in [-1,1]:
     x=23+18*a;line(A,6,x,6,x,23)
     line(B,2,x,5,x,24);line(D,3,23+8*a,13,x,13)
     for j in range(v+1):oval(9,x,7+3*j,1,1)
   crest(23,13,6)
   line(B,2,19,24,23,30,27,24);gem(23,33,2)
 elif s==1:
  wings(23,14,21);crest(23,14,5)
  for a in [-1,1]:
   if v==1:
    poly(C,23+a*10,20,23+a*17,21,23+a*21,44,23+a*7,37)
    line(B,2,23+a*16,24,23+a*18,41)
   if v==2:
    poly(B,23+a*5,35,23+a*15,30,23+a*16,38,23+a*5,43)
   if v==3:line(A,3,23+a*8,24,23+a*19,27,23+a*21,37)
   if v==4:
    poly(B,23+a*14,23,23+a*18,32,23+a*13,41,23+a*8,26)
  if k==2:
   oval(8,23,31,8,5)
   for j in range(-2,3):line(B,1,23+j*3,28,23+j*3,37)
  if k==1:gem(23,35,3,E)
  for a in [-1,1]:
   line(D,2,23+a*4,28,23+a*11,25)
   poly(A,23+a*7,31,23+a*14,26,23+a*(11+v),44-v,23+a*9,36)
   line(B,1,23+a*11,31,23+a*(11+v),40-v)
 elif s==2:
  wings(23,15,21);crest(23,18,5)
  for a in [-1,1]:
   for j in range(v%3+1):
    x=23+a*(14+j*3);poly(B,x,21,x+a*4,18,x+a,36-j*4)
   line(D,2,23,30,23+a*10,25,23+a*8,32)
  if k==1 or k==3:
   for a in [-1,1]:
    poly(C,23+a*10,21,23+a*16,14,23+a*20,44,23+a*9,39)
    line(B,2,23+a*13,24,23+a*17,42)
  if k==4:
   for j in range(3):line(B,3,12,31+j*4,23,34+j*4,34,31+j*4)
  if k==2:
   for a in [-1,1]:poly(A,23+a*3,26,23+a*13,22,23+a*8,41,23+a*3,34)
  gem(23,35,3,E)
 elif s==3:
  wings(23,23,19);crest(23,24,5)
  for j in range(3):
   x=13+j*8;poly(B,x,36,x+6,34,x+4,43-j*2)
   line(D,1,x+2,36,x+4,40-j*2)
 elif s==4:
  for x,y in [(28,10),(12,16)]:
   for j in range(1+v%3):
    poly(B,x+3,y+4+j*4,x+16,y-7+j*6,x+12,y+4+j*5,x+2,y+9+j*4)
    line(D,2,x+6,y+4+j*4,x+13,y-2+j*6)
   crest(x+2,y+3,4)
   poly(A,x-9,y+17,x-11,y+10+v,x+1,y+17,x+7,y+14,x+4,y+20)
   line(B,1,x-8,y+15,x,y+18,x+4,y+16)
 elif s==5:
  wings(23,15,21);crest(23,14,7)
  for a in [-1,1]:
   for j in range(1+v):oval(D,23+a*(16-j),28+2*j,1,1)
  for a in [-1,1]:
   if k==1:
    line(B,2,23+a*19,22,23+a*19,35,23+a*11,42,23,42)
    oval(D,23+a*17,35,2,2)
   if k==2:
    for j in range(3):poly(A,23+a*11,25+j*4,23+a*22,24+j*6,23+a*14,30+j*4)
   if k==3:gem(23+a*13,35,3,E)
   if k==4:
    line(D,2,23+a*15,27,23+a*12,38,23+a*4,42)
    line(B,2,23+a*16,28,23+a*20,26,23+a*19,20)
  gem(23,40,2,E)
 else:
  wings(23,25,21);crest(23,26,7)
  for a in [-1,1]:
   gem(23+a*(12+v),12-v,2,E)
   line(B,1,23+a*8,30,23+a*8,39-v)
   gem(23+a*8,39-v,2)
  if k==0:gem(23,40,4)
  if k==1:
   for a in [-1,1]:
    poly(A,23,31,23+a*13,39,23+a*3,44)
    line(D,2,23,34,23+a*8,40)
  if k==2:
   for j in range(3):line(B,2,17+j*6,26,17+j*6,44-abs(j-1)*3)
  if k==3:oval(B,23,37,7,7);oval(0,23,37,4,4)
  if k==4:
   for a in [-1,1]:poly(B,23,44,23+a*10,34,23,36)
 # Transparent pad even on the most flared spurs
 t.d.rectangle((0,0,47,47),outline=0,width=2)
 return enamel()
atlas=Image.new('RGBA',(768,768))
seen=set()
overview=Image.new('RGB',(12*54,14*54),'#101522')
for n in range(168):
 art=craft(n//24,n%24)
 token=sha256(art.tobytes()).hexdigest()
 assert token not in seen
 seen.add(token)
 atlas.paste(art,(n%16*48,n//16*48))
 overview.paste(art,(n%12*54+3,n//12*54+3),art)
atlas.save('public/oaths.png',optimize=True)
Path('docs/oaths').mkdir(exist_ok=True)
overview.resize((1296,1512),0).save('docs/oaths/icons.png')
