"""Robots-what-if sets (Ricks Mode B: outlined graphic world). One function per set; each returns a camera.
Line map (voice 44.4 s):
  street   L1-3  0.0-9.7   every second person beside you is a robot
  power    L4-6  10.3-20.0 charging hub, power meter, town going dark
  factory  L7-9  20.6-28.7 robots building robots, 24h clock
  shop     L10   29.2-32.2 clothes, phones, houses cheap (price tags slashed)
  home     L11-14 32.7-44.2 nobody works: robot cooks, people idle
  office   L14   41.6-42.2 office: robots at desks, no people
  school   L14   42.6-44.2 robot teacher, no need to study
"""
import math, random
import bpy
from mathutils import Vector
import cast
import ricks_vfx_lighting as RVL
import ricks_materials_sets as RMS

OUT_T = 0.012
_MC = {}


def M(col, rough=0.7):
    k = (tuple(round(c, 3) for c in col), rough)
    if k not in _MC:
        _MC[k] = RMS.mat_graphic_flat(f"flat_{len(_MC)}", col, rough=rough)
    return _MC[k]


def E(col, strength=4.0):
    k = ("E", tuple(col), strength)
    if k not in _MC:
        m = bpy.data.materials.new(f"emit_{len(_MC)}"); m.use_nodes = True
        N = m.node_tree.nodes; L = m.node_tree.links; N.clear()
        e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = strength
        o = N.new("ShaderNodeOutputMaterial"); L.new(e.outputs[0], o.inputs[0]); _MC[k] = m
    return _MC[k]


def box(name, loc, size, mat, rot=(0, 0, 0), outline=OUT_T, bevel=0.01):
    return RMS.make_box(name, loc, size, mat, rot=rot, bevel=bevel, outline=outline)


def cyl(name, loc, r, d, mat, rot=(0, 0, 0), outline=OUT_T, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if outline:
        RMS.add_outline(o, outline)
    return o


def sph(name, loc, r, mat, scale=(1, 1, 1), outline=OUT_T):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale; o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if outline:
        RMS.add_outline(o, outline)
    return o


def text(name, s, loc, size, col, rot=(math.radians(90), 0, 0), emit=0.0):
    return RMS.make_label_3d(name, s, loc, size, col, rot=rot, emit=emit)


def camera(loc, target, lens=30, fstop=0.0):
    c = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); bpy.context.scene.collection.objects.link(c)
    c.data.lens = lens; c.data.sensor_fit = "VERTICAL"; c.data.sensor_height = 36.0
    c.location = loc
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if fstop:
        c.data.dof.use_dof = True; c.data.dof.focus_distance = d.length; c.data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = c
    return c


def ground(col=(0.30, 0.30, 0.34), size=60):
    return box("ground", (0, 0, -0.05), (size, size, 0.1), M(col), outline=0)


# ------------------------------------------------------------------ building blocks
def building(name, x, y, w, d, h, wall, win_col=(0.62, 0.80, 0.94), lit=0.0, rot=0, floors=None, seed=1):
    rnd = random.Random(seed)
    b = box(name, (x, y, h / 2), (w, d, h), M(wall), rot=(0, 0, rot))
    box(name + "_roof", (x, y, h + 0.06), (w + 0.12, d + 0.12, 0.12), M(tuple(c * 0.7 for c in wall)), rot=(0, 0, rot))
    floors = floors or max(2, int(h / 1.25))
    cols = max(1, int(w / 0.9))
    for f in range(floors):
        z = 0.9 + f * (h - 1.0) / floors
        for k in range(cols):
            xo = -w / 2 + (k + 0.5) * w / cols
            on = rnd.random() < lit
            m = E((1.0, 0.78, 0.40), 3.0) if on else M(win_col, 0.25)
            ca, sa = math.cos(rot), math.sin(rot)
            px = x + xo * ca - (-d / 2 - 0.02) * sa
            py = y + xo * sa + (-d / 2 - 0.02) * ca
            box(f"{name}_w{f}_{k}", (px, py, z), (w / cols * 0.55, 0.04, 0.55), m, rot=(0, 0, rot), outline=0.008)
    return b


