r"""Blender 4.2 Reusable Hero Asset, Anatomical Cutaway & Geometry Nodes Dressing Kit.

Eliminates boxy placeholders, solid-ribbon cutaways, smooth-cylinder tires, bare pipes,
and empty terrain by providing studio-grade procedural builders + clean CC0 GLB import.
"""
import math
import random
import bmesh
import bpy
from mathutils import Vector, Euler


def _smooth(obj):
    if obj.type == "MESH" and obj.data:
        for p in obj.data.polygons:
            p.use_smooth = True


def _assign_mat(obj, mat):
    if mat is not None:
        obj.data.materials.clear()
        obj.data.materials.append(mat)


def _new_mesh_obj(name, bm, mat=None, smooth=False, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if parent:
        obj.parent = parent
    if smooth:
        _smooth(obj)
    _assign_mat(obj, mat)
    return obj


# ---------------------------------------------------------------------------
# 1. CLEAN CC0 GLB IMPORTER (Strips rig widgets, grounds min_z=0, normalizes scale)
# ---------------------------------------------------------------------------
def import_clean_glb(glb_path: str, prefix="Asset", target_height=None, location=(0, 0, 0), rot_z_deg=0.0):
    """Import a CC0 .glb cleanly: remove helper/widget meshes, parent under a clean root Empty,
    optionally normalize height, and place bottom flush at location.z."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    imported = [o for o in bpy.data.objects if o not in before]

    # Strip Blender rig widgets & stray placeholder helpers
    ban = ("wdg_", "icosphere", "no_key", "cs_", "wgt_")
    kept = []
    for o in imported:
        low = o.name.lower()
        if any(b in low for b in ban):
            bpy.data.objects.remove(o, do_unlink=True)
        else:
            o.name = f"{prefix}_{o.name}"
            kept.append(o)

    root = bpy.data.objects.new(f"{prefix}_Root", None)
    bpy.context.scene.collection.objects.link(root)
    top_objs = [o for o in kept if o.parent not in kept]
    for o in top_objs:
        o.parent = root

    bpy.context.view_layer.update()
    meshes = [o for o in kept if o.type == "MESH"]
    if meshes:
        pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
        min_z = min(p.z for p in pts)
        max_z = max(p.z for p in pts)
        cx = 0.5 * (min(p.x for p in pts) + max(p.x for p in pts))
        cy = 0.5 * (min(p.y for p in pts) + max(p.y for p in pts))
        cur_h = max(1e-4, max_z - min_z)
        scale = (target_height / cur_h) if target_height else 1.0
        for o in top_objs:
            o.location = (o.location - Vector((cx, cy, min_z))) * scale
            o.scale = o.scale * scale

    root.location = location
    root.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))
    return root, kept


# ---------------------------------------------------------------------------
# 2. TRUE HOLLOW 2-CORE CMU CINDERBLOCK CUTAWAY WALL + MEMBRANE + FOOTING
# ---------------------------------------------------------------------------
def build_hollow_cmu_cutaway_wall(
    name="HollowCMUWall",
    origin=(0.0, 0.0, 0.0),
    courses=11,
    wall_depth_y=2.8,
    block_thick_x=0.22,
    course_h=0.21,
    shell_t=0.036,
    crack_course=5,
    bend_angle_deg=0.0,
    mat_cmu=None,
    mat_membrane=None,
    mat_footing=None,
):
    """Build an authentic anatomical CMU basement cutaway wall facing -Y:
      - Front cut edge exposes REAL hollow rectangular 2-core CMU cavities + thick webs!
      - Back body spans full wall depth along +Y
      - Satin black exterior waterproofing membrane adhered to -X face
      - Stepped poured concrete strip footing beneath base
      - Optional physical hinged shear crack bending inward at crack_course."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = origin

    # Stepped concrete strip footing
    bm_ft = bmesh.new()
    bmesh.ops.create_cube(bm_ft, size=1.0)
    bmesh.ops.scale(bm_ft, vec=(block_thick_x + 0.30, wall_depth_y + 0.08, 0.22), verts=bm_ft.verts)
    bmesh.ops.translate(bm_ft, vec=(0.0, wall_depth_y * 0.5, -0.11), verts=bm_ft.verts)
    bmesh.ops.bevel(bm_ft, geom=bm_ft.edges[:], offset=0.012, segments=2, affect="EDGES")
    _new_mesh_obj(f"{name}_Footing", bm_ft, mat=mat_footing or mat_cmu, parent=root)

    # Stacked hollow-core CMU courses
    for c in range(courses):
        z0 = c * course_h
        # Compute optional hinge tilt above/below horizontal shear crack
        tilt_rad = 0.0
        x_shift = 0.0
        if bend_angle_deg != 0.0:
            if c < crack_course:
                frac = (c + 0.5) / max(1, crack_course)
                x_shift = frac * math.tan(math.radians(bend_angle_deg)) * (crack_course * course_h) * 0.45
                tilt_rad = -math.radians(bend_angle_deg) * 0.45
            else:
                frac = (courses - c - 0.5) / max(1, courses - crack_course)
                x_shift = frac * math.tan(math.radians(bend_angle_deg)) * (crack_course * course_h) * 0.45
                tilt_rad = math.radians(bend_angle_deg) * 0.45

        bm = bmesh.new()
        bh = course_h - 0.012  # crisp mortar bed reveal between courses
        # Front hollow-core block face (depth 0.38m) constructed from 4 solid shells leaving a real hollow rectangular void!
        core_depth = 0.36
        # Left face shell (-X), Right face shell (+X), Top/Bottom webs leaving true recessed core opening visible on -Y cut plane
        parts = [
            # Left outer shell
            ((-block_thick_x * 0.5 + shell_t * 0.5, core_depth * 0.5, bh * 0.5), (shell_t, core_depth, bh)),
            # Right outer shell
            ((block_thick_x * 0.5 - shell_t * 0.5, core_depth * 0.5, bh * 0.5), (shell_t, core_depth, bh)),
            # Bottom web lip
            ((0.0, core_depth * 0.5, shell_t * 0.45), (block_thick_x - 2 * shell_t + 0.002, core_depth, shell_t * 0.9)),
            # Top web lip
            ((0.0, core_depth * 0.5, bh - shell_t * 0.45), (block_thick_x - 2 * shell_t + 0.002, core_depth, shell_t * 0.9)),
            # Back web closing the hollow cavity 0.16m inside (casts deep authentic shadow inside core!)
            ((0.0, 0.17, bh * 0.5), (block_thick_x - 2 * shell_t + 0.002, 0.04, bh - 0.01)),
            # Remaining full wall course depth behind cutaway face
            ((0.0, core_depth + (wall_depth_y - core_depth) * 0.5, bh * 0.5), (block_thick_x, max(0.1, wall_depth_y - core_depth), bh)),
        ]
        for center, sz in parts:
            ret = bmesh.ops.create_cube(bm, size=1.0)
            vs = ret["verts"]
            bmesh.ops.scale(bm, vec=sz, verts=vs)
            bmesh.ops.translate(bm, vec=center, verts=vs)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.004, segments=1, affect="EDGES")
        _new_mesh_obj(
            f"{name}_Course_{c:02d}",
            bm,
            mat=mat_cmu,
            loc=(x_shift, 0.0, z0),
            rot=(0.0, tilt_rad, 0.0),
            parent=root,
        )

        # Exterior satin black waterproofing membrane adhering tightly to -X outer face of each course
        if mat_membrane is not None:
            bm_m = bmesh.new()
            bmesh.ops.create_cube(bm_m, size=1.0)
            bmesh.ops.scale(bm_m, vec=(0.016, wall_depth_y, course_h - 0.003), verts=bm_m.verts)
            bmesh.ops.translate(bm_m, vec=(-block_thick_x * 0.5 - 0.009, wall_depth_y * 0.5, bh * 0.5), verts=bm_m.verts)
            _new_mesh_obj(
                f"{name}_Membrane_{c:02d}",
                bm_m,
                mat=mat_membrane,
                loc=(x_shift, 0.0, z0),
                rot=(0.0, tilt_rad, 0.0),
                parent=root,
            )

    return root


