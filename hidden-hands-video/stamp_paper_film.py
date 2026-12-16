"""Backdated Stamp Paper (నకిలీ తేదీ స్టాంప్ పేపర్) — RTX 4050 Renderer."""
from pathlib import Path
import base64, subprocess, io, os, sys
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
dest = Path('../panic-lab/stamp-paper')
dest.mkdir(parents=True, exist_ok=True)


def gpu():
    subprocess.run(
        ['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used', '--format=csv'],
        check=True,
    )


gpu()
mode = sys.argv[1] if len(sys.argv) > 1 else 'check'
js = subprocess.check_output(
    [
        'node',
        '-e',
        """require('esbuild').build({entryPoints:['src/stamp_paper/StampPaperFilm.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))""",
    ]
).decode()


def board(name, title, items, cols):
    w, h = items[0][1].size
    gap = 16
    rows = (len(items) + cols - 1) // cols
    out = Image.new('RGB', (cols * (w + gap) + gap, rows * (h + 62) + 96), '#201b25')
    d = ImageDraw.Draw(out)

    def label(x, y, s, size, color):
        d.text((x, y), s, font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', size), fill=color)

    label(gap, 20, 'THE BACKDATED STAMP PAPER  /  ' + title, 30, '#f3ca89')
    for i, (text, img) in enumerate(items):
        x = gap + (i % cols) * (w + gap)
        y = 82 + (i // cols) * (h + 62)
        out.paste(img, (x, y))
        label(x, y + h + 10, text, 21, '#f9eee2')
    out.save(dest / (name + '.jpg'), quality=94)


with sync_playwright() as p:
    b = p.chromium.launch(
        channel='chrome',
        headless=True,
        args=[
            '--enable-gpu',
            '--ignore-gpu-blocklist',
            '--force_high_performance_gpu',
            '--use-angle=d3d11',
            '--disable-software-rasterizer',
        ],
    )
    page = b.new_page(viewport={'width': 1600, 'height': 1600})
    page.on('pageerror', lambda e: print('PAGEERROR:', str(e)[:450]))
    page.set_content('<body style="margin:0"><div id="app"></div></body>')
    page.add_script_tag(content=js)

    w = 216 if mode == 'check' else 360 if mode in ('draft','details') else 720

    def shot(t, idx=0):
        driver, data = page.evaluate(
            "q=>Promise.race([window.frame(q),new Promise((_,f)=>setTimeout(()=>f('timeout'),15000))])",
            [t, w, w * 16 // 9],
        )
        assert '4050' in driver
        if idx == 0:
            print(driver)
            gpu()
        return base64.b64decode(data)

    if mode == 'details':
        a=[]
        for start,end in [(539,645),(1752,1860)]:
            for i in range(start,end):
                page.evaluate('q=>window.frame(q)',[i/24,w,w*16//9,True])
                frame=shot(i/24,i-start)
                if (i-start)%12==0:
                    a.append((str(i),Image.open(io.BytesIO(frame)).convert('RGB').resize((144,256))))
        board('detail-pass','CONTACTS',a,6)
    elif mode == 'check':
        times = [
            1.2, 4.5, 8.5, 11.2, 20.2,
            25.8, 29.5, 35.2, 40.5, 47.0,
            51.0, 56.5, 61.1, 62.5, 67.5,
            71.8, 75.0, 79.2, 82.4, 86.5,
        ]
        items = [
            (f'{t:.1f}s', Image.open(io.BytesIO(shot(t, i))).convert('RGB'))
            for i, t in enumerate(times)
        ]
        board('acting_revision', '20-SHOT PRE-RENDER CHECK (89.5s)', items, 5)
    else:
        total_frames = 2148  # 89.5s @ 24 fps
        out_file = dest / ('motion-review.mp4' if mode == 'draft' else 'Backdated-Stamp-Paper-Acting.mp4')
        import cv2
        base = cv2.VideoCapture(str(dest/'Backdated-Stamp-Paper-Acting.mp4')) if mode in ('hem','draft') else None
        if mode=='hem': out_file=dest/'Backdated-Stamp-Paper-Stable.mp4'
        if mode=='draft': out_file=dest/'hem-review.mp4'
        proc = subprocess.Popen(
            [
                'ffmpeg', '-loglevel', 'error', '-y',
                '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', '24', '-i', 'pipe:0',
                '-i',str(dest/'Backdated-Stamp-Paper.mp4'),'-map','0:v','-map','1:a','-c:a','copy','-c:v', 'h264_nvenc', '-gpu', '0', '-preset', 'p5',
                '-b:v', '510k' if w == 360 else '1080k', '-maxrate','1800k','-bufsize','3600k',
                '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out_file),
            ],
            stdin=subprocess.PIPE,
        )
        try:
            if mode=='draft':
                for start in range(0,total_frames,100):
                    page.evaluate("async k=>{for(let i=k;i<Math.min(k+100,2148);i++)await window.frame([i/24,360,640,true])}",start)
                print("Geometry checked",total_frames)
            for i in range(total_frames):
                t=i/24
                if base is not None and any(a<=t<b for a,b in [(3,7.05),(33.90,37),(62.92,64.7),(77.5,81.3)]):
                    if int(base.get(1))!=i: base.set(1,i)
                    ok,frame=base.read()
                    assert ok
                    if w==360: frame=cv2.resize(frame,(360,640),interpolation=cv2.INTER_AREA)
                    packet=cv2.imencode('.jpg',frame,[1,98])[1].tobytes()
                else:
                    packet=shot(t,i)
                proc.stdin.write(packet)
                if i % 250 == 0:
                    print(f'frame {i}/{total_frames}')
                    gpu()
        finally:
            proc.stdin.close()
        assert proc.wait() == 0

    gpu()
    b.close()
