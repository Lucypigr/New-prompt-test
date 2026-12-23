# Executed by wardrobe.py --silk in the same pose coordinate space.
# Each suit has an independent rear silhouette and front raised metalwork.
dyes=[
 ('551933','b62943','ed6037','8d4520','ffbf4e','fff3a4','48fcfc'),
 ('152120','304331','91bc34','785337','d4ab5d','ffeda8','aeff54'),
 ('241630','483170','b778db','6b5368','ceaf9c','ffefdb','ad6eff'),
 ('102c37','137b6e','45d6a4','684374','ff89bf','fff2da','a4fc61'),
 ('1c2852','2251ab','36bbe9','306ba4','8de8ff','f8faff','adfaff'),
 ('0c1f33','1f4262','41e3cc','965a3f','e6b568','fff1b8','48faff'),
 ('1a1738','482e8d','ca78ff','8256a9','ffc582','ffedbe','e783ff'),
 ('240f1c','86233a','ff5535','51465a','ff933d','feefbc','ffff62'),
]
def enamel(u,v,r):
 o(ink,u,v,r+1);o(trim,u,v,r);o(gem,u,v,r-1);o(snow,u,v-1,0)
def fin(j,u,v,w,h):
 p(metal,u-j*2,v,u+j*w,v-h,u+j*3,v+3)
 p(trim,u,v,u+j*w,v-h,u+j,v+2)
 l(shine,u,v,u+j*w,v-h)
def shard(u,v,j,w,h):
 p(metal,u-3,v,u+j*w,v-h,u+4,v-3,u+2,v+2)
 p(trim,u-2,v,u+j*w,v-h,u+j,v-2)
 l(shine,u-3,v,u+j*w,v-h,u+j*3,v-3)
 l(gem,u+j,v-2,u+j*w,v-h)
def orbit(u,v,r,col):
 last=None
 for k in range(33):
  pos=u+round(r*cos(pi*k/16)),v+round(r*sin(pi*k/16))
  if last:l(col,*last,*pos)
  last=pos
def regalia(n,j,h,m):
 u=x+j*7
 if n==1:
  p(dark,x,h-12,u+j*5,h+1,x,h-3,x-j*3,h-2)
  l(fold,u+j*4,h+2,u,h-4,x,h-11,x-4*j,h-6,w=2)
  o(metal,u+j,h-6,4);o(base,u+j,h-6,3);o(gem,u+j,h-6,1)
  # Brass respirator filters and tusks
  o(metal,x+j*4,h+5,3);o(trim,x+j*4,h+5,2);o(dark,x+j*4,h+5,1)
  if not back:l(shine,x+j*2,h+4,x+j*2,h+8)
 elif n==2:
  l(metal,u,h-2,u+j*6,h-7,u+j*4,h-14,w=4)
  l(shine,u,h-2,u+j*6,h-7,u+j*4,h-14,u+j,h-16)
  l(trim,u,h-4,u+j*4,h-7,u+j*4,h-13)
  for k in range(3):l(trim,x+j*(1+k*2),h+4,x+j*(1+k*2),h+7-k)
 elif n==3:
  for k in range(3):
   v=h-3*k
   p(base,u,v+1,u+j*(7-k),v-5,u+j*3,v-5,x,h-2)
   l(trim,u,v+1,u+j*(7-k),v-5,u+j*3,v-5)
  l(metal,u,h-4,u+j*2,h-14,u+j*6,h-17+m)
  o(shine,u+j*6,h-17+m,1)
 elif n==4:
  for k in range(3):
   shard(x+4*j*k,h-4,j,2+k,16-k*3)
  o(snow,x+j*3,h-6,1)
 elif n==5:
  for k in range(4):
   fin(j,u-j*2,h+k-1,10-k,10-2*k)
  l(trim,u,h,u+j*3,h+6,u+j,h+9)
  o(gem,u+j,h+9,1)
 elif n==6:
  p(dark,x-8,h-2,x-4,h-13,x+3,h-19,x+1,h-13,x+8,h-4)
  l(fold,x+j*7,h-3,x+j*4,h-12,x+3,h-19)
  l(trim,x+j*8,h-3,x+j*4,h-7,x,h-5)
  o(shine,x+j*4,h-7,1)
 elif n==7:
  l(metal,u,h-2,u+j*4,h-9,u+j*8,h-13,w=4)
  l(trim,u+j,h-2,u+j*5,h-8,u+j*8,h-13,u+j*8,h-17)
  for k in range(3):p(base,u+j*k,h-4,u+j*(k+3),h-9,u+j*(k+4),h-3)
  for k in range(3):l(fold,x+j*(2+2*k),h+4,x+j*(2+2*k),h+6-k)