# ---------------------------------------------------------------------------
# 3. REAL 3D ARRAYED CLAPBOARD SIDING WALL + CORNER TRIM
# ---------------------------------------------------------------------------
def build_real_clapboard_wall(
    name="ClapboardWall",
    origin=(0.0, 0.0, 0.0),
    rot_z_deg=0.0,
    width=3.6,
    height=3.0,
    pitch=0.15,
    lip_depth=0.018,
    mat_siding=None,
    mat_trim=None,
):
    """Build real 3D overlapped sloped clapboard siding slats casting true micro-shadows
    plus vertical corner trim boards (zero flat normal-map walls!)."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = origin
    root.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))

    # Backing sheathing wall
    bm_back = bmesh.new()
    bmesh.ops.create_cube(bm_back, size=1.0)
    bmesh.ops.scale(bm_back, vec=(width, 0.08, height), verts=bm_back.verts)
    bmesh.ops.translate(bm_back, vec=(0.0, 0.04, height * 0.5), verts=bm_back.verts)
    _new_mesh_obj(f"{name}_Backing", bm_back, mat=mat_siding, parent=root)

    # Individual sloped beveled clapboard planks stacked vertically
    bm = bmesh.new()
    n_boards = max(2, int(math.ceil(height / pitch)))
    hw = width * 0.5
    for i in range(n_boards):
        z0 = i * pitch
        z1 = min(height, (i + 1) * pitch + 0.012)
        # Trapezoidal wedge cross-section: thick bottom lip (-Y), flush top edge
        v0 = bm.verts.new((-hw, -lip_depth, z0))
        v1 = bm.verts.new((hw, -lip_depth, z0))
        v2 = bm.verts.new((hw, -0.002, z1))
        v3 = bm.verts.new((-hw, -0.002, z1))
        v4 = bm.verts.new((-hw, 0.004, z0))
        v5 = bm.verts.new((hw, 0.004, z0))
        v6 = bm.verts.new((hw, 0.004, z1))
        v7 = bm.verts.new((-hw, 0.004, z1))
        bm.faces.new((v0, v1, v2, v3))  # front sloped board face
        bm.faces.new((v4, v5, v1, v0))  # crisp bottom shadow lip!
        bm.faces.new((v3, v2, v6, v7))
        bm.faces.new((v4, v0, v3, v7))
        bm.faces.new((v1, v5, v6, v2))
    _new_mesh_obj(f"{name}_Boards", bm, mat=mat_siding, parent=root)

    # Vertical corner trim boards flanking both ends
    if mat_trim or mat_siding:
        bm_tr = bmesh.new()
        for sx in (-1.0, 1.0):
            ret = bmesh.ops.create_cube(bm_tr, size=1.0)
            bmesh.ops.scale(bm_tr, vec=(0.11, lip_depth + 0.018, height), verts=ret["verts"])
            bmesh.ops.translate(bm_tr, vec=(sx * (hw - 0.055), -(lip_depth + 0.008) * 0.5, height * 0.5), verts=ret["verts"])
        bmesh.ops.bevel(bm_tr, geom=bm_tr.edges[:], offset=0.004, segments=2, affect="EDGES")
        _new_mesh_obj(f"{name}_CornerTrim", bm_tr, mat=mat_trim or mat_siding, parent=root)

    return root


# ---------------------------------------------------------------------------
# 4. PHYSICALLY TREADED OFF-ROAD WHEEL + 5-SPOKE ALLOY RIM + CHROME HUB
# ---------------------------------------------------------------------------
def build_treaded_wheel(
    name="TreadedWheel",
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    radius=0.38,
    width=0.25,
    n_lugs=26,
    mat_tire=None,
    mat_rim=None,
    mat_hub=None,
    parent=None,
):
    """Build a hero vehicle wheel with physically modeled sawtooth shoulder tread lugs
    breaking the silhouette, beveled sidewall, recessed 5-spoke gunmetal rim, and chrome hubcap."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc
    root.rotation_euler = rot
    if parent:
        root.parent = parent

    # 1. Main tire carcass (cylinder along Y axis) + protruding staggered shoulder lugs!
    bm_t = bmesh.new()
    bmesh.ops.create_cone(
        bm_t, cap_ends=True, cap_tris=False, segments=36,
        radius1=radius * 0.96, radius2=radius * 0.96, depth=width,
        matrix=Euler((math.radians(90), 0, 0)).to_matrix().to_4x4(),
    )
    bmesh.ops.bevel(bm_t, geom=bm_t.edges[:], offset=0.032, segments=3, affect="EDGES")

    # Add physical off-road tread lugs around outer circumference
    for i in range(n_lugs):
        ang = 2.0 * math.pi * i / n_lugs
        for side in (-1.0, 1.0):
            a_off = ang + (0.04 if side > 0 else -0.04)
            ret = bmesh.ops.create_cube(bm_t, size=1.0)
            vs = ret["verts"]
            bmesh.ops.scale(bm_t, vec=(0.045, width * 0.44, 0.042), verts=vs)
            bmesh.ops.rotate(bm_t, cent=(0, 0, 0), matrix=Euler((0, a_off, 0)).to_matrix(), verts=vs)
            r_lug = radius * 0.985
            bmesh.ops.translate(bm_t, vec=(math.sin(a_off) * r_lug, side * width * 0.24, math.cos(a_off) * r_lug), verts=vs)
    _new_mesh_obj(f"{name}_Tire", bm_t, mat=mat_tire, smooth=True, parent=root)

    # 2. Recessed 5-spoke dark metallic alloy rim (protrudes slightly past outer sidewall face so spokes read cleanly)
    bm_r = bmesh.new()
    rim_r = radius * 0.57
    bmesh.ops.create_cone(
        bm_r, cap_ends=True, cap_tris=False, segments=28,
        radius1=rim_r, radius2=rim_r, depth=width * 1.04,
        matrix=Euler((math.radians(90), 0, 0)).to_matrix().to_4x4(),
    )
    for k in range(5):
        ang = 2.0 * math.pi * k / 5.0
        ret = bmesh.ops.create_cube(bm_r, size=1.0)
        vs = ret["verts"]
        bmesh.ops.scale(bm_r, vec=(0.055, 0.045, rim_r * 0.92), verts=vs)
        bmesh.ops.rotate(bm_r, cent=(0, 0, 0), matrix=Euler((0, ang, 0)).to_matrix(), verts=vs)
        bmesh.ops.translate(bm_r, vec=(math.sin(ang) * rim_r * 0.46, -width * 0.53, math.cos(ang) * rim_r * 0.46), verts=vs)
    _new_mesh_obj(f"{name}_Rim", bm_r, mat=mat_rim, smooth=True, parent=root)

    # 3. Mirror chrome center hubcap + 5 lug nuts
    bm_h = bmesh.new()
    bmesh.ops.create_cone(
        bm_h, cap_ends=True, cap_tris=False, segments=20,
        radius1=radius * 0.19, radius2=radius * 0.14, depth=0.055,
        matrix=Euler((math.radians(90), 0, 0)).to_matrix().to_4x4(),
    )
    bmesh.ops.translate(bm_h, vec=(0.0, -width * 0.56, 0.0), verts=bm_h.verts)
    for k in range(5):
        ang = 2.0 * math.pi * k / 5.0
        ret = bmesh.ops.create_cone(
            bm_h, cap_ends=True, cap_tris=False, segments=6,
            radius1=0.015, radius2=0.015, depth=0.025,
            matrix=Euler((math.radians(90), 0, 0)).to_matrix().to_4x4(),
        )
        bmesh.ops.translate(bm_h, vec=(math.sin(ang) * radius * 0.25, -width * 0.55, math.cos(ang) * radius * 0.25), verts=ret["verts"])
    _new_mesh_obj(f"{name}_Hub", bm_h, mat=mat_hub, smooth=True, parent=root)
    return root


