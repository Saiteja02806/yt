"""Diagnose the two hand contact planes on representative delivery frames."""

import bpy
import numpy as np


scene=bpy.context.scene
obj=bpy.data.objects["Plant Operator.body"]
rig=bpy.data.objects["Plant Operator | Pose Rig"]
cart=bpy.data.objects["Trolley | animated chassis"]
names={group.index:group.name for group in obj.vertex_groups}
for frame in (458,478,500,544,565,580,610,660,702,730):
    scene.frame_set(frame)
    body=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    entries=[]
    for side in ("L","R"):
        verts=[body.matrix_world@vertex.co for vertex in body.data.vertices
               if any(names.get(w.group,"").endswith("."+side)
                      and names.get(w.group,"").startswith(("wrist","metacarpal","finger"))
                      and w.weight>.31 for w in vertex.groups)]
        points=np.array(verts)
        cy=cart.location.y-.668
        dz=points[:,2]-1.14
        dx=points[:,0]-np.clip(points[:,0],-.356,.356)
        d2=dz*dz+dx*dx
        radius=.035
        allowed=d2<radius*radius
        intrusion=(points[allowed,1]-cy+np.sqrt(radius*radius-d2[allowed])).max()
        catch=(np.sqrt(d2+(points[:,1]-cy)**2)-radius).min()
        wrist=rig.matrix_world@rig.pose.bones[f"wrist.{side}"].head
        entries.append((side,round(intrusion*1000,1),round(catch*1000,1),round(wrist.y-cy,4),round(wrist.z,4)))
    print(frame,entries,flush=True)
