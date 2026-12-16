# Episode 8 inserts: the telephone message on the club table (shots 9, 10).
#   blender -b --factory-startup --python hh_insert.py -- OUT.png VIEW [samples]   VIEW: note | east
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light
import hh_set as H
import hh_kit as K
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0]; VIEW = argv[1] if len(argv) > 1 else "note"; SAMPLES = int(argv[2]) if len(argv) > 2 else 32
sc = H.begin(SAMPLES)
for k in range(-8, 9):                                   # the club table: planks
    H.box((k * 0.12, 0, -0.02), (0.118, 1.6, 0.04), [H.flat("t1", (0.42, 0.21, 0.08)), H.flat("t2", (0.36, 0.17, 0.06))][k % 2], bevel=0.003)
n = K._card("note", (0.32, 0.224), os.path.join(K.TEX, "prop_note.png")); n.location = (0, 0, 0.002); n.rotation_euler = (0, 0, math.radians(-6)); H.to_set(n)
H.cyl((0.33, 0.2, 0.05), 0.05, 0.1, H.flat("cup", (0.92, 0.9, 0.85), 0.3), v=24)          # a tea cup
for (x, y) in [(-0.35, 0.25), (-0.3, -0.28)]:                                                 # chess pieces
    H.cyl((x, y, 0.03), 0.025, 0.06, H.flat("pc", (0.08, 0.06, 0.05), 0.4), v=16); H.ball((x, y, 0.075), 0.022, H.flat("pc", (0.08, 0.06, 0.05), 0.4))
l = light('SPOT', (-0.4, -0.5, 1.2), 160, (1.0, 0.70, 0.40), spot=70, blend=0.8, soft=0.2); H.aim(l, (0, 0, 0))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.05, 0.06, 0.12, 1)
H.ink_lines(2.6)
if VIEW == "note":
    camera((0.0, -0.24, 0.33), (0.0, 0.0, 0.0), lens=32)
else:                                                    # the address line, close
    camera((0.06, -0.1, 0.18), (0.06, 0.008, 0.0), lens=36)
H.finish(OUT)