# ---------------------------------------------------------------------------
# 5. ANCHORED PVC PIPE + RUBBER CHECK-VALVE SLEEVE + CLAMPS + POWER CORD
# ---------------------------------------------------------------------------
def build_pvc_pipe_with_clamps_and_cord(
    name="SumpPipeAssembly",
    loc=(0, 0, 0),
    height=2.6,
    radius=0.032,
    sleeve_z=0.95,
    mat_pvc=None,
    mat_rubber=None,
    mat_chrome=None,
):
    """Build a realistic sump/plumbing riser anchored at both ends: floor sump pit lid,
    white Schedule-40 PVC riser, black rubber check-valve coupling + 2 chrome worm-gear clamps,
    and a parallel thin black power cord."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc

    # Main PVC pipe
    bm_p = bmesh.new()
    bmesh.ops.create_cone(bm_p, cap_ends=True, segments=24, radius1=radius, radius2=radius, depth=height)
    bmesh.ops.translate(bm_p, vec=(0, 0, height * 0.5), verts=bm_p.verts)
    _new_mesh_obj(f"{name}_PVC", bm_p, mat=mat_pvc, smooth=True, parent=root)

    # Recessed black circular sump pit lid at floor + rubber check-valve sleeve + parallel power cord
    bm_r = bmesh.new()
    ret = bmesh.ops.create_cone(bm_r, cap_ends=True, segments=28, radius1=0.22, radius2=0.22, depth=0.024)
    bmesh.ops.translate(bm_r, vec=(0, 0, 0.012), verts=ret["verts"])
    ret2 = bmesh.ops.create_cone(bm_r, cap_ends=True, segments=24, radius1=radius * 1.32, radius2=radius * 1.32, depth=0.22)
    bmesh.ops.translate(bm_r, vec=(0, 0, sleeve_z), verts=ret2["verts"])
    ret3 = bmesh.ops.create_cone(bm_r, cap_ends=True, segments=12, radius1=0.006, radius2=0.006, depth=height)
    bmesh.ops.translate(bm_r, vec=(radius * 1.38, -0.008, height * 0.5), verts=ret3["verts"])
    _new_mesh_obj(f"{name}_RubberAndCord", bm_r, mat=mat_rubber, smooth=True, parent=root)

    # Dual brushed stainless worm-gear clamp rings top & bottom of rubber sleeve
    bm_c = bmesh.new()
    for dz in (-0.085, 0.085):
        ret = bmesh.ops.create_cone(bm_c, cap_ends=True, segments=24, radius1=radius * 1.40, radius2=radius * 1.40, depth=0.020)
        bmesh.ops.translate(bm_c, vec=(0, 0, sleeve_z + dz), verts=ret["verts"])
    _new_mesh_obj(f"{name}_Clamps", bm_c, mat=mat_chrome, smooth=True, parent=root)
    return root


# ---------------------------------------------------------------------------
# 6. 3D BRANCHING SUBTERRANEAN ROOTS (Proud of Cutaway Plane!)
# ---------------------------------------------------------------------------
def build_3d_root_tuft(name="SubterraneanRoots", origin=(0, 0, 0), depth=0.95, spread=0.65, branches=7, seed=42, mat_root=None):
    """Build real 3D branching fibrous root geometry sitting slightly proud of a geological cutaway."""
    rng = random.Random(seed)
    cd = bpy.data.curves.new(name + "_Curve", type="CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = 0.009
    cd.bevel_resolution = 2

    for b in range(branches):
        sp = cd.splines.new("POLY")
        n_pts = 5
        sp.points.add(n_pts - 1)
        x_dir = ((b / max(1, branches - 1)) - 0.5) * 2.0 * spread
        b_depth = depth * rng.uniform(0.65, 1.08)
        for i in range(n_pts):
            t = i / (n_pts - 1)
            px = x_dir * (t ** 0.75) + rng.uniform(-0.04, 0.04) * t
            py = -0.015 - 0.012 * math.sin(t * math.pi)
            pz = -b_depth * t
            sp.points[i].co = (px, py, pz, 1.0)
            sp.points[i].radius = max(0.18, 1.0 - 0.82 * t)

    obj = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = origin
    if mat_root:
        obj.data.materials.append(mat_root)
    return obj


# ---------------------------------------------------------------------------
# 7. RAM-SAFE GEOMETRY NODES INSTANCING SCATTER (Leaves, Tufts, Rocks, Swarms)
# ---------------------------------------------------------------------------
def scatter_gn_instances(
    emitter_obj,
    instance_obj,
    name="GN_Scatter",
    density=18.0,
    scale_min=0.75,
    scale_max=1.25,
    seed=1,
    align_normal=True,
):
    """Attach a RAM-safe Blender 4.2 Geometry Nodes scatter modifier onto emitter_obj."""
    mod = emitter_obj.modifiers.new(name=name, type="NODES")
    ng = bpy.data.node_groups.new(name + "_Tree", "GeometryNodeTree")
    mod.node_group = ng

    # Define Group Input/Output Geometry sockets (Blender 4.2 interface API)
    ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")

    n_in = ng.nodes.new("NodeGroupInput")
    n_out = ng.nodes.new("NodeGroupOutput")
    n_dist = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
    n_dist.inputs["Density"].default_value = density
    n_dist.inputs["Seed"].default_value = seed

    n_oinfo = ng.nodes.new("GeometryNodeObjectInfo")
    n_oinfo.inputs["Object"].default_value = instance_obj
    n_oinfo.transform_space = "RELATIVE"

    n_rscale = ng.nodes.new("FunctionNodeRandomValue")
    n_rscale.data_type = "FLOAT"
    _sock(n_rscale.inputs, "Min").default_value = scale_min
    _sock(n_rscale.inputs, "Max").default_value = scale_max
    _sock(n_rscale.inputs, "Seed").default_value = seed + 17

    n_rz = ng.nodes.new("FunctionNodeRandomValue")
    n_rz.data_type = "FLOAT"
    _sock(n_rz.inputs, "Min").default_value = 0.0
    _sock(n_rz.inputs, "Max").default_value = 2.0 * math.pi
    _sock(n_rz.inputs, "Seed").default_value = seed + 31

    n_rot_vec = ng.nodes.new("ShaderNodeCombineXYZ")
    ng.links.new(_sock(n_rz.outputs, "Value"), n_rot_vec.inputs["Z"])

    n_inst = ng.nodes.new("GeometryNodeInstanceOnPoints")
    n_join = ng.nodes.new("GeometryNodeJoinGeometry")

    ng.links.new(n_in.outputs["Geometry"], n_dist.inputs["Mesh"])
    ng.links.new(n_dist.outputs["Points"], n_inst.inputs["Points"])
    ng.links.new(n_oinfo.outputs["Geometry"], n_inst.inputs["Instance"])
    ng.links.new(_sock(n_rscale.outputs, "Value"), n_inst.inputs["Scale"])
    if align_normal:
        n_rot_add = ng.nodes.new("ShaderNodeVectorMath")
        n_rot_add.operation = "ADD"
        ng.links.new(n_dist.outputs["Rotation"], n_rot_add.inputs[0])
        ng.links.new(n_rot_vec.outputs["Vector"], n_rot_add.inputs[1])
        ng.links.new(n_rot_add.outputs["Vector"], n_inst.inputs["Rotation"])
    else:
        ng.links.new(n_rot_vec.outputs["Vector"], n_inst.inputs["Rotation"])

    ng.links.new(n_in.outputs["Geometry"], n_join.inputs["Geometry"])
    ng.links.new(n_inst.outputs["Instances"], n_join.inputs["Geometry"])
    ng.links.new(n_join.outputs["Geometry"], n_out.inputs["Geometry"])
    return mod


# ---------------------------------------------------------------------------
# 8. ASYMMETRIC BUCKLED METAL DEFORMATION (No Symmetric Hourglass Can Pinch!)
# ---------------------------------------------------------------------------
def deform_asym_crumple(obj, amount=0.36, seed=7):
    """Apply physically asymmetric mid-wall buckling & diagonal crease folds to a cylinder/can."""
    rng = random.Random(seed)
    mesh = obj.data
    zs = [v.co.z for v in mesh.vertices]
    zmin, zmax = min(zs), max(zs)
    zh = max(1e-4, zmax - zmin)
    zmid = 0.5 * (zmin + zmax)

    # Two opposing asymmetric pinch directions + diagonal crease waves
    for v in mesh.vertices:
        nz = (v.co.z - zmid) / (zh * 0.5)  # -1..+1
        env = max(0.0, 1.0 - (nz * nz) * 1.15) ** 1.35  # keep crimped top/bottom rims intact!
        if env <= 0.0:
            continue
        ang = math.atan2(v.co.y, v.co.x)
        r = math.hypot(v.co.x, v.co.y)
        # Asymmetric thumb indent on -X + diagonal crease fold across wall
        pinch = (0.65 * math.cos(ang + 0.35) + 0.35 * math.cos(2.0 * ang - 0.8 + nz * 1.4))
        crease = 0.22 * math.sin(ang * 3.0 + nz * 5.2) + rng.uniform(-0.04, 0.04)
        dr = -amount * env * (0.55 + 0.45 * pinch + crease)
        scale_r = max(0.32, 1.0 + dr)
        v.co.x *= scale_r
        v.co.y *= scale_r
        v.co.z += -0.06 * amount * env * math.sin(ang + 0.5)
    mesh.update()
    _smooth(obj)


# ===========================================================================
# 9. BLENDER 4.2 STUDIO UPGRADES (Front Gable, Recessed Windows, 50K 3D Grass,
#    Rigid Two-Slab Hinged CMU Wall, Ballistic Water Jets & Yoshimura Can)
# ===========================================================================
def _sock(sockets, name):
    """Blender 4.2 safe socket lookup (avoids hidden Vector Min/Max collision on RandomValue)."""
    return next(s for s in sockets if s.name == name and s.enabled)


def build_front_gable_roof(
    name="GableRoof", width=7.2, depth=9.0, z_eave=5.6,
    pitch_deg=40.0, eave_x=0.45, rake_y=0.40, roof_thick=0.16,
    mat_shingle=None, mat_fascia=None, parent=None,
):
    """True front-facing pitched gable roof (ridge runs front-to-back along +Y) with deep overhangs,
    raking white bargeboards & horizontal soffits."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    if parent:
        root.parent = parent

    tan_p = math.tan(math.radians(pitch_deg))
    hw = width * 0.5
    z_ridge = z_eave + hw * tan_p
    x_out = hw + eave_x
    z_out = z_eave - eave_x * tan_p
    y0, y1 = -rake_y, depth + rake_y
    n_thick = roof_thick / math.cos(math.radians(pitch_deg))

    bm_r = bmesh.new()
    for sx in (-1.0, 1.0):
        xo = sx * (x_out + 0.04)
        zo = z_eave - (eave_x + 0.04) * tan_p
        pts_bot = [(0.0, y0, z_ridge), (xo, y0, zo), (xo, y1, zo), (0.0, y1, z_ridge)]
        pts_top = [(x, y, z + n_thick) for (x, y, z) in pts_bot]
        if sx < 0:
            pts_bot.reverse(); pts_top.reverse()
        vb = [bm_r.verts.new(p) for p in pts_bot]
        vt = [bm_r.verts.new(p) for p in pts_top]
        bm_r.faces.new(vb[::-1]); bm_r.faces.new(vt)
        for i in range(4):
            j = (i + 1) % 4
            bm_r.faces.new((vb[i], vb[j], vt[j], vt[i]))
    _new_mesh_obj(f"{name}_Shingles", bm_r, mat=mat_shingle, parent=root)

    bm_f = bmesh.new()
    fascia_h, fascia_t = 0.21, 0.038
    for y_face in (y0 + 0.03, y1 - 0.03 - fascia_t):
        for sx in (-1.0, 1.0):
            p0 = Vector((0.0, y_face, z_ridge)); p1 = Vector((sx * x_out, y_face, z_out))
            q0 = p0 + Vector((0, 0, -fascia_h)); q1 = p1 + Vector((0, 0, -fascia_h))
            dy = Vector((0, fascia_t, 0))
            vs = [bm_f.verts.new(v) for v in (p0, p1, q1, q0, p0 + dy, p1 + dy, q1 + dy, q0 + dy)]
            for f in ((0,1,2,3), (7,6,5,4), (0,4,5,1), (3,2,6,7), (1,5,6,2), (0,3,7,4)):
                bm_f.faces.new([vs[k] for k in f])
    for sx in (-1.0, 1.0):
        ret = bmesh.ops.create_cube(bm_f, size=1.0)
        bmesh.ops.scale(bm_f, vec=(eave_x, y1 - y0, 0.03), verts=ret["verts"])
        bmesh.ops.translate(bm_f, vec=(sx * (hw + eave_x * 0.5), 0.5 * (y0 + y1), z_out - 0.015), verts=ret["verts"])
    _new_mesh_obj(f"{name}_FasciaSoffits", bm_f, mat=mat_fascia, parent=root)
    return root, z_ridge


