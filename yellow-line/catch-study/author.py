"""Author the matched five-second catch. Run against the existing Yellow Line blend."""

from bisect import bisect_left
import json
import math
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector
from bpy_extras.object_utils import world_to_camera_view
import numpy as np


ROOT = Path(__file__).resolve().parent
sc = bpy.context.scene
rig = bpy.data.objects["Plant Operator | Pose Rig"]
actor_mesh = bpy.data.objects["Plant Operator.body"]
boots = bpy.data.objects["Black safety boots"]
trolley = bpy.data.objects["Trolley | animated chassis"]
bones = rig.pose.bones
FPS = 24
FRAMES = 120
LEFT_CONTACT, RIGHT_CONTACT = 33, 37
UP = Vector((0, 0, 1))
FACING = math.pi


def ease(x):
    p = max(0., min(1., x))
    return p*p*(3.-2.*p)


def ramp(t, begin, end):
    return ease((t-begin)/(end-begin))


def between(t, keys):
    times = [k[0] for k in keys]
    i = bisect_left(times, t)
    if i == 0:
        return keys[0][1]
    if i == len(times):
        return keys[-1][1]
    a, va = keys[i-1]
    b, vb = keys[i]
    x = ramp(t, a, b)
    return va*(1-x)+vb*x


def moving(t, keys):
    times = [k[0] for k in keys]
    i = bisect_left(times, t)
    if i == 0:
        return keys[0][1]
    if i == len(times):
        return keys[-1][1]
    a, p, v = keys[i-1]
    b, q, w = keys[i]
    u = (t-a)/(b-a)
    return (2*u**3-3*u*u+1)*p+(u**3-2*u*u+u)*v*(b-a)+(-2*u**3+3*u*u)*q+(u**3-u*u)*w*(b-a)


sc.frame_set(565)
bpy.context.view_layer.update()
grip = {s: bones["wrist."+s].matrix.to_quaternion() for s in "LR"}
grip_offset = {s: rig.matrix_world@bones["wrist."+s].head-trolley.matrix_world.translation for s in "LR"}
fingers = [b for b in bones if b.name.startswith("finger")]
grip_fingers = {b.name:b.matrix_basis.to_quaternion() for b in fingers}
sc.frame_set(1)
bpy.context.view_layer.update()
rest = {b.name:b.matrix.copy() for b in bones}
neutral = {b.name:b.matrix_basis.copy() for b in bones}
neutral_trolley_z = trolley.location.z
rig.animation_data_clear()
trolley.animation_data_clear()
if sc.sequence_editor:
    sc.sequence_editor_clear()
for m in list(sc.timeline_markers):
    sc.timeline_markers.remove(m)
for obj in list(sc.objects):
    if obj.type in {"LIGHT","CAMERA"}:
        bpy.data.objects.remove(obj, do_unlink=True)
    elif obj.name.startswith(("Uncleaned silhouette","Sweep","Top access","Front cyan","Sensor housing",
                              "Brush","Three-arm spinning")):
        bpy.data.objects.remove(obj, do_unlink=True)
for obj in sc.objects:
    if obj.type == "MESH" and obj.data.shape_keys:
        obj.data.shape_keys.animation_data_clear()

# Use continuous source takes with a fixed alignment against each original actor heading.
raw = json.loads((ROOT.parent.parent/"stuck-needle/review/motion-source-samples.json").read_text())
ids = {joint:i for i,joint in enumerate(raw["joints"])}
clip = {entry["clip"]:entry for entry in raw["clips"] if "pose_samples" in entry}
first = {"16_33":.40,"81_06":.30}


def source_points(name,t):
    v = clip[name]
    f = t/v["frame_time"]/3.
    a = max(0,min(len(v["pose_samples"])-2,int(f)))
    p = max(0.,min(1.,f-a))
    return {j:Vector(v["pose_samples"][a][1][i]).lerp(Vector(v["pose_samples"][a+1][1][i]),p)
            for j,i in ids.items()}


def coordinate_space(name):
    p = source_points(name,first[name])
    right = p["LeftUpLeg"]-p["RightUpLeg"]
    right.z = 0.
    right.normalize()
    back = UP.cross(right)
    return Matrix((right,back,UP)), p["Hips"].z


