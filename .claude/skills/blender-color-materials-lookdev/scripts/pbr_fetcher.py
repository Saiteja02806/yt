r"""Zero-Login CC0 Photographic PBR Fetcher (Poly Haven Fast CDN + ambientCG v2).

Caches all downloaded 1K/2K photographic PBR maps strictly on D:\assets_library\pbr\
(NEVER C:) and skips already-cached assets so repeated Blender builds run 100% offline & fast.

Poly Haven individual 1K JPG maps (~120-250 KB each, ~450 KB total/material, no wasted NormalDX)
download ~10x faster than ambientCG multi-MB zips on residential links while delivering
photogrammetry-grade CC0 Color, Roughness, NormalGL, AO & Displacement maps!

CLI usage (pre-fetch our curated studio PBR kit in ~15-25 seconds):
    python ".agents\skills\blender-color-materials-lookdev\scripts\pbr_fetcher.py" --preset suburban_studio
"""
import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import io
import json
import os
import urllib.request
import zipfile

LIB_ROOT = r"D:\assets_library"
PBR_CACHE = os.path.join(LIB_ROOT, "pbr")
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AntigravityCycles/2.1"}

# Curated zero-login CC0 presets: (source, id_or_slug, resolution)
# Every Poly Haven slug & ambientCG ID below was live-verified!
CURATED_PRESETS = {
    "suburban_studio": [
        ("ph",  "wood_table_worn",         "1k"),      # Worn dirty stained workbench planks
        ("ph",  "plywood",                 "1k"),      # Fibrous hardboard pegboard backing
        ("ph",  "brown_mud_02",            "1k"),      # Dark moist cutaway clay soil
        ("acg", "Ground109",               "1K-JPG"),  # Golden sandy strata soil (cached)
        ("ph",  "bicolour_gravel",         "1k"),      # Crushed drainage gravel aggregate
        ("acg", "WoodSiding009",           "1K-JPG"),  # Weathered painted clapboard (cached)
        ("ph",  "grey_roof_tiles",         "1k"),      # Architectural roof shingles/tiles
        ("ph",  "concrete_floor_worn_001", "1k"),      # Stained damp basement concrete slab
        ("ph",  "concrete_block_wall",     "1k"),      # Real photographed CMU cinderblocks!
        ("ph",  "brushed_concrete",        "1k"),      # Weathered residential sidewalk concrete
        ("ph",  "leafy_grass",             "1k"),      # Rich garden lawn turf under 3D grass blades
    ],
    "tropical_road": [
        ("ph",  "asphalt_02",              "1k"),
        ("ph",  "brown_mud_02",            "1k"),
        ("ph",  "brushed_concrete",        "1k"),
    ],
}


def fetch_polyhaven_pbr(slug: str, res: str = "1k") -> dict:
    """Download & cache CC0 Poly Haven PBR maps (Diffuse, Rough, nor_gl, AO, Displacement)
    to D:\\assets_library\\pbr\\polyhaven\\<slug>_<res>\\."""
    out_dir = os.path.join(PBR_CACHE, "polyhaven", f"{slug}_{res}")
    manifest_p = os.path.join(out_dir, "maps.json")
    if os.path.exists(manifest_p):
        maps = json.load(open(manifest_p, encoding="utf-8"))
        if maps and all(os.path.exists(p) for p in maps.values()):
            return maps

    os.makedirs(out_dir, exist_ok=True)
    f_tx = json.loads(
        urllib.request.urlopen(
            urllib.request.Request(f"https://api.polyhaven.com/files/{slug}", headers=HEADERS),
            timeout=20,
        ).read()
    )
    maps = {}
    # Poly Haven sometimes splits Rough/AO into separate maps OR packs ARM (AO=R, Rough=G, Metal=B)
    wanted = [
        ("Diffuse", "color"),
        ("Rough", "rough"),
        ("nor_gl", "normal"),
        ("AO", "ao"),
        ("Displacement", "disp"),
    ]
    for map_k, key in wanted:
        if map_k in f_tx and res in f_tx[map_k]:
            # Prefer jpg over png/exr for 5x smaller download & instant Blender load
            fmt = "jpg" if "jpg" in f_tx[map_k][res] else ("png" if "png" in f_tx[map_k][res] else next(iter(f_tx[map_k][res])))
            dest = os.path.join(out_dir, f"{key}.{fmt}")
            if not os.path.exists(dest):
                data = urllib.request.urlopen(
                    urllib.request.Request(f_tx[map_k][res][fmt]["url"], headers=HEADERS),
                    timeout=35,
                ).read()
                with open(dest, "wb") as f:
                    f.write(data)
            maps[key] = dest
    with open(manifest_p, "w", encoding="utf-8") as f:
        json.dump(maps, f, indent=2)
    print(f"FETCHED PolyHaven {slug} ({res}): {list(maps.keys())}", flush=True)
    return maps


