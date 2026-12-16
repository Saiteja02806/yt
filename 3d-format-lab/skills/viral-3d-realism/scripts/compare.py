"""Make a same-time contact sheet using FFmpeg. Rows follow video argument order."""
import argparse, json, math, subprocess
from pathlib import Path

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('videos', type=Path, nargs='+')
    p.add_argument('--times', type=float, nargs='+', required=True)
    p.add_argument('--width', type=int, default=238)
    p.add_argument('--out', type=Path, required=True)
    a = p.parse_args()
    if not 2 <= len(a.videos) <= 4 or not 1 <= len(a.times) <= 8:
        p.error('Use 2–4 local videos and 1–8 times in seconds')
    if a.out.exists() or a.out.suffix.lower() != '.jpg' or not 96 <= a.width <= 600:
        p.error('Use a new .jpg path and width 96–600')
    if any(t < 0 or not math.isfinite(t) for t in a.times):
        p.error('Use finite nonnegative times')
    dims = []
    for video in a.videos:
        if not video.is_file():
            p.error('Missing video ' + str(video))
        info = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration','-of','json',str(video.resolve())]))
        v = info['streams'][0]
        if max(a.times) >= float(v['duration']):
            p.error('Time outside ' + str(video))
        dims.append(v['height']/v['width'])
    h = round(a.width*max(dims)/2)*2
    cmd = ['ffmpeg','-v','error','-n']
    graph, rows = [], []
    for r,video in enumerate(a.videos):
        row = []
        for j,t in enumerate(a.times):
            k = r*len(a.times)+j
            cmd.extend(['-ss',str(t),'-threads','1','-i',str(video.resolve())])
            graph.append(f'[{k}:v]scale={a.width}:{h}:force_original_aspect_ratio=decrease,pad={a.width}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1[v{k}]')
            row.append(f'[v{k}]')
        if len(row)>1:
            graph.append(''.join(row)+f'hstack={len(row)}[r{r}]')
            rows.append(f'[r{r}]')
        else:
            rows.extend(row)
    graph.append(''.join(rows)+f'vstack={len(rows)}')
    subprocess.run(cmd+['-filter_complex',';'.join(graph),'-frames:v','1','-q:v','2',str(a.out.resolve())],check=True)
    if not a.out.is_file() or not a.out.stat().st_size:
        p.error('No frame decoded. Move the last sample earlier.')
    print('Rows',*[v.name for v in a.videos], 'Columns (seconds)', *a.times)

if __name__ == '__main__':
    main()