spaces = {name:coordinate_space(name) for name in first}


def source(name,t):
    p = source_points(name,t)
    conversion, original_z = spaces[name]
    root = p["Hips"]
    return {k:conversion@(point-root) for k,point in p.items()}, root.z-original_z


def orient(bone, q):
    m = q.to_matrix().to_4x4()
    m.translation = bone.head
    bone.matrix = m


def aim(bone, direction, wanted):
    if direction.length>1e-7 and wanted.length>1e-7:
        orient(bone, direction.normalized().rotation_difference(wanted.normalized()) @ bone.matrix.to_quaternion())


def limb(upper, middle, end, endpoint, bend):
    p = upper.head.copy()
    first = (middle.head-p).length
    second = (end.head-middle.head).length
    axis = (endpoint-p).normalized()
    bend = bend-axis*bend.dot(axis)
    if bend.length<1e-5:
        bend = axis.cross(Vector((1,0,0)))
    bend.normalize()
    length=max(abs(first-second)+.002,min(first+second-.001,(endpoint-p).length))
    t=(first*first+length*length-second*second)/(2*length)
    joint=p+axis*t+bend*math.sqrt(max(0.,first*first-t*t))
    return joint,p+axis*length


def pole(a,b,c,default):
    axis=(c-a).normalized()
    raw_anchor=b-a
    bend=raw_anchor-axis*raw_anchor.dot(axis)
    return bend.normalized() if bend.length>.02 else Vector(default)


CART = [(0.,-1.48,-.85),(.85,-2.235,-.89),(1.333,-2.67,-.82),
        (1.70,-2.875,-.37),(2.12,-3.04,-.48),(2.48,-3.23,-.39),
        (3.10,-3.41,-.18),(3.60,-3.46,0.),(5.,-3.46,0.)]
ROOT_X = [(0.,-.23),(.83,-.17),(1.47,-.12),(1.72,-.155),(2.11,-.237),
          (2.55,-.175),(3.2,-.154),(4.12,-.188),(5.,-.223)]
BODY = [(0.,-4.64,.63),(.56,-4.27,.66),(1.02,-3.99,.48),
        (1.28,-3.811,.61),(1.416,-3.813,-.55),(1.69,-4.028,-.44),
        (2.04,-4.12,-.30),(2.46,-4.33,-.46),(3.05,-4.535,-.10),
        (3.6,-4.562,0.),(4.12,-4.613,-.08),(4.95,-4.664,0.)]

# Left foot yields on contact. The right foot catches the weight in a distinct recovery step.
# Each entry is (takeoff, landing, world x, world y, clearance during swing).
PLANTS = {
    "L": [(0.,0.,-.388,-4.53,0.),(.045,.46,-.363,-4.007,.118),(.95,1.268,-.304,-3.682,.087),
           (1.43,1.80,-.318,-3.941,0.),(2.27,2.62,-.308,-4.405,.084),
           (3.86,4.24,-.335,-4.47,.062)],
    "R": [(0.,0.,-.080,-4.85,0.),(.39,.833,-.029,-4.08,.142),
          (1.76,2.14,.011,-4.594,.185),(2.68,3.11,.034,-4.827,.103),
          (4.35,4.76,-.055,-4.689,.082)]
}


def foot_path(t,side):
    keys=PLANTS[side]
    x,y=keys[0][2:4]
    yaw = -.09 if side=="L" else .11
    for begin,end,nx,ny,lift in keys[1:]:
        if t<begin:
            break
        if t<end:
            p=(t-begin)/(end-begin)
            u=ease(p)
            pos=Vector((x+(nx-x)*u,y+(ny-y)*u,.095+lift*math.sin(math.pi*p)**1.23))
            return pos,yaw+.13*math.sin(math.pi*p),False,lift==0.
        x,y=nx,ny
    return Vector((x,y,.095)),yaw,True,False


