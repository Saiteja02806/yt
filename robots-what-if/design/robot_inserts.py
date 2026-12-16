"""Close coverage of the charging meter and the factory assembly line."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np, cv2, math
from functools import lru_cache
from robot_city import mix
WIDTH,HEIGHT=640,1120
@lru_cache(maxsize=40)
def font(size,bold=False,mono=False):
    return ImageFont.truetype("C:/Windows/Fonts/"+("consolab.ttf" if mono and bold else "consola.ttf" if mono else "segoeuib.ttf" if bold else "segoeui.ttf"),size)
def lettering(d,xy,s,size,fill,bold=False,anchor="mm",mono=False):
    d.text(xy,s,font=font(size,bold,mono),fill=fill,anchor=anchor)
def plate(d,box,r,fill,edge,stroke):
    d.rounded_rectangle(box,r,fill=fill,outline=edge,width=stroke)
def gradient(upper,lower):
    im=Image.new("RGB",(WIDTH,HEIGHT));d=ImageDraw.Draw(im)
    for y in range(HEIGHT):d.line((0,y,WIDTH,y),fill=mix(upper,lower,y/HEIGHT))
    return im
def bolt(d,x,y,r=7):
    d.ellipse((x-r,y-r+2,x+r,y+r+2),fill="#172b37")
    d.ellipse((x-r,y-r,x+r,y+r),fill="#8b9c9c",outline="#344b51",width=2)
    d.line((x-r+3,y+3,x+r-2,y-3),fill="#344b51",width=2)
def glass(d,points):
    d.polygon(points,fill=(208,247,245,21))
def to_frame(im,w,h,scale,anchor=(.5,.5)):
    bw,bh=im.size;cw=min(bw,int(bh*9/16));ch=round(cw*16/9);cw=int(cw/scale);ch=int(ch/scale)
    x=round((bw-cw)*anchor[0]);y=round((bh-ch)*anchor[1])
    b=np.asarray(im.crop((x,y,x+cw,y+ch)).convert("RGB"))
    return cv2.cvtColor(cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC),cv2.COLOR_RGB2BGR)
def metercase():
    im=gradient((36,65,80),(18,33,49));d=ImageDraw.Draw(im)
    for x in range(-50,730,84):
        d.rounded_rectangle((x,0,x+15,1120),6,fill="#213745",outline="#49616a",width=2)
        for y in [106,896]:d.rectangle((x-4,y,x+19,y+13),fill="#60777e",outline="#243d46",width=2)
    plate(d,(24,169,621,924),40,"#142735","#162831",4)
    plate(d,(24,147,607,909),34,"#638085","#243b48",5)
    plate(d,(36,158,595,895),29,"#496970","#92a6a0",3)
    plate(d,(55,180,577,277),11,"#24464c","#8a9f94",3)
    lettering(d,(316,214),"GRID CONTROL",35,"#ede6ca",True,mono=True)
    lettering(d,(316,248),"GLOBAL POWER  /  CHARGING",16,"#b0cebd",True,mono=True)
    x,y,r=316,519,221
    for rr,col in [(r+15,'#233941'),(r+9,'#b4a48b'),(r+4,'#e4d5b1'),(r,'#2f494d'),(r-8,'#ebdfc2')]:
        d.ellipse((x-rr,y-rr,x+rr,y+rr),fill=col)
    for i in range(41):
        ang=math.radians(140+260*i/40);outside=199;inside=184 if i%5==0 else 191
        d.line((x+inside*math.cos(ang),y+inside*math.sin(ang),x+outside*math.cos(ang),y+outside*math.sin(ang)),fill="#505e56",width=4 if i%5==0 else 2)
    lettering(d,(x,440),"CHARGING SHARE",17,"#566961",True,mono=True)
    d.line((164,644,468,644),fill="#b4b09a",width=2)
    lettering(d,(316,670),"WORLD ELECTRICITY",17,"#64736a",True,mono=True)
    for yb in [785,795,805,815]:
        for xb in [80,408]:plate(d,(xb,yb,xb+120,yb+4),2,"#293f46","#30464c",1)
    plate(d,(215,768,393,839),6,"#203f40","#839d8f",3)
    for xx,yy in [(53,178),(574,178),(54,859),(571,859)]:bolt(d,xx,yy)
    return im
METER=metercase()
def meterframe(t,w,h):
    # The readout comes in only on the spoken "one fifth".
    phase=np.clip((t-15.39)/.19,0,1);im=METER.copy();d=ImageDraw.Draw(im)
    for i in range(5):
        left=153+i*66;y=505
        plate(d,(left,y,left+57,y+85),7,"#ebb654" if i==0 and phase>.1 else "#b7c1ad","#536b61",3)
        if i==0 and phase>.1:
            for z in range(4):d.line((left+8,y+53-z*7,left+46,y+23-z*5),fill="#f5d085",width=2)
    lettering(d,(314,611),"1 / 5" if phase>.12 else "— / 5",43,"#334d46",True,mono=True)
    lettering(d,(304,805),"20 %" if phase>.12 else "LOAD",30,"#f1cb73" if phase>.12 else "#c1d5c3",True,mono=True)
    decor=ImageDraw.Draw(im,"RGBA");glass(decor,[(114,486),(257,323),(313,313),(125,536)]);glass(decor,[(143,605),(431,336),(447,345),(150,627)])
    return to_frame(im,w,h,1.01+.035*np.clip((t-14.8)/1.5,0,1))
def factory_background():
    im=gradient((69,99,108),(177,151,114));d=ImageDraw.Draw(im)
    for x in range(-160,820,126):
        d.polygon([(x,0),(x+23,0),(x+211,381),(x+187,381)],fill="#506e73")
    plate(d,(33,136,619,542),9,"#547375","#2d474e",6)
    plate(d,(52,156,596,417),4,"#cfdfd0","#38575e",6)
    for i in range(4):
        x=62+i*131
        d.rectangle((x,167,x+117,404),fill=mix((166,200,199),(235,211,171),i/4))
        d.polygon([(x+16,167),(x+65,167),(x+1,306),(x+1,253)],fill="#d6e5d3")
        for yy in [214,271,326]:d.line((x,yy,x+117,yy),fill="#7e9d99",width=4)
    lettering(d,(87,478),"ASSEMBLY",32,"#e6e1c7",True,"lm",True)
    lettering(d,(548,478),"04",44,"#d9c58c",True,mono=True)
    for i in range(4):bolt(d,57+i*172,522,5)
    d.polygon([(-100,792),(639,635),(675,759),(-25,948)],fill="#243941",outline="#192d37",width=5)
    d.polygon([(-60,751),(619,610),(689,650),(-28,827)],fill="#6b7c79",outline="#32494a",width=5)
    for i in range(20):
        x=i*39-60;y=781-.214*x;d.line((x,y,x+44,y-49),fill="#465b5d",width=6)
    d.polygon([(0,853),(640,696),(640,719),(0,877)],fill="#d5a244")
    for i in range(-1,19):
        x=i*43;y=854-.245*x;d.polygon([(x,y),(x+13,y-3),(x+27,y+14),(x+14,y+18)],fill="#374c50")
    # Lower rail, support, and inspection housing.
    d.polygon([(81,854),(109,847),(137,1119),(110,1119)],fill="#3c5156")
    d.polygon([(497,760),(529,754),(486,1120),(451,1120)],fill="#344b51")
    plate(d,(-38,195,104,582),21,"#e1ae4f","#3e4948",6)
    plate(d,(-12,261,74,428),10,"#40545a","#b9893b",3)
    for y in [287,308,329,350]:d.line((0,y,54,y),fill="#91a19a",width=5)
    return im
FACTORY=factory_background()
def assemblyframe(t,w,h):
    im=FACTORY.copy();d=ImageDraw.Draw(im);u=np.clip((t-21.55)/1.95,0,1);s=u*u*(3-2*u)
    cx=int(302+24*s);cy=int(644-5*s);shadow=Image.new("RGBA",im.size);sh=ImageDraw.Draw(shadow)
    sh.ellipse((cx-153,cy+33,cx+156,cy+92),fill=(15,32,34,138));im=Image.alpha_composite(im.convert("RGBA"),shadow.filter(ImageFilter.GaussianBlur(11)));d=ImageDraw.Draw(im)
    plate(d,(cx-112,cy+25,cx+116,cy+72),15,"#455a5c","#263d40",4)
    for dx in [-88,88]:bolt(d,cx+dx,cy+52,6)
    # The helmet and visor share the silhouette of the yellow worker in the following shot.
    d.ellipse((cx-113,cy-117,cx+113,cy+46),fill="#d89e40",outline="#453a37",width=5)
    d.ellipse((cx-104,cy-119,cx+94,cy+13),fill="#f2c559")
    plate(d,(cx-115,cy-75,cx+112,cy+13),30,"#273d46","#51453b",5)
    plate(d,(cx-98,cy-65,cx+96,cy+2),22,"#17313e","#71847a",3)
    gloss=ImageDraw.Draw(im,"RGBA");glass(gloss,[(cx-87,cy-50),(cx-55,cy-63),(cx-35,cy-63),(cx-77,cy-16)])
    d=ImageDraw.Draw(im)
    for dx in [-46,47]:
        d.rounded_rectangle((cx+dx-13,cy-40,cx+dx+10,cy-32),4,fill="#7ae8de" if u>.59 else "#36545e")
    d.arc((cx-96,cy-115,cx+108,cy+80),199,272,fill="#ffe5a2",width=4)
    # Pneumatic head descends, seats the cap, then retracts.
    k=min(np.clip(u/.44,0,1),np.clip((1-u)/.30,0,1));k=k*k*(3-2*k);y=int(cy-199+85*k)
    plate(d,(cx-31,150,cx+27,y-11),5,"#718a88","#334e54",4)
    plate(d,(cx-44,123,cx+39,336),12,"#b4854d","#45575a",4)
    for j in range(4):d.line((cx-33,161+j*28,cx+27,161+j*28),fill="#d7ac72",width=4)
    plate(d,(cx-59,y-30,cx+57,y),6,"#394c50","#26333e",4)
    for x in [-39,28]:d.rectangle((cx+x,y-26,cx+x+9,y-6),fill="#dfa942")
    return to_frame(im,w,h,1.01+.058*s,(.5,.52))

