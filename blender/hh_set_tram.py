# Episode 8, set C: a 1931 Liverpool double-deck tram at night on the set A street, Ricks LOOK B.
# Shot 13 ("he takes the tram across the city") and the conductor beat (Wallace asked the tram conductors
# where Menlove Gardens East was). Run:
#   blender -b --factory-startup --python hh_set_tram.py -- OUT.png VIEW [samples]     VIEW: side | inside
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K
import hh_set_street as ST            # builds the night street (no cast, no render) as the backdrop
_PRE = set(o.name for o in bpy.data.objects)   # everything built after this is the tram (v2: the tram MOVES, object "tram")

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//tram.png"
VIEW = argv[1] if len(argv) > 1 else "side"

CRIM = H.flat("tramcrim", (0.55, 0.04, 0.07), 0.45, 0.35)
CREAM = H.flat("tramcream", (0.96, 0.86, 0.62), 0.5, 0.3)
GOLD = H.flat("tramgold", (0.95, 0.76, 0.30), 0.3, 0.5)
WOOD = H.flat("tramwood", (0.50, 0.26, 0.10), 0.6)
FLOORW = H.flat("tramfloor", (0.30, 0.15, 0.06), 0.7)
DARK = H.flat("tramdark", (0.05, 0.05, 0.06), 0.5)
GLASS = bpy.data.materials.new("tramglass"); GLASS.use_nodes = True
_N = GLASS.node_tree.nodes; _N.clear()
_t = _N.new('ShaderNodeBsdfTransparent'); _t.inputs['Color'].default_value = (0.9, 0.94, 1.0, 1)
_o = _N.new('ShaderNodeOutputMaterial'); GLASS.node_tree.links.new(_t.outputs[0], _o.inputs['Surface'])
GLASS.surface_render_method = 'BLENDED'
# inside view: a cutaway, the near wall is left out so the camera sits outside it (Freestyle breaks on faces
# that pass behind the camera, and a wall in front of the lens would block the shot)
CUT = (VIEW == "inside")
SIDES = (1,) if CUT else (-1, 1)

TX, TY, Z0 = 0.0, -1.58, 0.75            # tram centre on the rails, deck height
L, HW = 8.4, 1.1                          # length, half width
LS = 2.9                                  # half length of the lower saloon

# running gear
H.box((TX, TY, 0.5), (5.2, 1.7, 0.4), DARK, bevel=0.02)
for wx in (-1.1, 1.1):
    for wy in (-0.72, 0.72):
        H.cyl((TX + wx, TY + wy, 0.36), 0.36, 0.1, DARK, rot=(math.radians(90), 0, 0), v=32)
        H.cyl((TX + wx, TY + wy * 1.08, 0.36), 0.12, 0.03, H.flat("hub", (0.55, 0.55, 0.6), 0.3, 0.8), rot=(math.radians(90), 0, 0), v=16)
for sx in (-1, 1):
    H.box((TX + sx * 4.0, TY, 0.28), (0.5, 1.9, 0.08), DARK, bevel=0.01)             # lifeguard trays
# lower saloon: dash panels, window pillars, glass, the band above, floor and ceiling
H.box((TX, TY, Z0 - 0.03), (L - 0.2, 2 * HW, 0.06), FLOORW, bevel=0.01, name="floor")
for k in range(-13, 14):                                                    # slatted floor boards across the saloon
    H.box((TX + k * 0.22, TY + 0.1, Z0 + 0.008), (0.05, 2 * HW - 0.3, 0.016), H.flat("slat", (0.20, 0.10, 0.04), 0.7), bevel=0)
for sy in SIDES:
    y = TY + sy * HW
    H.box((TX, y, Z0 + 0.32), (2 * LS, 0.06, 0.64), CRIM, bevel=0.01)
    H.box((TX, y, Z0 + 0.66), (2 * LS, 0.09, 0.06), GOLD, bevel=0.005)                 # gold lining
    for k in range(7):
        H.box((TX - LS + k * (2 * LS / 6), y, Z0 + 1.2), (0.13, 0.08, 1.1), CREAM, bevel=0.01)
    H.box((TX, y, Z0 + 1.2), (2 * LS, 0.02, 1.08), GLASS, bevel=0)
    H.box((TX, y, Z0 + 1.88), (2 * LS, 0.08, 0.3), CREAM, bevel=0.01)