def streetlamp(name, x, y, on=False, h=2.6):
    cyl(name, (x, y, h / 2), 0.035, h, M((0.14, 0.16, 0.20)))
    box(name + "_arm", (x + 0.22, y, h), (0.48, 0.05, 0.05), M((0.14, 0.16, 0.20)))
    sph(name + "_bulb", (x + 0.42, y, h - 0.08), 0.09, E((1.0, 0.86, 0.55), 6.0) if on else M((0.86, 0.88, 0.80)))
    if on:
        L = bpy.data.lights.new(name + "_L", "POINT"); L.energy = 60; L.color = (1.0, 0.82, 0.5)
        o = bpy.data.objects.new(name + "_L", L); bpy.context.scene.collection.objects.link(o); o.location = (x + 0.42, y, h - 0.3)


def bush(name, x, y, s=1.0, col=(0.16, 0.44, 0.20)):
    box(name + "_pot", (x, y, 0.18 * s), (0.6 * s, 0.6 * s, 0.36 * s), M((0.58, 0.32, 0.20)))
    for i, (dx, dy, dz, r) in enumerate([(0, 0, 0.55, 0.30), (-0.16, 0.05, 0.48, 0.22), (0.17, -0.04, 0.50, 0.21), (0.02, 0.1, 0.74, 0.18)]):
        sph(f"{name}_b{i}", (x + dx * s, y + dy * s, dz * s), r * s, M(col), scale=(1, 1, 0.85))


def pc_desk(name, x, y, rot=0, screen_on=True, flip=False):
    s = -1 if flip else 1  # flip: screen faces +Y (user sits behind the desk, facing the camera side)
    box(name + "_top", (x, y, 0.74), (1.1, 0.6, 0.05), M((0.80, 0.62, 0.40)), rot=(0, 0, rot))
    for sx in (-0.5, 0.5):
        box(f"{name}_leg{sx}", (x + sx, y, 0.37), (0.05, 0.55, 0.72), M((0.30, 0.30, 0.34)), rot=(0, 0, rot))
    box(name + "_monb", (x, y + 0.14 * s, 1.02), (0.62, 0.05, 0.42), M((0.12, 0.12, 0.15)), rot=(0, 0, rot))
    box(name + "_mon", (x, y + 0.11 * s, 1.02), (0.56, 0.04, 0.36), E((0.30, 0.70, 1.0), 2.0) if screen_on else M((0.08, 0.08, 0.1)), rot=(0, 0, rot), outline=0)


