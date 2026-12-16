"""Capture an already authorized GrowingStickShort bundle without writing frame images."""

import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
from threading import Thread

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
WORKSPACE = HERE.parents[2]
SOURCE = WORKSPACE / "hidden-hands-video"
WORK = Path("D:/growing-stick")
VOICE = WORK / "public/growing-stick-vo.mp3"
BUNDLE = WORK / "bundle"
MASTER = WORK / "growing-stick-te.mp4"
SFX = WORKSPACE / "resuable_resources/audio/sfx"
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
COMPOSITION = "GrowingStickShort"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def timing():
    source = """import {SHOTS,FPS,SHORT_FRAMES,VOICE_RATE,CUT_FRAME} from './src/village/growing-stick-timing.mjs';
    console.log(JSON.stringify({shots:SHOTS,fps:FPS,frames:SHORT_FRAMES,rate:VOICE_RATE,cut:CUT_FRAME}));"""
    data = subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=SOURCE, text=True)
    return json.loads(data)


def gpu_status():
    return subprocess.check_output(
        ["nvidia-smi", "--query-gpu=name,utilization.gpu,memory.used", "--format=csv,noheader"], text=True,
    ).strip()


def narration_mix_args(clock):
    seconds = clock["frames"] / clock["fps"]
    cut = round(clock["cut"] / clock["fps"] * 1000)
    lineup = round(next(shot["frame"] for shot in clock["shots"] if shot["name"] == "lineup") / clock["fps"] * 1000)
    mix = ";".join([
        f"[1:a]atempo={clock['rate']},highpass=f=65,aresample=48000,apad,atrim=duration={seconds}[voice]",
        "[2:a]aresample=48000,asplit=2[tick][knock]",
        f"[tick]volume=0.23,adelay={cut}:all=1[edge]",
        f"[knock]volume=0.12,adelay={lineup}:all=1[wood]",
        f"[3:a]aresample=48000,atrim=duration=0.23,afade=t=out:st=0.13:d=0.10,volume=0.25,adelay={cut}:all=1[impact]",
        "[voice][edge][wood][impact]amix=inputs=4:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=7[audio]",
    ])
    return [
        "-i", str(VOICE), "-i", str(SFX / "foley_tick.wav"),
        "-i", str(SFX / "foley_thump.wav"), "-filter_complex", mix, "-map", "0:v:0", "-map", "[audio]",
        "-c:a", "aac", "-b:a", "144k", "-ar", "48000",
    ]


def encoder_args(clock, output, quality, captions):
    audio = narration_mix_args(clock) if captions else ["-i", str(MASTER), "-map", "0:v:0", "-map", "1:a:0", "-c:a", "copy"]
    return [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(clock["fps"]),
        "-c:v", "mjpeg", "-threads", "1", "-i", "pipe:0", *audio,
        "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "h264_nvenc", "-gpu", "0", "-preset", "p5",
        "-rc", "vbr", "-cq", "22", "-b:v", quality, "-maxrate", "2450k", "-bufsize", "4650k", "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-movflags", "+faststart", str(output),
    ]


def check_encode(path, clock, size):
    contents = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                        "stream=codec_type,nb_frames,width,height,avg_frame_rate,duration",
                                        "-of", "json", str(path)], text=True)
    streams = {stream["codec_type"]: stream for stream in json.loads(contents)["streams"]}
    video, audio = streams["video"], streams["audio"]
    assert int(video["nb_frames"]) == clock["frames"] and (video["width"], video["height"]) == size, video
    assert video["avg_frame_rate"] == f"{clock['fps']}/1", video
    assert abs(float(audio["duration"]) - float(video["duration"])) < 0.05, (video, audio)
    subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-f", "null", "NUL"], check=True)


def review_sheets(samples, shots, suffix):
    for first in range(0, len(shots), 5):
        batch = shots[first:first + 5]
        board = Image.new("RGB", (848, 56 + len(batch) * 282), "#251f29")
        draw = ImageDraw.Draw(board)
        font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 17)
        draw.text((16, 14), "GROWING STICK / FRAME REVIEW", font=font, fill="#f2e5d4")
        for row, shot in enumerate(batch):
            for column, (frame, image) in enumerate(samples[shot["name"]]):
                x, y = 16 + column * 275, 49 + row * 282
                draw.text((x, y), f"{frame/30:05.2f}  {shot['name']}", font=font, fill="#f2e5d4")
                board.paste(image.resize((142, 252)), (x, y + 22))
        board.save(WORK / f"review-shots{suffix}-{first + 1:02}.jpg", quality=90, optimize=True)


