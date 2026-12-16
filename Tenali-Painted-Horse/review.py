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
 def shot(k):
  page.goto('http://localhost/index.html?'+k)
  driver=page.evaluate('window.driver')
  assert driver and '4050' in driver,driver
  if k=='cast':print(driver);gpu()
  img=Image.open(io.BytesIO(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.97).split(',')[1]"))))
  img.save(root/(k+'.jpg'),quality=96)
  return img
 def sheet(name,keys,labels,w,h,cols):
  out=Image.new('RGB',((w+14)*cols+14,(h+66)*(len(keys)//cols)+14),'#142931')
  draw=ImageDraw.Draw(out)
  font=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',23)
  for i,k in enumerate(keys):
   x=14+i%cols*(w+14);y=14+i//cols*(h+66)
   out.paste(shot(k).resize((w,h),Image.Resampling.LANCZOS),(x,y))
   draw.text((x+4,y+h+10),labels[i],font=font,fill='#ffd997')
  out.save(root/(name+'.jpg'),quality=95)
 shot('cast')
 shot('daily')
 shot('villagers')
 sheet('Everyday',['day'+str(i) for i in range(5)],['Tenali','Krishnadevaraya','Painter','Minister','Poet'],320,416,5)
 sheet('VillagerPortraits',['day'+str(i) for i in range(5,10)],['Farmer','Flower seller','Potter','Grandmother','Boy'],320,416,5)
 sheet('Characters','01234',['Tenali Raman','Krishnadevaraya','Village painter','Minister','Court poet'],320,416,5)
 sheet('Scenes',['court','workshop','arrival','challenge','courtiers','covered','reveal','reward'],['01   Royal audience hall','02   Painting workshop','03   The artist presents his work','04   Tenali makes a wager','05   Laughter at court','06   One month later','07   The unseen horse','08   The king rewards Tenali'],720,405,2)
 sheet('Paintings',['village','tail'],['The village','The horse beyond the frame'],640,480,2)
 gpu();b.close()
