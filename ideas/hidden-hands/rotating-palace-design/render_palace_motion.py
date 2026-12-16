"""Capture the two palace beats on the RTX without a frame cache on disk."""

import argparse
import base64
from functools import partial
from http.server import ThreadingHTTPServer
from io import BytesIO
import json
import subprocess
import sys
from threading import Thread

from PIL import Image
from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
from capture_palace import CHROME, HERE, QuietHandler, WORKSPACE, gpu_status, sheet


SIZE = (480, 854)
OUT = HERE / "palace-motion-preview-v7.mp4"
PREVIOUS = HERE / "palace-motion-preview-v6.mp4"
COMPARISON = HERE / "palace-motion-v6-vs-v7.mp4"
CLOCKS = {
    0: "0.0   Lock and rice", 34: "1.1   Rice starts moving", 65: "2.2   Before the cutaway",
    66: "2.2   Fixed door", 122: "4.1   Wheels on the rail", 151: "5.0   Rotation settles",
    166: "5.5   Crown in the mirror", 204: "6.8   King steps in", 257: "8.6   Grip seats",
    277: "9.2   Eye-line shifts", 289: "9.6   Nervous swallow", 302: "10.1   Expression settles",
}


def capture(samples_only):
    handler = partial(QuietHandler, directory=WORKSPACE / "hidden-hands-video")
    frames = {}
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        print("Before capture:", gpu_status(), flush=True)
        browser = pw.chromium.launch(
            executable_path=str(CHROME), headless=True,
            args=["--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist",
                  "--disable-background-networking", "--disable-component-update", "--disk-cache-size=2097152"],
        )
        encoder = None
        completed = False
        staged = OUT.with_suffix(".working.mp4")
        try:
            page = browser.new_page(viewport={"width": SIZE[0], "height": SIZE[1]}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"http://127.0.0.1:{server.server_port}/src/palace/preview.html?view=motion")
            page.wait_for_function("typeof window.drawPalaceMotion === 'function'")
            timing = page.evaluate("window.palaceTiming")
            for frame in (0, 66, 165):
                device = page.evaluate("frame => window.drawPalaceMotion(frame)", frame)
                assert "RTX 4050" in device["device"], device
                print(frame, device, gpu_status(), flush=True)
            if not samples_only:
                command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate",
                           str(timing["fps"]), "-c:v", "mjpeg", "-i", "pipe:0", "-an", "-vf",
                           "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "h264_nvenc", "-gpu", "0", "-preset", "p5",
                           "-rc", "vbr", "-cq", "17", "-b:v", "3M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
                           "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", str(staged)]
                encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
            for frame in CLOCKS if samples_only else range(timing["frames"]):
                data = base64.b64decode(page.evaluate("n => window.drawPalaceMotion(n, true)", frame))
                assert data.startswith(b"\xff\xd8") and not errors, (frame, errors)
                if encoder:
                    encoder.stdin.write(data)
                if frame in CLOCKS:
                    image = Image.open(BytesIO(data)).convert("RGB")
                    assert image.size == SIZE
                    frames[frame] = image.resize((230, 409), Image.Resampling.LANCZOS)
                if frame % 60 == 0:
                    print(f"Frame {frame}/{timing['frames']}", gpu_status(), flush=True)
            completed = True
        finally:
            try:
                if encoder:
                    encoder.stdin.close()
                    status = encoder.wait()
                    if status or not completed:
                        staged.unlink(missing_ok=True)
                        if completed:
                            raise RuntimeError(f"NVENC failed with exit status {status}")
                    else:
                        check = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                                         "stream=nb_frames,width,height", "-of", "json", str(staged)], text=True)
                        stream = json.loads(check)["streams"][0]
                        assert int(stream["nb_frames"]) == timing["frames"] and (stream["width"], stream["height"]) == SIZE, stream
                        staged.replace(OUT)
            finally:
                browser.close()
                server.shutdown()
    sheet([(CLOCKS[f], pic) for f, pic in frames.items()], 3, (230, 409),
          "ROTATING PALACE   /   MOTION REVIEW V7", HERE / "palace-motion-review-v7.jpg")


def compare():
    panes = []
    for index, title in enumerate(["V6  PREVIOUS", "V7  THE MINISTER SWALLOWS"]):
        panes.append(f"[{index}:v]setpts=PTS-STARTPTS,setsar=1,pad=iw:ih+42:0:42:color=0x251f29,"
                     f"drawtext=fontfile=segoeuib.ttf:text={title}:fontsize=21:fontcolor=0xf5e8d7:"
                     f"x=(w-tw)/2:y=(42-th)/2[p{index}]")
    layout = ";".join([*panes, "[p0][p1]hstack=inputs=2:shortest=1[comparison]"])
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(PREVIOUS), "-i", str(OUT),
                    "-filter_complex", layout, "-map", "[comparison]", "-an", "-c:v", "h264_nvenc", "-gpu", "0",
                    "-preset", "p5", "-rc", "vbr", "-cq", "19", "-b:v", "5M", "-pix_fmt", "yuv420p",
                    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart",
                    str(COMPARISON)], cwd="C:/Windows/Fonts", check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--samples", action="store_true", help="Capture the inspection sheet without encoding the clip")
    samples = parser.parse_args().samples
    capture(samples)
    if not samples:
        compare()
