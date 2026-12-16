"""Export exactly the snapshot the Cycles variant renders into Three.js."""

from pathlib import Path
import struct
import json

import bpy
import numpy as np


folder=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.frame_set(1)


def freeze_body_mask(obj):
    """Freeze the render masks while retaining weights and animated lid shapes."""
    keys=obj.data.shape_keys
    motion=keys.animation_data.action
    motion.use_fake_user=True
    names=[block.name for block in keys.key_blocks if any(
        curve.data_path==block.path_from_id("value") for curve in motion.fcurves)]
    keys.animation_data_clear()
    for part in obj.modifiers:
        if part.type=="ARMATURE":
            part.show_viewport=False
    for name in names:
        keys.key_blocks[name].value=0.0
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(obj.evaluated_get(graph),preserve_all_data_layers=True,depsgraph=graph)
    count=len(mesh.vertices)
    morphs={}
    for name in names:
        a=keys.key_blocks[name]
        a.value=1.
        bpy.context.view_layer.update()
        shape=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        assert len(shape.vertices)==count
        values=np.empty(count*3,dtype=np.float32)
        shape.vertices.foreach_get("co",values)
        morphs[name]=values
        a.value=0.
    obj.data=mesh
    for part in list(obj.modifiers):
        if part.type=="ARMATURE":
            part.show_viewport=True
        else:
            obj.modifiers.remove(part)
    obj.shape_key_add(name="Basis",from_mix=False)
    for name,values in morphs.items():
        obj.shape_key_add(name=name,from_mix=False).data.foreach_set("co",values)
    obj.data.shape_keys.animation_data_create().action=motion
    assert len(obj.vertex_groups)>100 and count<12000
    assert any(v.groups for v in mesh.vertices)
    return {"vertices":count,"morphs":list(morphs)}


body=bpy.data.objects["Plant Operator.body"]
mask=freeze_body_mask(body)
scene.frame_set(1)
pick=[]
for obj in scene.objects:
    obj.select_set(False)
    if obj.type not in {"MESH","ARMATURE","EMPTY","CURVE","FONT"}:
        continue
    if obj.hide_render or obj.hide_get():
        continue
    if obj.type=="MESH" and obj.name.startswith("Plant Operator.high-poly"):
        continue
    obj.select_set(True)
    pick.append(obj.name)
out=folder/"catch.glb"
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB",
    use_selection=True, export_texcoords=True, export_normals=True, export_materials="EXPORT",
    export_yup=True, export_cameras=False, export_lights=False, export_animations=True,
    export_animation_mode="SCENE", export_frame_range=True, export_frame_step=1,
    export_force_sampling=True, export_optimize_animation_size=True,
    export_anim_single_armature=True, export_skins=True, export_morph=True,
    export_apply=False)
with out.open("rb") as f:
    head=f.read(20)
    assert head[:4]==b"glTF"
    json_length,code=struct.unpack_from("<II", head,12)
    assert code==0x4e4f534a
    glb=json.loads(f.read(json_length))
    buffer_chunk=f.read()
fallback=[]
texture_tint={"Polished industrial concrete":[.52,.55,.57,1.0],
              "Flaked enamel with exposed steel":[.61,.63,.67,1.0]}
skin_source=next(record for record in glb["materials"] if record["name"]=="Plant Operator.fingernails")
native_skin_map=skin_source["pbrMetallicRoughness"]["baseColorTexture"]
for record in glb["materials"]:
    name=record["name"]
    pbr=record.setdefault("pbrMetallicRoughness",{})
    if name=="Operator skin | textured":
        # The exported graph selected the portrait projection without its Blender mask.
        pbr["baseColorTexture"]={"index":native_skin_map["index"]}
        pbr["baseColorFactor"]=[.82,.72,.66,1.0]
        record.get("extensions",{}).get("KHR_materials_specular",{})["specularFactor"]=.36
    if name=="Plant Operator.male_casualsuit01":
        record["alphaMode"]="OPAQUE"
        extensions=record.get("extensions",{})
        extensions.pop("KHR_materials_clearcoat",None)
        extensions["KHR_materials_sheen"]={"sheenColorFactor":[.036,.042,.053],
                                          "sheenRoughnessFactor":.69}
    if name in texture_tint and "baseColorTexture" in pbr:
        pbr["baseColorFactor"]=texture_tint[name]
    if "baseColorTexture" in pbr or "baseColorFactor" in pbr:
        continue
    material=bpy.data.materials.get(name)
    if material:
        pbr["baseColorFactor"]=list(material.diffuse_color)
        fallback.append(name)
encoded=json.dumps(glb,ensure_ascii=False,separators=(",",":")).encode("utf-8")
encoded+=b" "*((-len(encoded))%4)
with out.open("wb") as f:
    f.write(struct.pack("<4sIIII",b"glTF",2,20+len(encoded)+len(buffer_chunk),len(encoded),0x4e4f534a))
    f.write(encoded)
    f.write(buffer_chunk)
info={"selected": len(pick), "nodes":len(glb["nodes"]),
      "skins":len(glb["skins"]), "animations":[],
      "materials":len(glb["materials"]), "images":len(glb.get("images",[])),
      "mask":mask,"base_color_fallback":fallback}
for anim in glb.get("animations",[]):
    counts={k:sum(c["target"]["path"]==k for c in anim["channels"])
            for k in ("translation","rotation","scale","weights")}
    info["animations"].append({"name":anim.get("name"),"channels":counts})
assert info["skins"] and info["animations"] and info["animations"][0]["channels"]["rotation"]>25
(folder/"export-info.json").write_text(json.dumps(info,indent=2))
print(info,flush=True)
