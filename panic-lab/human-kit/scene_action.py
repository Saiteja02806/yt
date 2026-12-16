# Panic Lab human-style ACTION TEST 2 (16 Nov 2026): real mocap on boy F.
# Story (12 s): sneak across the night yard -> squat and grab the medicine bag -> a zombie groans at the fence ->
# he freezes, terrified -> turns -> sprints back to the door.  Mocap: CMU database (free), retargeted onto MPFB cmu_mb rig.
# blender -b --python scene_action.py -- <out_dir> <first> <last> <samples>   (env STILLS="t1,t2" for check stills)
import bpy, sys, os, math, importlib, random
from mathutils import Vector, Quaternion, Matrix

A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; FIRST = int(A[1]); LAST = int(A[2]); SAMPLES = int(A[3])
FPS = 30; DUR = 12.0; NF = int(DUR * FPS)
def F(t): return round(t * FPS)
MOC = 'D:/human-test/mocap/'

bpy.ops.wm.open_mainfile(filepath='D:/human-test/out_cmu/boyF_human.blend')
import addon_utils
MP = next(m.__name__ for m in addon_utils.modules() if 'mpfb' in m.__name__)
addon_utils.enable(MP, default_set=True)
TS = importlib.import_module(MP + '.services.targetservice').TargetService
LS = importlib.import_module(MP + '.services.locationservice').LocationService
sc = bpy.context.scene
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA') or o.name == 'Plane': bpy.data.objects.remove(o)

# append the zombie
with bpy.data.libraries.load('D:/human-test/out_zombie/boyF_human.blend') as (src, dst):
    dst.objects = [n for n in src.objects if n.startswith('zombie')]
for o in dst.objects:
    sc.collection.objects.link(o)
hero = bpy.data.objects['boyF']; zomb = bpy.data.objects['zombie']

# ---------------- mocap import ----------------
CLIPS = {}
def clip(name):
    if name not in CLIPS:
        bpy.ops.import_anim.bvh(filepath=MOC + name + '.bvh', global_scale=0.056, frame_start=0, use_fps_scale=False,
                                update_scene_duration=False, rotate_mode='NATIVE', axis_forward='-Z', axis_up='Y')
        a = bpy.context.object; a.hide_render = True; CLIPS[name] = a
    return CLIPS[name]

def facing(arm, frame=None):
    """forward direction on the ground from the hip joints (works for any rig with LeftUpLeg/RightUpLeg)"""
    if frame is not None: sc.frame_set(frame)
    l = arm.matrix_world @ arm.pose.bones['LeftUpLeg'].head - arm.matrix_world @ arm.pose.bones['RightUpLeg'].head
    l.z = 0; f = l.normalized().cross(Vector((0, 0, 1)))
    return f.normalized()

MAP = ['Hips', 'LHipJoint', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RHipJoint', 'RightUpLeg', 'RightLeg', 'RightFoot',
       'RightToeBase', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
       'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand']

def tpose_world(rig):
    from json import load
    d = load(open(os.path.join(LS.get_mpfb_data('poses'), 'cmu_mb_fk', 't-pose.json')))
    for pb in rig.pose.bones:
        pb.rotation_mode = 'XYZ'; pb.rotation_euler = d['bone_rotations'].get(pb.name, (0, 0, 0)); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()
    T = {b: (rig.matrix_world.to_3x3() @ rig.pose.bones[b].matrix.to_3x3()).normalized() for b in MAP}
    for pb in rig.pose.bones:
        pb.rotation_euler = (0, 0, 0); pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    return T

def src_rest(a):
    return {b: (a.matrix_world.to_3x3() @ a.data.bones[b].matrix_local.to_3x3()).normalized() for b in MAP}

def leg_len(arm, rest=True):
    if rest:
        h = arm.data.bones['LeftUpLeg'].head_local; f = arm.data.bones['LeftFoot'].head_local
    return (arm.matrix_world.to_3x3() @ (h - f)).length

def sample(a, t_src):
    """world rotations and hips position of clip a at source time t_src (seconds, 120 fps data)"""
    fr = t_src * 120.0
    sc.frame_set(int(fr), subframe=fr - int(fr))
    R = {b: (a.matrix_world.to_3x3() @ a.pose.bones[b].matrix.to_3x3()).normalized() for b in MAP}
    hp = a.matrix_world @ a.pose.bones['Hips'].head
    return R, hp