def train(n,j,h,m,lean):
 # Fold in the trains when the existing death track rotates the skeleton.
 f=0.55 if death else 1
 u=x-lean+j*12
 if n==1:
  # Tattered plague doctor's stole, suspended phosphor censers
  for k in range(4):
   b=u+j*(k*3);z=y-10+k
   p(dark,x,y-10,b,z-1,b+2*j,y+6-k*2+m,b-j*3,y+2-k*2)
   l(base,x,y-9,b,z,b+j,y+3-k*2+m,w=2)
   l(fold,b+j,z,b+2*j,y+6-k*2+m)
  b=u+j*12;v=y-6+j*m
  l(trim,u,y-9,b,y-18,b,v)
  o(metal,b,v,5);o(gem,b,v,3)
  l(shine,b-4,v-2,b+4,v-2);l(dark,b,v-2,b,v+4)
  o(shine,b,v-7,1)
 elif n==2:
  # Articulated ivory wing bones with iron tips
  for k in range(4):
   b=x+j*round((25-k*2)*f)-lean;v=y+3-k*3+m*j
   l(metal,x+j*6,y-9,b,y-17+k,b+j*4,v,w=3)
   l(shine,x+j*6,y-10,b,y-17+k,b+j*4,v,b+j*2,v+2)
   o(trim,b,y-17+k,2);o(dark,b,y-17+k,0)
  if not death:
   b=x+j*21;v=h-7+m*j
   l(trim,u,y-13,b,v)
   o(metal,b,v,5);o(shine,b,v,4)
   for z in [-1,1]:o(ink,b+z*2,v,1);o(gem,b+z*2,v,0)
   l(trim,b-2,v+4,b+2,v+4,w=2)
 elif n==3:
  # Two lobes of veined moth glass
  for k in range(2):
   b=x+j*round((31-5*k)*f)-lean//2
   v=y-round((28 if not k else -4)*f)+j*m
   p(dark,x+j*6,y-9,b-j*5,v,b,v-2,b-j*2,v+9-15*k,u+j*4,y-4,x+j*5,y-3)
   p(base,x+j*9,y-8,b-j*4,v,b-j,v,b-j*3,v+7-13*k,u+j*3,y-4)
   for q in range(3):l(fold,x+j*8,y-8,b-j*(2+q),v+q*(2-4*k))
   l(trim,x+j*6,y-10,b-j*5,v,b,v-2,b-j*2,v+9-15*k,u+j*4,y-4)
   enamel(b-j*6,v+(5-10*k),3)
  l(trim,u,y-4,u+j*6,y+5,u+j*11,y+7+m)
  o(gem,u+j*11,y+7+m,1)
 elif n==4:
  for k in range(5):
   shard(u+j*(k*3),y-6+k*2,j,5+k,round((27-k*3+m*j)*f))
   o(shine,u+j*k*3,y-6+k*2,1)
 elif n==5:
  # Nautilus shell and curling ribbons
  for k in range(5):
   b=x+j*round((20-k)*f)-lean//2
   v=y-11+k*4
   p(metal,x+j*7,y-7,b,v-7,b+j*8,v-4,b,v+1)
   l(trim,x+j*7,y-7,b,v-7,b+j*8,v-4,b,v+1)
   l(fold,b,v,b+j*6,v-4)
  b=u+j*6;v=y-11
  o(base,b,v,7);orbit(b,v,7,trim)
  l(shine,b+j*5,v+1,b+j*2,v-4,b-j*3,v-4,b-j*5,v,b-j,v+3,b+j*2,v)
  enamel(b,v,2)
  l(fold,u,y,u+j*8,y+6,u+j*14,y+4+m,u+j*12,y+m,w=2)
 elif n==6:
  # A miniature armillary and three orbiting illuminated folios
  if j==1:
   for r in [19,22]:orbit(x,h,round(r*f),metal if r==22 else trim)
   for k in range(8):
    b=x+round(22*f*cos(a/2+k*pi/4));v=h+round(22*f*sin(a/2+k*pi/4))
    enamel(b,v,2)
  for k in range(2):
   b=u+j*(8+k*4);v=y-13+k*11+j*m
   p(base,b-4,v-5,b+3,v-7,b+4,v+3,b-3,v+5)
   l(trim,b-3,v+5,b-4,v-5,b+3,v-7,b+4,v+3,b-3,v+5)
   for z in range(3):l(shine,b-2,v-3+z*2,b+2,v-4+z*2)
 elif n==7:
  b=x+j*round(20*f)-lean//2;v=y-round(29*f)
  l(metal,x+j*6,y,b,v,w=3)
  l(trim,x+j*6,y,b,v,b+j*2,v-6)
  p(dark,b,v,b+j*11,v+4,b+j*8,v+9,b+j*13,v+16+j*m,b-j*6,v+13)
  l(fold,b,v,b+j*11,v+4,b+j*8,v+9,b+j*13,v+16+j*m,w=2)
  l(trim,b-j*4,v+11,b+j*2,v+5,b+j*7,v+11)
  for k in range(3):
   u=x+j*(13+4*k)-lean
   p(base,u,y-4,u+j*4,y-17+k*3+m,u+j*5,y+2-k)
   l(fold,u+j*2,y-4,u+j*4,y-12+k*3+m)

