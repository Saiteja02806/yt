# Timeline animation for Hidden Hands shots (v2, 22 Nov 2026). Replaces the old push-only anim_from_env.
# User note on Ep 8 v1: "the posture keeps repeating, it is static". Every shot now gets acting keys, walking paths,
# face swaps, a moving camera and moving set objects.
import os, math, json, bpy
from mathutils import Vector
import hh_kit as K
from ep08_lib import link


def _seg(keys, t):
    """keys: [[t, value], ...] sorted. Returns (a, b, eased u) for time t."""
    if t <= keys[0][0]:
        return keys[0][1], keys[0][1], 0.0
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t <= t1:
            return a, b, K.ease((t - t0) / max(t1 - t0, 1e-6))
    return keys[-1][1], keys[-1][1], 0.0


def _lerp(a, b, u):
    if isinstance(a, (int, float)):
        return a + (b - a) * u
    return tuple(x + (y - x) * u for x, y in zip(a, b))


def _pose_at(base, keys, t):
    """merge pose keyframes over the base pose at time t. Arms and legs blend, numbers ease, others switch."""
    p = dict(base)
    if not keys:
        return p
    full = [dict(base)]
    for _, k in keys:
        nk = dict(full[-1]); nk.update(k); full.append(nk)
    kk = [[keys[0][0] - 1e-3, full[0]]] + [[keys[i][0], full[i + 1]] for i in range(len(keys))]
    a, b, u = _seg(kk, t)
    for f in set(a) | set(b):
        va, vb = a.get(f, b.get(f)), b.get(f, a.get(f))
        if f in ('armR', 'armL'):
            p[f] = K.lerp_arm(va, vb, u)
        elif f == 'legs':
            p[f] = K.lerp_legs(va, vb, u)
        elif isinstance(va, (int, float)) and isinstance(vb, (int, float)):
            p[f] = va + (vb - va) * u
        else:
            p[f] = vb if u >= 0.5 else va
    return p


def _aim_euler(loc, target, prev=None):
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    return q.to_euler('XYZ', prev) if prev is not None else q.to_euler('XYZ')