legs={s:[bones[k+"."+s] for k in ("upperleg01","lowerleg01","foot")] for s in "LR"}
arms={s:[bones[k+"."+s] for k in ("upperarm01","lowerarm01","wrist")] for s in "LR"}
core=["root","pelvis.L","pelvis.R","spine05","spine04","spine03","spine02","spine01",
      "shoulder01.L","shoulder01.R","neck01","neck02","head","eye.L","eye.R","jaw"]
tracked = list({b.name:b for b in [*(bones[n] for n in core),
                                    *(b for pair in legs.values() for b in pair),
                                    *(b for pair in arms.values() for b in pair),*fingers]}.values())
for b in tracked:
    b.rotation_mode = "QUATERNION"
rig.rotation_mode = "QUATERNION"
rig.rotation_quaternion = Quaternion(UP,FACING)
captures = {}
foot_checks = []
old_quat = {}
ground = Quaternion(UP,FACING)
baked = []


def skin_side(mesh,side,ids_by_group):
    return [v.index for v in mesh.vertices
            if any(g.weight>.31 and ids_by_group.get(g.group,"").endswith("."+side)
                   and ids_by_group[g.group].startswith(("wrist","metacarpal","finger")) for g in v.groups)]


def skin_plane(side, target_y):
    obj=actor_mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
    array=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    obj.data.vertices.foreach_get("co",array)
    m=np.array(obj.matrix_world)
    points=array.reshape(-1,3)[captures[side]]@m[:3,:3].T+m[:3,3]
    d2=(points[:,2]-1.14)**2+(points[:,0]-np.clip(points[:,0],-.356,.356))**2
    mask=d2<.035**2
    if not np.any(mask):
        return 0.
    intrusion=(points[mask,1]-target_y+np.sqrt(.035**2-d2[mask])).max()
    return float(intrusion)


