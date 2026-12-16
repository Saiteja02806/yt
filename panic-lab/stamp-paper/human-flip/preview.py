import base64,io,subprocess,sys,json,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).parent.resolve()
kit=Path.home()/'Downloads/boris-3d/boris-3d/pack/engines/toon'
movie=root.parent/'Backdated-Stamp-Paper-Stable.mp4'
mode=sys.argv[1]
def gpu():
 subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
gpu()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer'])
 page=b.new_page()
 def serve(route):
  path=route.request.url.split('https://toon.local/')[-1]
  if not path:return route.fulfill(content_type='text/html',body=f'<link rel=icon href=data:,><script>window.__CZ_SETTINGS={{quality:{1 if mode=="final" else .5}}}</script><script type=module src="/flip.js"></script>')
  f=(root if path=='flip.js' else kit.parent/'lowpoly' if path.startswith('library/') else kit)/path
  if not f.is_file() or not (kit.parent in f.resolve().parents or f==root/'flip.js'):return route.abort()
  route.fulfill(path=f,**({'content_type':'text/javascript'} if path.endswith('.js') else {}))
 page.route('**/*',serve)
 page.on('requestfailed',lambda req:print('failed',req.url[:130]))
 page.on('pageerror',lambda e:print(e.stack,flush=True))
 page.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
 page.goto('https://toon.local/')
 page.wait_for_function('!!window.frame',timeout=12000)
 print(page.evaluate('driver'),flush=True)

 n=161
 probe=page.evaluate('n=>Array.from({length:n},(_,i)=>frame(i,false))',n)
 print('head max delta',max(math.dist(a[0],b[0]) for a,b in zip(probe,probe[1:])), 'paper bounds', [max(abs(v[k]) for _,corners,_,_ in probe for v in corners) for k in [0,1]],flush=True)
 assert all(math.isfinite(v) for h,c,f,_ in probe for v in h+sum(c,[]))
 print("max reach",max(max(q[3]) for q in probe))
 assert max(max(q[3]) for q in probe)<.489
 assert mode=="test" or all(abs(v[k])<.95 for _,corners,_,_ in probe for v in corners for k in [0,1])
 assert probe[0][2]==0 and probe[-1][2]==1
 test=mode=='test'
 ids=[0,27,68,83,90,94,99,109,121,147,155] if test else list(range(n))
 w=324 if test else 144
 cols=4 if test else 7
 h=w*16//9
 sheet=Image.new('RGB',(cols*w,3*h if test else 4*h))
 if not test:
  cmd=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-ss','53.166667','-t','6.708333','-i',str(movie),'-map','0:v','-map','1:a','-c:v','h264_nvenc','-preset','p5','-cq','17','-b:v','0','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-af','volume=3.5dB,afade=t=in:d=0.04,afade=t=out:st=6.605:d=0.1','-movflags','+faststart',str(root/(mode+'.mp4'))]
  proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for j,i in enumerate(ids):
  data=base64.b64decode(page.evaluate('i=>frame(i)',i))
  if j==2 or j==80:gpu()
  if not test:proc.stdin.write(data)
  if test or i%6==0 or i==160:
   k=j if test else (i+5)//6
   sheet.paste(Image.open(io.BytesIO(data)).resize((w,h)),(k%cols*w,k//cols*h))
 if not test:
  proc.stdin.close()
  assert proc.wait()==0
 sheet.save(root/(mode+'.jpg'),quality=94)
 b.close()
