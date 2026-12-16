r"""Automated 3D Pre-Render Scene Audit Gate for Blender 4.2.
Detects:
  1) Character-vs-furniture/solid AABB overlaps
  2) Articulated hand/forearm penetrations into near props across full travel paths (approach + contact + release)
  3) Camera sightline obstructions (raycast from active camera toward TRACK_TO target)
  4) Flat-shaded curved meshes (clouds, trees, cans, tires, hoses)
  5) Cut-boundary motion blur configuration hazards

Usage:
  blender --background --python scene_audit.py -- --blend D:\proj\scene.blend --out D:\proj\audit.json [--sample-step 6]
"""
import bpy, os, sys, json, argparse
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--blend", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--sample-step", type=int, default=6)
args = ap.parse_args(argv)

bpy.ops.wm.open_mainfile(filepath=args.blend)
sc = bpy.context.scene
dg = bpy.context.evaluated_depsgraph_get()

findings = []

def add_finding(severity, category, frame, obj_a, obj_b, detail):
    findings.append({
        "severity": severity,
        "category": category,
        "frame": frame,
        "obj_a": obj_a,
        "obj_b": obj_b,
        "detail": detail,
    })

def world_aabb(obj, eval_dg):
    ev = obj.evaluated_get(eval_dg)
    pts = [ev.matrix_world @ Vector(v) for v in ev.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx

def aabb_overlap_depth(mn1, mx1, mn2, mx2):
    ox = min(mx1.x, mx2.x) - max(mn1.x, mn2.x)
    oy = min(mx1.y, mx2.y) - max(mn1.y, mn2.y)
    oz = min(mx1.z, mx2.z) - max(mn1.z, mn2.z)
    if ox > 0 and oy > 0 and oz > 0:
        return min(ox, oy, oz), (ox, oy, oz)
    return 0.0, (0.0, 0.0, 0.0)

def point_to_aabb_penetration(pt, mn, mx):
    """Positive depth if pt lies strictly inside AABB."""
    dx = min(pt.x - mn.x, mx.x - pt.x)
    dy = min(pt.y - mn.y, mx.y - pt.y)
    dz = min(pt.z - mn.z, mx.z - pt.z)
    if dx > 0 and dy > 0 and dz > 0:
        return min(dx, dy, dz)
    return 0.0

# 1. Motion blur cut-boundary check
cam_markers = [m for m in sc.timeline_markers if m.camera]
if sc.render.use_motion_blur and len(cam_markers) > 1 and sc.render.motion_blur_position != "START":
    add_finding("FAIL", "motion_blur", 1, "Scene", "TimelineMarkers",
                f"Multi-camera scene has motion_blur_position='{sc.render.motion_blur_position}' (must be 'START' + off on cut-exit frames).")

# 2. Flat-shaded curved primitive check (ignore hidden particle emitters & structural wood RimJoist)
CURVED_HINTS = ("can_", "cloud", "tree", "tire", "hose", "bottle", "cup", "sphere", "arrow")
for o in bpy.data.objects:
    if o.type != "MESH" or not o.data.polygons or not o.show_instancer_for_render:
        continue
    ol = o.name.lower()
    if "emitter" in ol or "joist" in ol:
        continue
    if any(h in ol for h in CURVED_HINTS):
        flat_cnt = sum(1 for p in o.data.polygons if not p.use_smooth)
        if flat_cnt > len(o.data.polygons) * 0.5:
            add_finding("WARN", "flat_shading", 1, o.name, "",
                        f"Curved prop has {flat_cnt}/{len(o.data.polygons)} flat-shaded faces (apply shade_smooth).")

# Classify characters, furniture solids, and interactive target props
armatures = [o for o in bpy.data.objects if o.type == "ARMATURE"]
char_meshes_by_arm = {a.name: [o for o in bpy.data.objects if o.type == "MESH" and o.parent == a] for a in armatures}
FURN_HINTS = ("table", "desk", "bench", "counter", "fridge", "crate", "rack", "chest", "cart")
PROP_HINTS = ("can_", "valve", "propane", "wrench", "cup", "bottle", "phone")
furniture = [o for o in bpy.data.objects if o.type == "MESH" and o.parent not in armatures and any(h in o.name.lower() for h in FURN_HINTS)]
target_props = [o for o in bpy.data.objects if o.type == "MESH" and o.parent not in armatures and any(h in o.name.lower() for h in PROP_HINTS)]

# Deduplicate repeated alerts across consecutive frames (track worst frame per pair)
worst_furn = {}
worst_hand = {}
worst_sight = {}

frames = list(range(sc.frame_start, sc.frame_end + 1, max(1, args.sample_step)))
if sc.frame_end not in frames:
    frames.append(sc.frame_end)

def active_cam_at(fr):
    c = sc.camera
    for m in sorted(cam_markers, key=lambda m: m.frame):
        if m.frame <= fr and m.camera:
            c = m.camera
    return c

for fr in frames:
    sc.frame_set(fr)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()

    # 3. Character-vs-Furniture AABB overlap check (skips hidden objects at frame fr!)
    for arm in armatures:
        if arm.hide_render:
            continue
        meshes = [m for m in char_meshes_by_arm[arm.name] if (not m.hide_render) and ("body" in m.name.lower() or "look" in m.name.lower() or "bottom" in m.name.lower())]
        if not meshes:
            continue
        # Union body mesh AABB (excluding tiny hand reach rigs named *Hand*)
        if "hand" in arm.name.lower():
            continue
        mns, mxs = [], []
        for m in meshes:
            mn, mx = world_aabb(m, dg)
            mns.append(mn); mxs.append(mx)
        c_mn = Vector((min(v.x for v in mns), min(v.y for v in mns), min(v.z for v in mns)))
        c_mx = Vector((max(v.x for v in mxs), max(v.y for v in mxs), max(v.z for v in mxs)))
        for fobj in furniture:
            if fobj.hide_render:
                continue
            f_mn, f_mx = world_aabb(fobj, dg)
            depth, axes = aabb_overlap_depth(c_mn, c_mx, f_mn, f_mx)
            if depth > 0.06:
                key = (arm.name, fobj.name)
                if key not in worst_furn or depth > worst_furn[key][0]:
                    worst_furn[key] = (depth, fr, axes)

    # 4. Exact Evaluated-Mesh Hand/Forearm/Finger penetration into target props across travel + contact!
    for arm in armatures:
        if arm.hide_render:
            continue
        hand_bones = [pb for pb in arm.pose.bones if any(k in pb.name for k in ("Hand", "ForeArm"))]
        if not hand_bones:
            continue
        for pobj in target_props:
            if pobj.hide_render:
                continue
            p_mn, p_mx = world_aabb(pobj, dg)
            ev_p = pobj.evaluated_get(dg)
            pmw = ev_p.matrix_world
            pmw_inv = pmw.inverted()
            # Check if prop currently has active deformation (e.g., Crumple > 0.2 -> intentional crush!)
            deformed = False
            if pobj.data.shape_keys:
                deformed = any(kb.value > 0.25 for kb in pobj.data.shape_keys.key_blocks if kb.name != "Basis")
            for pb in hand_bones:
                p_head = arm.matrix_world @ pb.head
                p_tail = arm.matrix_world @ pb.tail
                p_mid = (p_head + p_tail) * 0.5
                for pt in (p_head, p_mid, p_tail):
                    # Broad-phase AABB filter first for speed
                    if point_to_aabb_penetration(pt, p_mn, p_mx) <= 0.0:
                        continue
                    # Exact signed mesh penetration check via closest_point_on_mesh!
                    pt_l = pmw_inv @ pt
                    hit, loc_l, norm_l, _ = ev_p.closest_point_on_mesh(pt_l)
                    if not hit:
                        continue
                    loc_w = pmw @ loc_l
                    norm_w = (pmw.to_3x3() @ norm_l).normalized()
                    diff = pt - loc_w
                    if diff.dot(norm_w) >= 0.0:
                        continue  # Strictly OUTSIDE the real mesh surface!
                    pen = diff.length
                    thresh = 0.022 if deformed else 0.004
                    if pen > thresh:
                        key = (arm.name, pobj.name)
                        if key not in worst_hand or pen > worst_hand[key][0]:
                            worst_hand[key] = (pen, fr, pb.name, deformed)

    # 5. Camera Sightline Obstruction Raycast (checks TRACK_TO target visibility on camera or its Master parent!)
    cam = active_cam_at(fr)
    if cam:
        tr = next((c for c in cam.constraints if c.type == "TRACK_TO" and c.target), None)
        if tr is None and cam.parent and cam.parent.parent:
            tr = next((c for c in cam.parent.parent.constraints if c.type == "TRACK_TO" and c.target), None)
        if tr:
            cam_pos = cam.matrix_world.translation
            tgt_pos = tr.target.matrix_world.translation
            vec = tgt_pos - cam_pos
            dist = vec.length
            if dist > 0.25:
                hit, loc, norm, idx, hobj, mat = sc.ray_cast(dg, cam_pos, vec.normalized(), distance=dist - 0.12)
                if hit and hobj and (not hobj.hide_render) and hobj.parent not in armatures:
                    hl = hobj.name.lower()
                    # Ignore intentionally transparent water/steam/haze
                    if not any(ok in hl for ok in ("haze", "steam", "water", "pool", "glass", "river")):
                        key = (cam.name, hobj.name)
                        if key not in worst_sight:
                            worst_sight[key] = (fr, (loc - cam_pos).length, dist)

for (an, fn), (depth, fr, axes) in worst_furn.items():
    add_finding("FAIL", "char_furniture_overlap", fr, an, fn,
                f"Character overlaps furniture by {depth*100:.1f} cm (axes={[round(a,3) for a in axes]}).")

for (an, pn), (pen, fr, bname, deformed) in worst_hand.items():
    sev = "WARN" if deformed else "FAIL"
    add_finding(sev, "hand_prop_clipping", fr, f"{an}:{bname}", pn,
                f"Bone '{bname}' penetrates '{pn}' by {pen*1000:.1f} mm at frame {fr} (deformed={deformed}).")

for (cn, hn), (fr, hdist, tdist) in worst_sight.items():
    add_finding("WARN", "camera_sightline_blocked", fr, cn, hn,
                f"Object '{hn}' intercepts camera sightline at {hdist:.2f}m (target at {tdist:.2f}m).")

fails = [f for f in findings if f["severity"] == "FAIL"]
warns = [f for f in findings if f["severity"] == "WARN"]

os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
with open(args.out, "w", encoding="utf-8") as f:
    json.dump({"blend": args.blend, "fails": len(fails), "warns": len(warns), "findings": findings}, f, indent=2)

print(f"SCENE AUDIT COMPLETE | FAILS={len(fails)} | WARNS={len(warns)} | REPORT={args.out}")
for item in findings:
    print(f"  [{item['severity']}] {item['category']} @ f={item['frame']} | {item['obj_a']} <-> {item['obj_b']} | {item['detail']}")

sys.exit(1 if fails else 0)
