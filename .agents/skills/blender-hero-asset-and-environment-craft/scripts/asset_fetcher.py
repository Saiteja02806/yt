r"""Zero-Login 3D Hero Asset Fetcher (Hugging Face codepawl/objaverse-clean-glb + Poly Haven 3D).

Caches the searchable 3,500+ model catalog and downloaded .glb files strictly on:
    D:\assets_library\models\objaverse\
(NEVER C:\!) so Blender builds can search & import sculpted vehicles, appliances,
furniture, tools, trees, and props in seconds with zero login.

CLI Usage:
    python asset_fetcher.py sync-index
    python asset_fetcher.py search "pickup truck" --limit 10
    python asset_fetcher.py search "refrigerator" --max-tris 60000 --limit 8
    python asset_fetcher.py fetch <asset_id> --tier engine
    python asset_fetcher.py ph-search "chair" --limit 8
"""
import argparse
import json
import os
import re
import urllib.parse
import urllib.request

LIB_ROOT = r"D:\assets_library\models"
OBJ_DIR = os.path.join(LIB_ROOT, "objaverse")
INDEX_PATH = os.path.join(OBJ_DIR, "metadata.jsonl")
HF_BASE = "https://huggingface.co/datasets/codepawl/objaverse-clean-glb/resolve/main"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AntigravityAssetKit/2.0"}


def ensure_objaverse_index(force: bool = False) -> str:
    """Download & cache the 9.1 MB metadata.jsonl catalog once to D:\\assets_library\\models\\objaverse\\."""
    os.makedirs(OBJ_DIR, exist_ok=True)
    if not force and os.path.exists(INDEX_PATH) and os.path.getsize(INDEX_PATH) > 1_000_000:
        return INDEX_PATH
    url = f"{HF_BASE}/metadata.jsonl"
    print(f"Downloading Objaverse-Clean catalog (~9.1 MB) to {INDEX_PATH}...", flush=True)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=180) as resp, open(INDEX_PATH, "wb") as f:
        while True:
            chunk = resp.read(131072)
            if not chunk:
                break
            f.write(chunk)
    print(f"Catalog cached: {os.path.getsize(INDEX_PATH) / 1e6:.2f} MB", flush=True)
    return INDEX_PATH


def load_objaverse_catalog() -> list:
    idx_p = ensure_objaverse_index()
    items = []
    with open(idx_p, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                items.append(json.loads(line))
    return items


def search_objaverse(
    query: str,
    limit: int = 10,
    max_tris: int = 120000,
    min_tris: int = 200,
    license_filter: str = "",
    category: str = "",
) -> list:
    """Search cached Objaverse-Clean catalog ranked by relevance + quality_score."""
    items = load_objaverse_catalog()
    tokens = [t.lower() for t in re.findall(r"[a-z0-9]+", query)]
    scored = []
    for it in items:
        tris = int(it.get("triangles", 0) or 0)
        if tris < min_tris or (max_tris and tris > max_tris):
            continue
        lic = (it.get("license") or "").lower()
        if license_filter and license_filter.lower() not in lic:
            continue
        cat = (it.get("category") or "").lower()
        if category and category.lower() not in cat:
            continue
        hay = f"{it.get('title', '')} {it.get('id', '')} {cat}".lower()
        if not all(t in hay for t in tokens):
            continue
        title_low = (it.get("title") or "").lower()
        title_hits = sum(2.5 for t in tokens if t in title_low)
        qscore = float(it.get("quality_score", 0.0) or 0.0)
        likes = int(it.get("likes", 0) or 0)
        rank = title_hits * 10.0 + qscore + min(likes, 1000) * 0.01
        scored.append((rank, it))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [it for _, it in scored[:limit]]


def fetch_objaverse_glb(asset_id: str, tier: str = "engine") -> str:
    """Download a curated .glb by ID into D:\\assets_library\\models\\objaverse\\<id>_<tier>.glb.
    Tiers: 'engine' (studio hero PBR), 'web' (compact ~300KB), 'lod1'/'lod2' (background props)."""
    os.makedirs(OBJ_DIR, exist_ok=True)
    dest = os.path.join(OBJ_DIR, f"{asset_id}_{tier}.glb")
    if os.path.exists(dest) and os.path.getsize(dest) > 1024:
        return dest

    items = load_objaverse_catalog()
    match = next((it for it in items if it.get("id") == asset_id), None)
    if match is None:
        raise RuntimeError(f"Objaverse asset ID not found in catalog: {asset_id}")

    files = match.get("files") or {}
    rel_path = files.get(tier) or files.get("web") or match.get("file_name")
    if not rel_path:
        raise RuntimeError(f"No GLB file path available for {asset_id} (tier={tier})")

    url = f"{HF_BASE}/{urllib.parse.quote(rel_path)}"
    print(f"Downloading {asset_id} ({tier}) -> {dest}...", flush=True)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=180) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(131072)
            if not chunk:
                break
            f.write(chunk)
    print(f"FETCHED GLB: {dest} ({os.path.getsize(dest) / 1024:.1f} KB)", flush=True)
    return dest


