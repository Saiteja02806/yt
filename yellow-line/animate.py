"""Author a standalone 40-second portrait Blender sequence and its shot probes."""

import bisect
import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector


HERE = Path(__file__).resolve().parent
exec(compile((HERE / "set.py").read_text(encoding="utf-8"), str(HERE / "set.py"), "exec"),
     globals())
FPS = 24
COUNT = 40 * FPS
Z = Vector((0, 0, 1))
scene.name = "The Yellow Line"
rig = bpy.data.objects["Plant Operator | Pose Rig"]
bones = rig.pose.bones


def limit(x):
    return min(1., max(0., x))


def smooth(t, a, b):
    x = limit((t-a)/(b-a))
    return x*x*(3-2*x)


def mix(a, b, x):
    return (1-x)*a+x*b


def timeline(t, sequence):
    """Cubic path with explicit velocity in metres per second at each handoff."""
    i=bisect.bisect_right(sequence, (t, float("inf"), float("inf")))
    if i==0:
        return sequence[0][1]
    if i==len(sequence):
        return sequence[-1][1]
    a,v0,m0=sequence[i-1]
    b,v1,m1=sequence[i]
    s=(t-a)/(b-a)
    return ((2*s**3-3*s*s+1)*v0+(s**3-2*s*s+s)*m0*(b-a)
            +(-2*s**3+3*s*s)*v1+(s**3-s*s)*m1*(b-a))


TROLLEY = [(0.,8.40,0.),(1.63,8.40,0.),(4.,8.05,-.23),(7.4,6.96,-.40),
           (10.3,5.53,-.53),(14.5,3.18,-.62),(17.65,1.00,-.72),
           (19.04,-.05,-.72),(20.20,-.63,-.39),(21.38,-1.24,-.54),
           (23.40,-2.28,-.45),(26.,-3.28,-.34),(28.70,-4.00,-.15),(30.25,-4.17,0.)]
WALK = [(0.,6.80,0.),(4.05,6.80,-.62),(4.75,6.36,-.72),(5.70,5.69,-.59),
        (6.25,5.40,-.32),(7.15,5.27,0.),(10.20,5.27,0.),
        (10.90,4.52,-1.75),(12.0,2.44,-1.96),(13.20,.19,-1.79),
        (14.10,-.98,-.81),(15.04,-1.34,0.),(18.61,-1.34,0.)]
SIDE = [(0.,-1.07,0.),(13.1,-1.07,0.),(14.10,-.95,.24),(15.02,-.51,.37),
        (16.15,-.19,0.)]
CATCH=19.04


def cart_at(t):
    return timeline(t,TROLLEY)


def actor_at(t):
    x=timeline(t,SIDE)-.185*smooth(t,31.85,34.65)-.075*smooth(t,37.98,39.30)
    settle=smooth(t,18.60,CATCH)
    y=mix(timeline(t,WALK),cart_at(t)-1.13,settle)-.095*smooth(t,38.01,39.30)
    return Vector((x,y,0.))


def actor_turn(t):
    look=smooth(t,6.04,7.14)
    reset=smooth(t,9.73,10.64)
    pivot=smooth(t,14.18,16.14)
    return -.72*look*(1-reset)+math.pi*pivot


def robot_at(t):
    y=timeline(t,[(0.,-6.14,.31),(2.10,-5.65,.15),(4.75,-5.42,.046),
                  (9.50,-5.36,0.),(13.80,-5.35,0.),(16.50,-5.18,.07),
                  (19.30,-5.09,0.),(20.50,-5.09,0.),(24.0,-5.21,-.038),
                  (28.1,-5.40,0.),(31.3,-5.45,0.),(32.25,-5.45,0.)])
    x=.25+.101*smooth(t,27.72,29.85)
    yaw=math.pi*(1-smooth(t,19.25,22.45))
    yaw+=math.pi*smooth(t,31.15,33.48)
    if t>=32.25:
        # Pad the clean radius for the boot and leave space under the loaded deck.
        p=smooth(t,32.25,37.32)
        x+=.033*math.sin(math.pi*p)
        y=-5.45+.326*p
        exit=smooth(t,37.32,39.68)
        x+=.71*exit
        y-=.16*exit
        yaw=mix(yaw,1.64,exit)
    return Vector((x,y,0.)),yaw


