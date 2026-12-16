"""Original score and picture-synchronous effects. PCM stays in memory."""
from pathlib import Path
import numpy as np,subprocess as sp,sys,os,json,re
from scipy.signal import butter,sosfilt
os.chdir(Path(__file__).parent)
d=Path('../panic-lab/half-moustache/film-v7')
sr=48000
rng=np.random.default_rng(107)
track=np.zeros((round(sr*31.5),2))
def sound(a,dur,f,level,mode='pluck',pan=0,bend=0):
 t=np.arange(int(sr*dur))/sr
 phase=2*np.pi*(f*t+bend*t*t/(2*dur))
 sine=np.sin
 if mode=='pluck':
  phase+=.12*sine(31*t)
  y=(sine(phase)+.42*sine(phase*2.002)+.29*sine(phase*3.01)+.15*sine(phase*4.01))*np.exp(-5*t/dur)
 elif mode=='reed':
  phase+=.36*sine(33*t)-.57*np.exp(-65*t)
  y=(sine(phase)+.18*sine(phase*2)+.09*sine(phase*3))*(1-np.exp(-45*t))*np.sin(np.pi*t/dur)**.48
 elif mode=='drum':
  y=(sine(phase+4*(1-np.exp(-64*t)))+.32*sine(phase*2.01))*np.exp(-6*t/dur)
 elif mode=='ring':
  y=(sine(phase)+.44*sine(phase*1.52)+.28*sine(phase*2.31))*np.exp(-7*t/dur)
 else:
  y=sosfilt(butter(2,[f,min(f*4,19000)],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
  y*=np.sin(np.pi*t/dur)**1.4 if mode=='swish' else np.exp(-9*t/dur)
 y*=np.minimum(1,t*900)*np.minimum(1,(dur-t)*90)*level
 i=round(a*sr);k=min(len(t),len(track)-i)
 if k>0:track[i:i+k]+=y[:k,None]*np.array([1-pan,1+pan])*.8
def note(t,pitch,dur,vol,mode='pluck',pan=0):
 sound(t,dur,220*2**(pitch/12),vol,mode,pan)
# Two-bar question, answered a fifth higher when the withheld wages return.
patterns=[[0,3,5,7,10,7,5,3],[0,3,7,5,3,0,-2,0],[5,7,10,12,10,7,5,7],[12,10,7,5,3,5,7,0]]
for bar in range(15):
 a=bar*2
 for j in range(8):
  at=a+j*.25
  if any(l<at<r for l,r in [(.27,1.18),(5.73,6.89),(13.37,14.67),(18.21,18.83),(21.7,23.22),(26.57,27.82)]):continue
  pitch=patterns[[0,1,1,3,0,2,1,0,1,3,1,2,2,0,2][bar]][j]
  if j%2==0 or j in [3,7] and bar%2:
   note(at,pitch,.58,.116 if j%2==0 else .069,'pluck',-.23)
  if j in [0,4]:
   note(at,-12 if j==0 else -17,.84,.15)
   sound(at,.29,94,.235,'drum',-.1)
  elif j in [3,6] or bar>=12 and j%2:
   sound(at,.132,213,.105,'drum',.2)
   sound(at,.13,1530,.054,'tap',.3)
  if bar in [1,4,5,8,10,12,14] and j in [0,2,4,5,6]:
   note(at,pitch+12,.41 if j in [0,2,6] else .209,.082,'reed',.22)
for a in [.44,2.51,8.33,12.22,15.69,18.2,20.77]:
 sound(a,.38,154,.28,'drum',0,-85)
sound(.49,.45,671,.15,'reed',0,-412)
for a in [5.88,6.1,6.45,22.94,23.29,23.53,24.37]:
 for j in range(3):sound(a+j*.059,.31,1190+j*341,.117,'ring',.16)
for a in [6.07,22.78]:
 sound(a,.51,212,.32,'swish')
for a in [13.28,13.77,14.32,26.38,26.87,27.42]:
 sound(a,.43,520,.23,'swish',-.14)
for a in [10.05,15.1,24.35,27.93,28.64]:
 for j,p in enumerate([12,19,24]):note(a+j*.093,p,.66,.094,'ring',.17)
for a in [12.22,12.65,16.26,16.65]:
 sound(a,.19,110,.16,'drum');sound(a,.116,212,.24,'tap')
for j,p in enumerate([19,17,15,12,7,12]):
 note(29.93+j*.17,p,.41 if j<5 else .69,.155,'reed',.13)
for p in [-12,0,7,12]:note(30.8,p,.7,.17)
for sec,g in [(.083,.11),(.161,.077),(.25,.06)]:
 n=int(sr*sec);track[n:]+=track[:-n,::-1]*g
track[-12000:]*=np.linspace(1,0,12000)[:,None]
raw=track.astype('<f4').tobytes()
base=['ffmpeg','-hide_banner','-f','f32le','-ar','48000','-ac','2','-i','pipe:0']
meter='loudnorm=I=-14.5:TP=-1.8:LRA=8'
stats=sp.run(base+['-af',meter+':print_format=json','-f','null','-'],input=raw,capture_output=True,check=True).stderr.decode()
m=json.loads(stats[stats.rindex('{'):stats.rindex('}')+1]);print(m)
norm=meter+':linear=true:measured_I='+m['input_i']+':measured_TP='+m['input_tp']+':measured_LRA='+m['input_lra']+':measured_thresh='+m['input_thresh']+':offset='+m['target_offset']
draft=sys.argv[1]=='draft'
sp.run(base+['-loglevel','error','-y','-i',str(d/('motion-draft.mp4' if draft else 'picture.mp4')),'-map','1:v','-map','0:a','-c:v','copy','-af',norm,'-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',str(d/('story-review.mp4' if draft else 'Half-Moustache.mp4'))],input=raw,check=True)

