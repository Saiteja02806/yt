"""Half Moustache design boards. No intermediate frame files."""
from pathlib import Path
import base64,subprocess,io,os
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).parent)
dest=Path('../panic-lab/half-moustache/film-v6')
dest.mkdir(exist_ok=True)
def gpu():
    subprocess.run(['nvidia-smi','--query-gpu=name,utilization.gpu,memory.used','--format=csv'],check=True)
gpu()
js=subprocess.check_output(['node','-e',"""require('esbuild').build({entryPoints:['src/village/HalfMoustacheReview.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))"""]).decode()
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
    def shot(view,role='landlord',state='half',angle=0,w=420,h=600):
        renderer,data=page.evaluate("q=>Promise.race([window.shot(q),new Promise((_,fail)=>setTimeout(()=>fail('frame timeout'),15000))])",locals())
        assert '4050' in renderer
        print(view,role,state,angle,renderer[:56])
        image=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
        assert image.size==(w,h),(view,image.size)
        return image
    roles=page.evaluate('window.roles')
    board('profile','TORSO   /   V5 ABOVE, V6 BELOW',[(label,shot(view,angle=a,w=420,h=470)) for view in ['oldshape','shape'] for label,a in [('FRONT',0),('THREE QUARTER',49),('PROFILE',90)]],3)
    board('sides','SIDE VIEW   /   V5 ABOVE, V6 BELOW',[(r.upper(),shot(view,r,angle=90,w=268,h=440)) for view in ['oldshape','shape'] for r in roles],6)
    board('cast','CAST',[(role.upper(),shot('portrait',role,angle=(-9 if i%2 else 10))) for i,role in enumerate(roles)],3)
    gpu()
    board('moustache','THE REVEAL',[(s.upper(),shot('detail',state=s,w=560,h=560)) for s in ['full','half','clean']],3)
    board('locations','LOCATIONS',[(label,shot(view,w=608,h=608)) for label,view in zip(['MANSION','FARMLAND','BUILDING SITE','BARBER COURTYARD','WEDDING MANDAPAM','MIRROR REVEAL'],page.evaluate('window.sets')+['reveal'])],3)
    gpu()
    board('craft','HANDS AND CLOTHING',[(label,shot(view,role,w=480,h=480)) for label,view,role in [
        ('CASE GRIP','grip','barber'),('INDEX GESTURE','gesture','barber'),('CHECKED TOWEL','tailoring','barber'),
        ('FIELD SANDALS','sandals','farmer'),('WEDDING SHOES','sandals','groom'),('PAY TABLE','wages','landlord')]],3)
    for view,slug,title in [('costume','clothing','WARDROBE'),('sandals','footwear','LEGS AND FOOTWEAR')]:
        board(slug,title,[(r.upper(),shot(view,r,w=464,h=498)) for r in roles],3)
    gpu()
    board('hands','HAND POSES',[(s,shot(v,r,w=540,h=468)) for s,v,r in [
        ('CASE GRIP','handle','barber'),('POINTING','knuckles','barber'),('RAISED PALM','palm','landlord'),('ASKING FOR PAY','open','farmer')]],2)
    board('turns','ROTATION',[(r.upper()+'   '+str(yaw),shot('portrait',r,angle=yaw,w=225,h=325)) for r in roles for yaw in range(0,360,60)],6)
    shot('reveal',w=720,h=1280).save(dest/'mirror.jpg',quality=96)
    gpu()
    b.close()