H.box((TX, TY, Z0 + 2.05), (2 * LS, 2 * HW, 0.06), CREAM, bevel=0)                    # lower ceiling / upper floor
for sx in (-1, 1):                                                                       # bulkheads with doorways
    for sy in (-1, 1):
        H.box((TX + sx * LS, TY + sy * 0.72, Z0 + 1.0), (0.08, 0.76, 2.0), CREAM, bevel=0.01)
    H.box((TX + sx * LS, TY, Z0 + 1.85), (0.08, 0.7, 0.3), CREAM, bevel=0.01)
# platforms: rounded crimson dashes, headlamp, number, stairs
for sx in (-1, 1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=HW, depth=0.75, location=(TX + sx * (LS + 0.15), TY, Z0 + 0.38))
    d = bpy.context.active_object; d.scale = (1.15, 1, 1); d.data.materials.append(CRIM); H.to_set(d)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=HW * 0.98, depth=0.06, location=(TX + sx * (LS + 0.15), TY, Z0 - 0.02))
    f_ = bpy.context.active_object; f_.scale = (1.15, 1, 1); f_.data.materials.append(WOOD); H.to_set(f_)
    for k in range(4):                                                                   # stairs to the top deck
        H.box((TX + sx * (LS + 0.7 - k * 0.16), TY + 0.55, Z0 + 0.25 + k * 0.45), (0.3, 0.6, 0.06), WOOD, bevel=0.01)
H.ball((TX + LS + 0.15 + HW * 1.15, TY, Z0 + 0.3), 0.13, H.emit("headlamp", (1.0, 0.92, 0.7), 12))
light('SPOT', (TX + LS + 1.5, TY, Z0 + 0.3), 900, (1.0, 0.9, 0.7), spot=50, blend=0.6, soft=0.1).rotation_euler = (0, math.radians(90), 0)
H.label("12", (TX + 2.2, TY - HW - 0.05, Z0 + 0.32), 0.34, GOLD, font=H.S['serif'], ext=0.004)
# upper deck: crimson panel with the fleet name, windows, cream roof
for sy in SIDES:
    y = TY + sy * HW
    H.box((TX, y, Z0 + 2.45), (L - 0.6, 0.06, 0.7), CRIM, bevel=0.01)
    H.box((TX, y, Z0 + 2.12), (L - 0.6, 0.08, 0.05), GOLD, bevel=0.005)
    for k in range(9):
        H.box((TX - (L - 0.6) / 2 + k * ((L - 0.6) / 8), y, Z0 + 3.25), (0.12, 0.08, 0.9), CREAM, bevel=0.01)
    H.box((TX, y, Z0 + 3.25), (L - 0.6, 0.02, 0.88), GLASS, bevel=0)
H.label("LIVERPOOL CORPORATION TRAMWAYS", (TX, TY - HW - 0.05, Z0 + 2.45), 0.22, GOLD, font=H.S['serif'], ext=0.004)
H.box((TX, TY, Z0 + 3.82), (L - 0.4, 2 * HW + 0.08, 0.22), CREAM, bevel=0.08)                    # roof
for sx in (-1, 1):                                                                       # upper-deck ends: panel and windows
    H.box((TX + sx * (L / 2 - 0.3), TY, Z0 + 2.45), (0.06, 2 * HW, 0.7), CRIM, bevel=0.01)
    for k in range(4):
        H.box((TX + sx * (L / 2 - 0.3), TY - HW + k * (2 * HW / 3), Z0 + 3.25), (0.08, 0.12, 0.9), CREAM, bevel=0.01)
    H.box((TX + sx * (L / 2 - 0.3), TY, Z0 + 3.25), (0.02, 2 * HW, 0.88), GLASS, bevel=0)