for f in range(1,FRAMES+2):
    t=(f-1)/FPS
    walk, wz = source("16_33", .51+min(1.40,t*1.13))
    push_clock=between(t,[(0.,.34),(.37,.54),(.98,1.00),(1.40,1.40),
                          (1.77,1.98),(2.18,2.44),(2.68,3.14),(3.14,3.51),(5.,4.41)])
    push, pz=source("81_06",push_clock)
    blend=ramp(t,.40,1.31)
    p={k:walk[k].lerp(push[k],blend) for k in walk}
    recovery=ramp(t,3.06,4.62)
    impact=math.exp(-((t-1.65)/.208)**2)
    push_again=math.exp(-((t-2.47)/.33)**2)
    center=Vector((between(t,ROOT_X),moving(t,BODY),
                   .018+(1.-blend)*wz*.63+blend*pz*.74*(1-recovery)-.079*impact-.040*push_again))
    feet={s:foot_path(t,s) for s in "LR"}
    for side,(goal,angle,planted,sliding) in feet.items():
        hip=ground@rest["upperleg01."+side].translation
        stretch=((rest["lowerleg01."+side].translation-rest["upperleg01."+side].translation).length
                 +(rest["foot."+side].translation-rest["lowerleg01."+side].translation).length)-.008
        d=goal-(hip+center)
        cap=math.sqrt(max(.008,stretch*stretch-d.x*d.x-d.y*d.y))
        center.z=min(center.z,goal.z+cap-hip.z)
    rig.location=center
    trolley.location.y=moving(t,CART)
    trolley.location.z=neutral_trolley_z
    for b in tracked:
        b.matrix_basis=neutral[b.name]

    # Apply recorded pelvis, spine, shoulder, knee and elbow relationships before
    # replacing the world anchors needed by this particular rail and floor.
    hip_axis=(p["LeftUpLeg"]-p["RightUpLeg"]).normalized()
    shoulder_axis=(p["LeftArm"]-p["RightArm"]).normalized()
    yaw_hip=math.atan2(hip_axis.y,hip_axis.x)*.56
    yaw_shoulder=math.atan2(shoulder_axis.y,shoulder_axis.x)*.69
    tilt_hip=max(-.20,min(.20,hip_axis.z*.71))
    belt=Quaternion(UP,yaw_hip*(1-.65*recovery)) @ Quaternion(Vector((0,1,0)),-tilt_hip)
    for side in "LR":
        b=bones["pelvis."+side]
        b.matrix_basis=neutral[b.name] @ (rest[b.name].to_quaternion().inverted() @ belt @ rest[b.name].to_quaternion()).to_matrix().to_4x4()
    torso=(p["Neck"]-p["Hips"]).normalized()
    lean=max(-.12,min(.75, math.atan2(-torso.y,torso.z)))
    lean=(lean+.13*impact-.055*push_again)*(1-.80*recovery)
    roll=max(-.32,min(.32,math.atan2(torso.x,torso.z)))+.05*impact-.09*push_again
    for name,part in zip(("spine05","spine04","spine03","spine02","spine01"),(.23,.26,.23,.18,.10)):
        b=bones[name]
        basis=rest[name].to_quaternion()
        rotate=(Quaternion(Vector((1.,0,0)),lean*part)
                @ Quaternion(Vector((0,1.,0)),roll*part)
                @ Quaternion(UP,yaw_shoulder*part))
        b.matrix_basis=neutral[name] @ (basis.inverted() @ rotate @ basis).to_matrix().to_4x4()
    for side,sgn in (("L",1),("R",-1)):
        k="shoulder01."+side
        b=bones[k]
        lifted=.36*(p[("Left" if side=="L" else "Right")+"Arm"].z-.40)+.055*impact
        b.matrix_basis=neutral[k]@Matrix.Rotation(sgn*lifted,4,"Z")
    head_vec=(p["Head"]-p["Neck"]).normalized()
    react=ramp(t,.14,.67)*(1-ramp(t,1.45,1.90))
    lower=ramp(t,1.24,1.68)*(1-ramp(t,2.61,3.39))
    look_away=ramp(t,3.68,4.37)
    for k,pose in (
        ("neck02", Quaternion(Vector((1,0,0)), -.40*lean+.22*lower+.08*head_vec.y)
         @Quaternion(UP,-.18*react+.13*look_away)),
        ("head",Quaternion(Vector((1,0,0)), .11*lower-.08*push_again)
         @Quaternion(UP,-.21*react+.26*look_away)),
    ):
        b=bones[k]
        rot=rest[k].to_quaternion()
        b.matrix_basis=neutral[k] @ (rot.inverted() @ pose @ rot).to_matrix().to_4x4()
    for side in "LR":
        eye=bones["eye."+side]
        ey=rest[eye.name].to_quaternion()
        glance=Quaternion(UP,-.095*react+.12*look_away)@Quaternion(Vector((1,0,0)),.06*lower)
        eye.matrix_basis=neutral[eye.name]@(ey.inverted()@glance@ey).to_matrix().to_4x4()
    jaw=bones["jaw"]
    face=rest["jaw"].to_quaternion()
    jaw_pose=Quaternion(Vector((1,0,0)),.016+.05*impact+.06*push_again+.028*ramp(t,3.39,4.10))
    jaw.matrix_basis=neutral["jaw"]@(face.inverted()@jaw_pose@face).to_matrix().to_4x4()

    hand_amount={
        "L": ramp(t,.59,(LEFT_CONTACT-1)/FPS)*(1-ramp(t,3.80,4.36)),
        "R": ramp(t,.76,(RIGHT_CONTACT-1)/FPS)*(1-ramp(t,4.09,4.74)),
    }
    for finger in fingers:
        side=finger.name[-1]
        if hand_amount[side]>.0001:
            rot=neutral[finger.name].to_quaternion().slerp(grip_fingers[finger.name],hand_amount[side])
            finger.matrix_basis=rot.to_matrix().to_4x4()
    bpy.context.view_layer.update()
    inverse=rig.matrix_world.inverted()
    goals={}
    for side,sgn,label in (("L",1.,"Left"),("R",-1.,"Right")):
        upper,middle,end=legs[side]
        ankle,angle,planted,sliding=feet[side]
        leg_pole=pole(*(p[label+k] for k in ("UpLeg","Leg","Foot")),(.10*sgn,-1.,0.))
        leg_pole=leg_pole.lerp(Vector((.07*sgn,-1.,0.)),.48)
        knee,reach=limb(upper,middle,end,inverse@ankle,leg_pole)
        goals[side]=(reach,angle)
        aim(upper,middle.head-upper.head,knee-upper.head)
    bpy.context.view_layer.update()
    for side,sgn,label in (("L",1.,"Left"),("R",-1.,"Right")):
        upper,middle,end=legs[side]
        reach,angle=goals[side]
        aim(middle,end.head-middle.head,reach-middle.head)
        upper,middle,end=arms[side]
        shoulder,elbow,hand=(p[label+k] for k in ("Arm","ForeArm","Hand"))
        branch=hand-shoulder
        natural=upper.head+Vector((branch.x*.80,branch.y*.99,branch.z*1.02))
        # Allow the last fist to unfold into the target at a separate moment.
        target=Vector((grip_offset[side].x,trolley.location.y+grip_offset[side].y,grip_offset[side].z))
        a=hand_amount[side]
        exact=natural.lerp(inverse@target,a)
        elbow_pole=pole(shoulder,elbow,hand,(.57*sgn,.04,-1))
        elbow_pole=elbow_pole.lerp(Vector((.72*sgn,.06,-1.)),.32+.22*a)
        elbow_target,reach=limb(upper,middle,end,exact,elbow_pole)
        goals[side]=(goals[side],reach,target)
        aim(upper,middle.head-upper.head,elbow_target-upper.head)
    bpy.context.view_layer.update()
    for side in "LR":
        upper,middle,ankle=legs[side]
        (__,angle),reach,_=goals[side]
        orient(ankle,Quaternion(UP,angle)@rest[ankle.name].to_quaternion())
        upper,middle,wrist=arms[side]
        aim(middle,wrist.head-middle.head,reach-middle.head)
    bpy.context.view_layer.update()
    for side in "LR":
        wrist=arms[side][2]
        orient(wrist,wrist.matrix.to_quaternion().slerp(grip[side],hand_amount[side]))
    bpy.context.view_layer.update()
    if not captures:
        vg={g.index:g.name for g in actor_mesh.vertex_groups}
        obj=actor_mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
        captures.update({side:skin_side(obj.data,side,vg) for side in "LR"})
    rail_y=trolley.location.y-.668
    # Surface-level adjustment is applied after final wrist orientation.
    gaps={}
    for side in "LR":
        a=hand_amount[side]
        if a<.985:
            continue
        wrist=arms[side][2]
        intrusion=skin_plane(side,rail_y)
        fix=max(-.018,min(.018,intrusion+.0014))
        if abs(fix)>.00006:
            m=wrist.matrix.copy()
            m.translation+=inverse.to_3x3()@Vector((0.,-fix,0.))
            wrist.matrix=m
            bpy.context.view_layer.update()
        gaps[side]=round(-1000*skin_plane(side,rail_y),3)

    for b in tracked:
        if b.name in old_quat:
            q=b.rotation_quaternion.copy()
            q.make_compatible(old_quat[b.name])
            b.rotation_quaternion=q
        old_quat[b.name]=b.rotation_quaternion.copy()
    baked.append((center.copy(), trolley.location.y,
                  [(b.rotation_quaternion.copy(),b.location.copy()) for b in tracked]))
    foot_checks.append({"frame":f,"actor":list(center),"cart":trolley.location.y,"rail_mm":gaps,
                        "source_clock":round(push_clock,3),
                        "feet":{s:{"world":list(rig.matrix_world@legs[s][2].head),
                                    "target":list(feet[s][0]),"plant":feet[s][2],"slide":feet[s][3]} for s in "LR"}})

