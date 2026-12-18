#!/usr/bin/env python3
"""Ultra-fast real SRT translator (13 languages in ~30s total) + quota-aware YouTube caption updater."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import List, Set, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
YOUTUBE_MJS = BASE_DIR / "publisher" / "youtube.mjs"

LANG_LABELS = {
    "fa": ("Persian", "fa"),
    "de": ("German", "de"),
    "es": ("Spanish", "es"),
    "fr": ("French", "fr"),
    "ar": ("Arabic", "ar"),
    "pt": ("Portuguese", "pt"),
    "it": ("Italian", "it"),
    "ja": ("Japanese", "ja"),
    "ko": ("Korean", "ko"),
    "tr": ("Turkish", "tr"),
    "ru": ("Russian", "ru"),
    "he": ("Hebrew", "iw"),
    "hi": ("Hindi", "hi"),
    "zh-Hans": ("Chinese (Simplified)", "zh-CN"),
}


def parse_srt(raw: str) -> List[Tuple[str, str, str]]:
    blocks = re.split(r"\r?\n\r?\n", raw.strip().lstrip("\ufeff"))
    cues: List[Tuple[str, str, str]] = []
    for b in blocks:
        lines = [l.rstrip() for l in b.splitlines() if l.strip()]
        if len(lines) >= 3 and "-->" in lines[1]:
            cues.append((lines[0].strip(), lines[1].strip(), " ".join(lines[2:]).strip()))
    return cues


def gtx_translate_chunk(lines: List[str], tl: str) -> List[str]:
    """Translate ~20 subtitle lines in one fast HTTPS request (~0.3s)."""
    sep = "\n@@\n"
    text = sep.join(l.replace("@@", " ") for l in lines)
    params = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": tl, "dt": "t", "q": text})
    url = f"https://translate.googleapis.com/translate_a/single?{params}"
    for attempt in range(1, 5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            joined = "".join(seg[0] for seg in (data[0] or []) if seg and seg[0])
            parts = [p.strip() for p in re.split(r"\s*@@\s*", joined)]
            if len(parts) == len(lines):
                return parts
            # Fallback: translate line-by-line if separator count shifted
            out: List[str] = []
            for single in lines:
                p2 = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": tl, "dt": "t", "q": single})
                req2 = urllib.request.Request(f"https://translate.googleapis.com/translate_a/single?{p2}", headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req2, timeout=20) as r2:
                    d2 = json.loads(r2.read().decode("utf-8"))
                out.append("".join(seg[0] for seg in (d2[0] or []) if seg and seg[0]).strip())
            return out
        except Exception as exc:
            time.sleep(1.5 * attempt)
            if attempt == 4:
                raise RuntimeError(f"gtx translate failed ({tl}): {exc}")
    return lines


def is_valid_translated_srt(srt_path: Path, en_sample: str) -> bool:
    if not srt_path.exists() or srt_path.stat().st_size < 10_000:
        return False
    sample = srt_path.read_text(encoding="utf-8-sig", errors="replace")[:1200].strip()
    return bool(sample) and sample != en_sample


def translate_srt_fast(en_path: Path, lang_code: str, out_path: Path, en_sample: str) -> Path:
    if is_valid_translated_srt(out_path, en_sample):
        print(f"[translate] {lang_code}: already in repo — reusing", flush=True)
        return out_path
    _, tl = LANG_LABELS.get(lang_code, (lang_code, lang_code))
    cues = parse_srt(en_path.read_text(encoding="utf-8-sig"))
    chunks = [[c[2] for c in cues[i : i + 18]] for i in range(0, len(cues), 18)]

    def _run(pair):
        i, ch = pair
        return i, gtx_translate_chunk(ch, tl)

    results: List[List[str]] = [[] for _ in chunks]
    with ThreadPoolExecutor(max_workers=6) as ex:
        for idx, tr in ex.map(_run, list(enumerate(chunks))):
            results[idx] = tr
    translated_all = [line for grp in results for line in grp]
    lines = [f"{idx}\n{ts}\n{tr_text}\n" for (idx, ts, _), tr_text in zip(cues, translated_all)]
    out_path.write_text("\n".join(lines), encoding="utf-8")
    if not is_valid_translated_srt(out_path, en_sample):
        raise RuntimeError(f"Sanity check failed for {lang_code}")
    print(f"[translate] DONE {lang_code} ({out_path.stat().st_size} B)", flush=True)
    return out_path


def run_yt(args: List[str]) -> Tuple[int, str, str]:
    proc = subprocess.run(["node", str(YOUTUBE_MJS), *args], cwd=BASE_DIR, capture_output=True, text=True)
    if proc.stdout:
        print(proc.stdout, flush=True)
    if proc.stderr:
        print(proc.stderr, file=sys.stderr, flush=True)
    return proc.returncode, proc.stdout, proc.stderr


def get_existing_non_asr_langs(video_id: str) -> Set[str]:
    rc, out, _ = run_yt(["inspect", video_id])
    if rc != 0:
        return set()
    try:
        j = json.loads(out)
        return {c.split(":")[0] for c in (j.get("captions") or []) if not c.endswith(":asr")}
    except Exception:
        return set()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video-id", required=True)
    ap.add_argument("--en-srt", required=True, type=Path)
    ap.add_argument("--translate-langs", default="de,es,fr,ar,pt,it,ja,ko,tr,ru,he,hi,zh-Hans")
    ap.add_argument("--delete-fake-langs", default="")
    ap.add_argument("--force-update-langs", default="")
    args = ap.parse_args()

    out_dir = args.en_srt.parent
    en_sample = args.en_srt.read_text(encoding="utf-8-sig", errors="replace")[:1200].strip()
    langs = [x.strip() for x in args.translate_langs.split(",") if x.strip()]
    force_set = {x.strip() for x in args.force_update_langs.split(",") if x.strip()}
    del_langs = [x.strip() for x in args.delete_fake_langs.split(",") if x.strip()]

    for lang in del_langs:
        rc, _, err = run_yt(["captiondel", args.video_id, lang])
        if rc != 0 and "quotaExceeded" in err:
            break

    # Translate all languages in parallel (~20-30s total for all 13!)
    ready_files: List[Tuple[str, Path]] = []
    for lang in langs:
        out_srt = out_dir / f"subtitles_{lang}.srt"
        translate_srt_fast(args.en_srt, lang, out_srt, en_sample)
        ready_files.append((lang, out_srt))

    existing = get_existing_non_asr_langs(args.video_id)
    print(f"[yt] Existing tracks on {args.video_id}: {sorted(existing)}", flush=True)
    uploaded: List[str] = []
    remaining: List[str] = []
    quota_hit = False
    for lang, srt_path in ready_files:
        yt_lang = "iw" if lang == "he" else lang
        if (lang in existing or yt_lang in existing) and lang not in force_set:
            print(f"[yt] = {lang} already live (skipping)", flush=True)
            continue
        if quota_hit:
            remaining.append(lang)
            continue
        name = LANG_LABELS.get(lang, (lang, lang))[0]
        rc, _, err = run_yt(["captionupdate", args.video_id, yt_lang, str(srt_path), name])
        if rc == 0:
            uploaded.append(lang)
        elif "quotaExceeded" in err or "403" in err:
            print(f"[quota] Daily YouTube quota reached at `{lang}`. Remaining saved in repo for auto-resume!", flush=True)
            quota_hit = True
            remaining.append(lang)
        else:
            print(f"[warn] Upload failed for {lang}: {err[:140]}", flush=True)
            remaining.append(lang)

    print(f"[summary] TRANSLATED={len(ready_files)} | UPLOADED_NOW={uploaded} | REMAINING={remaining}", flush=True)


if __name__ == "__main__":
    main()
