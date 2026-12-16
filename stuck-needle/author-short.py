"""Author the 15-second Stuck Needle short using the rigged Operator v2 .blend."""
from __future__ import annotations

import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Quaternion, Vector

OUT = Path(__file__).resolve().parent
scene = bpy.context.scene
rig = bpy.data.objects["Plant Operator | Pose Rig"]
bones = rig.pose.bones
body = bpy.data.objects["Plant Operator.body"]
wheel = bpy.data.objects["Valve | wheel pivot"]
needle = bpy.data.objects["Gauge | needle pivot"]
stage = bpy.data.collections["Valve room"]
glass_y = -.441
dial = Vector((-.232,-.487,1.487))
tap_point = Vector((dial.x-.056,glass_y+.0004,dial.z-.049))
TAP = 132
START = 1
END = 360
CUTS = (67,79,110,151,197,265)
KNOCKS = (13,36,54,67,78,88,99,108,117,125,131,151,161,169,177,186,195,205,216,229,243,259)
scene.name = "The Stuck Needle"

def v(x,y,z):
    return Vector((x,y,z))

def ramp(f,a,b):
    x=max(0.,min(1.,(f-a)/(b-a)))
    return x*x*(3.-2.*x)

def active_action(item):
    return item.animation_data.action if item.animation_data else None

scene.frame_set(0)
bpy.context.view_layer.update()
neutral={b.name:b.matrix_basis.copy() for b in bones}
source_rig_action=active_action(rig)

# Face reaction time and wheel time use their own portions of the existing action.
def old_time(f):
    if f<79:
        return 0.
    if f<110:
        return 18+26*(f-79)/30
    if f<151:
        return 44.
    if f<=187:
        return 47+18*(f-151)/36
    if f<=248:
        return 65+28*(f-187)/61
    return min(103,93+(f-248)*.35) if f<265 else 0.

def curve_like(action, path, index, values, group=""):
    curve=action.fcurves.new(path,index=index,action_group=group or "")
    curve.keyframe_points.add(len(values))
    curve.keyframe_points.foreach_set("co",[k for frame,value in values for k in (frame,value)])
    for p in curve.keyframe_points:
        p.interpolation="LINEAR"
    curve.update()

def retime(item, title, transform):
    old=active_action(item)
    if old is None:
        return
    new=bpy.data.actions.new(title)
    for source in old.fcurves:
        key=source.data_path
        values=[(f,source.evaluate(transform(f))) for f in range(END+1)]
        curve_like(new,key,source.array_index,values,source.group.name if source.group else "")
    item.animation_data.action=new

retime(rig,"Stuck Needle | operator",old_time)
for obj in (body,
            *(o for o in bpy.data.collections["Plant Operator"].objects if "eyebrow" in o.name or "eyelashes" in o.name)):
    if obj.type=="MESH" and obj.data.shape_keys:
        retime(obj.data.shape_keys,"Stuck Needle | reaction lids",old_time)
retime(wheel,"Stuck Needle | handwheel",lambda f: old_time(f) if f<265 else 103.)

# Bring the gauge into the existing model's reachable envelope. Its printed details
# are authored in world coordinates, so the children of the needle move with the pivot.
old_dial=v(-.210,-.777,1.518)
delta=dial-old_dial
for obj in list(stage.objects):
    if obj.name.startswith("Gauge") and obj.parent is None:
        obj.location+=delta
needle.animation_data_clear()
needle.rotation_mode="XYZ"
for f,degrees in [(0,57),(131,57),(135,-71),(139,-60),(142,-67),(270,-66),
                  (285,-58),(304,-14),(321,32),(330,33),(345,32),(360,32)]:
    needle.rotation_euler.y=math.radians(degrees)
    needle.keyframe_insert("rotation_euler",index=1,frame=f)
for curve in needle.animation_data.action.fcurves:
    for key in curve.keyframe_points:
        key.handle_left_type="AUTO_CLAMPED"
        key.handle_right_type="AUTO_CLAMPED"

def put(obj):
    stage.objects.link(obj)
    for collection in list(obj.users_collection):
        if collection!=stage:
            collection.objects.unlink(obj)

