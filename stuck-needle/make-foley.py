"""Create original room tone, metal impacts, glass tap, and handwheel Foley."""
from pathlib import Path
import ast
import json
import wave

import numpy as np
from scipy.signal import butter,sosfilt

FOLDER=Path(__file__).resolve().parent
source=ast.parse((FOLDER/"author-short.py").read_text(encoding="utf-8"))
values={}
for line in source.body:
    if isinstance(line,ast.Assign) and len(line.targets)==1 and isinstance(line.targets[0],ast.Name):
        if line.targets[0].id in {"TAP","KNOCKS"}:
            values[line.targets[0].id]=ast.literal_eval(line.value)
FPS=24
RATE=48000
DURATION=15
rng=np.random.default_rng(921)
mix=np.zeros((RATE*DURATION,2),np.float64)
cues=[]

def t(duration):
    return np.arange(round(RATE*duration))/RATE

def band(noise, low, high):
    return sosfilt(butter(2,[low,high],btype="bandpass",fs=RATE,output="sos"),noise)

def add(samples, frame, volume, pan, title=None, reflections=True):
    start=round((frame-1)*RATE/FPS)
    balance=np.array([(1-pan)**.5,(1+pan)**.5])*.7071
    samples=np.asarray(samples)
    for delay,amp in ((0,1),(.022,.14),(.047,.075),(.085,.03)) if reflections else ((0,1),):
        pos=start+round(delay*RATE)
        if pos>=len(mix):
            continue
        n=min(len(samples),len(mix)-pos)
        mix[pos:pos+n]+=samples[:n,None]*balance*amp*volume
    if title:
        cues.append({"frame":frame,"seconds":(frame-1)/FPS,"sound":title})

def resonances(time,modes):
    return sum(gain*np.sin(2*np.pi*hz*time)*np.exp(-time/decay)
               for hz,gain,decay in modes)

# A light idle hum and air wash run until the audible result.
room=t(DURATION)
noise=band(rng.standard_normal(room.size),90,940)
hum=(.030*np.sin(2*np.pi*56.7*room) + .013*np.sin(2*np.pi*113.5*room+.32)
     + .009*np.sin(2*np.pi*169.5*room+.45))
tail=np.clip((14.37-room)/1.18,0,1)
background=(hum+noise*.046)*tail*np.clip(room/.10,0,1)
add(background,1,.65,.0,"room tone",False)

for i,frame in enumerate(values["KNOCKS"]+(271,288,305)):
    time=t(.49)
    shift=rng.uniform(.97,1.04)
    partial=[(97*shift,.48,.12),(168*shift,.25,.13),(256*shift,.22,.13),
             (460*shift,.22,.10),(741*shift,.15,.082),(1265*shift,.10,.060),
             (1880*shift,.038,.043)]
    hammer=band(rng.standard_normal(time.size),570,6380)*np.exp(-time/.022)*.26
    sound=(resonances(time,partial)+hammer)*np.clip(time/.0015,0,1)
    force=(.43+min(i,16)*.018)*rng.uniform(.89,1.11)
    if frame>=259:
        force*=max(.22,(323-frame)/64)
    add(sound,frame,force,-.31,f"pipe knock {i+1}")

time=t(.22)
tap=resonances(time,[(702,.18,.038),(1785,.47,.038),(2580,.21,.058),(3821,.11,.033)])
tap+=band(rng.standard_normal(time.size),1250,6900)*np.exp(-time/.009)*.27
add(tap*np.clip(time/.0009,0,1),values["TAP"],.49,.25,"fingertip on glass")
for f,gain in ((134,.23),(136,.19),(140,.105)):
    time=t(.12)
    click=band(rng.standard_normal(time.size),1220,5500)*np.exp(-time/.012)
    add(click,f,gain,.17,"needle click")

for f in (163,172,182,189,218,246):
    time=t(.29)
    fabric=band(rng.standard_normal(time.size),740,3700)
    env=np.sin(np.pi*np.minimum(1,time/.20))**2*np.exp(-time/.13)
    add(fabric*env,f,.095,.36 if f%2 else -.2,"sleeve and grip")

time=t(3.47)
strain=np.clip(time/.37,0,1)*np.clip((3.47-time)/.44,0,1)
rub=band(rng.standard_normal(time.size),360,2800)
speed=.48+.52*np.sin(2*np.pi*(2.7*time+.19*time*time))**2
creak=resonances(time,[(146,.13,2.55),(218,.11,1.42)])+.23*rub*speed
add(creak*strain,183,.47,.14,"wheel creak",False)
time=t(1.14)
release=band(rng.standard_normal(time.size),490,2900)*np.exp(-time/.34)*np.clip(time/.17,0,1)
add(release,282,.18,-.22,"pressure releases")
# Reserve the last 0.6 seconds for the held image and silence.
end_fade=np.clip((14.40-room)/.16,0,1)
mix*=end_fade[:,None]
mix=np.tanh(mix*1.23)
peak=np.max(np.abs(mix))
mix*=.82/max(.82,peak)
with wave.open(str(FOLDER/"the-stuck-needle-foley.wav"),"wb") as track:
    track.setnchannels(2)
    track.setsampwidth(2)
    track.setframerate(RATE)
    track.writeframes((mix*32767).astype("<i2").tobytes())
(FOLDER/"sound-cues.json").write_text(json.dumps(sorted(cues,key=lambda v:v["frame"]),indent=2),encoding="utf-8")
print(f"Audio: {len(mix)/RATE:g} seconds, stereo {RATE} Hz, peak {np.max(np.abs(mix)):.3f}")
