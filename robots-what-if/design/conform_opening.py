"""Conform the revised 102-frame opening, retaining the original mix and later shots."""
import argparse
import json
from pathlib import Path
import subprocess
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
WORK = Path("D:/robots-work/opening-v7")
APPROVED = Path("D:/robots-work/opening-v4")
SOURCE = ROOT / "final/robots_8b_te_v6.mp4"
FINAL = ROOT / "final/robots_8b_te_v7.mp4"
REFERENCE = Path("D:/reference videos/rick (2).mp4")
PAIR = ROOT / "preview/robots_opening_v7_vs_ricks.mp4"
GPU = ["-c:v", "h264_nvenc", "-gpu", "0", "-preset", "p5"]
COLOR = ["-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def ff(*args):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)


def track(file, selector, key):
    data = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", selector,
                                    "-show_entries", f"stream={key}", "-of", "json", str(file)])
    return json.loads(data)["streams"][0][key]


def picture(mode):
    files = [(APPROVED if i < 69 else WORK) / mode / f"{i:03}.jpg" for i in range(102)]
    if not all(p.is_file() for p in files):
        raise ValueError(f"Incomplete {mode} frames")
    h, w = cv2.imread(str(files[0])).shape[:2]
    out = WORK / (mode + "-head.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "bgr24", "-s", f"{w}x{h}",
           "-r", "30", "-i", "pipe:0", "-i", str(SOURCE), "-map", "0:v", "-map", "1:a", "-c:a", "aac",
           "-b:a", "160k", "-t", "3.4", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
           *GPU, "-b:v", "4400k" if mode == "master" else "2400k", *COLOR, str(out)]
    # Apply the established v3 daylight palette at the new camera framing.
    xx, yy = np.meshgrid(np.linspace(0,1,90,dtype="float32"),np.linspace(0,1,160,dtype="float32"))
    key = np.exp(-((xx-.16)**2/.35 + (yy-.15)**2/.36))
    band = np.clip((.57-.38*yy-xx)*4, -1, 1)*.35+.55
    field = cv2.resize(np.dstack((key-2,4*key-2,9*key+2*band-3)),(w,h),interpolation=cv2.INTER_CUBIC).astype("int16")
    x = np.arange(256)/255
    lut = np.dstack([np.clip(255*x+(4.5+s)*np.sin(np.pi*x)+2*np.cos(2*np.pi*x)*(1-x),0,255)
                     for s in [-3.6, 0, 3.6]]).astype("uint8")
    u = np.clip(yy/.54,0,1); u = u*u*(3-2*u)
    sky = cv2.resize(np.dstack((220+13*u,165+60*u,111+91*u)),(w,h),interpolation=cv2.INTER_LINEAR).astype("uint8")
    del xx, yy, key, band, u
    cv2.setNumThreads(2)
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for file in files:
            im = cv2.imread(str(file))
            mask = cv2.inRange(im,(224,181,129),(250,203,158))
            im = cv2.copyTo(sky,mask,im)
            im = cv2.add(cv2.LUT(im,lut),field,dtype=cv2.CV_8U)
            encoder.stdin.write(im.tobytes())
        encoder.stdin.close()
        if encoder.wait(): raise RuntimeError("Encode failed")
    if int(track(out,"v:0","nb_frames")) != 102: raise ValueError("Opening frame count")
    return out


def conform(head):
    # v6 has an IDR at the cut. Copy the full 1,231-frame tail and original mix.
    ff("-i",SOURCE,"-map","0:v","-c:v","copy","-f","segment","-segment_times","3.39",
       "-reset_timestamps","1",WORK/"v6-part-%d.mp4")
    assert int(track(WORK/"v6-part-0.mp4","v:0","nb_frames")) == 102
    assert int(track(WORK/"v6-part-1.mp4","v:0","nb_frames")) == 1231
    ff("-i",head,"-map","0:v:0","-c","copy",WORK/"opening-picture.mp4")
    listing = WORK / "video-list.txt"
    listing.write_text("file 'opening-picture.mp4'\nduration 3.400000\nfile 'v6-part-1.mp4'\n",encoding="ascii")
    ff("-f","concat","-safe","0","-i",listing,"-i",SOURCE,"-map","0:v","-map","1:a","-c","copy",
       "-video_track_timescale","15360","-movflags","+faststart",FINAL)
    assert int(track(FINAL,"v:0","nb_frames")) == 1333


def comparison():
    w, h, space, bar = 540, 960, 8, 62
    label = Image.new("RGB",(w*2+space,bar),"#192029")
    draw = ImageDraw.Draw(label)
    font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf",26)
    for i,(txt,col) in enumerate([("ROBO  /  V7","#8BE3ED"),("RICK’S  /  REFERENCE","#F3D9AD")]):
        draw.text((i*(w+space)+24,12),txt,font=font,fill=col)
    label.save(WORK/"pair-label.png")
    ff("-i",FINAL,"-i",REFERENCE,"-i",WORK/"pair-label.png","-filter_complex",
       "[0:v]trim=duration=3.4,setpts=PTS-STARTPTS,fps=30,scale=540:960,setsar=1,pad=548:960:0:0:color=0x192029[l];"
       "[1:v]trim=duration=3.4,setpts=PTS-STARTPTS,fps=30,scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:(ow-iw)/2:(oh-ih)/2,setsar=1[r];"
       "[l][r]hstack,pad=1088:1022:0:62:color=0x192029[p];[p][2:v]overlay[v]",
       "-map","[v]","-map","0:a","-t","3.4",*GPU,"-b:v","5M",*COLOR,"-c:a","aac","-b:a","160k",
       "-movflags","+faststart",PAIR)
    assert int(track(PAIR,"v:0","nb_frames")) == 102
    # The rail character crouches earlier. Pair the low poses at their own source times
    # and keep the video comparison itself at the original pace.
    pose_label = Image.new("RGB", (w*2+space, bar+h), "#192029")
    draw = ImageDraw.Draw(pose_label)
    for column, (source, frame, title, color) in enumerate([
        (FINAL, 89, "ROBO V7   /   2.97 s", "#8BE3ED"),
        (REFERENCE, 33, "RICK’S   /   1.10 s", "#F3D9AD"),
    ]):
        capture = cv2.VideoCapture(str(source), cv2.CAP_FFMPEG, [cv2.CAP_PROP_N_THREADS,1])
        try:
            capture.set(cv2.CAP_PROP_POS_FRAMES,frame)
            ok, im = capture.read()
            if not ok: raise ValueError(f"Missing comparison pose at frame {frame}")
        finally:
            capture.release()
        im = cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
        left = column * (w+space)
        pose_label.paste(Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)),(left,bar))
        draw.text((left+24,12),title,font=font,fill=color)
    pose_label.save(ROOT/"preview/robots_crouch_v7_vs_ricks.jpg",quality=94)


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("mode",choices=["preview","master"])
    mode=parser.parse_args().mode
    print(subprocess.check_output(["nvidia-smi","--query-gpu=name,utilization.gpu,memory.used","--format=csv,noheader"],text=True))
    output=picture(mode)
    if mode == "master":
        conform(output)
        comparison()
    print(output)
