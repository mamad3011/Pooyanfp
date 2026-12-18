#!/usr/bin/env python3
"""Translate an English SRT cleanly using Gemini API and update/clean YouTube captions."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import List, Tuple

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


def resolve_model(api_key: str) -> str:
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
        for p in preferred:
            if p in avail:
                print(f"[gemini] Selected model: {p}", flush=True)
                return p
        for m in sorted(avail, reverse=True):
            if "flash" in m and "live" not in m and "image" not in m and "tts" not in m and "omni" not in m:
                print(f"[gemini] Auto-discovered model: {m}", flush=True)
                return m
    except Exception as exc:
        print(f"[gemini] Model list fallback ({str(exc)[:100]})", flush=True)
    return "gemini-3.6-flash"


_MODEL_ID: str | None = None


def resolve_and_cache(api_key: str) -> str:
    global _MODEL_ID
    if not _MODEL_ID:
        _MODEL_ID = resolve_model(api_key)
    return _MODEL_ID


def gemini_translate_batch(texts: List[str], lang_code: str, api_key: str) -> List[str]:
    model_id = resolve_and_cache(api_key)
    lang_name, style = LANG_LABELS.get(lang_code, (lang_code, f"natural documentary {lang_code}"))
    numbered = {str(i): t for i, t in enumerate(texts)}
    prompt = (
        f"Translate these Cold War documentary subtitle cues from English into {style}. "
        f"Keep military/historical proper nouns accurate (CIA, K-129, Glomar Explorer, Project Azorian, SOSUS, FOIA). "
        f"Keep each subtitle concise and easy to read on screen. "
        f"Return ONLY a JSON object mapping the exact same string keys \"0\"..\"{len(texts)-1}\" to their translated strings. "
        f"No markdown fences, no commentary.\n\n"
        + json.dumps(numbered, ensure_ascii=False)
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
        },
    }
    for attempt in range(1, 9):
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            txt = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if txt.startswith("```"):
                txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt, flags=re.S).strip()
            mapped = json.loads(txt)
            out = [str(mapped.get(str(i), texts[i])).strip() for i in range(len(texts))]
            return out
        except Exception as exc:
            wait_s = min(25, 3 * attempt)
            print(f"  [retry] gemini batch attempt {attempt}/8 failed: {str(exc)[:120]} (wait {wait_s}s)", flush=True)
            time.sleep(wait_s)
    raise RuntimeError(f"Gemini translation failed for {lang_code}")


def translate_srt(en_path: Path, lang_code: str, out_path: Path, api_key: str) -> Path:
    from concurrent.futures import ThreadPoolExecutor

    cues = parse_srt(en_path.read_text(encoding="utf-8-sig"))
    print(f"[translate] {lang_code}: {len(cues)} cues (2-worker gentle)...", flush=True)
    resolve_and_cache(api_key)
    batch_size = 90
    chunks = [[c[2] for c in cues[i : i + batch_size]] for i in range(0, len(cues), batch_size)]

    def _job(idx_chunk):
        bidx, ch = idx_chunk
        tr = gemini_translate_batch(ch, lang_code, api_key)
        print(f"  [{lang_code}] batch {bidx+1}/{len(chunks)} done ({len(tr)} cues)", flush=True)
        return bidx, tr

    results: List[List[str]] = [[] for _ in chunks]
    with ThreadPoolExecutor(max_workers=2) as ex:
        for bidx, tr in ex.map(_job, list(enumerate(chunks))):
            results[bidx] = tr
    translated_all = [line for group in results for line in group]

    lines: List[str] = []
    for (idx, ts, _), tr_text in zip(cues, translated_all):
        lines.append(f"{idx}\n{ts}\n{tr_text}\n")
    out_path.write_text("\n".join(lines), encoding="utf-8")

    # Sanity check: ensure output is NOT still English!
    if lang_code == "fa":
        fa_chars = sum(1 for ch in "".join(translated_all) if "\u0600" <= ch <= "\u06ff")
        if fa_chars < 500:
            raise RuntimeError(f"Persian sanity check failed: only {fa_chars} Persian characters found!")
    print(f"[translate] DONE {out_path} ({out_path.stat().st_size} bytes)", flush=True)
    return out_path


def run_yt(args: List[str]) -> None:
    proc = subprocess.run(["node", str(YOUTUBE_MJS), *args], cwd=BASE_DIR, capture_output=True, text=True)
    if proc.stdout:
        print(proc.stdout, flush=True)
    if proc.stderr:
        print(proc.stderr, file=sys.stderr, flush=True)
    if proc.returncode != 0:
        raise RuntimeError(f"youtube.mjs {args[0]} failed ({proc.returncode})")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video-id", required=True)
    ap.add_argument("--en-srt", required=True, type=Path)
    ap.add_argument("--translate-langs", default="fa", help="Comma-separated langs to translate & update on YouTube")
    ap.add_argument("--delete-fake-langs", default="", help="Comma-separated fake English-copied langs to remove")
    args = ap.parse_args()

    api_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY")

    out_dir = args.en_srt.parent
    langs = [x.strip() for x in args.translate_langs.split(",") if x.strip()]
    for lang in langs:
        out_srt = out_dir / f"subtitles_{lang}.srt"
        translate_srt(args.en_srt, lang, out_srt, api_key)
        name = LANG_LABELS.get(lang, (lang, ""))[0]
        run_yt(["captionupdate", args.video_id, lang, str(out_srt), name])

    del_langs = [x.strip() for x in args.delete_fake_langs.split(",") if x.strip()]
    for lang in del_langs:
        try:
            run_yt(["captiondel", args.video_id, lang])
        except Exception as exc:
            print(f"[warn] captiondel {lang} failed: {exc}", flush=True)


if __name__ == "__main__":
    main()
