import sys
sys.dont_write_bytecode=True
from taxi_asset import read_asset
taxi=read_asset()
import base64,io,subprocess,sys,json,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).parent.resolve()
kit=Path.home()/'Downloads/boris-3d/boris-3d/pack/engines/toon'

mode=sys.argv[1]
def gpu():
 subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
gpu()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer'])
 page=b.new_page()
 def serve(route):
  path=route.request.url.split('https://toon.local/')[-1]
  if path=='coronet.glb':return route.fulfill(body=taxi,content_type='model/gltf-binary')
  if not path:return route.fulfill(content_type='text/html',body=f'<link rel=icon href=data:,><script>window.__CZ_SETTINGS={{quality:{1 if mode in ("final","hero") else .5}}}</script><script type=module src="/scene.js"></script>')
  f=(root if path=='scene.js' else kit.parent/'lowpoly' if path.startswith('library/') else kit)/path
  if not f.is_file() or not (kit.parent in f.resolve().parents or f==root/'scene.js'):return route.abort()
  route.fulfill(path=f,**({'content_type':'text/javascript'} if path.endswith('.js') else {}))
 page.route('**/*',serve)
 page.on('requestfailed',lambda req:print('failed',req.url[:130]))
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.on('console',lambda m:errors.append(m.text[:1000]) if m.type=='error' else None)
 page.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
 page.goto('https://toon.local/')
 page.wait_for_function('!!window.frame',timeout=25000)
 print(page.evaluate('driver'),flush=True)

 if mode=='inspect':print(page.evaluate('window.info'));sys.exit()
 n=150
 probe=page.evaluate('n=>Array.from({length:n},(_,i)=>frame(i,false))',n)
 assert all(math.isfinite(v) for h,c,f in probe for v in h+sum(c,[]))
 assert probe[0][2]==0 and probe[-1][2]==1
 print('max shift',max(math.dist(a[0],b[0]) for a,b in zip(probe,probe[1:])))
 print('mechanism bounds',max(abs(x) for h,c,f in probe[52:] for v in c for x in v[:2]))
 assert mode=="test" or max(abs(x) for h,c,f in probe[52:] for v in c for x in v[:2])<.8
 if mode=='hero':
  raw=base64.b64decode(page.evaluate('frame(6)'))
  gpu()
  assert not errors,errors
  Image.open(io.BytesIO(raw)).crop((0,520,1080,1350)).save(root/'hero.jpg',quality=96)
  sys.exit()
 test=mode=='test'
 ids=[0,14,25,33,42,55,72,81,95,111,129,149] if test else range(n)
 w=252 if test else 135
 h=w*16//9;cols=4 if test else 6
 sheet=Image.new('RGB',(w*cols,h*(3 if test else 5)))
 if not test:
  cmd=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','h264_nvenc','-preset','p5','-cq','18','-b:v','0','-pix_fmt','yuv420p',str(root/(mode+'-picture.mp4'))]
  proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for j,i in enumerate(ids):
  data=base64.b64decode(page.evaluate('i=>frame(i)',i))
  assert not errors,errors
  if j in (2,80):gpu()
  if not test:proc.stdin.write(data)
  if test or i%5==0:
   k=j if test else i//5
   sheet.paste(Image.open(io.BytesIO(data)).resize((w,h)),(k%cols*w,k//cols*h))
 if not test:
  proc.stdin.close()
  assert proc.wait()==0
 assert not errors,errors
 sheet.save(root/(mode+'.jpg'),quality=94)
 b.close()
if not test:
 subprocess.run([sys.executable,str(root/'sound.py'),mode],check=True)
