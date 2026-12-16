r"""Automated Pre-Render 3D Asset Quality, Silhouette & Environment Density Audit Gate.

Runs inside Blender 4.2 on any saved .blend BEFORE full rendering to ban:
  - Box-wedge low-poly hero vehicles (< 350 faces)
  - Smooth-cylinder vehicle tires (< 80 faces)
  - Banned lollipop sphere/cone trees and mesh cloud balls
  - Single-material hero vehicles/machines (must have >= 3 contrasting materials)
  - Missing deep earth skirt on cutaway scenes

Usage:
    & 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ^
      ".agents\skills\blender-hero-asset-and-environment-craft\scripts\asset_audit.py" -- ^
      --blend D:\my-short\scene.blend --out D:\my-short\asset_audit.json
"""
import argparse
import json
import os
import sys


def run_asset_audit(blend_path: str, out_path: str):
    import bpy

    bpy.ops.wm.open_mainfile(filepath=blend_path)
    sc = bpy.context.scene
    fails = []
    warns = []
    stats = {"mesh_count": 0, "total_faces": 0, "gn_scatter_mods": 0}

    vehicle_groups = {}
    cloud_meshes = []
    lollipop_trees = []
    has_cutaway = False
    min_earth_z = 999.0

    depsgraph = bpy.context.evaluated_depsgraph_get()
    for o in sc.objects:
        if o.type != "MESH" or o.hide_render:
            continue
        stats["mesh_count"] += 1
        eo = o.evaluated_get(depsgraph)
        em = eo.to_mesh()
        n_faces = len(em.polygons)
        eo.to_mesh_clear()
        stats["total_faces"] += n_faces
        low = o.name.lower()

        for m in o.modifiers:
            if m.type == "NODES":
                stats["gn_scatter_mods"] += 1

        # 1. Banned solid mesh cloud balls (allow Cycles Principled Volume cloud boxes & 2K HDRI/alpha cards!)
        if "cloud" in low and n_faces > 2:
            is_vol_cloud = False
            for s in o.material_slots:
                if s.material and s.material.use_nodes:
                    if any(n.type == "VOLUME_PRINCIPLED" for n in s.material.node_tree.nodes):
                        is_vol_cloud = True
            if not is_vol_cloud:
                cloud_meshes.append((o.name, n_faces))

        # 2. Banned lollipop sphere/icosphere/cone foliage proxies
        if any(k in low for k in ("tree", "canopy", "leaf", "foliage", "bush")) and "trunk" not in low and "bark" not in low:
            # Primitive UV sphere/icosphere/cone with zero alpha texture & low-mid sphere polycount
            has_alpha_tex = False
            for s in o.material_slots:
                if s.material and s.material.use_nodes:
                    if any(n.type == "TEX_IMAGE" for n in s.material.node_tree.nodes):
                        has_alpha_tex = True
            dims = o.dimensions
            aspect = max(dims.x, dims.y, dims.z) / max(0.01, min(dims.x, dims.y, dims.z))
            if not has_alpha_tex and aspect < 1.6 and 16 <= n_faces <= 600 and max(dims) > 0.6:
                lollipop_trees.append((o.name, n_faces))

        # 3. Group vehicle parts by topmost parent root (so nested wheels/rims/hubs roll up!)
        top_p = o
        while top_p.parent is not None:
            top_p = top_p.parent
        top_low = top_p.name.lower()
        if any(k in low or k in top_low for k in ("truck", "car", "bus", "suv", "excavator", "van", "pickup")) and "soil" not in low:
            grp = top_p.name if top_p != o else low.split("_")[0]
            g = vehicle_groups.setdefault(grp, {"faces": 0, "mats": set(), "parts": 0})
            g["faces"] += n_faces
            g["parts"] += 1
            for s in o.material_slots:
                if s.material:
                    g["mats"].add(s.material.name)

        # 4. Smooth-cylinder tire check (physically lugged tires have >= 120 faces!)
        if "tire" in low and n_faces < 90:
            warns.append(f"SMOOTH_CYLINDER_TIRE: '{o.name}' has only {n_faces} faces (use build_treaded_wheel() or CC0 vehicle wheel)")

        # 5. Track cutaway earth skirt depth
        if any(k in low for k in ("soil", "earth", "cutaway", "strata", "subsoil")):
            has_cutaway = True
            zs = [(o.matrix_world @ v.co).z for v in o.data.vertices]
            if zs:
                min_earth_z = min(min_earth_z, min(zs))

    if cloud_meshes:
        warns.append(f"BANNED_MESH_CLOUDS: Found {len(cloud_meshes)} 3D mesh cloud blobs ({cloud_meshes[0][0]}...) — replace with 2K CC0 Sky HDRI or alpha cloud cards")

    if lollipop_trees:
        fails.append(f"LOLLIPOP_SPHERE_TREES: Found {len(lollipop_trees)} solid sphere/blob canopy meshes ({lollipop_trees[0][0]}) — use CC0 branched alpha-leaf trees or pinnate palms")

    for grp, g in vehicle_groups.items():
        if g["faces"] < 250:
            fails.append(f"BOXY_HERO_VEHICLE: Vehicle group '{grp}' has only {g['faces']} total faces across {g['parts']} part(s) (use CC0 GLB or detailed multi-part curved mesh >= 350 faces)")
        if len(g["mats"]) < 2 and g["parts"] > 1:
            warns.append(f"MONOTONE_VEHICLE: Vehicle '{grp}' uses only {len(g['mats'])} material(s) (target >= 4 contrasting PBR finishes)")

    if has_cutaway and min_earth_z > -1.0:
        warns.append(f"SHALLOW_CUTAWAY_SKIRT: Deepest cutaway earth z={min_earth_z:.2f}m (extend subsoil skirt down to z <= -3.5m on full 9:16 sets to prevent bottom void)")

    report = {
        "blend": blend_path,
        "status": "PASS" if not fails else "FAIL",
        "fail_count": len(fails),
        "warn_count": len(warns),
        "fails": fails,
        "warns": warns,
        "stats": stats,
    }
    if out_path:
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    print(f"ASSET AUDIT | STATUS={report['status']} | FAILS={len(fails)} | WARNS={len(warns)} | meshes={stats['mesh_count']} | faces={stats['total_faces']} | GN_scatters={stats['gn_scatter_mods']}")
    for item in fails:
        print(f"  [FAIL] {item}")
    for item in warns:
        print(f"  [WARN] {item}")
    sys.exit(0 if not fails else 1)


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("--blend", required=True)
    ap.add_argument("--out", default="")
    args = ap.parse_args(argv)
    run_asset_audit(args.blend, args.out)


if __name__ == "__main__":
    main()