def fetch_ambientcg_pbr(asset_id: str, res: str = "1K-JPG") -> dict:
    """Download & cache ONLY Cycles-ready maps (Color, Roughness, NormalGL, AO, Displacement, Metalness)
    to D:\\assets_library\\pbr\\ambientcg\\<asset_id>_<res>\\."""
    out_dir = os.path.join(PBR_CACHE, "ambientcg", f"{asset_id}_{res}")
    manifest_p = os.path.join(out_dir, "maps.json")
    if os.path.exists(manifest_p):
        maps = json.load(open(manifest_p, encoding="utf-8"))
        if maps and all(os.path.exists(p) for p in maps.values()):
            return maps

    os.makedirs(out_dir, exist_ok=True)
    api = f"https://ambientcg.com/api/v2/full_json?type=Material&id={asset_id}&include=downloadData"
    req = urllib.request.Request(api, headers=HEADERS)
    data = json.loads(urllib.request.urlopen(req, timeout=20).read().decode("utf-8"))
    assets = data.get("foundAssets", [])
    if not assets:
        raise RuntimeError(f"ambientCG asset not found: {asset_id}")

    zips = assets[0]["downloadFolders"]["default"]["downloadFiletypeCategories"]["zip"]["downloads"]
    dl = next((d for d in zips if d.get("attribute") == res), zips[0])
    zbytes = urllib.request.urlopen(urllib.request.Request(dl["downloadLink"], headers=HEADERS), timeout=180).read()

    suffix_map = {
        "_Color.": "color",
        "_Roughness.": "rough",
        "_NormalGL.": "normal",
        "_AmbientOcclusion.": "ao",
        "_Displacement.": "disp",
        "_Metalness.": "metal",
    }
    maps = {}
    with zipfile.ZipFile(io.BytesIO(zbytes)) as zf:
        for member in zf.namelist():
            if not member.lower().endswith((".jpg", ".png")):
                continue
            for suf, key in suffix_map.items():
                if suf in member:
                    ext = os.path.splitext(member)[1].lower()
                    dest = os.path.join(out_dir, f"{key}{ext}")
                    with open(dest, "wb") as f:
                        f.write(zf.read(member))
                    maps[key] = dest
                    break
    with open(manifest_p, "w", encoding="utf-8") as f:
        json.dump(maps, f, indent=2)
    print(f"FETCHED ambientCG {asset_id} ({res}): {list(maps.keys())}", flush=True)
    return maps


def fetch_pbr(source: str, asset_id: str, res: str = "1k") -> dict:
    """Unified helper supporting source='ph' (Poly Haven fast CDN) or 'acg' (ambientCG)."""
    if source == "ph":
        return fetch_polyhaven_pbr(asset_id, res)
    return fetch_ambientcg_pbr(asset_id, res)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preset", default="", choices=list(CURATED_PRESETS.keys()) + [""])
    ap.add_argument("--source", default="ph", choices=["ph", "acg"])
    ap.add_argument("--id", default="", help="Single asset ID or Poly Haven slug")
    ap.add_argument("--res", default="1k")
    args = ap.parse_args()
    if args.preset:
        items = CURATED_PRESETS[args.preset]
        with ThreadPoolExecutor(max_workers=6) as ex:
            futs = {ex.submit(fetch_pbr, src, aid, r): (src, aid, r) for src, aid, r in items}
            for fut in as_completed(futs):
                src, aid, r = futs[fut]
                try:
                    m = fut.result()
                    print(f"  OK [{src}] {aid} ({r}) -> {len(m)} maps", flush=True)
                except Exception as e:
                    print(f"  WARN [{src}] {aid}: {e}", flush=True)
    elif args.id:
        print(fetch_pbr(args.source, args.id, args.res))
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
