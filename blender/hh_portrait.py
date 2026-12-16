# Renders a head-and-shoulders portrait of one cast member (transparent background), used for the witness cards.
#   blender -b --factory-startup --python hh_portrait.py -- OUT.png LOOK FACE
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from ep08_lib import new_scene, camera, light
import hh_kit as K
a = sys.argv[sys.argv.index("--") + 1:]
OUT, LOOK, FACE = a[0], a[1], a[2]
sc = new_scene(32, w=600, h=600); sc.view_settings.look = 'None'; sc.render.film_transparent = True
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.35, 0.36, 0.40, 1)
K.person("p", LOOK, FACE, loc=(0, 0, 0), legs="stand")
k = light('AREA', (-0.8, -1.6, 1.9), 220, (1.0, 0.92, 0.82), size=1.5); k.rotation_euler = (math.radians(55), 0, math.radians(-25))
camera((0, -1.05, 1.15), (0, 0, 1.13), lens=50)
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True); print("WROTE", OUT)