MATCH = True
CMP = ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'Spine', 'Spine1', 'LeftArm', 'RightArm']
def build_track(rig, segs, start_pos, start_dir, speed=1.0):
    """segs: list of (clip, src_t0, src_t1, out_t0).  Returns per-output-frame dict of world rotations + hips pos."""
    tT = tpose_world(rig)
    scale = leg_len(rig) / leg_len(clip(segs[0][0]))
    track = {}
    prev_end = None   # (pos, dir) at the boundary
    for i, (cn, s0, s1, o0) in enumerate(segs):
        a = clip(cn); sR = src_rest(a)
        o1 = segs[i + 1][3] if i + 1 < len(segs) else o0 + (s1 - s0) / speed
        rate = (s1 - s0) / (o1 - o0)
        if prev_end is not None and MATCH:
            def rel(rot):
                hi = rot['Hips'].inverted(); return {x: hi @ rot[x] for x in CMP}
            pe_rel = rel(prev_rot_e); best = None
            for d in [x / 30 for x in range(-12, 13)]:
                if s0 + d < 0: continue
                Rc, _ = sample(a, s0 + d)
                rc = rel({x: Rc[x] @ sR[x].inverted() @ tT[x] for x in MAP})  # (approx)
                err = sum(pe_rel[x].to_quaternion().rotation_difference(rc[x].to_quaternion()).angle for x in CMP)
                if best is None or err < best[0]: best = (err, d)
            print('join', cn, 'shift', round(best[1], 2), 'err', round(best[0], 2))
            s0 += best[1]; s1 += best[1]
        # alignment: the segment's start facing/position -> where the previous one ended
        R0, p0 = sample(a, s0); f0 = facing(a)
        if prev_end is None: P, D = Vector(start_pos), Vector(start_dir).normalized()
        else: P, D = prev_end
        yaw = math.atan2(D.y, D.x) - math.atan2(f0.y, f0.x)
        G = Matrix.Rotation(yaw, 3, 'Z')
        # match neutral poses: turn each target reference bone onto the actor's rest direction (legs were 20 deg off)
        Y = Vector((0, 1, 0))
        ADJ = {}
        for bn in MAP:
            if bn == 'Hips': ADJ[bn] = tT[bn]; continue
            td = (tT[bn] @ Y).normalized(); sd_ = (sR[bn] @ Y).normalized()
            ADJ[bn] = td.rotation_difference(sd_).to_matrix() @ tT[bn]
        def xf(R, hp):
            rot = {b: G @ R[b] @ sR[b].inverted() @ ADJ[b] for b in MAP}
            d = G @ ((hp - p0) * scale)
            pos = Vector((P.x + d.x, P.y + d.y, hp.z * scale))
            return rot, pos
        for k in range(F(o0), F(o1) + 1):
            ts = s0 + (k / FPS - o0) * rate
            R, hp = sample(a, min(ts, s1))
            track.setdefault(k, []).append(xf(R, hp))
        Re, pe = sample(a, s1); fe = facing(a)
        rot_e, pos_e = xf(Re, pe)
        prev_end = (pos_e, (G @ fe).normalized()); prev_rot_e = rot_e
    # blend the overlapping boundary frame(s) and smooth joins over 8 frames
    out = {}
    for k in sorted(track):
        out[k] = track[k][-1]
    keys = sorted(out)
    joins = [F(s[3]) for s in segs[1:]]
    for j in joins:
        if j - 1 not in out: continue
        # cross-fade: shift positions so there's no jump, ease rotations from the old pose
        prev_rot, prev_pos = out[j - 1]
        a_rot, a_pos = out[j]
        jump = prev_pos - a_pos; jump.z = 0
        for k in keys:
            if k >= j:
                r, p = out[k]; out[k] = (r, p + jump)
        W = 12
        for n in range(W):
            k = j + n
            if k not in out: break
            w = (n + 1) / (W + 1); w = w * w * (3 - 2 * w)
            r, p = out[k]
            r2 = {b: prev_rot[b].to_quaternion().slerp(r[b].to_quaternion(), w).to_matrix() for b in MAP}
            out[k] = (r2, p)
    return out

# joint limits (human anatomy + what our skin can deform without crumpling; no twist bones in cmu_mb)
TWIST_MAX = {'LeftArm': 35, 'RightArm': 35, 'LeftUpLeg': 30, 'RightUpLeg': 30, 'LeftForeArm': 80, 'RightForeArm': 80,
             'Neck': 30, 'Neck1': 30, 'Head': 45, 'LeftLeg': 10, 'RightLeg': 10}
TOTAL_MAX = {'LeftShoulder': 20, 'RightShoulder': 20, 'LHipJoint': 10, 'RHipJoint': 10}
LIMIT_LOG = {}
def limit(b, q):
    """split a local rotation into swing and twist (about the bone's own Y axis) and clamp the parts our skin can't take"""
    if b in TWIST_MAX:
        tw = Quaternion((q.w, 0, q.y, 0)); tw.normalize()
        ang = 2 * math.atan2(tw.y, tw.w); ang = (ang + math.pi) % (2 * math.pi) - math.pi
        mx = math.radians(TWIST_MAX[b])
        if abs(ang) > mx:
            swing = q @ tw.inverted()
            q = swing @ Quaternion((0, 1, 0), math.copysign(mx, ang))
            LIMIT_LOG[b] = LIMIT_LOG.get(b, 0) + 1
    if b in TOTAL_MAX:
        mx = math.radians(TOTAL_MAX[b])
        if q.angle > mx:
            q = Quaternion().slerp(q, mx / q.angle); LIMIT_LOG[b] = LIMIT_LOG.get(b, 0) + 1
    return q

def bake(rig, track, t_offset=0):
    pbs = rig.pose.bones
    rest = {b: rig.data.bones[b].matrix_local.to_3x3() for b in MAP}
    for pb in pbs:
        pb.rotation_mode = 'QUATERNION'
    for k, (rot, pos) in sorted(track.items()):
        actual = {}                       # world rotation each bone really gets after the limits
        prevq = {}
        for b in MAP:
            bone = rig.data.bones[b]
            if bone.parent and bone.parent.name in actual:
                par = actual[bone.parent.name]; prel = bone.parent.matrix_local.to_3x3().inverted() @ bone.matrix_local.to_3x3()
                basis = (par @ prel).inverted() @ rot[b]
            else:
                basis = rest[b].inverted() @ rot[b]
                prel = None
            q = limit(b, basis.to_quaternion())
            if b in ('LHipJoint', 'RHipJoint'): q = Quaternion()          # fixed connector bones: never driven by mocap
            if b in ('LeftShoulder', 'RightShoulder'):                   # collarbones: half the motion, max 12 deg (no permanent shrug)
                q = Quaternion().slerp(q, 0.5)
                if q.angle > math.radians(12): q = Quaternion().slerp(q, math.radians(12) / q.angle)
            # the child keeps its target world rotation, so a clamped twist moves down the chain (into the forearm)
            if prel is not None: actual[b] = actual[bone.parent.name] @ prel @ q.to_matrix()
            else: actual[b] = rest[b] @ q.to_matrix()
            pbs[b].rotation_quaternion = q
            pbs[b].keyframe_insert('rotation_quaternion', frame=k + t_offset)
        hip = rig.data.bones['Hips']
        pbs['Hips'].location = hip.matrix_local.to_3x3().inverted() @ (pos - hip.head_local)
        pbs['Hips'].keyframe_insert('location', frame=k + t_offset)
    print('joint limits applied (frames per joint):', rig.name, dict(LIMIT_LOG)); LIMIT_LOG.clear()

def skin_quality(prefix):
    """dual-quaternion skinning (keeps volume when joints twist) + corrective smooth on body and clothes"""
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith(prefix + '.'): continue
        if any(k in o.name for k in ('eyebrow', 'eyelash', 'high-poly', 'teeth')): continue
        for m in o.modifiers:
            if m.type == 'ARMATURE': m.use_deform_preserve_volume = True
        cs = o.modifiers.new('smooth_joints', 'CORRECTIVE_SMOOTH')
        cs.factor = 0.5; cs.iterations = 6; cs.smooth_type = 'LENGTH_WEIGHTED'; cs.rest_source = 'ORCO'; cs.use_only_smooth = False
        i = next((n for n, m in enumerate(o.modifiers) if m.type == 'ARMATURE'), None)
        if i is not None: o.modifiers.move(o.modifiers.find('smooth_joints'), i + 1)

