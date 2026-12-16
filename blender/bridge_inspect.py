import bpy, sys
from collections import Counter
glb = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
objs = bpy.data.objects
print('OBJECTS', len(objs), Counter(o.type for o in objs))
print('OUTLINES', sum(1 for o in objs if o.name.startswith('OUTLINE_')))
for o in objs:
    if o.type == 'LIGHT': print('LIGHT', o.name, o.data.type, round(o.data.energy,2), tuple(round(c,2) for c in o.data.color), tuple(round(v,2) for v in o.matrix_world.translation))
print('MATS', len(bpy.data.materials), 'IMAGES', len(bpy.data.images))
for m in list(bpy.data.materials)[:12]:
    print('MAT', m.name, [n.type for n in m.node_tree.nodes])
import mathutils
mn = mathutils.Vector((1e9,)*3); mx = -mn
for o in objs:
    if o.type=='MESH':
        for c in o.bound_box:
            w = o.matrix_world @ mathutils.Vector(c); mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
print('BOUNDS', mn, mx)
