from pathlib import Path
import cv2 as c,numpy as np,sys,subprocess as sp,json
d=Path('../panic-lab/stamp-paper')
name=sys.argv[1]
cap=c.VideoCapture(str(d/(name+'.mp4')))
cues=json.loads(Path('src/stamp_paper/speech.json').read_text())
shots=[0,3,7.05,10.45,12.25,18.88,22.42,26.85,33.90,37,45.15,49.40,53.15,58.05,62.92,64.70,67.39,70.85,73,77.5,81.3,83.6,89.50]
small=[]; lips=[]; poses=[];diff=[];prev=None
for i in range(2148):
 ok,a=cap.read();assert ok,i
 z=c.resize(a,(90,160),interpolation=c.INTER_AREA)
 if i%12==6:small.append(z)
 if i in [round(t*24) for t in (19.4,20.2,23.9,24.8,25.55,26.6,37.45,42.2,47,49,53.2,55,57.35,58,60.75,63.8,65.5,68.6,71.75,74.9,77,81.9,82.6,86.8)]:
  poses.append(c.resize(a,(153,272),interpolation=c.INTER_AREA))
 if prev is not None:diff.append(float(c.absdiff(z,prev).mean()))
 prev=z
 if any(start<=i<start+10 for start in [465,963,1138,1465,1630]):
  b=c.resize(a,(360,640),interpolation=c.INTER_AREA)
  x,y=(175,314) if i<500 else (110,315) if i<1000 else (180,297) if i<1200 else (169,317)
  crop=b[y-90:y+66,x-65:x+65].copy()
  c.putText(crop,cues[i],(4,148),0,.45,(40,255,255),1,c.LINE_AA)
  lips.append(crop)
assert not cap.read()[0]
def sheet(arr,k,n):
 while len(arr)%k:arr.append(np.zeros_like(arr[-1]))
 c.imwrite(str(d/(name+'-'+n+'.jpg')),np.vstack([np.hstack(arr[i:i+k]) for i in range(0,len(arr),k)]),[1,94])
sheet(poses,6,'poses');sheet(lips,10,'lips');sheet(small,15,'sheet')
print('per shot median change', [round(float(np.median(diff[int(24*x)+1:int(y*24)-1])),2) for x,y in zip(shots,shots[1:])])
def audio(f):
 return sp.check_output(['ffmpeg','-v','error','-i',str(d/(f+'.mp4')),'-map','0:a','-c:a','copy','-f','adts','-'])
assert audio(name)==audio('Backdated-Stamp-Paper')
print('Identical AAC, all frames decoded')
