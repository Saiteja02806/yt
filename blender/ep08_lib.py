# Episode 8 shared Blender library: render setup, materials (toon + PBR + procedural), primitives and the
# Ricks-style character builder. Every set script imports this (sys.path is set by the caller).
import bpy, bmesh, math
from mathutils import Vector

# ---------------------------------------------------------------- scene
def new_scene(samples=32, w=1080, h=1920):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.eevee.taa_render_samples = samples
    # Standard view: cartoon colours come out exactly as set (AgX greyed the white heads and washed the costumes)
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'Medium High Contrast'
    return sc

def link(o):
    if o.name not in bpy.context.collection.objects:
        bpy.context.collection.objects.link(o)
    return o

def camera(loc, target, lens=24):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("cam"); cam.lens = lens
    co = bpy.data.objects.new("cam", cam); link(co); sc.camera = co
    co.location = loc
    co.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return co

def world(color, strength=1.0, fog=0.0, fog_color=(0.6, 0.66, 0.8)):
    sc = bpy.context.scene
    w = bpy.data.worlds.new("world"); sc.world = w
    nt, N, L = nodes(w)
    out = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground')
    bg.inputs['Color'].default_value = (*color, 1); bg.inputs['Strength'].default_value = strength
    L.new(bg.outputs[0], out.inputs['Surface'])
    if fog:
        vol = N.new('ShaderNodeVolumePrincipled'); vol.inputs['Density'].default_value = fog; vol.inputs['Color'].default_value = (*fog_color, 1)
        L.new(vol.outputs[0], out.inputs['Volume'])
    return w

def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("WROTE", path)

def light(kind, loc, energy, color=(1, 1, 1), rot=(0, 0, 0), size=None, spot=None, blend=0.5, soft=None):
    bpy.ops.object.light_add(type=kind, location=loc, rotation=rot)
    o = bpy.context.active_object; o.data.energy = energy; o.data.color = color
    if size is not None: o.data.size = size
    if spot is not None: o.data.spot_size = math.radians(spot); o.data.spot_blend = blend
    if soft is not None: o.data.shadow_soft_size = soft
    return o

# ---------------------------------------------------------------- materials
def nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return nt, nt.nodes, nt.links

def toon(name, rgb, shadow=0.70, gloss=0.06, bottom=None, split=-0.105):
    """The Ricks 3D look (studied 22 Nov 2026 from rick (2).mp4 / rick 3.mp4 at full size): solid 3D shapes, but SOFT
    and BRIGHT. The light wraps smoothly round the form (a blended gradient, not one hard step, which read as 2D),
    the shadow side is lifted and slightly cool (never dark or muddy), surfaces are matte satin with only a faint
    soft sheen (no plastic shine), and the thick black outline does the drawing."""
    m = bpy.data.materials.new(name)
    nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial')
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = (-0.45, -0.55, 0.70)      # a soft key from the camera side, up and to the left
    rng = N.new('ShaderNodeMapRange'); rng.inputs['From Min'].default_value = -0.6; rng.inputs['From Max'].default_value = 1.0
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'EASE'
    e = ramp.color_ramp.elements
    lo = 0.62 + 0.25 * shadow          # lifted shadow (0.84-0.89 of the colour)
    e[0].position = 0.0; e[0].color = (lo * 0.94, lo * 0.96, lo * 1.06, 1)   # cool, soft shadow side
    e[1].position = 0.38; e[1].color = (1.0, 1.0, 1.0, 1)                # lit side
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
    mul.inputs[7].default_value = (*rgb, 1)
    if bottom:
        tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ')
        cmp_ = N.new('ShaderNodeMath'); cmp_.operation = 'LESS_THAN'; cmp_.inputs[1].default_value = split
        pick = N.new('ShaderNodeMix'); pick.data_type = 'RGBA'
        pick.inputs[6].default_value = (*rgb, 1); pick.inputs[7].default_value = (*bottom, 1)
        L.new(tc.outputs['Object'], sep.inputs[0]); L.new(sep.outputs['Z'], cmp_.inputs[0]); L.new(cmp_.outputs[0], pick.inputs['Factor'])
        L.new(pick.outputs[2], mul.inputs[7])
    # 1.7: the AgX view transform maps 1.0 to grey; Ricks heads read pure white
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0
    L.new(geo.outputs['Normal'], dot.inputs[0]); L.new(dot.outputs['Value'], rng.inputs['Value']); L.new(rng.outputs['Result'], ramp.inputs[0])
    L.new(ramp.outputs['Color'], mul.inputs[6]); L.new(mul.outputs[2], em.inputs['Color'])
    gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.45
    mx = N.new('ShaderNodeMixShader'); mx.inputs['Fac'].default_value = gloss
    L.new(em.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs['Surface'])
    return m

