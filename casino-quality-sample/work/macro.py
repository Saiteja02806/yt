from pathlib import Path
from math import cos, sin, pi, radians, tau
import os
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.eevee.taa_render_samples = 12
scene.render.resolution_x = 864
scene.render.resolution_y = 1536
scene.render.resolution_percentage = 100
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 220
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 95
scene.render.filepath = str(ROOT/'frame-')
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Studio fill')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.20,.31,.40,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .28

def surface(name, col, roughness, metal=0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*col,1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    return mat,shader

felt, felt_shader = surface('Forest green woven baize', (.022,.15,.098), .90)
nodes,links = felt.node_tree.nodes,felt.node_tree.links
texture = nodes.new('ShaderNodeTexNoise')
texture.inputs['Scale'].default_value=5.5
texture.inputs['Detail'].default_value=3.5
coord = nodes.new('ShaderNodeTexCoord')
links.new(coord.outputs['Object'],texture.inputs['Vector'])
tint=nodes.new('ShaderNodeValToRGB')
tint.color_ramp.elements[0].position=.16
tint.color_ramp.elements[0].color=(.009,.048,.024,1)
tint.color_ramp.elements[1].position=.86
tint.color_ramp.elements[1].color=(.027,.15,.082,1)
links.new(texture.outputs['Fac'],tint.inputs[0])
links.new(tint.outputs[0],felt_shader.inputs['Base Color'])
weave=nodes.new('ShaderNodeTexNoise')
weave.inputs['Scale'].default_value=180
links.new(coord.outputs['Object'],weave.inputs['Vector'])
bump=nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.32
bump.inputs['Distance'].default_value=.015
links.new(weave.outputs['Fac'],bump.inputs['Height'])
links.new(bump.outputs[0],felt_shader.inputs['Normal'])

face, face_shader=surface('Linen card back',(.20,.11,.30),.47)
face_shader.inputs['Specular IOR Level'].default_value=.22
printed=face.node_tree.nodes.new('ShaderNodeTexImage')
printed.image=bpy.data.images.load(str(ROOT/'card.png'))
printed.interpolation='Cubic'
face.node_tree.links.new(printed.outputs['Color'],face_shader.inputs['Base Color'])
layer,_=surface('Cut paper edge',(.69,.57,.43),.79)
layer_dark,_=surface('Fine gaps between cards',(.28,.20,.14),.87)
brass,_=surface('Satin Brass',(.56,.29,.09),.32,.7)
leather,_=surface('Dark oxblood leather',(.10,.027,.020),.55)

def box(name, loc, dims, material, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    obj=bpy.context.object
    obj.name=name
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(material)
    if bevel:
        modifier=obj.modifiers.new('Soft machined edges','BEVEL')
        modifier.width=bevel
        modifier.segments=4
        obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return obj

table=box('Baize table',(0,0,-.1),(28,25,.2),felt,0)
box('Padded table rail',(0,5.47,.12),(24,.56,.26),leather,.08)
box('Brass rail inlay',(0,5.19,.24),(24,.023,.026),brass,.009)

CW,CH=2.36,3.30

def card(name, height):
    r=.10
    perimeter=[]
    for cx,cy,start in [(CW/2-r,CH/2-r,0),(-CW/2+r,CH/2-r,90),(-CW/2+r,-CH/2+r,180),(CW/2-r,-CH/2+r,270)]:
        for step in range(7):
            a=radians(start+step*15)
            perimeter.append((cx+r*cos(a),cy+r*sin(a)))
    n=len(perimeter)
    vertices=[(x,y,z) for z in (0,height) for x,y in perimeter]
    polygons=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    polygons.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],polygons)
    mesh.update()
    mesh.materials.append(layer)
    mesh.materials.append(face)
    mesh.polygons[1].material_index=1
    uv=mesh.uv_layers.new(name='Print placement')
    for loop in mesh.loops:
        x,y,_=vertices[loop.vertex_index]
        uv.data[loop.index].uv=(x/CW+.5,y/CH+.5)
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    return obj

loose=card('The asymmetric card',.013)
pack=card('Card pack',.008)
pack.location=(1.62,3.13,.153)
pack.rotation_euler.z=radians(-24)
for i in range(17):
    clone=bpy.data.objects.new(f'Card in the pack {i+1:02d}',pack.data.copy())
    scene.collection.objects.link(clone)
    clone.location=(1.62+.002*sin(i),3.13,.009*i)
    clone.rotation_euler.z=radians(-24+.16*cos(i))
    clone.data.materials[0]=layer_dark if i%3==0 else layer

def area(name,loc,target,color,power,size):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.color=color
    data.shape='DISK'
    data.size=size
    light=bpy.data.objects.new(name,data)
    scene.collection.objects.link(light)
    light.location=loc
    light.rotation_euler=(Vector(target)-light.location).to_track_quat('-Z','Y').to_euler()

area('Warm chandelier',(-3.3,-.7,5.6),(0,0,0),(1,.78,.55),850,4.1)
area('Cool room bounce',(3,-1.6,3.5),(0,0,0),(.56,.69,1),365,4.5)
area('Edge light',(1.5,3.2,3.7),(0,0,0),(1,.61,.40),350,2.4)

camera_data=bpy.data.cameras.new('Macro lens')
camera=bpy.data.objects.new('Macro camera',camera_data)
scene.collection.objects.link(camera)
scene.camera=camera
camera_data.type='ORTHO'

def mix(a,b,t):
    return a+(b-a)*t

def camera_pose(frame,loc,target,scale):
    camera.location=loc
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera_data.ortho_scale=scale
    camera.keyframe_insert('location',frame=frame)
    camera.keyframe_insert('rotation_euler',frame=frame)
    camera_data.keyframe_insert('ortho_scale',frame=frame)

def position_card(frame, location, angle):
    loose.location=location
    loose.rotation_euler.z=radians(angle)
    loose.keyframe_insert('location',frame=frame)
    loose.keyframe_insert('rotation_euler',frame=frame)

for frame in range(1,221):
    if frame<=72:
        t=(frame-1)/71
        camera_pose(frame,(mix(-3.2,-2.1,t),mix(-4.2,-3.1,t),mix(5.5,6.1,t)),(.22,.40,.04),mix(7.2,6.4,t))
        position_card(frame,(0,0,.002),-8)
    elif frame<=143:
        t=(frame-73)/70
        x=mix(-.015,.035,t)
        camera_pose(frame,(x,-.20,7),(x,-.20,0),mix(4.96,4.73,t))
        position_card(frame,(0,0,.002),0)
    else:
        t=(frame-144)/76
        turn=min(1,max(0,(t-.12)/.68))
        u=turn*turn*(3-2*turn)
        camera_pose(frame,(0,-.08,7),(0,-.08,0),mix(7.80,7.72,t))
        position_card(frame,(0,0,.002),-180*u)

# The pack is outside the comparison shot's frame. Remove it for the overhead views
# so it cannot obscure an edge when the card turns in the space established in shot 1.
for obj in [pack,*(o for o in scene.objects if o.name.startswith('Card in the pack'))]:
    for f,hidden in [(1,False),(72,False),(73,True),(220,True)]:
        obj.hide_render=hidden
        obj.keyframe_insert('hide_render',frame=f)

if os.environ.get('CASINO_STILLS'):
    for frame in (34, 106, 144, 182, 218):
        scene.frame_set(frame)
        scene.render.filepath=str(ROOT/f'preview-{frame:03d}.jpg')
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
