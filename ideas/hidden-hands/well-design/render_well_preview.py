"""Capture the approved, built WellShort on the RTX and compare it with animatic v4."""
import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WORK = Path("D:/well-not-water/preview-v5")
BASELINE = HERE / "well_preview_v4.mp4"
UPDATED = HERE / "well_preview_v5.mp4"
COMPARE = HERE / "well_v4_vs_v5.mp4"
WIDTH, HEIGHT, FPS, DURATION = 540, 960, 30, 2292
DEVICE = "RTX 4050"
EXCERPTS = [
    (264, 331, "Clothing"),
    (1020, 1161, "Pinch and point"),
    (1251, 1290, "The nod at 42 seconds"),
    (1797, 1866, "Night rope pull"),
]
ENCODE = ["-c:v", "h264_nvenc", "-gpu", "0", "-preset", "p4", "-pix_fmt", "yuv420p",
          "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709"]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def gpu():
    return subprocess.check_output(
        ["nvidia-smi", "--query-gpu=name,utilization.gpu,memory.used", "--format=csv,noheader"], text=True).strip()


def render(first, last, out):
    """Stream JPEG captures to NVENC and keep approximately one frame in memory."""
    print("Before capture:", gpu(), flush=True)
    os.environ.update(TEMP=str(WORK / "tmp"), TMP=str(WORK / "tmp"))
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=WORK / "bundle"))
    Thread(target=server.serve_forever, daemon=True).start()
    encoder = [
        "ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS),
        "-c:v", "mjpeg", "-threads", "1", "-i", "pipe:0", "-map", "0:v", "-vf",
        "scale=out_color_matrix=bt709:out_range=tv", *ENCODE, "-b:v", "1800k",
        "-movflags", "+faststart", str(out),
    ]
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch_persistent_context(
                str(WORK / "chrome-profile"), executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe",
                headless=True, viewport={"width": WIDTH, "height": HEIGHT},
                args=["--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu",
                      "--ignore-gpu-blocklist", "--disable-renderer-backgrounding", "--disk-cache-size=2097152",
                      "--disable-background-networking", "--disable-component-update"])
            page = browser.pages[0]
            page.on("pageerror", lambda error: print("Browser:", error, flush=True))
            page.on("console", lambda msg: print("Chrome:", msg.text[:300], flush=True) if msg.type in {"error", "warning"} else None)
            page.add_init_script("""Object.assign(window,{
                remotion_puppeteerTimeout:90000, remotion_inputProps:'{}', remotion_envVariables:'{}',
                remotion_initialFrame:0, remotion_attempt:1, remotion_audioEnabled:false,
                remotion_videoEnabled:true, remotion_logLevel:'error', process:{env:{NODE_ENV:'production'}}
            });""")
            page.goto(f"http://127.0.0.1:{server.server_port}/", timeout=90000)
            print("Local page loaded", flush=True)
            page.wait_for_function("typeof window.remotion_setBundleMode === 'function'")
            page.evaluate("""([width,height,frames])=>window.remotion_setBundleMode({
                type:'composition',compositionName:'WellShort',serializedResolvedPropsWithSchema:'{"audio":false,"capture":true}',
                compositionDurationInFrames:frames,compositionFps:30,compositionWidth:width,compositionHeight:height,
                compositionDefaultCodec:'h264',compositionDefaultOutName:null
            })""", [WIDTH, HEIGHT, DURATION])
            page.wait_for_function("typeof window.remotion_setFrame === 'function'")
            page.evaluate("()=>window.remotion_setFrame(0,'WellShort',1)")
            page.wait_for_timeout(2000)
            print("Canvas startup:", page.evaluate("""()=>({canvases:document.querySelectorAll('canvas').length,
                ready:window.remotion_renderReady, capture:window.wellCapture?.frame, body:document.body.innerText.slice(0,180)})"""),flush=True)
            page.wait_for_function("window.wellCapture && window.remotion_renderReady", timeout=90000)
            device, width, height = page.evaluate("""() => {
                const context=wellCapture.gl.getContext(), ext=context.getExtension('WEBGL_debug_renderer_info');
                return [context.getParameter(ext.UNMASKED_RENDERER_WEBGL),context.drawingBufferWidth,context.drawingBufferHeight];
            }""")
            print("WebGL:", device, width, height, flush=True)
            if DEVICE not in device or (width, height) != (WIDTH, HEIGHT):
                raise RuntimeError(f"Unexpected render device or size: {device} {width}x{height}")
            proc = subprocess.Popen(encoder, stdin=subprocess.PIPE)
            try:
                for f in range(first, last):
                    data = page.evaluate("""async (f)=>{
                        window.remotion_setFrame(f,'WellShort',1);
                        const deadline=performance.now()+30000;
                        while (window.wellCapture?.frame!==f || !window.remotion_renderReady) {
                          if(performance.now()>deadline) throw Error('Frame not ready: '+f);
                          await new Promise(requestAnimationFrame);
                        }
                        const {gl,scene,camera}=wellCapture;
                        gl.render(scene,camera);
                        return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1];
                    }""", f)
                    proc.stdin.write(base64.b64decode(data))
                    if f == first or (f - first + 1) % 120 == 0 or f + 1 == last:
                        print(f"Captured frame {f}: {gpu()}", flush=True)
            finally:
                proc.stdin.close()
                browser.close()
            if proc.wait():
                raise RuntimeError("NVENC capture encode failed")
    finally:
        server.shutdown()
    verify(out, last - first)