def cylinder(name,a,b,radius,material,vertices=64):
    delta=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=delta.length,location=(a+b)/2)
    item=bpy.context.object
    put(item)
    item.name=name
    item.rotation_euler=delta.to_track_quat("Z","Y").to_euler()
    item.data.materials.append(material)
    for p in item.data.polygons:
        p.use_smooth=len(p.vertices)==4
    return item

metal=bpy.data.materials["Blacked cast iron"]
green=bpy.data.materials["Machine enamel | muted petrol"]
glass=bpy.data.materials.new("Gauge glass | faint reflection")
glass.use_nodes=True
graph=glass.node_tree
graph.nodes.clear()
output=graph.nodes.new("ShaderNodeOutputMaterial")
transparent=graph.nodes.new("ShaderNodeBsdfTransparent")
sheen=graph.nodes.new("ShaderNodeBsdfGlossy")
sheen.inputs["Roughness"].default_value=.22
mix=graph.nodes.new("ShaderNodeMixShader")
mix.inputs[0].default_value=.032
graph.links.new(transparent.outputs[0],mix.inputs[1])
graph.links.new(sheen.outputs[0],mix.inputs[2])
graph.links.new(mix.outputs[0],output.inputs[0])
glass.surface_render_method="BLENDED"
cylinder("Gauge | glass contact surface",v(dial.x,glass_y-.001,dial.z),v(dial.x,glass_y,dial.z),.097,glass,96)
# The dark rim joins the dial body to the actual glass plane.
profile=[(.109,-.467),(.112,-.464),(.112,glass_y-.002),
         (.109,glass_y+.002),(.097,glass_y+.002),(.096,glass_y-.001),(.096,-.467)]
count=96
vertices=[(dial.x+radius*math.cos(math.tau*i/count),y,dial.z+radius*math.sin(math.tau*i/count))
          for radius,y in profile for i in range(count)]
faces=[]
for band in range(len(profile)):
    following=(band+1)%len(profile)
    for i in range(count):
        j=(i+1)%count
        faces.append((band*count+i,following*count+i,following*count+j,band*count+j))
bezel_mesh=bpy.data.meshes.new("Gauge bezel")
bezel_mesh.from_pydata(vertices,[],faces)
bezel_mesh.update()
bezel=bpy.data.objects.new("Gauge | fitted bezel",bezel_mesh)
stage.objects.link(bezel)
bezel_mesh.materials.append(metal)
for poly in bezel_mesh.polygons:
    poly.use_smooth=True

# Clamp and background give the pipe vibration a fixed point of reference.
pipe_base=dial+v(0,-.035,-.235)
pipe=cylinder("Pulse pipe | vibrating section",pipe_base+v(0,0,-.29),pipe_base+v(0,0,.17),.025,green)
clamp=cylinder("Pipe clamp | fixed",pipe_base+v(0,0,-.039),pipe_base+v(0,0,.025),.039,metal)
for sign in (-1,1):
    bracket=cylinder("Pipe clamp bolt",pipe_base+v(sign*.046,-.014,0),
                     pipe_base+v(sign*.046,.026,0),.010,metal,24)
cylinder("Gauge pipe | backing support",pipe_base+v(-.055,-.225,0),pipe_base+v(-.004,.001,0),.016,metal)
rest_pipe=pipe.location.copy()
for f in range(65,79):
    time=f-67
    kick=math.exp(-max(0,time)*.24)*math.sin(max(0,time)*2.04)
    if f>=77:
        kick*=1-ramp(f,77,79)
    pipe.location=rest_pipe+v(.012*kick,0,.003*kick)
    pipe.keyframe_insert("location",frame=f)
pipe.location=rest_pipe
pipe.keyframe_insert("location",frame=1)
pipe.keyframe_insert("location",frame=79)
pipe.keyframe_insert("location",frame=360)

# The tap uses the actual index fingertip surface rather than a bone endpoint alone.
scene.frame_set(0)
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
mesh=body.evaluated_get(deps)
vg={g.index:g.name for g in body.vertex_groups}
tip_vertices=[mesh.matrix_world @ p.co for p in mesh.data.vertices
              if any(vg.get(w.group)=="finger2-3.R" and w.weight>.55 for w in p.groups)]