# destination box above the front
H.box((TX + L / 2 - 0.15, TY, Z0 + 3.55), (0.12, 1.1, 0.32), DARK, bevel=0.01)
H.box((TX + L / 2 - 0.08, TY, Z0 + 3.55), (0.02, 1.0, 0.24), H.emit("destglow", (1.0, 0.95, 0.8), 2.0), bevel=0)
H.label("PENNY LANE", (TX + L / 2 - 0.06, TY, Z0 + 3.55), 0.15, DARK, rot=(math.radians(90), 0, math.radians(90)), font=H.S['sans'], ext=0.002)
# trolley pole up to the overhead wire
p0 = Vector((TX - 0.5, TY, Z0 + 4.0)); p1 = Vector((TX - 3.6, -1.6, 5.6)); dv = p1 - p0
pole = H.cyl(tuple((p0 + p1) / 2), 0.035, dv.length, DARK, v=10); pole.rotation_euler = dv.to_track_quat('Z', 'Y').to_euler()
H.ball(tuple(p1), 0.07, DARK)
# interior: longitudinal wooden benches, warm ceiling bulbs, hanging straps, advert cards
for sy in SIDES:
    H.box((TX, TY + sy * (HW - 0.28), Z0 + 0.42), (2 * LS - 0.3, 0.46, 0.08), WOOD, bevel=0.02)
    # bench back stands 0.04 clear of the side panel: flush, its back face sat exactly on the panel's inner face and the
    # gold lining's ink line flickered through it (v1, 0:20)
    # thick (0.12) so its front and back top edges never fall 1-2 px apart (they doubled and blinked when it was 0.06)
    H.box((TX, TY + sy * (HW - 0.135), Z0 + 0.7), (2 * LS - 0.3, 0.12, 0.5), H.flat("benchback", (0.42, 0.20, 0.08)), bevel=0.01)
    for k in range(5):
        H.box((TX - LS + 0.6 + k * 1.15, TY + sy * (HW - 0.075), Z0 + 1.88), (0.7, 0.02, 0.22), H.flat("advert%d" % k, [(0.95, 0.9, 0.7), (0.85, 0.2, 0.15), (0.2, 0.4, 0.7), (0.95, 0.8, 0.3), (0.3, 0.6, 0.35)][k]), bevel=0)
for k, word in enumerate(["MORE MILK", "GAS COOKS", "CORPORATION BATHS"]):
    H.label(word, (TX - LS + 0.6 + k * 1.15, TY + HW - 0.09, Z0 + 1.88), 0.06, DARK, rot=(math.radians(90), 0, 0), font=H.S['sans'], ext=0.001)
for k in range(4):
    bx = TX - LS + 0.8 + k * 1.4
    H.ball((bx, TY, Z0 + 1.98), 0.06, H.emit("bulb", (1.0, 0.85, 0.55), 18))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.07, minor_radius=0.012, location=(bx + 0.5, TY - 0.35, Z0 + 1.62), rotation=(math.radians(90), 0, 0))
    st = bpy.context.active_object; st.data.materials.append(H.flat("strap", (0.85, 0.8, 0.7))); H.to_set(st)
    H.cyl((bx + 0.5, TY - 0.35, Z0 + 1.82), 0.01, 0.32, DARK, v=6)
import random as _r; _r.seed(3)
TICKET = [H.flat("tk1", (0.95, 0.85, 0.45)), H.flat("tk2", (0.55, 0.85, 0.6)), H.flat("tk3", (0.95, 0.6, 0.6))]
for _ in range(16):                                                         # dropped tickets on the floor
    H.box((TX + _r.uniform(-2.6, 2.6), TY + _r.uniform(-0.5, 0.6), Z0 + 0.02), (0.07, 0.04, 0.004), _r.choice(TICKET), bevel=0, rot=(0, 0, _r.uniform(0, 3.14)))
H.box((TX + 0.9, TY + HW - 0.3, Z0 + 0.48), (0.32, 0.22, 0.02), H.flat("bpaper", (0.92, 0.9, 0.82)), bevel=0, rot=(0, 0, 0.2))   # a newspaper left on the bench
H.label("ECHO", (TX + 0.9, TY + HW - 0.3, Z0 + 0.495), 0.06, DARK, rot=(0, 0, 0.2), font=H.S['serif'], ext=0.001)
bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.05, radius2=0.005, depth=0.85, location=(TX - 0.75, TY + HW - 0.12, Z0 + 0.42), rotation=(0.25, 0, 0))
um = bpy.context.active_object; um.data.materials.append(H.flat("umbrella", (0.08, 0.08, 0.1))); H.to_set(um)    # an umbrella against the bench
H.cyl((TX - 1.7, TY + 0.55, Z0 + 0.15), 0.18, 0.3, H.flat("basket", (0.65, 0.45, 0.2)), v=20)                       # a shopping basket
light('AREA', (TX, TY, Z0 + 1.95), 150, (1.0, 0.72, 0.42), size=4.0)                  # the warm saloon light
light('AREA', (TX, TY, Z0 + 4.4), 200, (1.0, 0.72, 0.42), size=5.0)                   # upper deck glow

