#!/usr/bin/env python3
"""
POOYANFP VIDEO STUDIO — NEON MULTI-SOURCE 4K/HD STOCK & ARCHIVE FETCHER (v1.0)
Zero-dependency Python 3 CLI giving Gemini/Neon instant access to high-grade HD/4K royalty-free
video clips across 6 sources — NOT just blurry 1950s archive.org reels!

Supported Video Sources (all commercial-safe free licenses):
  1. pixabay  (4K/1080p cinematic stock — uses PIXABAY_API_KEY from private Drive NEON_STOCK_KEYS.json)
  2. pexels   (4K/1080p cinematic stock — uses PEXELS_API_KEY from private Drive NEON_STOCK_KEYS.json)
  3. coverr   (1080p/4K cinematic stock — NO API KEY NEEDED, excludes AI/premium)
  4. mixkit   (1080p cinematic stock — NO API KEY NEEDED)
  5. nasa     (4K/1080p space/science/aircraft — NO API KEY NEEDED, Public Domain)
  6. commons  (Wikimedia Commons HD/archival video — NO API KEY NEEDED)
  7. archive  (Internet Archive curated PD/CC historical newsreels & FedFlix — NO API KEY NEEDED)

Usage:
  # Automatically searches ALL 7 sources together by default!
  python3 publisher/neon_stock_fetcher.py search "washington dc government building" \
      --keys-json NEON_STOCK_KEYS.json --per 4

  # Search AND download top N crisp 16:9 HD/4K MP4s straight into a folder:
  python3 publisher/neon_stock_fetcher.py download "dark office files night" \
      --keys-json NEON_STOCK_KEYS.json --count 4 --out-dir ./stock_clips
"""

import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"


def http_get(url, headers=None, timeout=25):
    h = {"User-Agent": UA}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def load_keys(keys_json=None, env_file=None):
    keys = {
        "PIXABAY_API_KEY": os.environ.get("PIXABAY_API_KEY", "").strip(),
        "PEXELS_API_KEY": os.environ.get("PEXELS_API_KEY", "").strip(),
    }
    if keys_json and os.path.exists(keys_json):
        data = json.load(open(keys_json, "r", encoding="utf-8"))
        for k in list(keys.keys()):
            if data.get(k):
                keys[k] = str(data[k]).strip()
    if env_file and os.path.exists(env_file):
        for line in open(env_file, "r", encoding="utf-8", errors="ignore"):
            m = re.match(r'^\s*(PIXABAY_API_KEY|PEXELS_API_KEY)\s*=\s*"?([^"#\s]+)"?', line)
            if m and not keys[m.group(1)]:
                keys[m.group(1)] = m.group(2).strip()
    return keys


def slugify(s):
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s.lower()))


def search_pixabay(query, key, per=8):
    if not key:
        return []
    qs = urllib.parse.urlencode({"key": key, "q": query, "per_page": max(3, min(per, 50)), "safesearch": "true"})
    data = json.loads(http_get(f"https://pixabay.com/api/videos/?{qs}").decode("utf-8"))
    out = []
    for h in data.get("hits", []):
        v = h.get("videos", {})
        best = v.get("large") if (v.get("large") or {}).get("url") else (v.get("medium") or v.get("small") or {})
        url = best.get("url", "")
        if not url:
            continue
        out.append({
            "source": "pixabay",
            "id": str(h.get("id")),
            "title": h.get("tags", f"pixabay_{h.get('id')}"),
            "w": int(best.get("width", 0) or 0),
            "h": int(best.get("height", 0) or 0),
            "dur": float(h.get("duration", 0) or 0),
            "url": url,
            "page": h.get("pageURL", ""),
            "license": "Pixabay Free License",
        })
    return out[:per]