rw=bones["wrist.R"]
rig_inverse=rig.matrix_world.inverted()
local_from_world=rig_inverse.to_3x3()
world_from_local=rig.matrix_world.to_3x3()

def basis(forward,across):
    f=forward.normalized()
    z=(across-f*across.dot(f)).normalized()
    return Matrix((f,z.cross(f).normalized(),z)).transposed()

index_direction=(bones["finger2-3.R"].tail-bones["finger2-2.R"].head).normalized()
across=bones["finger2-1.R"].head-bones["finger5-1.R"].head
from_frame=basis(index_direction,across)
tap_direction=v(-.17,-1,.23).normalized()
target_frame=basis(local_from_world @ tap_direction,local_from_world @ v(.7,0,.65))
hand_move=target_frame @ from_frame.inverted()
tap_wrist_rotation=hand_move @ rw.matrix.to_3x3()
old_pivot=rig.matrix_world @ rw.head
tip_candidates=[world_from_local @ (hand_move @ (local_from_world @ (p-old_pivot))) for p in tip_vertices]
tip_offset=min(tip_candidates,key=lambda p:p.y)
touch_wrist=tap_point-tip_offset

def set_orientation(bone, rotation):
    m=rotation.to_quaternion().to_matrix().to_4x4()
    scale=bone.matrix.to_scale()
    for i in range(3):
        for j in range(3):
            m[j][i]*=scale[i]
    m.translation=bone.head
    bone.matrix=m
    bpy.context.view_layer.update()

def aim_bone(bone, source_vector, wanted_vector):
    delta=source_vector.normalized().rotation_difference(wanted_vector.normalized())
    set_orientation(bone,delta.to_matrix() @ bone.matrix.to_3x3())

def solve_arm(side,wrist_world,rot):
    goal=rig_inverse @ wrist_world
    upper=bones[f"upperarm01.{side}"]
    fore=bones[f"lowerarm01.{side}"]
    wrist=bones[f"wrist.{side}"]
    shoulder=upper.head.copy()
    direction=(goal-shoulder).normalized()
    a=(fore.head-shoulder).length
    b=(wrist.head-fore.head).length
    distance=min((goal-shoulder).length,(a+b)*.998)
    lateral=(v(.41 if side=="L" else -.41,.08,-1))
    lateral=(lateral-direction*lateral.dot(direction)).normalized()
    along=(a*a+distance*distance-b*b)/(2*distance)
    elbow=shoulder+direction*along+lateral*math.sqrt(max(a*a-along*along,1e-8))
    aim_bone(upper,fore.head-shoulder,elbow-shoulder)
    aim_bone(fore,wrist.head-fore.head,goal-fore.head)
    set_orientation(wrist,rot)
    return (rig.matrix_world @ wrist.head-wrist_world).length

def key_pose(bone,f,loc=True):
    bone.rotation_mode="QUATERNION"
    bone.keyframe_insert("rotation_quaternion",frame=f,group=bone.name)
    if loc:
        bone.keyframe_insert("location",frame=f,group=bone.name)

def execute_tap():
    errors=[]
    for f in range(110,151):
        scene.frame_set(f)
        # Hold the last few millimetres for a single visible contact frame, then rebound.
        near=ramp(f,113,128)
        strike=ramp(f,128,TAP)
        rebound=ramp(f,TAP,138)
        withdrawal=ramp(f,139,150)
        reach=(1-near)*.149+(1-strike)*.031+rebound*.040+withdrawal*.115
        wrist=touch_wrist+v((1-near)*.085+withdrawal*.044,reach,
                           -(1-near)*.137-withdrawal*.085)
        err=solve_arm("R",wrist,tap_wrist_rotation)
        errors.append((f,err))
        for part in ("upperarm01","lowerarm01","wrist"):
            key_pose(bones[f"{part}.R"],f)
        bend=ramp(f,110,120)
        for digit in (3,4,5):
            for part,angle in ((1,.47),(2,.78),(3,.38)):
                bone=bones[f"finger{digit}-{part}.R"]
                bone.matrix_basis=neutral[bone.name] @ Matrix.Rotation(angle*bend,4,"X")
                key_pose(bone,f)
        thumb=bones["finger1-2.R"]
        thumb.matrix_basis=neutral[thumb.name] @ Matrix.Rotation(.34*bend,4,"X")
        key_pose(thumb,f)
    return errors

