"""Render the approved original story plates and produce a timed reference comparison."""

import argparse
import base64
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


SOURCE = Path(__file__).resolve().parent
WORK = Path('D:/zelva-ramayana-pilot')
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
REFERENCE_DATA = SOURCE.parents[1] / 'references/archive/gold/source.json'
VOICE_EDITS = [(1.98, 2.55, 4.23, 167), (1.73, 2.32, 3.90, 3875),
               (2.23, 2.80, 5.04, 7208), (1.76, 2.32, 3.56, 11750)]


def gpu_status():
    return subprocess.check_output(['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used',
                                    '--format=csv,noheader'], text=True).strip()


def voice_mix():
    parts = []
    for index, (cut_a, cut_b, end, delay) in enumerate(VOICE_EDITS, 1):
        parts.extend([
            f'[{index}:a]asplit=2[a{index}][b{index}]',
            f'[a{index}]atrim=end={cut_a},asetpts=PTS-STARTPTS[x{index}]',
            f'[b{index}]atrim=start={cut_b}:end={end},asetpts=PTS-STARTPTS[y{index}]',
            f'[x{index}][y{index}]concat=n=2:v=0:a=1,aresample=48000,highpass=f=75,'
            f'volume=1.33,adelay={delay}:all=1[out{index}]',
        ])
    parts += [
        '[5:a]asplit=2[chime1][chime2]',
        '[chime1]volume=0.59,adelay=958:all=1[hit1]',
        '[chime2]volume=0.36,adelay=10542:all=1[hit2]',
        '[6:a]lowpass=f=1200,highpass=f=200,volume=0.075,afade=t=in:d=0.5,'
        'afade=t=out:st=14.5:d=0.5[amb]',
        '[out1][out2][out3][out4][hit1][hit2][amb]amix=inputs=7:normalize=0,'
        'loudnorm=I=-14:TP=-1.5:LRA=8,aresample=48000,apad,atrim=duration=15[audio]',
    ]
    return ';'.join(parts)


def video_options(quality='20'):
    return ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', quality, '-b:v', '0',
            '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
            '-movflags', '+faststart']


def encode_args(path):
    chime = ('aevalsrc=0.35*exp(-2.6*t)*sin(2*PI*320*t)+0.24*exp(-4.4*t)*sin(2*PI*711*t)'
             '+0.11*exp(-7.4*t)*sin(2*PI*1061*t)+0.08*exp(-12*t)*sin(2*PI*1623*t):s=48000:d=2')
    args = ['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '24',
            '-c:v', 'mjpeg', '-threads', '1', '-i', 'pipe:0']
    for index in range(1, 5):
        args += ['-i', str(WORK / f'voice-{index}.mp3')]
    return args + ['-f', 'lavfi', '-i', chime, '-f', 'lavfi', '-i',
                   'anoisesrc=color=pink:amplitude=0.09:sample_rate=48000:duration=15',
                   '-filter_complex', voice_mix(), '-map', '0:v:0', '-map', '[audio]',
                   '-vf', 'scale=out_color_matrix=bt709:out_range=tv', *video_options('21'),
                   '-maxrate', '7200k', '-bufsize', '7200k',
                   '-c:a', 'aac', '-b:a', '160k', '-t', '15', str(path)]


