"""Mix one sound timeline, encode both variants, and compose the three-way review."""

from pathlib import Path
import json
import math
import subprocess
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont


root=Path(__file__).resolve().parent
rate=48000
length=5*rate
clock=np.arange(length)/rate
random=np.random.default_rng(404)
mix=np.zeros((length,2))
review=root/"review"
review.mkdir(exist_ok=True)


def ff(*args):
    subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error",*map(str,args)],check=True)


def s_curve(start,end):
    p=np.clip((clock-start)/(end-start),0,1)
    return p*p*(3.-2.*p)


def band(n,low,high):
    bins=np.fft.rfftfreq(n,1/rate)
    mask=np.clip((bins-low*.40)/(low*.60),0,1)*np.clip((high*1.35-bins)/(high*.35),0,1)
    signal=np.fft.irfft(np.fft.rfft(random.standard_normal(n))*mask,n=n)
    return signal/np.std(signal)


def place(at,sound,pan):
    start=round(rate*at)
    length=min(len(sound),len(mix)-start)
    signal=sound[:length]
    gamma=(pan+1)*math.pi/4
    mix[start:start+length]+=signal[:,None]*[math.cos(gamma),math.sin(gamma)]
    delay=round(rate*.036)
    length=min(length,len(mix)-start-delay)
    mix[start+delay:start+delay+length]+=signal[:length,None]*[.19,.13]


factory=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-ss","11",
    "-i",str(root.parent.parent/"stuck-needle/asset-study/sound/WWS_Millingtwoheads.ogg"),
    "-t","5","-af","highpass=f=65,lowpass=f=1200","-ac","2","-ar",str(rate),"-f","f32le","-"]),
    dtype="<f4").reshape(-1,2)
assert factory.shape==mix.shape
mix+=factory*.013/max(float(np.std(factory)),.006)
speed=np.interp(clock,[0,.8,1.333,1.72,2.12,2.65,3.42,3.6,5],[.74,.86,.82,.36,.46,.28,.10,0,0])
phase=np.cumsum(10+speed*24)/rate
rolling=(.025*band(length,65,550)+.013*np.sin(phase*math.tau))*speed
mix+=rolling[:,None]*[.86,.63]


def metal(at,volume,pan):
    x=np.arange(round(.26*rate))/rate
    resonance=sum(np.sin(math.tau*f*x+random.random()*math.tau)*a*np.exp(-x/d)
                  for f,a,d in [(440,.29,.073),(745,.45,.062),(1211,.33,.042),(2450,.22,.048)])
    tap=.19*band(len(x),420,3450)*np.exp(-x/.024)
    place(at,volume*(resonance+tap)*np.clip(x/.004,0,1),pan)


def steps(at,volume,pan):
    x=np.arange(round(.19*rate))/rate
    heel=np.sin(math.tau*(104*x-145*x*x))*np.exp(-x/.036)
    tread=band(len(x),180,1600)*np.exp(-x/.040)
    place(at,volume*(.64*heel+.31*tread)*np.clip(x/.006,0,1),pan)


for at,vol in [(.15,.096),(.47,.057),(.79,.091),(1.11,.108),(1.333,.31),
               (1.50,.19),(1.67,.106),(1.79,.058),(2.08,.102),(2.49,.082),
               (3.09,.056),(3.565,.082),(4.12,.026)]:
    metal(at,vol,-.22 if at<1.333 else .04)
for at,vol,pan in [(.46,.14,-.18),(.833,.137,.22),(1.268,.17,-.14),(1.718,.124,-.24),
                   (2.14,.21,.27),(2.62,.136,-.18),(3.11,.091,.22),(4.24,.081,-.14),(4.76,.064,.2)]:
    steps(at,vol,pan)
for at,span,volume in [(1.43,.37,.082),(2.09,.53,.049),(3.25,.35,.035)]:
    n=round(rate*span)
    x=np.arange(n)/rate
    scrape=.38*np.sin(math.tau*(137*x-24*x*x))+band(n,270,1650)
    place(at,volume*scrape*np.sin(np.pi*x/span)**1.7,-.13)
envelope=s_curve(0,.055)*(1-s_curve(4.84,5))
master=np.tanh(mix*1.9)*envelope[:,None]
pcm=np.round(master*32767).astype("<i2")
sound=root/"catch-foley.wav"
with wave.open(str(sound),"wb") as f:
    f.setnchannels(2)
    f.setframerate(rate)
    f.setsampwidth(2)
    f.writeframes(pcm.tobytes())


def encode(source,output):
    ff("-framerate",24,"-start_number",1,"-i",source,"-i",sound,"-map","0:v:0","-map","1:a:0",
       "-vf","scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
       "-r",24,"-c:v","libx264","-crf",17,"-preset","fast","-color_range","tv","-colorspace","bt709",
       "-color_trc","bt709","-color_primaries","bt709","-c:a","aac","-b:a","192k","-t",5,
       "-movflags","+faststart",output)


