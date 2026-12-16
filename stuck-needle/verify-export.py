"""Check the picture and sound streams of the delivered film, then make a review sheet."""
from pathlib import Path
import json
import subprocess
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import correlate, correlation_lags

root=Path(__file__).resolve().parent
movie=root/"the-stuck-needle.mp4"
probe=json.loads(subprocess.check_output([
    "ffprobe","-v","error","-show_format","-show_streams","-of","json",str(movie)
]))
picture=next(s for s in probe["streams"] if s["codec_type"]=="video")
audio=next(s for s in probe["streams"] if s["codec_type"]=="audio")
assert (picture["width"],picture["height"],picture["r_frame_rate"],int(picture["nb_frames"]))==(720,1280,"24/1",360)
assert float(probe["format"]["duration"])==15.0
assert audio["channels"]==2 and int(audio["sample_rate"])==48000
cues={1:"The needle sticks",68:"The pipe rattles",92:"He spots it",132:"Glass tap",137:"Into the red",
      185:"He braces",235:"Both hands turn the wheel",297:"The needle falls",349:"Quiet"}
thumbs={}
lumas=[]
previous=[]
suspicious=[]
capture=cv2.VideoCapture(str(movie))
while True:
    good, frame = capture.read()
    if not good:
        break
    index=len(lumas)+1
    small=cv2.resize(frame,(72,128),interpolation=cv2.INTER_AREA)
    y=cv2.cvtColor(small,cv2.COLOR_BGR2GRAY).astype(np.float32)
    lumas.append(float(y.mean()))
    previous.append(y)
    if len(previous)==3:
        a,b,c=previous
        if min(np.abs(b-a).mean(),np.abs(b-c).mean())>15 and np.abs(a-c).mean()<5:
            suspicious.append(index-1)
        previous.pop(0)
    if index in cues:
        thumbs[index]=Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
capture.release()
assert len(lumas)==360 and min(lumas)>23 and not suspicious and set(thumbs)==set(cues)

encoded=np.frombuffer(subprocess.check_output([
    "ffmpeg","-v","error","-i",str(movie),"-map","0:a:0","-f","f32le","-acodec","pcm_f32le","-"
]),dtype="<f4").reshape(-1,2)
with wave.open(str(root/"the-stuck-needle-foley.wav"),"rb") as original:
    reference=np.frombuffer(original.readframes(original.getnframes()),dtype="<i2").reshape(-1,2)/32768.0
sr=48000
tap=(132-1)*sr//24
expected=reference[tap-1100:tap+3400].mean(axis=1)
decoded=encoded[tap-1100:tap+3400].mean(axis=1)
cc=correlate(decoded,expected,mode="full",method="fft")
lags=correlation_lags(len(decoded),len(expected),mode="full")
mask=np.abs(lags)<=600
lag=int(lags[mask][np.argmax(cc[mask])])
similarity=float(np.corrcoef(expected,decoded)[0,1])
end_rms=float(np.sqrt(np.mean(encoded[int(sr*14.48):int(sr*14.98)]**2)))
assert abs(lag)<100 and similarity>.94 and end_rms<.00028,(lag,similarity,end_rms)

summary={"duration_seconds":15,"decoded_picture_frames":len(lumas),"rate_fps":24,
         "format":"720 x 1280","audio":"48 kHz stereo original sound design",
         "isolated_flash_frames":suspicious,"darkest_frame_mean":round(min(lumas),2),
         "tap_picture_frame":132,"tap_time_seconds":tap/sr,"tap_audio_offset_samples":lag,
         "tap_audio_source_correlation":round(similarity,5),"final_half_second_rms":end_rms}
(root/"export-check.json").write_text(json.dumps(summary,indent=2),encoding="utf8")
print(json.dumps(summary,indent=2))

font=ImageFont.truetype("arial.ttf",18)
bold=ImageFont.truetype("arialbd.ttf",29)
sheet=Image.new("RGB",(1450,445),"#1c1d20")
draw=ImageDraw.Draw(sheet)
draw.text((20,12),"The Stuck Needle",font=bold,fill="white")
for i,(index,caption) in enumerate(cues.items()):
    photo=thumbs[index].resize((146,260),Image.Resampling.LANCZOS)
    x=20+i*157
    sheet.paste(photo,(x,63))
    captions=caption.split(" ",2)
    line1=" ".join(captions[:2])
    line2=captions[2] if len(captions)>2 else ""
    draw.text((x,333),line1,font=font,fill="#f6f4ef")
    draw.text((x,355),line2,font=font,fill="#f6f4ef")
    draw.text((x,392),f"{(index-1)/24:.2f}s",font=font,fill="#a9adb3")
sheet.save(root/"the-stuck-needle-frames.jpg",quality=93)
