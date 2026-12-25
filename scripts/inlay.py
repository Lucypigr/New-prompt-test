# Shares wardrobe.py pose globals and grip transforms.
from treasury import listing
designs=listing()
def dye(num):
    return ['bf8fff','ff5333','56deff','4bffad','ff59a1'][(num//24+num%24%5+num%24//5*2)%5]
def inlay(num):
    slot,k=divmod(designs[num],5)
    rare=num>=35
    tint=['bf8fff','ff5333','56deff','4bffad','ff59a1'][k]
    base=gold if rare or k==1 else rim
    shade='973f22' if rare or k==1 else steel
    if oaths:
        v=num%24//5
        tint=dye(num)
        base=[gold,'edc093',rim,'9d8dc1',gold][v]
        rare=True
    if slot==0:
        u,v,r=grip(k+1)
        l("242338", x+5,y-6,u,v,w=5)
        l("7684a5",x+5,y-7,u,v-1,w=2)
        def at(n,q=0):return round(u+n*cos(r)-q*sin(r)),round(v+n*sin(r)+q*cos(r))
        l('693837',*at(-4),*at(10),w=3)
        l(gold,*at(-4),*at(9))
        if k==0 or k==2:
            tip=23 if k==0 else 15
            p(shade,*at(3,-3),*at(tip,-k),*at(tip-4,2),*at(4,3))
            l(base,*at(4,-3),*at(tip,-k),*at(tip-4,2))
            l(tint,*at(5),*at(tip-3))
            l(gold,*at(7,-5),*at(4),*at(7,5),w=2)
            if rare:l(tint,*at(8,-5),*at(tip-4,-4),*at(tip,-2))
        else:
            for j in [-1,1]:
                if k==1:
                    p(gold,*at(7),*at(13,j*5),*at(19,j*6),*at(15,j*2))
                    l(snow,*at(11,j*3),*at(18,j*6))
                elif k==3:
                    p(shade,*at(9),*at(6,j*6),*at(9,j*8),*at(19,j*7),*at(16),*at(13))
                    l(base,*at(6,j*6),*at(9,j*8),*at(19,j*7),w=2)
                    l(gold,*at(11,j*4),*at(16,j*5))
                else:
                    p(shade,*at(10,0),*at(9,j*8),*at(18,j*8),*at(17,0))
                    l(base,*at(9,j*7),*at(18,j*7),*at(17,0),w=2)
                    l(gold,*at(9,j*4),*at(17,j*4))
                if rare:l(tint,*at(12,j*4),*at(20,j*8),*at(17,j*3),w=2)
            o(tint,*at(16 if k==1 else 13),3 if rare else 2)
            o(snow,*at(16 if k==1 else 13,-1),1)
        if oaths:
            for j in [-1,1]:
                y0=5 if k in [0,2] else 11
                p(base,*at(y0,j*2),*at(y0+3+v,j*(8-v%3)),*at(y0-2,j*4))
                l(tint,*at(y0,j*2),*at(y0+2+v,j*(7-v%3)))
            o(snow,*at(y0),1)
    if slot==1:
        h=y-13
        for j in [-1,1]:
            u=x+j*7
            p(shade,u,h+2,u+j*(3+k%3),h-5,u+j*(k-3),h-(9+k%4),u-j*4,h)
            l(base,u-j*3,h,u+j*3,h-4,u+j*(k-3),h-(9+k%4))
            if k==1 or rare:l(gold,u,h-3,u+j*5,h-11,u+j*2,h-5,w=2)
            if k==4 or rare:p(tint,u,h-3,u+j*6,h-7,u+j*3,h)
        l(base,x-7,h-4,x,h-1,x+7,h-4,w=2)
        o(tint,x+round(cx*2),h-3,2)
        o(snow,x+round(cx*2),h-4,1)
        if oaths:
            for j in [-1,1]:
                l(base,x,h-3,x+j*(v+2),h-7-v,x+j*7,h-5)
                o(tint,x+j*(v+2),h-7-v,1)
    if slot==2:
        for j in [-1,1]:
            u=x+7*j
            p(shade,x,y-5,u,y-10,u+j*4,y-3,x,y+2)
            l(base,x,y-3,u,y-10,u+4*j,y-4,w=2)
            for b in range(1+k%3):
                l(tint,x,y+b*2,u,y-4+b*2)
            if rare or k==4:p(base,u-j*3,y-7,u+j*4,y-14,u+j*2,y-6)
        o(gold,x,y-3,3);o(tint,x,y-4,2);o(snow,x,y-5,1)
        if oaths:
            for j in [-1,1]:
                p(base,x+j*6,y-7,x+j*(12+v),y-11-v,x+j*11,y-4)
                l(tint,x+j*6,y-6,x+j*(11+v),y-10-v)
    if slot==3:
        u=x-8-round(2*sin(a))*run if not cast else x-12
        v=y-round(9*sin(pi*t))*cast
        inlay_hand(num,u,v)
    if slot==4:legs(10+num)
def inlay_hand(num,u,v):
    k=designs[num]%5
    base=gold if num>=35 or k==1 else rim
    p(steel,u-4,v-4,u+2,v-3,u+3,v+2,u-3,v+2)
    l(base,u-4,v-4,u+3,v-2,w=2)
    for j in range(1+k%3):l(base,u-3+j*2,v,u-4+j*2,v+3)
    o(['bf8fff','ff5333','56deff','4bffad','ff59a1'][k],u,v-1,1)
    if oaths:
        l(gold,u-4,v-2,u-6,v-4-num%24//5,u,v-2)
        o(dye(num),u,v-1,1)
    elif num>=35:l(gold,u-4,v-2,u-5,v-6,u,v-2)