def skin(n,front):
 global dark,base,fold,metal,trim,shine,gem
 dark,base,fold,metal,trim,shine,gem=dyes[n]
 h=y-13
 wave=round(2*sin(a))
 lean=round(cx*(2+run*5+dash*9))
 if not front:
  for j in [-1,1]:
   u=x+j*11-lean
   v=y+9+wave*j
   p(dark,x,y-9,x+j*10,y-10,u+j*4,v-3,u,v,u-j*5,v-3,x-lean,v-1)
   p(base,x+j*4,y-7,x+j*9,y-9,u+j*3,v-4,u,v-2,u-j*6,v-6)
   l(fold,x+j*8,y-6,u+j*2,v-5,u-j*2,v-7)
   l(trim,x+j*9,y-8,u+j*4,v-4,u,v-1,u-j*4,v-4)
   if n:train(n,j,h,wave,lean)
   if n==0:
    # Feather vanes riveted to a sunwheel
    for k in range(2 if death else 5):
     b=x+j*((14 if death else 20)-k)-lean;z=y-15+k*4
     tip=b+j*(10-k)-lean//2;top=z-(6 if death else 15)+3*k+wave*j
     p(metal,x+j*6,y-8,b,z+2,tip,top,b-j*4,z-6)
     p(trim,x+j*9,y-9,b,z,tip,top,b-j*4,z-5)
     l(shine,x+j*9,y-10,b-j*4,z-5,tip,top)
     l(metal,b-j*5,z-2,tip,top)
    enamel(x+j*16-lean,y-11,3)
  if n==0:
   for j in range(19):
    u=x+round(cos(pi*j/18)*(16 if death else 19));v=h-round(sin(pi*j/18)*(16 if death else 19))
    o(trim,u,v,1 if j%3 else 2);o(shine,u,v,0)
  return
 # Torso and skirt follow the same spine offsets as the combat equipment.
 for j in [-1,1]:
  p(dark,x,y-9,x+j*7,y-8,x+j*6,y,x+j*9,y+6,x+j*2,y+4,x,y+7)
  for k in range(3):
   u=x+j*(6+k);v=y-6+k*4
   if n in [1,3,6]:
    p(base,x,v-1,u,v-2,u+j*3,v+4,x,v+2)
    l(fold,x+j*2,v,x+j*4,v+3,u,v+1)
    l(trim,x+j*3,v+1,u+j,v+4)
    continue
   p(metal,x,v+2,u,v-2,u+j,v+1,x,v+5)
   l(trim,x,v+3,u,v-1,u+j,v+1)
   l(shine,x+j,v+2,u-j,v)
  u=x+j*10
  o(metal,u,y-6,5,4)
  if n in (0,5,7):
   for k in range(3):fin(j,u-3*j,y-7+k*2,8-k,9-k*3)
  elif n==2:
   o(shine,u,y-6,4)
   for z in [-1,1]:o(dark,u+2*z,y-6,1)
   for z in [-1,0,1]:l(trim,u+2*z,y-3,u+2*z,y-1)
  elif n==4:
   shard(u,y-4,j,5,13)
  elif n==3:
   for k in range(3):o(fold,u+j*(2-k),y-9+3*k,2)
  elif n==6:
   orbit(u,y-6,5,trim)
  else:
   for z in range(3):l(trim,u-2*j,y-8+2*z,u+5*j,y-4+z*3)
  if n!=2:enamel(u,y-6,2)
 if back:
  p(metal,x-6,y-6,x+6,y-6,x,y+8)
  l(trim,x-6,y-6,x,y+8,x+6,y-6)
  l(base,x-4,h-4,x,h+3,x+4,h-4,w=3)
  enamel(x,y-1,3)
 else:enamel(x,y-4,2)
 q=x+round(cx*3)
 for j in [-1,1]:
  l(metal,x+7*j,h-5,x+8*j,h+1,x+j*5,h+6,w=3)
  l(shine,x+j*7,h-4,x+j*8,h+1,x+j*5,h+5)
  if n:regalia(n,j,h+int(death)*4,wave)
  if n==0:
   for k in range(3):fin(j,x+j*(2+3*k),h-5,3+k,9-2*k)
 l(trim,x-8,h-4,x,h-1,x+8,h-4,w=2)
 if not back:
  l(ink,q-5,h+1,q,h+3,q+4,h+1,w=3)
  for j in [-1,1]:l(gem,q+j,h+2,q+4*j,h+1)
 if back:
  p(dark,x-6,h-2,x+6,h-2,x+5,h+5,x,h+7,x-5,h+5)
  for j in [-1,1]:l(metal,x+j*6,h-2,x+j*4,h+4,x,h+6)
  l(trim,x,h-3,x,h+4)
 else:enamel(q,h-3,2)