def verify(path, expected):
    metadata = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                        "stream=nb_frames", "-of", "json", str(path)], text=True)
    streams = json.loads(metadata)["streams"]
    count = int(streams[0]["nb_frames"]) if streams else 0
    if count != expected:
        raise RuntimeError(f"Expected {expected} frames in {path}, found {count}")


def mux(source, out):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(source), "-i", str(BASELINE),
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "volume=2.6dB",
                    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out)], check=True)
    verify(out, DURATION)


def compare(before="V4  |  BEFORE", after="V5  |  UPDATED", gain=3, previous_excerpts=None):
    output_parts = []
    header_height, gutter = 58, 8
    pair_width = WIDTH * 2 + gutter
    regular = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 23)
    bold = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 24)
    # Repeat the same 1× rope beat at a matched crop so individual digits are readable.
    sections = [(*item, i, "") for i, item in enumerate(EXCERPTS)]
    rope_start, rope_end, _ = EXCERPTS[-1]
    sections.append((rope_start, rope_end, "Grip close-up", len(EXCERPTS)-1, "crop=324:576:190:245,scale=540:960,"))
    for i, (start, end, label, excerpt, crop) in enumerate(sections):
        header = Image.new("RGB", (pair_width, header_height), "#182022")
        draw = ImageDraw.Draw(header)
        draw.text((18, 15), before, font=bold, fill="#DFCFAE")
        draw.text((WIDTH + gutter + 18, 15), after, font=bold, fill="#8EE5D1")
        draw.text((pair_width - 18, 16), f"{label}  ·  {start/FPS:.1f}s", anchor="ra", font=regular, fill="#EFE7DC")
        strip = WORK / f"comparison-header-{i}.png"
        header.save(strip)
        part = WORK / f"comparison-{i}.mp4"
        source = WORK / f"excerpt-{excerpt}.mp4"
        if source.exists():
            local_start, local_end = 0, end - start
        else:
            source, local_start, local_end = UPDATED, start, end
        previous = (previous_excerpts or {}).get(excerpt)
        before_source, before_start, before_end = (previous, 0, end-start) if previous else (BASELINE, start, end)
        filter_chain = (
            f"[0:v]trim=start_frame={before_start}:end_frame={before_end},setpts=PTS-STARTPTS,"
            f"{crop}pad={WIDTH+gutter}:{HEIGHT}:0:0:color=0x182022,setsar=1[l];"
            f"[1:v]trim=start_frame={local_start}:end_frame={local_end},setpts=PTS-STARTPTS,{crop}setsar=1[r];"
            f"[l][r]hstack,pad={pair_width}:{HEIGHT+header_height}:0:{header_height}:color=0x182022[p];"
            "[p][2:v]overlay[v]"
        )
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-i", str(before_source),
                        "-threads", "1", "-i", str(source), "-i", str(strip), "-filter_complex_threads", "2",
                        "-filter_complex", filter_chain, "-map", "[v]", "-an", "-t", f"{(end-start)/FPS:.9f}",
                        *ENCODE, "-b:v", "4200k", str(part)], check=True)
        verify(part, end-start)
        output_parts.append(part)
    listing = WORK / "comparison-list.txt"
    listing.write_text("".join(f"file '{p.name}'\nduration {(end-start)/FPS:.9f}\n"
                               for p, (start, end, *_) in zip(output_parts, sections)), encoding="ascii")
    segments = [f"[1:a]atrim=start={start/FPS:.9f}:end={end/FPS:.9f},asetpts=PTS-STARTPTS[a{i}]"
                for i, (start, end, *_) in enumerate(sections)]
    join = "".join(f"[a{i}]" for i in range(len(sections))) + f"concat=n={len(sections)}:v=0:a=1,volume={gain}dB[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-i", str(BASELINE), "-filter_complex", ";".join([*segments, join]), "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "144k", "-movflags", "+faststart", str(COMPARE)], check=True)
    verify(COMPARE, sum(end - start for start, end, *_ in sections))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["full", "excerpts", "compare", "mux", "rope", "rope-compare",
                                        "cast", "cast-compare", "cast-full"])
    args = parser.parse_args()
    if args.mode == "full":
        picture = WORK / "well-v5-picture.mp4"
        render(0, DURATION, picture)
        mux(picture, UPDATED)
    elif args.mode == "excerpts":
        for index, (first, last, _) in enumerate(EXCERPTS):
            path = WORK / f"excerpt-{index}.mp4"
            try:
                verify(path, last - first)
                print(f"Reusing verified excerpt {index}", flush=True)
            except (subprocess.CalledProcessError, RuntimeError):
                render(first, last, path)
        compare()
    elif args.mode == "mux":
        picture = WORK / "well-v5-picture.mp4"
        verify(picture, DURATION)
        mux(picture, UPDATED)
    elif args.mode in {"rope", "rope-compare"}:
        WORK = Path("D:/well-not-water/rope-v6")
        BASELINE = HERE / "well_preview_v5.mp4"
        COMPARE = HERE / "well_rope_v5_vs_v6.mp4"
        FIRST, LAST, _ = EXCERPTS[-1]
        EXCERPTS = [(FIRST, LAST, "Night rope pull")]
        if args.mode == "rope":
            render(FIRST, LAST, WORK / "excerpt-0.mp4")
        compare(before="V5  |  BEFORE", after="V6  |  UPDATED", gain=1.7)
    elif args.mode in {"cast", "cast-compare", "cast-full"}:
        WORK = Path("D:/well-not-water/cast-v7")
        BASELINE = HERE / "well_preview_v5.mp4"
        UPDATED = HERE / "well_preview_v7.mp4"
        COMPARE = HERE / "well_cast_before_after_v7.mp4"
        EXCERPTS = [
            (94, 164, "Bodies and sleeves"),
            (348, 432, "Cotton and saree folds"),
            (1072, 1161, "Elder’s cloth in motion"),
            (1797, 1866, "Night rope pull"),
        ]
        if args.mode == "cast-full":
            picture = WORK / "well-v7-picture.mp4"
            render(0, DURATION, picture)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(picture), "-i", str(BASELINE),
                            "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", str(UPDATED)], check=True)
            verify(UPDATED, DURATION)
        else:
            previous_rope = Path("D:/well-not-water/rope-v6/excerpt-0.mp4")
            verify(previous_rope, EXCERPTS[-1][1] - EXCERPTS[-1][0])
            if args.mode == "cast":
                for i, (first, last, _) in enumerate(EXCERPTS):
                    render(first, last, WORK / f"excerpt-{i}.mp4")
            compare(before="PREVIOUS CAST", after="REVISED CAST", gain=0.6, previous_excerpts={3: previous_rope})
    else:
        compare()