def ground_fix(rig, k0, k1):
    """plant the feet: shift the hips each frame so the lowest foot rests on the ground (no floating, no sinking)"""
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_viewport]
    for o in meshes: o.hide_viewport = True
    db = rig.data.bones
    a0 = {sd: db[sd + 'Foot'].head_local.z for sd in ('Left', 'Right')}
    t0 = {sd: (db[sd + 'ToeBase'].tail_local.z) for sd in ('Left', 'Right')}
    err = {}
    for k in range(k0, k1 + 1):
        sc.frame_set(k)
        e = []
        for sd in ('Left', 'Right'):
            ank = (rig.matrix_world @ rig.pose.bones[sd + 'Foot'].head).z - a0[sd]
            toe = (rig.matrix_world @ rig.pose.bones[sd + 'ToeBase'].tail).z - t0[sd]
            e.append(min(ank, toe))
        err[k] = min(e)
    # smooth lightly (keeps the bounce of steps, removes jitter)
    sm = {}
    for k in err:
        w = [err[j] for j in range(k - 2, k + 3) if j in err]; sm[k] = sum(w) / len(w)
    hip = rig.data.bones['Hips']; inv = hip.matrix_local.to_3x3().inverted()
    fc = [rig.animation_data.action.fcurves.find('pose.bones["Hips"].location', index=i) for i in range(3)]
    for k in sm:
        cur = Vector([f.evaluate(k) for f in fc])
        new = cur + inv @ Vector((0, 0, -sm[k]))
        for i in range(3): fc[i].keyframe_points.insert(k, new[i], options={'REPLACE', 'FAST'})
    for f in fc: f.update()
    for o in meshes: o.hide_viewport = False
    print('ground fix', rig.name, 'mean lift removed', round(sum(sm.values()) / len(sm), 3))

def foot_lock(rig, k0, k1):
    """stop skating: while a foot is planted, move the whole body so that foot stays put"""
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_viewport]
    for o in meshes: o.hide_viewport = True
    db = rig.data.bones
    t0 = {sd: db[sd + 'ToeBase'].tail_local.z for sd in ('Left', 'Right')}
    a0 = {sd: db[sd + 'Foot'].head_local.z for sd in ('Left', 'Right')}
    pos = {}
    for k in range(k0, k1 + 1):
        sc.frame_set(k)
        pos[k] = {}
        for sd in ('Left', 'Right'):
            toe = rig.matrix_world @ rig.pose.bones[sd + 'ToeBase'].tail; ank = rig.matrix_world @ rig.pose.bones[sd + 'Foot'].head
            pos[k][sd] = (toe, ank)
    off = Vector((0, 0, 0)); offs = {k0: off.copy()}; locked = 0
    for k in range(k0 + 1, k1 + 1):
        best = None
        for sd in ('Left', 'Right'):
            toe, ank = pos[k][sd]; ptoe, pank = pos[k - 1][sd]
            low = (toe.z - t0[sd]) < 0.035 or (ank.z - a0[sd]) < 0.03
            if not low: continue
            # the planted point: heel when the heel is down, else the toe
            pt, pp = (ank, pank) if (ank.z - a0[sd]) < 0.03 else (toe, ptoe)
            d = pt - pp; d.z = 0
            if d.length > 0.08: continue       # a real step, not a slip
            if best is None or d.length < best.length: best = d
        if best is not None: off -= best; locked += 1
        offs[k] = off.copy()
    sm = {}
    for k in offs:
        w = [offs[j] for j in range(k - 2, k + 3) if j in offs]; sm[k] = sum(w, Vector()) / len(w)
    hip = rig.data.bones['Hips']; inv = hip.matrix_local.to_3x3().inverted()
    fc = [rig.animation_data.action.fcurves.find('pose.bones["Hips"].location', index=i) for i in range(3)]
    for k in sm:
        cur = Vector([f.evaluate(k) for f in fc]); new = cur + inv @ sm[k]
        for i in range(3): fc[i].keyframe_points.insert(k, new[i], options={'REPLACE', 'FAST'})
    for f in fc: f.update()
    for o in meshes: o.hide_viewport = False
    print('foot lock', rig.name, 'locked frames', locked, 'drift', round(off.length, 2))

def fingers(rig, k0, k1, grip_side=None, grip_from=None):
    """CMU has no finger data: relaxed curl everywhere, a full grip on the hand that carries the bag"""
    for k in range(k0, k1 + 1, 3):
        for sd, th in (('Left', 'LThumb'), ('Right', 'RThumb')):
            g = grip_side == sd and grip_from is not None and k >= grip_from
            for n, v in ((sd + 'FingerBase', 0.85 if g else 0.3), (sd + 'HandFinger1', 0.9 if g else 0.35), (th, 0.3 if g else 0.1)):
                pb = rig.pose.bones[n]; pb.rotation_mode = 'XYZ'; pb.rotation_euler = (v, 0, 0)
                pb.keyframe_insert('rotation_euler', frame=k)

skin_quality('boyF'); skin_quality('zombie')
# ---------------- hero: sneak -> grab -> freeze -> turn -> sprint ----------------
HERO_SEGS = [
    (os.environ.get('SNEAK', '77_34'), float(os.environ.get('S0', '0.9')), float(os.environ.get('S1', '3.8')), 0.0),   # sneak
    ('69_70', 2.2, 4.5, 3.6),     # slow last step, squat, pick up, stand
    ('79_73', 0.6, 2.0, 6.5),     # scared freeze, looking around
    ('69_70', 4.5, 5.7, 7.9),     # turn around
    ('16_08', 0.0, 1.95, 9.1),    # sprint and sudden stop at the door
]
htrack = build_track(hero, HERO_SEGS, start_pos=(-3.2, 0.0), start_dir=(1, 0, 0))
bake(hero, htrack)
ground_fix(hero, 0, max(htrack))
foot_lock(hero, 0, max(htrack))
H = {}
for _k in range(0, max(htrack) + 1):
    sc.frame_set(_k); H[_k] = hero.matrix_world @ hero.pose.bones['Hips'].head
