"""Original 48 px inventory pieces. Chisel material boundaries on the pixel grid."""
from PIL import Image,ImageDraw,ImageFilter,ImageColor
from math import sin,cos,pi
from pathlib import Path
import re
metal='172034 293147 445475 697d97 9eb4ca d2eced fffdec'
gold='31162a 662833 96512d c47b37 f4b951 ffe58a fffded'
hide='211529 381e2d 582e39 865040 b07552 e8aa64 ffda9d'
stones=['1e1939 422566 6645ba 9774ea c49dff fcdefe ffffff','2a0c23 6c1625 ab242e f44231 ff8650 ffd382 fffff5','101837 17396d 1666a8 22a0db 68e2ff c7faff ffffff','0b1c26 113944 136264 23aa87 68e9aa ceffbc fffffa','291327 61214c 992873 db4c96 ff8bb0 ffd8db ffffff']
def pal(s):return [ImageColor.getrgb('#'+v)+(255,) for v in s.split()]
def prepare(n,legend):
 global img,d,pals,A,B,C,D,E
 img=Image.new('L',(48,48));d=ImageDraw.Draw(img)
 pals=[pal(x) for x in [metal,gold,hide,stones[n%5],stones[(n+2)%5]]]
 A,B,C,D,E=1,2,3,4,5
def poly(c,*v):d.polygon(v,fill=c)
def line(c,w,*v):d.line(v,c,width=w)
def oval(c,x,y,w,h):d.ellipse((x-w,y-h,x+w,y+h),c)
def gem(x,y,r,c=4):
 poly(2,x-r-2,y,x,y-r-2,x+r+2,y,x,y+r+2)
 poly(c,x-r,y,x,y-r-1,x+r,y,x,y+r+1)
 line(9,1,x-r+1,y,x-1,y-r+2,x,y)
 line(8,1,x,y+r-2,x+r-1,y)
def enamel():
 out=Image.new('RGBA',img.size);px=img.load()
 for y in range(48):
  for x in range(48):
   n=px[x,y]
   if not n:continue
   if n>=8:out.putpixel((x,y),pals[0][6 if n==9 else 1]);continue
   def edge(u,v):return x+u<0 or x+u>47 or y+v<0 or y+v>47 or px[x+u,y+v]!=n
   z=3+round(.95*sin(.37*x+.2*y)+.53*cos(x*.67-y*.72)-.03*(y-20))
   if edge(-1,0) or edge(0,-1):z=4+int((x*3+y)%5!=0)+int(edge(-1,0) and edge(0,-1))
   elif edge(1,0) or edge(0,1):z=1
   elif edge(-2,0) or edge(0,-2):z=2
   if n==3:z-=1
   out.putpixel((x,y),pals[n-1][max(0,min(6,z))])
 edge=Image.new('RGBA',img.size,'#090818');edge.putalpha(out.getchannel('A').filter(ImageFilter.MaxFilter(3)))
 edge.alpha_composite(out)
 return edge
