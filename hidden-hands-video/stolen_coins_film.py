"""Stolen Coin Pouch (అద్దం పట్టిన దొంగ) — RTX 4050 Film Renderer. Zero temp PNGs."""
from pathlib import Path
import base64, subprocess, io, os, sys
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
dest = Path('../panic-lab/stolen-coins')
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
        """require('esbuild').build({entryPoints:['src/village/StolenCoinsFilm.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))""",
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

    label(gap, 20, 'THE STOLEN COIN POUCH  /  ' + title, 30, '#f3ca89')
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

    w = 216 if mode == 'check' else 360 if mode == 'draft' else 720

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

    if mode == 'check':
        # 30 keyframes covering every single one of the 18 shots + transitions!
        times = [
            0.5, 2.5, 4.8, 6.8, 9.2,
            12.4, 15.0, 17.5, 20.5, 24.2,
            27.2, 30.0, 32.5, 35.5, 37.8,
            39.8, 41.8, 44.5, 46.2, 47.8,
            49.0, 50.6, 52.2, 54.0, 55.6,
            57.8, 60.5, 62.0, 63.8, 65.8,
        ]
        items = [
            (f'{t:.1f}s', Image.open(io.BytesIO(shot(t, i))).convert('RGB'))
            for i, t in enumerate(times)
        ]
        board('acting_check', '30-FRAME PRE-RENDER CHECK (66.5s)', items, 5)
    else:
        total_frames = 1596  # 66.5s @ 24 fps
        out_file = dest / ('motion-draft.mp4' if mode == 'draft' else 'picture.mp4')
        proc = subprocess.Popen(
            [
                'ffmpeg', '-loglevel', 'error', '-y',
                '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', '24', '-i', 'pipe:0',
                '-an', '-c:v', 'h264_nvenc', '-gpu', '0', '-preset', 'p5',
                '-b:v', '1500k' if w == 360 else '3200k',
                '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out_file),
            ],
            stdin=subprocess.PIPE,
        )
        try:
            for i in range(total_frames):
                proc.stdin.write(shot(i / 24.0, i))
                if i % 200 == 0:
                    print(f'frame {i}/{total_frames}')
                    gpu()
        finally:
            proc.stdin.close()
        assert proc.wait() == 0

    gpu()
    b.close()
