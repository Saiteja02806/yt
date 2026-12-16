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
 files={k:(root/k).read_bytes() for k in ['index.html','cast.js','three.module.min.js']}
 def serve(route):
  k=route.request.url.split('?')[0].split('/')[-1]
  if k in files:route.fulfill(body=files[k],content_type='text/html' if k.endswith('html') else 'text/javascript')
  else:route.abort()
 page.route('**/*',serve)
 page.on('pageerror',lambda e:print(e))
 import sys
 names=['young','senior','police','student','courier','doctor']
 def load(key):
  page.goto('http://localhost/index.html?'+key+'#manual')
  driver=page.evaluate('window.driver')
  assert driver and '4050' in driver,driver
  if key=='cast':print(driver);gpu()
 def capture(t,angle=0):
  return base64.b64decode(page.evaluate("""a=>{cast.draw(...a);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]}""",[t,angle]))
 load('cast')
 print(page.evaluate("""()=>{let checks=0;for(const fn of cast.players){
  let prev
  for(let i=0;i<=360;i++){
   const now=fn(i/60)
   now.forEach(([s,y,z,reach],j)=>{
    if(!Number.isFinite(y+z+reach)||reach>.6311)throw Error('bad reach')
    if(prev&&y<1e-7&&prev[j][1]<1e-7){if(Math.abs(z-prev[j][2])>.00001)throw Error('slide');checks++}
   })
   prev=now.slice()
  }
 }return checks}"""))
 (root/'Lineup.jpg').write_bytes(capture(4.53))
 out=Image.new('RGB',(1200,1140),'#152032');d=ImageDraw.Draw(out)
 turns=Image.new('RGB',(6*240,3*320),'#152032')
 for i,key in enumerate(names):
  load(key)
  data=capture(3.79 if i!=1 else 3.46)
  (root/(key+'.jpg')).write_bytes(data)
  x=i%3*400;y=i//3*570
  out.paste(Image.open(io.BytesIO(data)).resize((384,512)),(x+8,y+8))
  d.text((x+21,y+527),['Young man','Older man','Police officer','Student','Delivery rider','Doctor'][i],font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',24),fill='#ffdd98')
  for j,a in enumerate([0,1.77,3.33]):
   turns.paste(Image.open(io.BytesIO(capture(1.42,a))).resize((240,320)),(i*240,j*320))
 out.save(root/'Characters.jpg',quality=95)
 turns.save(root/'Turnaround.jpg',quality=93)
 if '--preview' in sys.argv:
  ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','h264_nvenc','-b:v','3500k','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'Everyday.mp4')],stdin=subprocess.PIPE)
  try:
   for key in ['street','work']:
    load(key)
    for f in range(144):
     ff.stdin.write(capture(f/24))
     if f==58:gpu()
  finally:
   ff.stdin.close();assert ff.wait()==0
 gpu();b.close()