last = max(htrack)
for k in range(last + 1, NF + 1): pass
pass                                            # H (hips path) measured after the fixes
for tt in [x*0.5 for x in range(25)]:
    kk=min(F(tt), max(H)); print('PATH', tt, [round(c,2) for c in H[kk]])
def hips(t):
    k = min(max(F(t), 0), last); return H[k]
TG = min([k for k in H if F(3.5) <= k <= F(6.5)], key=lambda k: H[k].z) / FPS
print('grab at', TG)

# ---------------- zombie: shambles along the fence toward him ----------------
ZSEGS = [('91_32', 4.0, 9.0, 0.0)]
ztrack_raw = build_track(zomb, ZSEGS, start_pos=(0, 0), start_dir=(1, 0, 0), speed=0.55)
# place the zombie behind the bag, beyond the fence, walking toward the hero's side
bag_k = F(5.3)
sc.frame_set(0)
# ---------------- bake the zombie a bit later so he appears when the groan hits ----------------
zbase = hips(TG) + Vector((3.2, 3.4, 0))
zt = {}
for k, (r, p) in ztrack_raw.items():
    zt[k] = (r, p)
# rotate zombie track to walk toward -x (toward the hero), offset to zbase
Gz = Matrix.Rotation(math.pi, 3, 'Z')
zt2 = {}
for k, (r, p) in zt.items():
    r2 = {b: Gz @ r[b] for b in MAP}; q = Gz @ Vector((p.x, p.y, 0))
    zt2[k] = (r2, Vector((zbase.x + q.x, zbase.y + q.y, p.z)))
bake(zomb, zt2, t_offset=F(4.6))
ground_fix(zomb, F(4.6), F(4.6) + max(zt2))
foot_lock(zomb, F(4.6), F(4.6) + max(zt2))
fingers(zomb, 0, NF)
zomb.hide_render = False

# ---------------- faces ----------------
UNIT = os.path.join(LS.get_mpfb_data('targets'), 'expression', 'units', 'caucasian')
def face_rig(body):
    KB = body.data.shape_keys.key_blocks
    def sk(name):
        k = 'ex_' + name
        if k not in body.data.shape_keys.key_blocks:
            TS.load_target(body, os.path.join(UNIT, name + '.target.gz'), weight=0, name=k)
        return body.data.shape_keys.key_blocks[k]
    return sk
UNITS = ['eyebrows-*-inner-up', 'eyebrows-*-up', 'eyebrows-*-extern-up', 'eyebrows-*-down', 'eye-*-opened-up', 'eye-*-closure', 'eye-*-slit',
         'mouth-open', 'mouth-corner-puller', 'mouth-depression-retraction', 'mouth-retraction', 'mouth-compression', 'neck-platysma', 'nose-*-dilatation']
def expand(u): return [u.replace('*', s) for s in ('left', 'right')] if '*' in u else [u]
FACES = {
    'determined': {'eyebrows-*-down': 0.6, 'mouth-compression': 0.6, 'eye-*-slit': 0.2},
    'focused':    {'eyebrows-*-down': 0.4, 'eyebrows-*-inner-up': 0.2, 'mouth-compression': 0.4, 'eye-*-slit': 0.15},
    'startle':    {'eyebrows-*-inner-up': 0.8, 'eyebrows-*-up': 0.9, 'eye-*-opened-up': 1.0, 'mouth-open': 0.25, 'neck-platysma': 0.5},
    'terrified':  {'eyebrows-*-inner-up': 1.0, 'eyebrows-*-up': 0.4, 'eye-*-opened-up': 1.0, 'mouth-open': 0.3, 'mouth-depression-retraction': 1.0,
                   'mouth-retraction': 0.5, 'neck-platysma': 1.0, 'nose-*-dilatation': 0.6},
    'panic':      {'eyebrows-*-inner-up': 1.0, 'eye-*-opened-up': 0.8, 'mouth-open': 0.55, 'mouth-retraction': 0.6, 'neck-platysma': 0.8, 'nose-*-dilatation': 0.8},
    'relief':     {'eyebrows-*-inner-up': 0.5, 'eye-*-slit': 0.35, 'mouth-open': 0.2, 'mouth-corner-puller': 0.2},
    'zombie':     {'mouth-open': 0.45, 'eye-*-slit': 0.45, 'eyebrows-*-down': 0.5, 'mouth-depression-retraction': 0.5, 'neck-platysma': 0.6},
}
def face_timeline(body, steps):
    sk = face_rig(body)
    for u in UNITS:
        for n in expand(u): sk(n).value = 0
    for t, name in steps:
        want = {}
        for u, w in FACES[name].items():
            for n in expand(u): want[n] = w
        for u in UNITS:
            for n in expand(u):
                if 'closure' in n: continue
                k = sk(n); k.value = want.get(n, 0.0); k.keyframe_insert('value', frame=F(t))
    return sk
hbody = bpy.data.objects['boyF.body']; zbody = bpy.data.objects['zombie.body']
sk = face_timeline(hbody, [(0, 'determined'), (TG - 1.2, 'determined'), (TG - 0.4, 'focused'), (6.15, 'focused'), (6.4, 'startle'),
                           (6.8, 'terrified'), (9.0, 'terrified'), (9.4, 'panic'), (11.0, 'panic'), (11.5, 'relief'), (12, 'relief')])
for t in [1.6, 5.9, 8.9]:
    for n in expand('eye-*-closure'):
        k = sk(n)
        for dt, v in [(-0.07, 0), (0, 1), (0.1, 0)]: k.value = v; k.keyframe_insert('value', frame=F(t + dt))
face_timeline(zbody, [(0, 'zombie'), (12, 'zombie')])
for name in ('boyF.eyebrow001', 'boyF.eyelashes01', 'zombie.eyebrow001', 'zombie.eyelashes01'):
    o = bpy.data.objects[name]
    for m in list(o.modifiers):
        if m.type == 'ARMATURE': o.modifiers.remove(m)
    sd = o.modifiers.new('follow', 'SURFACE_DEFORM'); sd.target = bpy.data.objects[name.split('.')[0] + '.body']
    o.modifiers.move(o.modifiers.find('follow'), 0)
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
        bpy.ops.object.surfacedeform_bind(modifier='follow')

