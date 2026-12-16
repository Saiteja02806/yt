"""Frame probe: reads EVERY frame of a built shot (.blend) and flags motion/staging mistakes WITHOUT rendering (seconds).

Run inside Blender (CPU only, safe while the GPU renders something else):
  blender -b -P frame_probe.py -- D:\\ep\\blend\\s10.blend [--json out.json]

Characters are found by their "<name>_head" empties (ricks-character-generator rigs; hh_kit rigs work too).
Checks, per frame (thresholds in CFG):
  JUMP        head moves > 8 mm vertically in one frame while the character is NOT walking (hops, popping bounces)
  BACKWARDS   the character moves > 0.15 m/s but faces away from its direction of travel (wrong rot sign)
  HAND_IN     a hand sits inside its own body (arm swings through the torso, flicker)
  CROPPED     a character's head is partly outside the frame (top/bottom/side) while its centre is in frame
  TINY        the shot's biggest character head is < 4% of the frame height for the whole shot (rule: 40-70% figures)
  HIDDEN      a character's head is blocked by another object for > 30% of its visible frames (ray from camera)
  VOID        > 25% of camera rays hit nothing (the camera looks past the set edge) on interior shots
  FACE_AWAY   the main character shows the back of its head to the camera for > 50% of the shot
Prints one line per finding with the frame range, and a summary line "PROBE <shot> pass" or "PROBE <shot> N findings".
"""
import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

CFG = dict(jump_mm=8.0, walk_speed=0.15, back_dot=-0.3, hand_in=0.80, tiny=0.04, hidden=0.30, void=0.25, away=0.5)