def run(sc):
    """If HH_ANIM (json) is set, animate the scene that was just built and render it.
    spec (times in seconds from the shot start):
      out, frames                      output prefix, frame count (30 fps)
      push, dist, rise                 simple camera push (when there is no 'cam')
      cam [[t, [x,y,z], [tx,ty,tz], lens?], ...]   camera path, eased between keys
      shake [[t0, t1, amp_deg], ...]   impact / handheld shake, fading out
      walk {name: speed}               walk straight ahead (old form)
      path {name: [[t, [x,y,z], rot_deg], ...]}    root moves; legs walk while it moves
      keys {name: [[t, {armR, armL, legs, lean, side, turn, tilt, roll}], ...]}  acting
      faces {name: [[t, face], ...]}   face swaps (hh_paint face names)
      gesture {name: {arm: [from, to]}}  old form
      objs {object: [[t, {loc, rot (deg), scale, energy, hide, step}], ...]}   set objects and lights
      idle false                       no idle bob/turn; frozen [names] keeps those rigs dead still
      still [t, ...]                   test: render only these moments"""
    raw = os.environ.get("HH_ANIM", "")
    if not raw:
        return False
    spec = json.loads(raw); N = int(spec['frames'])
    sc.render.fps = 30; sc.frame_start = 1; sc.frame_end = N
    walk = spec.get('walk', {}); gest = spec.get('gesture', {}); keys = spec.get('keys', {}); path = spec.get('path', {})
    idle = spec.get('idle', True)

    # face swaps: one extra skull per extra face, shown / hidden with constant keys
    for name, fk in spec.get('faces', {}).items():
        rig = K.RIGS[name]; hd = rig['skull']; skulls = {rig['face']: hd}
        for _, fc in fk:
            if fc not in skulls:
                c = hd.copy(); c.data = hd.data.copy(); link(c)
                c.data.materials[0] = K.head_mat(os.path.join(K.TEX, f"face_{rig['look']}_{fc}.png")); c["hh_char"] = 1
                skulls[fc] = c
        timeline = [[0.0, rig['face']]] + fk
        for f in range(1, N + 1):
            t = (f - 1) / 30.0
            cur = [fc for (tt, fc) in timeline if tt <= t + 1e-6][-1]
            for fc, ob in skulls.items():
                ob.hide_render = (fc != cur); ob.keyframe_insert("hide_render", frame=f)

    for name, rig in K.RIGS.items():
        base = dict(rig.get('pose', {})); root = rig['root']
        seed = (sum(map(ord, name)) % 7) * 0.9
        moving = {}
        if name in walk:
            sp = walk[name]; r = root.rotation_euler.z; fwd = Vector((math.sin(r), -math.cos(r), 0))
            p0 = root.location.copy()
            for f in range(1, N + 1):
                root.location = p0 + fwd * sp * (f - 1) / 30.0; root.keyframe_insert("location", frame=f)
                moving[f] = sp
        if name in path:
            z0 = math.degrees(root.rotation_euler.z)
            pk = [[k[0], tuple(k[1]) + ((k[2] if len(k) > 2 else z0),)] for k in path[name]]
            prev = None
            for f in range(1, N + 1):
                a, b, u = _seg(pk, (f - 1) / 30.0); v = _lerp(a, b, u)
                root.location = v[:3]; root.rotation_euler.z = math.radians(v[3])
                root.keyframe_insert("location", frame=f); root.keyframe_insert("rotation_euler", frame=f)
                if prev is not None:
                    moving[f] = (Vector(v[:3]) - Vector(prev[:3])).length * 30.0
                prev = v
        dist = [0.0]
        for f in range(1, N + 1):
            dist.append(dist[-1] + moving.get(f, 0.0) / 30.0)

        def fn(f, base=base, name=name, seed=seed, moving=moving, dist=dist):
            t = (f - 1) / 30.0
            p = _pose_at(base, keys.get(name), t)
            if idle and name not in spec.get('frozen', []):
                p['bob'] = 0.006 * math.sin(t * 2.2 + seed)
                p['turn'] = p.get('turn', 0) + 4 * math.sin(t * 0.9 + seed)
                p['tilt'] = p.get('tilt', 0) + 2 * math.sin(t * 1.3 + seed * 2)
            if moving.get(f, 0.0) > 0.08:
                ph = dist[f] / 0.24
                p['legs'] = K.walk_legs(ph, stride=0.12, lift=0.05); p['bob'] = 0.012 * abs(math.sin(2 * math.pi * ph))
                p['side'] = p.get('side', 0) + 3 * math.sin(2 * math.pi * ph)
            for arm, (a0, a1) in gest.get(name, {}).items():
                p[arm] = K.lerp_arm(a0, a1, K.ease((f - 4) / 14.0))
            return p
        K.bake(name, 1, N, fn)

    # set objects and lights
    for oname, ok in spec.get('objs', {}).items():
        ob = bpy.data.objects.get(oname)
        if ob is None:
            print("ANIM: no object", oname); continue
        cur = dict(loc=tuple(ob.location), rot=tuple(math.degrees(v) for v in ob.rotation_euler), scale=tuple(ob.scale),
                   energy=(ob.data.energy if ob.type == 'LIGHT' else 0.0), hide=bool(ob.hide_render), step=False)
        full = [[-1.0, dict(cur)]]
        for t_, d in ok:
            nd = dict(full[-1][1]); nd['step'] = False
            nd.update({k: (tuple(v) if isinstance(v, list) else v) for k, v in d.items()}); full.append([t_, nd])
        for f in range(1, N + 1):
            a, b, u = _seg(full, (f - 1) / 30.0)
            if b.get('step'):
                u = 1.0 if u > 0.0 else 0.0
            ob.location = _lerp(a['loc'], b['loc'], u)
            ob.rotation_euler = tuple(math.radians(v) for v in _lerp(a['rot'], b['rot'], u))
            ob.scale = _lerp(a['scale'], b['scale'], u)
            ob.keyframe_insert("location", frame=f); ob.keyframe_insert("rotation_euler", frame=f); ob.keyframe_insert("scale", frame=f)
            if ob.type == 'LIGHT':
                ob.data.energy = _lerp(a['energy'], b['energy'], u); ob.data.keyframe_insert("energy", frame=f)
            ob.hide_render = bool(b['hide'] if u >= 1.0 else a['hide']); ob.keyframe_insert("hide_render", frame=f)
            for ch in ob.children_recursive:
                ch.hide_render = ob.hide_render; ch.keyframe_insert("hide_render", frame=f)

    # write-on drawings (hh_set.reveal_card): key the material's 'reveal' value
    for mname, rk in spec.get('reveal', {}).items():
        m = bpy.data.materials.get(mname)
        if m is None:
            print("ANIM: no reveal material", mname); continue
        sock = m.node_tree.nodes['reveal'].outputs[0]
        full = [[-1.0, 0.0]] + [[k[0], float(k[1])] for k in rk]
        for f in range(1, N + 1):
            t = (f - 1) / 30.0; a, b, u = _seg(full, t)
            # handwriting runs at an even speed, not eased
            for (t0, va), (t1, vb) in zip(full, full[1:]):
                if t0 <= t <= t1: a, b, u = va, vb, (t - t0) / max(t1 - t0, 1e-6)
            sock.default_value = _lerp(a, b, u); sock.keyframe_insert("default_value", frame=f)
    cam = sc.camera
    if cam and 'cam' in spec:
        ck = [[k[0], tuple(k[1]) + tuple(k[2]) + ((k[3],) if len(k) > 3 else (cam.data.lens,))] for k in spec['cam']]
        shake = spec.get('shake', []); prev = None
        for f in range(1, N + 1):
            t = (f - 1) / 30.0; a, b, u = _seg(ck, t); v = _lerp(a, b, u)
            cam.location = v[:3]; e = _aim_euler(v[:3], v[3:6], prev); prev = e.copy()
            for (t0, t1, amp) in shake:
                if t0 <= t <= t1:
                    k_ = 1.0 - (t - t0) / max(t1 - t0, 1e-3)
                    e.x += math.radians(amp * k_ * math.sin(f * 2.7)); e.z += math.radians(amp * k_ * math.sin(f * 3.9 + 1))
            cam.rotation_euler = e; cam.data.lens = v[6]
            cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)
    elif cam and 'rel' in spec:
        # moves relative to the view's own camera: push (m forward), truck (m right), rise (m up), pan / tilt / roll
        # (deg, camera axes), lens (mm). Keys are [[t, {...}], ...]; values are offsets from the start, eased.
        from mathutils import Matrix, Euler
        M0 = cam.matrix_basis.copy(); L0 = cam.location.copy(); R0 = cam.rotation_euler.to_matrix(); lens0 = cam.data.lens   # matrix_world is stale until the depsgraph updates
        zero = dict(push=0.0, truck=0.0, rise=0.0, pan=0.0, tilt=0.0, roll=0.0, lens=lens0)
        full = [[-1.0, dict(zero)]]
        for t_, d in spec['rel']:
            nd = dict(full[-1][1]); nd.update(d); full.append([t_, nd])
        shake = spec.get('shake', [])
        for f in range(1, N + 1):
            t = (f - 1) / 30.0; a, b, u = _seg(full, t)
            v = {k: _lerp(a[k], b[k], u) for k in zero}
            for (t0, t1, amp) in shake:
                if t0 <= t <= t1:
                    k_ = 1.0 - (t - t0) / max(t1 - t0, 1e-3)
                    v['tilt'] += amp * k_ * math.sin(f * 2.7); v['pan'] += amp * k_ * math.sin(f * 3.9 + 1)
            cam.location = L0 + R0 @ Vector((v['truck'], v['rise'], -v['push']))
            R = R0 @ (Matrix.Rotation(math.radians(v['pan']), 3, 'Y') @ Matrix.Rotation(math.radians(v['tilt']), 3, 'X') @ Matrix.Rotation(math.radians(v['roll']), 3, 'Z'))
            cam.rotation_euler = R.to_euler('XYZ', cam.rotation_euler); cam.data.lens = v['lens']
            cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)
    elif cam:
        fwd = cam.rotation_euler.to_matrix() @ Vector((0, 0, -1))
        loc0 = cam.location.copy(); d = spec.get('push', 0.0) * spec.get('dist', 3.0)
        cam.keyframe_insert("location", frame=1)
        cam.location = loc0 + fwd * d + Vector((0, 0, spec.get('rise', 0.0))); cam.keyframe_insert("location", frame=N)

    # JPEG frames (q 95, about 0.4 MB) - PNG frames were 3 MB each and filled the disk (22 Nov 2026)
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
    if spec.get('still'):
        for t in spec['still']:
            sc.frame_set(int(round(t * 30)) + 1); sc.render.filepath = spec['out'] + "t%05.2f.png" % t
            bpy.ops.render.render(write_still=True)
        print("WROTE STILLS", spec['out'])
        return True
    sc.render.filepath = spec['out']
    sc.frame_start = int(spec.get('start', 1))           # resume after a crash: frames before this are already saved
    bpy.ops.render.render(animation=True)
    print("WROTE ANIM", spec['out'], N)
    return True