# ------------------------------------------------------------------ SETS
def set_street():
    """L1-3: busy city pavement; every second walker is a robot. 3/4 camera at eye level behind the hero."""
    RVL.setup_mood_lighting("office_sunbeam", target=(0, 0, 1.0))
    RVL.set_ricks_sky((0.30, 0.56, 0.92), (0.80, 0.86, 0.94), strength=0.9)
    ground((0.34, 0.34, 0.38))
    box("pavement", (0, 0.6, 0.06), (40, 4.2, 0.12), RMS.mat_graphic_tile_floor("pave", (0.72, 0.66, 0.58), (0.66, 0.60, 0.52), (0.42, 0.38, 0.34)), outline=0)
    box("kerb", (0, -1.55, 0.07), (40, 0.14, 0.14), M((0.80, 0.78, 0.72)))
    box("road", (0, -4.5, 0.0), (40, 5.8, 0.02), M((0.20, 0.21, 0.24)), outline=0)
    for i in range(10):
        box(f"lane{i}", (-14 + i * 3.2, -4.5, 0.02), (1.6, 0.14, 0.01), M((0.95, 0.92, 0.80)), outline=0)
    for i in range(8):
        box(f"zebra{i}", (5.0, -2.2 - i * 0.62, 0.02), (1.8, 0.34, 0.01), M((0.95, 0.95, 0.92)), outline=0)
    walls = [(0.86, 0.48, 0.30), (0.40, 0.62, 0.76), (0.93, 0.80, 0.50), (0.52, 0.72, 0.52), (0.82, 0.52, 0.62), (0.62, 0.56, 0.84)]
    x = -12
    for i in range(9):
        w = 2.4 + (i % 3) * 0.6; h = 4.5 + (i * 37 % 5) * 1.1
        building(f"bld{i}", x + w / 2, 4.0, w, 2.6, h, walls[i % len(walls)], seed=i)
        # shop awning on ground floor
        box(f"awn{i}", (x + w / 2, 2.55, 2.3), (w * 0.9, 0.7, 0.08), M(((0.85, 0.20, 0.18), (0.10, 0.50, 0.46), (0.95, 0.70, 0.12))[i % 3]), rot=(math.radians(-14), 0, 0))
        x += w + 0.1
    for i, lx in enumerate([-8, -3, 2, 7]):
        streetlamp(f"lamp{i}", lx, -1.3)
    for i, bx in enumerate([-6.0, 0.6, 5.6]):
        bush(f"bush{i}", bx, 2.3, 0.9)
    # walkers come down the pavement toward the camera in pairs: one human, one robot side by side
    pairs = [("yuva", "robot_street"), ("crowd_a", "robot_home"), ("amma", "robot_factory"), ("office", "robot_street"),
             ("crowd_b", "robot_home"), ("student", "robot_street"), ("crowd_c", "robot_factory"), ("crowd_a", "robot_street")]
    for i, (h, r) in enumerate(pairs):
        x = -2.4 + i * 1.55
        y0 = 0.1 + (0.45 if i % 2 else -0.35)
        rot = -90 + (12 if i % 2 else -8)
        face_h = "curious" if h == "yuva" else ("calm" if h in ("amma", "office") else "normal")
        cast.human(h, face=face_h, pos=(x, y0, 0.12), rot=rot, legs="step", armL="down", armR="down")
        cast.robot(r, face="idle", pos=(x + 0.12, y0 + 0.62, 0.12), rot=rot, legs="step", armL="down", armR="down")
    return camera((-5.6, -1.1, 1.35), (-0.4, 0.55, 1.0), lens=30)