def build_clapboard_facade_with_openings(
    name="FrontFacade", width=7.2, z_base=0.48, z_eave=5.6,
    gable_pitch_deg=40.0, pitch=0.145, lip=0.018, wall_thick=0.18,
    openings=(), mat_siding=None, mat_trim=None, mat_interior=None, parent=None,
):
    """Analytical window-cut 3D clapboard facade + front gable triangle + solid framed wall shell
    with TRUE recessed rectangular openings: openings=[(cx, cz, w, h), ...]."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    if parent:
        root.parent = parent

    tan_p = math.tan(math.radians(gable_pitch_deg)) if gable_pitch_deg > 0 else 0.0
    hw = width * 0.5
    z_top = z_eave + (hw * tan_p if tan_p > 0 else 0.0)

    def _span(z):
        if z <= z_eave or tan_p <= 0:
            return -hw, hw
        rem = max(0.0, hw - (z - z_eave) / tan_p)
        return -rem, rem

    def _sub(a, b, cuts):
        segs = [(a, b)]
        for c0, c1 in cuts:
            nxt = []
            for s0, s1 in segs:
                if c1 <= s0 or c0 >= s1:
                    nxt.append((s0, s1))
                else:
                    if c0 > s0: nxt.append((s0, c0))
                    if c1 < s1: nxt.append((c1, s1))
            segs = nxt
        return [(s0, s1) for s0, s1 in segs if (s1 - s0) > 0.02]

    bm_b = bmesh.new(); bm_w = bmesh.new()
    n_boards = int(math.ceil((z_top - z_base) / pitch))
    for i in range(n_boards):
        z0 = z_base + i * pitch
        z1 = min(z_top, z0 + pitch + 0.010)
        xL0, xR0 = _span(z0); xL1, xR1 = _span(z1)
        if xR0 - xL0 < 0.06:
            continue
        cuts = [(cx - w*0.5, cx + w*0.5) for (cx, cz, w, h) in openings
                if not (cz + h*0.5 <= z0 + 0.005 or cz - h*0.5 >= z1 - 0.005)]
        for s0, s1 in _sub(xL0, xR0, cuts):
            t0 = max(s0, xL1) if s0 <= xL0 + 1e-4 else s0
            t1 = min(s1, xR1) if s1 >= xR0 - 1e-4 else s1
            if t1 - t0 < 0.01:
                continue
            v = [
                bm_b.verts.new((s0, -lip, z0)), bm_b.verts.new((s1, -lip, z0)),
                bm_b.verts.new((t1, -0.002, z1)), bm_b.verts.new((t0, -0.002, z1)),
                bm_b.verts.new((s0, 0.004, z0)), bm_b.verts.new((s1, 0.004, z0)),
                bm_b.verts.new((t1, 0.004, z1)), bm_b.verts.new((t0, 0.004, z1)),
            ]
            for f in ((0,1,2,3), (4,5,1,0), (3,2,6,7), (4,0,3,7), (1,5,6,2)):
                bm_b.faces.new([v[k] for k in f])
            wz1 = min(z_top, z0 + pitch)
            u = [
                bm_w.verts.new((s0, 0.0, z0)), bm_w.verts.new((s1, 0.0, z0)),
                bm_w.verts.new((t1, 0.0, wz1)), bm_w.verts.new((t0, 0.0, wz1)),
                bm_w.verts.new((s0, wall_thick, z0)), bm_w.verts.new((s1, wall_thick, z0)),
                bm_w.verts.new((t1, wall_thick, wz1)), bm_w.verts.new((t0, wall_thick, wz1)),
            ]
            for f in ((0,1,2,3), (7,6,5,4), (4,5,1,0), (3,2,6,7), (4,0,3,7), (1,5,6,2)):
                bm_w.faces.new([u[k] for k in f])

    # Vertical white corner trim boards flanking eave height
    if mat_trim:
        bm_tr = bmesh.new()
        for sx in (-1.0, 1.0):
            r = bmesh.ops.create_cube(bm_tr, size=1.0)
            bmesh.ops.scale(bm_tr, vec=(0.12, lip + 0.022, z_eave - z_base), verts=r["verts"])
            bmesh.ops.translate(bm_tr, vec=(sx * (hw - 0.06), -(lip + 0.01) * 0.5, 0.5 * (z_eave + z_base)), verts=r["verts"])
        _new_mesh_obj(f"{name}_CornerTrim", bm_tr, mat=mat_trim, parent=root)

    _new_mesh_obj(f"{name}_Clapboards", bm_b, mat=mat_siding, parent=root)
    _new_mesh_obj(f"{name}_WallShell", bm_w, mat=mat_interior or mat_siding, parent=root)
    return root


def build_recessed_window_unit(
    name="Window", loc=(0, 0, 0), w=1.05, h=1.55, wall_thick=0.18,
    has_shutters=True, mat_trim=None, mat_glass=None, mat_shutter=None, parent=None,
):
    """True recessed double-hung 6-over-6 window inside real wall opening + protruding sill + 3D louvered shutters."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc
    if parent:
        root.parent = parent

    bm_t = bmesh.new()
    def _bx(bm, c, s):
        r = bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=s, verts=r["verts"])
        bmesh.ops.translate(bm, vec=c, verts=r["verts"])

    jt = 0.032
    _bx(bm_t, (-w*0.5 + jt*0.5, wall_thick*0.5, 0), (jt, wall_thick + 0.02, h))
    _bx(bm_t, ( w*0.5 - jt*0.5, wall_thick*0.5, 0), (jt, wall_thick + 0.02, h))
    _bx(bm_t, (0, wall_thick*0.5,  h*0.5 - jt*0.5), (w, wall_thick + 0.02, jt))
    _bx(bm_t, (0, wall_thick*0.5, -h*0.5 + jt*0.5), (w, wall_thick + 0.02, jt))
    cw = 0.095
    _bx(bm_t, (-w*0.5 - cw*0.45, -0.028, 0), (cw, 0.032, h + cw))
    _bx(bm_t, ( w*0.5 + cw*0.45, -0.028, 0), (cw, 0.032, h + cw))
    _bx(bm_t, (0, -0.030,  h*0.5 + cw*0.5), (w + 2.0*cw, 0.038, cw))
    _bx(bm_t, (0, -0.040, -h*0.5 - 0.022), (w + 2.2*cw, 0.095, 0.045))
    _bx(bm_t, (0, -0.024, -h*0.5 - 0.072), (w + 1.6*cw, 0.026, 0.065))

    iw, ih = w - 2*jt, h - 2*jt
    sh = ih * 0.52
    for z_off, y_sash in ((ih*0.24, 0.055), (-ih*0.24, 0.092)):
        st = 0.036
        _bx(bm_t, (-iw*0.5 + st*0.5, y_sash, z_off), (st, 0.028, sh))
        _bx(bm_t, ( iw*0.5 - st*0.5, y_sash, z_off), (st, 0.028, sh))
        _bx(bm_t, (0, y_sash, z_off + sh*0.5 - st*0.5), (iw, 0.028, st))
        _bx(bm_t, (0, y_sash, z_off - sh*0.5 + st*0.5), (iw, 0.028, st))
        for mx in (-iw/6.0, iw/6.0):
            _bx(bm_t, (mx, y_sash, z_off), (0.016, 0.016, sh - 2*st))
        _bx(bm_t, (0, y_sash, z_off), (iw - 2*st, 0.016, 0.016))
    bmesh.ops.bevel(bm_t, geom=bm_t.edges[:], offset=0.003, segments=1, affect="EDGES")
    _new_mesh_obj(f"{name}_FrameSashes", bm_t, mat=mat_trim, parent=root)

    bm_g = bmesh.new()
    _bx(bm_g, (0, 0.055,  ih*0.24), (iw - 0.05, 0.006, sh - 0.05))
    _bx(bm_g, (0, 0.092, -ih*0.24), (iw - 0.05, 0.006, sh - 0.05))
    _new_mesh_obj(f"{name}_Glass", bm_g, mat=mat_glass, parent=root)

    if has_shutters:
        bm_s = bmesh.new()
        sw = w * 0.38
        for sx in (-1.0, 1.0):
            xc = sx * (w*0.5 + cw + sw*0.5 + 0.012)
            _bx(bm_s, (xc - sw*0.42, -0.032, 0), (sw*0.16, 0.030, h))
            _bx(bm_s, (xc + sw*0.42, -0.032, 0), (sw*0.16, 0.030, h))
            for rz in (-h*0.46, 0.0, h*0.46):
                _bx(bm_s, (xc, -0.032, rz), (sw, 0.030, 0.072))
            for k in range(20):
                lz = -h*0.42 + (k + 0.5) * (h*0.84 / 20.0)
                if abs(lz) < 0.045: continue
                r = bmesh.ops.create_cube(bm_s, size=1.0)
                bmesh.ops.scale(bm_s, vec=(sw*0.72, 0.028, 0.012), verts=r["verts"])
                bmesh.ops.rotate(bm_s, cent=(0,0,0), matrix=Euler((math.radians(32), 0, 0)).to_matrix(), verts=r["verts"])
                bmesh.ops.translate(bm_s, vec=(xc, -0.032, lz), verts=r["verts"])
        _new_mesh_obj(f"{name}_Shutters", bm_s, mat=mat_shutter, parent=root)
    return root


