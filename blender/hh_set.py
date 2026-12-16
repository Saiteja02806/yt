# Shared helpers for Hidden Hands sets in the Ricks LOOK B (ink-lined): flat colours, Freestyle ink on the set,
# coloured light. See skill hidden-hands-ricks-look §3, §4, §6.
import math, os, random
import bpy
from mathutils import Vector
from ep08_lib import new_scene, camera, light, link

S = {}

def begin(samples=48, w=1080, h=1920, raytrace=True):
    sc = new_scene(samples, w=w, h=h)
    sc.view_settings.look = 'None'
    try:
        sc.eevee.use_raytracing = raytrace
    except Exception:
        pass
    SET = bpy.data.collections.new("SET"); sc.collection.children.link(SET)
    S.update(sc=sc, SET=SET, serif=bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf"), sans=bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf"))
    random.seed(11)
    return sc

def to_set(o):
    for c in list(o.users_collection): c.objects.unlink(o)
    S['SET'].objects.link(o); return o

_MATS = {}
def flat(name, rgb, rough=0.9, spec=0.12):
    key = (name, tuple(rgb), rough)
    if key in _MATS: return _MATS[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    _MATS[key] = m; return m

def emit(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = strength
    return m

def brick(name, a, b, mortar, scale=3.2):
    """flat cartoon brick: two flat tones and dark mortar lines (reads as a drawing in Look B)"""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = 0.9; bs.inputs['Specular IOR Level'].default_value = 0.08
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(90), 0, 0)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    br = N.new('ShaderNodeTexBrick'); br.offset = 0.5
    br.inputs['Color1'].default_value = (*a, 1); br.inputs['Color2'].default_value = (*b, 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    br.inputs['Scale'].default_value = scale; br.inputs['Brick Width'].default_value = 0.5; br.inputs['Row Height'].default_value = 0.18
    br.inputs['Mortar Size'].default_value = 0.018; br.inputs['Bias'].default_value = 0.0
    L.new(mp.outputs[0], br.inputs['Vector']); L.new(br.outputs['Color'], bs.inputs['Base Color'])
    return m

def box(loc, size, mat, bevel=0.01, rot=(0, 0, 0), name="box"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("b", 'BEVEL'); bv.width = bevel; bv.segments = 2
    o.data.materials.append(mat)
    return to_set(o)

def cyl(loc, r, d, mat, rot=(0, 0, 0), v=32, name="cyl"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(mat); bpy.ops.object.shade_smooth()
    return to_set(o)

def ball(loc, r, mat, scale=(1, 1, 1), name="ball"):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc); o = bpy.context.active_object; o.name = name
    o.scale = scale; o.data.materials.append(mat); bpy.ops.object.shade_smooth()
    return to_set(o)

def label(body, loc, size, mat, rot=(math.radians(90), 0, 0), font=None, ext=0.004, align='CENTER'):
    cu = bpy.data.curves.new("t", 'FONT'); cu.body = body; cu.align_x = align; cu.align_y = 'CENTER'; cu.size = size
    cu.font = font or S['serif']; cu.extrude = ext
    o = bpy.data.objects.new("t", cu); link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(mat)
    return to_set(o)

def sky(top=(0.015, 0.03, 0.10), horizon=(0.10, 0.17, 0.40), strength=1.0):
    """a gradient night sky (no world fog: in EEVEE Next it turns the sky black)"""
    sc = S['sc']; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    N = w.node_tree.nodes; L = w.node_tree.links; bg = N['Background']; bg.inputs['Strength'].default_value = strength
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    rr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs['Z'], rr.inputs[0])
    rr.color_ramp.elements[0].position = 0.0; rr.color_ramp.elements[0].color = (*horizon, 1)
    rr.color_ramp.elements[1].position = 0.55; rr.color_ramp.elements[1].color = (*top, 1)
    L.new(rr.outputs[0], bg.inputs['Color'])

def haze(loc, size, density=0.02, color=(0.6, 0.7, 1.0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.scale = size; o.name = "haze"
    m = bpy.data.materials.new("haze"); m.use_nodes = True; N = m.node_tree.nodes; N.clear()
    v = N.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = density; v.inputs['Color'].default_value = (*color, 1)
    out = N.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(v.outputs[0], out.inputs['Volume']); o.data.materials.append(m)
    return o

def ink_lines(thickness=2.6, crease=140):
    sc = S['sc']; sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'
    fs = sc.view_layers[0].freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("set")
    ls.select_by_collection = True; ls.collection = S['SET']
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True
    fs.crease_angle = math.radians(crease)
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new("ink")
    ls.linestyle.color = (0.026, 0.012, 0.012); ls.linestyle.thickness = thickness

def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    return obj

def finish(out, mist=None):
    """mist=(rgb, start, depth, amount): distance fog done in the compositor from the mist pass.
    (A fog VOLUME object hides the Freestyle ink lines, and world fog turns the sky black.)"""
    import hh_kit as K
    K.glow(0.95, 8)
    if mist:
        sc = S['sc']; col, start, depth, amt = mist
        sc.view_layers[0].use_pass_mist = True
        sc.world.mist_settings.start = start; sc.world.mist_settings.depth = depth; sc.world.mist_settings.falloff = 'QUADRATIC'
        nt = sc.node_tree; rl = [n for n in nt.nodes if n.type == 'R_LAYERS'][0]; gl = [n for n in nt.nodes if n.type == 'GLARE'][0]
        co = [n for n in nt.nodes if n.type == 'COMPOSITE'][0]
        # EEVEE has no object-index pass: mask the sky by depth instead (the sky is infinitely far)
        sc.view_layers[0].use_pass_z = True
        idm = nt.nodes.new('CompositorNodeMath'); idm.operation = 'LESS_THAN'; idm.inputs[1].default_value = 500.0
        nt.links.new(rl.outputs['Depth'], idm.inputs[0])
        m0 = nt.nodes.new('CompositorNodeMath'); m0.operation = 'MULTIPLY'; m0.inputs[1].default_value = amt
        nt.links.new(rl.outputs['Mist'], m0.inputs[0])
        mul = nt.nodes.new('CompositorNodeMath'); mul.operation = 'MULTIPLY'
        nt.links.new(m0.outputs[0], mul.inputs[0]); nt.links.new(idm.outputs[0], mul.inputs[1])
        mx = nt.nodes.new('CompositorNodeMixRGB'); mx.inputs[2].default_value = (*col, 1)
        nt.links.new(mul.outputs[0], mx.inputs[0]); nt.links.new(gl.outputs['Image'], mx.inputs[1])
        nt.links.new(mx.outputs[0], co.inputs['Image'])
    if K.anim_from_env(S['sc']):
        return
    S['sc'].render.filepath = out
    bpy.ops.render.render(write_still=True)
    print("WROTE", out)

def key(target, src, energy=700, color=(1.0, 0.6, 0.3), angle=55):
    """a warm key aimed at a face, motivated by a lamp or a lit window (skill §1.2: faces take the light's colour)"""
    k = light('SPOT', src, energy, color, spot=angle, blend=0.9, soft=0.35)
    k.rotation_euler = (Vector(target) - Vector(src)).to_track_quat('-Z', 'Y').to_euler()
    return k

def reveal_card(name, img_path, size, loc, rot=(math.radians(90), 0, 0), rows=1, soft=0.02, tint=0.3):
    """an ink drawing (RGBA png) on a plane that WRITES ITSELF ON: shot spec 'reveal' {name: [[t, 0..rows]]}.
    Reveal runs left to right along each row, top row first (handwriting); rows=1 is a plain left-to-right wipe.
    Kept out of the SET collection so Freestyle does not outline the plane."""
    import hh_kit as K
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    m.surface_render_method = 'BLENDED'; m.use_backface_culling = False
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['UV'], sp.inputs[0])
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(img_path, check_existing=True); im.interpolation = 'Cubic'
    L.new(tc.outputs['UV'], im.inputs['Vector'])
    val = N.new('ShaderNodeValue'); val.name = "reveal"; val.outputs[0].default_value = float(rows)
    def op(kind, a, b=None, c=None):
        n = N.new('ShaderNodeMath'); n.operation = kind
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    row = op('FLOOR', op('MULTIPLY', op('SUBTRACT', 1.0, sp.outputs['Y']), float(rows)))          # 0 = top row
    prog = op('SUBTRACT', val.outputs[0], row)                                                     # >1 row done, <0 not started
    vis = op('SUBTRACT', 1.0, op('SMOOTH_MIN', op('MAXIMUM', op('DIVIDE', op('SUBTRACT', sp.outputs['X'], prog), soft), 0.0), 1.0, 0.0))
    vis = op('MINIMUM', op('MAXIMUM', vis, 0.0), 1.0)
    a_ = op('MULTIPLY', im.outputs['Alpha'], vis)
    grp = N.new('ShaderNodeGroup'); grp.node_tree = K.toon_group(); grp.inputs['Tint'].default_value = tint
    L.new(im.outputs['Color'], grp.inputs['Color'])
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(a_, mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(grp.outputs[0], mx.inputs[2])
    out = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m); o.visible_shadow = False
    return o