if CUT:   # the cobbles' ink lines leaked through the tram floor in the cutaway; they are not seen from inside anyway
    for c in list(ST.cob.users_collection): c.objects.unlink(ST.cob)
    bpy.context.scene.collection.objects.link(ST.cob)
# glass must not take part in the ink lines: Freestyle treats it as solid, so everything behind it lost its lines
for o in list(H.S['SET'].objects):
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] == GLASS:
        bpy.data.objects.remove(o, do_unlink=True)      # fully clear glass looks the same as none, and Freestyle no longer stops at it
# the whole tram rides on one empty so a shot can drive it down the street; a spark flickers at the trolley wheel
H.ball(tuple(p1 + Vector((0, 0, 0.05))), 0.06, H.emit("spark", (0.7, 0.85, 1.0), 40), name="spark")
_TRAM = bpy.data.objects.new("tram", None); link(_TRAM)
for o in list(bpy.data.objects):
    if o.name not in _PRE and o is not _TRAM and o.parent is None:
        o.parent = _TRAM
_sl = light('POINT', tuple(p1 + Vector((0, -0.1, 0.0))), 0.0, (0.6, 0.8, 1.0), soft=0.05); _sl.name = "sparklight"; _sl.parent = _TRAM
# ------------------------------------------------------------------ cast and cameras
SEAT = Z0 + 0.46                                                           # bench top
if VIEW == "side":       # shot 13: the tram in the street, Wallace seen through the window, the conductor on the platform
    K.person("wallace", "wallace", "calm", loc=(TX + 1.45, TY + HW - 0.3, SEAT - 0.34), rot=0, legs="sit", armL="hold", propL="case", armR="hold")
    K.person("rider", "captain", "calm", loc=(TX - 1.45, TY + HW - 0.3, SEAT - 0.34), rot=0, legs="sit", armR="hold", armL="hold")
    K.person("conductor", "conductor", "smile", loc=(TX + LS + 0.55, TY - 0.2, Z0), rot=-60, legs="stand", armR="wave", armL="hips")
    H.key((TX + 1.2, TY + HW - 0.3, SEAT + 0.75), (TX + 0.6, TY - HW + 0.2, Z0 + 1.6), 600)
    camera((TX + 5.2, TY - 4.4, 1.95), (TX + 1.1, TY, 1.95), lens=22)
elif VIEW == "window":   # shot 13 close: Wallace at the lit window, case on his lap, the city's lights on the glass
    K.person("wallace", "wallace", "calm", loc=(TX + 1.45, TY + HW - 0.3, SEAT - 0.34), rot=-10, legs="sit", armL="hold", propL="case", armR="hold", turn=-12, tilt=-4)
    K.person("rider", "captain", "calm", loc=(TX + 0.6, TY + HW - 0.3, SEAT - 0.34), rot=10, legs="sit", armR="hold", armL="hold", propR="paper")
    H.key((TX + 1.45, TY + HW - 0.3, SEAT + 0.75), (TX + 0.9, TY - HW + 0.25, Z0 + 1.6), 500)
    camera((TX + 1.4, TY - HW - 0.5, Z0 + 1.3), (TX + 1.25, TY + HW - 0.3, Z0 + 1.12), lens=36)
elif VIEW == "inside":   # Wallace on the bench asks the conductor about Menlove Gardens East
    K.person("wallace", "wallace", "puzzled", loc=(TX - 0.1, TY + HW - 0.3, SEAT - 0.34), rot=-20, legs="sit", armL="hold", propL="case", armR="point_fwd", turn=-15)
    K.person("conductor", "conductor", "unsure", loc=(TX + 0.75, TY - 0.15, Z0), rot=-110, legs="wide", armR="shrug", armL="hips", roll=-6)
    H.key((TX - 0.1, TY + HW - 0.3, SEAT + 0.75), (TX + 0.5, TY - HW + 0.15, Z0 + 1.7), 500)
    camera((TX - 0.75, TY - HW - 0.35, Z0 + 1.0), (TX + 0.25, TY + 0.5, Z0 + 1.05), lens=20)
for _r in K.RIGS.values():
    if _r['root'].parent is None: _r['root'].parent = _TRAM          # the passengers ride with the tram
H.finish(OUT, mist=((0.12, 0.18, 0.38), 6.0, 25.0, 0.45))
