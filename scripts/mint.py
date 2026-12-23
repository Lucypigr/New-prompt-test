"""Faceted crafting tokens. IDs are the persistent wallet positions."""
from PIL import Image, ImageDraw,ImageFilter
from math import pi,cos,sin
palettes=['bceafe','ff7962','6bedfa','bb9eee','d398ff','68ffe7','ffba47','578dff','f8cd46','ff9236','44bafd','54ec87','f0ece8','d364da','ff7673','51d7c9']
ink='#141426'
gold='#f3c27a'
white='#fff9d5'
atlas=Image.new('RGBA',(512,32))
for i,c in enumerate(palettes):
 im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
 def color(k):return tuple(min(255,int(int(c[j:j+2],16)*k)) for j in [0,2,4])
 def disc(x,y,r,col):d.ellipse((x-r,y-r,x+r,y+r),col)
 def line(*args,col=white,w=2):d.line(args,col,width=w)
 def loop(x,y,r):
  disc(x,y,r,ink);disc(x,y,r-1,gold);disc(x,y,r-2,color(.36))
  line(x-r+2,y-1,x-1,y-r+2,w=1)
 def crystal(x,y,h,w):
  d.polygon([(x-w,y),(x,y-h),(x+w,y),(x,y+h)],color(.48))
  d.polygon([(x-w,y),(x,y-h),(x,y+1)],color(1.15))
  line(x-w,y,x,y-h,x+w,y,col=white,w=1)
 if i in [0,1,4,7,8,9,10,11,12,13,15]:
  n=[8,6,7,5][i%4]
  for r in [13,11,9]:
   pts=[(round(16+cos(2*pi*k/n-pi/2)*r),round(16+sin(2*pi*k/n-pi/2)*r)) for k in range(n)]
   for j in range(n):
    d.polygon([pts[j-1],pts[j],(16,16)],(color((1.25 if j in [0,1,n-1] else .6)-.12*(j%3)) if r==13 else gold if r==11 else color(.27+.12*(j%2))))
   if r==13:line(*pts[0],*pts[1],w=1)
 if i==0:
  disc(16,16,7,color(1));disc(19,13,6,color(.35));disc(19,11,2,white)
 elif i in [1,9]:
  for j in range(2 if i==1 else 1):line(10,16+j*6,16,10+j*6,22,16+j*6)
  if i==9:line(16,11,16,23,col=gold,w=3)
 elif i in [2,3]:
  for x,y in [(11,18),(18,18),(22,12)]:crystal(x,y,10,5)
  loop(15,17,8);line(11,17,20,17)
  if i==2:line(15,13,15,22)
 elif i in [4,10,11]:
  for j in range(1+i%3):
   r=7-2*j;d.arc((16-r,16-r,16+r,16+r),35+j*110,325+j*110,white,2)
  if i==10:crystal(17,16,4,2)
  if i==4:line(17,9,22,9,22,14,col=gold)
 elif i==5:
  crystal(16,16,13,8)
  for j in range(4):line(8+j,9+4*j,24-j,6+4*j,col=gold)
 elif i in [6,14]:
  for x,y in [(10,21),(22,11)]:loop(x,y,7);disc(x,y,3,color(.85))
  line(11,21,21,11,col=white,w=3)
  if i==14:line(11,11,22,22,col='#ed5643')
 elif i==7:crystal(16,16,8,5)
 elif i==8:
  d.polygon([(9,12),(14,16),(16,9),(18,16),(23,12),(21,21),(11,21)],gold)
  line(12,19,20,19)
 elif i==12:
  for x,y in [(11,12),(20,17),(13,23)]:
   line(x-3,y,x+3,y);line(x,y-3,x,y+3)
 else:
  for x,y in [(16,11),(11,19),(21,19)]:loop(x,y,4)
  if i==15:crystal(16,16,7,3)
 outline=Image.new('RGBA',im.size,ink);outline.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(3)))
 outline.alpha_composite(im);atlas.paste(outline,(32*i,0))
atlas.save('public/mint.png')
