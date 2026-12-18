#!/usr/bin/env python3
"""Translate an English SRT cleanly into all 14 target languages via Gemini API
and upload/update real YouTube captions (quota-aware, auto-resumable)."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import List, Set, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
YOUTUBE_MJS = BASE_DIR / "publisher" / "youtube.mjs"

LANG_LABELS = {
    "fa": ("Persian", "natural, fluent Iranian Persian (فارسی روان و سینمایی مستند، نه ترجمه ماشینی خشک)"),
    "de": ("German", "natural documentary German"),
    "ar": ("Arabic", "natural Modern Standard Arabic for documentaries"),
    "es": ("Spanish", "natural documentary Spanish"),
    "fr": ("French", "natural documentary French"),
    "pt": ("Portuguese", "natural documentary Portuguese"),
    "ru": ("Russian", "natural documentary Russian"),
    "tr": ("Turkish", "natural documentary Turkish"),
    "it": ("Italian", "natural documentary Italian"),
    "ja": ("Japanese", "natural documentary Japanese"),
    "ko": ("Korean", "natural documentary Korean"),
    "he": ("Hebrew", "natural documentary Hebrew"),
    "hi": ("Hindi", "natural documentary Hindi"),
    "zh-Hans": ("Chinese (Simplified)", "natural Simplified Chinese for documentaries"),
}


def parse_srt(raw: str) -> List[Tuple[str, str, str]]:
    blocks = re.split(r"\r?\n\r?\n", raw.strip().lstrip("\ufeff"))
    cues: List[Tuple[str, str, str]] = []
    for b in blocks:
        lines = [l.rstrip() for l in b.splitlines() if l.strip()]
        if len(lines) >= 3 and "-->" in lines[1]:
            cues.append((lines[0].strip(), lines[1].strip(), " ".join(lines[2:]).strip()))
    return cues


def discover_models(api_key: str) -> List[str]:
    preferred = ("gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3-flash-preview", "gemini-2.5-flash")
    try:
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}")
        with urllib.request.urlopen(req, timeout=30) as resp:
            models = json.loads(resp.read().decode("utf-8")).get("models") or []
        avail = {
            m["name"].replace("models/", "")
            for m in models
            if "generateContent" in (m.get("supportedGenerationMethods") or [])
        }
        found = [p for p in preferred if p in avail]
        if found:
            print(f"[gemini] Available models: {found}", flush=True)
            return found
    except Exception as exc:
        print(f"[gemini] Model list fallback: {str(exc)[:100]}", flush=True)
    return ["gemini-3.5-flash-lite", "gemini-3.6-flash"]


def gemini_translate_batch(texts: List[str], lang_code: str, api_key: str, models: List[str]) -> List[str]:
    _, style = LANG_LABELS.get(lang_code, (lang_code, f"natural documentary {lang_code}"))
    numbered = {str(i): t for i, t in enumerate(texts)}
    prompt = (
        f"Translate these Cold War documentary subtitle cues from English into {style}. "
        f"Keep military/historical proper nouns accurate (CIA, K-129, Glomar Explorer, Project Azorian, SOSUS, FOIA). "
        f"Keep each subtitle concise and easy to read on screen. "
        f"Return ONLY a JSON object mapping the exact same string keys \"0\"..\"{len(texts)-1}\" to their translated strings. "
        f"No markdown fences, no commentary.\n\n"
        + json.dumps(numbered, ensure_ascii=False)
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }
    for attempt in range(1, 9):
        model_id = models[(attempt - 1) % len(models)]
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent?key={api_key}"
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            txt = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if txt.startswith("```"):
                txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt, flags=re.S).strip()
            mapped = json.loads(txt)
            return [str(mapped.get(str(i), texts[i])).strip() for i in range(len(texts))]
        except Exception as exc:
            wait_s = min(20, 2 * attempt)
            print(f"  [retry] {lang_code} {model_id} attempt {attempt}/8: {str(exc)[:100]} (wait {wait_s}s)", flush=True)
            time.sleep(wait_s)
    raise RuntimeError(f"Gemini translation failed for {lang_code}")


def is_valid_translated_srt(srt_path: Path, en_sample: str) -> bool:
    if not srt_path.exists() or srt_path.stat().st_size < 10_000:
        return False
    sample = srt_path.read_text(encoding="utf-8-sig", errors="replace")[:1200].strip()
    return bool(sample) and sample != en_sample


def translate_srt(en_path: Path, lang_code: str, out_path: Path, api_key: str, models: List[str], en_sample: str) -> Path:
    if is_valid_translated_srt(out_path, en_sample):
        print(f"[translate] {lang_code}: already translated in repo ({out_path.stat().st_size} B) — reusing!", flush=True)
        return out_path
    cues = parse_srt(en_path.read_text(encoding="utf-8-sig"))
    print(f"[translate] {lang_code}: translating {len(cues)} cues...", flush=True)
    batch_size = 90
    chunks = [[c[2] for c in cues[i : i + batch_size]] for i in range(0, len(cues), batch_size)]

    def _job(idx_chunk):
        bidx, ch = idx_chunk
        tr = gemini_translate_batch(ch, lang_code, api_key, models)
        print(f"  [{lang_code}] batch {bidx+1}/{len(chunks)} done", flush=True)
        return bidx, tr

    results: List[List[str]] = [[] for _ in chunks]
    with ThreadPoolExecutor(max_workers=2) as ex:
        for bidx, tr in ex.map(_job, list(enumerate(chunks))):
            results[bidx] = tr
    translated_all = [line for group in results for line in group]

    lines = [f"{idx}\n{ts}\n{tr_text}\n" for (idx, ts, _), tr_text in zip(cues, translated_all)]
    out_path.write_text("\n".join(lines), encoding="utf-8")
    if not is_valid_translated_srt(out_path, en_sample):
        raise RuntimeError(f"Translation sanity check failed for {lang_code} (still matches English!)")
    print(f"[translate] DONE {lang_code} ({out_path.stat().st_size} bytes)", flush=True)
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
    ap.add_argument("--translate-langs", default="fa,de,ar,es,fr,pt,ru,tr,it,ja,ko,he,hi,zh-Hans")
    ap.add_argument("--delete-fake-langs", default="")
    ap.add_argument("--force-update-langs", default="")
    args = ap.parse_args()

    api_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY")

    out_dir = args.en_srt.parent
    en_sample = args.en_srt.read_text(encoding="utf-8-sig", errors="replace")[:1200].strip()
    langs = [x.strip() for x in args.translate_langs.split(",") if x.strip()]
    force_set = {x.strip() for x in args.force_update_langs.split(",") if x.strip()}
    del_langs = [x.strip() for x in args.delete_fake_langs.split(",") if x.strip()]

    # Step 1: Delete any explicitly listed fake tracks first (only 50 units each)
    for lang in del_langs:
        rc, _, err = run_yt(["captiondel", args.video_id, lang])
        if rc != 0 and "quotaExceeded" in err:
            print("[quota] Hit quota during delete — will resume after daily reset.", flush=True)
            break

    # Step 2: Translate ALL requested languages cleanly & save them to repo
    models = discover_models(api_key)
    ready_files: List[Tuple[str, Path]] = []
    for lang in langs:
        out_srt = out_dir / f"subtitles_{lang}.srt"
        translate_srt(args.en_srt, lang, out_srt, api_key, models, en_sample)
        ready_files.append((lang, out_srt))

    # Step 3: Upload/update as many as YouTube daily quota allows (skipping already-live real langs)
    existing = get_existing_non_asr_langs(args.video_id)
    print(f"[yt] Existing caption tracks on {args.video_id}: {sorted(existing)}", flush=True)
    uploaded: List[str] = []
    remaining: List[str] = []
    quota_hit = False
    for lang, srt_path in ready_files:
        if lang in existing and lang not in force_set:
            print(f"[yt] = {lang} already live (skipping)", flush=True)
            continue
        if quota_hit:
            remaining.append(lang)
            continue
        name = LANG_LABELS.get(lang, (lang, ""))[0]
        rc, _, err = run_yt(["captionupdate", args.video_id, lang, str(srt_path), name])
        if rc == 0:
            uploaded.append(lang)
        elif "quotaExceeded" in err or "403" in err:
            print(f"[quota] Daily YouTube API quota reached at `{lang}`. Remaining ({len(langs)-len(uploaded)}) saved in repo for auto-resume after quota reset!", flush=True)
            quota_hit = True
            remaining.append(lang)
        else:
            print(f"[warn] Failed uploading {lang}: {err[:160]}", flush=True)
            remaining.append(lang)

    print(f"[summary] TRANSLATED={len(ready_files)} | UPLOADED_NOW={uploaded} | REMAINING={remaining}", flush=True)


if __name__ == "__main__":
    main()
