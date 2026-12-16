# Episode 8 v2 inserts (22 Nov 2026): close-ups where something HAPPENS (user: v1 was static).
#   blender -b --factory-startup --python hh_insert2.py -- OUT.png VIEW [samples]
#   VIEW: write (the message writes itself on as the pencil moves) | east (a red marker loop goes round "East")
#         watch (pocket watch, hands spin) | chess (a knight is moved) | calendar (pages fly 1931 -> 1933)
#         news (a newspaper spins in) | unsolved (the case file gets stamped)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link, tube
import hh_set as H
import hh_kit as K
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//ins.png"; VIEW = argv[1] if len(argv) > 1 else "write"; SAMPLES = int(argv[2]) if len(argv) > 2 else 32
sc = H.begin(SAMPLES)
TEX = K.TEX
def card(name, img, size, loc, rot=(0, 0, 0)):
    o = K._card(name, size, os.path.join(TEX, img)); o.location = loc; o.rotation_euler = rot; return H.to_set(o)
def world(rgb):
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*rgb, 1)
def table():
    for k in range(-10, 11):
        H.box((k * 0.12, 0, -0.02), (0.118, 1.8, 0.04), [H.flat("t1", (0.42, 0.21, 0.08)), H.flat("t2", (0.36, 0.17, 0.06))][k % 2], bevel=0.003)
def empty(name, loc, rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e); e.location = loc; e.rotation_euler = rot; return e

NW, NH = 0.32, 0.224
if VIEW in ("write", "east"):
    table(); world((0.05, 0.06, 0.12))
    nroot = empty("noteroot", (0, 0, 0.002), (0, 0, math.radians(-6)))
    n = card("note", "note_blank.png", (NW, NH), (0, 0, 0)); n.parent = nroot
    t = H.reveal_card("note_text", os.path.join(TEX, "note_text.png"), (NW, NH), (0, 0, 0.0015), rot=(0, 0, 0), rows=3)
    t.parent = nroot
    H.cyl((0.30, 0.22, 0.05), 0.05, 0.1, H.flat("cup", (0.92, 0.9, 0.85), 0.3), v=24)
    for (x, y) in [(-0.36, 0.24), (-0.31, -0.27)]:
        H.cyl((x, y, 0.03), 0.025, 0.06, H.flat("pc", (0.08, 0.06, 0.05), 0.4), v=16); H.ball((x, y, 0.075), 0.022, H.flat("pc", (0.08, 0.06, 0.05), 0.4))
    l = light('SPOT', (-0.4, -0.5, 1.2), 160, (1.0, 0.70, 0.40), spot=70, blend=0.8, soft=0.2); H.aim(l, (0, 0, 0))
    if VIEW == "write":
        # the captain's pencil: its tip follows the writing (keyed by the shot: object "pencil")
        pen = empty("pencil", (-0.11, 0.06, 0.004))
        p_ = tube("pencilbody", [(0, 0, 0.002), (0.04, -0.01, 0.05), (0.08, -0.02, 0.10)], 0.004, K.flat("pencil", (0.95, 0.80, 0.20))); p_.parent = pen
        h_ = K._sph("pencilhand", 0.022, (0.075, -0.018, 0.09), (1, 1, 1), K.flat("hand", (0.045, 0.03, 0.03))); h_.parent = pen
        a_ = tube("pencilarm", [(0.075, -0.018, 0.09), (0.2, -0.02, 0.2), (0.4, -0.05, 0.3)], 0.01, K.ink_mat()); a_.parent = pen
        K.ink_line(h_, 0.004)
        camera((0.0, -0.26, 0.34), (0.0, 0.0, 0.0), lens=30)
    else:
        ex = (811 / 1024 - 0.5) * NW; ey = (0.5 - 341 / 720) * NH
        lp = H.reveal_card("loop_east", os.path.join(TEX, "loop_east.png"), (0.105, 0.057), (ex, ey, 0.0025), rot=(0, 0, 0))
        lp.parent = nroot
        camera((0.06, -0.12, 0.2), (0.07, 0.0, 0.0), lens=34)
