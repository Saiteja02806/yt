import bpy, sys, os, runpy
from bpy_extras.view3d_utils import region_2d_to_vector_3d
a = sys.argv[sys.argv.index('--') + 1:]
sys.argv = ['x', '--', a[0], a[1], 'EEVEE', '99999', '99999']
g = runpy.run_path(os.path.join(os.path.dirname(__file__), 'bridge_render.py'))
bpy.ops.wm.read_factory_settings(use_empty=True)
g['setup_render']()
bpy.ops.import_scene.gltf(filepath=os.path.join(a[0], 'frame_0709.glb'))
g['process'](os.path.join(a[0], 'frame_0709.json'))
sc = bpy.context.scene; cam = sc.camera
dg = bpy.context.evaluated_depsgraph_get()
fr = cam.data.view_frame(scene=sc)  # tr, br, bl, tl in camera space
for px, py in [(0.6, 0.78), (0.25, 0.62)]:
    tl, tr, bl = fr[3], fr[0], fr[2]
    p = tl + (tr - tl) * px + (bl - tl) * py
    d = (cam.matrix_world.to_3x3() @ p).normalized()
    o = cam.matrix_world.translation
    for k in range(4):
        hit, loc, nrm, idx, ob, M = sc.ray_cast(dg, o, d)
        if not hit: print('PROBE', px, py, 'miss'); break
        mat = ob.material_slots[0].material if ob.material_slots else None
        bsdf = next((n for n in mat.node_tree.nodes if n.type in ('BSDF_PRINCIPLED', 'EMISSION')), None) if mat else None
        print('DETAIL', ob.name, 'det', round(ob.matrix_world.to_3x3().determinant(), 3), 'col', [round(x, 2) for x in bsdf.inputs[0].default_value] if bsdf else None, 'linked', bsdf.inputs[0].is_linked if bsdf else None, 'alpha', bsdf.inputs['Alpha'].default_value if bsdf and 'Alpha' in bsdf.inputs else None, 'hide', ob.hide_render, 'parents', [p.name for p in [ob.parent, ob.parent and ob.parent.parent] if p])
        print('PROBE', px, py, k, ob.name, ob.parent.name if ob.parent else '-', mat.name if mat else None, mat and mat.use_backface_culling, round(nrm.dot(d), 2), [n.type for n in mat.node_tree.nodes] if mat else '')
        o = loc + d * 0.001
