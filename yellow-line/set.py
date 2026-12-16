"""Build the corridor, loaded trolley, and sweeper from the source scene."""

import math
from pathlib import Path
import zipfile

import bpy
from mathutils import Vector


HERE = Path(__file__).resolve().parent
KIT = HERE.parent / "stuck-needle" / "asset-study"
scene = bpy.context.scene
actor = bpy.data.collections["Plant Operator"]
old_stage = bpy.data.collections["Valve room"]
for source in list(scene.collection.children):
    if source != actor:
        scene.collection.children.unlink(source)


def collection(name):
    result = bpy.data.collections.new(name)
    scene.collection.children.link(result)
    return result


stage = collection("Corridor 07")
props = collection("Trolley and sweeper")
cameras = collection("Picture")


def put(obj, name, owner):
    obj.name = name
    owner.objects.link(obj)
    for current in list(obj.users_collection):
        if current != owner:
            current.objects.unlink(obj)
    return obj


def material(name, color, rough=.45, metallic=0., texture=0., emission=0.):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.)
        bsdf.inputs["Emission Strength"].default_value = emission
    if texture:
        coords = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 42.
        noise.inputs["Detail"].default_value = 3.5
        links.new(coords.outputs["Object"], noise.inputs["Vector"])
        ramp = nodes.new("ShaderNodeValToRGB")
        low, high = ramp.color_ramp.elements
        low.position, high.position = .24, .76
        low.color = (*(max(0., c*(1.-texture)) for c in color), 1.)
        high.color = (*(min(1., c*(1.+texture)) for c in color), 1.)
        links.new(noise.outputs["Fac"], ramp.inputs[0])
        links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = .19
        bump.inputs["Distance"].default_value = .009
        links.new(noise.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def box(name, pos, size, mat, edge=.02, owner=stage, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = put(bpy.context.object, name, owner)
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if edge:
        bevel = obj.modifiers.new("Machined edges", "BEVEL")
        bevel.width, bevel.segments = edge, 2
        if edge > .008:
            obj.modifiers.new("Corner normals", "WEIGHTED_NORMAL")
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj


def cylinder(name, a, b, r, mat, owner=stage, parent=None, sides=32):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=r, depth=(b-a).length, location=(a+b)/2)
    obj = put(bpy.context.object, name, owner)
    obj.rotation_euler = (b-a).to_track_quat("Z", "Y").to_euler()
    obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4
    obj.parent = parent
    return obj


def empty(name, owner, parent=None):
    obj = bpy.data.objects.new(name, None)
    owner.objects.link(obj)
    obj.parent = parent
    return obj


def torus(name, pos, major, minor, mat, owner=props, parent=None, rotation=(0.,0.,0.)):
    bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=8, location=pos,
                                    major_radius=major, minor_radius=minor, rotation=rotation)
    obj = put(bpy.context.object, name, owner)
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = True
    obj.parent = parent
    return obj


def text(name, value, size, pos, mat, rotation, owner=stage, parent=None):
    font = bpy.data.curves.new(name, "FONT")
    font.body, font.size, font.align_x = value, size, "CENTER"
    font.extrude = .00035
    obj = bpy.data.objects.new(name, font)
    owner.objects.link(obj)
    obj.location, obj.rotation_euler, obj.parent = pos, rotation, parent
    font.materials.append(mat)
    return obj


def add_maps(mat, image_files, repeat):
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    coord = nodes.new("ShaderNodeTexCoord")
    scale = nodes.new("ShaderNodeVectorMath")
    scale.operation = "SCALE"
    scale.inputs["Scale"].default_value = repeat
    links.new(coord.outputs["UV"], scale.inputs[0])
    for role, file in image_files.items():
        item = nodes.new("ShaderNodeTexImage")
        item.image = bpy.data.images.load(str(file), check_existing=True)
        links.new(scale.outputs[0], item.inputs["Vector"])
        if role != "Base Color":
            item.image.colorspace_settings.name = "Non-Color"
        if role == "Normal":
            node = nodes.new("ShaderNodeNormalMap")
            node.inputs["Strength"].default_value = .38
            links.new(item.outputs["Color"], node.inputs["Color"])
            links.new(node.outputs[0], shader.inputs[role])
        elif role == "Base Color":
            node = nodes.new("ShaderNodeMixRGB")
            node.blend_type = "MULTIPLY"
            node.inputs[0].default_value = .8
            node.inputs[2].default_value = (.28,.31,.33,1.)
            links.new(item.outputs["Color"], node.inputs[1])
            links.new(node.outputs[0], shader.inputs[role])
        else:
            links.new(item.outputs["Color"], shader.inputs[role])


