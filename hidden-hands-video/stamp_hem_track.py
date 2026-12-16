from pathlib import Path
import cv2 as c,numpy as np,sys
d=Path('../panic-lab/stamp-paper')
def shifts(name):
 cap=c.VideoCapture(str(d/(name+'.mp4')))
 result=[]
 for role,i,x,y in [('farmer',210,355,1040),('moneylender',958,182,1146),('elder',1990,356,1010)]:
  cap.set(1,i-6)
  frames=[]
  for j in range(12):
   ok,frame=cap.read();assert ok
   frames.append(c.cvtColor(c.resize(frame,(720,1280)),c.COLOR_BGR2GRAY))
  jumps=[]
  for a,b in zip(frames,frames[1:]):
   crop=a[y-52:y+52,x-68:x+68]
   area=b[y-102:y+102,x-84:x+84]
   _,score,_,(dx,dy)=c.minMaxLoc(c.matchTemplate(area,crop,c.TM_CCOEFF_NORMED))
   assert score>.88,(role,score)
   jumps.append(dy-50)
  result.append(abs(jumps[5]))
  print(role,i,'vertical step sequence',jumps)
 cap.release()
 return result
before=shifts('Backdated-Stamp-Paper-Acting')
after=shifts(sys.argv[1])
print(before,after)
assert min(before)>6 and max(after)<=4