# ---------------- materials / props ----------------
def mat(name, col, rough=0.6, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m
def box(name, loc, size, m, rot=(0, 0, 0), bevel=0.01):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('bev', 'BEVEL'); b.width = min(bevel, min(size) / 4); b.segments = 2
    return o

# where things go, from the motion itself
sc.frame_set(F(TG))
bpy.context.view_layer.update()
hand = None
for side in ('Left', 'Right'):
    p = hero.matrix_world @ hero.pose.bones[side + 'Hand'].tail
    if hand is None or p.z < hand[1].z: hand = (side, p)
GRAB_SIDE, gp = hand
print('grab hand', GRAB_SIDE, gp)
end_pos = hips(11.9)

# ground: grass with noise colour + bump
g = bpy.data.materials.new('grass'); g.use_nodes = True; nt = g.node_tree; b = nt.nodes['Principled BSDF']
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 8
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.05, 0.09, 0.03, 1); ramp.color_ramp.elements[1].color = (0.16, 0.22, 0.07, 1)
nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.4
nz2 = nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 90
nt.links.new(nz2.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
b.inputs['Roughness'].default_value = 0.9
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); bpy.context.object.data.materials.append(g)
# grass tufts scattered (hair particles kept light)
ground = bpy.context.object
ps = ground.modifiers.new('grass', 'PARTICLE_SYSTEM').particle_system.settings
ps.type = 'HAIR'; ps.count = 60000; ps.hair_length = 0.09; ps.use_advanced_hair = True
ps.child_type = 'NONE'; ps.material = 1
gm = mat('grassblade', (0.1, 0.17, 0.05), 0.8); ground.data.materials.append(gm)
ps.render_step = 2; ps.display_step = 1; ps.root_radius = 0.6; ps.radius_scale = 0.004
ps.use_rotations = True; ps.phase_factor_random = 2.0; ps.rotation_factor_random = 0.3
# stone path from the door to the bag
STONE = mat('stone', (0.32, 0.31, 0.29), 0.8)
path_pts = [hips(t) for t in [x * 0.5 for x in range(0, 12)]]
random.seed(3)
for i, p in enumerate(path_pts[::1]):
    if i % 1 == 0:
        s = box('stone', (p.x + random.uniform(-0.1, 0.1), p.y + random.uniform(-0.1, 0.1), 0.01), (0.45, 0.35, 0.03), STONE, (0, 0, random.uniform(0, 3)), 0.02)
# house: wall with a lit doorway behind where the run ends
SIDING = mat('siding', (0.32, 0.36, 0.42), 0.7); TRIM = mat('trim', (0.85, 0.83, 0.78), 0.5); DOOR = mat('door', (0.25, 0.12, 0.08), 0.5)
run_dir = (hips(11.9) - hips(10.0)); run_dir.z = 0; run_dir.normalize()
door_c = end_pos + run_dir * 0.9
house_rot = math.atan2(run_dir.y, run_dir.x) + math.pi / 2
hw = bpy.data.objects.new('house', None); sc.collection.objects.link(hw); hw.location = (door_c.x, door_c.y, 0); hw.rotation_euler = (0, 0, house_rot)
def hb(name, loc, size, m, bevel=0.01):
    o = box(name, loc, size, m, bevel=bevel); o.parent = hw; return o
for x0, x1 in [(-6, -0.55), (0.55, 6)]:
    hb('wall', ((x0 + x1) / 2, 0.2, 1.6), (x1 - x0, 0.25, 3.2), SIDING)
hb('lintel', (0, 0.2, 2.6), (1.1, 0.25, 1.2), SIDING)
for i in range(16): hb('board', (-5.5 + i * 0.75 if abs(-5.5 + i * 0.75) > 0.6 else 6, 0.06, 1.6), (0.03, 0.02, 3.2), TRIM, 0)
DOORWAY = mat('doorway', (0.9, 0.7, 0.45), 0.6, (1.0, 0.72, 0.42), 1.0)
hb('doorlight', (0, 0.32, 1.0), (1.1, 0.02, 2.0), DOORWAY, 0)
dr = hb('door', (0.5, -0.25, 1.0), (0.05, 0.9, 2.0), DOOR); dr.rotation_euler = (0, 0, 0)
for x in (-0.58, 0.58): hb('frame', (x, 0.05, 1.05), (0.08, 0.08, 2.1), TRIM)
hb('step', (0, -0.25, 0.08), (1.6, 0.5, 0.16), STONE)
hb('window', (-2.2, 0.06, 1.6), (1.0, 0.03, 0.9), mat('win', (0.1, 0.1, 0.1), 0.2, (0.9, 0.65, 0.4), 1.5), 0)
hb('window2', (2.4, 0.06, 1.6), (1.0, 0.03, 0.9), mat('win2', (0.05, 0.05, 0.08), 0.2), 0)
# fence behind the bag, where the zombie comes from
WOODF = mat('fence', (0.3, 0.2, 0.12), 0.8)
fc_ = bpy.data.objects.new('fence', None); sc.collection.objects.link(fc_)
fence_y = gp.y + 2.6
for i in range(-14, 22):
    x = gp.x + i * 0.32
    box('picket', (x, fence_y, 0.6), (0.12, 0.04, 1.2), WOODF, bevel=0.005)
for z in (0.3, 0.95): box('rail', (gp.x + 1.2, fence_y + 0.04, z), (11.6, 0.04, 0.08), WOODF, bevel=0)
# bushes and a tree trunk for depth
BUSH = mat('bush', (0.05, 0.12, 0.04), 0.9)
for x, y, r in [(-2.0, 3.6, 0.7), (3.0, 3.2, 0.55), (5.0, 3.5, 0.8), (-5.5, 2.5, 0.6)]:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(gp.x + x, gp.y + y, r * 0.7))
    o = bpy.context.object; o.data.materials.append(BUSH); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('bt', 'CLOUDS'); t.noise_scale = 0.3; d.texture = t; d.strength = 0.35
