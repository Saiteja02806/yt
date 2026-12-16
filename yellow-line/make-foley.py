"""Mix original Foley with a low-level Work With Sounds factory room layer."""

from pathlib import Path
import math
import subprocess
import wave

import numpy as np


HERE=Path(__file__).resolve().parent
SOUND=HERE.parent/"stuck-needle/asset-study/sound"
RATE=48000
DURATION=40
SAMPLES=RATE*DURATION
rng=np.random.default_rng(28941)
track=np.zeros((SAMPLES,2),dtype=np.float32)
t=np.arange(SAMPLES)/RATE


def sat(value):
    return np.clip(value,0.,1.)


def ease(a,b):
    x=sat((t-a)/(b-a))
    return x*x*(3.-2.*x)


def gate(a,b,c,d):
    return ease(a,b)*(1-ease(c,d))


def window(x,attack,decay):
    return sat(x/attack)*np.exp(-x/decay)


def noise_band(n,low,high):
    white=rng.standard_normal(n)
    frequencies=np.fft.rfftfreq(n,d=1/RATE)
    spectrum=np.fft.rfft(white)
    low_edge=sat((frequencies-low*.64)/(low*.36+1.))
    hi_edge=sat((high*1.32-frequencies)/(high*.32+1.))
    audio=np.fft.irfft(spectrum*low_edge*hi_edge,n=n)
    return audio / max(.0001,np.std(audio))


def pan(signal,amount):
    angle=(float(np.clip(amount,-1.,1.))+1.)*math.pi/4.
    return np.column_stack((signal*math.cos(angle),signal*math.sin(angle)))


def lay(at,signal,position=0.,reverb=.15):
    start=round(at*RATE)
    length=min(SAMPLES-start,len(signal))
    if length<=0:
        return
    s=signal[:length]
    track[start:start+length]+=pan(s,position)
    for delay,intensity,offset in ((.027,.6,.48),(.042,.38,-.24),(.081,.25,.35),(.131,.16,-.34)):
        shifted = start + round(RATE*delay)
        remaining=min(length,SAMPLES-shifted)
        if remaining>0:
            track[shifted:shifted+remaining]+=pan(s[:remaining]*reverb*intensity,position+offset)


def from_ogg(path,offset):
    args=["ffmpeg","-v","error","-ss",str(offset),"-i",str(path),"-t",str(DURATION),
          "-af","highpass=f=45,lowpass=f=1700","-ar",str(RATE),"-ac","2","-f","f32le","-"]
    audio=np.frombuffer(subprocess.check_output(args),dtype="<f4").reshape(-1,2)
    assert audio.shape==(SAMPLES,2)
    return audio / max(.01,np.std(audio))


mill=from_ogg(SOUND/"WWS_Millingtwoheads.ogg",9.0)
room_env=.016*(1-.47*ease(29.86,31.02))*gate(0.,.23,39.50,40.)
track+=mill*room_env[:,None]
room_air=noise_band(SAMPLES,110,735)
track+=pan(room_air*.006*gate(0.,.3,39.56,40.),.0)

# The loaded wheel gains speed, then slows under the operator's hands.
pace=np.interp(t,[0.,1.63,4.,7.4,10.3,14.5,17.65,19.04,20.20,21.38,23.4,26.,28.7,30.25,40.],
               [0.,0.,.23,.40,.53,.62,.72,.72,.39,.54,.45,.34,.15,0.,0.])
roll=np.cumsum(8+pace*22.)/RATE
wheel_texture=(noise_band(SAMPLES,55,585)*.032+np.sin(2*np.pi*roll)*.013)
wheel_texture*=pace*(.36+.64*ease(6.4,18.3))
track+=pan(wheel_texture,-.13)
brush=(.33*np.sin(2*np.pi*56*t)+.16*np.sin(2*np.pi*169*t)+noise_band(SAMPLES,280,1370))
brush_level=(.035*gate(0.,.14,1.45,1.76)+.022*gate(14.45,14.68,17.62,17.86)
             +.025*gate(30.59,31.62,39.62,40.))
track+=pan(brush*brush_level,.30)


def step(at,strength,position):
    x=np.arange(round(.21*RATE))/RATE
    thump=np.sin(2*np.pi*(101*x-118*x*x))*window(x,.004,.035)
    sole=noise_band(len(x),160,2020)*window(x,.003,.029)
    cloth=noise_band(len(x),930,5000)*window(x,.015,.051)
    lay(at,strength*(.29*thump+.14*sole+.043*cloth),position,.26)


