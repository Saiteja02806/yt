import base64,subprocess,sys,io,os
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).parent)
dest=Path('../panic-lab')
def gpu():
    subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
def board(images,name,cols,labels):
    w,h=images[0].size
    out=Image.new('RGB',(cols*w,(h+32)*((len(images)+cols-1)//cols)),'#231c25')
    d=ImageDraw.Draw(out)
    for i,im in enumerate(images):
        x=i%cols*w
        y=i//cols*(h+32)
        out.paste(im,(x,y))
        d.text((x+10,y+h+6),labels[i],fill='#ffecc9',font_size=16)
    out.save(dest/(name+'.jpg'),quality=94)
gpu()
js=subprocess.check_output(['node','-e',"""require('esbuild').build({entryPoints:['src/village/BapuraoScreen.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))"""]).decode()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer','--disable-background-timer-throttling'])
    page=b.new_page(viewport={'width':1600,'height':1600})
    page.on('pageerror',lambda err:print(str(err)[:450],flush=True))
    page.set_content('<body style="margin:0"><div id="app"></div></body>')
    page.add_script_tag(content=js)
    def raw(id,t,w,h):
        return base64.b64decode(page.evaluate('a=>Promise.race([window.shot(...a),new Promise((_,fail)=>setTimeout(()=>fail("frame timeout"),15000))])',[id,t,w,h]))
    def still(*args):
        return Image.open(io.BytesIO(raw(*args))).convert('RGB')
    if sys.argv[1]=='art':
        cast=still('cast',0,1536,864)
        print(page.evaluate('window.device'),flush=True)
        assert '4050' in page.evaluate('window.device')
        cast.save(dest/'bapurao-cast-v2.jpg',quality=94)
        gpu()
        board([still(i,0,315,560) for i in range(8)],'bapurao-sets-v2',4,['01  Dry wells','02  Private well','03  Home','04  Work','05  First mark','06  Dig','07  Inside','08  Water'])
    if sys.argv[1]!='art':
        voice=Path(sys.argv[sys.argv.index('--voice')+1]) if '--voice' in sys.argv else None
        if voice:
            assert voice.is_file()
            page.evaluate('window.recorded=true')
        captions='--captions' in sys.argv
        assert not (voice and captions)
        page.evaluate("flag=>{window.captioned=flag;window.captionCount=0}",captions)
        if sys.argv[1]=='check':
            times=[.2,3.3,4.1,7.7,9.4,15.6,16.5,18.5,22.8,26,27.4,30,31.4,32.15,34.5,36.7,38.4,40.7,41.4,43.8,44.5,45.35,47.5,48.8]
            if voice:
                times=[.4,3,5.8,7.7,8.6,9.3,10,12,13.7,14.8,16.3,18.6,19.9,26,33.4,33.9,34,34.1,34.2,34.3,34.6,35,35.5,36.3,49.5,51,53.6,54.6,56.4,58.6]
            board([still('story',t,180,320) for t in times],'bapurao-check-vo-v6' if voice else 'bapurao-check-v3',6,list(map(str,times)))
            gpu()
        if sys.argv[1]=='video':
            fps=24
            w,h=720,1280
            video=dest/('bapurao-v3-captioned.mp4' if captions else 'bapurao-v3-clean.mp4')
            audio_args=['-an']
            frames=fps*49
            if voice:
                frames=1410
                video=dest/'bapurao-telugu-v6.mp4'
                audio_args=['-i',str(voice),'-map','0:v:0','-map','1:a:0','-af','volume=3.1dB,alimiter=limit=0.83:attack=5:release=70:level=false:latency=1','-c:a','aac','-b:a','160k']
            print('Checking device',flush=True)
            first=raw('story',0,w,h)
            assert '4050' in page.evaluate('window.device')
            print(page.evaluate('window.device'),flush=True)
            enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',str(fps),'-i','pipe:0',*audio_args,'-c:v','h264_nvenc','-gpu','0','-preset','p5','-b:v','1800k' if voice else '2240k','-maxrate','3M','-bufsize','4M','-pix_fmt','yuv420p','-movflags','+faststart',str(video)],stdin=subprocess.PIPE)
            try:
                for i in range(frames):
                    data=first if i==0 else raw('story',i/fps,w,h)
                    assert len(data)>3000,i
                    enc.stdin.write(data)
                    if i%240==24:
                        print('frame',i,flush=True)
                        gpu()
            finally:
                enc.stdin.close()
                assert enc.wait()==0
            count=page.evaluate('window.captionCount')
            print('Caption overlay draws:',count)
            assert count==(frames if captions else 0)
    b.close()
