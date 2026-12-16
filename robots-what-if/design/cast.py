"""Robots-what-if cast for Blender 4.2: Ricks humans (cast_spec.json) + Ricks-style robots.
Use inside Blender:  import cast; a = cast.human("yuva", pos=..); r = cast.robot("robot_street", pos=..)
Robots reuse the Ricks rig (walk_cycle, set_pose, set_face, blink) and add 3D robot parts."""
import json, math, sys
from pathlib import Path
import bpy

YT = Path(r"C:\Users\chund\OneDrive\Desktop\yt")
SK = YT / ".agents" / "skills"
sys.path.insert(0, str(SK / "ricks-character-generator" / "scripts"))
sys.path.insert(0, str(SK / "ricks-sets-and-3d-vfx" / "scripts"))
import ricks_builder as RB  # noqa: E402

TEX = Path(r"D:\robots-work\textures")
SPEC = json.loads((YT / "robots-what-if" / "design" / "cast_spec.json").read_text(encoding="utf-8"))["roles"]

ROBOT_SPEC = {
    "robot_street":  dict(W=0.44, hh=0.90, bw=0.70, bh=1.00, leg=1.16, hat="none", accent=(0.018, 0.10, 0.58), eye=(0.12, 0.84, 1.0)),
    "robot_home":    dict(W=0.44, hh=0.90, bw=0.74, bh=0.98, leg=1.08, hat="none", accent=(0.84, 0.19, 0.016), eye=(0.19, 1.0, 0.52)),
    "robot_factory": dict(W=0.45, hh=0.88, bw=0.80, bh=1.02, leg=1.04, hat="none", accent=(0.021, 0.018, 0.026), eye=(1.0, 0.84, 0.19)),
}
STEEL = (0.10, 0.11, 0.14)


def human(role, face=None, **kw):
    spec = SPEC[role]
    face = face or next(iter(spec["faces"]))
    return RB.build_ricks_actor(role=role, role_spec=spec, tex_dir=TEX, face=face, **kw)


def _emit_mat(name, rgb, strength=6.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()
    e = N.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*rgb, 1); e.inputs["Strength"].default_value = strength
    o = N.new("ShaderNodeOutputMaterial"); L.new(e.outputs[0], o.inputs[0])
    return m


def robot(variant="robot_street", face="idle", **kw):
    rs = ROBOT_SPEC[variant]
    spec = {k: v for k, v in rs.items() if k not in ("accent", "eye")}
    a = RB.build_ricks_actor(role=variant, role_spec=spec, tex_dir=TEX, face=face, **kw)
    W, HH, D = a.dims["W"], a.dims["HH"], a.dims["D"]
    ink_t = W * 0.034
    head = a.head
    acc = RB.toon_mat(f"robot_acc_{variant}", rs["accent"])
    steel = RB.toon_mat("robot_steel", STEEL, tint=0.2)
    glow = _emit_mat(f"robot_glow_{variant}", rs["eye"], 7.0)

    # antenna: short stalk + glowing ball on top of the head
    top_z = HH * 0.50
    st = RB._cyl(f"{a.inst}_antenna", W * 0.022, W * 0.30, (0, 0, top_z + W * 0.13), steel)
    st.parent = head; RB.add_ink(st, ink_t * 0.6)
    ball = RB._sph(f"{a.inst}_antenna_ball", W * 0.065, (0, 0, top_z + W * 0.30), (1, 1, 1), glow, seg=20, ring=14)
    ball.parent = head; RB.add_ink(ball, ink_t * 0.7)
    # ear discs on both sides
    for sx in (-1, 1):
        ear = RB._cyl(f"{a.inst}_ear{sx}", W * 0.13, W * 0.07, (sx * W * 0.50, 0, 0), acc, rot=(0, math.radians(90), 0))
        ear.parent = head; RB.add_ink(ear, ink_t * 0.7)
    # steel limbs so robots never read as people from far away
    for o in a.root.children_recursive:
        if o.type == "CURVE" and ("_arm" in o.name or "_leg" in o.name):
            o.data.materials.clear(); o.data.materials.append(steel)
            o.data.bevel_depth *= 1.25
        if o.type == "MESH" and "_handmesh" in o.name:
            o.data.materials.clear(); o.data.materials.append(acc)
    # make the face screen glow a little (emission from the face texture)
    _screen_glow(head_skull=a.skull, eye=rs["eye"])
    return a


def _screen_glow(head_skull, eye):
    m = head_skull.active_material
    N, L = m.node_tree.nodes, m.node_tree.links
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    src = out.inputs["Surface"].links[0].from_socket
    # emission only inside the face screen: mask = active face texture alpha; colour = face colour
    # (dark visor emits almost nothing, the bright eyes glow)
    mixes = [n for n in N if n.type == "MIX" and n.data_type == "RGBA"]
    face_col = mixes[-1].outputs["Result"]
    mask = None
    for mx in mixes[1:]:
        lk = mx.inputs["Factor"].links
        if not lk:
            continue
        s = lk[0].from_socket
        if mask is None:
            mask = s
        else:
            ad = N.new("ShaderNodeMath"); ad.operation = "ADD"; L.new(mask, ad.inputs[0]); L.new(s, ad.inputs[1]); mask = ad.outputs[0]
    em = N.new("ShaderNodeEmission"); L.new(face_col, em.inputs["Color"])
    stg = N.new("ShaderNodeMath"); stg.operation = "MULTIPLY"; stg.inputs[1].default_value = 1.6; L.new(mask, stg.inputs[0])
    L.new(stg.outputs[0], em.inputs["Strength"])
    head_skull["screen"] = 1
    add = N.new("ShaderNodeAddShader"); L.new(src, add.inputs[0]); L.new(em.outputs[0], add.inputs[1])
    L.new(add.outputs[0], out.inputs["Surface"])
