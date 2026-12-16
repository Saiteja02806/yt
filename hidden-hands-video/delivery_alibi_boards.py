"""11:26 PM Delivery Alibi — Cast & Background Set Boards on RTX 4050."""
from pathlib import Path
import base64, subprocess, io, os
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
work=Path('D:/panic-lab-work/delivery-alibi')
work.mkdir(exist_ok=True, parents=True)
os.environ['TEMP']=os.environ['TMP']=str(work)
dest = Path('../panic-lab/delivery-alibi/boards/revised')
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
        """require('esbuild').build({entryPoints:['src/delivery_alibi/DeliveryBoards.tsx'],write:false,bundle:true,define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',platform:'browser'}).then(r=>process.stdout.write(r.outputFiles[0].contents))""",
    ]
).decode()


def board(name, title, items, cols):
    w, h = items[0][1].size
    gap = 18
    rows = (len(items) + cols - 1) // cols
    out = Image.new('RGB', (cols * (w + gap) + gap, rows * (h + 66) + 100), '#151923')
    d = ImageDraw.Draw(out)

    def label(x, y, s, size, color):
        d.text((x, y), s, font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', size), fill=color)

    label(gap, 22, '11:26 PM DELIVERY ALIBI   /   ' + title, 30, '#FFD466')
    for i, (text, img) in enumerate(items):
        x = gap + (i % cols) * (w + gap)
        y = 84 + (i // cols) * (h + 66)
        out.paste(img, (x, y))
        label(x, y + h + 11, text, 19, '#F2F5FA')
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
        ('VIKRAM (FLAT 401 · ALIBI PHONE)', {'view': 'portrait', 'role': 'vikram', 'angle': 0, 'face': 'smug', 'armL': 'phone', 'armR': 'hips', 'prop': 'phone_live', 'w': 420, 'h': 620}),
        ('SUB-INSPECTOR (FRONT · HERO)', {'view': 'portrait', 'role': 'subinspector', 'angle': 0, 'face': 'determined', 'armL': 'hips', 'armR': 'point', 'w': 420, 'h': 620}),
        ('SUB-INSPECTOR (3/4 PROFILE)', {'view': 'portrait', 'role': 'subinspector', 'angle': 38, 'face': 'serious', 'armL': 'hips', 'armR': 'rest', 'w': 420, 'h': 620}),
        ('DELIVERY BOY (11:26 · LIGHT BAG)', {'view': 'portrait', 'role': 'delivery', 'angle': 0, 'face': 'calm', 'armL': 'rest', 'armR': 'hold', 'prop': 'bag_light', 'w': 420, 'h': 620}),
        ('DELIVERY BOY (11:27 · HEAVY BAG)', {'view': 'portrait', 'role': 'delivery', 'angle': 0, 'face': 'worried', 'armL': 'carry', 'armR': 'carry', 'prop': 'bag_heavy', 'w': 420, 'h': 620}),
        ('FLAT 402 OWNER (VICTIM)', {'view': 'portrait', 'role': 'owner402', 'angle': 0, 'face': 'shock', 'armL': 'rest', 'armR': 'chest', 'w': 420, 'h': 620}),
    ]
    refresh=set(filter(None,os.environ.get('DELIVERY_REFRESH','').split(',')))
    if os.environ.get("DELIVERY_FINALE"):
        cast_shots[2]=('REAL RIDER / SEALED ORDER',dict(view='portrait',role='alibiRider',angle=-15,face='friendly',w=420,h=620))
        shots=[('LIFT / FLOOR 4','lift'),('ORDER / 11:00 PM','order'),('VIKRAM SHOWS THE ORDER','alibi'),
               ('THE CHALLENGE','challenge'),('INSPECTOR ANSWERS','answer'),('TWO SECONDS LATER','speaker'),
               ('APARTMENT MAIN GATE','gate'),('THE REAL RIDER','rider'),('THE LAST QUESTION','final_line')]
        cast_items=[(label,snap(q,i==0)) for i,(label,q) in enumerate(cast_shots)]
        board('cast-full','FIVE CHARACTERS   /   TWO RIDERS',cast_items,3)
        items=[]
        if refresh:
            with Image.open(dest/'finale.jpg') as prior:
                old=prior.convert('RGB')
        for i,(label,view) in enumerate(shots):
            if not refresh or view in refresh:
                still=snap(dict(view=view,w=420,h=746))
            else:
                x,y=18+(i%3)*438,84+(i//3)*812
                still=old.crop((x,y,x+420,y+746))
            items.append((label,still))
        board('finale','THE ORDER & THE CALL   /   9 SHOTS',items,3)
        gpu()
        b.close()
        raise SystemExit(0)
    if not refresh:
        cast_items = [(lbl, snap(q, i == 0)) for i, (lbl, q) in enumerate(cast_shots)]
        board('cast', 'MODERN CAST & KEY PROPS (4 ROLES)', cast_items, 3)

    set_shots = [
        ('1. 4TH FLOOR CORRIDOR (401 & 402)', {'view': 'corridor_doors', 'w': 420, 'h': 746}),
        ('2. 11:26 IN (LIGHT 1-HAND BAG)', {'view': 'entry_light', 'w': 420, 'h': 746}),
        ('3. 11:27 OUT (HEAVY 2-HAND BAG)', {'view': 'exit_heavy', 'w': 420, 'h': 746}),
        ('4. CCTV MONITOR ROOM (ZOOM CLUE)', {'view': 'cctv_room', 'w': 420, 'h': 746}),
        ('5. SHARED NIGHT BALCONY (401-402)', {'view': 'balcony', 'w': 420, 'h': 746}),
        ('6. FLAT 401 / PHONE RINGS', {'view': 'living_reveal', 'w': 420, 'h': 746}),
    ]
    set_shots.extend([
        ('7. FLAT 402 / THE DISCOVERY', {'view':'missing','w':420,'h':746}),
        ('8. FLAT 402 / CASH FLASHBACK', {'view':'theft','w':420,'h':746}),
        ('9. INCOMING CALL / 11:36 PM', {'view':'phone_detail','w':420,'h':746}),
    ])
    if refresh:
        assert refresh.issubset({q['view'] for _,q in set_shots})
        with Image.open(dest/'sets.jpg') as prior:
            old=prior.convert('RGB')
    set_items=[]
    for i,(lbl,q) in enumerate(set_shots):
        if refresh and q['view'] not in refresh:
            x,y=18+(i%3)*438,84+(i//3)*812
            still=old.crop((x,y,x+420,y+746))
        else:
            still=snap(q, bool(refresh))
        set_items.append((lbl,still))
    board('sets', 'APARTMENT MYSTERY   /   9 SHOTS', set_items, 3)

    gpu()
    b.close()
