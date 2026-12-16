from stamp_speech import track,root,lines
import json, itertools,numpy as np, subprocess as sp
speech=json.loads((root/'src/stamp_paper/speech.json').read_text())
assert speech==track() and len(speech)==2148
for a,b,role,_ in lines:
 chunk=speech[round(a*24):round(b*24)]
 assert all(x.startswith(role) for x in chunk)
 assert len(set(chunk))>=2
 print(a,role,len(chunk),len(set(chunk)),max(len(list(g)) for _,g in itertools.groupby(chunk)))
assert sum(bool(x) for x in speech)==sum(round(b*24)-round(a*24) for a,b,_,_ in lines)
assert all(speech[i]=='' for i in range(2148) if 0<=i/24<19.15 or 70.65<=i/24)
def audio(file):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(root/'../panic-lab/stamp-paper'/file),'-vn','-ac','1','-ar','24000','-f','f32le','-']),np.float32)
x=audio('vo_raw.mp3')
y=audio('Backdated-Stamp-Paper.mp4')
from scipy.signal import correlate
for s in [19,37,46,60,65]:
 k=s*24000;v=x[k:k+48000];w=y[k:k+48000]
 lag=np.argmax(correlate(w,v))-len(v)+1
 print('seconds',s,'mix offset samples',lag)
 assert abs(lag)<120