_INK = {}
def ink():
    if 'm' not in _INK:
        m = bpy.data.materials.new("ink"); nt, N, L = nodes(m)
        o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (0.01, 0.01, 0.01, 1)
        L.new(e.outputs[0], o.inputs['Surface']); m.use_backface_culling = True
        _INK['m'] = m
    return _INK['m']

def pbr(name, rgb, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_strength
    if alpha is not None:
        b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'BLENDED'
    return m

def proc(name, kind, a=None, b=None, scale=1.0, rough=0.6):
    """procedural surfaces in real metres (object coords): wood planks, brick, cobble, wallpaper stripes, checker"""
    m = bpy.data.materials.new(name); nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], out.inputs['Surface'])
    bs.inputs['Roughness'].default_value = rough
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    if kind == 'wood':      # planks along x, grain noise
        wave = N.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'Y'; wave.inputs['Scale'].default_value = 3.5
        wave.inputs['Distortion'].default_value = 6; wave.inputs['Detail'].default_value = 3
        br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 1.2; br.inputs['Row Height'].default_value = 0.12
        br.inputs['Mortar Size'].default_value = 0.004; br.inputs['Color1'].default_value = (*a, 1); br.inputs['Color2'].default_value = (*b, 1)
        br.inputs['Mortar'].default_value = (a[0] * 0.3, a[1] * 0.3, a[2] * 0.3, 1)
        L.new(mp.outputs[0], wave.inputs['Vector']); L.new(mp.outputs[0], br.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 0.35
        L.new(br.outputs['Color'], mx.inputs[6]); L.new(wave.outputs['Color'], mx.inputs[7]); L.new(mx.outputs[2], bs.inputs['Base Color'])
        bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.3; L.new(br.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs[0], bs.inputs['Normal'])
    elif kind == 'stripes':  # period wallpaper: vertical stripes (walls facing -y: use x)
        wave = N.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'X'; wave.inputs['Scale'].default_value = 6.0
        L.new(mp.outputs[0], wave.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
        r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].position = 0.55; r.color_ramp.elements[1].color = (*b, 1)
        L.new(wave.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], bs.inputs['Base Color'])
    elif kind == 'checker':
        ch = N.new('ShaderNodeTexChecker'); ch.inputs['Color1'].default_value = (*a, 1); ch.inputs['Color2'].default_value = (*b, 1)
        ch.inputs['Scale'].default_value = 1.0; L.new(mp.outputs[0], ch.inputs['Vector']); L.new(ch.outputs['Color'], bs.inputs['Base Color'])
    elif kind == 'plaster':
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4; L.new(mp.outputs[0], nz.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = 0.25
        mx.inputs[6].default_value = (*a, 1); mx.inputs[7].default_value = (*b, 1)
        L.new(nz.outputs['Fac'], mx.inputs['Factor']); L.new(mx.outputs[2], bs.inputs['Base Color'])
    return m

# ---------------------------------------------------------------- primitives
def outline(obj, thick=0.014):
    """inverted hull: a solidify shell with flipped normals in black ink, back faces culled"""
    obj.data.materials.append(ink())
    md = obj.modifiers.new("outline", 'SOLIDIFY')
    md.thickness = thick; md.offset = 1.0; md.use_flip_normals = True
    md.material_offset = len(obj.data.materials) - 1; md.use_rim = False

def sphere(name, r, loc, scale=(1, 1, 1), mat=None, seg=40, ring=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.shade_smooth()
    if mat: o.data.materials.append(mat)
    return o

def box(loc, scl, mat, bevel=0.0, rot=(0, 0, 0), apply=False):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = scl
    if apply:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("bev", 'BEVEL'); b.width = bevel; b.segments = 2
    return o

def cyl(loc, r, depth, mat, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object; o.data.materials.append(mat); return o

def plane(loc, sx, sy, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = (sx, sy, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)  # textures in real metres
    o.data.materials.append(mat); return o

def tube(name, pts, r, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, c in zip(sp.bezier_points, pts):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); link(o); cu.materials.append(mat)
    return o

def text(body, loc, size, mat, rot=(math.radians(90), 0, 0), align='CENTER', font=None):
    cu = bpy.data.curves.new("txt", 'FONT'); cu.body = body; cu.align_x = align; cu.align_y = 'CENTER'; cu.size = size
    if font: cu.font = font
    o = bpy.data.objects.new("txt", cu); link(o); o.location = loc; o.rotation_euler = rot
    o.data.materials.append(mat)
    return o

# ---------------------------------------------------------------- the Ricks-style person
# spec: coat, trouser, hair (colour or None), hat ('bowler'|'peaked'|'flat'|'helmet'|None), hat_color, band,
#       glasses, tache ('brush'|'walrus'|None), beard, w (body width), h (body height), head (scale)
# pose: handL, handR (hand positions relative to the shoulder, metres, +y = back, -y = towards the front),
#       look (tilt down/up, degrees, + = up), turn (head turn, degrees), mouth ('smile'|'frown'|'o'|'flat'),
#       brows ('angry'|'worried'|'flat'), sit (seat height) or None, case (bool), prop (callable(parent))
_MATS = {}
def m_toon(key, rgb, shadow=0.70):
    if key not in _MATS:
        _MATS[key] = toon(key, rgb, shadow)
    return _MATS[key]

def person(name, spec, pose=None, loc=(0, 0, 0), rot=0.0):
    pose = pose or {}
    root = bpy.data.objects.new(name, None); link(root)
    def part(o, parent=None):
        o.parent = parent or root
        return o
    WHITE = m_toon("skin", (1, 1, 1), 0.62)
    LIMB = m_toon("limb", (0.035, 0.03, 0.03), 0.9)
    INK = ink()
    coat = m_toon("coat" + str(spec['coat']), spec['coat'])
    trou = m_toon("trou" + str(spec.get('trouser', (0.1, 0.07, 0.06))), spec.get('trouser', (0.1, 0.07, 0.06)))
    bw, bh, hs = spec.get('w', 1.0), spec.get('h', 1.0), spec.get('head', 1.0)
    sit = pose.get('sit')
    hip = sit + 0.06 if sit else 0.50
    bz = hip + 0.24 * bh            # body centre
    hz = bz + 0.38 * bh + 0.0      # head centre (the head sits down into the body)
    # body and trouser band
    key = "bean" + str(spec['coat']) + str(spec.get('trouser', (0.1, 0.07, 0.06)))
    if key not in _MATS:
        _MATS[key] = toon(key, spec['coat'], 0.7, bottom=spec.get('trouser', (0.1, 0.07, 0.06)))
    b = part(sphere(name + "_body", 0.19, (0, 0, bz + 0.03), (bw, 0.72 * bw, 1.62 * bh), _MATS[key])); outline(b, 0.016)
    import math as _m
    cz, RX, RY, RZ = bz + 0.03, 0.19 * bw, 0.19 * 0.72 * bw, 0.19 * 1.62 * bh
    def onbody(x, z, lift=0.0025):
        """a point on the front of the bean at (x, z), lifted a hair off the surface"""
        t = 1 - (x / RX) ** 2 - ((z - cz) / RZ) ** 2
        y = -RY * _m.sqrt(max(t, 0.0))
        n = _m.sqrt((x / RX ** 2) ** 2 + (y / RY ** 2) ** 2 + ((z - cz) / RZ ** 2) ** 2) or 1.0
        return (x + lift * (x / RX ** 2) / n, y + lift * (y / RY ** 2) / n, z + lift * ((z - cz) / RZ ** 2) / n)
    def flush(name_, outline_pts, mat, lift=0.0025, steps=6):
        """a flat patch that follows the bean: a fan of triangles from the outline centroid, each edge subdivided"""
        pts2 = []
        for i_ in range(len(outline_pts)):
            a = outline_pts[i_]; b = outline_pts[(i_ + 1) % len(outline_pts)]
            for k_ in range(steps):
                t_ = k_ / steps
                pts2.append((a[0] + (b[0] - a[0]) * t_, a[1] + (b[1] - a[1]) * t_))
        cxz = (sum(p[0] for p in outline_pts) / len(outline_pts), sum(p[1] for p in outline_pts) / len(outline_pts))
        verts = [onbody(*cxz, lift)] + [onbody(x, z, lift) for (x, z) in pts2]
        faces = [(0, i_ + 1, (i_ + 1) % len(pts2) + 1) for i_ in range(len(pts2))]
        me = bpy.data.meshes.new(name_); me.from_pydata(verts, [], faces); me.update()
        o_ = bpy.data.objects.new(name_, me); link(o_); o_.data.materials.append(mat); part(o_)
        edge = [onbody(x, z, lift + 0.001) for (x, z) in pts2] + [onbody(*pts2[0], lift + 0.001)]
        part(tube(name_ + "_ink", edge, 0.005, INK))
        return o_
    chin = cz + RZ * 0.62           # the head covers the bean above about here
    shirt = m_toon("shirt", (0.98, 0.97, 0.94))
    vw, vd = 0.075 * bw, 0.13 * bh   # the V: half-width at the top, depth down the chest
    flush(name + "_shirt", [(-vw, chin + 0.04), (vw, chin + 0.04), (0.0, chin - vd)], shirt)
    tie = spec.get('scarf') or spec.get('tie')
    if tie:
        tm = m_toon("tie" + str(tie), tie)
        if spec.get('scarf'):   # a neckerchief: a wide triangle filling the V, knot at the top
            flush(name + "_scarf", [(-0.05 * bw, chin + 0.03), (0.05 * bw, chin + 0.03), (0.0, chin - vd * 0.7)], tm, lift=0.004)
        else:                   # a narrow tie down the V
            flush(name + "_tie", [(-0.014, chin + 0.03), (0.014, chin + 0.03), (0.02, chin - vd * 0.85), (0.0, chin - vd * 0.98), (-0.02, chin - vd * 0.85)], tm, lift=0.004)
    # lapel edges and the button line run down from the V
    BR = m_toon("brass", (0.85, 0.65, 0.25))
    part(tube(name + "_plk", [onbody(0, chin - vd - 0.005, 0.003), onbody(0, cz - RZ * 0.35, 0.003)], 0.004, INK))
    for k in range(3):
        bp = onbody(0.014, chin - vd - 0.03 - k * 0.06, 0.006)
        part(sphere(name + "_btn", 0.011, bp, (1, 0.5, 1), BR, 12, 8))
    # a stitched breast pocket on the left chest, flush
    px, pz = -0.085 * bw, cz + RZ * 0.12
    flush(name + "_pocket", [(px - 0.035, pz + 0.03), (px + 0.035, pz + 0.03), (px + 0.035, pz - 0.035), (px - 0.035, pz - 0.035)], m_toon("pocketshade" + str(spec['coat']), tuple(c * 0.88 for c in spec['coat'])))
    # head group: everything on the head turns with it
    H = bpy.data.objects.new(name + "_head", None); link(H); H.parent = root; H.location = (0, 0, hz)
    H.rotation_euler = (math.radians(-pose.get('look', 0)), 0, math.radians(pose.get('turn', 0)))
    r = 0.21 * hs
    hd = part(sphere(name + "_skull", r, (0, 0, 0), (1, 0.92, 0.98), WHITE), H); outline(hd, 0.016)
    if spec.get('hair'):
        hm = m_toon("hair" + str(spec['hair']), spec['hair'])
        hr = part(sphere(name + "_hair", r * 1.02, (0, 0.012, 0.01), (1, 0.92, 0.98), hm), H)
        bm = bmesh.new(); bm.from_mesh(hr.data)
        low = -0.02 if spec.get('hat') else 0.06
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.z < low and v.co.y > -0.05 * hs) or (v.co.y < -0.08 * hs and v.co.z < 0.12 * hs)], context='VERTS')
        bm.to_mesh(hr.data); bm.free(); outline(hr, 0.012)
    hat = spec.get('hat')
    hc = m_toon("hat" + str(spec.get('hat_color', (0.07, 0.07, 0.08))), spec.get('hat_color', (0.07, 0.07, 0.08)), 0.75)
    if hat in ('bowler', 'helmet'):
        tall = 0.62 if hat == 'bowler' else 0.95
        cr = part(sphere(name + "_crown", r * 0.9, (0, 0, r * 0.81), (1.02, 0.97, tall), hc), H)
        bm = bmesh.new(); bm.from_mesh(cr.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.002], context='VERTS'); bm.to_mesh(cr.data); bm.free()
        outline(cr, 0.012)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * (1.28 if hat == 'bowler' else 1.05), depth=0.022, location=(0, 0, r * 0.82)); br_ = part(bpy.context.active_object, H)
        br_.scale = (1, 0.95, 1); br_.data.materials.append(hc); outline(br_, 0.01)
        if spec.get('band'):
            bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * 0.93, depth=0.045, location=(0, 0, r * 0.96)); bd = part(bpy.context.active_object, H)
            bd.scale = (1, 0.93, 1); bd.data.materials.append(m_toon("band" + str(spec['band']), spec['band']))
        if hat == 'helmet':
            part(sphere(name + "_badge", 0.03, (0, -r * 0.9, r * 1.15), (1, 0.4, 1.2), BR, 12, 8), H)
    elif hat in ('peaked', 'flat'):
        capm = hc
        if spec.get('stripes'):
            k_ = "capstripe" + str(spec.get('hat_color')) + str(spec['stripes'])
            if k_ not in _MATS:
                m_ = toon(k_, spec.get('hat_color', (0.2, 0.3, 0.55)), 0.75)
                nt_ = m_.node_tree; N_ = nt_.nodes; L_ = nt_.links
                mul_ = [n for n in N_ if n.type == 'MIX' and n.blend_type == 'MULTIPLY'][0]
                tc_ = N_.new('ShaderNodeTexCoord'); w_ = N_.new('ShaderNodeTexWave'); w_.wave_type = 'BANDS'; w_.bands_direction = 'X'
                w_.inputs['Scale'].default_value = 9.0; w_.inputs['Distortion'].default_value = 0.0
                rr_ = N_.new('ShaderNodeValToRGB'); rr_.color_ramp.interpolation = 'CONSTANT'
                rr_.color_ramp.elements[0].color = (*spec.get('hat_color', (0.2, 0.3, 0.55)), 1)
                rr_.color_ramp.elements[1].position = 0.5; rr_.color_ramp.elements[1].color = (*spec['stripes'], 1)
                L_.new(tc_.outputs['Object'], w_.inputs['Vector']); L_.new(w_.outputs['Fac'], rr_.inputs[0]); L_.new(rr_.outputs[0], mul_.inputs[7])
                _MATS[k_] = m_
            capm = _MATS[k_]
        cr = part(sphere(name + "_cap", r * 1.0, (0, 0.01, r * 0.62), (1.05, 1.02, 0.42), capm), H)
        part(sphere(name + "_capbutton", 0.022, (0, 0.01, r * 0.62 + r * 0.42 + 0.005), (1, 1, 0.6), capm, 12, 8), H)
        bm = bmesh.new(); bm.from_mesh(cr.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.002], context='VERTS'); bm.to_mesh(cr.data); bm.free()
        outline(cr, 0.012)
        pk = part(sphere(name + "_peak", r * 0.6, (0, -r * 0.78, r * 0.62), (1.0, 0.75, 0.08), m_toon("peak", (0.03, 0.03, 0.035))), H); outline(pk, 0.008)
        if hat == 'peaked':
            part(sphere(name + "_capbadge", 0.026, (0, -r * 0.93, r * 0.78), (1, 0.4, 1), BR, 12, 8), H)
    # face (-y is the front of the head)
    fy = -r * 0.94
    for sx in (-1, 1):
        if pose.get('eyes') == 'happy':  # squinting closed-eye smile: two upward arcs
            part(tube(name + "_eye", [(sx * 0.04 * hs, fy + 0.008, 0.02 * hs), (sx * 0.07 * hs, fy - 0.002, 0.045 * hs), (sx * 0.10 * hs, fy + 0.008, 0.02 * hs)], 0.01 * hs, INK), H)
        elif pose.get('eyes') == 'shock':  # ring eyes: white with a dot, a sweat drop
            part(sphere(name + "_eyewhite", 0.045 * hs, (sx * 0.075 * hs, fy + 0.004, 0.035 * hs), (1, 0.35, 1.1), WHITE, 20, 14), H)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.045 * hs, minor_radius=0.007, location=(sx * 0.075 * hs, fy - 0.012, 0.035 * hs), rotation=(math.radians(90), 0, 0))
            g_ = part(bpy.context.active_object, H); g_.data.materials.append(INK)
            part(sphere(name + "_pupil", 0.014 * hs, (sx * 0.075 * hs, fy - 0.016, 0.03 * hs), (1, 0.4, 1), INK, 12, 8), H)
            if sx > 0:
                part(sphere(name + "_sweat", 0.025, (r * 0.75, -r * 0.55, r * 0.45), (0.8, 0.5, 1.3), m_toon("sweat", (0.45, 0.7, 1.0))), H)
        elif pose.get('eyes') == 'sly':  # half-closed lids: a flat line over the eye (the Ricks smirk look)
            part(sphere(name + "_eye", 0.026 * hs, (sx * 0.07 * hs, fy, 0.025 * hs), (1.1, 0.4, 0.55), INK, 16, 12), H)
            part(tube(name + "_lid", [(sx * 0.03 * hs, fy - 0.002, 0.045 * hs), (sx * 0.11 * hs, fy + 0.01, 0.045 * hs)], 0.009 * hs, INK), H)
        else:
            part(sphere(name + "_eye", 0.032 * hs, (sx * 0.072 * hs, fy, 0.03 * hs), (0.85, 0.4, 1.25), INK, 16, 12), H)
        br = pose.get('brows', 'flat')
        ins, out_ = {'angry': (0.0, 0.02), 'worried': (0.02, -0.01), 'flat': (0.008, 0.012)}[br]
        part(tube(name + "_brow", [(sx * 0.03 * hs, fy + 0.01, (0.10 - ins) * hs), (sx * 0.065 * hs, fy + 0.005, 0.115 * hs), (sx * 0.10 * hs, fy + 0.018, (0.10 + out_ - 0.012) * hs)], 0.017 * hs, INK), H)
        if spec.get('glasses'):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.046 * hs, minor_radius=0.007, location=(sx * 0.065 * hs, fy - 0.012, 0.03 * hs), rotation=(math.radians(90), 0, 0))
            g = part(bpy.context.active_object, H); g.data.materials.append(INK)
    if spec.get('glasses'):
        part(tube(name + "_bridge", [(-0.02, fy - 0.014, 0.035 * hs), (0, fy - 0.018, 0.04 * hs), (0.02, fy - 0.014, 0.035 * hs)], 0.006, INK), H)
    t = spec.get('tache')
    if t == 'brush':
        part(tube(name + "_tache", [(-0.06, fy + 0.006, -0.045), (-0.02, fy - 0.004, -0.035), (0.02, fy - 0.004, -0.035), (0.06, fy + 0.006, -0.045)], 0.016, INK), H)
    elif t == 'walrus':
        tm = m_toon("tache" + str(spec.get('tache_color', (0.25, 0.15, 0.08))), spec.get('tache_color', (0.25, 0.15, 0.08)))
        part(tube(name + "_tache", [(-0.09, fy + 0.02, -0.075), (-0.04, fy - 0.004, -0.04), (0.04, fy - 0.004, -0.04), (0.09, fy + 0.02, -0.075)], 0.024, tm), H)
    if spec.get('beard'):
        bmat = m_toon("beard" + str(spec['beard']), spec['beard'])
        bd = part(sphere(name + "_beard", r * 0.55, (0, -r * 0.62, -r * 0.55), (1.1, 0.6, 0.8), bmat), H); outline(bd, 0.01)
    mz = -0.075
    mouth = pose.get('mouth', 'smile')
    if mouth == 'grin':  # a wide toothy grin: a white block of teeth with ink edge and tooth lines
        gr = part(sphere(name + "_teeth", 0.06 * hs, (0, fy + 0.006, mz - 0.005), (1.15, 0.3, 0.42), WHITE, 24, 12), H); outline(gr, 0.007)
        for k_ in (-2, -1, 0, 1, 2):
            part(tube(name + "_tooth", [(k_ * 0.022 * hs, fy - 0.014, mz + 0.02), (k_ * 0.022 * hs, fy - 0.016, mz - 0.03)], 0.003, INK), H)
        part(tube(name + "_teethmid", [(-0.065 * hs, fy - 0.012, mz - 0.005), (0.065 * hs, fy - 0.012, mz - 0.005)], 0.003, INK), H)
    elif mouth == 'o':
        part(sphere(name + "_mouth", 0.022, (0, fy - 0.002, mz - 0.01), (0.8, 0.4, 1.1), INK, 16, 12), H)
    else:
        if mouth == 'smirk':  # a lopsided half smile, higher on one side
            part(tube(name + "_mouth", [(-0.03, fy + 0.004, mz), (0.005, fy - 0.003, mz - 0.006), (0.04, fy + 0.006, mz + 0.016)], 0.008, INK), H)
        else:
            bend = {'smile': -0.012, 'frown': 0.013, 'flat': 0.0}[mouth]
            part(tube(name + "_mouth", [(-0.04, fy + 0.006, mz), (0, fy - 0.002, mz + bend), (0.04, fy + 0.006, mz)], 0.008, INK), H)
    # legs (standing: straight down with a soft knee; sitting: thigh forward, shin down)
    for sx in (-1, 1):
        if sit:
            part(tube(name + "_leg", [(sx * 0.075, 0, hip), (sx * 0.08, -0.2, hip + 0.01), (sx * 0.085, -0.34, hip - 0.04), (sx * 0.09, -0.36, 0.06)], 0.016, LIMB))
            part(sphere(name + "_shoe", 0.055, (sx * 0.095, -0.4, 0.038), (0.9, 1.5, 0.6), LIMB, 20, 12))
        else:
            part(tube(name + "_leg", [(sx * 0.075, 0, hip), (sx * 0.085, -0.02, hip * 0.54), (sx * 0.09, 0, 0.06)], 0.016, LIMB))
            part(sphere(name + "_shoe", 0.055, (sx * 0.095, -0.04, 0.038), (0.9, 1.5, 0.6), LIMB, 20, 12))
    # arms: shoulder -> elbow (bent outward and down) -> hand at the posed position
    sz = bz + 0.14 * bh
    for side, sx in (('L', -1), ('R', 1)):
        s = Vector((sx * 0.17 * bw, 0, sz))
        hpos = Vector(pose.get('hand' + side, (sx * 0.07, -0.06, -0.42)))
        h = s + hpos
        e = (s + h) / 2 + Vector((sx * 0.07, 0.02, -0.03))
        part(tube(name + "_arm" + side, [tuple(s), tuple(e), tuple(h)], 0.014, LIMB))
        part(sphere(name + "_hand" + side, 0.036, tuple(h), (1, 1, 1), LIMB, 16, 12))
        if side == 'L' and pose.get('case'):
            c = part(box(tuple(h + Vector((0, -0.02, -0.12))), (0.05, 0.26, 0.18), m_toon("case", (0.30, 0.16, 0.08)))); outline(c, 0.01)
        if pose.get('prop' + side):
            pose['prop' + side](root, h)
    root.location = loc; root.rotation_euler = (0, 0, rot)
    return root

