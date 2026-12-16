"""Picture conform for the 44-second Telugu robot short. Audio is copied from v2."""
from pathlib import Path
import subprocess,sys,cv2,numpy as np,math
from robot_city import Skyline
from robot_set_extension import dress
from robot_inserts import meterframe,assemblyframe
root=Path(__file__).resolve().parents[1]
src=root/'final/robots_8b_te_v2.mp4'
mode=sys.argv[1]
full=mode=='full'
W,H=(1080,1920) if full else (360,640)
cv2.setNumThreads(3)
sky=None
caps=cv2.VideoCapture(str(src),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,1]) if mode=='proof' else None
def ease(t):t=max(0.,min(1.,t));return t*t*(3-2*t)
def pan(im,zoom,ax,ay):
    if zoom<=1.001:return im
    h,w=im.shape[:2];cw=round(w/zoom);ch=round(h/zoom)
    x=round((w-cw)*ax);y=round((h-ch)*ay)
    return cv2.resize(im[y:y+ch,x:x+cw],(w,h),interpolation=cv2.INTER_CUBIC)
def crop_pose(f):
    if f<102:
        u=ease((f-67)/14);return 1.025+.062*u,.48,.41
    if 216<=f<306:return 1.045+.06*ease((f-216)/90),.52,.43
    if 609<=f<705:return 1.075+.035*ease((f-609)/60),.44,.47
    if 705<=f<735:return 1.12+.055*ease((f-705)/15),.52,.44
    if 735<=f<815:return 1.16,.55,.46
    if 972<=f<1029:return 1.065+.075*ease((f-972)/44),.40,.42
    if 1029<=f<1128:return 1.09,.41,.48
    if 1272<=f<1333:
        u=ease((f-1277)/47);return 1.015+.71*u,.35,.72
    return 1.,.5,.5
def tone(warmth,main):
    # Shape mids while preserving ink and paper whites. Skin and warm paint share a gentle toe.
    x=np.arange(256,dtype='float32')/255
    mid=np.sin(np.pi*x)
    vals=[]
    for k,shift in enumerate((-warmth,0,warmth)):
        vals.append(np.uint8(np.clip(x*255+(main+shift)*mid+2*np.cos(2*np.pi*x)*(1-x),0,255)))
    return np.dstack(vals)
tables=[tone(3.6,4.5),tone(-1.,7.5),tone(4.8,5.5),tone(3.4,6.5)]
gridY,gridX=np.mgrid[0:160,0:90].astype('float32');xx=gridX/89; yy=gridY/159
def lightfield(kind):
    if kind==0:
        # Large soft warm key from the high left. Shadows collect on the far right.
        key=np.exp(-((xx-.16)**2/.35+(yy-.15)**2/.36));band=np.clip((.57-.38*yy-xx)*4,-1,1)*.35+.55
        return np.dstack((1*key-2,4*key-2,9*key+2*band-3))
    elif kind==2:
        key=np.exp(-((xx-.15)**2/.27+(yy-.32)**2/.38));return np.dstack((3-6*key,1+4*key,11*key-2))
    elif kind==3:
        key=np.exp(-((xx-.84)**2/.27+(yy-.19)**2/.38));return np.dstack((1-3*key,3*key,10*key-2))
    return np.dstack((4*(1-yy),3*(1-yy),-1*(1-yy)))
fields=[cv2.resize(lightfield(k).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC).astype('int16') for k in range(4)]
def blend_lights(im,kind):
    small=cv2.resize(im,(180,320),interpolation=cv2.INTER_AREA);b,g,r=cv2.split(small)
    if kind==1: mask=((g>145)&((r>170)|(b>160))).astype('float32')
    else:mask=((r>218)&(g>192)&(b<168)).astype('float32')*.6
    glow=cv2.GaussianBlur(mask,(0,0),3.4)
    delta=np.dstack((glow*9,glow*9,glow*(6 if kind==1 else 12))).astype('float32')
    return cv2.add(im,cv2.resize(delta,(W,H)).astype('uint8'))
day_sky=np.zeros((H,W,3),dtype=np.uint8)
for row in range(H):
    u=ease(row/(H*.54))
    day_sky[row,:]=(round(220+13*u),round(165+60*u),round(111+91*u))
def frame(n,im):
    global sky
    if 489<=n<609:
        if sky is None:sky=Skyline()
        return sky.frame(n-489,W,H)
    if sky is not None:sky=None
    if 446<=n<489:return meterframe(n/30,W,H)
    if 647<=n<705:return assemblyframe(n/30,W,H)
    if im.shape[1]!=W:im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
    kind=1 if 306<=n<489 else 2 if 609<=n<870 else 3 if 972<=n<1128 or n>=1212 else 0
    im=dress(n,im)
    if n<306 or 1128<=n<1212:
        # The original scene has a uniform blue sky. Paint a two-tone sky only in matching sky pixels.
        sky_mask=cv2.inRange(im,(224,181,129),(250,203,158))
        im=cv2.copyTo(day_sky,sky_mask,im)
    z,x,y=crop_pose(n);im=pan(im,z,x,y)
    im=cv2.LUT(im,tables[kind])
    im=cv2.add(im,fields[kind],dtype=cv2.CV_8U)
    return blend_lights(im,kind) if kind in [1,2] else im
if mode=='proof':
    points=[15,81,150,343,453,472,510,556,580,603,629,658,681,710,780,988,1295,1326]
    rows=[]
    for f in points:
        caps.set(cv2.CAP_PROP_POS_FRAMES,f);ok,im=caps.read();assert ok
        im=cv2.resize(frame(f,im),(150,266));rows.append(im)
    cv2.imwrite(str(root/'preview/robots_v3_look.jpg'),np.vstack([np.hstack(rows[i:i+6]) for i in range(0,len(rows),6)]))
    sys.exit()
out=root/('final/robots_8b_te_v3.mp4' if full else 'preview/robots_8b_te_v3_preview.mp4')
cmd=['ffmpeg','-n','-hide_banner','-v','error','-f','rawvideo','-pix_fmt','bgr24','-video_size',f'{W}x{H}','-framerate','30','-i','pipe:0','-i',str(src),'-map','0:v','-map','1:a','-c:v','h264_nvenc','-gpu','0','-preset','p5','-b:v','2450k' if full else '700k','-maxrate','5100k' if full else '1400k','-bufsize','6000k','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',str(out)]
decoder=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-threads','1','-hwaccel','cuda','-hwaccel_device','0','-i',str(src),'-an','-vf',f'scale={W}:{H}:flags=lanczos','-threads','1','-pix_fmt','bgr24','-f','rawvideo','pipe:1'],stdout=subprocess.PIPE)
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
try:
    for n in range(1333):
        raw=decoder.stdout.read(W*H*3)
        if len(raw)!=W*H*3:raise ValueError(f'Picture missing at {n}')
        im=np.frombuffer(raw,np.uint8).reshape(H,W,3).copy()
        proc.stdin.write(frame(n,im).tobytes())
        if n in [60,600,1200]:
            print(n,subprocess.check_output(['nvidia-smi','--query-gpu=name,utilization.gpu,utilization.encoder,memory.used','--format=csv,noheader'],text=True).strip(),flush=True)
            if n==60: print(subprocess.check_output(['nvidia-smi'],text=True,errors='replace').split('Processes:')[-1][-1650:],flush=True)
finally:
    proc.stdin.close();rc=proc.wait();decoder.stdout.close();decoder.wait()
if rc:sys.exit(rc)
print(out,out.stat().st_size)