def search_pexels(query, key, per=8):
    if not key:
        return []
    qs = urllib.parse.urlencode({"query": query, "per_page": max(1, min(per, 40)), "orientation": "landscape"})
    data = json.loads(http_get(f"https://api.pexels.com/videos/search?{qs}", headers={"Authorization": key}).decode("utf-8"))
    out = []
    for v in data.get("videos", []):
        files = [f for f in v.get("video_files", []) if "mp4" in str(f.get("file_type", ""))]
        files.sort(key=lambda f: int(f.get("width", 0) or 0) * int(f.get("height", 0) or 0), reverse=True)
        hd = [f for f in files if int(f.get("width", 0) or 0) <= 3840 and int(f.get("width", 0) or 0) >= 1280]
        pick = hd[0] if hd else (files[0] if files else None)
        if not pick or not pick.get("link"):
            continue
        out.append({
            "source": "pexels",
            "id": str(v.get("id")),
            "title": re.sub(r"-\d+/?$", "", v.get("url", "").rstrip("/").split("/")[-1]).replace("-", " "),
            "w": int(pick.get("width", 0) or 0),
            "h": int(pick.get("height", 0) or 0),
            "dur": float(v.get("duration", 0) or 0),
            "url": pick["link"],
            "page": v.get("url", ""),
            "license": "Pexels Free License",
        })
    return out[:per]


def search_coverr(query, per=8):
    qs = urllib.parse.urlencode({"q": query})
    html = http_get(f"https://coverr.co/s?{qs}").decode("utf-8", errors="ignore")
    out = []
    seen = set()
    for m in re.finditer(r'"baseFilename":"([^"]+)"', html):
        base = m.group(1)
        if base in seen or re.match(r"^(coverr-temp-|ai-generation|user-ai)", base, re.I):
            continue
        i0 = html.rfind('{"id":', 0, m.start())
        i1 = html.find('"allSlugs"', m.start())
        if i0 < 0 or i1 < 0 or (i1 - i0) > 9000:
            continue
        rec = html[i0:i1]
        if '"isPremium":true' in rec or '"isAiGenerated":true' in rec or '"urls":{"mp4"' not in rec:
            continue
        mp4_m = re.search(r'"mp4":"([^"]+)"', rec)
        if not mp4_m:
            continue
        mp4 = mp4_m.group(1).replace("\\u0026", "&")
        title_m = re.search(r'"title":"([^"]*)"', rec)
        w_m = re.search(r'"maxWidth":(\d+)', rec)
        h_m = re.search(r'"maxHeight":(\d+)', rec)
        d_m = re.search(r'"duration":"?([0-9.]+)"?', rec)
        seen.add(base)
        out.append({
            "source": "coverr",
            "id": base,
            "title": title_m.group(1) if title_m else base,
            "w": int(w_m.group(1)) if w_m else 1920,
            "h": int(h_m.group(1)) if h_m else 1080,
            "dur": float(d_m.group(1)) if d_m else 0.0,
            "url": mp4,
            "page": f"https://coverr.co/videos/{base}",
            "license": "Coverr Free License",
        })
        if len(out) >= per:
            break
    return out


def search_mixkit(query, per=8):
    sl = slugify(query)
    html = http_get(f"https://mixkit.co/free-stock-video/discover/{sl}/").decode("utf-8", errors="ignore")
    parts = html.split('data-item-grid--video-player-item-id-value="')[1:]
    out = []
    seen = set()
    for p in parts:
        m = re.match(r"^(\d+)", p)
        if not m:
            continue
        vid_id = m.group(1)
        if vid_id in seen:
            continue
        seen.add(vid_id)
        t_m = re.search(r'overlay-video-title">([\s\S]*?)<', p) or re.search(r'alt="([^"]+)"', p)
        title = re.sub(r"\s+", " ", (t_m.group(1) if t_m else f"mixkit_{vid_id}")).strip()
        out.append({
            "source": "mixkit",
            "id": vid_id,
            "title": title,
            "w": 1920,
            "h": 1080,
            "dur": 0.0,
            "url": f"https://assets.mixkit.co/videos/{vid_id}/{vid_id}-1080.mp4",
            "page": f"https://mixkit.co/free-stock-video/discover/{sl}/",
            "license": "Mixkit Free License",
        })
        if len(out) >= per:
            break
    return out


