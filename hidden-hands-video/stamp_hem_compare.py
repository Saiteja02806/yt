import cv2 as c, numpy as np,sys
from pathlib import Path
root=Path('../panic-lab/stamp-paper')
# Measure consecutive pixel changes across the same cuts at each resolution.
def scan(name):
 cap=c.VideoCapture(str(root/(name+'.mp4')))
 cases=[('farmer',170,250,(218,786,505,1080),210),('lender',889,992,(30,980,382,1240),929),('elder',1953,2006,(223,832,494,1090),1975)]
 results=[]
 for role,start,end,(x,y,X,Y),sample in cases:
  cap.set(1,start)
  data=[]
  for i in range(start,end):
   ok,f=cap.read();assert ok
   if f.shape[1]!=720:f=c.resize(f,(720,1280))
   data.append(f[y:Y,x:X].copy())
  diff=np.array([c.absdiff(a,b).mean() for a,b in zip(data,data[1:])])
  peak=start+1+diff.argmax()
  print(name,role,'peak',peak,round(diff.max(),2),'median',round(np.median(diff),2))
  results.append((data,peak-start))
 cap.release()
 return results
old=scan('Backdated-Stamp-Paper-Acting')
new=scan(sys.argv[1])
out=[]
for (a,i),(b,j) in zip(old,new):
 i=max(2,min(i,len(a)-3))
 for seq in (a,b):
  out.append(np.hstack([c.resize(seq[k],(162,154)) for k in range(i-2,i+3)]))
c.imwrite(str(root/(sys.argv[1]+'-hem-crops.jpg')),np.vstack(out),[1,94])
