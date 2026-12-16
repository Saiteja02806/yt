from pathlib import Path
from math import cos, sin, pi
import json
import re
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parent.parent
SOURCE = PROJECT/'episode-11-casino'/'ep11-v11-sfx.mp4'
WORDS = PROJECT/'hidden-hands-video'/'src'/'three'/'ep11_words.json'
FPS, W, H = 30, 864, 1536
FIRST, MACRO, RETURN, END = 1231, 1287, 1507, 1660
SOURCE_STARTS = [1231,1287,1359,1430,1507,1569,1619]
CAPTION = ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', 77)
LABEL = ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf', 31)
GOLD = (255, 214, 122)
MINT = (197, 247, 222)
DARK = (18, 32, 30)


def captions():
    words = json.loads(WORDS.read_text(encoding='utf-8'))
    groups = []
    group = []
    for i, word in enumerate(words):
        group.append(word)
        if len(group) == 2 or re.search(r"[.,?!:;][\"']?$", word['w']) or i == len(words)-1:
            text = ' '.join(w['w'] for w in group).rstrip('.,:;').strip('"')
            groups.append((group[0]['t'], group[-1]['end']+.15, text))
            group = []
    return [(s, min(e, groups[i+1][0] if i+1<len(groups) else 65.15), value)
            for i,(s,e,value) in enumerate(groups)]


def screen(x, y, scale, cx, cy):
    return (W/2+(x-cx)*H/scale,H/2-(y-cy)*H/scale)


def callout(draw, text, position, ends, color):
    x,y = position
    (x1,y1),(x2,y2) = ends
    mid = (x1+x2)/2
    draw.line([(x,y+28),(x,y+38),(mid,y+67),(mid,y1)],width=2,fill=DARK)
    draw.line([(x1,y1),(x2,y2)],width=5,fill=DARK)
    draw.line([(x1,y1),(x2,y2)],width=2,fill=color)
    for xx, yy in ends:
        draw.line((xx,yy-8,xx,yy+8),width=5,fill=DARK)
        draw.line((xx,yy-8,xx,yy+8),width=2,fill=color)
    text_width = draw.textlength(text,font=LABEL)
    draw.rounded_rectangle((x-text_width/2-14,y-23,x+text_width/2+14,y+23),radius=10,fill=DARK)
    draw.text((x,y),text,font=LABEL,anchor='mm',fill=color)


def compose(frame, all_captions):
    img=Image.open(ROOT/f'frame-{frame:04d}.jpg').convert('RGB')
    if frame>=144:
        t=(frame-144)/76
        u=min(1,max(0,(t-.12)/.68))
        angle=-pi*u*u*(3-2*u)
        scale=7.8-.08*t
        speed=180*6*u*(1-u)/(76*.68)
        if speed>.15:
            center=screen(0,0,scale,0,-.08)
            texture=img.filter(ImageFilter.GaussianBlur(2.2))
            blurred=None
            for i in range(7):
                offset=(i/6-.5)*speed*.95
                exposure=texture.rotate(offset,resample=Image.Resampling.BICUBIC,center=center)
                blurred=exposure if blurred is None else Image.blend(blurred,exposure,1/(i+1))
            mask=Image.new('L',img.size)
            corners=[(-.95,-1.42),(.95,-1.42),(.95,1.42),(-.95,1.42)]
            region=[screen(x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),scale,0,-.08)
                    for x,y in corners]
            ImageDraw.Draw(mask).polygon(region,fill=int(255*min(1,speed/1.2)))
            img=Image.composite(blurred,img,mask.filter(ImageFilter.GaussianBlur(6)))
    draw=ImageDraw.Draw(img)
    if 86<=frame<=143:
        t=(frame-73)/70
        scale=4.96-.23*t
        cx=-.015+.05*t
        callout(draw,'WIDE EDGE',(146,108),[screen(-1.18,.96,scale,cx,-.20),screen(-1.18+2.36*83/900,.96,scale,cx,-.20)],MINT)
        callout(draw,'THIN EDGE',(715,108),[screen(1.18-2.36*27/900,.96,scale,cx,-.20),screen(1.18,.96,scale,cx,-.20)],GOLD)
    elif frame>=144:
        x=1.18-2.36*13.5/900
        edge=[screen(x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),scale,0,-.08)
              for y in (-1.08,1.08)]
        draw.line(edge,fill=DARK,width=12)
        draw.line(edge,fill=GOLD,width=7)
        for xx,yy in edge:
            draw.ellipse((xx-4,yy-4,xx+4,yy+4),fill=GOLD)
    absolute=(MACRO+frame-1)/FPS
    caption=next((v for s,e,v in all_captions if s<=absolute<e),None)
    if caption:
        draw.text((W//2,1073),caption,font=CAPTION,anchor='mt',fill='white',stroke_width=7,stroke_fill='#111111')
    return img


def export_inserts():
    all_captions=captions()
    command=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24',
             '-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast',
             '-crf','14','-pix_fmt','yuv420p',str(ROOT/'inserts.mp4')]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
        for frame in range(1, RETURN-MACRO+1):
            encoder.stdin.write(compose(frame,all_captions).tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Insert encoding failed')


def export_sample(gain):
    start=MACRO-FIRST
    end=RETURN-FIRST
    duration=END-FIRST
    grade="curves=all='0/0 0.58/0.58 0.84/0.80 1/0.91',scale=out_range=tv,format=yuv420p,setsar=1"
    graph=(f'[0:v]trim=start_frame=2:end_frame={start},setpts=PTS-STARTPTS,tpad=start=2:start_mode=clone,{grade}[pre];'
           '[1:v]scale=1080:1920:flags=lanczos:out_range=tv,format=yuv420p,setsar=1[mid];'
           f'[0:v]trim=start_frame={end}:end_frame={duration},setpts=PTS-STARTPTS,{grade}[post];'
           '[pre][mid][post]concat=n=3:v=1:a=0[video];'
           f'[0:a]atrim=duration={duration/FPS},asetpts=PTS-STARTPTS,volume={gain}dB,'
           f'alimiter=limit=0.88:level=false:latency=true,afade=t=in:d=0.020,'
           f'afade=t=out:st={duration/FPS-.13:.3f}:d=0.13[audio]')
    out=ROOT/'The Same Deck.mp4'
    command=['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',f'{FIRST/FPS:.9f}','-i', str(SOURCE),
             '-i',str(ROOT/'inserts.mp4'),'-filter_complex',graph,'-map','[video]','-map','[audio]',
             '-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-r',str(FPS),
             '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
             '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',str(out)]
    subprocess.run(command, check=True)
    timeline='const STARTS = ['+', '.join(f'{(frame-FIRST)/FPS:.6f}' for frame in SOURCE_STARTS)+'];\nconst CFG = [];\n'
    (ROOT/'timeline.tsx').write_text(timeline,encoding='utf-8')
    return out


if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='preview':
        for frame in (34,106,144,182,218):
            compose(frame,captions()).resize((432,768)).save(ROOT/f'finish-preview-{frame:03d}.jpg')
    else:
        if not (ROOT/'inserts.mp4').exists() or '--refresh-inserts' in sys.argv:
            export_inserts()
        print(export_sample(float(sys.argv[1]) if len(sys.argv)>1 else 0))