scene.frame_set(1)
bpy.context.view_layer.update()
snap={b.name:b.matrix_basis.copy() for b in bones}
rest={b.name:b.matrix.copy() for b in bones}
rig_rest=rig.location.copy()
rig.animation_data_clear()
if scene.sequence_editor:
    scene.sequence_editor_clear()

source=json.loads((HERE.parent/"stuck-needle/review/motion-source-samples.json").read_text())
raw_clips={row["clip"]:row for row in source["clips"] if "pose_samples" in row}
raw_joints={name:index for index,name in enumerate(source["joints"])}
for clip in raw_clips.values():
    clip["seconds"]=[entry[0]*clip["frame_time"] for entry in clip["pose_samples"]]


def sample(clip_id,t):
    clip=raw_clips[clip_id]
    seconds=clip["seconds"]
    b=min(len(seconds)-1,max(1,bisect.bisect_left(seconds,t)))
    a=b-1
    amount=limit((t-seconds[a])/(seconds[b]-seconds[a]))
    p=[Vector(p0).lerp(Vector(p1),amount)
       for p0,p1 in zip(clip["pose_samples"][a][1],clip["pose_samples"][b][1])]
    center=p[raw_joints["Hips"]]
    across=p[raw_joints["LeftUpLeg"]]-p[raw_joints["RightUpLeg"]]
    across.z=0.
    across.normalize()
    facing=across.cross(Z)
    joints={}
    for j in ("Head","LeftHand","RightHand","LeftFoot","RightFoot"):
        relative=p[raw_joints[j]]-center
        joints[j]=Vector((relative.dot(across),-relative.dot(facing),relative.z))
    return center.z,joints


def rotate2(vec,yaw):
    return Matrix.Rotation(yaw,3,"Z") @ Vector(vec)


def make_plant(t,side,section, duration=.45, offset=0.):
    pos=actor_at(t+offset)
    yaw=actor_turn(t)
    if section=="turn":
        off=(.177 if side=="L" else -.177, -.070 if side=="L" else .115, .095)
    else:
        off=(.153 if side=="L" else -.153, -.048, .095)
    return t, pos+rotate2(off,yaw), yaw, duration, section


def brake_plant(t,side,offset):
    y=cart_at(t)-1.13+offset
    x=-.365 if side=="L" else -.015
    return t,Vector((x,y,.095)),math.pi,.66,"brace"


plant={
    "L":[make_plant(t,"L","walk",.63,.29) for t in (.0,3.73,4.63,5.76,6.74)]
        +[make_plant(t,"L","run",.48,.115) for t in (10.32,10.91,11.54,12.18,12.82,13.46,14.08)]
        +[make_plant(t,"L","turn",.62,.07) for t in (14.73,15.80,17.94)],
    "R":[make_plant(t,"R","walk",.63,.29) for t in (.0,4.07,5.20,6.32,7.16)]
        +[make_plant(t,"R","run",.46,.115) for t in (10.60,11.23,11.87,12.50,13.13,13.76,14.37)]
        +[make_plant(t,"R","turn",.63,.07) for t in (15.22,16.06,18.29)],
}
for side,schedule in {
    "L":[(19.10,-.18),(20.99,-.20),(22.34,-.21),(23.73,-.21),(25.23,-.23),
         (27.15,-.19),(29.14,-.16),(30.11,-.22)],
    "R":[(19.91,-.21),(21.62,-.22),(23.04,-.22),(24.49,-.24),(26.06,-.24),
         (28.12,-.22),(29.73,-.10),(30.18,.04)],
}.items():
    plant[side]+=[brake_plant(t,side,offset) for t,offset in schedule]

# Mark the held contact phase and leave both feet stationary until the overhead reveal.
plant["R"][-1]=(30.18,Vector((.016,-5.37,.095)),math.pi,.66,"brace")
plant["R"].append((39.02,Vector((-.205,-5.71,.095)),math.pi,.66,"exit"))