elif VIEW == "watch":
    world((0.04, 0.05, 0.10))
    for k in range(-6, 7):
        H.box((k * 0.12, 0, -0.04), (0.118, 1.2, 0.04), H.flat("vest", (0.22, 0.42, 0.78)), bevel=0.002)   # his blue coat as backdrop
    wc = H.cyl((0, 0, 0.0), 0.075, 0.02, H.flat("brass", (0.92, 0.72, 0.30), 0.3, 0.6), v=48)
    H.cyl((0, 0.08, 0.0), 0.012, 0.025, H.flat("brass", (0.92, 0.72, 0.30), 0.3, 0.6), v=16, rot=(math.radians(90), 0, 0))
    tube("chain", [(0, 0.09, 0.0), (0.05, 0.2, -0.01), (0.15, 0.28, -0.02), (0.3, 0.3, -0.02)], 0.004, H.flat("brass", (0.92, 0.72, 0.30), 0.3, 0.6))
    H.cyl((0, 0, 0.0102), 0.066, 0.001, H.flat("wfacebg", (0.98, 0.96, 0.9)), v=48)
    f = H.reveal_card("wface", os.path.join(TEX, "watch_face.png"), (0.13, 0.13), (0, 0, 0.0108), rot=(0, 0, 0))
    for nm, L_, w_ in (("minute", 0.055, 0.004), ("hour", 0.035, 0.006)):
        pv = empty(nm, (0, 0, 0.012))
        hb = H.box((0, L_ / 2, 0.0), (w_, L_, 0.002), H.flat("hand_" + nm, (0.05, 0.05, 0.06)), bevel=0); hb.parent = pv
    H.ball((0, 0, 0.013), 0.005, H.flat("pin", (0.05, 0.05, 0.06)))
    bpy.data.objects["minute"].rotation_euler.z = math.radians(-60)   # ~ 7.10 ... 7.50 as it spins
    bpy.data.objects["hour"].rotation_euler.z = math.radians(-215)
    l = light('SPOT', (-0.3, -0.4, 0.8), 90, (1.0, 0.78, 0.5), spot=60, blend=0.8, soft=0.1); H.aim(l, (0, 0, 0))
    camera((0.0, -0.05, 0.3), (0.0, 0.0, 0.0), lens=45)
elif VIEW == "chess":
    table(); world((0.05, 0.06, 0.12))
    for i in range(8):
        for j in range(8):
            H.box((-0.21 + i * 0.06, -0.21 + j * 0.06, 0.004), (0.06, 0.06, 0.008), H.flat("sq%d" % ((i + j) % 2), [(0.92, 0.86, 0.70), (0.30, 0.17, 0.08)][(i + j) % 2]), bevel=0)
    PW, PB = H.flat("pw", (0.95, 0.92, 0.85), 0.4), H.flat("pb", (0.08, 0.06, 0.05), 0.4)
    def piece(name, i, j, m, tall=0.05):
        root = empty(name, (-0.21 + i * 0.06, -0.21 + j * 0.06, 0.008))
        b = H.cyl((0, 0, 0.008), 0.02, 0.016, m, v=20); b.parent = root
        s = H.cyl((0, 0, 0.016 + tall / 2), 0.011, tall, m, v=16); s.parent = root
        t = H.ball((0, 0, 0.02 + tall), 0.016, m); t.parent = root
        return root
    random.seed(3)
    for (i, j) in [(0, 1), (1, 1), (2, 1), (4, 2), (5, 1), (6, 1), (7, 1), (3, 0), (4, 0)]:
        piece("w%d%d" % (i, j), i, j, PW, 0.03 if j == 1 or j == 2 else 0.06)
    for (i, j) in [(0, 6), (1, 6), (3, 5), (4, 6), (5, 6), (6, 6), (2, 7), (4, 7)]:
        piece("b%d%d" % (i, j), i, j, PB, 0.03 if j in (5, 6) else 0.06)
    kn = piece("knight", 6, 0, PW, 0.05)
    ear = H.box((0, -0.01, 0.085), (0.02, 0.035, 0.02), PW, bevel=0.004); ear.parent = kn           # the knight's head
    hand = K._sph("chesshand", 0.04, (0, 0, 0.13), (1, 1, 1), K.flat("hand", (0.045, 0.03, 0.03))); hand.parent = kn
    K.ink_line(hand, 0.004)
    arm = tube("chessarm", [(0, 0, 0.13), (0.03, -0.12, 0.25), (0.05, -0.3, 0.35)], 0.014, K.ink_mat()); arm.parent = kn
    l = light('SPOT', (-0.3, -0.5, 1.1), 150, (1.0, 0.70, 0.40), spot=70, blend=0.8, soft=0.2); H.aim(l, (0, 0, 0))
    camera((0.0, -0.45, 0.38), (0.06, -0.08, 0.0), lens=30)