bpy.ops.mesh.primitive_cylinder_add(radius=0.18, depth=4, location=(gp.x + 4.2, gp.y + 1.2, 2)); bpy.context.object.data.materials.append(mat('bark', (0.15, 0.1, 0.07), 0.9))
# ---------------- IK helpers ----------------
def _meshes_off():
    ms = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_viewport]
    for o in ms: o.hide_viewport = True
    return ms
def _empty(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.empty_display_size = 0.05; return e
def _calibrate_pole(rig, con, bone, fk_mid, frame):
    """pick the pole angle that keeps the IK elbow/knee where the mocap put it"""
    best = None
    for deg in range(-180, 180, 10):
        con.pole_angle = math.radians(deg)
        sc.frame_set(frame); bpy.context.view_layer.update()
        d = ((rig.matrix_world @ rig.pose.bones[bone].head) - fk_mid).length
        if best is None or d < best[0]: best = (d, deg)
    con.pole_angle = math.radians(best[1]); return best

def leg_ik(rig, k0, k1):
    """exact planted feet: an IK target per foot, locked in place while the foot is on the ground, following the mocap otherwise"""
    ms = _meshes_off()
    db = rig.data.bones
    FK = {}
    for k in range(k0, k1 + 1):
        sc.frame_set(k)
        FK[k] = {sd: tuple(rig.matrix_world @ rig.pose.bones[sd + n].head for n in ('UpLeg', 'Leg', 'Foot')) for sd in ('Left', 'Right')}
    for sd in ('Left', 'Right'):
        a0 = db[sd + 'Foot'].head_local.z
        contact = {}
        for k in range(k0, k1 + 1):
            ank = FK[k][sd][2]
            pa = FK[max(k - 1, k0)][sd][2]; na = FK[min(k + 1, k1)][sd][2]
            v = (na - pa); v.z = 0; v = v.length * FPS / 2
            contact[k] = (ank.z - a0) < 0.035 and v < 0.45
        lock = {}; k = k0
        while k <= k1:
            if contact[k]:
                j = k
                while j + 1 <= k1 and contact[j + 1]: j += 1
                if j - k + 1 >= 4:
                    pts = [FK[x][sd][2] for x in range(k, j + 1)]
                    m = sum(pts, Vector()) / len(pts); m.z = max(a0, min(q.z for q in pts))
                    for x in range(k, j + 1): lock[x] = (m, k, j)
                k = j + 1
            else:
                k += 1
        tgt = _empty('ik_' + rig.name + sd); pole = _empty('pole_' + rig.name + sd); POLE = {}
        for k in range(k0, k1 + 1):
            hip, knee, ank = FK[k][sd]
            pos = ank.copy()
            if k in lock:
                m, ka, kb = lock[k]
                w = min(1.0, (k - ka + 1) / 3, (kb - k + 1) / 3)
                pos = ank.lerp(m, w)
            tgt.location = pos; tgt.keyframe_insert('location', frame=k)
            out = knee - (hip + ank) / 2
            lh = FK[k]['Left'][0] - FK[k]['Right'][0]; lh.z = 0
            fwd = lh.normalized().cross(Vector((0, 0, 1)))       # the way the hips face
            w = min(out.length / 0.06, 1.0)
            dirv = (out.normalized() * w + fwd * (1 - w)) if out.length > 1e-4 else fwd
            POLE.setdefault(k, dirv.normalized())
            POLE[k] = dirv.normalized()
        for k in range(k0, k1 + 1):
            hip, knee, ank = FK[k][sd]
            sm = sum((POLE[j] for j in range(k - 2, k + 3) if j in POLE), Vector()).normalized()
            pole.location = knee + sm * 0.6; pole.keyframe_insert('location', frame=k)
        con = rig.pose.bones[sd + 'Leg'].constraints.new('IK')
        con.target = tgt; con.pole_target = pole; con.chain_count = 2; con.use_tail = True
        # deep knee bends (squats) flip the IK solution: fade IK out there, the mocap pose is kept
        for k in range(k0, k1 + 1):
            hip, knee, ank = FK[k][sd]
            ang = math.degrees((hip - knee).angle(ank - knee))     # 180 = straight leg
            inf = 1.0 if ang > 95 else (0.0 if ang < 75 else (ang - 75) / 20)
            con.influence = inf; con.keyframe_insert('influence', frame=k)
        frames = [x for x in range(k0, k1 + 1, 9) if math.degrees((FK[x][sd][0] - FK[x][sd][1]).angle(FK[x][sd][2] - FK[x][sd][1])) > 95]
        best = None
        for deg in range(-180, 180, 10):
            con.pole_angle = math.radians(deg); err = 0
            for x in frames:
                sc.frame_set(x); bpy.context.view_layer.update()
                err += ((rig.matrix_world @ rig.pose.bones[sd + 'Leg'].head) - FK[x][sd][1]).length
            if best is None or err < best[0]: best = (err, deg)
        con.pole_angle = math.radians(best[1])
        worst = 0
        for x in range(k0, k1 + 1, 3):
            sc.frame_set(x); bpy.context.view_layer.update()
            e_ = ((rig.matrix_world @ rig.pose.bones[sd + 'Leg'].head) - FK[x][sd][1]).length
            if e_ > worst: worst = e_; wf = (x, round((tgt.matrix_world.translation - FK[x][sd][2]).length, 3), x in lock)
        print('leg ik', rig.name, sd, 'locked frames', len(lock), 'pole', best[1], 'mean knee err', round(best[0] / len(frames), 3), 'worst', round(worst, 3), 'at (frame, target-FK gap, locked)', wf)
    for o in ms: o.hide_viewport = False

def hand_reach(rig, side, target_pt, t_grab):
    """the grabbing hand lands exactly on the handle: IK on the arm, blended in before the grab and out after it"""
    ms = _meshes_off()
    kg = F(t_grab)
    sc.frame_set(kg)
    hb = rig.pose.bones[side + 'Hand']
    h0 = rig.matrix_world @ hb.head; h1 = rig.matrix_world @ hb.tail
    hand_len = (h1 - h0).length; hd = (h1 - h0).normalized()
    elbow = rig.matrix_world @ rig.pose.bones[side + 'ForeArm'].head
    sh = rig.matrix_world @ rig.pose.bones[side + 'Arm'].head
    tgt = _empty('reach_' + side); tgt.location = target_pt - hd * hand_len * 0.85
    pole = _empty('elbow_' + side); pole.location = elbow + (elbow - (sh + tgt.location) / 2).normalized() * 0.5
    con = rig.pose.bones[side + 'ForeArm'].constraints.new('IK')
    con.target = tgt; con.pole_target = pole; con.chain_count = 2; con.use_tail = True
    con.influence = 1.0
    print('hand reach pole', _calibrate_pole(rig, con, side + 'ForeArm', elbow, kg))
    for t, w in [(t_grab - 0.5, 0.0), (t_grab - 0.05, 1.0), (t_grab + 0.12, 1.0), (t_grab + 0.55, 0.0)]:
        con.influence = w; con.keyframe_insert('influence', frame=F(t))
    for o in ms: o.hide_viewport = False

# ---------------- the medicine bag: a real model that hangs from its handle ----------------
BAGM = mat('bag', (0.5, 0.06, 0.05), 0.55); WHITE = mat('white', (0.92, 0.92, 0.9), 0.5)
STRAP = mat('strap', (0.06, 0.05, 0.05), 0.6); ZIP = mat('zip', (0.55, 0.55, 0.55), 0.3)
BW, BD, BH, HANG = 0.36, 0.2, 0.24, 0.09          # body size; handle height above the body
bag = _empty('bag'); bag.empty_display_size = 0.08
def part(o):
    o.parent = bag; return o
def bagpart_box(name, loc, size, m, bev=0.0, seg=1):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True)
    if bev:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bev; bv.segments = seg; bv.limit_method = 'NONE'
    return part(o)