def ranges(frames):
    out, s, p = [], None, None
    for f in frames:
        if s is None: s = p = f
        elif f == p + 1: p = f
        else: out.append((s, p)); s = p = f
    if s is not None: out.append((s, p))
    return ", ".join(f"{a}" if a == b else f"{a}-{b}" for a, b in out)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    path = argv[0]; out_json = argv[argv.index("--json") + 1] if "--json" in argv else None
    bpy.ops.wm.open_mainfile(filepath=path)
    sc = bpy.context.scene; cam = sc.camera; dg = bpy.context.evaluated_depsgraph_get()
    sid = path.replace("\\", "/").split("/")[-1].replace(".blend", "")
    heads = [o for o in bpy.data.objects if o.type == 'EMPTY' and o.name.endswith("_head")]
    chars = []
    for h in heads:
        n = h.name[:-5]; root = bpy.data.objects.get(n)
        body = bpy.data.objects.get(n + "_body"); skull = bpy.data.objects.get(n + "_skull")
        hands = [bpy.data.objects.get(n + k) for k in ("_handL", "_handR")]
        chars.append(dict(name=n, head=h, root=root or h, body=body, skull=skull, hands=[x for x in hands if x]))
    F0, F1 = sc.frame_start, sc.frame_end
    data = {c["name"]: [] for c in chars}
    void_hits = []
    for f in range(F0, F1 + 1):
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        cm = cam.matrix_world; cpos = cm.translation
        for c in chars:
            hw = c["head"].matrix_world.translation.copy()
            rp = c["root"].matrix_world.translation.copy()
            fwd = (c["root"].matrix_world.to_3x3() @ Vector((0, -1, 0))); fwd.z = 0
            rec = dict(f=f, hz=hw.z, root=rp, fwd=fwd.normalized() if fwd.length else fwd)
            # head size on screen from the skull's world bounding box
            if c["skull"]:
                pts = [c["skull"].matrix_world @ Vector(v) for v in c["skull"].bound_box]
                ps = [world_to_camera_view(sc, cam, p) for p in pts]
                xs = [p.x for p in ps]; ys = [p.y for p in ps]; zs = [p.z for p in ps]
                rec.update(x0=min(xs), x1=max(xs), y0=min(ys), y1=max(ys), front=min(zs) > 0)
                ctr = world_to_camera_view(sc, cam, hw); rec["ctr"] = (ctr.x, ctr.y, ctr.z)
                # occlusion: ray from camera to head centre
                d = hw - cpos; dist = d.length
                hit, loc, nrm, idx, ob, mx = sc.ray_cast(dg, cpos, d.normalized(), distance=dist - 0.05)
                rec["blocked"] = bool(hit and ob and not ob.name.startswith(c["name"]) and not ob.get("hh_char"))
                # facing: camera-to-head direction vs the head's forward
                hf = c["head"].matrix_world.to_3x3() @ Vector((0, -1, 0))
                rec["away"] = hf.dot((cpos - hw).normalized()) < -0.2
            # hand inside own body (body local ellipse)
            if c["body"]:
                inv = c["body"].matrix_world.inverted(); dims = c["body"].dimensions; sz = c["body"].scale
                bx, by, bz = dims.x / 2 / (sz.x or 1), dims.y / 2 / (sz.y or 1), dims.z / 2 / (sz.z or 1)
                ins = False
                for hd in c["hands"]:
                    p = inv @ hd.matrix_world.translation
                    if abs(p.z) < bz * 0.9 and (p.x / bx) ** 2 + (p.y / by) ** 2 < CFG["hand_in"] ** 2:
                        ins = True
                rec["hand_in"] = ins
            data[c["name"]].append(rec)
        if (f - F0) % 10 == 0:          # void rays on a 5x9 grid
            miss = 0; tot = 0
            fr = cam.data.view_frame(scene=sc)
            for i in range(5):
                for j in range(9):
                    u = (i + 0.5) / 5; v = (j + 0.5) / 9
                    top = fr[0].lerp(fr[3], u); bot = fr[1].lerp(fr[2], u)
                    p = cm @ bot.lerp(top, v)
                    hit, *_ = sc.ray_cast(dg, cpos, (p - cpos).normalized(), distance=200)
                    tot += 1; miss += 0 if hit else 1
            void_hits.append((f, miss / tot))
    findings = []
    fps = sc.render.fps or 30
    for c in chars:
        R = data[c["name"]]
        walk = set()
        for a, b in zip(R, R[1:]):
            v = (b["root"] - a["root"]); v.z = 0; sp = v.length * fps
            if sp > CFG["walk_speed"]:
                walk.add(b["f"])
                if a["fwd"].length and v.normalized().dot(a["fwd"]) < CFG["back_dot"]:
                    findings.append(("BACKWARDS", c["name"], b["f"]))
        # a HOP = the head dips/rises > jump_mm and comes back within 6 frames (a smooth kneel or sit-down is not a hop)
        for i in range(1, len(R) - 1):
            if R[i]["f"] in walk: continue
            win = R[max(0, i - 3): i + 4]
            if any(r["f"] in walk for r in win): continue
            hz = [r["hz"] for r in win]; lo, hi = min(hz), max(hz)
            e0, e1 = hz[0], hz[-1]
            if (hi - lo) * 1000 > CFG["jump_mm"] * 1.5 and abs(e1 - e0) * 1000 < CFG["jump_mm"] * 0.6:
                findings.append(("JUMP", c["name"], R[i]["f"]))
        for r in R:
            if r.get("hand_in"): findings.append(("HAND_IN", c["name"], r["f"]))
            if "ctr" in r and r["front"] and 0 < r["ctr"][0] < 1 and 0 < r["ctr"][1] < 1 and r["f"] not in walk:
                if r["y1"] > 1.02 or r["y0"] < -0.02 or r["x0"] < -0.02 or r["x1"] > 1.02:
                    r["crop"] = True
        run = []
        for r in R + [dict(f=-99)]:
            if r.get("crop"): run.append(r["f"]); continue
            if len(run) >= 10: findings.extend(("CROPPED", c["name"], f) for f in run)
            run = []
        vis = [r for r in R if "ctr" in r and r["front"] and 0 < r["ctr"][0] < 1 and 0 < r["ctr"][1] < 1]
        if vis:
            blk = sum(1 for r in vis if r["blocked"]) / len(vis)
            if blk > CFG["hidden"]: findings.append(("HIDDEN", c["name"], f"{blk:.0%} of visible frames"))
            aw = sum(1 for r in vis if r["away"]) / len(vis)
            if aw > CFG["away"]: findings.append(("FACE_AWAY", c["name"], f"{aw:.0%} of visible frames"))
    sizes = [max((r["y1"] - r["y0"]) for r in data[c["name"]] if "y1" in r) for c in chars if any("y1" in r for r in data[c["name"]])]
    if chars and sizes and max(sizes) < CFG["tiny"]:
        findings.append(("TINY", "all", f"biggest head {max(sizes):.1%} of frame height"))
    vv = [f for f, m in void_hits if m > CFG["void"]]
    if vv:
        findings.append(("VOID", "camera", f"frames {ranges(vv)} (rays hitting nothing; ok only for open sky)"))
    # report grouped by kind + character
    grp = {}
    for k, n, f in findings:
        grp.setdefault((k, n), []).append(f)
    lines = []
    for (k, n), fs in grp.items():
        fr = ranges(fs) if all(isinstance(x, int) for x in fs) else "; ".join(map(str, fs))
        lines.append(f"{k:10s} {n:14s} {fr}")
    for l in lines: print("FIND", sid, l, flush=True)
    print(f"PROBE {sid} " + ("pass" if not lines else f"{len(lines)} findings"), flush=True)
    if out_json:
        json.dump([dict(kind=k, who=n, frames=str(ranges(fs) if all(isinstance(x, int) for x in fs) else fs)) for (k, n), fs in grp.items()],
                  open(out_json, "w"), indent=1)


main()