def foot_at(t,side):
    steps=plant[side]
    i=bisect.bisect_right([step[0] for step in steps], t)-1
    if i<0:
        return steps[0][1].copy(),steps[0][2],True
    last,pos,yaw,ratio,move=steps[i]
    if i==len(steps)-1:
        return pos.copy(),yaw,True
    following,end,end_yaw,_,next_move=steps[i+1]
    if move=="brace" and next_move=="exit":
        lift=38.10
    else:
        duration=following-last
        lift=last+(duration*ratio if duration<1.22 else duration-(.47 if next_move=="brace" else .32))
    if t<=lift:
        if side=="L" and i>=1 and abs(last-19.10)<.01:
            return pos+Vector((0.,-.255*smooth(t,19.21,19.79),0.)),yaw,t<=19.21 or t>=19.79
        return pos.copy(),yaw,True
    p=limit((t-lift)/(following-lift))
    s=p*p*(3-2*p)
    if side=="L" and abs(last-19.10)<.01:
        pos=pos+Vector((0.,-.255,0.))
    target=pos.lerp(end,s)
    rise={"run":.178,"walk":.084,"turn":.108,"brace":.059,"exit":.126}[next_move]
    target.z+=rise*math.sin(math.pi*p)**1.24
    return target,mix(yaw,end_yaw,s),False


def set_rotation(bone, rotation):
    pose=rotation.to_4x4()
    pose.translation=bone.head
    bone.matrix=pose


def aim(bone, direction, target):
    q=direction.normalized().rotation_difference(target.normalized())
    set_rotation(bone,(q@bone.matrix.to_quaternion()).to_matrix())


def split(upper, middle, end, goal, pole):
    point=upper.head.copy()
    axis=goal-point
    a=(middle.head-point).length
    b=(end.head-middle.head).length
    length=min(a+b-.00025,max(abs(a-b)+.002,axis.length))
    d=axis.normalized()
    pole=(pole-d*pole.dot(d)).normalized()
    portion=(a*a-b*b+length*length)/(2*length)
    elbow=point+portion*d+pole*math.sqrt(max(0.,a*a-portion*portion))
    return elbow,point+d*length


def basis(direction, across):
    d=direction.normalized()
    x=(across-d*across.dot(d)).normalized()
    return Matrix((d,x.cross(d),x)).transposed()


feet={}
hands={}
for side in ("L","R"):
    rest_hand=bones[f"wrist.{side}"]
    sample_direction=(bones[f"finger2-3.{side}"].tail-bones[f"finger2-1.{side}"].head)
    sample_across=(bones[f"finger2-1.{side}"].head-bones[f"finger5-1.{side}"].head)
    palm=basis(sample_direction,sample_across)
    grip=basis(Vector((0.,-.37,.93)),Vector((1. if side=="L" else -1.,0.,0.)))
    feet[side]=rest[f"foot.{side}"].to_quaternion()
    hands[side]=(grip @ palm.inverted() @ rest[f"wrist.{side}"].to_3x3()).to_quaternion()

legs={side:[bones[f"{part}.{side}"] for part in ("upperleg01","lowerleg01","foot")] for side in ("L","R")}
arms={side:[bones[f"{part}.{side}"] for part in ("upperarm01","lowerarm01","wrist")] for side in ("L","R")}
spines=["spine05","spine04","spine03","spine02","neck02","head"]
digits=[bones[f"finger{digit}-{joint}.{side}"] for side in ("L","R")
        for digit in (2,3,4,5) for joint in (1,2,3)]
tracked=[bone for sides in (legs,arms) for chain_bones in sides.values() for bone in chain_bones]
tracked += [bones[name] for name in spines] + digits
for b in tracked:
    b.rotation_mode="QUATERNION"
hip_lengths={
    side:(rest[f"lowerleg01.{side}"].translation-rest[f"upperleg01.{side}"].translation).length
         +(rest[f"foot.{side}"].translation-rest[f"lowerleg01.{side}"].translation).length
    for side in ("L","R")
}
tracks={b.name:[] for b in tracked}
locations={b.name:[] for b in tracked}
root_locations=[]
root_yaws=[]
cart_positions=[]
robot_positions=[]
robot_angles=[]
pose_audit=[]

