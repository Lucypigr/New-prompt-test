"""Original ABYSSFALL animation atlas. Run at project root with Pillow 10+."""
from PIL import Image, ImageDraw, ImageChops, ImageFilter
from math import sin,cos,pi
from functools import lru_cache
ink='090c1c'; dark='191b30'; metal='48506a'; silver='a3b6ce'; ivory='fff3cf'
gold='e99443'; brass='995033'; teal='147e86'; ice='72faf5'; bone='e5cc9e'; brown='613a39'
@lru_cache(None)
def col(k):
 return tuple(bytes.fromhex(k))+(255,)
def point(x,y):return round(x)+48,round(y)+72
def points(seq):return [point(*xy) for xy in zip(seq[::2],seq[1::2])]
def p(k,*seq):d.polygon(points(seq),col(k))
def l(k,*seq,w=1):d.line(points(seq),col(k),width=w)
def b(k,*seq):d.rectangle(points(seq),col(k))
def e(k,x,y,w,h):d.ellipse([point(x-w,y-h),point(x+w,y+h)],col(k))
def sword(x,y,size,k):
 angle=[-.74,-.6,-1.6,-.35,-2.94,.4,-.16][pose]+s*.05
 if pose==2:angle=-.8-t*1.38
 if pose==3:angle=[-2.1,-1.36,-.48,.13,.4,.1][i]
 if back:angle-=.28
 if kind==-1:
  if pose==3:
   angle=[-1.95,-1.28,yaw,yaw+.62,yaw+.38,-.63+yaw*.45][i]
   if facing<0 and i<2:angle=[-.4,-.8][i]
   if facing>0:angle=[-1.72,yaw-1.2,yaw,yaw+.57,yaw*.72,-.63+yaw*.45][i]
  elif running:angle=-.6+yaw*.50-.22*s
  elif dashing:angle=pi+yaw*.75+.12*s
  elif pose==0:angle=-.74+yaw*.45+s*.08
 elif pose==3:angle=[-.17,.16,.38,.26,-.3,-.74][i]-.35*back
 def v(u,v):
  return (x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle))
 w=3 if size>18 else 2
 l(brass,*v(-4,0),*v(4,0),w=2)
 p(metal,*v(3,-w),*v(size-3,-w),*v(size+1,0),*v(3,w))
 p(k,*v(4,-w),*v(size-3,-w),*v(size+1,0),*v(3,0))
 l(ivory,*v(4,-w),*v(size-3,-w),*v(size+1,0))
 l(gold,*v(3,-w-1),*v(3,w+1),w=2)
 e(ivory,*v(3,0),1,1)
def skull(x,y,r):
 e(brown,x,y,r,r)
 e(bone,x,y-1,r,r-1)
 l(ivory,x-r+1,y-2,x-1,y-r,x+2,y-r,x+r-1,y-2,w=2)
 l('b48160',x-r,y,x-r+1,y+2,x-1,y+2)
 if back:
  l('c29970',x-1,y+3,x+3,y+1)
  return
 b(bone,x,y+2,x+r-1,y+4)
 e(ink,x,y,2,1);e(ink,x+r,y,1,1)
 l('ff4b30',x,y,x+1,y);l('ff4b30',x+r,y,x+r,y)
 l(ink,x+2,y+2,x+2,y+2)
 for a in [1,3]:l(brown,x+a,y+4,x+a,y+4)
def cape(x,y,h,pal):
 shade,base,mid,hi=pal
 tail=x-9-8*running-4*dashing
 for n in range(3):
  u=tail-4+n*5;v=y+h-n*2+round(sin(a+n)*2)-running*5
  p(shade,x-3,y,x+4,y,u+4,v-2,u,v,u+1,v-3,u-7,v-2,u-3,v-6)
  p(base,x-3,y,x+2,y,u,v-5,u-5,v-3,u-2,v-7)
  l(mid,x-4,y+1,u-2,v-7,u-5,v-4)
  l(hi,x-4,y+1,x-7,y+4)
def walk(j,spacing):
 # Opposing legs lift for three frames and plant for three. The planted
 # foot travels backward relative to the torso while the actor moves.
 step=(i+3*(j>0))%6
 dx=[-8,0,8,8,2,-4][step]
 dz=[-4,-6,-3,0,0,0][step]
 if kind==-1:
  dz+=round(sin(yaw)*[-4,0,4,4,0,-3][step])
  dx=round(dx*cos(yaw))
 return j*spacing+dx,dz
