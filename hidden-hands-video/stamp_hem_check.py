import cv2 as c,numpy as np,sys
from pathlib import Path
d=Path('../panic-lab/stamp-paper')
name=sys.argv[1]
cap=c.VideoCapture(str(d/(name+'.mp4')))
for i in range(201,219):
 if i==201:cap.set(1,i)
 ok,a=cap.read()
 a=c.resize(a,(720,1280))
 if i==201:out=[]
 b=a[736:1184,178:544]
 if i%2==1 or i in [210,212,214]:out.append(c.resize(b,(159,196)))
 if i>201:print(i,round(c.absdiff(prev,b).mean(),2))
 prev=b
c.imwrite(str(d/(name+'-beforeafter.jpg')),np.vstack([np.hstack(out[k:k+6]) for k in (0,6)]))