for f in range(1,COUNT+1):
    t=(f-1)/FPS
    ycart=cart_at(t)
    yaw=actor_turn(t)
    location=actor_at(t)
    walk=smooth(t,3.30,4.12)*(1-smooth(t,6.27,7.16))
    running=smooth(t,10.14,10.78)*(1-smooth(t,13.65,14.81))
    look=smooth(t,5.50,6.38)*(1-smooth(t,9.54,10.64))
    grip=smooth(t,18.24,CATCH)*(1-smooth(t,31.10,32.95))
    capture=smooth(t,18.17,19.08)*(1-smooth(t,29.87,31.05))
    raw_push=sample("81_06",mix(.76,2.65,smooth(t,18.07,21.70)))
    stride_time=.12+((t-10.55)% .635)*(.61/.635)
    raw_run=sample("16_08",stride_time)
    raw_walk=sample("16_33",.15+(t-4.)%1.19)
    if t>=5.68:
        raw_walk=sample("16_33",mix(1.23,2.36,smooth(t,5.68,7.19)))
    breath=.0028*math.sin(2.40*t)
    location.z=(rig_rest.z-.009-walk*.022+walk*(raw_walk[0]-.978)*.38
                +running*(-.050+(raw_run[0]-.943)*.68)
                +capture*(-.041+min(0.,raw_push[0]-.918)*.91)
                -.028*math.exp(-((t-19.44)/.32)**2)+breath)
    ankle_targets={side:foot_at(t,side) for side in ("L","R")}
    # World-space plants have priority over the recorded pelvis height.
    for side,(ankle,_,__) in ankle_targets.items():
        hip=rotate2(rest[f"upperleg01.{side}"].translation,yaw)
        delta=ankle-(hip+location)
        available=hip_lengths[side]-.008
        reach=math.sqrt(max(.025,available*available-delta.x*delta.x-delta.y*delta.y))
        location.z=min(location.z,ankle.z+reach-hip.z)
    rig.location=location
    rig.rotation_mode="XYZ"
    rig.rotation_euler=(0.,0.,yaw)
    for b in tracked:
        b.matrix_basis=snap[b.name]
    lean_push=limit(-raw_push[1]["Head"].y/.325)
    lean=.075*walk+.215*running+capture*(.15+.27*lean_push)
    pitch=(.36,.30,.20,.14)
    for name,weight in zip(spines[:4],pitch):
        b=bones[name]
        angle=lean*weight
        twist=.046*running*math.sin(math.tau*stride_time/.61)*weight
        b.matrix_basis=snap[name] @ Matrix.Rotation(angle,4,"X") @ Matrix.Rotation(twist,4,"Y")
    b=bones["neck02"]
    b.matrix_basis=snap[b.name] @ Matrix.Rotation(
        -.26*lean+(.14*smooth(t,29.62,31.10)-.12*smooth(t,34.50,36.0)),4,"X")
    b=bones["head"]
    # World yaw around the standing head translated into its historical rig axes.
    rest_space=rest["head"].to_quaternion().inverted() @ Z
    b.matrix_basis=snap[b.name] @ Matrix.Rotation(-.96*look+.13*grip,4,rest_space)
    for finger in digits:
        falloff={"1":.16,"2":.42,"3":.19}[finger.name.split("-")[1][0]]
        curl=.16+.44*grip+.10*running
        finger.matrix_basis=snap[finger.name] @ Matrix.Rotation(curl*falloff,4,"X")
    bpy.context.view_layer.update()
    inverse=rig.matrix_world.inverted()
    leg_solutions={}
    arm_goals={}
    wanted_feet={}
    for side,sign in (("L",1.),("R",-1.)):
        ankle,foot_yaw,grounded=ankle_targets[side]
        upper,middle,end=legs[side]
        knee,reach=split(upper,middle,end,inverse@ankle,Vector((.08*sign,-1.,.07)))
        leg_solutions[side]=(knee,reach,foot_yaw)
        wanted_feet[side]=(ankle,grounded)
        aim(upper,middle.head-upper.head,knee-upper.head)
    bpy.context.view_layer.update()

    for side,sign in (("L",1.),("R",-1.)):
        knee,reach,foot_yaw=leg_solutions[side]
        upper,middle,end=legs[side]
        aim(middle,end.head-middle.head,reach-middle.head)
        upper,middle,end=arms[side]
        label="LeftHand" if side=="L" else "RightHand"
        sw=mix(raw_walk[1][label].y,raw_run[1][label].y,running)
        sw_z=mix(raw_walk[1][label].z,raw_run[1][label].z,running)
        natural=Vector((sign*(.266+.062*running),-.079+sw*(.9*walk+1.4*running),
                        .937+(.15+sw_z)*running+.025*walk))
        # Fit the evaluated skin to the near side of the 35 mm rail.
        rail=Vector((-.302 if side=="L" else .104, ycart-.7908,1.076))
        goal=natural.lerp(inverse@rail,grip)
        elbow,reach=split(upper,middle,end,goal,Vector((sign*.35,.105,-1.)))
        arm_goals[side]=(elbow,reach,grip,rail)
        aim(upper,middle.head-upper.head,elbow-upper.head)
    bpy.context.view_layer.update()

    for side in ("L","R"):
        upper,middle,foot=legs[side]
        _,_,angle=leg_solutions[side]
        set_rotation(foot,Matrix.Rotation(angle-yaw,3,"Z")@feet[side].to_matrix())
        upper,middle,wrist=arms[side]
        _,reach,amount,rail=arm_goals[side]
        aim(middle,wrist.head-middle.head,reach-middle.head)
    bpy.context.view_layer.update()

    for side in ("L","R"):
        upper,middle,wrist=arms[side]
        rotation=wrist.matrix.to_quaternion().slerp(hands[side],grip)
        set_rotation(wrist,rotation.to_matrix())
    bpy.context.view_layer.update()

    for bone in tracked:
        tracks[bone.name].append(tuple(bone.rotation_quaternion))
        locations[bone.name].append(tuple(bone.location))
    root_locations.append(tuple(location))
    root_yaws.append(yaw)
    cart_positions.append(ycart)
    rpos,ryaw=robot_at(t)
    robot_positions.append(tuple(rpos))
    robot_angles.append(ryaw)
    frame_check={"frame":f,"cart_y":ycart,"grip_weight":grip}
    for side in ("L","R"):
        foot_world=rig.matrix_world @ bones[f"foot.{side}"].head
        frame_check["foot_"+side]=list(foot_world)
        frame_check["foot_goal_"+side]=list(wanted_feet[side][0])
        frame_check["planted_"+side]=wanted_feet[side][1]
        frame_check["grip_mm_"+side]=1000*((rig.matrix_world@bones[f"wrist.{side}"].head)-arm_goals[side][3]).length
    pose_audit.append(frame_check)
    if f%240==0:
        print("POSE",f,flush=True)