tap_error=execute_tap()

# Choreograph a braced torso lean without letting the wheel pull either hand off contact.
# Keep the original wheel-frame wrist transforms and distal finger shapes.
turn_errors=[]
spine_names=("spine05","spine04","spine02")
for f in range(151,265):
    scene.frame_set(f)
    for name in spine_names:
        bones[name].rotation_mode="QUATERNION"
        bones[name].matrix_basis=neutral[name]
    bpy.context.view_layer.update()
    saved={side:(rig.matrix_world @ bones[f"wrist.{side}"].head,
                  bones[f"wrist.{side}"].matrix.to_3x3().copy()) for side in ("L","R")}
    effort=ramp(f,165,197)*(1-.28*ramp(f,247,264))
    load=ramp(f,182,224)
    for name,pitch,twist in (("spine05",.087,.047),("spine04",.064,.029),("spine02",.033,.050)):
        b=bones[name]
        b.rotation_mode="QUATERNION"
        rotation=Matrix.Rotation(pitch*effort,3,"X") @ Matrix.Rotation(-twist*load,3,"Z")
        set_orientation(b,rotation @ b.matrix.to_3x3())
        key_pose(b,f)
    for side,(wrist,orientation) in saved.items():
        err=solve_arm(side,wrist,orientation)
        turn_errors.append((f,side,err))
        for part in ("upperarm01","lowerarm01","wrist"):
            key_pose(bones[f"{part}.{side}"],f)
scene.frame_set(265)
for name in spine_names:
    bones[name].matrix_basis=neutral[name]
    key_pose(bones[name],265)
for curve in rig.animation_data.action.fcurves:
    for point in curve.keyframe_points:
        point.interpolation="LINEAR"