three=root/"trolley-catch-three.mp4"
cycles=root/"trolley-catch-cycles.mp4"
for folder,output in [("three",three),("cycles",cycles)]:
    paths={p.name for p in (root/folder).glob("frame-*.png")}
    assert paths=={f"frame-{f:04}.png" for f in range(1,121)},(folder,len(paths))
    encode(root/folder/"frame-%04d.png",output)

reference=Path("C:/Users/chund/Downloads/qnq1Je8iBiPRlYIg.mp4")
excerpt=review/"reference-excerpt.mp4"
ff("-ss","1.15","-i",reference,"-t",5,"-an","-vf","fps=24,scale=960:540:flags=lanczos,format=yuv420p",
   "-c:v","libx264","-preset","fast","-crf",18,"-movflags","+faststart",excerpt)

width,height=1920,1080
layout=Image.new("RGB",(width,height),"#0e141a")
draw=ImageDraw.Draw(layout)
bold=ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf",56)
heading=ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf",27)
body=ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf",21)
muted="#9eb0b8"
paper="#f5f2e8"
draw.text((48,30),"The Yellow Line",font=bold,fill=paper)
draw.text((51,107),"Five-second trolley catch",font=body,fill=muted)
draw.line((50,149,1870,149),fill="#303c45",width=2)
slots=[(48,298,828,466),(923,210,432,768),(1411,210,432,768)]
for x,y,w,h in slots:
    draw.rectangle((x-1,y-1,x+w,y+h),fill="#303c45")
for x,title in [(48,"Supplied reference"),(923,"Three.js WebGPU"),(1411,"Blender Cycles")]:
    draw.text((x,167),title,font=heading,fill=paper)
draw.text((50,786),"Original widescreen excerpt  •  1.15–6.15s  •  Muted",font=body,fill=muted)
draw.text((922,1002),"Same animation, camera, and Foley",font=body,fill=muted)
draw.text((1410,1002),"Same animation, camera, and Foley",font=body,fill=muted)
matte=review/"comparison-matte.png"
layout.save(matte)
comparison=root/"trolley-catch-comparison.mp4"
ff("-loop",1,"-framerate",24,"-i",matte,"-i",excerpt,"-i",three,"-i",cycles,"-i",sound,
   "-filter_complex",
   "[0:v]scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[bg];"
   "[1:v]scale=828:466:flags=lanczos[ref];[2:v]scale=432:768:flags=lanczos[web];"
   "[3:v]scale=432:768:flags=lanczos[cy];[bg][ref]overlay=48:298[a];"
   "[a][web]overlay=923:210[b];[b][cy]overlay=1411:210[video]",
   "-map","[video]","-map","4:a:0","-t",5,"-r",24,
   "-c:v","libx264","-preset","fast","-crf",17,"-pix_fmt","yuv420p","-color_range","tv",
   "-colorspace","bt709","-color_trc","bt709","-color_primaries","bt709","-c:a","aac","-b:a","192k",
   "-movflags","+faststart",comparison)


def measure(path,w,h):
    probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-show_streams",
                                             "-of","json",str(path)]))
    picture=next(s for s in probe["streams"] if s["codec_type"]=="video")
    audio=next(s for s in probe["streams"] if s["codec_type"]=="audio")
    assert (picture["width"],picture["height"],picture["r_frame_rate"],int(picture["nb_frames"]))==(w,h,"24/1",120)
    assert float(probe["format"]["duration"])==5 and audio["sample_rate"]=="48000"
    capture=cv2.VideoCapture(str(path))
    luminance=[]
    pictures={}
    keep={12,34,41,53,65,102}
    flags=[]
    history=[]
    while True:
        ok,bgr=capture.read()
        if not ok:
            break
        f=len(luminance)+1
        thin=cv2.resize(bgr,(90,120),interpolation=cv2.INTER_AREA)
        luma=cv2.cvtColor(thin,cv2.COLOR_BGR2GRAY).astype(np.float32)
        luminance.append(float(luma.mean()))
        history.append(luma)
        if len(history)==3:
            a,b,c=history
            if min(np.abs(b-a).mean(),np.abs(b-c).mean())>18 and np.abs(a-c).mean()<6:
                flags.append(f-1)
            history.pop(0)
        if f in keep:
            pictures[f]=Image.fromarray(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB))
    capture.release()
    assert len(luminance)==120 and min(luminance)>10 and not flags,(path,flags,min(luminance))
    return {"name":path.name,"frames":120,"minimum_mean_luma":round(min(luminance),2),
            "isolated_flash_flags":flags,"dimensions":[w,h]},pictures


reports=[]
for movie,w,h in [(three,576,1024),(cycles,576,1024),(comparison,width,height)]:
    check,images=measure(movie,w,h)
    reports.append(check)
images[41].save(root/"trolley-catch-comparison.jpg",quality=92)
(review/"media-check.json").write_text(json.dumps(reports,indent=2))
print(json.dumps(reports,indent=2))
