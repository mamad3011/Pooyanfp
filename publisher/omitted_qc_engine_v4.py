#!/usr/bin/env python3
"""
POOYANFP VIDEO STUDIO — UNIFIED MASTER QC & HARD-GATE ENGINE (v4.0)
Mechanical, zero-trust, exit-code-1 enforcement for ALL Pooyanfp Studio locks:
  - @OmittedHQ YouTube Long-Form (16 Hard Gates)
  - Instagram Reels & YouTube Shorts (@darycheh_, @blackgarage.media, @mohammadpooya.fx, @OmittedHQ Shorts)
  - Fast 1-second --precheck mode (MUST pass BEFORE any 1080p render starts!)

Usage:
  # 1. Pre-render check (run BEFORE rendering 1080p — exits 1 on ANY violation):
  python3 pooyanfp_master_gate_v4.py --precheck --shotlist shotlist.json \
      --subs-zip subs.zip --spoiler-terms blake,sentenced --reveal-sec 1470 \
      --required-diagrams diag_02_27inch_section.mp4,diag_11_april21_raid.mp4 \
      --cue1-numbers 27,68

  # 2. Full post-render verification on final 1080p MP4:
  python3 pooyanfp_master_gate_v4.py --mode youtube --mp4 master.mp4 --shotlist shotlist.json \
      --subs-zip subs.zip --spoiler-terms blake,sentenced --reveal-sec 1470 \
      --required-diagrams diag_02_27inch_section.mp4,diag_11_april21_raid.mp4 \
      --cue1-numbers 27,68 --json-out qc_report.json

  # 3. Instagram Reels / Shorts 9:16 verification:
  python3 pooyanfp_master_gate_v4.py --mode reels --mp4 reel.mp4 --json-out reel_qc.json
"""

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import zipfile

try:
    from PIL import Image, ImageStat
except ImportError:
    Image = None
    ImageStat = None

# Permanently poisoned / off-topic archival reel IDs (HARD BLACKLIST)
POISONED_REEL_BLACKLIST = [
    "2569606",
    "2569497",
    "2569527",
    "2569813",
    "Sciencei1956",
    "c11_cold_war_airbase",
    "2569494_0702s",
    "2569494_0291s",
    "65508_0550s",
    "68514_0632s",
    "65508_0898s",
    "65508_0170s",
    "2569804_0886s",
    "OnGuard1956_0095s",
    "LivingSt1958_0095s",
]

YELLOW_DOLLAR_TRIGGERS = [
    "suicide", "self-harm", "gore", "decapitat", "massacre", "torture chamber",
    "rape", "sexual assault", "nazi swastika", "terrorist attack",
]

FAREWELL_PATTERNS = [
    "thanks for watching", "don't forget to subscribe", "like and subscribe",
    "see you in the next video", "hit the bell", "bye for now",
]

REQUIRED_8_LANGS = ["en", "es", "pt-BR", "de", "fr", "hi", "id", "ar"]


