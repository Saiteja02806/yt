"""Stolen Coin Stack (అద్దం పట్టిన దొంగ) — Cast & Background Set Boards on RTX 4050."""
from pathlib import Path
import base64, subprocess, io, os
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
dest = Path('../panic-lab/stolen-coins/boards')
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
        """require('esbuild').build({entryPoints:['src/village/StolenCoinsReview.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))""",
    ]
).decode()


def board(name, title, items, cols):
    w, h = items[0][1].size
    gap = 18
    rows = (len(items) + cols - 1) // cols
    out = Image.new('RGB', (cols * (w + gap) + gap, rows * (h + 67) + 104), '#201b25')
    d = ImageDraw.Draw(out)

    def label(x, y, s, size, color):
        d.text((x, y), s, font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', size), fill=color)

    label(gap, 21, 'THE STOLEN COIN STACK    /    ' + title, 31, '#f3ca89')
    for i, (text, img) in enumerate(items):
        x = gap + (i % cols) * (w + gap)
        y = 86 + (i // cols) * (h + 67)
        out.paste(img, (x, y))
        label(x, y + h + 11, text, 22, '#f9eee2')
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
        ('LANDLORD (FRONT)', {'view': 'portrait', 'role': 'landlord', 'angle': 0, 'w': 420, 'h': 620}),
        ('LANDLORD (BACK · HIDDEN COINS)', {'view': 'portrait', 'role': 'landlord', 'angle': 155, 'w': 420, 'h': 620}),
        ('CLEVER VILLAGER', {'view': 'portrait', 'role': 'clever', 'angle': 0, 'w': 420, 'h': 620}),
        ('CARPENTER', {'view': 'portrait', 'role': 'carpenter', 'angle': 0, 'w': 420, 'h': 620}),
        ('FARMER', {'view': 'portrait', 'role': 'farmer', 'angle': 0, 'w': 420, 'h': 620}),
        ('ELDER', {'view': 'portrait', 'role': 'elder', 'angle': 0, 'w': 420, 'h': 620}),
    ]
    cast_items = [(lbl, snap(q, i == 0)) for i, (lbl, q) in enumerate(cast_shots)]
    board('cast', 'CAST (5 CHARACTERS + HIDDEN COINS PROP)', cast_items, 3)

    set_shots = [
        ('1. HOOK · 2 STACKS + MIRROR', {'view': 'hook_full', 'w': 420, 'h': 746}),
        ('2. VANISHED · 1 STACK GONE', {'view': 'hook_gone', 'w': 420, 'h': 746}),
        ('3. COURTYARD WIDE (OUTSIDE)', {'view': 'courtyard_wide', 'w': 420, 'h': 746}),
        ('4. ACCUSATION + CLEVER GUY', {'view': 'accusation', 'w': 420, 'h': 746}),
        ('5. MIRROR REVEAL (LIVE REFLECT)', {'view': 'mirror_reveal', 'w': 420, 'h': 746}),
        ('6. PAYOFF · COINS RETURNED', {'view': 'payoff', 'w': 420, 'h': 746}),
    ]
    set_items = [(lbl, snap(q, False)) for lbl, q in set_shots]
    board('sets', 'COURTYARD & LIVE MIRROR SET (6 ANGLES)', set_items, 3)

    gpu()
    b.close()