def draw(s,k,v):
 prepare(k,v);m=[A,B,A,C,A][k];f=B if v else [B,C,A,B,D][k]
 if v:m=[B,A,B,A,C][k];f=B
 if v:
  pals[3]=pal(stones[(k+s+1)%5]);pals[4]=pal(stones[(k+s+3)%5])
 if s==0:
  line(C,4,23,43,23,11)
  for j in range(29,44,4):line(B,1,21,j,25,j-2)
  gem(23,43,2)
  if k in (0,2):
   poly(A,19,31,19,14,23,2,27,11,27,27,30,29,23,34)
   if k==2:poly(0,18,16,23,11,18,30);poly(D,26,9,31,4,27,20,24,27)
   line(9,1,23,5,21,25);line(D,2,24,11,24,28)
   poly(f,12,24,19,29,28,29,34,24,31,32,23,34,14,31)
  elif k==1:
   for a in [-1,1]:
    poly(B,23,25,23+10*a,16,23+11*a,4,23+4*a,16)
    line(D,2,23+3*a,19,23+12*a,13,23+10*a,9)
   gem(23,10,6);line(B,2,23,21,23,34)
  elif k==3:
   poly(A,8,4,19,9,29,9,38,4,41,19,36,29,28,16,18,16,10,29,5,20)
   poly(C,9,8,23,12,38,8,36,20,29,14,16,14,10,20)
   line(B,3,23,3,23,23)
  else:
   poly(A,7,6,15,8,22,4,32,8,40,6,40,23,28,19,23,24,17,19,7,23)
   for j in (8,13,30,35):line(B,3,j,7,j,22)
   line(C,3,14,13,33,13)
  gem(23,[30,23,30,12,13][k],4 if not v else 6)
  if v:
   for a in [-1,1]:
    poly(D,23+a*7,11,23+a*16,2,23+a*12,16,23+a*6,19)
    line(B,2,23+a*7,11,23+a*14,16,23+a*8,22)
 elif s==1:
  oval(m,23,22,15,16)
  poly(m,9,24,12,39,20,43,24,35,30,43,37,37,38,21)
  if k==3:poly(C,4,39,6,22,24,2,40,22,43,41,30,35,16,35)
  for a in (-1,1):
   def wing(c,*v):poly(c,*[23+a*t if i%2==0 else t for i,t in enumerate(v)])
   if k==0:wing(A,4,26,15,21,11,35,4,42)
   if k==1:
    for i in [0,6,12]:wing(B,i,22,i+2,2+i//2,i+6,18)
   if k==2:wing(A,9,24,21,9,18,29,12,34);wing(D,11,20,14,3,18,18)
   if k==4:wing(D,8,15,21,8,16,19,21,16,12,33)
   wing(8,1,26,13,20,10,31,4,36)
   line(D,2,23+a*4,28,23+a*10,25)
   wing(f,0,26,15,16,13,23,2,29)
   if v:wing(B,6,17,20,2,15,19,21,14,12,26);wing(D,6,18,17,8,12,19)
  poly(f,20,24,26,24,23,41);gem(23,18,4+v)
 elif s==2:
  poly(C,10,12,36,12,33,32,39,43,27,39,23,45,10,41,14,31)
  for a in [-1,1]:
   def half(c,*v):poly(c,*[23+a*t if i%2==0 else t for i,t in enumerate(v)])
   half(m,0,14,11,5,17,15,9,34,0,37)
   half(f,0,18,12,5,14,10,0,24)
   for j in range(3):
    y=19+5*j;half(m,0,y+6,12,y-1,10,y+4,0,y+9)
   half(m,8,10,16,5+k,21,10+k,22,21+k,13,18)
   if k==2 or v:
    for j in range(3):half(A,6+j*3,11,12+j*3,3+j*3,12+j*3,14+j*3)
   elif k==4:half(D,10,17,18,2,18,12,22,8,19,21)
   elif k==3:half(D,14,12,21,21,16,40,12,32)
   elif k==1:line(B,2,23+a*5,10,23+a*9,34)
   line(f,2,23+a*11,14,23+a*21,18+k)
   if v:half(D,3,21,13,12,8,26,2,30)
  line(B,3,13,33,23,35,33,33);gem(23,34,2);gem(23,19,4+v)
 elif s in (5,6):
  if s==5:
   oval(m,23,27,17,15);oval(f,23,26,14,13);oval(0,23,27,11,10)
   for j in range(k+2):
    for a in [-1,1]:oval(f,23+a*(14-j),22+j*3,2,1)
   y=14
  else:
   for j in range(19):
    x=4+2*j;y=5+round(13*sin(j*pi/18));oval(m,x,y,2,2);oval(8,x,y,1,1)
   y=28
  if k==0:oval(B,23,y,11,10);oval(C,23,y,8,7)
  elif k==1:
   for a in [-1,1]:poly(B,23,y,23+a*16,y-8,23+a*11,y+4,23,y+9)
  elif k==2:
   for j in [-1,0,1]:line(A,4,23+j*7,y-6,23+j*7,y+9-abs(j)*3)
  elif k==3:
   for a in [-1,1]:
    for j in range(3):poly(m,23,y,23+a*(16-j*2),y-7+j*6,23+a*6,y+6)
  else:poly(B,12,y+8,12,y-9,35,y-9,35,y+7,23,y+12)
  if v:
   for j in range(5+k):
    a=2*pi*j/(5+k)
    poly(B,23,y,23+round(16*cos(a)),y+round(12*sin(a)),23+round(11*cos(a+.4)),y+round(9*sin(a+.4)))
   oval(D,23,y,9,8)
  gem(23,y,5+k%3+v,E if v else D)
  if s==6:gem(23,40,3)
  if v and k==0:
   for a in [-1,1]:poly(B,23+a*9,y-4,23+a*19,y-12,23+a*12,y+6)
  if v and k==3:
   for a in [-1,1]:line(D,3,23+a*6,y,23+a*18,y-9,23+a*15,y+4,23+a*9,y+6)
  if v and k==4:line(9,2,26,4,21,15,26,15,20,23)
 elif s==3:
  # Palm tilted up. Each knuckle, articulated finger and cuff has a separate ridge.
  poly(C,9,18,35,12,39,25,32,36,14,39,8,27)
  for j in range(4):
   x=10+7*j;y=[10,5,3,6][j]+(k+j)%3
   lean=2*j-4 if k!=2 else 5
   line(8,8,x,21,x+lean,y)
   line(m,6,x,21,x+lean,y)
   line(f,2,x-2+lean//2,14-j,x+2+lean//2,13-j)
   if k in [0,3] or v:poly(A,x+lean-2,y+1,x+lean*2,y-4,x+lean+2,y)
  poly(m,30,25,39,14,44,15,41,25,32,33)
  poly(m,8,19,31,14,36,25,22,34,10,30)
  for j in range(4):line(f,2,10+j*7,19-j,14+j*5,28)
  poly(m,11,34,32,29,37,39,12,44)
  line(f,3,12,35,33,30);line(f,2,12,42,36,37)
  if k==0:
   for j in range(3):poly(A,12+j*7,23,14+j*7,14,17+j*7,22)
  elif k==1:
   for j in range(3):line(C,3,12,31+j*4,33,27+j*4)
  elif k==2:poly(B,7,37,3,18,16,31,35,31,24,35)
  elif k==3:poly(A,7,20,21,28,35,15,30,27,21,34)
  else:line(D,4,12,19,24,23,14,28,31,29,26,36)
  if v:
   for j in range(2):poly(D,17,30+j*6,2,15+j*9,6,28+j*6)
   line(B,2,10,38,23,33,34,35)
  gem(22,24,4+v,E if v else D)
 else:
  for x,y in [(28,3),(12,9)]:
   poly(8,x-5,y+5,x+11,y+6,x+8,y+29,x-5,y+29)
   poly(m,x-5,y+3,x+12,y+3,x+9,y+16,x-3,y+18)
   poly(m,x-3,y+16,x+10,y+14,x+10,y+27,x+2,y+31,x-10,y+29,x-8,y+24)
   line(C,3,x-10,y+30,x+2,y+32,x+10,y+28)
   line(f,2,x-7,y+24,x+1,y+27,x+8,y+23)
   if k==1:poly(A,x-4,y+12,x-9,y+1,x+2,y+8)
   if k==2:line(C,4,x-3,y+5,x+9,y+14,x-3,y+20)
   if k==3:line(D,2,x+4,y+4,x+2,y+22)
   if k==4:oval(B,x+2,y+19,6,5)
   for j in range(k%3+2):line(f,2,x-5,y+3+j*4,x+10,y+6+j*4)
   for j in range(1+k%3):poly(A if k<3 else D,x+6,y+9+j*4,x+15,y+j*6,x+10,y+11+j*4)
   if v:poly(D,x-4,y+19,x-9,y+1,x+5,y+13);line(B,3,x+2,y+21,x+12,y+13)
   gem(x+2,y+10,3+v)
   line(f,1,x-5,y+25,x+6,y+25)
 return enamel()
src=Path('src/regalia.ts').read_text()
codes=re.findall("'([a-z]+)'",src.split('code:')[1].split(']')[0])
marks=[codes.index(b) for b in re.findall(r"seal\(\s*'[a-z]+'\s*,\s*'[^']+'\s*,\s*'([a-z]+)'",src)]
def listing():return list(range(35))+marks
if __name__=='__main__':
 atlas=Image.new('RGBA',(768,768));overview=Image.new('RGB',(7*54,((len(listing())+6)//7)*54),'#0c1320')
 for i,n in enumerate(listing()):
  art=draw(n//5,n%5,int(i>=35))
  atlas.paste(art,(i%16*48,i//16*48))
  overview.paste(art,(i%7*54+3,i//7*54+3),art)
 atlas.save('public/treasury.png')
 overview.resize((overview.width*3,overview.height*3),0).save('docs/treasury/icons.png')
 prepare(2,0)
 oval(C,23,23,10,13);oval(A,23,14,8,9);oval(8,23,16,6,4);line(D,1,19,16,26,16)
 poly(B,13,12,23,5,34,12,23,10);line(B,2,15,21,23,26,31,21);gem(23,26,3)
 for x in [13,30]:oval(C,x,25,3,5)
 line(C,6,7,34,39,34);line(B,1,5,31,41,31)
 for x in [10,34]:gem(x,30,2)
 enamel().crop((4,2,42,40)).save('public/dealer.png')