# parts are built around the grip point at the origin; the body hangs below it
body = bagpart_box('bag_body', (0, 0, -HANG - BH / 2), (BW, BD, BH), BAGM, 0.05, 5)
body.modifiers.new('s', 'SUBSURF').levels = 1; bpy.ops.object.shade_smooth()
bagpart_box('bag_zip', (0, 0, -HANG + 0.002), (BW * 0.85, 0.012, 0.01), ZIP)
for y in (-BD / 2 - 0.002, BD / 2 + 0.002):
    bagpart_box('cross_v', (0, y, -HANG - BH / 2), (0.05, 0.004, 0.15), WHITE)
    bagpart_box('cross_h', (0, y, -HANG - BH / 2), (0.15, 0.004, 0.05), WHITE)
bagpart_box('bag_pocket', (BW / 2 + 0.01, 0, -HANG - BH * 0.6), (0.03, BD * 0.7, BH * 0.45), BAGM, 0.01, 2)
for yy in (-0.02, 0.02):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.011, location=(0, yy, -HANG), rotation=(math.pi / 2, 0, 0))
    h = bpy.context.object; h.name = 'handle'; h.data.materials.append(STRAP); part(h)
grip_ground = Vector((gp.x, gp.y, BH + HANG))
bag.location = grip_ground
# the hand reaches the handle, then the legs get exact contacts
hand_reach(hero, GRAB_SIDE, grip_ground, TG)
leg_ik(hero, 0, max(htrack))
leg_ik(zomb, F(4.6), min(F(4.6) + max(zt2), NF))
fingers(hero, 0, NF, GRAB_SIDE, F(TG))

# hang simulation: the grip follows the palm; the body is a damped pendulum below it, turned to his travel direction
ms = _meshes_off()
def grip_pt(k):
    sc.frame_set(k); bpy.context.view_layer.update()
    hb = hero.pose.bones[GRAB_SIDE + 'Hand']; h0 = hero.matrix_world @ hb.head; h1 = hero.matrix_world @ hb.tail
    return h0.lerp(h1, 0.85)
k0 = F(TG)
bag.rotation_mode = 'QUATERNION'
bag.location = grip_ground; bag.rotation_quaternion = (1, 0, 0, 0)
bag.keyframe_insert('location', frame=0); bag.keyframe_insert('rotation_quaternion', frame=0)
bag.keyframe_insert('location', frame=k0 - 1); bag.keyframe_insert('rotation_quaternion', frame=k0 - 1)
L = HANG + BH / 2; dt = 1.0 / FPS
g0 = grip_pt(k0); c = g0 + Vector((0, 0, -L)); c_prev = c.copy()
for k in range(k0, NF + 1):
    g = grip_pt(k)
    if k > k0:
        v = (c - c_prev) * 0.72
        c_new = c + v + Vector((0, 0, -9.81)) * dt * dt
        dv = (c_new - g).normalized(); down = Vector((0, 0, -1))
        if dv.angle(down) > math.radians(35):          # a heavy bag never swings past 35 degrees
            axis = down.cross(dv)
            if axis.length > 1e-6:
                dv = Quaternion(axis.normalized(), math.radians(35)) @ down
        c_new = g + dv * L
        c_prev, c = c, c_new
    up = (g - c).normalized()
    fwd = facing(hero); fwd = (fwd - up * fwd.dot(up)).normalized()
    side_ = up.cross(fwd)
    Mrot = Matrix((fwd, side_, up)).transposed()
    bag.location = g; bag.rotation_quaternion = Mrot.to_quaternion()
    bag.keyframe_insert('location', frame=k); bag.keyframe_insert('rotation_quaternion', frame=k)
for o in ms: o.hide_viewport = False
print('bag hang baked from', k0)

# ---------------- light: moonlit night, warm doorway ----------------
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.03, 0.05, 0.11, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0.8
def light(name, kind, loc, energy, col, size=0.5, aim=None, angle=None):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = col
    if kind == 'AREA': l.size = size
    if kind == 'POINT': l.shadow_soft_size = size
    if kind == 'SUN': l.angle = angle or 0.05
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    if aim: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
mid = (hips(0) + gp) / 2
light('moon', 'SUN', (0, 0, 10), 1.3, (0.6, 0.72, 1.0), aim=(mid.x - 3, mid.y - 6, -6), angle=0.03)
light('doorglow', 'AREA', (door_c.x - run_dir.x * 0.6, door_c.y - run_dir.y * 0.6, 2.2), 45, (1.0, 0.7, 0.4), 1.2, (end_pos.x - run_dir.x * 2, end_pos.y - run_dir.y * 2, 0.5))
light('porch', 'POINT', (door_c.x - run_dir.x * 0.4, door_c.y - run_dir.y * 0.4, 2.5), 35, (1.0, 0.75, 0.45), 0.1)
light('rimfill', 'AREA', (mid.x, mid.y - 5, 3), 160, (0.5, 0.62, 1.0), 4, (mid.x, mid.y, 1))