# ---------------------------------------------------------------- the cast (one look per role; colour = side of the story)
CAST = {
    'wallace': dict(tie=(0.55, 0.08, 0.08), coat=(0.16, 0.30, 0.55), hair=(0.28, 0.17, 0.10), hat='bowler', band=(0.45, 0.08, 0.08), glasses=True, tache='brush', w=1.0, h=1.0),
    'captain': dict(scarf=(0.75, 0.12, 0.1), coat=(0.12, 0.38, 0.25), trouser=(0.12, 0.1, 0.08), hair=(0.55, 0.52, 0.48), hat=None, tache='walrus', tache_color=(0.6, 0.58, 0.55), w=1.15, h=0.95),
    'player1': dict(coat=(0.55, 0.35, 0.12), hair=(0.2, 0.12, 0.07), hat=None, glasses=False, tache=None, w=1.05, h=0.95),
    'player2': dict(scarf=(0.9, 0.75, 0.2), coat=(0.45, 0.12, 0.15), hair=(0.12, 0.08, 0.05), hat='flat', hat_color=(0.18, 0.28, 0.52), stripes=(0.92, 0.92, 0.95), tache='brush', w=0.95, h=1.0),
    'policeman': dict(coat=(0.07, 0.10, 0.22), hair=(0.15, 0.1, 0.06), hat='helmet', hat_color=(0.06, 0.08, 0.16), tache='walrus', tache_color=(0.18, 0.11, 0.06), w=1.1, h=1.05),
    'shopkeeper': dict(coat=(0.85, 0.82, 0.72), trouser=(0.2, 0.15, 0.1), hair=(0.4, 0.4, 0.4), hat=None, glasses=True, tache=None, w=1.2, h=0.95),
    'detective': dict(tie=(0.1, 0.1, 0.12), coat=(0.32, 0.28, 0.22), hair=(0.15, 0.1, 0.06), hat='bowler', hat_color=(0.2, 0.17, 0.13), tache='brush', w=1.05, h=1.05),
    'judge': dict(coat=(0.45, 0.06, 0.06), hair=(0.92, 0.9, 0.86), hat=None, beard=None, tache='walrus', tache_color=(0.9, 0.9, 0.88), w=1.25, h=1.0),
}