def build_grass_clump_collection(col_name="GrassClumpVariants", mat_grass=None, n_variants=4):
    """Create 4 hidden arched 20-blade 3D grass clump meshes (~120 tris each) for RAM-safe GN instancing."""
    col = bpy.data.collections.new(col_name)
    bpy.context.scene.collection.children.link(col)
    col.hide_viewport = True; col.hide_render = True

    for v_idx in range(n_variants):
        rng = random.Random(101 + v_idx * 37)
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")
        for _ in range(rng.randint(18, 24)):
            ang = rng.uniform(0.0, 2.0 * math.pi)
            rad = rng.uniform(0.0, 0.048)
            bx, by = math.cos(ang) * rad, math.sin(ang) * rad
            yaw = ang + rng.uniform(-0.7, 0.7)
            h = rng.uniform(0.08, 0.16)
            w0 = rng.uniform(0.009, 0.014)
            lean = rng.uniform(0.025, 0.080)
            dx, dy = math.cos(yaw), math.sin(yaw)
            px, py = -dy, dx

            rings = []
            for t, wf in ((0.0, 1.0), (0.38, 0.82), (0.74, 0.45)):
                bend = lean * (t ** 1.85)
                cx, cy, cz = bx + dx * bend, by + dy * bend, h * t
                hw = w0 * 0.5 * wf
                rings.append((bm.verts.new((cx - px*hw, cy - py*hw, cz)), bm.verts.new((cx + px*hw, cy + py*hw, cz)), t))
            v_tip = bm.verts.new((bx + dx * lean * 1.15, by + dy * lean * 1.15, h))
            for k in range(2):
                aL, aR, t0 = rings[k]; bL, bR, t1 = rings[k+1]
                f = bm.faces.new((aL, aR, bR, bL))
                for lp, uv in zip(f.loops, ((0, t0), (1, t0), (1, t1), (0, t1))): lp[uv_layer].uv = uv
            cL, cR, t2 = rings[2]
            ft = bm.faces.new((cL, cR, v_tip))
            for lp, uv in zip(ft.loops, ((0, t2), (1, t2), (0.5, 1.0))): lp[uv_layer].uv = uv

        me = bpy.data.meshes.new(f"GrassClump_{v_idx}_M"); bm.normal_update(); bm.to_mesh(me); bm.free()
        obj = bpy.data.objects.new(f"GrassClump_{v_idx}", me); col.objects.link(obj)
        _smooth(obj)
        if mat_grass: obj.data.materials.append(mat_grass)
    return col