def action(obj,name):
    result=bpy.data.actions.new(name)
    obj.animation_data_create().action=result
    return result


def curve(result,path,index,values,group=""):
    fcurve=result.fcurves.new(path,index=index,action_group=group)
    fcurve.keyframe_points.add(len(values))
    coords=[x for f,value in enumerate(values,1) for x in (f,value)]
    fcurve.keyframe_points.foreach_set("co",coords)
    for p in fcurve.keyframe_points:
        p.interpolation="LINEAR"
    fcurve.update()


armature_action=action(rig,"Operator | recorded walk, run and heavy push with fitted contacts")
for index,component in enumerate(zip(*root_locations)):
    curve(armature_action,"location",index,component,"Heading")
curve(armature_action,"rotation_euler",2,root_yaws,"Heading")
for b in tracked:
    prefix=b.path_from_id()
    for index,component in enumerate(zip(*tracks[b.name])):
        curve(armature_action,prefix+".rotation_quaternion",index,component,b.name)
    for index,component in enumerate(zip(*locations[b.name])):
        if max(component)-min(component)>1e-5:
            curve(armature_action,prefix+".location",index,component,b.name)

# Reuse the original blink shapes when present, with an independent blink clock.
for obj in actor.objects:
    if obj.type!="MESH" or not obj.data.shape_keys or not obj.data.shape_keys.animation_data:
        continue
    keys=obj.data.shape_keys
    source_face=keys.animation_data.action
    if not source_face:
        continue
    dst=action(keys,"Quiet reaction and effort")
    for tr in source_face.fcurves:
        values=[]
        for f in range(1,COUNT+1):
            t=(f-1)/FPS
            blink=max(math.exp(-((t-offset)/.072)**2) for offset in (4.76,7.14,16.9,26.9,33.63,36.36))
            base=tr.evaluate(1)
            maximum=max(tr.evaluate(x) for x in (1,79,81,85,91,94,101,108,183,199,244))
            maximum=max(t.co.y for t in tr.keyframe_points) if maximum<=base else maximum
            values.append(mix(base,maximum,blink))
        curve(dst,tr.data_path,tr.array_index,values)

