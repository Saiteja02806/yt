"""Perspective-matched set dressing for the existing office and factory walls."""
from PIL import Image,ImageDraw
from robot_inserts import lettering,bolt
import cv2,numpy as np,math
UNIT=128
def wallart(factory):
    im=Image.new("RGBA",(20*UNIT,6*UNIT))
    d=ImageDraw.Draw(im)
    def px(x,z):return (round((x+10)*UNIT),round((6-z)*UNIT))
    def rect(x,z,w,h,fill,outline=None,line=1):
        a=px(x,z+h);b=px(x+w,z);d.rectangle((*a,*b),fill=fill,outline=outline,width=line)
    def glass(x,z,w,h,day):
        rect(x+.025,z-.035,w,h,(25,43,49,170))
        rect(x,z,w,h,"#414e51" if day else "#46595b")
        rect(x+.035,z+.032,w-.07,h-.064,"#ae9c7a" if day else "#98a699")
        x0,y0=px(x+.07,z+h-.07);x1,y1=px(x+w-.07,z+.07)
        for y in range(y0,y1):
            t=(y-y0)/max(1,y1-y0);a,b=([123,174,191],[224,219,176]) if day else ([108,150,160],[204,190,152])
            d.line((x0,y,x1,y),fill=tuple(round(i+(j-i)*t) for i,j in zip(a,b)))
        for i in range(7):
            wx=x0+int((x1-x0)*i/7);wy=y1-18-int(16*(1+math.sin(i*2.1+x)))
            d.rectangle((wx,wy,wx+(x1-x0)//7,y1),fill="#91aaa3")
            for k in range(3):d.rectangle((wx+4,wy+6+k*7,wx+7,wy+9+k*7),fill="#ced4b9")
        for i in [1,2]:rect(x+w*i/3-.017,z+.03,.035,h-.06,"#566b68" if day else "#577474")
        rect(x+.03,z+h*.52,w-.06,.035,"#657e76")
        if day:
            for k in range(5):
                rect(x+.05,z+h-.12-k*.073,w-.1,.029,"#eee7ca","#b6ad91")
            for fx in [.14,.84]:rect(x+w*fx,z+h*.63,.008,h*.35,"#999d84")
        rect(x-.04,z-.045,w+.08,.055,"#b49a73" if day else "#647d78")
    if factory:
        for x in [-8,-5.8,-3.6,-1.4,.8,5.55,7.75]:
            glass(x,2.15,1.91,1.05,False)
        for z in [4.63,4.79]:
            rect(-10,z,20,.055,"#637a7b","#34464d",2)
            for x in range(-9,10,2):rect(x,z-.025,.055,.106,"#aea186")
        for x in [-8.5,-5.0,-1.6,1.5,5.5,8.8]:
            rect(x,3.65,.055,.83,"#8d9a8a");rect(x-.08,3.68,.21,.065,"#445555")
    else:
        rect(-10,.91,20,.095,"#c9ac81","#82795e",2)
        rect(-10,.86,20,.05,"#6f8b77")
        for x in [-7.8,-4.8,-1.8,1.2,4.2,7.2]:
            glass(x,1.47,2.15,1.55,True)
        for x in [-5.41,-2.41,.59,3.59]:
            rect(x,1.65,.47,.68,"#805d4a","#434842",2);rect(x+.035,1.68,.40,.61,"#ecd6ab")
            xx,yy=px(x+.235,2.19);d.ellipse((xx-8,yy-8,xx+8,yy+8),fill="#67877c")
            for k in range(3):rect(x+.09,2.03-k*.055,.27-k*.025,.011,"#998868")
    return cv2.cvtColor(np.asarray(im),cv2.COLOR_RGBA2BGRA)
ART={True:wallart(True),False:wallart(False)}
def e(t):t=np.clip(t,0,1);return 2*t*t if t<.5 else 1-2*(1-t)**2
def blend(a,b,v):return np.array(a)*(1-v)+np.array(b)*v
def cam(n):
    if 972<=n<1029:
        f=n-972;return blend([-.5,-1.5,1.35],[-.85,-1.15,1.32],e(f/57)),[-2.05,.9,1.0],32,f,12
    if 1029<=n<1128:
        f=n-1029;wx=-2+f*.022;return np.array([wx+2.6,-3.4,1.45]),[wx+.2,-.85,1.05],30,f,13
    if 609<=n<705:
        f=n-609;u=f/96;return blend([-4.8,-1.55,1.05],[-2.2,-1.55,1.05],u),[-2.6+2.8*u,.6,.95],30,f,8
    if 705<=n<735:
        f=n-705;return blend([-.4,-2,.9],[-.7,-1.55,1.15],e(f/5)),[-1.1,-.2,1.05],35,f,9
    if 735<=n<815:
        f=n-735;return blend([.3,.9,2.7],[.7,1.3,2.8],e(f/79)),[2.4,4.08,3.3],26,f,10
    return None
def dress(n,img):
    values=cam(n)
    if values is None:return img
    pos,target,lens,f,seed=values;factory=n<870
    pos=pos+np.array([math.sin(f*.071+seed)*.01,math.cos(f*.053+seed*2)*.006,math.sin(f*.047+seed*3)*.008])
    forward=np.array(target)-pos;forward/=np.linalg.norm(forward)
    right=np.cross(forward,[0,0,1]);right/=np.linalg.norm(right);up=np.cross(right,forward)
    # The homography is derived from the source camera, including when outer wall corners are behind the lens.
    h,w=img.shape[:2];fl=h*lens/36;wy=4.17 if factory else 3.17
    matrix=np.column_stack(([1/UNIT,0,0],[0,0,-1/UNIT],np.array([-10,wy,6])-pos))
    proj=np.vstack((fl*right+w*.5*forward,-fl*up+h*.5*forward,forward))@matrix
    overlay=cv2.warpPerspective(ART[factory],proj,(w,h))
    b,g,r=cv2.split(img)
    if factory:
        mask=(b.astype('int16')-r<24)&(b.astype('int16')-r>-3)&(g.astype('int16')-r<15)&(g<133)&(g>32)&(r<132)
    else:
        mask=(g.astype('int16')-r>10)&(g.astype('int16')-b>3)&(g>40)
    a=overlay[:,:,3].astype('float32')*(mask/255.)
    cv2.blendLinear(img,overlay[:,:,:3],(1-a).astype('float32'),a.astype('float32'),img)
    return img

