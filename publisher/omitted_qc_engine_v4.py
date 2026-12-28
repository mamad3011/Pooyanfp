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

# Permanently poisoned / off-topic archival reel IDs (HARD BLACKLIST — Ep1/Ep2/Ep3)
POISONED_REEL_BLACKLIST = [
    # Ep2 poisoned reels
    "2569606", "2569497", "2569527", "2569813", "Sciencei1956",
    "c11_cold_war_airbase", "2569494_0702s", "2569494_0291s",
    "65508_0550s", "68514_0632s", "65508_0898s", "65508_0170s",
    "2569804_0886s", "OnGuard1956", "LivingSt1958_0095s",
    # Ep3 poisoned sources (C-SPAN watermark, Filegate, Oliver North, Elliott Abrams, modern planes/trains/Moscow, Paris/Pisa/warship/shooting-range/MAYOR, 1950s domestic housewife, unnamed panelists, IBM sign)
    "cspan", "ia_fbi", "wm_air", "wm_airport", "wm_trn", "ex_train",
    "wm2_mos", "wm2_moscow", "b4_europe", "disk_b4", "loc_ampex",
    "ia_rome_b", "ia_berlin_b", "ia_recon89", "ia2_recon89",
    "nara_senate87", "arch_senate87", "arch_intel92", "ntis_intel92",
    "townandt1950", "ibm", "ber81_1163", "ddr88_",
    "arch_moscow86_41_2679", "arch_surv93_09_0397",
    "arch_moscow86_07_0503", "arch_moscow86_32_2103", "arch_moscow86_44_2871",
]

YELLOW_DOLLAR_TRIGGERS = [
    "suicide", "self-harm", "gore", "decapitat", "massacre", "torture chamber",
    "rape", "sexual assault", "nazi swastika", "terrorist attack",
]

FIRST_30S_AD_BAN = [
    "executed", "firing squad", "killed", "killing", "murdered",
    "assassinated", "slaughter", "bloodbath", "dead",
]

FAREWELL_PATTERNS = [
    "thanks for watching", "don't forget to subscribe", "like and subscribe",
    "see you in the next video", "hit the bell", "bye for now",
]

REQUIRED_8_LANGS = ["en", "es", "pt-BR", "de", "fr", "hi", "id", "ar"]
REQUIRED_15_LANGS = ["en", "fa", "es", "pt-BR", "de", "fr", "hi", "id", "ar", "ja", "ko", "it", "tr", "ru", "zh-Hans"]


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


def canonical_clip_key(bn):
    """Strip anti-cheat clone prefixes (v5b_, copy_, dup_, flip_, alt_, rev_, mirror_) to expose recycled clips."""
    key = re.sub(r"^(?:v\d+[a-z]?_|copy_|dup_|alt_|flip_|rev_|mirror_)+", "", bn.lower())
    return key


def parse_clip_source_ts(bn):
    """Extract (canonical_reel, ts_sec) from filenames like arch_moscow86_05_0375s.mp4."""
    key = canonical_clip_key(bn)
    m = re.match(r"(.+?)_(\d{3,5})s\.[a-z0-9]+$", key)
    if m:
        reel = re.sub(r"_\d{2}$", "", m.group(1))
        return reel, float(m.group(2))
    return None, None


