"""Backdated Stamp Paper (నకిలీ తేదీ స్టాంప్ పేపర్) — Cast & Village Set Boards on RTX 4050."""
from pathlib import Path
import base64, subprocess, io, os
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
dest = Path('../panic-lab/stamp-paper/boards')
dest.mkdir(parents=True, exist_ok=True)


def gpu():
    subprocess.run(
        ['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used', '--format=csv'],
        check=True,
    )


gpu()
js = subprocess.check_output(
    [
        'node',
        '-e',
        """require('esbuild').build({entryPoints:['src/stamp_paper/StampBoards.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))""",
    ]
).decode()


def board(name, title, items, cols):
    w, h = items[0][1].size
    gap = 18
    rows = (len(items) + cols - 1) // cols
    out = Image.new('RGB', (cols * (w + gap) + gap, rows * (h + 66) + 100), '#201b25')
    d = ImageDraw.Draw(out)

    def label(x, y, s, size, color):
        d.text((x, y), s, font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', size), fill=color)

    label(gap, 22, 'THE BACKDATED STAMP PAPER   /   ' + title, 30, '#f3ca89')
    for i, (text, img) in enumerate(items):
        x = gap + (i % cols) * (w + gap)
        y = 84 + (i // cols) * (h + 66)
        out.paste(img, (x, y))
        label(x, y + h + 11, text, 21, '#f9eee2')
    out.save(dest / (name + '.jpg'), quality=95)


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

    def snap(q, first=False):
        driver, data = page.evaluate("q=>window.shot(q)", q)
        assert '4050' in driver
        if first:
            print(driver)
            gpu()
        return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')

    cast_shots = [
        ("FARMER'S DAUGHTER (FRONT · HERO)", {'view': 'portrait', 'role': 'daughter', 'angle': 0, 'face': 'determined', 'armL': 'hips', 'armR': 'point', 'propR': 'stamp_back', 'w': 420, 'h': 620}),
        ("DAUGHTER (BACK · BRAID & RIBBON)", {'view': 'portrait', 'role': 'daughter', 'angle': 155, 'face': 'calm', 'armL': 'hips', 'armR': 'rest', 'w': 420, 'h': 620}),
        ('MONEYLENDER (VILLAIN · STAMP)', {'view': 'portrait', 'role': 'moneylender', 'angle': 0, 'face': 'smug', 'armL': 'hips', 'armR': 'show', 'propR': 'stamp_front', 'w': 420, 'h': 620}),
        ('FARMER (WORRIED VICTIM)', {'view': 'portrait', 'role': 'farmer', 'angle': 0, 'face': 'worried', 'armL': 'rest', 'armR': 'palms', 'w': 420, 'h': 620}),
        ('PANCHAYAT ELDER (JUDGE)', {'view': 'portrait', 'role': 'elder', 'angle': 0, 'face': 'calm', 'armL': 'rest', 'armR': 'show', 'w': 420, 'h': 620}),
        ('₹100 STAMP (FRONT vs BACK 2026)', {'view': 'stamp_flip', 'w': 420, 'h': 620}),
    ]
    cast_items = [(lbl, snap(q, i == 0)) for i, (lbl, q) in enumerate(cast_shots)]
    board('cast', '4 CHARACTERS + 2-SIDED STAMP PAPER', cast_items, 3)

    set_shots = [
        ('1. BANYAN TREE PANCHAYAT WIDE', {'view': 'panchayat_wide', 'w': 420, 'h': 746}),
        ('2. MONEYLENDER DESK (COFFEE CLUE)', {'view': 'desk_trap', 'w': 420, 'h': 746}),
        ('3. DAUGHTER EXPOSES 2026 SEAL!', {'view': 'daughter_reveal', 'w': 420, 'h': 746}),
    ]
    set_items = [(lbl, snap(q, False)) for lbl, q in set_shots]
    board('sets', 'VILLAGE PANCHAYAT & STAMP DESK SETS', set_items, 3)

    gpu()
    b.close()