def attach_gn_3d_grass(terrain_obj, clump_col, mask_attr="lawn_mask", dist_min=0.068, density_max=220.0, seed=11):
    """Blender 4.2 RAM-safe Geometry Nodes graph scattering 50,000+ real 3D arched grass blades
    via Poisson-disc clump instancing (NEVER realizes instances -> <15 MB RAM!)."""
    mod = terrain_obj.modifiers.new(name="GN_3D_Grass", type="NODES")
    ng = bpy.data.node_groups.new("GN_3D_Grass_Tree", "GeometryNodeTree")
    mod.node_group = ng
    ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")

    n_in   = ng.nodes.new("NodeGroupInput"); n_out = ng.nodes.new("NodeGroupOutput")
    n_attr = ng.nodes.new("GeometryNodeInputNamedAttribute"); n_attr.data_type = "FLOAT"; n_attr.inputs["Name"].default_value = mask_attr
    n_pos  = ng.nodes.new("GeometryNodeInputPosition")
    n_nz   = ng.nodes.new("ShaderNodeTexNoise"); n_nz.inputs["Scale"].default_value = 0.65; n_nz.inputs["Detail"].default_value = 3.0
    ng.links.new(n_pos.outputs["Position"], n_nz.inputs["Vector"])

    n_mr = ng.nodes.new("ShaderNodeMapRange")
    n_mr.inputs["From Min"].default_value = 0.25; n_mr.inputs["From Max"].default_value = 0.75
    n_mr.inputs["To Min"].default_value = 0.55; n_mr.inputs["To Max"].default_value = 1.0
    ng.links.new(n_nz.outputs["Fac"], n_mr.inputs["Value"])

    n_dm = ng.nodes.new("ShaderNodeMath"); n_dm.operation = "MULTIPLY"
    ng.links.new(_sock(n_attr.outputs, "Attribute"), n_dm.inputs[0])
    ng.links.new(n_mr.outputs["Result"], n_dm.inputs[1])

    n_dist = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
    n_dist.distribute_method = "POISSON"
    n_dist.inputs["Distance Min"].default_value = dist_min
    n_dist.inputs["Density Max"].default_value = density_max
    n_dist.inputs["Seed"].default_value = seed
    ng.links.new(n_in.outputs["Geometry"], n_dist.inputs["Mesh"])
    ng.links.new(n_dm.outputs["Value"], n_dist.inputs["Density Factor"])

    n_rt = ng.nodes.new("FunctionNodeRandomValue"); n_rt.data_type = "FLOAT_VECTOR"
    _sock(n_rt.inputs, "Min").default_value = (-0.26, -0.26, 0.0)
    _sock(n_rt.inputs, "Max").default_value = ( 0.26,  0.26, 2.0 * math.pi)
    _sock(n_rt.inputs, "Seed").default_value = seed + 19

    n_rot = ng.nodes.new("FunctionNodeRotateEuler"); n_rot.rotation_type = "EULER"; n_rot.space = "LOCAL"
    ng.links.new(n_dist.outputs["Rotation"], n_rot.inputs["Rotation"])
    ng.links.new(_sock(n_rt.outputs, "Value"), n_rot.inputs["Rotate By"])

    n_rs = ng.nodes.new("FunctionNodeRandomValue"); n_rs.data_type = "FLOAT_VECTOR"
    _sock(n_rs.inputs, "Min").default_value = (0.85, 0.85, 0.70)
    _sock(n_rs.inputs, "Max").default_value = (1.30, 1.30, 1.50)
    _sock(n_rs.inputs, "Seed").default_value = seed + 41

    n_col = ng.nodes.new("GeometryNodeCollectionInfo"); n_col.transform_space = "RELATIVE"
    n_col.inputs["Collection"].default_value = clump_col
    n_col.inputs["Separate Children"].default_value = True; n_col.inputs["Reset Children"].default_value = True

    n_inst = ng.nodes.new("GeometryNodeInstanceOnPoints"); n_inst.inputs["Pick Instance"].default_value = True
    ng.links.new(n_dist.outputs["Points"], n_inst.inputs["Points"])
    ng.links.new(n_col.outputs["Instances"], n_inst.inputs["Instance"])
    ng.links.new(n_rot.outputs["Rotation"], n_inst.inputs["Rotation"])
    ng.links.new(_sock(n_rs.outputs, "Value"), n_inst.inputs["Scale"])

    n_join = ng.nodes.new("GeometryNodeJoinGeometry")
    ng.links.new(n_in.outputs["Geometry"], n_join.inputs["Geometry"])
    ng.links.new(n_inst.outputs["Instances"], n_join.inputs["Geometry"])
    ng.links.new(n_join.outputs["Geometry"], n_out.inputs["Geometry"])
    return mod