elif VIEW == "calendar":
    world((0.06, 0.07, 0.12))
    H.box((0, 0.05, 0), (2.0, 0.04, 2.0), H.flat("cwall", (0.55, 0.52, 0.40)), bevel=0)
    for k in range(-8, 9):
        H.box((k * 0.12, 0.028, 0), (0.03, 0.005, 2.0), H.flat("cstripe", (0.48, 0.45, 0.34)), bevel=0)
    H.ball((0, 0.02, 0.33), 0.012, H.flat("nail", (0.3, 0.3, 0.32), 0.3, 0.6))
    for k, y in enumerate((1933, 1932, 1931)):                                  # 1931 on top
        pv = empty("pv%d" % y, (0, 0.0 - k * 0.002, 0.3))
        c = card("page%d" % y, "cal_%d.png" % y, (0.35, 0.45), (0, 0, -0.225), rot=(math.radians(90), 0, 0)); c.parent = pv
        bk = K._card("back%d" % y, (0.35, 0.45), os.path.join(TEX, "note_blank.png")); H.to_set(bk)       # plain paper on the back
        bk.location = (0, 0.0008, -0.225); bk.rotation_euler = (math.radians(-90), 0, 0); bk.parent = pv
    l = light('SPOT', (-0.4, -0.9, 0.9), 220, (1.0, 0.82, 0.6), spot=60, blend=0.8, soft=0.2); H.aim(l, (0, 0, 0.1))
    camera((0.0, -0.9, 0.12), (0.0, 0.0, 0.08), lens=40)
elif VIEW == "news":
    world((0.02, 0.02, 0.04))
    # a red sunburst behind the paper (classic spinning-newspaper insert)
    for k in range(16):
        a = k * math.pi / 8
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.6, 0), rotation=(math.radians(90), a, 0))
        r = bpy.context.active_object; r.scale = (0.12, 3.0, 1)
        r.data.materials.append(H.emit("ray%d" % (k % 2), [(0.55, 0.06, 0.08), (0.30, 0.03, 0.05)][k % 2], 0.45))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.62, 0), rotation=(math.radians(90), 0, 0))
    bg = bpy.context.active_object; bg.scale = (8, 8, 1); bg.data.materials.append(H.emit("raybg", (0.30, 0.03, 0.05), 0.35))
    nroot = empty("news", (0, 0, 0), (0, 0, 0))
    c = card("newspaper", "news_appeal.png", (0.45, 0.6), (0, 0, 0), rot=(math.radians(90), 0, 0)); c.parent = nroot
    light('AREA', (0, -1.5, 0.3), 120, (1.0, 0.95, 0.85), rot=(math.radians(90), 0, 0), size=2.0)
    camera((0.0, -1.35, 0.0), (0.0, 0.0, 0.0), lens=35)
elif VIEW == "unsolved":
    world((0.03, 0.035, 0.06))
    table()
    H.box((0, 0, 0.09), (0.62, 0.42, 0.18), H.flat("filebox", (0.62, 0.48, 0.28)), bevel=0.01)
    H.box((0, 0, 0.185), (0.64, 0.44, 0.015), H.flat("filelid", (0.66, 0.52, 0.30)), bevel=0.005)
    lbl = card("label", "file_label.png", (0.36, 0.144), (0, 0.04, 0.194));
    st = H.reveal_card("stamp", os.path.join(TEX, "stamp_unsolved.png"), (0.42, 0.139), (0, -0.09, 0.196), rot=(0, 0, math.radians(8)))
    random.seed(5)
    for _ in range(140):                                                       # dust on the lid
        H.box((random.uniform(-0.3, 0.3), random.uniform(-0.2, 0.2), 0.1935), (0.004, 0.004, 0.001), H.flat("dust", (0.8, 0.78, 0.7)), bevel=0)
    l = light("SPOT", (-0.2, -0.3, 1.2), 80, (1.0, 0.85, 0.6), spot=50, blend=0.9, soft=0.2); H.aim(l, (0, 0, 0.18))
    camera((0.0, -0.22, 0.85), (0.0, -0.02, 0.18), lens=35)
H.finish(OUT)