def search_polyhaven_models(query: str, limit: int = 10) -> list:
    """Search Poly Haven CC0 3D models catalog (all CC0, zero attribution required)."""
    url = "https://api.polyhaven.com/assets?t=models"
    data = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=25).read())
    tokens = [t.lower() for t in re.findall(r"[a-z0-9]+", query)]
    hits = []
    for slug, meta in data.items():
        hay = f"{slug} {meta.get('name', '')} {' '.join(meta.get('categories', []))} {' '.join(meta.get('tags', []))}".lower()
        if all(t in hay for t in tokens):
            hits.append((meta.get("download_count", 0), slug, meta.get("name", slug), meta.get("categories", [])))
    hits.sort(reverse=True)
    return hits[:limit]


def main():
    ap = argparse.ArgumentParser(description="Zero-Login CC0/CC-BY 3D GLB Asset Fetcher")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_sync = sub.add_parser("sync-index", help="Cache Objaverse-Clean metadata.jsonl to D:")
    p_sync.add_argument("--force", action="store_true")

    p_s = sub.add_parser("search", help="Search Objaverse-Clean curated GLB catalog")
    p_s.add_argument("query")
    p_s.add_argument("--limit", type=int, default=10)
    p_s.add_argument("--max-tris", type=int, default=120000)
    p_s.add_argument("--license", default="", help="Optional filter e.g. CC0")
    p_s.add_argument("--category", default="")

    p_f = sub.add_parser("fetch", help="Download a GLB asset by ID to D:\\assets_library\\models\\objaverse\\")
    p_f.add_argument("asset_id")
    p_f.add_argument("--tier", default="engine", choices=["engine", "web", "lod1", "lod2", "mobile"])

    p_ph = sub.add_parser("ph-search", help="Search Poly Haven CC0 3D models")
    p_ph.add_argument("query")
    p_ph.add_argument("--limit", type=int, default=10)

    args = ap.parse_args()
    if args.cmd == "sync-index":
        ensure_objaverse_index(force=args.force)
    elif args.cmd == "search":
        res = search_objaverse(args.query, limit=args.limit, max_tris=args.max_tris, license_filter=args.license, category=args.category)
        print(f"Found {len(res)} matches for '{args.query}':")
        for r in res:
            kb_w = (r.get("web_bytes") or 0) // 1024
            kb_e = (r.get("engine_bytes") or 0) // 1024
            print(f"  {r['id']:<40} | tris={r.get('triangles',0):>6} | q={r.get('quality_score',0):>4.1f} | {r.get('license',''):<10} | web={kb_w}KB eng={kb_e}KB | {r.get('title','')}")
    elif args.cmd == "fetch":
        p = fetch_objaverse_glb(args.asset_id, tier=args.tier)
        print(f"READY: {p}")
    elif args.cmd == "ph-search":
        for dl, slug, name, cats in search_polyhaven_models(args.query, limit=args.limit):
            print(f"  {slug:<32} | dls={dl:>6} | {name} | {cats}")


if __name__ == "__main__":
    main()