def capture(mode, captions=True, variant=""):
    bundle = WORK / f"bundle-{variant}" if variant else BUNDLE
    if not (bundle / "index.html").is_file():
        raise FileNotFoundError(f"Expected the already built composition at {bundle}")
    if not captions and not MASTER.is_file():
        raise FileNotFoundError("Expected the already verified MP4 to copy its audio stream")
    clock = timing()
    size = (1080, 1920) if mode == "final" else (540, 960)
    stem = "growing-stick-te" if mode == "final" else "growing-stick-preview"
    suffix = f"-{variant}" if variant else ""
    if not captions:
        suffix += "-no-captions"
    output = WORK / f"{stem}{suffix}.mp4"
    partial_file = output.with_suffix(".working.mp4")
    checkframes = {}
    gathered = {shot["name"]: [] for shot in clock["shots"]}
    for index, shot in enumerate(clock["shots"]):
        end = clock["shots"][index + 1]["frame"] if index + 1 < len(clock["shots"]) else clock["frames"]
        for frame in {shot["frame"], (shot["frame"] + end) // 2, end - 1}:
            checkframes[frame] = shot["name"]
    print("Before capture:", gpu_status(), flush=True)
    handler = partial(QuietHandler, directory=bundle)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=CHROME, headless=True, args=[
            "--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist",
            "--disable-background-networking", "--disable-component-update", "--disk-cache-size=2097152",
            "--disable-gpu-shader-disk-cache",
        ])
        process = None
        completed = False
        try:
            page = browser.new_page(viewport={"width": size[0], "height": size[1]})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("""Object.assign(window,{
                remotion_puppeteerTimeout:90000,remotion_inputProps:'{}',remotion_envVariables:'{}',
                remotion_initialFrame:0,remotion_attempt:1,remotion_audioEnabled:false,remotion_videoEnabled:true,
                remotion_logLevel:'error',process:{env:{NODE_ENV:'production'}}});""")
            page.goto(f"http://127.0.0.1:{server.server_port}/", timeout=90000)
            page.wait_for_function("typeof window.remotion_setBundleMode === 'function'")
            page.evaluate("""([name,w,h,fps,frames]) => window.remotion_setBundleMode({
                type:'composition',compositionName:name,serializedResolvedPropsWithSchema:'{"audio":false,"capture":true}',
                compositionDurationInFrames:frames,compositionFps:fps,compositionWidth:w,compositionHeight:h,
                compositionDefaultCodec:'h264',compositionDefaultOutName:null})""",
                [COMPOSITION, *size, clock["fps"], clock["frames"]])
            page.wait_for_function("typeof window.remotion_setFrame === 'function'")
            page.evaluate("name=>window.remotion_setFrame(0,name,1)", COMPOSITION)
            page.wait_for_function("window.growingStickCapture && window.remotion_renderReady", timeout=90000)
            status = page.evaluate("""() => {
                const gl=growingStickCapture.gl.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
                return [gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight];
            }""")
            assert "RTX 4050" in status[0] and tuple(status[1:]) == size, status
            print("WebGL:", status, flush=True)
            process = subprocess.Popen(encoder_args(clock, partial_file, "2450k" if mode == "final" else "1300k", captions), stdin=subprocess.PIPE)
            for frame in range(clock["frames"]):
                encoded = page.evaluate("""async ([name,frame,captions]) => {
                    window.remotion_setFrame(frame,name,1);
                    const limit=performance.now()+25000;
                    while(window.growingStickCapture?.frame!==frame || !window.remotion_renderReady){
                        if(performance.now()>limit) throw Error('Frame did not reach WebGL: '+frame);
                        await new Promise(requestAnimationFrame);
                    }
                    const {gl, scene, camera}=window.growingStickCapture;
                    gl.render(scene,camera);
                    const picture=window.growingStickCompositor ??= document.createElement('canvas');
                    if (picture.width!==gl.domElement.width || picture.height!==gl.domElement.height){
                        picture.width=gl.domElement.width;picture.height=gl.domElement.height;
                    }
                    const drawing=picture.getContext('2d');
                    drawing.clearRect(0,0,picture.width,picture.height);
                    drawing.drawImage(gl.domElement,0,0);
                    if(captions) drawing.drawImage(document.querySelector('[data-growing-stick-caption]'),0,0);
                    return picture.toDataURL('image/jpeg',.95).split(',')[1];
                }""", [COMPOSITION, frame, captions])
                assert not errors, (frame, errors)
                jpeg = base64.b64decode(encoded)
                process.stdin.write(jpeg)
                if mode == "preview" and frame in checkframes:
                    image = Image.open(BytesIO(jpeg)).convert("RGB")
                    gathered[checkframes[frame]].append((frame, image.resize((142, 252))))
                if frame % 120 == 0 or frame + 1 == clock["frames"]:
                    print(f"Frame {frame}: {gpu_status()}", flush=True)
            completed = True
        finally:
            try:
                if process:
                    process.stdin.close()
                    status = process.wait()
                    if status or not completed:
                        partial_file.unlink(missing_ok=True)
                        if status and completed:
                            raise RuntimeError(f"NVENC exited with status {status}")
            finally:
                browser.close()
                server.shutdown()
    check_encode(partial_file, clock, size)
    partial_file.replace(output)
    if mode == "preview":
        review_sheets(gathered, clock["shots"], suffix)
    print(output, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["preview", "final"])
    parser.add_argument("--no-captions", action="store_true")
    parser.add_argument("--variant", default="")
    args = parser.parse_args()
    if args.variant and not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.variant):
        parser.error("variant must use lowercase letters, digits, and single hyphens")
    capture(args.mode, captions=not args.no_captions, variant=args.variant)