for f,(center,y,pose) in enumerate(baked,1):
    rig.location=center
    rig.keyframe_insert("location",frame=f,group="Root travel")
    rig.keyframe_insert("rotation_quaternion",frame=f,group="Root travel")
    trolley.location.y=y
    trolley.keyframe_insert("location",index=1,frame=f)
    for b,(quaternion,location) in zip(tracked,pose):
        b.rotation_quaternion=quaternion
        b.keyframe_insert("rotation_quaternion",frame=f,group=b.name)
        if b.name.startswith("wrist"):
            b.location=location
            b.keyframe_insert("location",frame=f,group=b.name)

rig.animation_data.action.name="Catch | continuous recorded walk and push with shot contact"
for obj in sc.objects:
    if obj.name.startswith("Castor | rolling axle"):
        obj.animation_data_clear()
        for f in range(1,FRAMES+2):
            obj.rotation_euler.x=(-1.48-moving((f-1)/FPS,CART))/.117
            obj.keyframe_insert("rotation_euler",index=0,frame=f)
    elif obj.name.startswith("Loose front chain"):
        idx=int(obj.name.split(".")[-1]) if "." in obj.name else 0
        obj.animation_data_clear()
        for f in range(1,FRAMES+2):
            t=(f-1)/FPS
            pulse=math.exp(-max(0.,t-1.46)*3.7)*ramp(t,1.33,1.51)
            roll=(1-ramp(t,2.95,3.60))*.022
            obj.location=(.302+(pulse*.042+roll)*math.sin(t*16-idx*.36)*idx/10,
                          -.687+(.027*math.sin(t*12.1-idx*.67))*idx/11,.736-idx*.055)
            obj.keyframe_insert("location",frame=f)
            obj.rotation_euler.z=(pulse*.63+roll*3)*math.sin(t*14-idx*.42)*idx/11
            obj.keyframe_insert("rotation_euler",index=2,frame=f)
