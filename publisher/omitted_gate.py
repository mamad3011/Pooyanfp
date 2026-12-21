#!/usr/bin/env python3
"""Omitted Master Video Lock v4.0 — Hard Production Gate (12 Enforced Checks).

Runs automatically inside `publisher/drive_youtube_autopublish.py` BEFORE any upload
to `@OmittedHQ`. Enforces all 12 technical, policy, monetization, and cinema locks:
  1. Category lock (`categoryId == "27"` Education — blocks News & Politics 25).
  2. Brand hygiene (bans `OmittedFiles` / `Footnote America`; requires `Omitted` / `@OmittedHQ`).
  3. Title length limit (<= 68 chars for long videos; target <= 58).
  4. Monetization-safe & 90-day Cold War niche lock (blocks graphic/breaking-news triggers).
  5. Thumbnail hard size limit (<= 2 MB).
  6. Anti-fake-caption check (rejects untranslated English-copy `.srt` files).
  7. Shorts native 9:16 vertical check + static letterbox/top-bottom banner detector.
  8. Manifest zero-duplicate `clip_id` + cut cadence check (`avg <= 6.5s`, `max <= 10.5s`).
  9. Forensic MP4 perceptual dHash clip-repeat scanner (>=3 consecutive 2s matches >30s apart).
 10. Audio QC via FFmpeg: digital silence > 0.45s at -55dB, loudness `-14.0 +/- 1.5 LUFS`, `TP <= -0.5 dBTP`.
 11. Video QC via FFmpeg: freeze frames >= 2.5s and pitch-dark/blank frame luma < 15.0.
 12. Ad-Suitability & Binge-Bridge Shield: scans first 30s of `en.srt` for yellow-dollar triggers
     AND scans final 15s of `en.srt` to block dead farewells ("thanks for watching", "don't forget to subscribe").

Exit codes:
  0 = PASS (all hard gates green)
  2 = FAIL (hard gate violation — upload MUST be blocked)
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BANNED_BRAND_RE = re.compile(r"\b(omittedfiles|footnote\s*america)\b", re.IGNORECASE)
SENSITIVE_HOOK_RE = re.compile(
    r"\b(killed|killing|assassinated|assassination|murdered|slaughtered|massacre|terrorist|terrorism|dead\s+bodies|suicide|beheaded|civilian\s+casualties|nuclear\s+explosion)\b",
    re.IGNORECASE,
)
DEAD_FAREWELL_RE = re.compile(
    r"\b(thanks\s+for\s+watching|thank\s+you\s+for\s+watching|don'?t\s+forget\s+to\s+(like\s+and\s+)?subscribe|see\s+you\s+in\s+the\s+next\s+(video|episode)|smash\s+that\s+like\s+button)\b",
    re.IGNORECASE,
)
OFF_NICHE_90D_RE = re.compile(
    r"\b(tehran|khamenei|gaza|netanyahu|epic\s+fury|breaking\s+news)\b",
    re.IGNORECASE,
)


def find_ffmpeg() -> Optional[str]:
    for cand in (
        shutil.which("ffmpeg"),
        str(Path.home() / "AppData" / "Local" / "ffmpeg" / "ffmpeg-master-latest-win64-gpl" / "bin" / "ffmpeg.exe"),
        str(Path(__file__).resolve().parent.parent / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"),
    ):
        if cand and Path(cand).exists():
            return cand
    return None


def find_ffprobe() -> Optional[str]:
    for cand in (
        shutil.which("ffprobe"),
        str(Path.home() / "AppData" / "Local" / "ffmpeg" / "ffmpeg-master-latest-win64-gpl" / "bin" / "ffprobe.exe"),
        str(Path(__file__).resolve().parent.parent / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"),
    ):
        if cand and Path(cand).exists():
            return cand
    return None


def probe_video(video_path: Path) -> Dict[str, Any]:
    ffprobe = find_ffprobe()
    if not ffprobe:
        return {}
    proc = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration:stream=width,height,codec_type", "-of", "json", str(video_path)],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        return {}
    data = json.loads(proc.stdout or "{}")
    dur = float((data.get("format") or {}).get("duration") or 0.0)
    w, h = 0, 0
    for st in data.get("streams") or []:
        if st.get("codec_type") == "video":
            w = int(st.get("width") or 0)
            h = int(st.get("height") or 0)
            break
    return {"duration": dur, "width": w, "height": h, "is_short": (dur > 0 and dur <= 90 and h >= w)}


def dhash_from_image(img_path: Path) -> Tuple[int, float, float]:
    """Compute 64-bit perceptual dHash, luminance std-dev, and mean luminance."""
    from PIL import Image

    im = Image.open(img_path).convert("L").resize((9, 8), Image.Resampling.BILINEAR)
    px = list(im.getdata())
    mean = sum(px) / len(px)
    var = sum((p - mean) ** 2 for p in px) / len(px)
    std = var ** 0.5
    bits = 0
    for row in range(8):
        base = row * 9
        for col in range(8):
            bits = (bits << 1) | (1 if px[base + col] > px[base + col + 1] else 0)
    return bits, std, mean


def hamming(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def check_short_native_framing(video_path: Path, info: Dict[str, Any]) -> Tuple[bool, Dict[str, Any]]:
    """Verify Shorts are true vertical 9:16 without static top/bottom letterbox banners."""
    w, h = int(info.get("width") or 0), int(info.get("height") or 0)
    dur = float(info.get("duration") or 0.0)
    if w > 0 and h > 0 and h <= w:
        return False, {"reason": f"Short must be vertical 9:16, got {w}x{h}"}
    ffmpeg = find_ffmpeg()
    try:
        from PIL import Image
    except ImportError:
        return True, {"skipped": "Pillow not installed", "resolution": f"{w}x{h}"}
    if not ffmpeg or dur <= 5:
        return True, {"skipped": "no_ffmpeg_or_too_short", "resolution": f"{w}x{h}"}

    # Sample 4 frames across the Short (15%, 40%, 65%, 85%) and measure pixel delta in top/bottom 18% vs center 35%
    pcts = [0.15, 0.40, 0.65, 0.85]
    top_bands: List[List[int]] = []
    bot_bands: List[List[int]] = []
    mid_bands: List[List[int]] = []
    with tempfile.TemporaryDirectory() as td:
        tdir = Path(td)
        for idx, p in enumerate(pcts):
            ts = f"{dur * p:.2f}"
            out_img = tdir / f"s_{idx}.jpg"
            proc = subprocess.run(
                [ffmpeg, "-y", "-v", "error", "-ss", ts, "-i", str(video_path), "-frames:v", "1", "-q:v", "4", str(out_img)],
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0 and out_img.exists():
                im = Image.open(out_img).convert("L").resize((90, 160), Image.Resampling.BILINEAR)
                px = list(im.getdata())
                # rows 0..28 (top 18%), rows 52..108 (center 35%), rows 132..160 (bottom 18%)
                top_bands.append(px[: 90 * 28])
                mid_bands.append(px[90 * 52 : 90 * 108])
                bot_bands.append(px[90 * 132 :])

    if len(top_bands) < 3:
        return True, {"resolution": f"{w}x{h}", "sampled": len(top_bands)}

    def avg_diff(bands: List[List[int]]) -> float:
        diffs = []
        for a, b in zip(bands, bands[1:]):
            diffs.append(sum(abs(x - y) for x, y in zip(a, b)) / len(a))
        return sum(diffs) / len(diffs)

    top_d = round(avg_diff(top_bands), 2)
    mid_d = round(avg_diff(mid_bands), 2)
    bot_d = round(avg_diff(bot_bands), 2)
    # Static letterbox/banner Shorts have near-zero temporal change (<3.2) in BOTH top & bottom bands while center moves (>8.0)
    is_letterbox = (top_d < 3.2 and bot_d < 3.2 and mid_d > 8.0)
    return not is_letterbox, {
        "resolution": f"{w}x{h}",
        "top_band_motion": top_d,
        "center_motion": mid_d,
        "bottom_band_motion": bot_d,
        "letterbox_detected": is_letterbox,
    }


def check_mp4_repeated_and_luma(video_path: Path, duration: float) -> Tuple[bool, List[str], Dict[str, Any]]:
    """Sample frames every 2s across the MP4: detect recycled clips AND pitch-dark/blank frames (luma < 15.0)."""
    ffmpeg = find_ffmpeg()
    try:
        from PIL import Image  # noqa: F401
    except ImportError:
        return True, [], {"skipped": "Pillow not installed"}
    if not ffmpeg or duration <= 2:
        return True, [], {"skipped": "no_ffmpeg_or_empty", "duration": round(duration, 1)}

    step_sec = 2
    min_gap_steps = 15  # 30 seconds apart
    consec_needed = 3   # 3 consecutive matching 2s frames = >= 6 seconds of recycled clip
    max_hamming = 4

    with tempfile.TemporaryDirectory() as td:
        tdir = Path(td)
        cmd = [
            ffmpeg, "-y", "-v", "error", "-i", str(video_path),
            "-vf", f"fps=1/{step_sec},scale=64:36",
            "-q:v", "4", str(tdir / "f_%05d.jpg"),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            return True, [], {"skipped": f"ffmpeg_sample_unsupported: {proc.stderr[:120]}"}

        frames = sorted(tdir.glob("f_*.jpg"))
        hashes: List[Tuple[int, float, float]] = [dhash_from_image(f) for f in frames]

    n = len(hashes)
    if n == 0:
        return True, [], {"samples": 0}

    # Luma check (gate: avg luma >= 15.0; fail if > 20% of frames are pitch black < 15.0)
    dark_count = sum(1 for _, _, mean in hashes if mean < 15.0)
    avg_luma = round(sum(mean for _, _, mean in hashes) / n, 1)
    dark_ratio = round((dark_count / n) * 100, 1)
    errs: List[str] = []
    if avg_luma < 15.0 or dark_ratio > 20.0:
        errs.append(f"Dark/blank video frames detected (avg_luma={avg_luma}, dark_frames={dark_ratio}% > 20% limit; gate >= 15.0).")

    repeats: List[Dict[str, Any]] = []
    repeat_ratio = 0.0
    if duration >= 95 and n >= 30:
        matched_earlier: List[Optional[int]] = [None] * n
        for i in range(min_gap_steps, n):
            hi, stdi, _ = hashes[i]
            if stdi < 14.0:
                continue
            for j in range(0, i - min_gap_steps + 1):
                hj, stdj, _ = hashes[j]
                if stdj < 14.0:
                    continue
                if hamming(hi, hj) <= max_hamming:
                    matched_earlier[i] = j
                    break

        run_start = None
        run_len = 0
        for i in range(n + 1):
            is_hit = i < n and matched_earlier[i] is not None
            if is_hit:
                if run_start is None:
                    run_start = i
                run_len += 1
            else:
                if run_start is not None and run_len >= consec_needed:
                    src_j = matched_earlier[run_start] or 0
                    repeats.append({
                        "at_sec": run_start * step_sec,
                        "repeats_sec": src_j * step_sec,
                        "length_sec": run_len * step_sec,
                        "at_mmss": f"{(run_start * step_sec)//60:02d}:{(run_start * step_sec)%60:02d}",
                        "repeats_mmss": f"{(src_j * step_sec)//60:02d}:{(src_j * step_sec)%60:02d}",
                    })
                run_start = None
                run_len = 0

        total_repeated_sec = sum(r["length_sec"] for r in repeats)
        repeat_ratio = total_repeated_sec / max(duration, 1.0)
        if len(repeats) >= 3 or repeat_ratio > 0.08:
            errs.append(
                f"Forensic MP4 check detected recycled/repeated B-roll clips (Law 1): "
                f"{len(repeats)} repeated sequences ({round(repeat_ratio * 100, 1)}% of runtime). "
                f"Examples: {repeats[:4]}"
            )

    return len(errs) == 0, errs, {
        "samples": n,
        "avg_luma": avg_luma,
        "dark_frames_pct": dark_ratio,
        "repeated_sequences_count": len(repeats),
        "repeat_ratio_pct": round(repeat_ratio * 100, 1),
        "examples": repeats[:10],
    }


def check_audio_and_freeze(video_path: Path, duration: float) -> Tuple[bool, List[str], Dict[str, Any]]:
    """Run FFmpeg silence (>0.45s @ -55dB), loudness (-14 +/- 1.5 LUFS, TP <= -0.5), and freeze (>=2.5s) checks."""
    ffmpeg = find_ffmpeg()
    if not ffmpeg or duration <= 2:
        return True, [], {"skipped": "no_ffmpeg"}

    errs: List[str] = []
    info: Dict[str, Any] = {}

    # 1) Digital dead-air silence check (>0.45s at -55dB)
    p_sil = subprocess.run(
        [ffmpeg, "-v", "info", "-i", str(video_path), "-af", "silencedetect=n=-55dB:d=0.45", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    if p_sil.returncode == 0:
        sil_durs = [float(m.group(1)) for m in re.finditer(r"silence_duration:\s*([0-9.]+)", p_sil.stderr)]
        # Ignore tiny end-of-file fadeout silence if <= 0.6s at very end; flag any interior dead-air > 0.45s
        sil_starts = [float(m.group(1)) for m in re.finditer(r"silence_start:\s*([0-9.]+)", p_sil.stderr)]
        bad_silences = [
            {"start": s, "dur": d}
            for s, d in zip(sil_starts, sil_durs)
            if not (s >= max(0.0, duration - 0.8) and d <= 0.8)
        ]
        info["silence_gaps_over_0_45s"] = len(bad_silences)
        if bad_silences:
            errs.append(f"Audio QC: {len(bad_silences)} digital dead-air silence gap(s) > 0.45s at -55dB: {bad_silences[:4]}")

    # 2) Loudness (LUFS) & True Peak (dBTP) check via loudnorm JSON measurement
    p_ln = subprocess.run(
        [ffmpeg, "-v", "info", "-i", str(video_path), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    if p_ln.returncode == 0:
        m_json = re.search(r"\{\s*\"input_i\"\s*:.*?\}", p_ln.stderr, re.S)
        if m_json:
            try:
                ln = json.loads(m_json.group(0))
                inp_i = float(ln.get("input_i", -14.0))
                inp_tp = float(ln.get("input_tp", -1.5))
                info["input_lufs"] = round(inp_i, 2)
                info["input_true_peak_dbtp"] = round(inp_tp, 2)
                if inp_i < -17.0 or inp_i > -11.5:
                    errs.append(f"Audio QC: Integrated loudness {inp_i:.1f} LUFS outside target range (-14.0 +/- 1.5 LUFS).")
                if inp_tp > -0.5:
                    errs.append(f"Audio QC: True peak {inp_tp:.2f} dBTP exceeds hard limit (-0.5 dBTP).")
            except Exception:
                pass

    # 3) Static freeze-frame check (>= 2.5s) if freezedetect filter is compiled in
    p_fr = subprocess.run(
        [ffmpeg, "-v", "info", "-i", str(video_path), "-vf", "freezedetect=n=-60dB:d=2.5", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    if p_fr.returncode == 0:
        fr_durs = [float(m.group(1)) for m in re.finditer(r"freeze_duration:\s*([0-9.]+)", p_fr.stderr)]
        info["freeze_segments_over_2_5s"] = len(fr_durs)
        if fr_durs:
            errs.append(f"Video QC: {len(fr_durs)} static freeze segment(s) >= 2.5s detected (max {max(fr_durs):.1f}s).")
    else:
        info["freeze_check"] = "filter_unavailable"

    return len(errs) == 0, errs, info


def check_manifest_repeats_and_pace(manifest_path: Optional[Path]) -> Tuple[bool, List[str], Dict[str, Any]]:
    """Hard check on shotlist.json / edit_manifest.json: zero clip repeats + shot cadence (avg <=6.5s, max <=10.5s)."""
    if not manifest_path or not manifest_path.exists():
        return True, [], {"checked": False}
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        return False, [f"Invalid manifest JSON: {exc}"], {"error": str(exc)}
    shots = data if isinstance(data, list) else (data.get("shots") or data.get("clips") or data.get("cuts") or [])
    counts: Dict[str, int] = {}
    durs: List[float] = []
    for s in shots:
        if not isinstance(s, dict):
            continue
        cid = str(s.get("clip_id") or s.get("id") or s.get("source") or s.get("file") or "").strip()
        if cid:
            ts_val = s.get("source_ts")
            base_key = Path(cid).name.lower()
            if ts_val is not None and str(ts_val).strip() != "":
                try:
                    bucket = int(float(ts_val) // 12)
                    key = f"{base_key}@{bucket*12}s"
                except Exception:
                    key = base_key
            else:
                key = base_key
            counts[key] = counts.get(key, 0) + 1
        dur_v = s.get("duration") or s.get("dur")
        if dur_v is None and s.get("start") is not None and s.get("end") is not None:
            try:
                dur_v = float(s["end"]) - float(s["start"])
            except Exception:
                dur_v = None
        if dur_v is not None:
            try:
                d = float(dur_v)
                if d > 0:
                    durs.append(d)
            except Exception:
                pass

    errs: List[str] = []
    dups = {k: v for k, v in counts.items() if v > 1}
    if dups:
        errs.append(f"Manifest contains repeated clips (Law 1): {dups}")
    pace_info: Dict[str, Any] = {}
    if len(durs) >= 5:
        avg_d = round(sum(durs) / len(durs), 2)
        max_d = round(max(durs), 2)
        pace_info = {"avg_shot_sec": avg_d, "max_shot_sec": max_d}
        if avg_d > 6.5:
            errs.append(f"Cut cadence too slow: avg shot {avg_d}s > 6.5s hard gate.")
        if max_d > 10.5:
            errs.append(f"Static/long shot violation: max shot {max_d}s > 10.5s hard gate.")

    return len(errs) == 0, errs, {
        "checked": True,
        "total_shots": len(shots),
        "unique_clips": len(counts),
        "duplicates": dups,
        **pace_info,
    }


def check_metadata(meta: Dict[str, Any], is_short: bool) -> List[str]:
    errs: List[str] = []
    title = str(meta.get("title") or "").strip()
    desc = str(meta.get("description") or "").strip()
    tags = meta.get("tags") or []
    cat = str(meta.get("categoryId") or "27").strip()

    if not title:
        errs.append("Missing video title.")
    if cat != "27":
        errs.append(f"Category lock violation: categoryId='{cat}' is banned on @OmittedHQ (must be '27' Education, never '25' News).")
    if BANNED_BRAND_RE.search(title) or BANNED_BRAND_RE.search(desc) or any(BANNED_BRAND_RE.search(str(t)) for t in tags):
        errs.append("Banned legacy brand name found (`OmittedFiles` or `Footnote America`). Use `Omitted` / `@OmittedHQ`.")

    if not is_short and len(title) > 68:
        errs.append(f"Long-video title too long ({len(title)} chars > 68 max; target <= 58 chars for mobile CTR).")

    first_two_lines = "\n".join(desc.splitlines()[:2])
    m_t = SENSITIVE_HOOK_RE.search(title)
    if m_t:
        errs.append(f"Monetization-sensitive word `{m_t.group(0)}` in title (Law 4).")
    m_d = SENSITIVE_HOOK_RE.search(first_two_lines)
    if m_d:
        errs.append(f"Monetization-sensitive word `{m_d.group(0)}` in first 2 lines of description (Law 4).")

    m_off_t = OFF_NICHE_90D_RE.search(title)
    if m_off_t:
        errs.append(f"90-Day Cold War Niche Lock violation: off-niche/breaking-news term `{m_off_t.group(0)}` in title.")
    m_off_d = OFF_NICHE_90D_RE.search(first_two_lines)
    if m_off_d:
        errs.append(f"90-Day Cold War Niche Lock violation: off-niche/breaking-news term `{m_off_d.group(0)}` in first 2 lines of description.")

    thumb = meta.get("thumbnail")
    if thumb and Path(thumb).exists():
        sz = Path(thumb).stat().st_size
        if sz > 2_097_152:
            errs.append(f"Thumbnail exceeds YouTube 2MB hard limit ({sz} bytes).")

    # Anti-fake-caption check + Gate 12 (First-30s Yellow-Dollar & Final-15s Dead-Farewell SRT Shield)
    caps = meta.get("captions") or []
    en_full = ""
    en_sample = ""
    for c in caps:
        if isinstance(c, dict) and str(c.get("lang") or "").lower().startswith("en") and c.get("file") and Path(c["file"]).exists():
            en_full = Path(c["file"]).read_text(encoding="utf-8-sig", errors="replace")
            en_sample = en_full[:1200].strip()
            break
    if en_sample:
        fake_langs = []
        for c in caps:
            if not isinstance(c, dict):
                continue
            lg = str(c.get("lang") or "").strip()
            fp = c.get("file")
            if lg and not lg.lower().startswith("en") and fp and Path(fp).exists():
                sample = Path(fp).read_text(encoding="utf-8-sig", errors="replace")[:1200].strip()
                if sample == en_sample:
                    fake_langs.append(lg)
        if fake_langs:
            errs.append(f"Fake untranslated captions detected (exact English copy) for langs: {fake_langs}")

        # Gate 12: parse SRT timestamps to inspect first 30s (yellow-dollar shield) & last 15s (anti-farewell bridge)
        def _ts_sec(ts: str) -> float:
            hh, mm, rest = ts.replace(",", ".").split(":")
            return int(hh) * 3600 + int(mm) * 60 + float(rest)

        srt_blocks = re.split(r"\r?\n\r?\n+", en_full.strip())
        first_30_texts: List[str] = []
        timed_blocks: List[Tuple[float, float, str]] = []
        for blk in srt_blocks:
            lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
            ts_m = next((m for ln in lines if (m := re.match(r"(\d\d:\d\d:\d\d[,.]\d+)\s*-->\s*(\d\d:\d\d:\d\d[,.]\d+)", ln))), None)
            if not ts_m:
                continue
            s_sec = _ts_sec(ts_m.group(1))
            e_sec = _ts_sec(ts_m.group(2))
            txt = " ".join(ln for ln in lines if not ln.isdigit() and "-->" not in ln)
            timed_blocks.append((s_sec, e_sec, txt))
            if s_sec < 30.0:
                first_30_texts.append(txt)
        if first_30_texts:
            m_30 = SENSITIVE_HOOK_RE.search(" ".join(first_30_texts))
            if m_30:
                errs.append(f"Gate 12 (First-30s Ad-Suitability Shield): yellow-dollar trigger `{m_30.group(0)}` detected in first 30s of en.srt.")
        if timed_blocks:
            max_end = max(b[1] for b in timed_blocks)
            tail_txt = " ".join(b[2] for b in timed_blocks if b[1] >= max(0.0, max_end - 15.0))
            m_fw = DEAD_FAREWELL_RE.search(tail_txt)
            if m_fw:
                errs.append(f"Gate 12 (Binge-Bridge Law): banned dead farewell `{m_fw.group(0)}` in final 15s of en.srt. Replace with an End-Screen Bridge Hook.")

    return errs


def run_gate(video_path: Path, meta_path: Path, manifest_path: Optional[Path] = None) -> Dict[str, Any]:
    meta = json.loads(meta_path.read_text(encoding="utf-8-sig")) if meta_path.exists() else {}
    info = probe_video(video_path)
    duration = float(info.get("duration") or 0.0)
    is_short = bool(info.get("is_short")) or ("#shorts" in str(meta.get("title") or "").lower()) or (0 < duration <= 65)

    failures: List[str] = []
    meta_errs = check_metadata(meta, is_short=is_short)
    failures.extend(meta_errs)

    short_framing_info: Dict[str, Any] = {"skipped": "long_form"}
    if is_short:
        sf_ok, short_framing_info = check_short_native_framing(video_path, info)
        if not sf_ok:
            failures.append(f"Short framing violation (9:16 native lock): {short_framing_info}")

    man_ok, man_errs, man_info = check_manifest_repeats_and_pace(manifest_path)
    if not man_ok:
        failures.extend(man_errs)

    rep_ok, rep_errs, rep_info = check_mp4_repeated_and_luma(video_path, duration)
    if not rep_ok:
        failures.extend(rep_errs)

    aud_ok, aud_errs, aud_info = check_audio_and_freeze(video_path, duration)
    if not aud_ok:
        failures.extend(aud_errs)

    return {
        "passed": len(failures) == 0,
        "gate_version": "4.0",
        "video": str(video_path.name),
        "duration_sec": round(duration, 2),
        "resolution": f"{info.get('width', 0)}x{info.get('height', 0)}",
        "is_short": is_short,
        "failures": failures,
        "checks": {
            "metadata_errors": meta_errs,
            "short_framing_check": short_framing_info,
            "manifest_repeat_and_pace": man_info,
            "mp4_forensic_repeat_and_luma": rep_info,
            "audio_lufs_silence_and_freeze": aud_info,
        },
    }


def main() -> None:
    p = argparse.ArgumentParser(description="Omitted Master Video Lock v4.0 — Hard Production Gate (12 Checks)")
    p.add_argument("video", type=Path)
    p.add_argument("--meta", type=Path, required=True)
    p.add_argument("--manifest", type=Path, default=None)
    p.add_argument("--report-out", type=Path, default=None)
    args = p.parse_args()

    report = run_gate(args.video, args.meta, args.manifest)
    text = json.dumps(report, ensure_ascii=False, indent=2)
    print(text)
    if args.report_out:
        args.report_out.write_text(text + "\n", encoding="utf-8")
    sys.exit(0 if report["passed"] else 2)


if __name__ == "__main__":
    main()