def set_power():
    """L4-6: night charging hub; rows of robots plugged into one huge meter; town skyline beyond, half dark."""
    RVL.setup_mood_lighting("night_cobalt_sconce", target=(0, 0, 1.0))
    ground((0.10, 0.12, 0.20))
    box("pad_floor", (0, 0, 0.03), (12, 6, 0.06), RMS.mat_graphic_tile_floor("hubtile", (0.16, 0.20, 0.32), (0.14, 0.18, 0.28), (0.06, 0.08, 0.14)), outline=0)
    # giant meter at the back
    box("meter", (0, 2.6, 2.0), (2.6, 0.5, 4.0), M((0.20, 0.22, 0.28)))
    cyl("dial", (0, 2.32, 2.9), 0.9, 0.08, M((0.92, 0.92, 0.88)), rot=(math.radians(90), 0, 0))
    for k in range(9):
        a = math.radians(200 - k * 25)
        col = (0.2, 0.8, 0.3) if k < 4 else ((0.95, 0.75, 0.1) if k < 7 else (0.95, 0.15, 0.1))
        box(f"tick{k}", (0.75 * math.cos(a), 2.26, 2.9 + 0.75 * math.sin(a)), (0.16, 0.02, 0.05), M(col), rot=(0, -a, 0), outline=0)
    box("needle", (0.30, 2.24, 3.05), (0.70, 0.02, 0.05), M((0.85, 0.08, 0.08)), rot=(0, math.radians(-28), 0))
    box("meter_lamp", (0, 2.3, 1.4), (1.6, 0.06, 0.3), E((1.0, 0.18, 0.10), 5.0))
    # rows of charging pods with glowing cables
    for r in range(2):
        for c in range(6):
            x = -2.8 + c * 1.12; y = -0.6 + r * 1.3
            cyl(f"pad{r}{c}", (x, y, 0.08), 0.36, 0.06, E((0.15, 0.75, 1.0), 2.5))
            cast.robot(("robot_street", "robot_home", "robot_factory")[(r + c) % 3], face="blink", pos=(x, y, 0.11), rot=0, armL="down", armR="down")
            cu = bpy.data.curves.new(f"cab{r}{c}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.025
            sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
            for bp, p in zip(sp.bezier_points, [(x, y + 0.2, 0.9), ((x + 0) * 0.6, (y + 2.4) / 2, 0.15), (x * 0.35, 2.35, 1.2)]):
                bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
            ob = bpy.data.objects.new(f"cab{r}{c}", cu); bpy.context.scene.collection.objects.link(ob); cu.materials.append(E((0.15, 0.75, 1.0), 3.0))
    # town skyline far behind: left half lit, right half dark
    for i in range(16):
        x = -14 + i * 1.9
        building(f"town{i}", x, 12 + (i % 3) * 1.5, 1.6, 1.4, 3 + (i * 53 % 7), (0.12, 0.14, 0.24), lit=0.75 if x < 0 else 0.0, seed=i + 40)
    for t in range(2):
        cyl(f"tower{t}", (9 + t * 2.4, 20, 3.0), 1.0, 6.0, M((0.30, 0.32, 0.40)), verts=32)
    return camera((-3.2, -4.8, 1.55), (-0.2, 0.7, 1.15), lens=28)


def set_factory():
    """L7-9: robots assembling robots on a conveyor; 24-hour clock; hazard stripes; warm work lamps."""
    RVL.setup_mood_lighting("indoor_warm", target=(0, 0, 1.0))
    ground((0.32, 0.30, 0.28))
    box("floor_hz", (0, -1.4, 0.01), (14, 0.22, 0.02), M((0.95, 0.75, 0.10)), outline=0)
    box("backwall", (0, 4.2, 3.0), (20, 0.2, 6.0), RMS.mat_graphic_cinderblock("fwall", (0.30, 0.38, 0.46), (0.27, 0.34, 0.42), (0.12, 0.15, 0.20)), outline=0)
    RMS.make_wall_clock("clock", (2.4, 4.05, 3.6), radius=0.55, hour=3, minute=0)
    box("belt", (0, 0.8, 0.70), (12, 1.0, 0.12), M((0.14, 0.14, 0.16)))
    for i in range(24):
        box(f"roll{i}", (-5.8 + i * 0.5, 0.8, 0.62), (0.08, 1.04, 0.08), M((0.55, 0.56, 0.60)), outline=0.006)
    for sx in (-5.8, 5.8):
        box(f"bleg{sx}", (sx, 0.8, 0.32), (0.16, 0.9, 0.64), M((0.95, 0.75, 0.10)))
    # robot parts riding the belt: heads, bodies -> finished robot at the end
    for i, x in enumerate([-4.6, -3.2, -1.8, -0.4]):
        sph(f"phead{i}", (x, 0.8, 0.98), 0.21, M((0.86, 0.88, 0.92)), scale=(1, 0.88, 0.9))
        box(f"pvis{i}", (x, 0.6, 0.98), (0.28, 0.04, 0.14), M((0.08, 0.10, 0.16)), outline=0.006)
    for i, x in enumerate([1.0, 2.4]):
        sph(f"pbody{i}", (x, 0.8, 1.0), 0.26, M((0.86, 0.88, 0.92)), scale=(0.9, 0.8, 1.15))
    cast.robot("robot_street", face="happy", pos=(4.4, 0.8, 0.76), rot=-20, armL="down", armR="wave")
    # worker robots on both sides of the belt
    for i, x in enumerate([-2.6, -0.6, 1.4]):
        cast.robot("robot_factory", face="work", pos=(x, -0.2, 0), rot=0, armL="show", armR="show")
    # robot arms (industrial) from the ceiling
    for i, x in enumerate([-2.5, 0.3]):
        cyl(f"arm_post{i}", (x, 0.8, 3.3), 0.08, 1.6, M((0.95, 0.75, 0.10)))
        box(f"arm_j{i}", (x, 0.8, 2.4), (0.18, 0.18, 0.5), M((0.25, 0.26, 0.30)))
        RVL.make_spark_burst(f"sparks{i}", (x, 0.8, 1.05), count=14, radius=0.3, seed=i + 3)
    for i, x in enumerate([-4, 0, 4]):
        RVL.make_hanging_lantern(f"lamp{i}", (x, 0.4, 3.4), scale=1.4, light_energy=260)
    box("sign24", (-2.6, 4.05, 3.6), (2.0, 0.06, 0.9), M((0.90, 0.20, 0.16)))
    text("sign24_t", "24 / 7", (-2.6, 3.98, 3.42), 0.5, (1, 1, 1))
    return camera((-3.8, -2.6, 1.6), (-0.4, 0.5, 1.0), lens=24)


def set_shop():
    """L10: shop with clothes, phones and a toy house; old price slashed, new tiny price; shopkeeper shocked."""
    RVL.setup_mood_lighting("office_sunbeam", target=(0, 0, 1.0))
    ground((0.80, 0.70, 0.56))
    box("backwall", (0, 2.2, 2.0), (8, 0.2, 4.0), M((0.32, 0.62, 0.58)), outline=0)
    box("counter", (0, 0.2, 0.5), (3.6, 0.8, 1.0), M((0.62, 0.36, 0.20)))
    box("counter_top", (0, 0.2, 1.02), (3.8, 0.9, 0.06), M((0.90, 0.80, 0.62)))
    # shelves
    for z in (1.4, 2.2, 3.0):
        box(f"shelf{z}", (0, 2.0, z), (6.0, 0.4, 0.06), M((0.80, 0.56, 0.34)))
    tees = [(0.86, 0.22, 0.20), (0.18, 0.42, 0.80), (0.96, 0.74, 0.16), (0.20, 0.60, 0.36)]
    for i in range(6):
        box(f"tee{i}", (-2.6 + i * 0.6, 1.95, 1.65), (0.44, 0.08, 0.42), M(tees[i % 4]))
    for i in range(7):
        box(f"phone{i}", (-2.4 + i * 0.6, 1.95, 2.45), (0.22, 0.06, 0.40), M((0.10, 0.10, 0.14)))
        box(f"phs{i}", (-2.4 + i * 0.6, 1.91, 2.46), (0.18, 0.01, 0.32), E((0.30, 0.65, 1.0), 1.5), outline=0)
    # toy house on the counter
    box("house", (-0.9, 0.15, 1.30), (0.6, 0.5, 0.5), M((0.95, 0.88, 0.70)))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.52, depth=0.34, location=(-0.9, 0.15, 1.72), rotation=(0, 0, math.radians(45)))
    rf = bpy.context.active_object; rf.name = "roof"; rf.data.materials.append(M((0.80, 0.22, 0.16))); RMS.add_outline(rf, OUT_T)
    box("door", (-0.9, -0.11, 1.18), (0.14, 0.02, 0.24), M((0.45, 0.26, 0.14)), outline=0.006)
    # price tags: old price with a red slash, new price tiny
    for i, (x, old, new) in enumerate([(-0.9, "50,00,000", "5,000"), (0.6, "20,000", "200"), (1.5, "999", "9")]):
        box(f"tag{i}", (x, -0.25, 1.30), (0.62, 0.03, 0.40), M((1.0, 0.96, 0.82)))
        text(f"old{i}", old, (x, -0.28, 1.38), 0.11, (0.25, 0.22, 0.24))
        box(f"slash{i}", (x, -0.29, 1.40), (0.56, 0.01, 0.03), M((0.90, 0.10, 0.10)), rot=(0, math.radians(12), 0), outline=0)
        text(f"new{i}", new, (x, -0.28, 1.17), 0.16, (0.85, 0.08, 0.10))
    box("phone_demo", (0.6, 0.15, 1.24), (0.2, 0.05, 0.38), M((0.10, 0.10, 0.14)))
    box("tee_demo", (1.5, 0.15, 1.10), (0.5, 0.3, 0.12), M((0.18, 0.42, 0.80)))
    box("step", (-0.2, 1.0, 0.22), (1.0, 0.7, 0.45), M((0.50, 0.30, 0.18)), outline=0)
    cast.human("shopkeeper", face="shock", pos=(-0.2, 1.0, 0.45), rot=0, armL="up", armR="shrug")
    cast.human("yuva", face="happy", pos=(-0.35, -1.7, 0), rot=30, armL="down", armR="point_fwd")
    return camera((1.3, -3.9, 1.55), (-0.3, 0.3, 1.2), lens=28)