class ArtServer(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        plates = {f'/art/{stem}.png': WORK / f'{stem}.png' for stem in ('opening', 'reveal', 'mechanism', 'ending')}
        if self.path in ('/', '/?preview'):
            path, mime = SOURCE / 'pilot.html', 'text/html; charset=utf-8'
        elif self.path in plates:
            path, mime = plates[self.path], 'image/png'
        else:
            self.send_error(404)
            return
        payload = path.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


def capture(path, mode):
    print('Before render:', gpu_status(), flush=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), ArtServer) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--use-angle=d3d11', '--force_high_performance_gpu', '--enable-gpu', '--ignore-gpu-blocklist',
            '--disable-gpu-shader-disk-cache', '--disk-cache-size=2097152', '--disable-background-networking',
        ])
        try:
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            target = '/?preview' if mode == 'preview' else '/'
            page.goto(f'http://127.0.0.1:{server.server_port}{target}', wait_until='networkidle')
            if errors:
                raise RuntimeError(errors)
            page.wait_for_function('window.pilotRenderer && typeof window.drawPilot === "function"')
            gpu = page.evaluate('window.pilotRenderer')
            if 'RTX 4050' not in gpu:
                raise RuntimeError(f'Unexpected WebGL adapter {gpu}')
            print('Renderer:', gpu, flush=True)
            for item in page.evaluate('window.cameraAudit()'):
                if any(value < 0 or value > 1 for value in item['bounds']):
                    raise RuntimeError(f'Camera reveals the edge of a plate: {item}')
            print('All 360 camera crops fit their source plates.', flush=True)
            if mode == 'stills':
                for frame in [0, 37, 67, 93, 134, 172, 173, 208, 243, 257, 283, 359]:
                    data = page.evaluate('frame => window.drawPilot(frame)', frame)
                    (WORK / f'check-{frame:03}.jpg').write_bytes(base64.b64decode(data))
                print('Still review:', gpu_status(), flush=True)
                return
            with subprocess.Popen(encode_args(path), stdin=subprocess.PIPE) as encoder:
                try:
                    for frame in range(360):
                        data = page.evaluate('frame => window.drawPilot(frame)', frame)
                        encoder.stdin.write(base64.b64decode(data))
                        if frame % 72 == 0 or frame == 359:
                            print(f'Frame {frame}: {gpu_status()}', flush=True)
                finally:
                    encoder.stdin.close()
                if encoder.wait() != 0:
                    raise RuntimeError('NVENC master encode failed')
        finally:
            browser.close()
            server.shutdown()


def compare(master, dest):
    reference = json.loads(REFERENCE_DATA.read_text(encoding='utf-8'))['input']
    spans = [(0, 93), (288, 368), (1128, 1199), (2040, 2078), (2325, 2403)]
    assert sum(end - start for start, end in spans) == 360
    sections = ['[1:v]split=5[r0][r1][r2][r3][r4]']
    for index, (start, end) in enumerate(spans):
        sections.append(f'[r{index}]trim=start_frame={start}:end_frame={end},setpts=PTS-STARTPTS,scale=486:864,setsar=1[s{index}]')
    sections += [
        '[s0][s1][s2][s3][s4]concat=n=5:v=1:a=0[right]',
        '[0:v]scale=486:864,setsar=1[left]',
        '[left][right]xstack=inputs=2:layout=0_0|504_0:fill=0x181b24,pad=1024:936:17:56:color=0x181b24,'
        "drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='AYODHYA PILOT':x=17:y=13:fontsize=23:fontcolor=0xffefda,"
        "drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='ZELVA REFERENCE  /  SELECTED EXCERPTS':x=521:y=13:fontsize=20:fontcolor=0xffefda[v]",
    ]
    print('Before comparison encode:', gpu_status(), flush=True)
    subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(master), '-i', reference,
                    '-filter_complex', ';'.join(sections), '-map', '[v]', '-map', '0:a:0', *video_options('24'),
                    '-c:a', 'copy', '-r', '24', '-t', '15', str(dest)], check=True)


def verify(path, size):
    report = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_type,width,height,nb_frames,duration,avg_frame_rate', '-of', 'json', str(path)], text=True)
    streams = {stream['codec_type']: stream for stream in json.loads(report)['streams']}
    video, audio = streams['video'], streams['audio']
    assert (video['width'], video['height']) == size and int(video['nb_frames']) == 360, video
    assert video['avg_frame_rate'] == '24/1' and abs(float(audio['duration']) - 15) < 0.03, streams
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', 'NUL'], check=True)
    print(path, report, flush=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('mode', choices=['stills', 'preview', 'final', 'compare'])
    opts = cli.parse_args()
    output = WORK / 'ayodhya-bell-pilot.mp4'
    if opts.mode == 'stills':
        capture(output, opts.mode)
    elif opts.mode == 'preview':
        preview = WORK / 'ayodhya-bell-preview.mp4'
        capture(preview, opts.mode)
        verify(preview, (540, 960))
    elif opts.mode == 'final':
        capture(output, opts.mode)
        verify(output, (1080, 1920))
    else:
        comparison = WORK / 'ayodhya-bell-vs-zelva.mp4'
        compare(output, comparison)
        verify(comparison, (1024, 936))
