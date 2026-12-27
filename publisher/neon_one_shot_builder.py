#!/usr/bin/env python3
"""
POOYANFP VIDEO STUDIO — NEON ONE-SHOT FRAME-LOCKED BUILDER (v1.0)
Mechanical, zero-drift, zero-pillarbox, CRF-19 documentary assembly engine for Gemini/Neon.

Eliminates the 4 root causes of multi-day QC retries:
  1. Runs omitted_qc_engine_v4.py (v4.6) --precheck BEFORE touching FFmpeg (blocks v5b_ clones,
     blacklisted reels, graphic clumps, unwhitelisted clips, early spoilers, wrong runtime).
  2. Normalizes EVERY shot to exact integer frame count N = round(duration_sec * 24) at 24fps CFR,
     1920x1080 full-bleed center-crop (pillarbox=0 guaranteed!), yuv420p, bt709 -> 0.000s concat drift.
  3. Muxes the locked 25-30 min audio master cleanly with CRF 19 (~550-750 MB, fast Drive chunking).
  4. Automatically extracts BOTH mandatory verification contact sheets from the FINAL MP4:
       - ContactSheet_24Frames.jpg (24 evenly spaced frames across full runtime)
       - diagrams_and_recon_verify.jpg (exact Shotlist midpoint of every diagram & FLOW_RECON shot)
  5. Runs full post-render omitted_qc_engine_v4.py (v4.6) and exits 1 unless GATE_PASSED!

Usage:
  python3 publisher/neon_one_shot_builder.py \
      --shotlist Shotlist.json \
      --whitelist whitelisted_clips.json \
      --audio master_audio_25m.wav \
      --out-mp4 OmittedHQ_Ep3_v5_1_MASTER_1080p.mp4 \
      --qc-dir ./qc_out \
      --min-duration 1440 --max-duration 1860 \
      --spoiler-terms "ames,arrested" --reveal-sec 300
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
QC_ENGINE = os.path.join(SCRIPT_DIR, "omitted_qc_engine_v4.py")


def run_checked(cmd, label="cmd"):
    print(f"[BUILDER] Running {label}...")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(f"[BUILDER][FAIL] {label} exited {r.returncode}")
        if r.stdout:
            print(r.stdout[-2500:])
        if r.stderr:
            print(r.stderr[-2500:])
        sys.exit(r.returncode)
    return r


def normalize_shot(shot, out_ts, fps=24, crf=19):
    """Pre-encode single shot to exact integer frame count (0.000s drift) & full-bleed 1920x1080."""
    src = shot["file_path"]
    if not os.path.exists(src):
        raise FileNotFoundError(f"Missing clip for {shot.get('shot_id')}: {src}")

    dur = float(shot["duration_sec"])
    n_frames = max(1, int(round(dur * fps)))
    exact_dur = n_frames / float(fps)

    # Full-bleed 1920x1080 cover crop (guarantees pillarbox == 0) + exact CFR 24fps
    vf_parts = [
        f"fps={fps}",
        "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos",
        "crop=1920:1080",
        "setsar=1",
    ]

    # Optional subtle dark-box RECONSTRUCTION badge for FLOW_RECON shots if not baked in
    vtype = str(shot.get("visual_type", "")).upper()
    if "FLOW_RECON" in vtype and shot.get("bake_recon_badge", False):
        vf_parts.append(
            "drawbox=x=40:y=36:w=230:h=36:color=black@0.65:t=fill,"
            "drawtext=text='RECONSTRUCTION':x=54:y=46:fontsize=20:fontcolor=white"
        )

    # Auto-unify modern atmospheric stock with subtle 35mm film grain (zero dark vignette!)
    src_low = str(shot.get("source", "")).lower()
    if any(k in src_low for k in ("pixabay", "pexels", "coverr", "mixkit")) and shot.get("apply_film_grain", True):
        vf_parts.append("noise=alls=4:allf=t")

    # Auto-burn BBC/Nature-style Credibility Tag capsule in top-right safe corner when specified
    ctag = str(shot.get("credibility_tag", "") or "").strip()
    if ctag and shot.get("bake_credibility_tag", True) and "DIAGRAM" not in vtype:
        safe_ctag = ctag.replace("\\", "").replace("'", "").replace(":", " -")
        vf_parts.append(
            f"drawtext=text='{safe_ctag}':x=w-tw-56:y=40:fontsize=20:fontcolor=white:"
            f"box=1:boxcolor=black@0.68:boxborderw=10"
        )

    vf = ",".join(vf_parts)

    # Loop input gently if a source clip is slightly shorter than exact_dur (never freezes — uses stream_loop)
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-stream_loop", "-1", "-i", src,
        "-an",
        "-vf", vf,
        "-frames:v", str(n_frames),
        "-r", str(fps),
        "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart",
        out_ts,
    ]
    run_checked(cmd, label=f"normalize {shot.get('shot_id')} ({n_frames}f / {exact_dur:.3f}s)")
    return n_frames, exact_dur


def make_contact_sheet(mp4_path, timestamps, labels, out_jpg, cols=6, tile_w=480, tile_h=270):
    """Extract exact frames from final MP4 and tile them into a readable high-res JPG sheet."""
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        print("[BUILDER][WARN] Pillow not installed; falling back to ffmpeg tile filter.")
        rows = max(1, (len(timestamps) + cols - 1) // cols)
        sel = "+".join(f"lt(prev_pts*TB,{t:.2f})*gte(pts*TB,{t:.2f})" for t in timestamps)
        run_checked([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", mp4_path,
            "-vf", f"select='{sel}',scale={tile_w}:{tile_h},tile={cols}x{rows}",
            "-frames:v", "1", "-q:v", "3", out_jpg
        ], label=f"contact_sheet {os.path.basename(out_jpg)}")
        return

    rows = max(1, (len(timestamps) + cols - 1) // cols)
    pad_top = 24
    sheet = Image.new("RGB", (cols * tile_w, rows * (tile_h + pad_top)), (12, 16, 24))
    draw = ImageDraw.Draw(sheet)

    with tempfile.TemporaryDirectory() as tmp:
        for idx, (t, lbl) in enumerate(zip(timestamps, labels)):
            frame_p = os.path.join(tmp, f"f_{idx:03d}.jpg")
            subprocess.run([
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-ss", f"{max(0.0, t):.3f}", "-i", mp4_path,
                "-frames:v", "1", "-vf", f"scale={tile_w}:{tile_h}", "-q:v", "3", frame_p
            ], check=False)
            r, c = divmod(idx, cols)
            x, y = c * tile_w, r * (tile_h + pad_top)
            draw.text((x + 6, y + 4), lbl[:52], fill=(230, 235, 245))
            if os.path.exists(frame_p):
                im = Image.open(frame_p).convert("RGB")
                sheet.paste(im, (x, y + pad_top))

    sheet.save(out_jpg, quality=90)
    print(f"[BUILDER] Saved {out_jpg} ({len(timestamps)} tiles)")


def main():
    ap = argparse.ArgumentParser(description="Pooyanfp Neon One-Shot Frame-Locked Documentary Builder v1.0")
    ap.add_argument("--shotlist", required=True, help="Input Shotlist JSON path")
    ap.add_argument("--whitelist", required=True, help="Mandatory visually-approved whitelisted_clips.json")
    ap.add_argument("--audio", required=True, help="Locked 25-30 min broadcast audio master (.wav/.m4a/.aac)")
    ap.add_argument("--out-mp4", required=True, help="Output 1080p CRF-19 master MP4 path")
    ap.add_argument("--qc-dir", required=True, help="Directory for 5 mandatory QC verification outputs")
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--crf", type=int, default=19, help="Target x264 CRF (default 19 -> ~550-750 MB for 25-30 min)")
    ap.add_argument("--min-duration", type=float, default=900.0, help="Minimum duration in sec (default 900s = 15:00; story-driven, no rigid cap)")
    ap.add_argument("--max-duration", type=float, default=None, help="Optional max duration in sec (default None = no ceiling)")
    ap.add_argument("--spoiler-terms", default="")
    ap.add_argument("--reveal-sec", type=float, default=0.0)
    ap.add_argument("--required-diagrams", default="")
    args = ap.parse_args()

    os.makedirs(args.qc_dir, exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.out_mp4)), exist_ok=True)

    # 1. MANDATORY PRE-RENDER GATE (v4.6 — blocks clones, blacklist, bad pacing BEFORE rendering!)
    pre_cmd = [
        sys.executable, QC_ENGINE, "--precheck", "--mode", "youtube",
        "--shotlist", args.shotlist,
        "--whitelist", args.whitelist,
        "--min-duration", str(args.min_duration),
    ]
    if args.max_duration is not None:
        pre_cmd += ["--max-duration", str(args.max_duration)]
    if args.spoiler_terms:
        pre_cmd += ["--spoiler-terms", args.spoiler_terms, "--reveal-sec", str(args.reveal_sec)]
    if args.required_diagrams:
        pre_cmd += ["--required-diagrams", args.required_diagrams]
    run_checked(pre_cmd, label="omitted_qc_engine v4.6 PRECHECK")

    # 2. FRAME-LOCKED NORMALIZATION OF ALL SHOTS (0.000s cumulative drift!)
    with open(args.shotlist, "r", encoding="utf-8") as f:
        sl_data = json.load(f)
    shots = sl_data.get("shots", sl_data) if isinstance(sl_data, dict) else sl_data

    synced_shots = []
    cur_frame = 0
    with tempfile.TemporaryDirectory() as tmp:
        concat_list = os.path.join(tmp, "concat.txt")
        lines = []
        for idx, s in enumerate(shots):
            seg_path = os.path.join(tmp, f"seg_{idx:04d}.mp4")
            nf, exact_d = normalize_shot(s, seg_path, fps=args.fps, crf=args.crf)
            s_copy = dict(s)
            s_copy["start_sec"] = round(cur_frame / float(args.fps), 4)
            s_copy["duration_sec"] = round(exact_d, 4)
            s_copy["end_sec"] = round((cur_frame + nf) / float(args.fps), 4)
            synced_shots.append(s_copy)
            cur_frame += nf
            safe_p = seg_path.replace("\\", "/").replace("'", "'\\''")
            lines.append(f"file '{safe_p}'\n")

        with open(concat_list, "w", encoding="utf-8") as f:
            f.writelines(lines)

        # Save frame-locked synced Shotlist to QC dir
        synced_sl_path = os.path.join(args.qc_dir, "Shotlist_FINAL_synced.json")
        if isinstance(sl_data, dict):
            sl_out = dict(sl_data)
            sl_out["shots"] = synced_shots
        else:
            sl_out = synced_shots
        with open(synced_sl_path, "w", encoding="utf-8") as f:
            json.dump(sl_out, f, indent=2, ensure_ascii=False)

        # 3. ZERO-DRIFT STREAM-COPY CONCAT + MUX LOCKED AUDIO MASTER
        run_checked([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", concat_list,
            "-i", args.audio,
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-shortest", "-movflags", "+faststart",
            args.out_mp4,
        ], label="zero-drift concat + audio mux")

    total_sec = cur_frame / float(args.fps)
    size_mb = os.path.getsize(args.out_mp4) / (1024 * 1024)
    print(f"[BUILDER] Master MP4 ready: {args.out_mp4} ({size_mb:.1f} MB, {total_sec:.3f}s, {cur_frame} frames)")

    # 4. GENERATE BOTH VERIFICATION CONTACT SHEETS FROM THE FINAL MP4
    cs24_ts = [5.0 + i * ((total_sec - 10.0) / 23.0) for i in range(24)]
    cs24_lbl = [f"#{i+1:02d} {int(t//60):02d}:{int(t%60):02d}" for i, t in enumerate(cs24_ts)]
    make_contact_sheet(args.out_mp4, cs24_ts, cs24_lbl, os.path.join(args.qc_dir, "ContactSheet_24Frames.jpg"))

    diag_shots = [s for s in synced_shots if str(s.get("visual_type", "")).upper() != "REAL_ARCHIVAL_VIDEO"]
    sample_arch = [s for s in synced_shots if str(s.get("visual_type", "")).upper() == "REAL_ARCHIVAL_VIDEO"][::max(1, len(synced_shots)//12)][:12]
    verify_shots = (diag_shots + sample_arch)[:24]
    v_ts = [float(s["start_sec"]) + float(s["duration_sec"]) * 0.5 for s in verify_shots]
    v_lbl = [f"{s.get('shot_id')} {int(t//60):02d}:{int(t%60):02d} {os.path.basename(str(s.get('file_path','')))[:22]}" for s, t in zip(verify_shots, v_ts)]
    make_contact_sheet(args.out_mp4, v_ts, v_lbl, os.path.join(args.qc_dir, "diagrams_and_replaced_verify.jpg"))

    # 5. FULL POST-RENDER v4.6 QC AUDIT (NO --subs-zip: Antigravity owns 15-lang SRTs!)
    qc_json = os.path.join(args.qc_dir, "qc_report_MASTER_v46.json")
    post_cmd = [
        sys.executable, QC_ENGINE, "--mode", "youtube",
        "--mp4", args.out_mp4,
        "--shotlist", synced_sl_path,
        "--whitelist", args.whitelist,
        "--min-duration", str(args.min_duration),
        "--json-out", qc_json,
    ]
    if args.max_duration is not None:
        post_cmd += ["--max-duration", str(args.max_duration)]
    if args.spoiler_terms:
        post_cmd += ["--spoiler-terms", args.spoiler_terms, "--reveal-sec", str(args.reveal_sec)]
    if args.required_diagrams:
        post_cmd += ["--required-diagrams", args.required_diagrams]
    r = run_checked(post_cmd, label="omitted_qc_engine v4.6 POST-RENDER GATE")
    print(r.stdout)
    print("\n[BUILDER] ALL DONE — 100% FRAME-LOCKED & v4.6 GATE_PASSED!")
    print(f"[BUILDER] Upload ONLY the files inside {args.qc_dir} to Drive QC folder for Antigravity's 2-min sign-off.")


if __name__ == "__main__":
    main()