for obj in sc.objects:
    if obj.type=="MESH" and obj.data.shape_keys:
        for shape in obj.data.shape_keys.key_blocks:
            if not any(word in shape.name.lower() for word in ("blink","eyelid","eyeclosure")):
                continue
            for f in range(1,FRAMES+2):
                t=(f-1)/FPS
                shape.value=max(.76*math.exp(-((t-at)/.064)**2) for at in (.55,1.52,2.39,3.90,4.68))
                shape.keyframe_insert("value",frame=f)

# Tuned directional lighting, with brighter near-side face and deep falloff behind.
lighting=[]


def lamp(name,pos,target,watts,color,kind="AREA",size=1.,angle=.9):
    data=bpy.data.lights.new(name,kind)
    data.energy,data.color=watts,color
    if kind=="AREA":
        data.shape,data.size="DISK",size
    if kind=="SPOT":
        data.spot_size,data.spot_blend=angle,.62
        data.shadow_soft_size=size
    obj=bpy.data.objects.new(name,data)
    sc.collection.objects.link(obj)
    obj.location=pos
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()
    lighting.append(dict(name=name,pos=list(pos),target=list(target),watts=watts,
                         color=list(color),kind=kind,size=size,angle=angle))


lamp("Warm overhead practical",(.63,-3.48,3.06),(-.30,-4.29,.95),415,(1.,.69,.44),"AREA",.90)
lamp("Warm contact shadow",(.03,-3.84,3.03),(-.14,-4.45,.71),250,(1.,.77,.60),"SPOT",.19,1.23)
lamp("Cool side spill",(-2.05,-2.53,2.23),(-.05,-4.35,1.02),98,(.51,.72,1.),"AREA",1.47)
lamp("Small face bounce",(-2.2,-4.06,1.42),(-.02,-4.04,1.51),36,(.89,.77,.67),"AREA",.95)
lamp("Distant golden pool",(.9,-.61,2.88),(1.25,-.71,.85),204,(1.,.55,.28),"SPOT",.10,1.31)
lamp("Steel rim",(.78,-5.63,2.38),(-.08,-4.29,1.32),112,(.40,.66,1.),"AREA",.76)
sc.world.node_tree.nodes.get("Background").inputs["Strength"].default_value=.11