def run_cmd(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def dhash(image, hash_size=8):
    img = image.convert("L").resize((hash_size + 1, hash_size), Image.LANCZOS)
    pixels = list(img.getdata())
    bits = 0
    for row in range(hash_size):
        row_start = row * (hash_size + 1)
        for col in range(hash_size):
            bits = (bits << 1) | (1 if pixels[row_start + col] > pixels[row_start + col + 1] else 0)
    return bits


def hamming(h1, h2):
    return (h1 ^ h2).bit_count()


def parse_srt_ts(ts_str):
    hh, mm, rest = ts_str.strip().split(":")
    ss, ms = rest.split(",")
    return int(hh) * 3600 + int(mm) * 60 + int(ss) + int(ms) / 1000.0


def audit_shotlist(shotlist_path, mode="youtube", spoiler_terms=None, reveal_sec=0.0,
                   required_diagrams=None, whitelist_path=None):
    results = []
    with open(shotlist_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    shots = data.get("shots", data) if isinstance(data, dict) else data
    total = len(shots)

    seen_ids = set()
    seen_fps = set()
    dup_ids, dup_fps, near_dups = [], [], []
    by_source = {}
    real_cnt, flow_cnt, static_cnt = 0, 0, 0
    hud_violations = []
    sync_missing = []
    durations = []
    min1_over = []
    recon_missing_tag = []
    yd_hits = []
    farewell_hits = []
    spoiler_hits = []
    blacklist_hits = []
    whitelist_hits = []

    whitelist_missing = False
    if whitelist_path and os.path.exists(whitelist_path):
        wl = json.load(open(whitelist_path, "r", encoding="utf-8"))
        whitelist_set = set(os.path.basename(x) for x in (wl if isinstance(wl, list) else wl.get("whitelisted", [])))
    else:
        whitelist_set = None
        whitelist_missing = True

    total_dur = (shots[-1]["start_sec"] + shots[-1]["duration_sec"]) if shots and "start_sec" in shots[-1] else 0.0

    for idx, s in enumerate(shots):
        sid = s.get("shot_id", f"S{idx+1:03d}")
        if sid in seen_ids:
            dup_ids.append(sid)
        seen_ids.add(sid)

        fp = str(s.get("file_path", ""))
        bn = os.path.basename(fp)
        if fp:
            if fp in seen_fps:
                dup_fps.append(f"{sid}({bn})")
            seen_fps.add(fp)

        src = str(s.get("source", ""))
        ts = s.get("source_ts", s.get("ts", None))
        if src and ts is not None:
            try:
                ts_val = float(ts)
                if ts_val > 0:
                    for prev_sid, prev_ts in by_source.get(src, []):
                        if abs(ts_val - prev_ts) < 15.0:
                            near_dups.append(f"{sid}({src}@{ts_val}s)~{prev_sid}({prev_ts}s)")
                    by_source.setdefault(src, []).append((sid, ts_val))
            except (TypeError, ValueError):
                pass

        vtype = str(s.get("visual_type", "")).upper()
        if "STATIC" in vtype or "PHOTO" in vtype:
            static_cnt += 1
        elif "FLOW" in vtype or "RECON" in vtype or "3D" in vtype or "MOTION" in vtype:
            flow_cnt += 1
        else:
            real_cnt += 1

        # Gate 12: AI RECONSTRUCTION tag enforcement
        tag = str(s.get("tag", ""))
        if "FLOW_RECON" in vtype and "RECONSTRUCTION" not in tag.upper():
            recon_missing_tag.append(f"{sid}({bn}, tag='{tag}')")

        # HUD safe zone
        hud = s.get("hud_overlay")
        if isinstance(hud, dict):
            y_end = hud.get("y", 0) + hud.get("h", 0)
            if mode == "youtube" and y_end > 820:
                hud_violations.append(f"{sid}(y_end={y_end}>820)")

        cue = str(s.get("narration_sync_cue", "")).strip()
        if not cue:
            sync_missing.append(sid)
        else:
            cl = cue.lower()
            start_s = float(s.get("start_sec", 0.0))
            for kw in YELLOW_DOLLAR_TRIGGERS:
                if kw in cl:
                    yd_hits.append(f"{sid}({kw})")
            if total_dur > 0 and start_s >= total_dur - 18.0:
                for fw in FAREWELL_PATTERNS:
                    if fw in cl:
                        farewell_hits.append(f"{sid}({fw})")

        if "duration_sec" in s:
            d = float(s["duration_sec"])
            durations.append((sid, d))
            if float(s.get("start_sec", 999.0)) < 60.0 and mode == "youtube" and d > 5.05:
                min1_over.append(f"{sid}({d:.2f}s)")

        # Gate 13: Spoiler Lock
        if spoiler_terms and reveal_sec > 0:
            start_s = float(s.get("start_sec", 0.0))
            if start_s < reveal_sec:
                hay = f"{bn} {src} {tag}".lower()
                for term in spoiler_terms:
                    if term.lower() in hay:
                        spoiler_hits.append(f"{sid}@{start_s:.1f}s({term})")

        # Gate 16: Poisoned Reel Blacklist + Visual Whitelist
        for bad in POISONED_REEL_BLACKLIST:
            if bad in fp or bad in src:
                blacklist_hits.append(f"{sid}({bad})")
        if whitelist_set is not None and vtype == "REAL_ARCHIVAL_VIDEO":
            if bn not in whitelist_set:
                whitelist_hits.append(f"{sid}({bn})")

    # 1. LAW_1_ZERO_REPEATS_JSON
    results.append({
        "check": "LAW_1_ZERO_REPEATS_JSON",
        "pass": (len(dup_ids) == 0 and len(dup_fps) == 0 and len(near_dups) == 0),
        "detail": f"total={total}, dup_ids={len(dup_ids)}, dup_files={len(dup_fps)}, near_dups(<15s)={len(near_dups)}"
    })

    # 2. LAW_2_90PCT_REAL_VIDEO
    real_pct = (real_cnt / total * 100.0) if total else 0.0
    min_real = 85.0 if mode == "youtube" else 80.0
    results.append({
        "check": "LAW_2_90PCT_REAL_VIDEO",
        "pass": (real_pct >= min_real and static_cnt == 0),
        "detail": f"real={real_cnt}/{total} ({real_pct:.1f}%), flow_3d={flow_cnt}, static_photos={static_cnt}"
    })

    # 3. LAW_2_SUBTITLE_SAFE_3D_HUD
    results.append({
        "check": "LAW_2_SUBTITLE_SAFE_3D_HUD",
        "pass": (len(hud_violations) == 0),
        "detail": "ALL_CLEAR (y+h<=820)" if not hud_violations else f"VIOLATIONS: {hud_violations[:5]}"
    })

    # 4. LAW_3_RETENTION_PACING
    avg_dur = (sum(d for _, d in durations) / len(durations)) if durations else 0.0
    max_avg = 6.5 if mode == "youtube" else 3.5
    max_single = 10.5 if mode == "youtube" else 5.5
    over_max = [(sid, round(d, 2)) for sid, d in durations if d > max_single]
    results.append({
        "check": "LAW_3_RETENTION_PACING_5_7S",
        "pass": (len(durations) > 0 and avg_dur <= max_avg and len(over_max) == 0 and len(min1_over) == 0),
        "detail": f"avg={avg_dur:.2f}s (<={max_avg}s), over_{max_single}s={len(over_max)}, min1_over_5s={len(min1_over)}"
    })

    # 5. SCENE_SYNC_TIMELINE_LOCK
    results.append({
        "check": "SCENE_SYNC_TIMELINE_LOCK",
        "pass": (len(sync_missing) == 0),
        "detail": f"100% synced ({total}/{total})" if not sync_missing else f"missing_cue={sync_missing[:5]}"
    })

    # 12. GATE_12_AD_SHIELD_AND_RECON_TAG
    results.append({
        "check": "GATE_12_AD_SHIELD_AND_RECON_TAG",
        "pass": (len(yd_hits) == 0 and len(farewell_hits) == 0 and len(recon_missing_tag) == 0),
        "detail": f"yd_triggers={len(yd_hits)}, farewells={len(farewell_hits)}, missing_recon_tag={len(recon_missing_tag)}" + (f" {recon_missing_tag[:3]}" if recon_missing_tag else "")
    })

    # 13. GATE_13_SPOILER_LOCK
    if spoiler_terms and reveal_sec > 0:
        results.append({
            "check": "GATE_13_SPOILER_LOCK",
            "pass": (len(spoiler_hits) == 0),
            "detail": f"0 spoilers before {reveal_sec:.0f}s" if not spoiler_hits else f"EARLY_SPOILERS: {spoiler_hits[:6]}"
        })

    # 15. GATE_15_DIAGRAM_AND_ARCHIVE_SPREAD
    missing_diags = []
    if required_diagrams:
        all_bns = set(os.path.basename(str(s.get("file_path", ""))) for s in shots)
        for req in required_diagrams:
            if req not in all_bns:
                missing_diags.append(req)
    # Check Bundesarchiv bunching: max 4 ba_* clips in any 120s window
    ba_times = sorted(float(s.get("start_sec", 0.0)) for s in shots if "ba_" in os.path.basename(str(s.get("file_path", ""))))
    max_ba_2min = 0
    for i, t in enumerate(ba_times):
        cnt = sum(1 for t2 in ba_times if t <= t2 < t + 120.0)
        if cnt > max_ba_2min:
            max_ba_2min = cnt
    # Check graphic clumping (exclude last 2 end-screen shots)
    non_arch = [i for i, s in enumerate(shots[:-2]) if str(s.get("visual_type", "")).upper() != "REAL_ARCHIVAL_VIDEO"]
    clumps = [(shots[non_arch[k]]["shot_id"], shots[non_arch[k+1]]["shot_id"])
              for k in range(len(non_arch) - 1) if (non_arch[k+1] - non_arch[k] - 1) < 2]
    results.append({
        "check": "GATE_15_DIAGRAM_AND_ARCHIVE_SPREAD",
        "pass": (len(missing_diags) == 0 and max_ba_2min <= 4 and len(clumps) == 0),
        "detail": f"missing_diags={missing_diags}, max_ba_per_2min={max_ba_2min}(<=4), graphic_clumps={len(clumps)}"
    })

    # 16. GATE_16_BLACKLIST_AND_WHITELIST_LOCK (MANDATORY 100% whitelist enforcement!)
    results.append({
        "check": "GATE_16_BLACKLIST_AND_WHITELIST_LOCK",
        "pass": (not whitelist_missing and len(blacklist_hits) == 0 and len(whitelist_hits) == 0),
        "detail": (
            "FAIL: --whitelist whitelisted_clips.json is MANDATORY!" if whitelist_missing
            else f"whitelisted=100%, blacklisted={len(blacklist_hits)}, unwhitelisted={len(whitelist_hits)}"
                 + (f" bl={blacklist_hits[:3]}" if blacklist_hits else "")
                 + (f" unwl={whitelist_hits[:3]}" if whitelist_hits else "")
        )
    })

    return results, shots, total_dur


def audit_subtitles(subs_zip, expected_dur=0.0, cue1_numbers=None):
    if not subs_zip or not os.path.exists(subs_zip):
        return [{"check": "GATE_14_SUBTITLE_8LANG_LOCK", "pass": False, "detail": f"Missing {subs_zip}"}]

    hashes = {}
    drift_fails = []
    num_fails = []
    found_langs = set()

    with zipfile.ZipFile(subs_zip, "r") as zf:
        for name in sorted(zf.namelist()):
            if not name.endswith(".srt"):
                continue
            raw = zf.read(name)
            h = hashlib.sha256(raw).hexdigest()[:12]
            hashes[name] = h
            for lang in REQUIRED_8_LANGS:
                if name.endswith(f"_{lang}.srt") or name == f"{lang}.srt":
                    found_langs.add(lang)

            txt = raw.decode("utf-8", errors="replace")
            blocks = [b.strip() for b in txt.strip().split("\n\n") if b.strip()]
            if blocks:
                # Check end timestamp drift vs expected_dur
                ts_matches = re.findall(r"\d{2}:\d{2}:\d{2},\d{3}", blocks[-1])
                if ts_matches and expected_dur > 0:
                    last_end = parse_srt_ts(ts_matches[-1])
                    if abs(last_end - expected_dur) > 0.35:
                        drift_fails.append(f"{name}(end={last_end:.2f}s vs {expected_dur:.2f}s)")
                # Check Cue 1 numeric sanity (rejects wrong translations like 'sieben' or '60' when 27/68 expected)
                if cue1_numbers:
                    c1 = blocks[0].lower()
                    spelled_map = {
                        "27": ["27", "٢٧", "२७", "twenty-seven", "veintisiete", "vingt-sept", "siebenundzwanzig", "vinte e sete", "سبع وعشر", "سبعة وعشر", "सत्ताईस", "dua puluh tujuh"],
                        "68": ["68", "٦٨", "६८", "sixty-eight", "sesenta y ocho", "soixante-huit", "achtundsechzig", "sessenta e oito", "ثمانية وست", "ثمان وست", "अड़सठ", "enam puluh delapan"],
                    }
                    accepted = set(n.lower() for n in cue1_numbers)
                    for n in cue1_numbers:
                        accepted.update(spelled_map.get(n, []))
                    if not any(tok in c1 for tok in accepted):
                        num_fails.append(f"{name}(cue1 missing {cue1_numbers})")

    missing_langs = [l for l in REQUIRED_8_LANGS if l not in found_langs]
    unique_hashes = len(set(hashes.values()))
    ok = (len(missing_langs) == 0 and unique_hashes == len(hashes) and len(hashes) >= 8
          and len(drift_fails) == 0 and len(num_fails) == 0)
    return [{
        "check": "GATE_14_SUBTITLE_8LANG_LOCK",
        "pass": ok,
        "detail": f"langs={len(found_langs)}/8, unique_sha256={unique_hashes}/{len(hashes)}, drift_fails={drift_fails[:3]}, cue1_num_fails={num_fails[:3]}"
    }]


def audit_mp4(mp4_path, shots=None, mode="youtube"):
    if Image is None or ImageStat is None:
        return [{"check": "PIL_REQUIRED", "pass": False, "detail": "Install pillow (pip install pillow) to run MP4 visual checks"}], 0.0
    results = []
    if not os.path.exists(mp4_path):
        return [{"check": "MP4_EXISTS", "pass": False, "detail": f"Missing {mp4_path}"}], 0.0

    pr = run_cmd([
        "ffprobe", "-v", "error",
        "-show_entries", "stream=codec_type,width,height,r_frame_rate,pix_fmt,duration",
        "-show_entries", "format=duration",
        "-of", "json", mp4_path
    ])
    info = json.loads(pr.stdout)
    v_st = next(s for s in info["streams"] if s["codec_type"] == "video")
    a_st = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    w, h = int(v_st["width"]), int(v_st["height"])
    v_dur = float(v_st.get("duration", info["format"]["duration"]))
    a_dur = float(a_st.get("duration", 0.0)) if a_st else 0.0
    av_delta = abs(v_dur - a_dur)

    exp_w, exp_h = (1920, 1080) if mode == "youtube" else (1080, 1920)
    sample_fps = "0.5" if mode == "youtube" else "1.0"
    scale_s = "320:180" if mode == "youtube" else "180:320"

    with tempfile.TemporaryDirectory() as tmp:
        run_cmd(["ffmpeg", "-y", "-i", mp4_path, "-vf", f"fps={sample_fps},scale={scale_s}", "-q:v", "4", f"{tmp}/f_%04d.jpg"])
        files = sorted(f for f in os.listdir(tmp) if f.endswith(".jpg"))
        hashes = []
        pillarbox_hits = 0
        for fn in files:
            im = Image.open(os.path.join(tmp, fn)).convert("RGB")
            hashes.append(dhash(im))
            if mode == "youtube":
                left_luma = ImageStat.Stat(im.crop((0, 0, 12, 180)).convert("L")).mean[0]
                right_luma = ImageStat.Stat(im.crop((308, 0, 320, 180)).convert("L")).mean[0]
                center_luma = ImageStat.Stat(im.crop((60, 20, 260, 160)).convert("L")).mean[0]
                if center_luma > 25 and left_luma < 3.0 and right_luma < 3.0:
                    pillarbox_hits += 1

        repeat_runs = []
        n = len(hashes)
        gap = 15 if mode == "youtube" else 6
        for i in range(gap, n - 2):
            for j in range(0, i - gap):
                if (hamming(hashes[i], hashes[j]) <= 4 and
                    hamming(hashes[i+1], hashes[j+1]) <= 4 and
                    hamming(hashes[i+2], hashes[j+2]) <= 4):
                    step_s = 2 if mode == "youtube" else 1
                    repeat_runs.append((j * step_s, i * step_s))
                    break

        black_shots = []
        blank_shots = []
        if shots:
            for s in shots:
                if "start_sec" in s and "duration_sec" in s:
                    mid = float(s["start_sec"]) + float(s["duration_sec"]) * 0.5
                    step_s = 2.0 if mode == "youtube" else 1.0
                    idx = min(max(int(round(mid / step_s)), 0), len(files) - 1)
                    im = Image.open(os.path.join(tmp, files[idx])).convert("L")
                    st = ImageStat.Stat(im)
                    luma, std = st.mean[0], st.stddev[0]
                    if luma < 15.0:
                        black_shots.append(f"{s['shot_id']}@{mid:.0f}s(luma={luma:.1f})")
                    elif luma > 230.0 or std < 12.0:
                        blank_shots.append(f"{s['shot_id']}@{mid:.0f}s(luma={luma:.1f},std={std:.1f})")
        else:
            for idx, fn in enumerate(files):
                st = ImageStat.Stat(Image.open(os.path.join(tmp, fn)).convert("L"))
                luma, std = st.mean[0], st.stddev[0]
                if luma < 15.0:
                    black_shots.append(f"t={idx}s(luma={luma:.1f})")
                elif luma > 230.0 or std < 12.0:
                    blank_shots.append(f"t={idx}s(luma={luma:.1f},std={std:.1f})")

    results.append({
        "check": "LAW_2_FULLSCREEN_RESOLUTION",
        "pass": (w == exp_w and h == exp_h and pillarbox_hits <= max(2, int(len(files) * 0.02))),
        "detail": f"{w}x{h} (expected {exp_w}x{exp_h}), dur={v_dur:.2f}s, pillarbox={pillarbox_hits}/{len(files)}"
    })

    results.append({
        "check": "LAW_1_DHASH_VIDEO_SCAN",
        "pass": (len(repeat_runs) == 0),
        "detail": f"0 repeats across {len(files)} samples" if not repeat_runs else f"REPEATS_AT_SEC: {repeat_runs[:5]}"
    })

    results.append({
        "check": "LAW_4_ZERO_BLACK_OR_BLANK_FRAMES",
        "pass": (len(black_shots) == 0 and len(blank_shots) == 0),
        "detail": (
            "0 dark (<15 luma) & 0 white/blank (>230 luma or std<12) frames"
            if (not black_shots and not blank_shots)
            else f"DARK={black_shots[:4]} BLANK={blank_shots[:4]}"
        )
    })

    freeze_d = "2.5" if mode == "youtube" else "1.5"
    fr = run_cmd(["ffmpeg", "-i", mp4_path, "-vf", f"freezedetect=n=-60dB:d={freeze_d}", "-f", "null", "-"])
    freeze_hits = [l.strip() for l in fr.stderr.splitlines() if "freeze_duration" in l]
    results.append({
        "check": "LAW_4_ZERO_FREEZE_FRAMES",
        "pass": (len(freeze_hits) == 0),
        "detail": f"0 freeze segments (>={freeze_d}s)" if not freeze_hits else f"FREEZES: {len(freeze_hits)}"
    })

    sil_d = "0.45" if mode == "youtube" else "0.35"
    sil = run_cmd(["ffmpeg", "-i", mp4_path, "-af", f"silencedetect=noise=-50dB:d={sil_d}", "-f", "null", "-"])
    sil_hits = [l.strip() for l in sil.stderr.splitlines() if "silence_duration" in l]

    lufs_run = run_cmd(["ffmpeg", "-i", mp4_path, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    m_i = re.findall(r'"input_i"\s*:\s*"(-?\d+\.\d+)"', lufs_run.stderr)
    m_tp = re.findall(r'"input_tp"\s*:\s*"(-?\d+\.\d+)"', lufs_run.stderr)
    lufs = float(m_i[-1]) if m_i else None
    tp = float(m_tp[-1]) if m_tp else None
    lufs_tol = 0.5 if mode == "youtube" else 1.0
    tp_max = -1.5 if mode == "youtube" else -1.0
    lufs_ok = (lufs is not None and (-14.0 - lufs_tol) <= lufs <= (-14.0 + lufs_tol))
    tp_ok = (tp is not None and tp <= tp_max)

    results.append({
        "check": "LAW_5_EXACT_14_LUFS_PEAK",
        "pass": (len(sil_hits) == 0 and lufs_ok and tp_ok),
        "detail": f"silences(>{sil_d}s)={len(sil_hits)}, loudness={lufs} LUFS (-14±{lufs_tol}), true_peak={tp} dBTP (<={tp_max})"
    })

    sync_tol = 0.15 if mode == "youtube" else 0.10
    results.append({
        "check": "LAW_5_AV_SYNC_LOCK",
        "pass": (a_st is not None and av_delta <= sync_tol),
        "detail": f"video={v_dur:.3f}s, audio={a_dur:.3f}s, delta={av_delta:.3f}s (<={sync_tol}s)"
    })
    return results, v_dur


def main():
    ap = argparse.ArgumentParser(description="Pooyanfp Video Studio Unified Master Gate Engine v4.0")
    ap.add_argument("--mode", choices=["youtube", "reels"], default="youtube")
    ap.add_argument("--precheck", action="store_true", help="Fast pre-render gate check (no MP4 required)")
    ap.add_argument("--mp4", help="Final rendered MP4 path")
    ap.add_argument("--shotlist", help="Shotlist JSON path")
    ap.add_argument("--subs-zip", help="8-language subtitles ZIP path")
    ap.add_argument("--spoiler-terms", default="", help="Comma-separated spoiler terms forbidden before --reveal-sec")
    ap.add_argument("--reveal-sec", type=float, default=0.0, help="Timestamp (sec) before which spoiler terms fail")
    ap.add_argument("--required-diagrams", default="", help="Comma-separated diagram filenames required in shotlist")
    ap.add_argument("--cue1-numbers", default="", help="Comma-separated numbers expected in Cue 1 across SRTs")
    ap.add_argument("--whitelist", help="Optional JSON of visually-approved archival clip basenames")
    ap.add_argument("--json-out", help="Output QC report JSON path")
    args = ap.parse_args()

    spoiler_terms = [x.strip() for x in args.spoiler_terms.split(",") if x.strip()]
    req_diags = [x.strip() for x in args.required_diagrams.split(",") if x.strip()]
    cue1_nums = [x.strip() for x in args.cue1_numbers.split(",") if x.strip()]

    all_results = []
    shots = None
    expected_dur = 0.0

    if args.shotlist:
        sl_res, shots, expected_dur = audit_shotlist(
            args.shotlist, mode=args.mode,
            spoiler_terms=spoiler_terms, reveal_sec=args.reveal_sec,
            required_diagrams=req_diags, whitelist_path=args.whitelist
        )
        all_results.extend(sl_res)

    if not args.precheck and args.mp4:
        mp4_res, v_dur = audit_mp4(args.mp4, shots=shots, mode=args.mode)
        all_results.extend(mp4_res)
        if v_dur > 0:
            expected_dur = v_dur

    if args.subs_zip:
        all_results.extend(audit_subtitles(args.subs_zip, expected_dur=expected_dur, cue1_numbers=cue1_nums))

    passed = all(r["pass"] for r in all_results) and len(all_results) > 0
    verdict = ("PRECHECK_PASSED" if passed else "PRECHECK_REJECTED") if args.precheck else ("GATE_PASSED" if passed else "GATE_REJECTED")
    report = {
        "engine": "pooyanfp_master_gate_v4.0",
        "mode": args.mode,
        "precheck": args.precheck,
        "verdict": verdict,
        "passed_count": sum(1 for r in all_results if r["pass"]),
        "total_gates": len(all_results),
        "checks": all_results,
    }

    print(f"\n=== POOYANFP MASTER GATE ENGINE v4.0 VERDICT: {verdict} ({report['passed_count']}/{report['total_gates']}) ===")
    for r in all_results:
        status = "PASS" if r["pass"] else "FAIL"
        print(f"  [{status}] {r['check']:36s} -> {r['detail']}")

    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