def rattle(at,strength,position):
    x=np.arange(round(.24*RATE))/RATE
    resonant=np.zeros(len(x))
    for frequency,amplitude,decay in ((620,.44,.044),(1120,.39,.071),(1737,.42,.033),(2469,.29,.057)):
        resonant+=amplitude*np.sin(2*np.pi*frequency*x+rng.uniform(0,math.tau))*window(x,.0012,decay)
    resonant+=.24*noise_band(len(x),800,6300)*window(x,.0012,.015)
    lay(at,strength*resonant,position,.37)


def scrape(at,length,volume,position):
    x=np.arange(round(length*RATE))/RATE
    p=x/length
    carrier=np.sin(2*np.pi*(232*x-39*x*x))+.44*np.sin(2*np.pi*(315*x-40*x*x))
    grain=noise_band(len(x),324,2600)
    envelope=np.sin(np.pi*p)**1.36
    flutter=.66+.34*np.sin(2*np.pi*18*x)
    lay(at,volume*envelope*flutter*(.39*carrier+.61*grain),position,.27)


for i,at in enumerate((2.18,2.31,3.18,3.69,5.62,6.01,6.12,7.53,8.53,9.30,
                        10.46,11.28,12.10,12.87,13.46,14.05,14.63,15.18,15.85,16.43,
                        16.88,17.38,17.84,18.19,18.53,18.88,19.04,19.15,19.39,
                        20.45,21.02,21.66,22.36,23.05,24.46,25.37,26.91,28.19,29.24,30.21)):
    level=.059 + .046*min(i/24,1) if at<19. else .071*max(.15,(30.4-at)/11)
    if abs(at-19.04)<.01:
        level=.30
    rattle(at,level*rng.uniform(.83,1.16),.14 if at<17.7 else -.25)

for i,at in enumerate((4.07,4.63,5.20,5.76,6.32,6.74,7.16,10.32,10.60,10.91,11.23,11.54,
                        11.87,12.18,12.50,12.82,13.13,13.46,13.76,14.08,14.37,14.73,
                        15.22,15.80,16.06,17.94,18.29,19.10,19.91,20.99,21.62,
                        22.34,23.04,23.73,24.49,25.23,26.06,27.15,28.12,29.14,29.73,30.11,30.18,39.02)):
    level=.49 if 10.32<=at<14.74 else (.53 if 19.1<=at<=30.18 else .27)
    level*=.82 if 14.63<at<17.71 else 1.
    step(at,level*rng.uniform(.82,1.16),-.24 if i%2 else -.04)

scrape(19.22,.65,.103,-.26)
scrape(20.12,.53,.072,.08)
scrape(27.20,1.10,.034,-.14)
scrape(29.88,.39,.028,.06)
scrape(34.88,.31,.038,.34)
for at,volume in ((18.75,.034),(19.045,.34),(19.089,.18),(20.46,.15),(22.73,.11),(30.24,.16),(33.12,.052)):
    rattle(at,volume,0.)

weight=gate(10.2,12.4,29.05,30.35)
pressure=(np.sin(2*np.pi*46.3*t)+.22*np.sin(2*np.pi*92.6*t))*.019
track+=pan(weight*pressure,0.)
for at,freq in ((36.62,948.),(36.75,1281.)):
    x=np.arange(round(.15*RATE))/RATE
    ding=(np.sin(2*np.pi*freq*x)+.18*np.sin(2*np.pi*freq*2.01*x))*window(x,.01,.051)
    lay(at,ding*.042,.27,.26)

track*=gate(0.,.024,39.93,40.)[:,None]
max_peak=float(np.max(np.abs(track)))
track*=min(1.7,.844/max_peak)
# Ease the sharpest transients while making the quieter story cues audible.
track=np.tanh(track*2.12)
pcm=np.clip(np.round(track*32767.),-32768,32767).astype("<i2")
with wave.open(str(HERE/"the-yellow-line-foley.wav"),"wb") as result:
    result.setnchannels(2)
    result.setsampwidth(2)
    result.setframerate(RATE)
    result.writeframes(pcm.tobytes())
print(f"Wrote {len(pcm)/RATE:.2f}s stereo Foley, peak {np.abs(pcm).max()/32767:.3f}.")