hdr=ROOT.parent.parent/"stuck-needle/asset-study/lighting/industrial_pipe_and_valve_01_2k.exr"
cam_data=bpy.data.cameras.new("Matching cinema camera")
cam=bpy.data.objects.new("Matching cinema camera",cam_data)
sc.collection.objects.link(cam)
sc.camera=cam
cam.rotation_mode="QUATERNION"
cam_data.lens=25.5
cam_data.sensor_fit="VERTICAL"
cam_data.sensor_height=24.
cam_data.clip_start=.055
cam_data.clip_end=55.
cam_data.dof.use_dof=True
cam_data.dof.aperture_fstop=3.6
cam_data.dof.aperture_blades=7
cam_samples=[]
previous=None
for f in range(1,FRAMES+2):
    t=(f-1)/FPS
    center=moving(t,BODY)
    pan=ramp(t,.20,4.65)
    fall=ramp(t,1.24,1.66)
    shake=math.sin((t-1.36)*29)*math.exp(-max(0.,t-1.36)*7.1)*ramp(t,1.33,1.42)
    cam.location=(-3.55+.28*pan,center-.72+.31*pan,1.20-.12*fall+.08*ramp(t,3.25,4.94)+.014*shake)
    target=Vector((-.005,center+.39,.90-.032*fall+.012*shake))
    q=(target-cam.location).to_track_quat("-Z","Y")
    if previous is not None:
        q.make_compatible(previous)
    previous=q.copy()
    cam.rotation_quaternion=q
    cam_data.dof.focus_distance=(Vector((-.15,center+.17,1.21))-cam.location).dot(q@Vector((0,0,-1)))
    cam.keyframe_insert("location",frame=f)
    cam.keyframe_insert("rotation_quaternion",frame=f)
    cam_data.keyframe_insert("dof.focus_distance",frame=f)
    cam_samples.append({"pos":list(cam.location),"target":list(target),"focus":cam_data.dof.focus_distance})

for id in [*sc.objects,cam_data]:
    if id.animation_data and id.animation_data.action:
        for fc in id.animation_data.action.fcurves:
            for point in fc.keyframe_points:
                point.interpolation="LINEAR"

sc.name="The Yellow Line | Five-second catch"
sc.frame_start,sc.frame_end=1,FRAMES
sc.render.fps,sc.render.fps_base=FPS,1.
sc.render.resolution_x,sc.render.resolution_y=576,1024
sc.render.resolution_percentage=100
sc.render.image_settings.file_format="PNG"
sc.render.image_settings.color_mode="RGB"
sc.render.use_sequencer=False
sc.render.use_compositing=False
sc.render.film_transparent=False
sc.render.engine="CYCLES"
sc.cycles.use_denoising=True
sc.cycles.preview_samples=12
sc.cycles.samples=28
sc.cycles.max_bounces=6
sc.view_settings.view_transform="AgX"
sc.view_settings.look="AgX - Medium High Contrast"
sc.view_settings.exposure=-.36
sc.render.use_motion_blur=True
sc.render.motion_blur_shutter=.38
sc.camera=cam

# Check the visual range of the full body in the camera before emitting lossless source data.
for row in foot_checks:
    f=row["frame"]
    sc.frame_set(f)
    head=rig.matrix_world@bones["head"].head
    row["screen_head"]=list(world_to_camera_view(sc,cam,head))
    row["screen_feet"]={s:list(world_to_camera_view(sc,cam,Vector(row["feet"][s]["world"]))) for s in "LR"}
    bootmesh=boots.evaluated_get(bpy.context.evaluated_depsgraph_get())
    row["sole_mm"]=round(1000*min((bootmesh.matrix_world@v.co).z for v in bootmesh.data.vertices),3)
sc.frame_set(1)
sc["Benchmark"]="Continuous CMU 16_33 slow stop and 81_06 heavy push, authored trolley contact and recovery."
sc["Contact frames"]="33 near hand, 37 second hand"
sc["Color reference"]="AgX, Medium High Contrast"
bpy.context.preferences.filepaths.save_version=0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"catch.blend"))
(ROOT/"scene.json").write_text(json.dumps({"fps":FPS,"frames":FRAMES,"width":576,"height":1024,
    "fov":math.degrees(2*math.atan(cam_data.sensor_height/(2*cam_data.lens))),
    "lighting":lighting,"cameras":cam_samples,"hdr":hdr.name},indent=2))
(ROOT/"geometry.json").write_text(json.dumps(foot_checks,indent=2))
print("SAVED FIVE SECOND CATCH", flush=True)