# ---------------- cameras (three set-ups, switched with markers) ----------------
def cam_obj(name, lens):
    c = bpy.data.objects.new(name, bpy.data.cameras.new(name)); sc.collection.objects.link(c); c.data.lens = lens
    c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 2.8
    t = bpy.data.objects.new(name + '_t', None); sc.collection.objects.link(t)
    k = c.constraints.new('TRACK_TO'); k.target = t; k.track_axis = 'TRACK_NEGATIVE_Z'; k.up_axis = 'UP_Y'; c.data.dof.focus_object = t
    return c, t
def smooth_hips(t, w=0.4):
    s = Vector((0, 0, 0)); n = 0
    for d in [x * 0.05 for x in range(-8, 9)]:
        s += hips(min(max(t + d * w / 0.4, 0), 11.95)); n += 1
    return s / n
# cam A: tracking beside the sneak, low, slightly ahead (0 - 4.7)
cA, tA = cam_obj('camA', 32)
for i in range(0, int((TG - 0.6) * 10)):
    t = i * 0.1; h = smooth_hips(t)
    cA.location = (h.x + 1.7, h.y - 2.9, 0.8); cA.keyframe_insert('location', frame=F(t))
    tA.location = (h.x + 0.35, h.y, 1.0); tA.keyframe_insert('location', frame=F(t))
# cam B: low, front-side on the grab (TG-0.8 .. 6.3), then close on his face (6.9 .. 9.0)
sc.frame_set(F(TG)); bpy.context.view_layer.update()
fwd = facing(hero); side = Vector((-fwd.y, fwd.x, 0))
hG = hips(TG)
cB, tB = cam_obj('camB', 40)
cB.location = Vector((hG.x, hG.y, 0)) + fwd * 1.9 + side * 0.9 + Vector((0, 0, 0.55)); cB.keyframe_insert('location', frame=F(TG - 0.8))
tB.location = Vector((gp.x, gp.y, 0.55)); tB.keyframe_insert('location', frame=F(TG - 0.8))
tB.location = Vector((gp.x, gp.y, 0.45)); tB.keyframe_insert('location', frame=F(TG + 0.2))
for t in [TG + 0.9, 6.3, 6.9, 7.4, 7.9, 8.5, 9.0]:
    sc.frame_set(F(t)); bpy.context.view_layer.update(); hp = hero.matrix_world @ hero.pose.bones['Head'].head
    f2 = facing(hero); s2 = Vector((-f2.y, f2.x, 0))
    d = 1.6 if t < 6.9 else 1.05 - (t - 6.9) * 0.06
    tB.location = hp + Vector((0, 0, 0.0 if t >= 6.9 else -0.25)); tB.keyframe_insert('location', frame=F(t))
    cB.location = hp + f2 * d + s2 * 0.35 + Vector((0, 0, -0.08)); cB.keyframe_insert('location', frame=F(t))
# cam D: over his shoulder to the zombie at the fence when the groan hits (6.3 .. 6.9)
cD, tD = cam_obj('camD', 50)
for t in [6.3, 6.9]:
    sc.frame_set(F(t)); bpy.context.view_layer.update()
    hp = hero.matrix_world @ hero.pose.bones['Head'].head; zp = zomb.matrix_world @ zomb.pose.bones['Head'].head
    d = (zp - hp); d.z = 0; d.normalize(); s3 = Vector((-d.y, d.x, 0))
    cD.location = hp - d * 0.9 + s3 * 0.35 + Vector((0, 0, 0.12 - (t - 6.3) * 0.1)); cD.keyframe_insert('location', frame=F(t))
    tD.location = zp + Vector((0, 0, -0.1)); tD.keyframe_insert('location', frame=F(t))
# cam C: ahead of the sprint, then swings to the side as he reaches the door (9.0 .. 12)
cC, tC = cam_obj('camC', 30)
sideC = Vector((-run_dir.y, run_dir.x, 0))
endp = hips(11.9)
for i in range(0, 31):
    t = 9.0 + i * 0.1; h = smooth_hips(min(t, 11.9))
    lim = (door_c - h).dot(run_dir) - 0.7
    ahead = h + run_dir * max(min(2.6, lim), 0.2) + sideC * 0.15 + Vector((0, 0, 0.35))
    final = endp + sideC * 2.6 - run_dir * 0.6 + Vector((0, 0, 0.45))
    w = min(max((t - 10.0) / 0.9, 0), 1); w = w * w * (3 - 2 * w)
    cC.location = ahead.lerp(final, w); cC.keyframe_insert('location', frame=F(t))
    tC.location = h + Vector((0, 0, 0.45)); tC.keyframe_insert('location', frame=F(t))
for o in (cA, tA, cB, tB, cC, tC, cD, tD):
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'
        n = fc.modifiers.new('NOISE'); n.strength = 0.012; n.scale = 30; n.phase = random.random() * 100
for t, c in [(0, cA), (TG - 0.8, cB), (6.3, cD), (6.9, cB), (9.0, cC)]:
    m = sc.timeline_markers.new('cam', frame=F(t)); m.camera = c
sc.camera = cA

# ---------------- render ----------------
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
print('devices', [(d.name, d.use) for d in prefs.devices if d.use])
sc.cycles.device = 'GPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.fps = FPS
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.frame_start, sc.frame_end = FIRST, LAST
sc.render.image_settings.file_format = 'PNG'
os.makedirs(OUT, exist_ok=True)
sc.render.filepath = os.path.join(OUT, 'f_')
bpy.ops.wm.save_as_mainfile(filepath='D:/human-test/action/action_test.blend')
if os.environ.get('DRY'): print('DONE'); raise SystemExit
if os.environ.get('STILLS'):
    for t in [float(x) for x in os.environ['STILLS'].split(',')]:
        sc.frame_set(F(t))
        for m in sorted(sc.timeline_markers, key=lambda m: m.frame):
            if m.frame <= F(t): sc.camera = m.camera
        sc.render.filepath = os.path.join(OUT, 'still_%05.2f.png' % t)
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print('DONE')