def point_camera(name,position,target,lens):
    camera=bpy.data.objects.get(name)
    if not camera:
        ca=bpy.data.cameras.new(name)
        camera=bpy.data.objects.new(name,ca)
        stage.objects.link(camera)
    camera.animation_data_clear()
    camera.location=position
    camera.rotation_euler=(target-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.type="PERSP"
    camera.data.sensor_fit="VERTICAL"
    camera.data.sensor_height=24
    camera.data.lens=lens
    camera.data.clip_start=.015
    return camera

gcam=point_camera("01 Gauge",dial+v(-.225,.415,.08),dial+v(0,0,-.040),23.)
pcam=point_camera("Pipe insert",pipe_base+v(-.175,.25,.05),pipe_base-v(0,0,.028),43.)
fcam=point_camera("02 Face reaction",v(.296,-.883,1.595),v(.003,-.079,1.593),47.)
bcam=point_camera("Operator braces",v(-1.88,-.84,1.22),v(-.032,-.156,.94),24.)
hcam=point_camera("03 Wheel grip",v(.55,-.765,1.96),wheel.location+v(.0,.014,.054),23.)
for f,offset in ((79,v(0,0,0)),(109,v(-.018,.038,.003))):
    fcam.location=v(.296,-.883,1.595)+offset
    fcam.rotation_euler=(v(.003,-.079,1.593)-fcam.location).to_track_quat("-Z","Y").to_euler()
    fcam.keyframe_insert("location",frame=f)
    fcam.keyframe_insert("rotation_euler",frame=f)

for old in list(scene.timeline_markers):
    scene.timeline_markers.remove(old)
for f,cam,label in [(1,gcam,"Low"),(67,pcam,"Pulse"),(79,fcam,"Reaction"),(110,gcam,"Tap"),
                    (151,bcam,"Brace"),(197,hcam,"Turn"),(265,gcam,"Return to the opening angle")]:
    marker=scene.timeline_markers.new(label,frame=f)
    marker.camera=cam
scene.frame_start=1
scene.frame_end=END
scene.render.fps=24
scene.render.resolution_x=720
scene.render.resolution_y=1280
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGB"
scene.render.filepath="//picture/"
scene.render.use_persistent_data=True
scene["Tap contact frame"]=TAP
scene["Pipe knocks"]=json.dumps(KNOCKS)
scene["Wheel lock frame"]=185
scene["Narration"]="None"
scene["Film duration"]="15 seconds at 24 fps"
scene.frame_set(132)
bpy.context.view_layer.update()

# Report the same physical surfaces and camera projections used in the film.
def eval_hand(side, group):
    ob=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return [ob.matrix_world @ p.co for p in ob.data.vertices
            if any(vg.get(w.group,"").startswith(group) and vg.get(w.group,"").endswith(f".{side}")
                   and w.weight>.30 for w in p.groups)]

for _ in range(3):
    scene.frame_set(TAP)
    bpy.context.view_layer.update()
    adjust=glass_y+.00034-min(p.y for p in eval_hand("R","finger2-3"))
    if abs(adjust)<.00015:
        break
    for f in range(125,141):
        scene.frame_set(f)
        clarity=ramp(f,125,TAP)*(1-ramp(f,TAP,140))
        wrist=bones["wrist.R"]
        rotation=wrist.matrix.to_3x3().copy()
        where=rig.matrix_world @ wrist.head
        solve_arm("R",where+v(0,adjust*clarity,0),rotation)
        for part in ("upperarm01","lowerarm01","wrist"):
            key_pose(bones[f"{part}.R"],f)
scene.frame_set(TAP)
bpy.context.view_layer.update()
near_tip=min(eval_hand("R","finger2-3"),key=lambda p:p.y)
# Polishing the last millimetres of the distal skin contact is local to the tap.
micro=glass_y+.00042-near_tip.y
for f in range(TAP-2,TAP+3):
    scene.frame_set(f)
    wrist=bones["wrist.R"]
    pose=wrist.matrix.copy()
    pose.translation+=local_from_world @ v(0,micro*(1-abs(f-TAP)/3),0)
    wrist.matrix=pose
    bpy.context.view_layer.update()
    key_pose(wrist,f)
scene.frame_set(TAP)
bpy.context.view_layer.update()
near_tip=min(eval_hand("R","finger2-3"),key=lambda p:p.y)
audit={"tap_target":list(tap_point),"closest_tip":list(near_tip),
       "tap_surface_gap_mm":(near_tip.y-glass_y)*1000,
       "tap_xy_offset_mm":math.hypot(near_tip.x-tap_point.x,near_tip.z-tap_point.z)*1000,
       "tap_max_reach_error_mm":max(x[1] for x in tap_error)*1000,
       "turn_max_reach_error_mm":max(x[2] for x in turn_errors)*1000,"samples":{}}
for f in (1,67,79,94,109,110,121,130,132,135,144,150,151,168,185,195,197,217,245,264,265,305,330,360):
    scene.frame_set(f)
    bpy.context.view_layer.update()
    pts={}
    if 110<=f<=150:
        finger=eval_hand("R","finger2-3")
        point=min(finger,key=lambda p:p.y)
        clip=world_to_camera_view(scene,scene.camera,point)
        pts["tap_gap_mm"]=(point.y-glass_y)*1000
        pts["tap_screen"]=list(clip)
    if 151<=f<=264:
        for side in ("L","R"):
            point=rig.matrix_world @ bones[f"wrist.{side}"].head
            pts[f"wrist_{side}"]=list(world_to_camera_view(scene,scene.camera,point))
        foot=rig.matrix_world @ bones["foot.L"].head
        pts["foot_L"]=list(foot)
    pts["camera"]=scene.camera.name
    pts["needle_deg"]=math.degrees(needle.rotation_euler.y)
    audit["samples"][f]=pts
(OUT/"pose-check.json").write_text(json.dumps(audit,indent=2),encoding="utf-8")
print(json.dumps({k:v for k,v in audit.items() if k!="samples"},indent=2),flush=True)
bpy.context.preferences.filepaths.save_version=0
audio=OUT/"the-stuck-needle-foley.wav"
if audio.exists():
    editor=scene.sequence_editor_create()
    clip=editor.sequences.new_sound("Original Foley",str(audio),channel=1,frame_start=1)
    clip.sound.filepath=str(audio)
scene.render.use_sequencer=False
bpy.ops.file.pack_all()
scene.frame_set(94)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"the-stuck-needle.blend"))