def attach_gn_shore_proximity(water_obj, terrain_obj):
    """Store signed distance from water vertices to terrain faces into 'shore_dist' for organic shore foam."""
    mod = water_obj.modifiers.new(name="GN_ShoreProximity", type="NODES")
    ng = bpy.data.node_groups.new("GN_ShoreProx_Tree", "GeometryNodeTree")
    mod.node_group = ng
    ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    n_in = ng.nodes.new("NodeGroupInput"); n_out = ng.nodes.new("NodeGroupOutput")
    n_ti = ng.nodes.new("GeometryNodeObjectInfo"); n_ti.transform_space = "RELATIVE"; n_ti.inputs["Object"].default_value = terrain_obj
    n_px = ng.nodes.new("GeometryNodeProximity"); n_px.target_element = "FACES"
    n_st = ng.nodes.new("GeometryNodeStoreNamedAttribute"); n_st.data_type = "FLOAT"; n_st.domain = "POINT"
    n_st.inputs["Name"].default_value = "shore_dist"
    ng.links.new(n_in.outputs["Geometry"], n_st.inputs["Geometry"])
    ng.links.new(n_ti.outputs["Geometry"], n_px.inputs["Geometry"])
    ng.links.new(n_px.outputs["Distance"], _sock(n_st.inputs, "Value"))
    ng.links.new(n_st.outputs["Geometry"], n_out.inputs["Geometry"])
    return mod