def hero():
 vertical=abs(facing)==2
 x,y=lean,-14+dy
 if pose==3:
  x=round([-2,0,6,7,4,1][i]*cos(yaw))
  y=-14+[1,-1,1,3,2,0][i]+round(4*sin(yaw)*sin(pi*t))
 if dashing:
  x=round([4,7,9,8,6,3][i]*cos(yaw))
  y=-14+[3,5,7,6,4,2][i]
 if running:
  x=round((3+cos(2*a))*cos(yaw))
  y=-14+[-1,0,2,-1,0,2][i]
 pal=('06394b','086071','1cb7af','69f5dc')
 def mantle():
  if not vertical:
   cape(x+3*back,y-8,16+2*back,pal)
   return
  for j in [-1,0,1]:
   u=x+j*(7+2*running+4*dashing)+round(2*sin(a+j))
   v=y+9-abs(j)*3+round(1.5*sin(a+j))
   if not back:v-=5*running+8*dashing
   p(pal[0],x-6,y-8,x+6,y-7,u+6,v-4,u+2,v-2,u+3,v,u-5,v-1)
   p(pal[1],x-5,y-7,x+4,y-8,u+4,v-5,u+1,v-3,u-4,v-2)
   l(pal[2],x+j*4,y-7,u-2,v-5,u-3,v-3)
   l(pal[3],x+j*4,y-7,x+j*5,y-4)
 if not back:mantle()
 for j in [-1,1]:
  foot=j*(4+stride);z=lift(j)
  if running:
   foot,z=walk(j,4 if vertical else 1)
  elif pose==3:
   foot=j*(4+round(4*sin(pi*t)*cos(yaw)))
   z=round(j*3*sin(pi*t)*sin(yaw))
  elif dashing:
   foot=j*(4+round(7*sin(pi*t)*cos(yaw)))
   z=-round(5*sin(pi*t)) if j<0 else 0
  knee=(x+foot)//2+(3 if running and not vertical else 1)
  l(dark,x,y,knee,y+6,foot-1,z-4,w=5);l('425273',x+1,y,knee+1,y+5,foot+1,z-6,w=2)
  b(brown,foot-2,z-5,foot+1,z-1);l(brass,foot-2,z-4,foot+1,z-4)
  b(dark,foot-2,z-2,foot+3,z);l(silver,foot+1,z-2,foot+3,z-1)
 p('273755',x-5,y-8,x+5,y-7,x+6,y+5,x-1,y+2,x-7,y+5)
 l('8297b6',x+4,y-7,x-1,y,x-6,y+3,w=2)
 l('495b85',x-5,y-6,x+3,y+2,w=2)
 l(brass,x-6,y-1,x+5,y,w=2);b(gold,x+1,y-1,x+3,y)
 hand=x+7+reach;z=y-2+raisehand
 if running:
  hand+=round(2*s);z+=round(2*cos(a))
 if pose==0:hand+=round(cos(a));z-=round(.8*s)
 if pose==3:
  hand=x+[6,10,round(6+7*cos(yaw)),10,9,7][i]
  z=y+[-5,-9,-3+round(9*sin(yaw)),-1+round(6*sin(yaw)),round(3*sin(yaw)),-2][i]
 if dashing:hand=x-4;z=y-4
 l(dark,x+4,y-6,hand,z,w=4);l(silver,x+4,y-7,hand,z-2,w=2)
 sword(hand,z,19 if pose==3 and i in [2,3] else 15,ice)
 e(brown,hand,z,1,2)
 e(metal,x-5,y-5,3,3)
 l(silver,x-8,y-6,x-6,y-8,x-3,y-8)
 l(gold,x-7,y-4,x-4,y-3)
 if back:mantle()
 h=y-12
 # pointed ivory hood; the deep face remains dark to separate eyes from cloth
 p('66759b',x-9,h+3,x-6,h-4,x-2,h-7,x+3,h-6,x+6,h-3,x+7,h+3,x+2,h+6,x-7,h+4)
 p('becbdb',x-9,h+3,x-6,h-4,x-2,h-7,x+4,h-5,x+6,h-2,x-2,h,x-6,h+1)
 l('fffbe8',x-7,h,x-5,h-4,x-2,h-6,x+2,h-6,x+5,h-3,w=2)
 l('f1dfbb',x-5,h-2,x-3,h-4,x+2,h-5)
 if facing==2:
  p(ink,x-6,h+2,x,h-3,x+5,h+1,x+4,h+4,x,h+6,x-5,h+4)
  l('fffbef',x-7,h+2,x-1,h-4,x+5,h,w=2)
  for j in [-1,1]:l(ice,x+2*j,h+2,x+3*j,h+1)
 elif not back:
  p(ink,x-3,h+2,x,h-2,x+4,h-3,x+6,h,x+5,h+4,x+1,h+6)
  l('fffbef',x-4,h+3,x-2,h,x+3,h-4,x+6,h-2,w=2)
  l(ice,x,h+1,x+1,h+1);l(ice,x+5,h,x+5,h+1)
 else:l('909ac0',x-6,h,x-1,h+3,x+5,h)
 l(teal,x-6,h+4,x+1,h+6,x+5,h+4,w=2)
 l('4aeace',x-6,h+3,x,h+5)
 e(gold,x-4,h+5,1,1)
