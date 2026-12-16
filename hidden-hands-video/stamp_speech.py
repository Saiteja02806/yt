import numpy as np,subprocess as sp,json
from pathlib import Path
root=Path(__file__).resolve().parent
lines=[
(19.19,21.42,'M','dab bu li va gaa ne ee kaa gi tam chim pes taa'),
(37.11,37.95,'M','ai del la kri tam'),
(38.24,41.23,'M','ren du ve la i ra vai o ka tlo ee na naa dag ga ra lak sha tee su kun naa du'),
(41.68,43.33,'M','vad dee to ren du lak sha lu kat taa li'),
(43.65,44.92,'M','le dan te po lam naa di'),
(46.69,49.16,'F','ne nu ve li mud ra ve sin di moo du ne la la kri ta may ya'),
(59.91,60.23,'D','ay ya'),
(60.59,62.87,'D','staamp ven dar ee pe par am mi na te dee choo dan di'),
(63.24,64.46,'D','ren du ve la i ra vai aa ru'),
(64.95,67.24,'D','ren du ve la i ra vai aa ru lo am mi na kaa gi tam mee da'),
(67.53,70.60,'D','maa naa nna ren du ve la i ra vai o ka tlo ve li mud ra e la ve saa du')]
def track():
 x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(root/'../panic-lab/stamp-paper/vo_raw.mp3'),'-ac','1','-ar','24000','-f','f32le','-']),np.float32)
 x=np.pad(x,(0,2148000-len(x)))
 out=['']*2148
 for a,b,role,words in lines:
  w=words.split()
  times=np.linspace(a,b,len(w)+1)
  for k in range(1,len(w)):
   c=times[k];g=np.arange(c-.054,c+.055,.005)
   times[k]=min(g,key=lambda t: np.sqrt(np.mean(x[int(t*24000)-216:int(t*24000)+216]**2))+.034*((t-c)/.054)**2)
  for i in range(round(a*24),round(b*24)):
   t=(i+.5)/24;j=max(0,min(len(w)-1,np.searchsorted(times,t)-1))
   s=w[j];segment=x[i*1000:(i+1)*1000]
   e=np.sqrt(np.mean(segment**2))
   vowel=next((ch for ch in s if ch in 'aeiou'),'a')
   lip='seal' if e<.016 or (s.startswith(('p','b','m')) and t-times[j]<.038) else 'small' if e<.05 else 'round' if vowel in 'ou' else 'wide' if vowel in 'ie' else 'open' if e>.115 else 'mid'
   # Narrow the jaw at a syllable transition, even during continuous voicing.
   edge=min(t-times[j],times[j+1]-t)
   if edge<.018 and lip!='seal':lip='small' if e<.11 or lip!='open' else 'mid'
   out[i]=role+lip
 return out
if __name__=='__main__':
 a=track()
 print({k:sum(v.startswith(k) for v in a) for k in 'MFD'})
 (root/'src/stamp_paper/speech.json').write_text(json.dumps(a,separators=(',',':')))
