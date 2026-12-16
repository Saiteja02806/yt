"""Archive local portrait reference frames and candidate transitions at native timing."""

import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess

import cv2
import numpy as np
from PIL import Image, ImageDraw


TILE_WIDTH, TILE_HEIGHT = 90, 160
COLS, ROWS = 8, 6
PER_SHEET = COLS * ROWS


def probe(source):
    info = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_streams', '-show_frames',
        '-show_entries', 'stream=width,height,avg_frame_rate,nb_frames,duration:frame=best_effort_timestamp_time,pict_type',
        '-of', 'json', str(source),
    ])
    data = json.loads(info)
    return data['streams'][0], data['frames']


def save_sheet(items, path):
    height = TILE_HEIGHT + 20
    sheet = Image.new('RGB', (COLS * TILE_WIDTH, ((len(items) + COLS - 1) // COLS) * height), '#1b1d23')
    draw = ImageDraw.Draw(sheet)
    for slot, (index, time, frame) in enumerate(items):
        x, y = slot % COLS * TILE_WIDTH, slot // COLS * height
        sheet.paste(Image.fromarray(frame), (x, y + 17))
        draw.text((x + 2, y + 1), f'{index:05} {time:05.2f}', fill='#eee9de')
    sheet.save(path, quality=84, optimize=True)


def frame_metrics(rgb, previous, previous_gray, previous_hist):
    small = cv2.resize(rgb, (54, 96), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(small, cv2.COLOR_RGB2HSV)
    gray = cv2.cvtColor(small, cv2.COLOR_RGB2GRAY)
    hist = cv2.calcHist([hsv], [0, 1], None, [24, 8], [0, 180, 0, 256])
    cv2.normalize(hist, hist, norm_type=cv2.NORM_L1)
    if previous is None:
        return (small, gray, hist), (0, 0, 0, 0, 0, float(gray.mean()))
    pixel_delta = float(cv2.absdiff(small, previous).mean()) / 255
    hist_delta = float(cv2.compareHist(hist, previous_hist, cv2.HISTCMP_BHATTACHARYYA))
    flow = cv2.calcOpticalFlowFarneback(previous_gray, gray, None, 0.5, 2, 12, 2, 5, 1.2, 0)[5:-5, 5:-5]
    dx, dy = np.median(flow.reshape(-1, 2), axis=0)
    movement = float(np.median(np.linalg.norm(flow, axis=2)))
    return (small, gray, hist), (pixel_delta, hist_delta, float(dx), float(dy), movement, float(gray.mean()))


def index_clip(source, target):
    stream, timing = probe(source)
    target.mkdir(parents=True, exist_ok=True)
    native = target / 'native'
    native.mkdir(exist_ok=True)
    overview = target / 'overview'
    overview.mkdir(exist_ok=True)
    timing_rows = []
    candidates = []
    thumbs, sparse = [], []
    previous = (None, None, None)
    next_sample = 0.0
    frame_size = TILE_WIDTH * TILE_HEIGHT * 3
    command = ['ffmpeg', '-nostdin', '-v', 'error', '-i', str(source), '-map', '0:v:0', '-an',
               '-vf', f'scale={TILE_WIDTH}:{TILE_HEIGHT}:flags=area', '-fps_mode', 'passthrough',
               '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-threads', '1', 'pipe:1']
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        for index, stamp in enumerate(timing):
            raw = decoder.stdout.read(frame_size)
            if len(raw) != frame_size:
                raise RuntimeError(f'{source.name}: decode stopped at source frame {index}')
            time = float(stamp['best_effort_timestamp_time'])
            rgb = np.frombuffer(raw, dtype=np.uint8).reshape(TILE_HEIGHT, TILE_WIDTH, 3)
            previous, metrics = frame_metrics(rgb, *previous)
            pixel, hist, dx, dy, movement, luma = metrics
            if pixel >= 0.121 and (hist >= 0.255 or pixel >= 0.219):
                candidates.append((index, time, pixel, hist))
            sheet = f'native/frames-{index // PER_SHEET + 1:03}.jpg'
            cell = index % PER_SHEET
            timing_rows.append([index, stamp['best_effort_timestamp_time'], stamp.get('pict_type'), sheet, cell // COLS + 1,
                                cell % COLS + 1, f'{pixel:.5f}', f'{hist:.5f}', f'{dx:.4f}', f'{dy:.4f}', f'{movement:.4f}', f'{luma:.2f}'])
            thumbs.append((index, time, rgb))
            if len(thumbs) == PER_SHEET or index == len(timing) - 1:
                save_sheet(thumbs, target / sheet)
                thumbs = []
            if time + 0.001 >= next_sample or index == len(timing) - 1:
                sparse.append((index, time, rgb))
                next_sample += 0.5
        if decoder.stdout.read(1) or decoder.wait() != 0:
            raise RuntimeError(f'{source.name}: packet timestamps and decoded frame counts differ')

    for start in range(0, len(sparse), PER_SHEET):
        save_sheet(sparse[start:start + PER_SHEET], overview / f'overview-{start // PER_SHEET + 1:02}.jpg')
    with (target / 'frames.csv').open('w', newline='', encoding='utf-8') as fid:
        writer = csv.writer(fid)
        writer.writerow(['frame', 'pts_seconds', 'picture_type', 'sheet', 'row', 'column', 'rgb_delta', 'hist_distance',
                         'image_dx_analysis_px', 'image_dy_analysis_px', 'median_flow_analysis_px', 'mean_luma_8bit'])
        writer.writerows(timing_rows)
    with (target / 'transition-candidates.csv').open('w', newline='', encoding='utf-8') as fid:
        writer = csv.writer(fid)
        writer.writerow(['frame', 'pts_seconds', 'rgb_delta', 'hist_distance'])
        writer.writerows([(frame, f'{time:.6f}', f'{pixel:.5f}', f'{hist:.5f}') for frame, time, pixel, hist in candidates])
    with source.open('rb') as fid:
        digest = hashlib.file_digest(fid, 'sha256').hexdigest()
    meta = {'input': str(source.resolve()), 'sha256': digest, **stream, 'decoded_frames': len(timing),
            'native_sheets': (len(timing) + PER_SHEET - 1) // PER_SHEET,
            'overview_frames': len(sparse), 'transition_candidates': len(candidates)}
    (target / 'source.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'{target.name}: {len(timing)} frames, {len(sparse)} review thumbnails, {len(candidates)} transition candidates', flush=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path)
    cli.add_argument('target', type=Path)
    args = cli.parse_args()
    index_clip(args.source, args.target)


if __name__ == '__main__':
    main()