def skeleton():
 x=lean;y=-12+dy
 for j in [-1,1]:
  f,z=walk(j,1) if running else (j*(4+stride),0)
  l(brown,x,y,f+1,y+5,f,z,w=3);l(bone,x,y,f+1,y+5,f,z,w=2)
  e(brass,f+1,y+5,1,1);l(bone,f,z,f+3,z,w=2)
 l(bone,x,y+1,x-1,y-9,w=2)
 for j in range(3):
  v=y-8+j*2
  l(bone,x-4+j,v,x,v+1,x+4-j,v)
  l(ivory,x-3+j,v,x-1,v)
 l(brass,x-3,y,x+3,y,w=2);l(gold,x,y,x+2,y)
 u=x+8+reach;v=y-3+raisehand
 l(bone,x+4,y-8,x+5,y-4,u,v,w=2);sword(u,v,12,'eab796')
 skull(x+1,y-13,4)
 e(brass,x-6,y-4,5,6);e(brown,x-6,y-4,4,5)
 l('ffbc69',x-10,y-7,x-8,y-10,x-4,y-10,x-2,y-7)
 for j in [-2,1]:l('3c262a',x-6+j,y-8,x-6+j,y)
 e(brass,x-6,y-4,2,2);e(gold,x-6,y-5,1,1)
def mage(frost,ghost):
 shade,base,mid,hi=pal=(
 ('114248','008878','43dfb9','adfff1') if ghost else
 ('192654','304f9f','629cdd','b9fcff') if frost else
 ('481332','952449','eb3a47','ffc361'))
 x=lean; y=-21+dy+round(1.5*s)
 if not ghost:
  u=x+10+reach;v=y+raisehand
  l(brass,u,v-6,u-2,y+18,w=2)
  l(gold,u-1,v-6,u-3,y+18)
  p(gold,u-4,v-7,u,v-4,u+4,v-7,u+2,v-1,u,v+1,u-2,v-1)
  p(mid,u,v-13,u-3,v-8,u,v-4,u+3,v-8);l(hi,u,v-12,u,v-7,w=2)
 p(shade,x-5,y,x+5,y,x+8,y+16,x+3,y+14,x-1,y+19,x-6,y+16,x-10,y+18)
 for j in range(-2,3):
  u=x+j*4+round(sin(a+j)*2);v=y+16-abs(j)
  p(base,x+j,y,u+2,v-3,u,v+2,u-2,v-1)
  l(mid,x+j,y+7,u,v-1)
 l(gold if not ghost else ice,x-5,y+6,x+4,y+7,w=2)
 for j in [-1,1]:
  u=x+j*(8+reach);v=y+5+raisehand
  p(base,x+j*3,y,u,v-3,u+j*2,v+5,x+j*5,y+7)
  l(mid,x+j*4,y-1,u,v-2,w=2)
  e(bone if not ghost else hi,u+j,v-2,1,1)
 p(base,x-7,y,x-6,y-5,x-9,y-9,x-2,y-8,x+3,y-7,x+7,y,x,y+5)
 l(mid,x-7,y,x-5,y-5,x-9,y-9,x-1,y-8,x+4,y-6,w=2)
 if frost:
  for j in [-1,1]:l(hi,x+j*4,y-4,x+j*8,y-8,x+j*7,y-11,w=2)
 if not back:
  p(ink,x-4,y,x+2,y-6,x+6,y,x+2,y+4)
  l(hi,x-1,y,x+1,y+1);l(hi,x+4,y,x+5,y-1)
 l(mid,x-6,y+1,x,y+5,x+5,y+2,w=2)
 e(hi,x,y+5,1,1)
 if frost:
  p(hi,x-4,y-6,x-2,y-6,x,y-12,x+2,y-6,x+4,y-6,x,y-4)
  l(ice,x,y-11,x,y-6)
 if ghost:
  for n in range(3):
   u=x-n*4;v=y+16-n
   l(base,u,v-3,u-1,v+3,u-8,v+round(s*2),w=3)
   l(mid,u-1,v-2,u-2,v+2,u-7,v+round(s*2))
  if not back:
   e(shade,x+1,y-2,5,4)
   l(hi,x-4,y-4,x-1,y-7,x+3,y-7,x+5,y-6,w=2)
   l(hi,x-2,y-2,x,y-1);l(hi,x+4,y-1,x+5,y-2)
  l(mid,x+6,y+2,x+10,y+10,x+16,y+3,w=2)
  sword(x+10+reach,y+6+raisehand,13,hi)
