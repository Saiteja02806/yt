"""Capture the native Three.js assets from Chrome on the RTX as compact JPG review sheets."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import math
import subprocess
from threading import Thread

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WORKSPACE = HERE.parents[2]
CHROME = Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
DARK = "#26202a"
TEXT = "#eee1d3"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def gpu_status():
    return subprocess.check_output(
        ["nvidia-smi", "--query-gpu=name,utilization.gpu,memory.used", "--format=csv,noheader"],
        text=True,
    ).strip()


def sheet(panels, columns, cell, title, file):
    width, height = cell
    gutter, header, caption = 8, 43, 30
    rows = math.ceil(len(panels) / columns)
    board = Image.new("RGB", (columns * (width + gutter) + gutter, header + rows * (height + caption + gutter)), DARK)
    draw = ImageDraw.Draw(board)
    font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 18)
    draw.text((13, 10), title, font=font, fill=TEXT)
    for i, (label, frame) in enumerate(panels):
        x = gutter + (i % columns) * (width + gutter)
        y = header + (i // columns) * (height + caption + gutter)
        board.paste(frame, (x, y))
        draw.text((x + 9, y + height + 4), label, font=font, fill=TEXT)
    board.save(file, "JPEG", quality=91, optimize=True)


def capture():
    handler = partial(QuietHandler, directory=WORKSPACE / "hidden-hands-video")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        print("Before capture:", gpu_status(), flush=True)
        browser = pw.chromium.launch(
            executable_path=str(CHROME), headless=True,
            args=["--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu",
                  "--ignore-gpu-blocklist", "--disable-renderer-backgrounding", "--disk-cache-size=2097152",
                  "--disable-background-networking", "--disable-component-update"],
        )
        try:
            page = browser.new_page(viewport={"width": 420, "height": 488}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"http://127.0.0.1:{server.server_port}/src/palace/preview.html?view=king")
            page.wait_for_function("typeof window.drawPalace === 'function'")

            def frame(view, size, **kwargs):
                width, height = size
                page.set_viewport_size({"width": width, "height": height})
                details = page.evaluate("options => window.drawPalace(options)", {"view": view, **kwargs})
                print(view, details, gpu_status(), flush=True)
                assert "RTX 4050" in details["device"], details["device"]
                assert details["triangles"] > 1000 and not errors, (details, errors)
                data = page.locator("canvas").screenshot(type="jpeg", quality=94)
                picture = Image.open(BytesIO(data)).convert("RGB")
                assert picture.size == size
                assert all(high - low > 64 for low, high in picture.getextrema()), "Blank capture"
                return picture

            cast_size = (370, 440)
            angles = [("Front", 0), ("Three-quarter", 0.69), ("Profile", math.pi / 2), ("Back", math.pi)]
            cast = [(f"{role.title()} / {label}", frame(role, cast_size, bearing=angle))
                    for role in ("king", "minister") for label, angle in angles]
            sheet(cast, 4, cast_size, "ROTATING PALACE   /   PRE-PANIC LAB CAST", HERE / "palace-3d-cast.jpg")
            set_size = (682, 471)
            sets = [(label, frame(view, set_size)) for label, view in
                    [("Palace entrance", "entry"), ("Crown room", "vault"), ("Rotating chamber", "cutaway"), ("Mirror room", "mirror")]]
            sheet(sets, 2, set_size, "ROTATING PALACE   /   THREE.JS SETS", HERE / "palace-3d-sets.jpg")
            frame("crown", (720, 500)).save(HERE / "palace-3d-crown.jpg", "JPEG", quality=91)
            frame("reveal", (594, 894)).save(HERE / "palace-3d-reveal.jpg", "JPEG", quality=92)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    capture()