concrete = material("Polished industrial concrete", (.12,.14,.15), .66)
local_maps = HERE / "maps"
local_maps.mkdir(exist_ok=True)
with zipfile.ZipFile(KIT / "materials/Concrete034_1K-JPG.zip") as bundle:
    concrete_files = {}
    for target, suffix in (("Base Color","Color"),("Roughness","Roughness"),("Normal","NormalGL")):
        basename = f"Concrete034_1K-JPG_{suffix}.jpg"
        path = local_maps / basename
        if not path.exists():
            path.write_bytes(bundle.read(basename))
        concrete_files[target] = path
add_maps(concrete, concrete_files, 2.5)
rust = material("Flaked enamel with exposed steel", (.26,.14,.06), .48, .31)
rust_folder = KIT / "materials/rusty-painted-metal/textures"
add_maps(rust, {
    "Base Color": rust_folder / "rusty_painted_metal_diff_2k.jpg",
    "Roughness": rust_folder / "rusty_painted_metal_rough_2k.exr",
    "Normal": rust_folder / "rusty_painted_metal_nor_gl_2k.exr",
}, 1.0)

yellow = material("Aisle marking | faded ochre", (.61,.355,.041), .62, texture=.62)
paint = material("Sage grey powdercoat", (.076,.133,.142), .47, .26, .38)
rib = material("Bridge steel", (.045,.063,.068), .46, .5, .34)
beam = material("Painted overhead steel", (.066,.087,.093), .49, .39, .36)
plaster = material("Old wall panels", (.18,.203,.176), .73, texture=.5)
rubber = material("Tyre rubber", (.022,.025,.026), .63, texture=.27)
silver = material("Machined zinc", (.27,.30,.30), .37, .72, .21)
jade = material("Trolley | oxidized aqua steel", (.083,.23,.25), .48, .54, .47)
wood = material("Weathered shipping panels", (.185,.12,.066), .73, texture=.66)
chalk = material("Worn lettering", (.66,.59,.37), .65, texture=.32)
white = material("Sweeper | warm enamel", (.49,.53,.47), .33, .39, .18)
visor = material("Sweeper | smoked sensor strip", (.014,.026,.031), .25, .6)
cyan = material("Sweeper | status lamp", (.022,.56,.76), .28, emission=3.)
light_warm = material("Worklight lenses", (.89,.63,.34), .31, emission=4.)
light_cool = material("Blue-white fluorescent lenses", (.38,.67,.78), .32, emission=3.)
dirty = material("Oil and dust in the protected boot print", (.049,.044,.035), .88, texture=.58)

# Floor segments keep the concrete map at a consistent physical scale.
for n in range(-3, 4):
    y = n * 4.8
    box("Poured concrete slab", (0,y,-.118), (11.,4.798,.236), concrete, .004)
    if n < 3:
        box("Hairline slab joint", (0,y+2.4,-.0004), (7.,.004,.001), rib, 0)
for x in (-1.75, .25, 1.73):
    box("Aisle stripe", (x,1.75,.0017), (.086 if x == .25 else .027,23.6,.0021), yellow, .001)
for y in (-8.5,-6.8,8.6,10.8):
    for x in (-1.51,1.48):
        b = box("Safety hatch stripe", (x,y,.002), (.05,.37,.002), yellow, .001)
        b.rotation_euler.z = .55

# The right wall is visible in the profile catches. The near side is open to the camera.
for y in (-9.,-6.,-3.,0.,3.,6.,9.,12.):
    box("Deep ribbed service wall", (2.07,y,1.86), (.21,2.985,3.77), plaster, .018)
    box("Steel wall skirt", (1.94,y,.43), (.135,2.97,.84), paint)
    box("Portal post", (1.84,y-1.48,1.77), (.32,.29,3.55), beam, .031)
    box("Post shoe", (1.83,y-1.48,.12), (.40,.37,.24), rib)
    box("Portal crossbar", (.12,y-1.48,3.52), (3.77,.29,.33), beam)
    box("Hanging fixture", (.18,y-.45,3.18), (.38,.94,.13), rib)
    box("Fixture diffuser", (.18,y-.45,3.108), (.30,.78,.019),
        light_warm if int(y)%2==0 else light_cool, .006)
    for z, radius in ((1.12,.043),(1.34,.029),(2.65,.085)):
        cylinder("Aisle service pipe", (1.84,y-1.5,z),(1.84,y+1.5,z),radius,
                 paint if radius > .04 else silver,sides=20)
        cylinder("Pipe collar", (1.84,y-.07,z),(1.84,y+.07,z),radius*1.30, rib,sides=20)