def spider():
 x=lean;y=-10+dy
 for side in [-1,1]:
  for n in range(4):
   u=x+side*(12+round(sin(a+n)*2));v=y-6+n*3
   l('421d46',x,y,u,v,u+side*4,v+9,w=3)
   l('c05e9f',x,y-1,u,v-1,u+side*4,v+7)
   l('ffaf9a',u,v,u+side,v+2)
 e('411746',x-3,y-4,8,7);e('742857',x-2,y-4,6,6)
 for j in [-1,1]:
  l('df5c85',x-3+j*5,y-8,x-3+j*3,y-5,x-3+j*6,y-1,w=2)
 e('9dde36',x-3,y-8,3,3);l('e4ff7b',x-5,y-9,x-2,y-10)
 if not back:
  u=x+3+reach;v=y+2
  e('28122d',u,v,6,5)
  for j in [-1,1]:
   e('adff46',u+j*2,v,1,1);e('c9ff7a',u+j*4,v-2,1,1)
   l(bone,u+j*3,v+2,u+j*4,v+5,u+j*2,v+7)
def beast():
 x=lean;y=-12+dy
 for j in [-1,1]:
  for k in [-1,1]:
   u=x+j*8;v=u+stride*k*j;z=lift(k*j)
   l(brown,u,y,v,z-2,w=5);l(brass,u+1,y+3,v+1,z-2,w=2);l(bone,v,z-1,v+4,z)
 e('522439',x-3,y,11,7)
 for j in range(6):
  u=x-12+j*3
  p('8d3638',u,y,u-5,y-10-j,u+4,y-6,u+4,y)
  l('fe6844',u-5,y-10-j,u+1,y-8)
 l('b34434',x-11,y,x-19,y-3,x-22,y-8,w=2)
 u=x+7+reach;v=y-4*back
 e(brown,u,v,8,7)
 for j in [-1,1]:
  p(brass,u+j*4,v-3,u+j*10,v-12,u+j*8,v-1)
  l(gold,u+j*4,v-4,u+j*10,v-12)
 if not back:
  e(dark,u+3,v+3,5,3)
  l(gold,u-4,v-3,u+1,v-1,u+5,v-3,w=2)
  for j in [-1,1]:p(ivory,u+3+j*3,v+3,u+3+j*6,v-1,u+3+j*5,v+5)
def brute(boss):
 x=lean;y=-16+dy
 hot='ff4222' if boss else 'ff9938'
 for j in [-1,1]:
  f,z=walk(j,3) if running else (j*(6+stride),0)
  l(dark,x+j*4,y,f,z-2,w=7)
  b(metal,f-3,z-7,f+2,z-2);l(silver,f-3,z-7,f+2,z-7)
  l(brass,f-3,z-5,f+2,z-5);b(dark,f-3,z-2,f+4,z)
 if boss:cape(x,y-9,22,('4f112b','a11936','d73033',gold))
 e(dark,x,y-5,9,10)
 for n in range(4):
  v=y-10+n*4
  p(metal,x-8,v,x,v+2,x+8,v,x+5,v+3,x,v+5,x-6,v+3)
  l(silver if n%2 else brass,x-7,v,x,v+2,x+7,v)
 p(hot,x,y-10,x+3,y-6,x,y-1,x-3,y-6)
 l(ivory,x,y-8,x,y-5)
 for j in [-1,1]:
  u=x+j*10
  e(metal,u,y-8,5,5)
  p(brass,u-j*3,y-10,u+j*5,y-16,u+j*3,y-9)
  l(gold,u-j*3,y-10,u+j*5,y-16)
  l(silver,u-4,y-10,u,y-12,u+3,y-11,w=2)
  l(dark,u,y-6,u+j,y+2,w=6)
  l(metal,u+1,y-4,u+j+1,y+1,w=3)
  l(gold,u-2,y-4,u+3,y-4)
 u=x+12+reach;v=y+raisehand
 if boss:
  if pose==3: u=x+10
  l(dark,x+11,y-5,u,v,w=5)
  l(brass,x+12,y-5,u,v,w=2)
  sword(u,v,13 if pose in [3,6] else 18,hot)
 else:
  angle=.05*s
  if pose==2: angle=-.63*t;v-=round(7*t);u+=round(3*t)
  if pose==3: angle=[.86,1.39,1.55,1.29,.6,0][i]-.28*back;v+=[3,7,7,5,2,0][i]
  def q(a,b):return u+a*cos(angle)-b*sin(angle),v+a*sin(angle)+b*cos(angle)
  l(dark,x+10,y-6,u,v,w=6)
  l(metal,x+11,y-7,u,v-1,w=3)
  l(brass,*q(0,5),*q(5,-14),w=3)
  p(metal,*q(0,-15),*q(11,-12),*q(9,-4),*q(-2,-8))
  l(silver,*q(0,-15),*q(11,-12),*q(9,-4),w=2)
  l(gold,*q(1,-12),*q(9,-10),w=2)
 e(brass,u,v,2,2)
 h=y-15
 e(dark,x,h,6,6)
 for j in [-1,1]:
  l(brass,x+j*4,h,x+j*9,h-5,x+j*10,h-10,w=4)
  l(gold,x+j*4,h-2,x+j*9,h-6,x+j*10,h-11,w=2)
  l(ivory,x+j*9,h-8,x+j*10,h-11)
 p(metal,x-6,h,x-4,h-5,x,h-7,x+4,h-5,x+6,h,x,h-2)
 l(silver,x-5,h-2,x,h-7,x+4,h-5)
 l(gold,x+1,h-6,x+1,h+4,w=2)
 if not back:
  l(hot,x-4,h,x+1,h+2,x+5,h,w=2)
  l(ivory,x-2,h,x,h+1)
  for j in [-1,1]:p(bone,x+j*4,h+3,x+j*3,h+7,x+j*2,h+3)