trolley_action=action(trolley,"Trolley | release, acceleration, contact and deceleration")
curve(trolley_action,"location",1,cart_positions)
for wheel in wheels:
    dst=action(wheel,"Rolling distance divided by wheel radius")
    curve(dst,"rotation_euler",0,[(8.4-y)/.117 for y in cart_positions])
for index,link in enumerate(chain):
    dst=action(link,"Chain inertia and body vibration")
    vals=[]
    rads=[]
    for f in range(1,COUNT+1):
        t=(f-1)/FPS
        vel=max(0.,(cart_at(t-.016)-cart_at(t+.016))/.032)
        bump=math.exp(-((t-CATCH)/.27)**2)
        level=vel*.044+.068*bump
        shape=index/len(chain)
        pulse=math.sin(t*(12+vel*8)+index*.89)*shape*level
        vals.append((.302+pulse,-.693+shape*(vel*.122+.038*bump)+.015*shape*math.sin(t*14-index*.54),
                     .736-index*.055+.045*shape*vel))
        rads.append(.20*vel+math.sin(t*13+index*.5)*shape*level*2.5)
    for i,component in enumerate(zip(*vals)):
        curve(dst,"location",i,component)
    curve(dst,"rotation_euler",2,rads)

bot_action=action(robot,"Sweeper | patrol and boot detour")
for i,component in enumerate(zip(*robot_positions)):
    curve(bot_action,"location",i,component)
curve(bot_action,"rotation_euler",2,robot_angles)
for i,spinner in enumerate(brushes):
    dst=action(spinner,"Continuous sweep")
    curve(dst,"rotation_euler",2,[(1 if i==0 else -1)*f*.48 for f in range(COUNT)])

footprint=boot_print((.022,-5.357))
dust=action(footprint,"Uncleaned floor revealed by the step")
curve(dust,"hide_render",0,[int(f<839) for f in range(1,COUNT+1)])


def camera(name,lens):
    data=bpy.data.cameras.new(name)
    data.lens=lens
    data.sensor_fit="VERTICAL"
    data.sensor_height=24
    data.clip_start=.022
    data.clip_end=70.
    obj=bpy.data.objects.new(name,data)
    cameras.objects.link(obj)
    obj.rotation_mode="QUATERNION"
    return obj


SHOTS=[
    (0., "A clean line", 27.),
    (1.67, "A wheel moves", 27.),
    (4.00, "He hears it", 30.),
    (7.50, "One aisle, two paths", 19.5),
    (10.25, "Run alongside", 22.),
    (14.63, "The sweeper turns", 27.),
    (17.71, "Catch in profile", 21.),
    (22.58, "Both hands hold", 29.),
    (25.00, "A step under load", 23.),
    (27.20, "The stop", 24.),
    (31.50, "The obstacle", 26.),
    (35.00, "What the brush missed", 41.),
]


def frame(t):
    return 1+round(t*FPS)


