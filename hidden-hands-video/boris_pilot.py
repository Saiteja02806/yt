import zipfile,json,re
from pathlib import Path
exec(Path(__file__).with_name('bapurao_preview.py').read_text(encoding='utf-8-sig').split('js=subprocess')[0])
z=zipfile.ZipFile('C:/Users/chund/Downloads/boris-3d.zip')
base='boris-3d/pack/engines/toon/lib/'
mods={n:z.read(base+n+'.js').decode() for n in 'core anim rig cast geo faces'.split()}
mods['core']=mods['core'].replace('../vendor/three.module.js','three')
mods['faces']=mods['faces'].replace("new URL('./faces/', import.meta.url).href","'https://pilot.invalid/faces/'")
assert not any(re.search(r'\beval\(|new Function\(|XMLHttpRequest|WebSocket',s) for s in mods.values())
screen=Path('src/village/BapuraoScreen.tsx').read_text(encoding='utf-8-sig')
mods['screen']="import {Pilot} from './BorisPilot';"+screen.replace('<Story t={t} voiceTime={voiceTime}/>','<Pilot t={voiceTime}/>')
js=subprocess.check_output(['node','-e',"""const data=JSON.parse(require('fs').readFileSync(0,'utf8')),path=require('path');
require('esbuild').build({stdin:{contents:data.screen,loader:'tsx',resolveDir:path.resolve('src/village')},plugins:[{name:'boris',setup(b){
b.onResolve({filter:/^boris:/},a=>({path:a.path.slice(6),namespace:'zip'}))
b.onResolve({filter:/^\\.\\//,namespace:'zip'},a=>({path:path.basename(a.path,'.js'),namespace:'zip'}))
b.onLoad({filter:/.*/,namespace:'zip'},a=>({contents:data[a.path],resolveDir:process.cwd()}))
}}],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))"""],input=json.dumps(mods).encode()).decode()
voice=next(Path('C:/Users/chund/Downloads').glob('ElevenLabs_2026-12-12T13_12_27*.mp3'))
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--use-angle=d3d11','--disable-software-rasterizer'])
 page=b.new_page(viewport={'width':1200,'height':2000})
 def serve(route):
    u=route.request.url
    if not u.startswith('https://pilot.invalid/faces/'):return route.abort()
    file=u.split('/faces/')[1]
    data=z.read(base+'faces/'+file)
    if file=='index.json':
        lib=json.loads(data);lib['families']={'classic':lib['families']['classic']};lib['extras']={}
        data=json.dumps(lib).encode()
    route.fulfill(body=data,content_type='application/json' if file.endswith('json') else 'image/png',headers={'Access-Control-Allow-Origin':'*'})
 page.route('**/*',serve)
 page.on('pageerror',lambda e:print(str(e)[:450]))
 page.on('console',lambda m: print(m.text[:220]) if m.type in ['warning','error'] else None)
 page.set_content('<body style="margin:0"><div id="app"></div></body>')
 page.add_script_tag(content=js)
 page.evaluate('window.recorded=true;window.readyB')
 def frame(t,w):
    return base64.b64decode(page.evaluate("a=>Promise.race([window.shot('story',...a),new Promise((_,f)=>setTimeout(()=>f('timeout'),8000))])",[t,w,w*16//9]))
 frame(0,180)
 print(page.evaluate('window.device'))
 assert '4050' in page.evaluate('window.device')
 gpu()
 if sys.argv[1]=='check':
    times=[0,.3,.53,.7,1.1,1.7,2.6,3.2,3.9,4.9,5.5,6.6,7.4,8.3,9.1,10.4,11.8,12.8,13.6,14.3,14.9]
    board([Image.open(io.BytesIO(frame(t,216))).convert('RGB') for t in times],'boris-poses',7,list(map(str,times)))
 else:
    draft=sys.argv[1]=='draft'
    w=360 if draft else 720
    out=dest/('boris-motion.mp4' if draft else 'Bapurao-Boris-15s.mp4')
    cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-i',str(voice),'-t','15','-c:v','h264_nvenc','-gpu','0','-b:v','1600k' if draft else '4500k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(out)]
    enc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    for i in range(450):
        enc.stdin.write(frame(i/30,w))
        if i%150==0:print(i);gpu()
    enc.stdin.close();assert enc.wait()==0
    print(out)
 b.close()