def frame(kind):
 global d
 im=Image.new('RGBA',(96,96));d=ImageDraw.Draw(im)
 if kind==-1:hero()
 elif kind==0:skeleton()
 elif kind==2:beast()
 elif kind==3:spider()
 elif kind in [5,6]:brute(kind==6)
 else:mage(kind==4,kind==7)
 if kind==6:
  im=im.resize((144,144),0).crop((24,36,120,132))
 if pose==6:
  im=im.rotate(72*t,center=(48,72),translate=(round(t*23) if kind==6 else 0,-round(t*12)))
  im=im.resize((96,round(96*(1-.46*t))),0)
  out=Image.new('RGBA',(96,96));out.paste(im,(0,round(72*.46*t)));im=out
 alpha=im.getchannel('A')
 edge=Image.new('RGBA',im.size,col(ink))
 edge.putalpha(ImageChops.lighter(alpha.filter(ImageFilter.MaxFilter(3)),alpha))
 edge.paste(im,(0,0),alpha)
 return edge
atlas=Image.new('RGBA',(96*42,96*21))
preview=Image.new('RGBA',(96*9,96*4),'#262a42')
rows=[(k,f) for k in range(-1,8) for f in [0,-1]]+[(-1,-2),(-1,1),(-1,2)]
for row,(kind,facing) in enumerate(rows):
  back=int(facing<0)
  yaw=facing*pi/4
  for pose in range(7):
   for i in range(6):
    t=i/5;a=i*pi/3;s=sin(a)
    running=pose==1;dashing=pose==4
    lean=[0,2,-3,round(7*sin(t*pi)),7,-4,0][pose]
    dy=[round(s),round(cos(a*2)*1.6),round(t*3),round(3*sin(t*pi)),4,2,2][pose]
    stride=round(s*5) if running else (3 if dashing else 0)
    def lift(j):return -round(max(0,j*cos(a)*5)) if running else 0
    reach=round(5*sin(t*pi)) if pose==3 else 0
    raisehand=-round(t*6) if pose==2 else -round(6*(1-t)) if pose==3 else 0
    if kind in (0,5,6):
     if running:dy=[-1,0,1,-1,0,1][i]
     if pose==2:lean=-round(t*3)
     if pose==3:
      lean=[3,6,6,4,2,0][i]//(2 if kind==6 else 1)
      dy=[0,3,4,3,1,0][i]
      reach=[4,5,4,3,1,0][i]
    im=frame(kind)
    x1,y1,x2,y2=im.getbbox()
    assert min(x1,y1,96-x2,96-y2)>0,(kind,pose,i,im.getbbox())
    atlas.paste(im,((pose*6+i)*96,row*96))
    if row<18 and (back,pose,i) in [(0,0,0),(1,1,1),(0,3,2),(0,6,5)]:
     preview.paste(im,((kind+1)*96,[0,1,0,2,0,0,3][pose]*96),im)
atlas.save('public/actors.png')
preview.resize((1728,768),0).save('docs/actors.png')
