"""Conform the two revised ranges to the existing Telugu master and verify the delivery."""
import csv
import json
from pathlib import Path
import subprocess as sp
import sys

import cv2
from PIL import Image, ImageDraw, ImageFont

here = Path(__file__).resolve().parent
review = here / "performance-review"
sprint = "--sprint" in sys.argv
old = here / ("zombie-telugu-action-fixed.mp4" if sprint else "zombie-telugu-final.mp4")
new = review / ("sprint-candidate.mp4" if sprint else "candidate.mp4")


def ff(*args):
    sp.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def streams(file):
    return json.loads(sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                                       "-of", "json", str(file)]))


prefix = "sprint-master" if sprint else "master"
ff("-i", old, "-map", "0:v", "-c", "copy", "-avoid_negative_ts", "disabled", "-f", "segment",
   "-segment_format_options", "avoid_negative_ts=disabled", "-segment_frames", "1055" if sprint else "628,886,1055",
   "-reset_timestamps", "1", review / (prefix+"-%d.mp4"))
parts = ([("sprint-master-0.mp4",1055),("sprint-shot-1055.mp4",816)] if sprint else
         [("master-0.mp4",628),("shot-628.mp4",258),("master-2.mp4",169),("final-shot-1055.mp4",816)])
concat = review/("sprint-join.txt" if sprint else "join.txt")
for name, count in parts:
    assert int(streams(review/name)["streams"][0]["nb_frames"]) == count, name
concat.write_text("".join(f"file '{name}'\nduration {count/30:.9f}\n" for name,count in parts),
                  encoding="ascii")
ff("-f", "concat", "-safe", "0", "-i", concat, "-i", old, "-map", "0:v:0", "-map", "1:a:0",
   "-c", "copy", "-movflags", "+faststart", new)

a,b = streams(old),streams(new)
for idx,keys in enumerate([["codec_name","width","height","color_range","color_space","pix_fmt",
                             "avg_frame_rate","time_base","nb_frames","duration_ts","start_pts"],
                            ["codec_name","channels","sample_rate","nb_frames","duration_ts","start_pts","time_base"]]):
    for key in keys:
        assert a["streams"][idx][key]==b["streams"][idx][key], (idx,key,a["streams"][idx][key],b["streams"][idx][key])
assert a["format"]["duration"]==b["format"]["duration"]

def packets(file,stream):
    raw=sp.check_output(["ffprobe","-v","error","-select_streams",stream,"-show_packets","-show_data_hash","sha256",
                         "-show_entries","packet=pts,dts,duration,data_hash","-of","json",str(file)])
    return json.loads(raw)["packets"]

assert packets(old,"a:0")==packets(new,"a:0"),"Telugu audio packets or timing changed"

def frames(file,out):
    ff("-i",file,"-map","0:v:0","-f","framemd5",out)
    with out.open() as handle:
        return [[item.strip() for item in row] for row in csv.reader(l for l in handle if not l.startswith("#"))]

before=frames(old,review/"original.md5")
after=frames(new,review/"corrected.md5")
assert len(before)==len(after)==1871
assert all(x[:-1]==y[:-1] for x,y in zip(before,after))
kept=range(1055) if sprint else list(range(628))+list(range(886,1055))
assert all(before[n]==after[n] for n in kept),"Untouched shot changed"

cap=cv2.VideoCapture(str(new))
samples=[(735,"Throw wind-up"),(1184,"Handle contact"),(1542,"Escape stride"),(1677,"Crossing inside"),(1707,"Door closing")]
board=Image.new("RGB",(5*199+8,389),"#18272e")
draw=ImageDraw.Draw(board)
font=ImageFont.truetype("C:/Windows/Fonts/arial.ttf",13)
for i,(frame,label) in enumerate(samples):
    cap.set(cv2.CAP_PROP_POS_FRAMES,frame)
    ok,pixels=cap.read()
    assert ok
    scaled=cv2.resize(pixels,(192,341),interpolation=cv2.INTER_AREA)
    board.paste(Image.fromarray(cv2.cvtColor(scaled,cv2.COLOR_BGR2RGB)),(6+i*199,6))
    draw.text((6+i*199,356),f"{frame/30:.2f}s  {label}",font=font,fill="#f6eada")
cap.release()
board.save(review/"sprint-encoded-check.jpg" if sprint else here/"zombie-telugu-action-check.jpg",quality=94,subsampling=0)
delivery=here/("zombie-telugu-sprint-final.mp4" if sprint else "zombie-telugu-action-fixed.mp4")
new.replace(delivery)
print(f"{len(kept)} untouched pictures identical; all {len(after)} frame timestamps match. "
      f"Telugu sound packets and timestamps identical. {b['format']['duration']}s.",flush=True)
print(delivery)
