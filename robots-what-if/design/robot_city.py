"""Draw the city in depth planes so the blackout travels through real visible windows."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import random
import math
import cv2

W,H=840,1280
def mix(a,b,t):
    return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def layer():
    return Image.new("RGBA",(W,H))
def line(d,points,color,width=1):
    d.line(points,fill=color,width=width,joint="curve")

def environment():
    sky=Image.new("RGB",(W,H))
    d=ImageDraw.Draw(sky)
    stops=[(0,(16,28,62)),(.28,(36,65,108)),(.48,(85,103,142)),(.66,(208,150,133)),(1,(46,57,77))]
    for y in range(H):
        u=y/(H-1)
        for (a,ca),(b,cb) in zip(stops,stops[1:]):
            if a<=u<=b:
                d.line((0,y,W,y),fill=mix(ca,cb,(u-a)/(b-a)));break
    rng=random.Random(299)
    for _ in range(78):
        x,y=rng.randrange(W),rng.randrange(75,490);d.ellipse((x,y,x+1,y+1),fill="#a8bccb")
    glow=layer();gd=ImageDraw.Draw(glow)
    gd.ellipse((475,218,627,370),fill=(255,228,185,29));sky=Image.alpha_composite(sky.convert("RGBA"),glow.filter(ImageFilter.GaussianBlur(31)));d=ImageDraw.Draw(sky)
    d.ellipse((519,259,583,323),fill="#f8e7c9")
    for i in range(13):
        x,y=rng.randrange(-100,750),rng.randrange(302,525);a=rng.randrange(48,142)
        d.polygon([(x,y),(x+a*.3,y-4),(x+a,y-6),(x+a*.8,y-2),(x+a*.23,y+2)],fill=mix((77,93,136),(166,141,150),(y-302)/273))
    for k,(base,tint) in enumerate([(635,"#687a94"),(676,"#546a86")]):
        pt=[(-10,base+100)]+[(x,base+26*math.sin(x*.011+k*4)+15*math.sin(x*.028+k)) for x in range(-10,W+15,9)]+[(W+10,base+100)]
        d.polygon(pt,fill=tint)
    for x in range(-15,W,17):
        h=rng.randrange(16,73);ww=rng.randrange(10,26);d.rectangle((x,684-h,x+ww,707),fill="#53677e")
    return sky

def city_plane(index):
    rng=random.Random(654+index); base=layer();d=ImageDraw.Draw(base); lamps=[layer() for _ in range(6)];ld=[ImageDraw.Draw(im) for im in lamps]
    floor=[724,879,1088][index];unit=[8,12,19][index]
    fronts=["#52667b","#3c5469","#304957"];sides=["#435870","#2e4158","#233848"];rims=["#91a0a7","#82999e","#819296"]
    x=-28
    while x<W+20:
        ww=rng.randrange(38+index*10,70+index*22);height=rng.randrange(55+index*18,157+index*27)
        top=floor-height;edge=max(6,ww//6);front=fronts[index];side=sides[index];rim=rims[index]
        d.rectangle((x,top,x+ww,floor+90),fill=front);d.polygon([(x+ww,top),(x+ww+edge,top+4),(x+ww+edge,floor+88),(x+ww,floor+90)],fill=side)
        d.polygon([(x-2,top),(x+ww-1,top),(x+ww+edge+1,top+4),(x+edge,top+4)],fill=rim)
        d.rectangle((x,top+4,x+ww,top+7),fill=side)
        if rng.random()<.74:
            bx=x+ww//2-8;d.rectangle((bx,top-12,bx+18,top),fill=side);line(d,[(bx-2,top-12),(bx+18,top-12)],rim,2)
            if rng.random()<.5:
                line(d,[(bx+9,top-12),(bx+9,top-31)],side,2);line(d,[(bx,top-26),(bx+20,top-23)],rim,1)
        cols=max(2,ww//unit);gap=ww/(cols+.6);cluster=min(5,max(0,int((x+ww*.5)/W*6)))
        for row,y in enumerate(range(top+12,floor+10,unit+4)):
            for col in range(cols):
                wx=round(x+gap*(col+.36));wy=y;windoww=max(3,int(gap*.52));hh=max(4,unit//2+1)
                box=(wx,wy,wx+windoww,wy+hh)
                d.rectangle(box,fill="#283b50");line(d,[(wx-1,wy+hh+1),(wx+windoww+1,wy+hh+1)],rim,1)
                if rng.random()<.69:
                    ld[cluster].rectangle(box,fill=rng.choice(["#ffce83","#e3b27d","#c1dfd9","#f8dfae","#e6b57a"]))
                    if windoww>=7:ld[cluster].line((wx+windoww//2,wy,wx+windoww//2,wy+hh),fill=side,width=1)
            if index>0 and row%3==1:line(d,[(x-1,y+unit),(x+ww+1,y+unit)],side,2)
        x+=ww+rng.randrange(4,15)
    return base,lamps

def foreground():
    im=layer();d=ImageDraw.Draw(im)
    d.polygon([(-180,1175),(195,1004),(405,1064),(613,1181),(920,1135),(920,1380),(-20,1380)],fill="#172b3a")
    line(d,[(-28,1102),(193,1004),(403,1063)],"#789195",5)
    for x,yy in [(148,1009),(195,998),(243,1017)]:
        d.rectangle((x,yy-23,x+17,yy+20),fill="#263d4b");line(d,[(x-3,yy-23),(x+19,yy-23)],"#829390",3)
    for x,y in [(724,680),(152,817)]:
        d.polygon([(x-5,y),(x+4,y),(x+8,1310),(x-11,1310)],fill="#203342")
        for off in (0,24):
            line(d,[(x-37,y+off),(x+35,y+off+3)],"#253c4b",5)
            for dx in [-29,0,27]:
                d.rectangle((x+dx-2,y+off-8,x+dx+2,y+off),fill="#576e79")
    for shift in [-24,2,28]:
        pts=[(x,round(813+(680-813)*(x-152)/(724-152)+42*math.sin(math.pi*(x-152)/(724-152))+shift)) for x in range(-20,W+20,7)]
        line(d,pts,"#314453",2)
    return im
class Skyline:
    def __init__(self):
        self.sky=environment()
        self.planes=[city_plane(i) for i in range(3)]
        self.front=foreground()
        self.cache={}
    def frame(self,local,width,height):
        t=local/30;pan=t/4
        out=self.sky.copy()
        for i,(plane,lights) in enumerate(self.planes):
            state=tuple(t < 2.13+cluster*.19+i*.06 for cluster in range(6))
            key=(i,state)
            if key not in self.cache:
                self.cache={k:v for k,v in self.cache.items() if k[0]!=i}
                lit=plane.copy()
                for enabled,bank in zip(state,lights):
                    if enabled:lit=Image.alpha_composite(lit,bank)
                self.cache[key]=lit
            out.alpha_composite(self.cache[key],(round((1-pan)*i*7),round(i*pan*2)))
        out.alpha_composite(self.front,(round(14-34*pan),round(pan*4)))
        # A pair of robot eyes remains above the roof once the district loses power.
        if t>3.22:
            d=ImageDraw.Draw(out);x=399+round(14-34*pan);y=1056+round(pan*4)
            d.rounded_rectangle((x-11,y-9,x+12,y+7),radius=5,fill="#162c38")
            for dx in (-5,4):d.ellipse((x+dx-2,y-4,x+dx+2,y+1),fill="#99f5ef")
        left=round(55+28*pan);top=round(128-9*pan)
        im=np.asarray(out.crop((left,top,left+630,top+1120)).convert("RGB"))
        return cv2.cvtColor(cv2.resize(im,(width,height),interpolation=cv2.INTER_CUBIC),cv2.COLOR_RGB2BGR)