def set_home():
    """L11-14: living room + open kitchen. Robot cooks, amma and yuva sit idle on the sofa (no cooking, no work)."""
    RVL.setup_mood_lighting("indoor_warm", target=(0, 0, 1.0))
    ground((0.56, 0.40, 0.28))
    box("floor_rug", (0, -0.3, 0.02), (2.8, 1.8, 0.02), M((0.70, 0.22, 0.20)), outline=0)
    box("backwall", (0, 2.6, 2.0), (9, 0.2, 4.0), M((0.92, 0.80, 0.56)), outline=0)
    box("sidewall", (-3.6, 0, 2.0), (0.2, 6, 4.0), M((0.86, 0.66, 0.46)), outline=0)
    # window with daylight
    box("window", (-1.6, 2.48, 2.2), (1.5, 0.06, 1.3), E((0.45, 0.72, 1.0), 1.3))
    box("window_f", (-1.6, 2.53, 2.2), (1.62, 0.04, 1.42), M((0.95, 0.95, 0.92)))
    # sofa
    box("sofa_base", (-0.6, 0.3, 0.25), (2.4, 0.9, 0.5), M((0.16, 0.36, 0.56)))
    box("sofa_back", (-0.6, 0.72, 0.72), (2.4, 0.22, 0.9), M((0.14, 0.32, 0.50)))
    for sx in (-1, 1):
        box(f"sofa_arm{sx}", (-0.6 + sx * 1.22, 0.3, 0.55), (0.22, 0.9, 0.5), M((0.14, 0.32, 0.50)))
    box("tv_unit", (-2.9, -2.2, 0.3), (1.8, 0.4, 0.6), M((0.40, 0.26, 0.18)))
    # kitchen counter + stove + pan along the right side; robot cooks in profile
    box("kcounter", (2.3, 1.2, 0.48), (0.7, 2.4, 0.96), M((0.90, 0.92, 0.94)))
    box("ktop", (2.3, 1.2, 0.98), (0.8, 2.5, 0.06), M((0.30, 0.30, 0.34)))
    for i in range(3):
        box(f"kdoor{i}", (1.94, 0.4 + i * 0.75, 0.48), (0.02, 0.66, 0.80), M((0.82, 0.86, 0.90)), outline=0.006)
    cyl("pan", (2.25, 0.75, 1.08), 0.22, 0.08, M((0.16, 0.16, 0.18)))
    cyl("burner", (2.25, 0.75, 1.02), 0.16, 0.02, E((1.0, 0.45, 0.10), 3.0), outline=0)
    for i in range(3):
        sph(f"steam{i}", (2.25 + i * 0.05, 0.75, 1.35 + i * 0.22), 0.09 + i * 0.03, M((0.97, 0.97, 0.97)), outline=0.008)
    cast.robot("robot_home", face="happy", pos=(1.55, 0.75, 0), rot=90, armL="hold", armR="hold")
    cast.human("amma", face="bored", pos=(-1.1, 0.25, 0.22), rot=0, armL="belly", armR="belly")
    cast.human("yuva", face="bored", pos=(-0.1, 0.25, 0.22), rot=0, armL="hips", armR="hips")
    return camera((1.5, -3.7, 1.45), (0.55, 0.6, 0.9), lens=24)


