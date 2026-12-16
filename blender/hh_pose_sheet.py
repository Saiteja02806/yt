# Pose sheet for the Hidden Hands kit: seven acting poses in a row, Look B (ink-lined) on a simple set.
# Run: blender -b --factory-startup --python hh_pose_sheet.py -- OUT.png [samples]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import new_scene, camera, light, link
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//poses.png"
SAMPLES = int(argv[1]) if len(argv) > 1 else 32
sc = new_scene(SAMPLES, w=2400, h=1080)
sc.view_settings.look = 'None'
SET = bpy.data.collections.new("SET"); sc.collection.children.link(SET)

def flatm(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = 0.9
    b.inputs['Specular IOR Level'].default_value = 0.1
    return m

def box(loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(mat)
    for c in list(o.users_collection): c.objects.unlink(o)
    SET.objects.link(o); return o

WALL = flatm("wall", (0.16, 0.42, 0.30)); WOOD = flatm("wood", (0.42, 0.20, 0.08)); FLOOR = flatm("floor", (0.50, 0.28, 0.12))
for k in range(-30, 31):
    box((k * 0.2, -1.0, -0.02), (0.195, 6.4, 0.04), FLOOR)
box((0, 2.2, 1.6), (14, 0.1, 3.2), WALL)
box((0, 2.14, 0.5), (14, 0.04, 1.0), WOOD); box((0, 2.12, 1.0), (14, 0.06, 0.06), WOOD)
for k in range(-20, 21):
    box((k * 0.3, 2.145, 2.0), (0.09, 0.01, 2.0), flatm("stripe", (0.12, 0.34, 0.24)))
box((2.95, 0.15, 0.17), (0.34, 0.34, 0.34), WOOD)            # a stool for the sitting pose

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.03, 0.045, 0.12, 1)
key = light('SPOT', (-1.5, -4.2, 2.6), 3200, (1.0, 0.62, 0.32), spot=130, blend=1.0, soft=0.5)
key.rotation_euler = (Vector((0, 0.2, 1.0)) - Vector((-1.5, -3.2, 2.6))).to_track_quat('-Z', 'Y').to_euler()
light('AREA', (3.5, -2.0, 2.5), 250, (0.35, 0.48, 1.0), rot=(math.radians(60), 0, math.radians(140)), size=3)
light('POINT', (0, 1.6, 2.6), 90, (1.0, 0.7, 0.4), soft=0.2)

sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'
fs = sc.view_layers[0].freestyle_settings
ls = fs.linesets[0] if fs.linesets else fs.linesets.new("set")
ls.select_by_collection = True; ls.collection = SET
if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new("ink")
ls.linestyle.color = (0.026, 0.012, 0.012); ls.linestyle.thickness = 2.5

X = [-3.0, -2.0, -1.0, 0.0, 1.0, 2.0, 2.95]
POSES = [
    ("p1", "wallace", "smirk", dict(legs="cross", armR="chin", armL="carry", propL="case", lean=-3, roll=8, turn=-10), "scheming"),
    ("p2", "captain", "happy", dict(legs="dance", armR="wave", propR="note", armL="belly", lean=-8, side=6), "laughing"),
    ("p3", "constable", "angry", dict(legs="wide", armR="down", propR="cane", armL="hips", lean=5), "angry"),
    ("p4", "wallace", "shock", dict(legs="step", armR="up", armL="up", lean=-10, tilt=6), "shock"),
    ("p5", "captain", "calm", dict(legs="walk", armR="point_fwd", armL="down", lean=6, rot=35), "walk + point"),
    ("p6", "constable", "o", dict(legs="crouch", armR="reach", armL="behind", lean=0, tilt=0, rot=-20), "inspecting"),
    ("p7", "wallace", "calm", dict(legs="sit", armR="show", propR="paper", armL="hold", lean=2), "sitting"),
]
for (n, look, face, kw, label), x in zip(POSES, X):
    y = 0.15
    r = K.person(n, look, face, loc=(x, y, 0.0 if kw.get('legs') != 'sit' else 0.0), **kw)
    if kw.get('legs') == 'sit':
        r.location.z = 0.34 - (0.47 - 0.10) + 0.03       # hips on the stool top
camera((0.0, -6.2, 1.0), (0.0, 0.3, 0.75), lens=30)
K.glow(0.95, 8)
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("WROTE", OUT)