def search_nasa(query, per=6):
    qs = urllib.parse.urlencode({"q": query, "media_type": "video", "page_size": per})
    data = json.loads(http_get(f"https://images-api.nasa.gov/search?{qs}").decode("utf-8"))
    out = []
    for item in data.get("collection", {}).get("items", [])[:per]:
        d = (item.get("data") or [{}])[0]
        href = item.get("href")
        if not href:
            continue
        try:
            assets = json.loads(http_get(href, timeout=15).decode("utf-8"))
            mp4s = [u.replace("http://", "https://") for u in assets if u.lower().endswith(".mp4")]
            pick = next((u for u in mp4s if "~orig" in u or "~large" in u or "~medium" in u), mp4s[0] if mp4s else "")
            if not pick:
                continue
            out.append({
                "source": "nasa",
                "id": str(d.get("nasa_id", "")),
                "title": d.get("title", ""),
                "w": 1920,
                "h": 1080,
                "dur": 0.0,
                "url": pick,
                "page": f"https://images.nasa.gov/details/{d.get('nasa_id', '')}",
                "license": "NASA Public Domain",
            })
        except Exception:
            continue
    return out


def search_commons(query, per=4):
    qs = urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
        "gsrsearch": f"{query} filetype:video", "gsrlimit": per,
        "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
        "iiextmetadatafilter": "LicenseShortName|LicenseUrl",
    })
    data = json.loads(http_get(f"https://commons.wikimedia.org/w/api.php?{qs}", headers={"User-Agent": "NFP-Footage/1.0 (+https://alvana.me)"}).decode("utf-8"))
    pages = sorted((data.get("query", {}).get("pages") or {}).values(), key=lambda x: x.get("index", 999))
    out = []
    for pg in pages:
        ii = (pg.get("imageinfo") or [{}])[0]
        url = ii.get("url", "")
        lic = str(((ii.get("extmetadata") or {}).get("LicenseShortName") or {}).get("value", ""))
        if not url or re.search(r"\b(nc|nd|non-commercial|copyright)\b", lic, re.I):
            continue
        out.append({
            "source": "commons",
            "id": pg.get("title", "").replace("File:", "")[:40],
            "title": pg.get("title", "").replace("File:", "").replace("_", " "),
            "w": int(ii.get("width", 0) or 0),
            "h": int(ii.get("height", 0) or 0),
            "dur": float(ii.get("duration", 0) or 0),
            "url": url,
            "page": ii.get("descriptionurl", ""),
            "license": lic or "Wikimedia Open",
        })
    return out[:per]


def search_archive(query, per=4):
    q = f'({query}) AND mediatype:movies AND (collection:prelinger OR collection:fedflix OR collection:usnationalarchives OR collection:universal_newsreels OR licenseurl:*publicdomain* OR licenseurl:*zero*)'
    qs = urllib.parse.urlencode({
        "q": q, "fl[]": ["identifier", "title", "year"], "rows": per, "page": 1, "output": "json", "sort[]": "downloads desc"
    }, doseq=True)
    data = json.loads(http_get(f"https://archive.org/advancedsearch.php?{qs}", timeout=20).decode("utf-8"))
    out = []
    for doc in data.get("response", {}).get("docs", [])[:per]:
        ident = doc.get("identifier")
        if not ident:
            continue
        try:
            meta = json.loads(http_get(f"https://archive.org/metadata/{ident}", timeout=15).decode("utf-8"))
            mp4s = [f for f in meta.get("files", []) if str(f.get("name", "")).lower().endswith(".mp4") and not str(f.get("name", "")).endswith("_512kb.mp4")]
            if not mp4s:
                mp4s = [f for f in meta.get("files", []) if str(f.get("name", "")).lower().endswith(".mp4")]
            if not mp4s:
                continue
            pick = sorted(mp4s, key=lambda f: int(f.get("width", 0) or 0), reverse=True)[0]
            out.append({
                "source": "archive",
                "id": ident,
                "title": str(doc.get("title", ident)),
                "w": int(pick.get("width", 0) or 0),
                "h": int(pick.get("height", 0) or 0),
                "dur": float(pick.get("length", 0) or 0),
                "url": f"https://archive.org/download/{ident}/{urllib.parse.quote(pick['name'])}",
                "page": f"https://archive.org/details/{ident}",
                "license": "Internet Archive PD/Open",
            })
        except Exception:
            continue
    return out[:per]