def set_office():
    """L14 'office ledu': mint office, robots at every desk; the human worker stands outside the glass with a box."""
    RVL.setup_mood_lighting("office_sunbeam", target=(0, 0, 1.0))
    ground((0.70, 0.72, 0.74))
    box("backwall", (0, 3.2, 2.0), (12, 0.2, 4.0), RMS.mat_graphic_cinderblock(), outline=0)
    RMS.make_wall_clock("clock", (0.0, 3.05, 2.9), radius=0.32, hour=10, minute=10)
    for r in range(2):
        for c in range(3):
            x = -2.4 + c * 2.0; y = 0.2 + r * 1.6
            pc_desk(f"desk{r}{c}", x, y, flip=True)
            cast.robot(("robot_street", "robot_home")[(r + c) % 2], face="work", pos=(x, y + 0.55, 0), rot=0, armL="hold", armR="hold")
    cast.human("office", face="worried", pos=(1.3, -1.3, 0), rot=-55, armL="hold", armR="hold", legs="step")
    box("cardbox", (1.05, -1.55, 0.80), (0.45, 0.32, 0.30), M((0.72, 0.52, 0.30)), rot=(0, 0, math.radians(-55)))
    return camera((3.1, -3.6, 1.6), (-0.6, 0.6, 1.0), lens=27)


