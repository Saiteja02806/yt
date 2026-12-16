"""Validate the encoded 40-second delivery and illustrate the finished shots."""

from pathlib import Path
import json
import subprocess
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import correlate, correlation_lags


here=Path(__file__).resolve().parent
movie=here/"the-yellow-line.mp4"
probe=json.loads(subprocess.check_output(
    ["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(movie)]))
video,audio=(next(s for s in probe["streams"] if s["codec_type"]==kind) for kind in ("video","audio"))
assert (video["width"],video["height"],video["r_frame_rate"],int(video["nb_frames"]))==(720,1280,"24/1",960)
assert video["color_space"]=="bt709" and video["color_range"]=="tv" and video["pix_fmt"]=="yuv420p"
assert float(probe["format"]["duration"])==40.
assert (audio["channels"],int(audio["sample_rate"]))==(2,48000)

cues={11:"The sweeper",69:"A wheel rolls",163:"He hears it",212:"The path",
      272:"The chase",321:"Pulling alongside",382:"The yellow line",458:"Impact",
      482:"Taking the weight",562:"Contact",613:"Boots under load",731:"The stop",
      826:"The next obstacle",880:"The detour",956:"The boot print"}
thumbs={}
lumas=[]
windows=[]
flags=[]
cap=cv2.VideoCapture(str(movie))
while True:
    good,image=cap.read()
    if not good:
        break
    frame=len(lumas)+1
    small=cv2.resize(image,(72,128),interpolation=cv2.INTER_AREA)
    small=cv2.cvtColor(small,cv2.COLOR_BGR2GRAY).astype(np.float32)
    lumas.append(float(small.mean()))
    windows.append(small)
    if len(windows)==3:
        a,b,c=windows
        if min(np.abs(b-a).mean(),np.abs(b-c).mean())>15 and np.abs(a-c).mean()<5:
            flags.append(frame-1)
        windows.pop(0)
    if frame in cues:
        thumbs[frame]=Image.fromarray(cv2.cvtColor(image,cv2.COLOR_BGR2RGB))
cap.release()
assert len(lumas)==960 and min(lumas)>14 and not flags and set(thumbs)==set(cues),(len(lumas),min(lumas),flags)

encoded=np.frombuffer(subprocess.check_output([
    "ffmpeg","-v","error","-i",str(movie),"-map","0:a:0","-f","f32le","-acodec","pcm_f32le","-"
]),dtype="<f4").reshape(-1,2)
with wave.open(str(here/"the-yellow-line-foley.wav"),"rb") as original:
    source=np.frombuffer(original.readframes(original.getnframes()),dtype="<i2").reshape(-1,2)/32768.0
sr=48000
catch=round(19.04*24)*sr//24
expected=source[catch-1800:catch+8200].mean(axis=1)
actual=encoded[catch-1800:catch+8200].mean(axis=1)
score=correlate(actual,expected,mode="full",method="fft")
lags=correlation_lags(len(actual),len(expected),mode="full")
eligible=np.abs(lags)<1200
lag=int(lags[eligible][np.argmax(score[eligible])])
similarity=float(np.corrcoef(expected,actual)[0,1])
assert abs(lag)<100 and similarity>.925,(lag,similarity)

report={"duration_s":40.0,"frames":len(lumas),"dimensions":[720,1280],"fps":24,
        "audio":{"sample_rate":sr,"channels":2,"catch_frame":1+round(19.04*24),
                 "catch_offset_samples":lag,"catch_source_correlation":round(similarity,6)},
        "isolated_flash_frames":flags,"darkest_frame_mean_y":round(min(lumas),3)}
(here/"review/export-check.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(json.dumps(report,indent=2))

banner=ImageFont.truetype("arialbd.ttf",36)
caption=ImageFont.truetype("arial.ttf",18)
small=ImageFont.truetype("arial.ttf",15)
background=Image.new("RGB",(1220,1361),"#10171c")
draw=ImageDraw.Draw(background)
draw.text((26,18),"The Yellow Line",font=banner,fill="#f5eddf")
draw.text((28,64),"40 seconds  /  portrait  /  dialogue-free",font=caption,fill="#a7bbbd")
for i,(frame,label) in enumerate(cues.items()):
    panel=thumbs[frame].resize((220,391),Image.Resampling.LANCZOS)
    x=26+(i%5)*238
    y=102+(i//5)*418
    background.paste(panel,(x,y))
    draw.rectangle((x,y+357,x+219,y+390),fill="#111d24")
    draw.text((x+8,y+365),label,font=caption,fill="#eee7d9")
    draw.text((x+213,y+367),f"{(frame-1)/24:.1f}s",font=small,fill="#bbc8c7",anchor="ra")
background.save(here/"the-yellow-line-frames.jpg",quality=94)