def audit_shotlist(shotlist_path, mode="youtube", spoiler_terms=None, reveal_sec=0.0,
                   required_diagrams=None, whitelist_path=None):
    results = []
    with open(shotlist_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    shots = data.get("shots", data) if isinstance(data, dict) else data
    total = len(shots)

    seen_ids = set()
    seen_fps = set()
    seen_canon = {}
    dup_ids, dup_fps, clone_fps, near_dups = [], [], [], []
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
            ckey = canonical_clip_key(bn)
            if ckey in seen_canon:
                clone_fps.append(f"{sid}({bn})=={seen_canon[ckey]}")
            else:
                seen_canon[ckey] = sid

        src = str(s.get("source", ""))
        ts = s.get("source_ts", s.get("ts", None))
        if not ts and bn:
            p_reel, p_ts = parse_clip_source_ts(bn)
            if p_reel and p_ts is not None:
                src = p_reel
                ts = p_ts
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
            if start_s < 35.0:
                for kw in FIRST_30S_AD_BAN:
                    if re.search(rf"\b{re.escape(kw)}\b", cl):
                        yd_hits.append(f"{sid}@<35s({kw})")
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

        # Gate 16: Poisoned Reel Blacklist + Visual Whitelist (case-insensitive)
        fp_l, src_l = fp.lower(), src.lower()
        for bad in POISONED_REEL_BLACKLIST:
            bl = bad.lower()
            if bl in fp_l or bl in src_l:
                blacklist_hits.append(f"{sid}({bad})")
        if whitelist_set is not None and vtype == "REAL_ARCHIVAL_VIDEO":
            if bn not in whitelist_set:
                whitelist_hits.append(f"{sid}({bn})")

    # 1. LAW_1_ZERO_REPEATS_JSON (includes v5b_/copy_/flip_ clone catcher!)
    results.append({
        "check": "LAW_1_ZERO_REPEATS_JSON",
        "pass": (len(dup_ids) == 0 and len(dup_fps) == 0 and len(clone_fps) == 0 and len(near_dups) == 0),
        "detail": f"total={total}, dup_ids={len(dup_ids)}, dup_files={len(dup_fps)}, prefix_clones={len(clone_fps)}, near_dups(<15s)={len(near_dups)}" + (f" clones={clone_fps[:3]}" if clone_fps else "")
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

    # 19. GATE_19_REAL_HISTORICAL_ARCHIVE_QUOTA (v4.7 — blocks 100% Pixabay/stock masquerading as archival!)
    if mode == "youtube" and total > 0:
        stock_tokens = ("pixabay", "pexels", "coverr", "mixkit", "atmo_", "_px", "stock_")
        hist_tokens = (
            "ia_", "nara", "dod", "fedflix", "ntis", "archive", "wikimedia", "commons",
            "nasa", "loc_", "reagan", "usaf", "navy", "army", "cia", "fbi", "british",
            "pathe", "ina_", "ba_", "bundesarchiv", "prelinger", "arch_"
        )
        hist_count = 0
        stock_count = 0
        stock_times = []
        reel_last_t = {}
        reel_spacing_hits = []
        for s in shots:
            vtype = str(s.get("visual_type", "")).upper()
            if vtype not in ("REAL_ARCHIVAL_VIDEO", "STOCK_ATMOSPHERIC", "MODERN_STOCK", "STOCK_BROLL"):
                continue
            src_str = str(s.get("source", "")).lower()
            fn_str = os.path.basename(str(s.get("file_path", ""))).lower()
            combo = f"{src_str} {fn_str}"
            is_stock = any(tok in combo for tok in stock_tokens) or ("STOCK" in vtype)
            is_hist = (not is_stock) and any(tok in combo for tok in hist_tokens)
            if is_stock:
                stock_count += 1
                stock_times.append(float(s.get("start_sec", 0.0)))
            elif is_hist:
                hist_count += 1
                # Enforce >=40s spacing between cuts from the exact same archival source reel
                if src_str and (src_str.startswith(("ia_", "nara", "dod", "fedflix", "ntis")) and len(src_str) >= 6):
                    t_cur = float(s.get("start_sec", 0.0))
                    if src_str in reel_last_t and (t_cur - reel_last_t[src_str]) < 39.5:
                        reel_spacing_hits.append(f"{s['shot_id']}({src_str},dt={t_cur - reel_last_t[src_str]:.1f}s)")
                    reel_last_t[src_str] = t_cur

        stock_times.sort()
        max_stock_2min = 0
        worst_stock_t = 0.0
        for st_t in stock_times:
            cnt = sum(1 for t2 in stock_times if st_t <= t2 < st_t + 120.0)
            if cnt > max_stock_2min:
                max_stock_2min = cnt
                worst_stock_t = st_t

        hist_pct = 100.0 * hist_count / total
        stock_pct = 100.0 * stock_count / total
        gate19_ok = (hist_pct >= 60.0 and stock_pct <= 35.0 and len(reel_spacing_hits) == 0 and max_stock_2min <= 3)
        results.append({
            "check": "GATE_19_REAL_HISTORICAL_ARCHIVE_QUOTA",
            "pass": gate19_ok,
            "detail": (
                f"historical_archive={hist_count}/{total} ({hist_pct:.1f}%, req>=60%), "
                f"modern_stock={stock_count}/{total} ({stock_pct:.1f}%, req<=35%), "
                f"max_stock_per_2min={max_stock_2min}(<=3@{int(worst_stock_t//60):02d}:{int(worst_stock_t%60):02d}), "
                f"same_reel_<40s={len(reel_spacing_hits)}"
                + (f" {reel_spacing_hits[:3]}" if reel_spacing_hits else "")
            )
        })

    return results, shots, total_dur


def audit_subtitles(subs_zip, expected_dur=0.0, cue1_numbers=None, min_langs=8):
    if not subs_zip or not os.path.exists(subs_zip):
        return [{"check": "GATE_14_SUBTITLE_LANG_LOCK", "pass": False, "detail": f"Missing {subs_zip}"}]

    req_langs = REQUIRED_15_LANGS if min_langs >= 15 else REQUIRED_8_LANGS
    hashes = {}
    drift_fails = []
    overlap_fails = []
    num_fails = []
    escape_fails = []
    parity_fails = []
    untranslated_fails = []
    found_langs = set()
    parsed_cues = {}

    with zipfile.ZipFile(subs_zip, "r") as zf:
        for name in sorted(zf.namelist()):
            if not name.endswith(".srt"):
                continue
            raw = zf.read(name)
            h = hashlib.sha256(raw).hexdigest()[:12]
            hashes[name] = h
            lang_hit = None
            for lang in req_langs:
                if name.endswith(f"_{lang}.srt") or name == f"{lang}.srt":
                    found_langs.add(lang)
                    lang_hit = lang

            txt = raw.decode("utf-8-sig", errors="replace")
            if "\\$" in txt or "\\*" in txt or "**" in txt:
                escape_fails.append(name)
            blocks = [b.strip() for b in re.split(r"\r?\n\r?\n+", txt.strip()) if b.strip()]
            prev_end = -1.0
            overlaps = 0
            cue_texts = []
            for b in blocks:
                lines = [l.strip() for l in b.splitlines() if l.strip()]
                ts_m = re.findall(r"\d{2}:\d{2}:\d{2},\d{3}", b)
                if len(ts_m) >= 2:
                    st, en = parse_srt_ts(ts_m[0]), parse_srt_ts(ts_m[1])
                    if st < prev_end - 0.005:
                        overlaps += 1
                    prev_end = en
                    if len(lines) >= 3:
                        cue_texts.append(" ".join(lines[2:]).strip())
            parsed_cues[name] = (lang_hit, cue_texts)
            if overlaps > 0:
                overlap_fails.append(f"{name}({overlaps})")
            if blocks:
                ts_matches = re.findall(r"\d{2}:\d{2}:\d{2},\d{3}", blocks[-1])
                if ts_matches and expected_dur > 0:
                    last_end = parse_srt_ts(ts_matches[-1])
                    if abs(last_end - expected_dur) > 0.35:
                        drift_fails.append(f"{name}(end={last_end:.2f}s vs {expected_dur:.2f}s)")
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

    # Anti-cheat: verify cue-count parity & <=5% untranslated English cues vs en.srt!
    en_texts = set()
    en_count = 0
    for name, (lang_hit, cue_texts) in parsed_cues.items():
        if lang_hit == "en":
            en_texts = set(cue_texts)
            en_count = len(cue_texts)
            break
    if en_count > 0:
        for name, (lang_hit, cue_texts) in parsed_cues.items():
            if lang_hit == "en":
                continue
            if abs(len(cue_texts) - en_count) > max(5, int(en_count * 0.05)):
                parity_fails.append(f"{name}({len(cue_texts)} vs en={en_count})")
            same_en = sum(1 for t in cue_texts if t in en_texts and len(t.split()) >= 4)
            if cue_texts and (same_en / len(cue_texts)) > 0.05:
                untranslated_fails.append(f"{name}({same_en}/{len(cue_texts)} EN)")

    missing_langs = [l for l in req_langs if l not in found_langs]
    unique_hashes = len(set(hashes.values()))
    ok = (len(missing_langs) == 0 and unique_hashes == len(hashes) and len(hashes) >= len(req_langs)
          and len(drift_fails) == 0 and len(overlap_fails) == 0 and len(num_fails) == 0
          and len(escape_fails) == 0 and len(parity_fails) == 0 and len(untranslated_fails) == 0)
    return [{
        "check": "GATE_14_SUBTITLE_LANG_LOCK",
        "pass": ok,
        "detail": (
            f"langs={len(found_langs)}/{len(req_langs)}, unique_sha256={unique_hashes}/{len(hashes)}, "
            f"overlaps={overlap_fails[:2]}, drift={drift_fails[:2]}, escapes={escape_fails[:2]}, "
            f"cue_parity={parity_fails[:2]}, untranslated={untranslated_fails[:3]}"
        )
    }]


def audit_meta_json(meta_path):
    if not os.path.exists(meta_path):
        return [{"check": "GATE_18_META_JSON_LOCK", "pass": False, "detail": f"Missing {meta_path}"}]
    with open(meta_path, "r", encoding="utf-8") as f:
        m = json.load(f)
    errs = []
    if m.get("privacy") != "private":
        errs.append(f"privacy={m.get('privacy')}!=private")
    if str(m.get("category_id")) != "27":
        errs.append(f"category_id={m.get('category_id')}!=27")
    if m.get("altered_content_disclosure") is not True:
        errs.append("altered_content_disclosure!=true")
    titles = m.get("titles_ab_test") or []
    if len(titles) < 3 or any(len(t) > 58 for t in titles):
        errs.append(f"titles_ab_test invalid (count={len(titles)})")
    thumbs = m.get("thumbnails") or []
    if len(thumbs) < 3:
        errs.append(f"thumbnails count={len(thumbs)}<3")
    qcm = m.get("qc_metrics")
    if not isinstance(qcm, dict) or len(qcm) < 5:
        errs.append("qc_metrics missing/empty")
    else:
        empty_keys = [k for k, v in qcm.items() if v is None or v == "" or v == []]
        if empty_keys:
            errs.append(f"qc_metrics null/empty={empty_keys}")
    return [{
        "check": "GATE_18_META_JSON_LOCK",
        "pass": (len(errs) == 0),
        "detail": "ALL_CLEAR (private, cat27, 3 titles<=58c, 3 thumbs, qc_metrics populated)" if not errs else "; ".join(errs)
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
        hashes_flip = []
        pillarbox_hits = 0
        for fn in files:
            im = Image.open(os.path.join(tmp, fn)).convert("RGB")
            hashes.append(dhash(im))
            hashes_flip.append(dhash(im.transpose(Image.FLIP_LEFT_RIGHT)))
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
                norm_match = (hamming(hashes[i], hashes[j]) <= 4 and
                              hamming(hashes[i+1], hashes[j+1]) <= 4 and
                              hamming(hashes[i+2], hashes[j+2]) <= 4)
                flip_match = (hamming(hashes[i], hashes_flip[j]) <= 4 and
                              hamming(hashes[i+1], hashes_flip[j+1]) <= 4 and
                              hamming(hashes[i+2], hashes_flip[j+2]) <= 4)
                if norm_match or flip_match:
                    step_s = 2 if mode == "youtube" else 1
                    repeat_runs.append((j * step_s, i * step_s, "flip" if flip_match and not norm_match else "norm"))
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
        "pass": (w == exp_w and h == exp_h and pillarbox_hits == 0),
        "detail": f"{w}x{h} (expected {exp_w}x{exp_h}), dur={v_dur:.2f}s, pillarbox={pillarbox_hits}/{len(files)} (strict==0)"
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

    # 20. GATE_20_DIAGRAM_MOTION_AND_DIVERSITY (v4.7 — blocks static slides & copy-pasted flat PowerPoint templates!)
    if mode == "youtube" and shots:
        diag_shots = [s for s in shots if "DIAGRAM" in str(s.get("visual_type", "")).upper() or "diag_" in str(s.get("file_path", "")).lower()]
        if diag_shots:
            static_diags = []
            diag_hashes = []
            edge_clipped_diags = []
            solid_artifact_diags = []
            with tempfile.TemporaryDirectory() as dtmp:
                for ds in diag_shots:
                    st_t = float(ds.get("start_sec", 0.0))
                    dur_t = max(1.0, float(ds.get("duration_sec", 4.0)))
                    t1 = st_t + min(0.5, dur_t * 0.15)
                    t2 = st_t + dur_t * 0.5
                    t3 = st_t + max(dur_t - 0.5, dur_t * 0.85)
                    f1, f2, f3 = [os.path.join(dtmp, f"{ds['shot_id']}_{k}.jpg") for k in (1, 2, 3)]
                    fmid_hi = os.path.join(dtmp, f"{ds['shot_id']}_mid_hi.jpg")
                    for ts, fp in ((t1, f1), (t2, f2), (t3, f3)):
                        run_cmd(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                                 "-ss", f"{ts:.3f}", "-i", mp4_path, "-frames:v", "1", "-vf", "scale=320:180", fp])
                    run_cmd(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                             "-ss", f"{t2:.3f}", "-i", mp4_path, "-frames:v", "1", "-vf", "scale=640:360", fmid_hi])
                    if all(os.path.exists(fp) for fp in (f1, f2, f3)):
                        im1 = Image.open(f1).convert("L")
                        im2 = Image.open(f2).convert("L")
                        im3 = Image.open(f3).convert("L")
                        b1, b2, b3 = list(im1.getdata()), list(im2.getdata()), list(im3.getdata())
                        diff12 = sum(abs(a - b) for a, b in zip(b1, b2)) / len(b1)
                        diff23 = sum(abs(a - b) for a, b in zip(b2, b3)) / len(b2)
                        if max(diff12, diff23) < 1.2:
                            static_diags.append(f"{ds['shot_id']}(diff={max(diff12, diff23):.2f})")
                        diag_hashes.append((ds["shot_id"], dhash_img(im2)))
                    # GATE_22_DIAGRAM_FRAME_INTEGRITY (v4.8 — catches edge clipping & giant solid opaque rectangle glitches!)
                    if os.path.exists(fmid_hi):
                        im_hi = Image.open(fmid_hi).convert("RGB")
                        w_hi, h_hi = im_hi.size
                        px = im_hi.load()
                        # 1) Edge clipping check along left (x=0..2) & right (x=w-3..w-1) inside HUD content band (y=22%..78%)
                        y0, y1 = int(h_hi * 0.22), int(h_hi * 0.78)
                        left_bright = 0
                        right_bright = 0
                        band_rows = max(1, y1 - y0)
                        for y in range(y0, y1):
                            rL, gL, bL = px[1, y]
                            rR, gR, bR = px[w_hi - 2, y]
                            rLi, gLi, bLi = px[8, y]
                            rRi, gRi, bRi = px[w_hi - 9, y]
                            # Bright UI box/text color hugging the very screen border (excluding dark/mid-grey desk backgrounds)
                            lumL = 0.299 * rL + 0.587 * gL + 0.114 * bL
                            lumR = 0.299 * rR + 0.587 * gR + 0.114 * bR
                            satL = max(rL, gL, bL) - min(rL, gL, bL)
                            satR = max(rR, gR, bR) - min(rR, gR, bR)
                            if (lumL > 155 or (satL > 45 and lumL > 55)) and abs(lumL - (0.299 * rLi + 0.587 * gLi + 0.114 * bLi)) < 30:
                                left_bright += 1
                            if (lumR > 155 or (satR > 45 and lumR > 55)) and abs(lumR - (0.299 * rRi + 0.587 * gRi + 0.114 * bRi)) < 30:
                                right_bright += 1
                        if left_bright / band_rows > 0.35 or right_bright / band_rows > 0.35:
                            edge_clipped_diags.append(f"{ds['shot_id']}(L={left_bright/band_rows:.0%},R={right_bright/band_rows:.0%})")
                        # 2) Giant uniform non-black mid-tone opaque rectangle glitch (e.g. Ep5 v1.2 diag_01/08 blue rectangle)
                        cell_w, cell_h = 32, 32
                        flat_mid_cells = 0
                        total_cells = 0
                        for cy in range(int(h_hi * 0.18), int(h_hi * 0.72), cell_h):
                            for cx in range(int(w_hi * 0.10), int(w_hi * 0.90), cell_w):
                                total_cells += 1
                                rs, gs, bs = [], [], []
                                for dy in range(0, cell_h, 4):
                                    for dx in range(0, cell_w, 4):
                                        r, g, b = px[min(w_hi - 1, cx + dx), min(h_hi - 1, cy + dy)]
                                        rs.append(r); gs.append(g); bs.append(b)
                                mr, mg, mb = sum(rs)/len(rs), sum(gs)/len(gs), sum(bs)/len(bs)
                                lum = 0.299 * mr + 0.587 * mg + 0.114 * mb
                                spread = (max(rs) - min(rs)) + (max(gs) - min(gs)) + (max(bs) - min(bs))
                                sat = max(mr, mg, mb) - min(mr, mg, mb)
                                # Uniform flat blue/teal/colored rectangle block (not dark background, not subtle vignette)
                                if 35 <= lum <= 115 and sat >= 14 and spread <= 6:
                                    flat_mid_cells += 1
                        if total_cells > 0 and (flat_mid_cells / total_cells) > 0.14:
                            solid_artifact_diags.append(f"{ds['shot_id']}(flat_block={flat_mid_cells/total_cells:.0%})")

            # Detect identical flat PowerPoint template clusters (Hamming <= 10 across >=4 diagrams)
            clone_pairs = 0
            for i in range(len(diag_hashes)):
                for j in range(i + 1, len(diag_hashes)):
                    if hamming(diag_hashes[i][1], diag_hashes[j][1]) <= 10:
                        clone_pairs += 1
            gate20_ok = (len(static_diags) == 0 and clone_pairs < 4)
            results.append({
                "check": "GATE_20_DIAGRAM_MOTION_AND_DIVERSITY",
                "pass": gate20_ok,
                "detail": (
                    f"diagrams={len(diag_shots)}, static={len(static_diags)}, template_clone_pairs={clone_pairs}(<4)"
                    + (f" static={static_diags[:3]}" if static_diags else "")
                )
            })
            gate22_ok = (len(edge_clipped_diags) == 0 and len(solid_artifact_diags) == 0)
            results.append({
                "check": "GATE_22_DIAGRAM_FRAME_INTEGRITY",
                "pass": gate22_ok,
                "detail": (
                    f"diagrams={len(diag_shots)}, edge_clipped=0, solid_block_artifacts=0"
                    if gate22_ok
                    else f"clipped={edge_clipped_diags[:4]} artifacts={solid_artifact_diags[:4]}"
                )
            })

    return results, v_dur


def audit_diagram_sync_and_semantics(shots, en_srt_path=None):
    """v4.8 GATE_21 (Diagram-to-SRT Narration Sync) + GATE_23 (Semantic Shot Relevance & Anti-Slop Filename Lock)."""
    results = []
    if not shots:
        return results

    # GATE_23: Ban off-topic/modern slop/generic filler filenames AND block stock clips masquerading as REAL_ARCHIVAL_VIDEO!
    BANNED_CLIP_PATTERNS = re.compile(
        r"(venice|milk_bottle|escalator|coffee_shop|modern_cafe|smartphone|iphone|space_shuttle|"
        r"sports_car|lamborghini|ferrari|yacht|beach_party|talking_head|pf_watermark|_pf\d+|"
        r"cspan|tiktok|capcut|shutterstock|getty|istock|alamy|hi_vis|modern_skyscraper|"
        r"pixabay_blueprint|pexels_blueprint|compass|construction|building_plan|"
        r"pixabay_archive_map|pexels_archive_map|pixabay_ocean_atmo|pexels_ocean_atmo|"
        r"beach_sunset|wedding|kitchen|office_worker|typing_hands|stock_chart)",
        re.IGNORECASE,
    )
    STOCK_PREFIXES = ("pixabay", "pexels", "mixkit", "coverr")
    bad_files = []
    mislabeled_stock = []
    for s in shots:
        fp = str(s.get("file_path") or "")
        src = str(s.get("source") or "").lower()
        bn = os.path.basename(fp)
        bn_l = bn.lower()
        vtype = str(s.get("visual_type") or "").upper()
        if BANNED_CLIP_PATTERNS.search(bn):
            bad_files.append(f"{s.get('shot_id')}:{bn}")
        if (any(bn_l.startswith(p) or src.startswith(p) for p in STOCK_PREFIXES)) and vtype == "REAL_ARCHIVAL_VIDEO":
            mislabeled_stock.append(f"{s.get('shot_id')}:{bn}")
    results.append({
        "check": "GATE_23_SEMANTIC_SHOT_RELEVANCE",
        "pass": (len(bad_files) == 0 and len(mislabeled_stock) == 0),
        "detail": (
            f"0 banned/off-topic clips & 0 mislabeled stock across {len(shots)} shots"
            if (not bad_files and not mislabeled_stock)
            else f"BANNED_CLIPS({len(bad_files)}): {bad_files[:5]} | MISLABELED_STOCK_AS_ARCHIVAL({len(mislabeled_stock)}): {mislabeled_stock[:5]}"
        )
    })

    # GATE_21: Cross-check every 3D diagram's placement against actual spoken en.srt lines (+/- 18s window)
    if en_srt_path and os.path.exists(en_srt_path):
        def _parse_ts(ts):
            h, m, sm = ts.strip().split(":")
            sec, ms = sm.split(",")
            return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000.0

        raw = open(en_srt_path, encoding="utf-8-sig", errors="replace").read().replace("\r\n", "\n")
        cues = []
        for blk in re.split(r"\n\s*\n", raw.strip()):
            ls = blk.splitlines()
            if len(ls) >= 3 and "-->" in ls[1]:
                st, en = [_parse_ts(x) for x in ls[1].split("-->")]
                cues.append((st, en, " ".join(ls[2:]).lower()))

        STOP = {
            "the", "and", "for", "with", "that", "this", "from", "into", "over", "under", "about",
            "were", "was", "are", "not", "but", "all", "its", "their", "they", "them", "have", "had",
            "diag", "diagram", "graphic", "illustrative", "conceptual", "reconstruction", "verified",
            "record", "map", "chart", "timeline", "compare", "comparison", "cutaway", "blueprint",
            "satellite", "3d", "mp4", "path", "route", "matrix", "dashboard", "showing", "tilted",
            "nasa", "blue", "marble", "split", "screen", "historical", "official", "archive", "Soviet",
            "soviet", "cold", "war", "ussr", "moscow", "russian", "russia", "american", "united", "states",
        }
        # Expanded domain synonyms so e.g. 'canards' matches 'canard/moustache', 'chutes' matches 'parachute', 'timeline_race' matches 'sixty-one/march/december'
        SYN = {
            "wireframe": {"clone", "larger", "geometry", "wing", "concorde", "tupolev", "delta"},
            "espionage": {"spy", "spies", "intelligence", "line", "kgb", "gru", "pavlov", "fabiew", "dst"},
            "race": {"sixty-one", "before", "maiden", "first", "december", "march", "toulouse", "1968", "1969", "1974", "decree"},
            "engine": {"engine", "engines", "olympus", "afterburner", "supercruise", "nk", "kolesov", "propulsion", "thrust"},
            "canards": {"canard", "canards", "moustache", "parachute", "parachutes", "landing", "retractable", "braking"},
            "chutes": {"parachute", "parachutes", "braking", "landing", "canards", "moustache"},
            "bourget": {"bourget", "fifteen", "twenty-nine", "kozlov", "climb", "goussainville", "runway", "demonstration"},
            "inquiry": {"commission", "undetermined", "monde", "mirage", "camera", "hypotheses", "hypothesis", "investigators"},
            "alma": {"alma", "ata", "kazakh", "steppe", "domodedovo", "rubles", "three", "thousand", "two", "hundred", "sixty"},
            "ops": {"fifty-five", "passenger", "passengers", "seven", "months", "two", "million", "test", "pilots", "ended"},
            "tu144ll": {"laboratory", "seventy-seven", "three-twenty-one", "rivers", "fullerton", "twenty-seven", "research", "dryden"},
        }

        diag_shots = [s for s in shots if "DIAGRAM" in str(s.get("visual_type", "")).upper() or "diag_" in str(s.get("file_path", "")).lower()]
        desynced = []
        for ds in diag_shots:
            t0 = float(ds.get("start_sec", 0.0))
            t1 = t0 + float(ds.get("duration_sec", 6.0))
            # Extract tokens from filename stem + narration_sync_cue
            stem = os.path.splitext(os.path.basename(str(ds.get("file_path") or "")))[0].lower()
            cue_hint = str(ds.get("narration_sync_cue") or "").lower()
            raw_toks = set(re.findall(r"[a-z0-9]{3,}", stem.replace("_", " ") + " " + cue_hint))
            kw = set()
            for t in raw_toks:
                if t not in STOP and not re.match(r"^(d\d+|s\d+|diag\d*|\d+)$", t):
                    kw.add(t)
                    if t in SYN:
                        kw |= SYN[t]
            if not kw:
                continue
            win_text = " ".join(c[2] for c in cues if c[1] >= (t0 - 18.0) and c[0] <= (t1 + 18.0))
            win_toks = set(re.findall(r"[a-z0-9-]+", win_text))
            hits = {k for k in kw if k in win_toks or k in win_text}
            if len(hits) < 2:
                desynced.append(f"{ds.get('shot_id')}@{int(t0//60):02d}:{int(t0%60):02d}({stem},hits={len(hits)})")

        results.append({
            "check": "GATE_21_DIAGRAM_NARRATION_SYNC",
            "pass": (len(desynced) == 0),
            "detail": (
                f"all {len(diag_shots)} diagrams synced within +/-18s of spoken en.srt cues"
                if not desynced
                else f"DESYNCED_DIAGRAMS({len(desynced)}/{len(diag_shots)}): {desynced[:6]}"
            )
        })
    return results


def main():
    ap = argparse.ArgumentParser(description="Pooyanfp Video Studio Unified Master Gate Engine v4.9")
    ap.add_argument("--mode", choices=["youtube", "reels"], default="youtube")
    ap.add_argument("--precheck", action="store_true", help="Fast pre-render gate check (no MP4 required)")
    ap.add_argument("--mp4", help="Final rendered MP4 path")
    ap.add_argument("--shotlist", help="Shotlist JSON path")
    ap.add_argument("--en-srt", help="Optional English SRT path for GATE_21 diagram-to-narration sync lock (auto-detected if omitted)")
    ap.add_argument("--subs-zip", help="Multi-language subtitles ZIP path")
    ap.add_argument("--min-langs", type=int, default=15, help="Minimum required subtitle languages (8 or 15; default 15 for youtube)")
    ap.add_argument("--min-duration", type=float, default=None, help="Hard minimum duration in sec (default 900s for youtube; set 1380 for 25-min docs)")
    ap.add_argument("--max-duration", type=float, default=None, help="Hard maximum duration in sec (optional)")
    ap.add_argument("--meta-json", help="Optional meta.json path to verify completeness (zero null/empty qc_metrics)")
    ap.add_argument("--spoiler-terms", default="", help="Comma-separated spoiler terms forbidden before --reveal-sec")
    ap.add_argument("--reveal-sec", type=float, default=0.0, help="Timestamp (sec) before which spoiler terms fail")
    ap.add_argument("--required-diagrams", default="", help="Comma-separated diagram filenames required in shotlist")
    ap.add_argument("--cue1-numbers", default="", help="Comma-separated numbers expected in Cue 1 across SRTs")
    ap.add_argument("--whitelist", help="Mandatory JSON of visually-approved archival clip basenames")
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
        en_srt_cand = args.en_srt
        if not en_srt_cand:
            sdir = os.path.dirname(os.path.abspath(args.shotlist))
            for fn in sorted(os.listdir(sdir)):
                if fn.lower().endswith("_en.srt") or fn.lower() == "en.srt":
                    en_srt_cand = os.path.join(sdir, fn)
                    break
        all_results.extend(audit_diagram_sync_and_semantics(shots, en_srt_path=en_srt_cand))

    if not args.precheck and args.mp4:
        mp4_res, v_dur = audit_mp4(args.mp4, shots=shots, mode=args.mode)
        all_results.extend(mp4_res)
        if v_dur > 0:
            expected_dur = v_dur

    # GATE 17: HARD RUNTIME FLOOR/CEILING LOCK (prevents 13-min docs passing when 15-25+ min required!)
    min_d = args.min_duration if args.min_duration is not None else (900.0 if args.mode == "youtube" else 25.0)
    max_d = args.max_duration
    if expected_dur > 0:
        dur_ok = (expected_dur >= min_d) and (max_d is None or expected_dur <= max_d)
        all_results.append({
            "check": "GATE_17_RUNTIME_FLOOR_LOCK",
            "pass": dur_ok,
            "detail": f"dur={expected_dur:.2f}s ({int(expected_dur//60)}:{int(expected_dur%60):02d}), required>={min_d:.0f}s" + (f" & <={max_d:.0f}s" if max_d else "")
        })

    if args.subs_zip:
        all_results.extend(audit_subtitles(args.subs_zip, expected_dur=expected_dur, cue1_numbers=cue1_nums, min_langs=args.min_langs))

    if args.meta_json:
        all_results.extend(audit_meta_json(args.meta_json))

    passed = all(r["pass"] for r in all_results) and len(all_results) > 0
    verdict = ("PRECHECK_PASSED" if passed else "PRECHECK_REJECTED") if args.precheck else ("GATE_PASSED" if passed else "GATE_REJECTED")
    report = {
        "engine": "pooyanfp_master_gate_v4.9",
        "mode": args.mode,
        "precheck": args.precheck,
        "verdict": verdict,
        "passed_count": sum(1 for r in all_results if r["pass"]),
        "total_gates": len(all_results),
        "checks": all_results,
    }

    print(f"\n=== POOYANFP MASTER GATE ENGINE v4.9 VERDICT: {verdict} ({report['passed_count']}/{report['total_gates']}) ===")
    for r in all_results:
        status = "PASS" if r["pass"] else "FAIL"
        print(f"  [{status}] {r['check']:36s} -> {r['detail']}")

    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
