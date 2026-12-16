import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


project = Path(__file__).resolve().parents[1]
samples = json.loads((project / "review" / "motion-source-samples.json").read_text(encoding="utf-8"))
joints = {name: index for index, name in enumerate(samples["joints"])}
clips = {clip["clip"]: clip for clip in samples["clips"]}
rows = [
    ("16_33", "Walk and settle", "The final step shortens before the pelvis comes to rest.",
     [(0.50, "Walk"), (1.25, "Last full step"), (1.55, "Brake"), (1.85, "Settle"), (2.25, "Hold")]),
    ("69_70", "Lower and rise", "The pelvis starts lowering before the hands reach their low point.",
     [(1.90, "Approach"), (2.25, "Decelerate"), (2.55, "Lower"), (3.05, "Low reach"), (3.85, "Rise")]),
    ("81_06", "Brace and push", "The forward lean develops, then the knees and pelvis drop under load.",
     [(0.35, "Upright"), (1.00, "Lean in"), (1.55, "Reach"), (2.00, "Load"), (2.65, "Carry effort")]),
    ("81_07", "Low pull", "The deep start and sustained hand height make this a different effort pattern.",
     [(0.45, "Hinge"), (1.05, "Lower"), (1.75, "Low brace"), (2.45, "Rise"), (3.25, "Pull")]),
]

font_dir = Path("C:/Windows/Fonts")
fonts = {
    "title": ImageFont.truetype(str(font_dir / "segoeuib.ttf"), 50),
    "heading": ImageFont.truetype(str(font_dir / "segoeuib.ttf"), 33),
    "tag": ImageFont.truetype(str(font_dir / "segoeuib.ttf"), 22),
    "small": ImageFont.truetype(str(font_dir / "segoeui.ttf"), 19),
}
canvas = Image.new("RGB", (1536, 1060), "#101820")
draw = ImageDraw.Draw(canvas)
draw.text((56, 34), "How a body takes weight", font=fonts["title"], fill="#f4f2e9")
draw.text((60, 103), "Four recorded CMU performances from The Stuck Needle asset kit",
          font=fonts["tag"], fill="#bcd1d4")
draw.text((60, 1001), "Poses centered on the pelvis. Times are from the original takes. "
          "Highlighted limbs mark the actor’s right side.", font=fonts["small"], fill="#bcd1d4")

paths = (
    ("RightUpLeg RightLeg RightFoot RightToeBase", "#fab861"),
    ("RightArm RightForeArm RightHand", "#fab861"),
    ("LeftUpLeg LeftLeg LeftFoot LeftToeBase", "#75aeb8"),
    ("LeftArm LeftForeArm LeftHand", "#75aeb8"),
    ("Hips RightUpLeg", "#e7e8d9"), ("Hips LeftUpLeg", "#e7e8d9"),
    ("Hips Spine Spine1 Neck Head", "#e7e8d9"),
    ("Neck RightArm", "#e7e8d9"), ("Neck LeftArm", "#e7e8d9"),
)

for row, (name, title, explanation, beats) in enumerate(rows):
    top = 153 + row * 207
    draw.rounded_rectangle((51, top, 1485, top + 190), radius=15, fill="#172732")
    draw.text((69, top + 17), name, font=fonts["tag"], fill="#fab861")
    draw.text((69, top + 53), title, font=fonts["heading"], fill="#f4f2e9")
    words = explanation.split()
    lines = [""]
    for word in words:
        candidate = (lines[-1] + " " + word).strip()
        if lines[-1] and draw.textlength(candidate, font=fonts["small"]) > 318:
            lines.append(word)
        else:
            lines[-1] = candidate
    draw.multiline_text((72, top + 105), "\n".join(lines), font=fonts["small"], fill="#bacdd4", spacing=4)
    clip = clips[name]
    frames, poses = zip(*clip["pose_samples"])
    times = np.array(frames) * clip["frame_time"]
    poses = np.array(poses)
    floor = min(np.min(poses[:, joints[joint], 2]) for joint in ("LeftToeBase", "RightToeBase"))
    for cell, (timestamp, label) in enumerate(beats):
        index = int(np.argmin(np.abs(times - timestamp)))
        pose = poses[index]
        origin = 496 + 215 * cell
        ground = top + 137
        left = pose[joints["LeftUpLeg"], :2] - pose[joints["RightUpLeg"], :2]
        left /= np.linalg.norm(left)
        forward = np.array([left[1], -left[0]])
        oblique = 0.92 * forward + 0.38 * left
        x = (pose[:, :2] - pose[joints["Hips"], :2]) @ oblique
        points = list(zip(origin + 69 * x, ground - 69 * (pose[:, 2] - floor)))
        draw.line((origin - 72, ground, origin + 72, ground), fill="#35505b", width=2)
        for path, color in paths:
            chain = [points[joints[joint]] for joint in path.split()]
            draw.line(chain, fill=color, width=4, joint="curve")
        for joint in ("Head", "Hips", "RightHand", "LeftHand"):
            px, py = points[joints[joint]]
            radius = 7 if joint == "Head" else 4
            color = "#fab861" if joint == "RightHand" else "#e7e8d9"
            draw.ellipse((px - radius, py - radius, px + radius, py + radius), fill=color)
        draw.text((origin, top + 146), label, font=fonts["tag"], fill="#f4f2e9", anchor="mt")
        draw.text((origin, top + 172), f"{times[index]:.2f}s", font=fonts["small"],
                  fill="#bcd1d4", anchor="mt")

canvas.save(project / "asset-study" / "motion-study.png")
