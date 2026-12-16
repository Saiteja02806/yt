"""Build-time character audit, run inside Blender right after a shot is built (user, 28 Nov 2026:
"these issues need to be found automatically").

  outline_check(scene)        every character head/body/hat carries the kit ink outline (>= 80% of K.OUTLINE).
                              Catches the Ep 14 drift to a 0.0046 hairline outline.
  tabletop_check(scene, cam)  no character body enters a tabletop / desk top the camera looks DOWN onto
                              (camera above the top surface): the body then reads as a bust standing on the table
                              (Ep 14 s04, the judge at 0:09). Sampled at several frames of the shot.
  sameness_check(looks)       no two people in the cast share 3+ of: headwear, build, eyes, coat colour, signature.
                              Catches "all the characters look the same" (Ricks: each person changes 4 of 6).
Each returns a list of "FAIL ..." strings; empty = pass.  Usage from a build script:
    import blend_audit as BA; for m in BA.run(sc): print("AUDIT", m)
"""
import bpy
from mathutils import Vector

INK_MIN_FRAC = 0.8


def _ink_thick(o):
    for md in o.modifiers:
        if md.type == 'SOLIDIFY' and md.use_flip_normals:
            return md.thickness
    return 0.0


def outline_check(sc, kit_outline=0.0145):
    out = []
    for o in sc.objects:
        if o.type != 'MESH' or not o.get("hh_char") or o.hide_render:
            continue
        n = o.name
        if any(k in n for k in ("btn", "_bob", "badge", "knob")):      # tiny trims carry a light line or none, by design
            continue
        if n.endswith(("_skull", "_body")) or any(k in n for k in ("_crown", "_brim", "_helm", "_wigtop", "_thcrown", "_bncrown", "_cap")):
            t = _ink_thick(o)
            if t < kit_outline * INK_MIN_FRAC * (0.6 if any(k in n for k in ("band", "cuff")) else 1.0):
                out.append(f"FAIL outline {n}: ink {t:.4f} < {kit_outline * INK_MIN_FRAC:.4f} (thick channel outline missing)")
    return out


def _wbbox(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]


def tabletop_check(sc, frames=None):
    cam = sc.camera
    bodies = [o for o in sc.objects if o.type == 'MESH' and o.get("hh_char") and o.name.endswith("_body") and not o.hide_render]
    props = [o for o in sc.objects if o.type == 'MESH' and not o.get("hh_char") and not o.hide_render
             and max(o.dimensions) > 0.3 and o.dimensions.z < 1.8]
    frames = frames or [sc.frame_start, (sc.frame_start + sc.frame_end) // 2, sc.frame_end]
    out, seen = [], set()
    for f in frames:
        sc.frame_set(f)
        cz = cam.matrix_world.translation.z
        for b in bodies:
            bmin, bmax = _wbbox(b)
            # the body's core, not its tilted bounding box (a 30 deg lean inflated the box into false alarms)
            for i in (0, 1):
                m = (bmax[i] - bmin[i]) * 0.15; bmin[i] += m; bmax[i] -= m
            for p in props:
                pmin, pmax = _wbbox(p)
                top = pmax[2]
                if not (bmin[0] < pmax[0] and bmax[0] > pmin[0] and bmin[1] < pmax[1] and bmax[1] > pmin[1]):
                    continue
                if bmin[2] + 0.04 < top < bmax[2] - 0.04 and cz > top + 0.05:
                    key = (b.name, p.name)
                    if key not in seen:
                        seen.add(key)
                        out.append(f"FAIL tabletop {b.name} enters top of {p.name} (top z {top:.2f}) and the camera "
                                   f"(z {cz:.2f}) looks down on it at frame {f}: reads as a bust on the table - "
                                   f"lower the camera below the top, or move the body clear")
    return out


def sameness_check(looks):
    """looks: {role: dict(hat=, build=(bw,bh,leg), eyes=, coat=(r,g,b), sig=)}"""
    out, roles = [], list(looks)
    for i, a in enumerate(roles):
        for b in roles[i + 1:]:
            A, B = looks[a], looks[b]
            same = []
            if A.get("hat") == B.get("hat"): same.append("headwear")
            if all(abs(x - y) < 0.08 for x, y in zip(A["build"], B["build"])): same.append("build")
            if A.get("eyes") == B.get("eyes"): same.append("eyes")
            if sum(abs(x - y) for x, y in zip(A["coat"], B["coat"])) < 0.25: same.append("coat colour")
            if A.get("sig") == B.get("sig"): same.append("signature")
            if len(same) >= 3:
                out.append(f"FAIL sameness {a} / {b} share {', '.join(same)} (Ricks: change at least 3 of 5)")
    return out


def run(sc):
    return outline_check(sc) + tabletop_check(sc)