for y in (-7.2,1.3,7.4):
    box("Heavy recessed access cabinet", (1.85,y,1.75), (.25,1.08,1.10), rust, .03)
    box("Cabinet identification plate", (1.705,y,1.88), (.008,.54,.18), rib, .005)
    text("Corridor bay number", "07",.13,(1.698,y,1.83),chalk,(math.pi/2,0,-math.pi/2))
box("End wall concrete", (0,13.40,1.8), (5,.20,3.6), plaster)
box("Recessed freight door", (0,13.24,1.38), (2.09,.11,2.75), paint)
box("Freight door central seam", (0,13.177,1.35), (.018,.010,2.65), rib, .002)
text("Workshop door signage", "SERVICE  /  07", .155, (0,13.172,2.22), chalk,(math.pi/2,0,math.pi))
box("Distant service light", (.98,13.13,2.55), (.14,.048,.061), light_warm)
for obj in old_stage.objects:
    if obj.name.startswith("Cast pipe") and obj.type=="MESH":
        copy = obj.copy()
        copy.animation_data_clear()
        stage.objects.link(copy)
        copy.location.x = 1.91
        copy.location.y = -3.15 + obj.location.x*.40

powerbox = KIT/"models/power-box/power_box_01_1k.blend"
with bpy.data.libraries.load(str(powerbox), link=False) as (data_from, data_to):
    data_to.objects = data_from.objects
for obj in data_to.objects:
    if obj is not None and obj.type == "MESH":
        obj.animation_data_clear()
        stage.objects.link(obj)
        obj.rotation_euler.z -= math.pi/2
        obj.location = (1.71,4.35,1.62)

trolley = empty("Trolley | animated chassis", props)
box("Trolley deck", (0,0,.289), (.82,1.41,.125), jade,.037,props,trolley)
box("Deck nonslip top", (0,0,.36), (.73,1.31,.021), rust,.007,props,trolley)
for x in (-.295,.295):
    for y in (-.47,.47):
        box("Swivel castor fork", (x,y,.212), (.156,.106,.123), silver, .018,props,trolley)
for z in (.772,1.14):
    cylinder("Trolley front crossbar", (-.356,-.668,z),(.356,-.668,z),.035,jade,props,trolley)
for x in (-.351,.351):
    cylinder("Trolley front upright", (x,-.668,.34),(x,-.668,1.14),.036,jade,props,trolley)
    cylinder("Trolley rear upright", (x,.646,.34),(x,.646,.84),.032,jade,props,trolley)
cylinder("Trolley rear rail", (-.356,.646,.84),(.356,.646,.84),.031,jade,props,trolley)

wheels = []
for x in (-.309,.309):
    for y in (-.48,.48):
        pivot = empty("Castor | rolling axle", props,trolley)
        pivot.location=(x,y,.117)
        wheels.append(pivot)
        cylinder("Rubber castor", (-.055,0,0),(.055,0,0),.117,rubber,props,pivot)
        cylinder("Rim insert", (-.057,0,0),(.057,0,0),.072,silver,props,pivot)
        cylinder("Rim hub", (-.063,0,0),(.063,0,0),.031,rib,props,pivot)
        for i in range(6):
            angle = math.tau*i/6
            a, b = -.065, .065
            off_y, off_z = .047*math.cos(angle), .047*math.sin(angle)
            cylinder("Hub bolt", (a,off_y,off_z),(b,off_y,off_z),.008,silver,props,pivot,sides=8)
        for dy in (-.04,0,.04):
            torus("Tyre shoulder", (dy,0,0),.109,.006,rubber,props,pivot,(0,math.pi/2,0))

for deck in range(2):
    z = .38 + deck*.363
    for y in (-.28,.29):
        box("Crate | fitted wooden shell", (.004,y,z+.171), (.626,.525,.335), wood,.025,props,trolley)
        for dx in (-.23,.23):
            box("Crate | vertical edge strip", (dx,y-.264,z+.17), (.061,.017,.302), rust,.009,props,trolley)
        for zs in (.037,.171,.302):
            for sign in (-1,1):
                box("Crate | steel band", (.004,y+sign*.266,z+zs), (.623,.015,.025), rib,.005,props,trolley)
    text("Transfer stencil", "B-07", .092,(.0,-.546,z+.108),chalk,(math.pi/2,0,0),props,trolley)

chain = []
for index in range(11):
    link = torus("Loose front chain", (0,0,0),.032,.008,silver,props,trolley,
                 (math.pi/2,index%2*math.pi/2,0))
    link.scale.x = 1.27
    chain.append(link)

