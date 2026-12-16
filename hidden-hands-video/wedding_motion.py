"""Half Moustache design boards. No intermediate frame files."""
from pathlib import Path
import base64,subprocess,io,os
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).parent)
dest=Path('../panic-lab/half-moustache/v5')
dest.mkdir(exist_ok=True)
def gpu():
    subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
gpu()
js=subprocess.check_output(['node','-e',"""require('esbuild').build({entryPoints:['src/village/WeddingActing.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))"""]).decode()
def board(name,title,items,cols):
    w,h=items[0][1].size
    gap=18;rows=(len(items)+cols-1)//cols
    out=Image.new('RGB',(cols*(w+gap)+gap,rows*(h+67)+104),'#201b25')
    d=ImageDraw.Draw(out)
    def label(x,y,s,size,color):
        d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size),fill=color)
    label(gap,21,'HALF A MOUSTACHE    /    '+title,31,'#f3ca89')
    for i,(text,img) in enumerate(items):
        x=gap+(i%cols)*(w+gap);y=86+(i//cols)*(h+67)
        out.paste(img,(x,y))
        label(x,y+h+11,text,24,'#f9eee2')
    out.save(dest/(name+'.jpg'),quality=95)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer'])
    page=b.new_page(viewport={'width':1600,'height':1600})
    page.on('pageerror',lambda e:print(str(e)[:450]))
    page.set_content('<body style="margin:0"><div id="app"></div></body>')
    page.add_script_tag(content=js)
    import sys,math
    mode=sys.argv[1]
    w=216 if mode=='check' else 360 if mode=='draft' else 720
    last=None
    def shot(t):
        global last
        driver,data,hand=page.evaluate("q=>Promise.race([window.frame(q),new Promise((_,f)=>setTimeout(()=>f('timeout'),12000))])",[t,w,w*16//9])
        assert '4050' in driver
        if not t:print(driver);gpu()
        if hand:assert hand[1]>.26 and all(math.isfinite(x) for x in hand)
        if mode!='check' and last and hand and abs(t-5.5)>.01:assert math.dist(last,hand)<.06,(t,hand,last)
        last=hand
        return base64.b64decode(data)
    if mode=='check':
        times=[0,.56,1.42,2.52,2.97,3.47,4.21,4.95,5.64,6.91,7.48,8.13,9.02,9.59,10.6,11.6,12.03,12.78,13.41,13.94]
        board('acting','MOVEMENT',[(str(t),Image.open(io.BytesIO(shot(t))).convert('RGB')) for t in times],5)
    else:
        file=dest/('motion-draft.mp4' if mode=='draft' else 'Half-Moustache-Motion.mp4')
        proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-an','-c:v','h264_nvenc','-gpu','0','-preset','p5','-b:v','1500k' if w==360 else '5100k','-pix_fmt','yuv420p','-movflags','+faststart',str(file)],stdin=subprocess.PIPE)
        try:
            for i in range(420):
                proc.stdin.write(shot(i/30))
                if i%105==0:print(i);gpu()
        finally:proc.stdin.close()
        assert proc.wait()==0
    gpu()
    b.close()