def view(index,t):
    pos=actor_at(t)
    yp=pos.y
    yc=cart_at(t)
    bot,_=robot_at(t)
    yb=bot.y
    if index==0:
        p=(-.62,yb+.86,.32)
        target=(.23,yb+.03,.103)
    elif index==1:
        y=8.40+(.65*(yc-8.40))
        p=(-1.12,y-.98,.332)
        target=(-.302,yc-.47,.133)
    elif index==2:
        p=(-2.58,yp-1.50+.37*smooth(t,4.,7.47),1.47)
        target=(-1.04,yp-.02,1.285)
    elif index==3:
        a=smooth(t,7.50,10.23)
        p=(-2.48-.12*a,-10.83+.22*a,2.43)
        target=(.08,-2.64,.42)
    elif index==4:
        a=smooth(t,10.25,14.60)
        p=(-2.52-.18*a,yp-2.75+.21*a,1.32)
        target=(-.74,yp+.42,.91)
    elif index==5:
        a=smooth(t,14.63,17.68)
        p=(.89-.13*a,yb-.80+.17*a,.34)
        target=(.26,yb+.037,.121)
    elif index==6:
        p=(-3.15,yp+.05,1.17)
        target=(.01,yp+.51,.85)
    elif index==7:
        p=(-1.29,yc-.99,1.69)
        target=(-.073,yc-.694,1.095)
    elif index==8:
        p=(-1.13,yp-.59,.38)
        target=(-.10,yp+.13,.215)
    elif index==9:
        a=smooth(t,27.20,31.46)
        p=(-2.84+.23*a,yp-.22-.17*a,1.29)
        target=(.03,yp+.64,.822)
    elif index==10:
        p=(-.79,yb-.72,.30)
        target=(.08,yb+.12,.130)
    else:
        a=smooth(t,35.,39.95)
        center=.158-.107*a
        p=(center,-5.251,2.21-.22*a)
        target=(center,-5.252,0.)
    return Vector(p),Vector(target)


for old in list(scene.timeline_markers):
    scene.timeline_markers.remove(old)
made=[]
for i,(start,name,lens) in enumerate(SHOTS):
    cam=camera(f"{i+1:02d} | {name}",lens)
    made.append(cam)
    cam_action=action(cam,name)
    marker=scene.timeline_markers.new(name,frame=frame(start))
    marker.camera=cam
    previous=None
    for f in range(frame(start),frame(SHOTS[i+1][0]) if i+1<len(SHOTS) else COUNT+1):
        t=(f-1)/FPS
        p,target=view(i,t)
        if i==11:
            # Explicit roll keeps the axis and boot readable in a vertical frame.
            forward=(target-p).normalized()
            up=Vector((0.,1.,0.))
            right=forward.cross(up).normalized()
            rotation=Matrix((right,up,-forward)).transposed().to_quaternion()
        else:
            rotation=(target-p).to_track_quat("-Z","Y")
        if previous is not None:
            rotation.make_compatible(previous)
        previous=rotation.copy()
        cam.location=p
        cam.rotation_quaternion=rotation
        cam.keyframe_insert("location",frame=f)
        cam.keyframe_insert("rotation_quaternion",frame=f)
    for fcurve in cam_action.fcurves:
        for key in fcurve.keyframe_points:
            key.interpolation="LINEAR"

tone=scene.view_settings
tone.view_transform="AgX"
tone.look="AgX - Medium High Contrast"
tone.exposure=.28
scene.frame_start,scene.frame_end=1,COUNT
scene.render.fps=FPS
scene.render.fps_base=1.
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples=16
scene.render.resolution_x,scene.render.resolution_y=720,1280
scene.render.resolution_percentage=100
scene.render.use_persistent_data=True
scene.render.use_sequencer=False
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGB"
scene.render.filepath="//picture/"
scene["Source motion"]="CMU 16_33 slow stop, 16_08 run and stop, 81_06 heavy push"
scene["Physical contact frame"]=frame(CATCH)
scene["Fictional industrial short"]="40 seconds, no dialogue"

audio=HERE/"the-yellow-line-foley.wav"
if audio.exists():
    sequence=scene.sequence_editor_create()
    sequence.sequences.new_sound("Dialogue-free original sound mix",str(audio),channel=1,frame_start=1)
checks=HERE/"review"
checks.mkdir(exist_ok=True)
(checks/"author-pose.json").write_text(json.dumps(pose_audit),encoding="utf-8")

scene.camera=made[0]
scene.frame_set(1)
bpy.context.view_layer.update()
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"the-yellow-line.blend"))