def set_school():
    """L14 'no need to study': robot teacher at a glowing board; student with closed books, chin on desk."""
    RVL.setup_mood_lighting("indoor_warm", target=(0, 0, 1.0))
    ground((0.60, 0.44, 0.30))
    box("backwall", (0, 3.0, 2.0), (10, 0.2, 4.0), M((0.40, 0.62, 0.50)), outline=0)
    box("board", (0, 2.86, 2.0), (3.4, 0.06, 1.5), M((0.12, 0.28, 0.20)))
    box("board_f", (0, 2.88, 2.0), (3.56, 0.05, 1.66), M((0.62, 0.40, 0.22)))
    text("board_t", "2 + 2 = 4", (0, 2.82, 2.1), 0.32, (0.95, 0.95, 0.90))
    cast.robot("robot_street", face="happy", pos=(0.4, 1.3, 0), rot=-25, armL="down", armR="point_fwd")
    for i, x in enumerate([-1.6, 0.4]):
        box(f"sdesk{i}", (x, 0.2, 0.62), (1.0, 0.6, 0.05), M((0.80, 0.62, 0.40)))
        for sx in (-0.45, 0.45):
            box(f"sdleg{i}{sx}", (x + sx, 0.2, 0.31), (0.05, 0.5, 0.6), M((0.30, 0.30, 0.34)))
        box(f"book{i}", (x + 0.2, 0.15, 0.68), (0.36, 0.26, 0.07), M((0.80, 0.20, 0.18)))
    cast.human("student", face="bored", pos=(-1.6, -0.35, 0), rot=0, armL="hold", armR="hold", lean=12)
    cast.human("crowd_c", face="bored", pos=(0.4, -0.35, 0), rot=0, armL="belly", armR="hold", lean=8)
    return camera((-2.4, -2.9, 1.45), (-0.1, 1.0, 1.05), lens=26)


SETS = dict(street=set_street, power=set_power, factory=set_factory, shop=set_shop, home=set_home, office=set_office, school=set_school)
