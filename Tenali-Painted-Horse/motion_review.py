from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,io,base64
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parent
def gpu():subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
gpu()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer'])
 page=b.new_page()
 files={k:(root/k).read_bytes() for k in ['index.html','story.js','three.module.min.js']}
 def serve(route):
  k=route.request.url.split('?')[0].split('/')[-1]
  if k in files:route.fulfill(body=files[k],content_type='text/html' if k.endswith('html') else 'text/javascript')
  else:route.abort()
 page.route('**/*',serve)
 page.on('pageerror',lambda e:print(e))
 import sys
 groups=['walk','walk-daily','walk-village']
 def load(k):
  page.goto('http://localhost/index.html?'+k.replace('/detail','#detail-')+'#manual')
  driver=page.evaluate('window.driver')
  assert driver and '4050' in driver,driver
  if k=='walk':print(driver);gpu()
 def grab(t):
  return base64.b64decode(page.evaluate("""t=>{motion.draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]}""",t))
 board=Image.new('RGB',(1920,6*270))
 for row,k in enumerate(groups):
  load(k)
  print(k,page.evaluate("""()=>{let prev,slide=0,n=0;for(let f=0;f<=360;f++){
    const p=motion.frames(f/60)
    p.forEach((a,i)=>a.forEach(([s,y,z,r],j)=>{
      if(!Number.isFinite(y+z+r)||r>.6311||y<0)throw Error('invalid chain '+i)
      if(prev&&prev[i][j][1]<1e-7&&y<1e-7){slide=Math.max(slide,Math.abs(prev[i][j][2]-z));n++}
    }));prev=p
   }if(slide>1e-5)throw Error('sliding '+slide);return {slide,n}}"""))
  for j,t in enumerate([0,.65,1.32,2.13,2.91,3.41,3.98,5.46]):
   board.paste(Image.open(io.BytesIO(grab(t))).resize((480,270)),(j%4*480,(row*2+j//4)*270))
 board.save(root/'MotionChecks.jpg',quality=94)
 if '--all' in sys.argv:
  portraits=Image.new('RGB',(5*384,3*216))
  for i in range(15):
   load('move'+str(i))
   portraits.paste(Image.open(io.BytesIO(grab(3.84))).resize((384,216)),(i%5*384,i//5*216))
  portraits.save(root/'Poses.jpg',quality=93)
 if '--preview' in sys.argv:
  enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','h264_nvenc','-preset','p5','-b:v','3300k','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'Motion.mp4')],stdin=subprocess.PIPE)
  try:
   for k in groups+['move0/detail','move12/detail']:
    load(k)
    detail=k.endswith('/detail')
    for f in range(72 if detail else 144):
     enc.stdin.write(grab(f/24+(2.28 if detail else 0)))
     if f==50:gpu()
  finally:
   enc.stdin.close()
   assert enc.wait()==0
 gpu();b.close()