def run_search(query, sources, keys, per=6, landscape_only=True, min_width=1280):
    results = []
    errors = []
    for src in sources:
        try:
            if src == "pixabay":
                items = search_pixabay(query, keys.get("PIXABAY_API_KEY", ""), per=per)
            elif src == "pexels":
                items = search_pexels(query, keys.get("PEXELS_API_KEY", ""), per=per)
            elif src == "coverr":
                items = search_coverr(query, per=per)
            elif src == "mixkit":
                items = search_mixkit(query, per=per)
            elif src == "nasa":
                items = search_nasa(query, per=per)
            elif src == "commons":
                items = search_commons(query, per=per)
            elif src == "archive":
                items = search_archive(query, per=per)
            else:
                continue
            for it in items:
                if landscape_only and it["w"] > 0 and it["h"] > 0 and it["w"] < it["h"]:
                    continue
                if min_width and src not in ("archive", "commons") and it["w"] > 0 and it["w"] < min_width:
                    continue
                results.append(it)
        except Exception as e:
            errors.append(f"{src}: {e}")
    return results, errors


def main():
    ap = argparse.ArgumentParser(description="Pooyanfp Neon All-In-One 7-Source Stock & Archive Fetcher v1.1")
    sub = ap.add_subparsers(dest="cmd", required=True)

    for name in ("search", "download"):
        sp = sub.add_parser(name)
        sp.add_argument("query", help="Concrete English visual query")
        sp.add_argument("--src", default="pixabay,pexels,coverr,mixkit,nasa,commons,archive", help="Comma-separated sources (default: ALL 7 automatically!)")
        sp.add_argument("--keys-json", default="", help="Path to private Drive NEON_STOCK_KEYS.json")
        sp.add_argument("--env-file", default=".env", help="Optional .env file")
        sp.add_argument("--per", type=int, default=6)
        sp.add_argument("--min-width", type=int, default=1280)
        sp.add_argument("--allow-vertical", action="store_true")
        if name == "download":
            sp.add_argument("--count", type=int, default=4)
            sp.add_argument("--out-dir", required=True)
            sp.add_argument("--prefix", default="stock")

    args = ap.parse_args()
    keys = load_keys(args.keys_json, args.env_file)
    sources = [s.strip().lower() for s in args.src.split(",") if s.strip()]
    results, errors = run_search(
        args.query, sources, keys, per=args.per,
        landscape_only=not args.allow_vertical, min_width=args.min_width
    )

    print(f"=== NEON STOCK FETCHER: '{args.query}' -> {len(results)} HD/4K clips ===")
    if errors:
        print("  Warnings:", "; ".join(errors))
    for i, r in enumerate(results, 1):
        print(f"  [{i:02d}] {r['source']:8s} | {r['w']}x{r['h']} | {r['dur']:4.0f}s | {r['title'][:48]} | {r['url'][:70]}")

    if args.cmd == "download":
        os.makedirs(args.out_dir, exist_ok=True)
        saved = []
        for idx, r in enumerate(results[:args.count], 1):
            fname = f"{args.prefix}_{r['source']}_{r['id']}.mp4"
            dest = os.path.join(args.out_dir, fname)
            try:
                data = http_get(r["url"], timeout=60)
                with open(dest, "wb") as f:
                    f.write(data)
                r["local_path"] = dest
                r["size_mb"] = round(len(data) / 1048576.0, 2)
                saved.append(r)
                print(f"  SAVED {fname} ({r['size_mb']} MB)")
            except Exception as e:
                print(f"  SKIP {fname}: {e}")
        manifest = os.path.join(args.out_dir, f"{args.prefix}_manifest.json")
        with open(manifest, "w", encoding="utf-8") as f:
            json.dump(saved, f, indent=2, ensure_ascii=False)
        print(f"Saved {len(saved)} clips + manifest -> {manifest}")


if __name__ == "__main__":
    main()