robot = empty("Sweeper | chassis", props)
cylinder("Sweeper bumper", (0,0,.050),(0,0,.139),.246,rubber,props,robot,56)
cylinder("Sweeper body", (0,0,.104),(0,0,.225),.230,white,props,robot,56)
cylinder("Sweeper cap rim", (0,0,.220),(0,0,.247),.199,paint,props,robot,56)
cylinder("Top access disk", (0,0,.245),(0,0,.257),.176,white,props,robot,56)
torus("Sweeper seam", (0,0,.224),.208,.006,paint,props,robot)
box("Sensor housing", (0,-.216,.176), (.237,.062,.075),visor,.026,props,robot)
for x in (-.067,.067):
    cylinder("Front cyan position light", (x,-.238,.176),(x,-.254,.176),.013,cyan,props,robot,20)
box("Sweeper service badge", (0,-.023,.259), (.12,.067,.007),paint,.006,props,robot)
text("Sweeper label", "07", .034,(0,-.036,.263),chalk,(0,0,0),props,robot)
for x in (-.173,.173):
    cylinder("Sweeper recessed drive wheel", (x-.033,0,.048),(x+.033,0,.048),.048,rubber,props,robot)
brushes = []
for x in (-.125,.125):
    brush = empty("Three-arm spinning floor brush", props,robot)
    brush.location = (x,-.169,.025)
    brushes.append(brush)
    for i in range(3):
        angle=math.tau*i/3
        direction=Vector((math.cos(angle),math.sin(angle),-.13))
        cylinder("Brush arm", (0,0,0),.11*direction,.012,paint,props,brush,12)
        for bristle in range(7):
            pos = .055+bristle*.010
            cylinder("Brush bristle", pos*direction,(pos+.018)*direction+Vector((0,0,-.011)),
                     .0026,chalk,props,brush,6)

def boot_print(center):
    outline = [( -.051,-.095),(-.058,-.060),(-.048,-.021),(-.043,.025),
               (-.052,.089),(-.043,.133),(-.012,.156),(.026,.155),(.051,.134),
               (.062,.095),(.051,.055),(.039,.011),(.041,-.045),(.045,-.084),(.026,-.108),(-.018,-.110)]
    verts = [(center[0]+x,center[1]+y,.0034) for x,y in outline]
    mesh=bpy.data.meshes.new("Boot print perimeter")
    mesh.from_pydata(verts,[],[tuple(range(len(verts)))])
    mesh.update()
    obj=bpy.data.objects.new("Uncleaned silhouette | boot reveal",mesh)
    stage.objects.link(obj)
    mesh.materials.append(dirty)
    return obj


world = bpy.data.worlds.new("Industrial practical reflections")
world.use_nodes=True
nodes=world.node_tree.nodes
environment=nodes.new("ShaderNodeTexEnvironment")
environment.image=bpy.data.images.load(str(KIT/"lighting/industrial_pipe_and_valve_01_2k.exr"))
world.node_tree.links.new(environment.outputs[0],nodes.get("Background").inputs["Color"])
nodes.get("Background").inputs["Strength"].default_value=.37
scene.world=world


def light(name, location, target, energy, color, size, height=None):
    data=bpy.data.lights.new(name,"AREA")
    data.energy,data.color,data.size=energy,color,size
    if height is not None:
        data.shape,data.size_y="RECTANGLE",height
    obj=bpy.data.objects.new(name,data)
    cameras.objects.link(obj)
    obj.location=location
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()
    return obj


for index,y in enumerate((-7.7,-4.9,-1.95,1.,3.95,6.9,9.85)):
    overhead=light("Overhead light pool",(.6,y,3.05),(0,y+.52,.2),208,
                   (1.,.72,.49) if index%2==0 else (.63,.83,1.),1.17,.61)
    overhead.data.use_shadow=index in (1,2,4,5)
    if hasattr(overhead.data,"use_shadow_jitter"):
        overhead.data.use_shadow_jitter=False
for y in (-6.4,-3.15,.25,3.8,7.1,10.2):
    edge=light("Cool skylight edge",(1.56,y,2.65),(0,y-.54,.75),86,(.39,.67,1.),.85,1.5)
    edge.data.use_shadow=False
light("Operator reaction soft key",(-2.8,.9,2.08),(-1.04,2.,1.35),149,(1.,.76,.62),1.58)
light("Catch face fill",(-3.1,-4.45,2.32),(-.19,-3.65,1.11),211,(.75,.87,1.),2.22)
light("End wall spill",(.8,11.9,2.25),(0,9.2,.75),530,(1.,.45,.22),1.11)
