import numpy as np,sys,subprocess
from scipy.signal import butter,sosfilt
from pathlib import Path
root=Path(__file__).parent
m=sys.argv[1]
rate=48000
t=np.arange(rate*5)/rate
rng=np.random.default_rng(5)
def noise(a,b):
 x=sosfilt(butter(3,[a,b],btype='band',fs=rate,output='sos'),rng.normal(size=t.shape))
 return x/np.std(x)
def bell(a,w):return np.exp(-((t-a)/w)**2)
def ramp(a,b):
 x=np.clip((t-a)/(b-a),0,1)
 return x*x*(3-2*x)
def hit(a,f,k):
 x=np.maximum(0,t-a)
 return np.sin(6.283185*f*x)*np.exp(-k*x)
def sweep(a):
 return (.34*noise(100,530)+.12*noise(900,4200))*bell(a,.22)
motor=np.sin(6.283185*(105*t-12*t*t+1.1*np.sin(t*4)))
y=(.19*motor+.2*noise(75,360)+.083*noise(1100,4200))*(bell(.55,.53)+.7*bell(4.58,.45))
y+=sweep(1.18)+sweep(4.1)
for a,f in [(1.57,480),(1.78,720),(2.07,370),(2.23,415),(2.37,480),(2.49,660)]:
 y+=.53*hit(a,f,21)+.26*hit(a,f*2.7,33)+noise(1700,7000)*bell(a,.008)*.14
y+=.41*hit(2.44,98,10)
water=(.26*noise(150,840)+.16*noise(950,3400)+.08*noise(4200,9100))
y+=water*ramp(2.37,2.95)*(1-.78*ramp(3.72,4.47))*(.94+.06*np.sin(24*t))
for a in (2.76,2.94,3.2,3.26,3.57,3.68,3.78):
 x=np.maximum(0,t-a)
 y+=.155*np.sin(6.283*(rng.uniform(450,990)*x+1500*x*x))*np.exp(-29*x)
y+=.33*hit(4.38,880,10)+.24*hit(4.38,1320,13)
y=np.tanh(y*1.6)*ramp(0,.027)*(1-ramp(4.88,5))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/(m+'-picture.mp4')),'-f','f32le','-ar','48000','-ac','1','-i','pipe:0','-c:v','copy','-af','loudnorm=I=-14.4:LRA=7:TP=-1.8','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',str(root/(m+'.mp4'))],input=y.astype('<f4').tobytes(),check=True)