def build_two_slab_cmu_wall(
    name="RigidCMUWall", origin=(0, 0, 0), courses=11, crack_course=5,
    wall_depth_y=3.4, block_thick_x=0.22, course_h=0.21, shell_t=0.036,
    mat_cmu=None, mat_membrane=None, mat_footing=None,
):
    """Physically exact TWO-SLAB rigid hollow-core CMU wall (ZERO cartoon accordion zig-zags!).
    Animate deflection smoothly via set_cmu_wall_bow(rig, bow_m)."""
    root = bpy.data.objects.new(name + "_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = origin
    T = block_thick_x
    H1 = crack_course * course_h
    H2 = (courses - crack_course) * course_h

    bm_ft = bmesh.new()
    bmesh.ops.create_cube(bm_ft, size=1.0)
    bmesh.ops.scale(bm_ft, vec=(T + 0.36, wall_depth_y + 0.08, 0.22), verts=bm_ft.verts)
    bmesh.ops.translate(bm_ft, vec=(0.0, wall_depth_y * 0.5, -0.11), verts=bm_ft.verts)
    bmesh.ops.bevel(bm_ft, geom=bm_ft.edges[:], offset=0.012, segments=2, affect="EDGES")
    _new_mesh_obj(f"{name}_Footing", bm_ft, mat=mat_footing or mat_cmu, parent=root)

    def _slab(tag, n_c, piv_loc):
        piv = bpy.data.objects.new(f"{name}_{tag}_Pivot", None)
        bpy.context.scene.collection.objects.link(piv)
        piv.parent = root; piv.location = piv_loc
        bm_c = bmesh.new(); bm_m = bmesh.new()
        core_d = 0.36
        for i in range(n_c):
            z0 = i * course_h; bh = course_h - 0.010
            for c, sz in (
                ((shell_t*0.5, core_d*0.5, z0 + bh*0.5), (shell_t, core_d, bh)),
                ((T - shell_t*0.5, core_d*0.5, z0 + bh*0.5), (shell_t, core_d, bh)),
                ((T*0.5, core_d*0.5, z0 + shell_t*0.45), (T - 2*shell_t + 0.002, core_d, shell_t*0.9)),
                ((T*0.5, core_d*0.5, z0 + bh - shell_t*0.45), (T - 2*shell_t + 0.002, core_d, shell_t*0.9)),
                ((T*0.5, 0.17, z0 + bh*0.5), (T - 2*shell_t + 0.002, 0.04, bh - 0.01)),
                ((T*0.5, core_d + (wall_depth_y - core_d)*0.5, z0 + bh*0.5), (T, max(0.1, wall_depth_y - core_d), bh)),
            ):
                r = bmesh.ops.create_cube(bm_c, size=1.0)
                bmesh.ops.scale(bm_c, vec=sz, verts=r["verts"])
                bmesh.ops.translate(bm_c, vec=c, verts=r["verts"])
        bmesh.ops.bevel(bm_c, geom=bm_c.edges[:], offset=0.0035, segments=1, affect="EDGES")
        _new_mesh_obj(f"{name}_{tag}_CMU", bm_c, mat=mat_cmu, parent=piv)
        if mat_membrane is not None:
            r = bmesh.ops.create_cube(bm_m, size=1.0)
            bmesh.ops.scale(bm_m, vec=(0.018, wall_depth_y, n_c * course_h), verts=r["verts"])
            bmesh.ops.translate(bm_m, vec=(-0.009, wall_depth_y * 0.5, n_c * course_h * 0.5), verts=r["verts"])
            _new_mesh_obj(f"{name}_{tag}_Membrane", bm_m, mat=mat_membrane, parent=piv)
        return piv

    piv_low = _slab("Lower", crack_course, (-T * 0.5, 0.0, 0.0))
    piv_up  = _slab("Upper", courses - crack_course, (-T * 0.5, 0.0, H1))
    return {"root": root, "low": piv_low, "up": piv_up, "H1": H1, "H2": H2, "T": T}


def set_cmu_wall_bow(rig, bow_m, frame=None):
    """Set exact two-rigid-slab deflection (0.0mm exterior compression gap + interior V-crack) & return crack mouth."""
    H1, H2, T = rig["H1"], rig["H2"], rig["T"]
    bow = max(0.0, min(bow_m, min(H1, H2) * 0.35))
    th1 = math.asin(bow / H1); th2 = math.asin(bow / H2)
    z_hinge = H1 * math.cos(th1)
    rig["low"].location = (-T * 0.5, 0.0, 0.0); rig["low"].rotation_euler = (0.0, +th1, 0.0)
    rig["up"].location  = (-T * 0.5 + bow, 0.0, z_hinge); rig["up"].rotation_euler = (0.0, -th2, 0.0)
    if frame is not None:
        for obj in (rig["low"], rig["up"]):
            obj.keyframe_insert("location", frame=frame); obj.keyframe_insert("rotation_euler", frame=frame)
    x_crack = -T * 0.5 + bow + T * math.cos(th1)
    z_crack = z_hinge + 0.5 * T * (math.sin(th2) - math.sin(th1))
    gap_h = T * (math.sin(th1) + math.sin(th2))
    return x_crack, z_crack, gap_h


def build_pressurized_water_jets(name="CrackWaterJets", origin_world=(0, 0, 0), crack_local=(0.25, 1.05), y_offsets=(0.35, 0.78, 1.28), z_floor_local=0.0, mat_jet=None):
    """Build 3-5 ballistic parabolic pressurized water jets arcing out of the horizontal CMU shear crack."""
    g = 9.81; cx, cz = crack_local; objs = []
    for idx, y0 in enumerate(y_offsets):
        rng = random.Random(500 + idx * 17)
        vx = rng.uniform(1.45, 2.25); vy = rng.uniform(-0.14, 0.14); vz = rng.uniform(-0.08, 0.22)
        dz = max(0.05, cz - z_floor_local)
        t_hit = (vz + math.sqrt(vz*vz + 2.0 * g * dz)) / g
        cd = bpy.data.curves.new(f"{name}_{idx}_C", type="CURVE"); cd.dimensions = "3D"
        cd.bevel_depth = 0.011; cd.bevel_resolution = 4
        sp = cd.splines.new("POLY"); sp.points.add(19)
        for i in range(20):
            u = i / 19.0; t = u * t_hit
            sp.points[i].co = (cx + vx*t, y0 + vy*t + 0.012*math.sin(u*14 + idx)*u, cz + vz*t - 0.5*g*t*t, 1.0)
            sp.points[i].radius = 0.65 + 0.75*(u**1.2) + 0.16*math.sin(u*22 + idx)
        obj = bpy.data.objects.new(f"{name}_{idx}", cd); bpy.context.scene.collection.objects.link(obj)
        obj.location = origin_world
        if mat_jet: obj.data.materials.append(mat_jet)
        objs.append(obj)
    return objs


def build_faceted_crush_soda_can(name="SodaCan", loc=(0, 0, 0), mat_body=None, mat_silver=None, crush_amount=0.44, seed=9):
    """High-poly authentic 355ml beverage can (tapered 211->202 neck, rolled double-seam lip,
    recessed lid + pull-tab) with Yoshimura diamond-grid faceted 'Crumpled' Shape Key + Edge Split."""
    segs, R, n_waist = 64, 0.033, 36
    profile = [(0.000, 0.004, 1), (0.022, 0.004, 1), (0.025, 0.000, 1), (0.027, 0.001, 1), (0.031, 0.008, 0), (R, 0.015, 0)]
    for i in range(1, n_waist):
        profile.append((R, 0.015 + 0.091 * (i / n_waist), 0))
    profile += [(R, 0.106, 0), (0.0315, 0.111, 0), (0.0285, 0.116, 0), (0.0274, 0.119, 1), (0.0282, 0.121, 1), (0.0274, 0.122, 1), (0.0262, 0.1215, 1), (0.0258, 0.118, 1), (0.000, 0.118, 1)]

    bm = bmesh.new(); rings = []
    for r_i, (rad, z, m_idx) in enumerate(profile):
        if rad < 1e-5:
            rings.append(([bm.verts.new((0.0, 0.0, z))], m_idx))
        else:
            phase = (math.pi / segs) if (5 <= r_i <= 5 + n_waist and r_i % 2 == 1) else 0.0
            rings.append(([bm.verts.new((math.cos(2*math.pi*k/segs + phase)*rad, math.sin(2*math.pi*k/segs + phase)*rad, z)) for k in range(segs)], m_idx))
    for r_i in range(len(rings) - 1):
        v0s, m0 = rings[r_i]; v1s, m1 = rings[r_i+1]
        ms = 1 if (m0 == 1 and m1 == 1) else 0
        if len(v0s) == 1:
            for k in range(segs):
                f = bm.faces.new((v0s[0], v1s[(k+1)%segs], v1s[k])); f.material_index = ms
        elif len(v1s) == 1:
            for k in range(segs):
                f = bm.faces.new((v0s[k], v0s[(k+1)%segs], v1s[0])); f.material_index = ms
        else:
            for k in range(segs):
                kn = (k + 1) % segs
                if 5 <= r_i < 5 + n_waist:
                    bm.faces.new((v0s[k], v0s[kn], v1s[k])).material_index = ms
                    bm.faces.new((v0s[kn], v1s[kn], v1s[k])).material_index = ms
                else:
                    bm.faces.new((v0s[k], v0s[kn], v1s[kn], v1s[k])).material_index = ms
    for c, s in (((0.0, 0.005, 0.1196), (0.011, 0.022, 0.0014)), ((0.0, 0.0, 0.1202), (0.003, 0.003, 0.002))):
        r = bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=s, verts=r["verts"]); bmesh.ops.translate(bm, vec=c, verts=r["verts"])
        for v in r["verts"]:
            for f in v.link_faces: f.material_index = 1

    me = bpy.data.meshes.new(name + "_M"); bm.normal_update(); bm.to_mesh(me); bm.free()
    obj = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(obj); obj.location = loc
    _smooth(obj)
    if mat_body: obj.data.materials.append(mat_body)
    if mat_silver: obj.data.materials.append(mat_silver)

    sk_b = obj.shape_key_add(name="Basis", from_mix=False)
    sk_c = obj.shape_key_add(name="Crumpled", from_mix=False)
    rng = random.Random(seed)
    cells = [(-0.85, 0.52, 0.42, 1.35), (2.25, 0.46, 0.48, 1.15)] + [
        (rng.uniform(-math.pi, math.pi), rng.uniform(0.24, 0.78), rng.uniform(0.20, 0.36), rng.uniform(0.55, 0.95)) for _ in range(10)
    ]
    for idx, v in enumerate(me.vertices):
        co = sk_b.data[idx].co.copy()
        nz = (co.z - 0.015) / 0.091
        if 0.0 < nz < 1.0:
            env = math.sin(nz * math.pi) ** 1.1
            ang = math.atan2(co.y, co.x)
            # Sharp piecewise-linear Yoshimura diamond buckle cells (creates crisp specular crease ridges!)
            indent = 0.0
            for ca, cz, cr, cw in cells:
                da = abs((ang - ca + math.pi) % (2 * math.pi) - math.pi) * 0.55
                dz = abs(nz - cz) * 1.15
                d = max(da, dz)  # L-infinity diamond metric -> crisp angular folds!
                if d < cr:
                    indent = max(indent, cw * (1.0 - d / cr))
            scale_r = max(0.38, 1.0 - crush_amount * env * indent)
            co.x *= scale_r; co.y *= scale_r
            co.z -= 0.008 * crush_amount * env * indent
        sk_c.data[idx].co = co

    # Blender 4.2 Edge Split creates razor-sharp metallic fold specular creases!
    es = obj.modifiers.new("CrinkleCreases", "EDGE_SPLIT")
    es.use_edge_angle = True; es.split_angle = math.radians(19.0)
    return obj
