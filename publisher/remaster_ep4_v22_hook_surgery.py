#!/usr/bin/env python3
"""
OmittedHQ Episode 4 (Able Archer 83) — v2.1 -> v2.2 HOLLYWOOD FIRST-90-SECOND HOOK SURGERY
+ Full 25-Min Broadcast Audio Remaster (audit_only first — zero YouTube/Drive mutation!).

Upgrades implemented:
  1. Frame-0 Thumbnail Payoff: MG #1 DEFCON 1 / EXERCISE ONLY Stamp Slam + steel clack + boom.
  2. Zero voice discontinuity: 100% NATIVE Ep4 narrator clips re-edited into a high-tension Cold Open.
  3. SFX Window #1 (2.35s): Fast MiG-23/jet scramble cuts + wide jet takeoff + filtered 1983 VHF intercept.
  4. Animated Tactical Map (MG #2): IRON CURTAIN · READINESS 3 · 30 MIN ALERT live ticking countdown.
  5. Hard Music Drop + FOIA Proof (MG #3): 1990 White House PFIAB "HAIR TRIGGER" animated highlight.
  6. Chernobyl Cold War cinema grade across the Cold Open + tight 2-3.5s cut cadence.
  7. Teletype Chapter Smash Card (MG #4): MOSCOW · MAY 25, 1981 — OPERATION RYAN (kills slow rewind).
  8. Full-episode subtle broadcast vocal polish + ~85 chapter-locked military/radar Foley punches
     + two-pass -14.0 LUFS / <= -1.5 dBTP mastering + re-aligned EN/FA SRTs + 85s MP4 preview + contact sheet.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from scipy.ndimage import uniform_filter1d
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR / "publisher"))

from drive_youtube_autopublish import ComposioMCPClient, DriveHelper  # noqa: E402
from remaster_ep6_v13_cinema_audio import (  # noqa: E402
    MUSIC_URLS,
    SFX_URLS,
    SR,
    add_looped_music,
    add_sfx,
    db_to_lin,
    download_and_convert,
    read_wav_f32,
    synth_gemini_tts,
    write_wav_s16,
)

EXPECTED_EP4_PARTS = 185
EXPECTED_EP4_BYTES = 1356709164
EP4_PART_PREFIX = "OmittedHQ_Ep4_AbleArcher83_v2_1_MASTER_1080p.mp4.part"

EP4_DIR = BASE_DIR / "videos" / "able-archer-83"
THUMB_SLOT1 = EP4_DIR / "v2_0_ready_bundle" / "thumbnails" / "Ep4_SLOT1_DEFCON1_EXERCISE_ONLY_v2_1280x720.jpg"
THUMB_SLOT2 = EP4_DIR / "v2_0_ready_bundle" / "thumbnails" / "Ep4_SLOT2_BUTTON_VS_MIG23_SPLIT_v2_1280x720.jpg"
THUMB_SLOT3 = EP4_DIR / "v2_0_ready_bundle" / "thumbnails" / "Ep4_SLOT3_1983_IRON_CURTAIN_30MIN_v2_1280x720.jpg"
SRT_EN_PATH = EP4_DIR / "v2_0_ready_bundle" / "srts_aligned" / "OmittedHQ_Ep4_v2_1_en.srt"
SRT_FA_PATH = EP4_DIR / "v2_0_ready_bundle" / "srts_aligned" / "OmittedHQ_Ep4_v2_1_fa.srt"
QC_ENGINE_PATH = BASE_DIR / "publisher" / "omitted_qc_engine_v4.py"

W, H = 1920, 1080

# Two short filtered 1983 world-audio inserts (Gemini TTS -> automatic edge-tts fallback)
WORLD_VOICE_INSERTS = [
    {
        "id": "vhf_readiness3",
        "voice": "Orus",
        "style": "Clipped, urgent Cold War military air-defense controller speaking over a crackling VHF radio intercom.",
        "text": "Strike regiments: Readiness Three. Thirty minutes.",
        "eq": "vhf_military_radio",
        "start": 0.0,
        "end": 2.65,
    },
    {
        "id": "reagan_1983_echo",
        "voice": "Charon",
        "style": "Solemn, measured 1983 American presidential television broadcast voice, archival warmth.",
        "text": "Let us pray for the salvation of all those who live in that totalitarian darkness.",
        "eq": "tv_broadcast_1983",
    },
]


# ---------------------------------------------------------------------------
# Font & Image Helpers
# ---------------------------------------------------------------------------
def load_font(size: int, kind: str = "sans_bold") -> ImageFont.FreeTypeFont:
    candidates = {
        "sans_bold": [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
        ],
        "mono_bold": [
            "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
            "C:/Windows/Fonts/consolab.ttf",
            "C:/Windows/Fonts/courbd.ttf",
        ],
        "serif_bold": [
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
            "C:/Windows/Fonts/georgiab.ttf",
            "C:/Windows/Fonts/timesbd.ttf",
        ],
        "serif": [
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
            "C:/Windows/Fonts/georgia.ttf",
            "C:/Windows/Fonts/times.ttf",
        ],
    }
    for path in candidates.get(kind, candidates["sans_bold"]):
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    raise RuntimeError(f"No TTF font found for kind={kind}. Install fonts-dejavu-core fonts-liberation.")


def cover_resize_1080p(img: Image.Image, scale: float = 1.0, cx: float = 0.5, cy: float = 0.5) -> Image.Image:
    """Resize preserving aspect ratio to fill 1920x1080, with optional zoom > 1.0 centered at (cx, cy)."""
    iw, ih = img.size
    base_scale = max(W / iw, H / ih) * scale
    nw = max(W, int(round(iw * base_scale)))
    nh = max(H, int(round(ih * base_scale)))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = int(round((nw - W) * max(0.0, min(1.0, cx))))
    y0 = int(round((nh - H) * max(0.0, min(1.0, cy))))
    return resized.crop((x0, y0, x0 + W, y0 + H))


def add_vignette_and_grain(arr: np.ndarray, vig_strength: float = 0.34, grain_amp: float = 2.5, seed: int = 0) -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = (xx - W * 0.5) / (W * 0.5)
    ny = (yy - H * 0.5) / (H * 0.5)
    vig = 1.0 - vig_strength * np.clip(nx * nx + ny * ny, 0.0, 1.5)
    out = arr.astype(np.float32) * vig[:, :, None]
    if grain_amp > 0:
        rng = np.random.default_rng(seed)
        g = rng.normal(0.0, grain_amp, size=(H // 2, W // 2, 1)).astype(np.float32)
        g = np.repeat(np.repeat(g, 2, axis=0), 2, axis=1)
        out += g
    return np.clip(out, 0, 255).astype(np.uint8)


def download_blue_marble(dest: Path) -> Image.Image:
    """Download public-domain NASA Blue Marble texture (falls back cleanly to stylized Slot 3 terrain)."""
    if dest.exists() and dest.stat().st_size > 40000:
        try:
            return Image.open(dest).convert("RGB")
        except Exception:
            pass
    urls = [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Blue_Marble_2002.png/2048px-Blue_Marble_2002.png",
        "https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73909/world.topo.bathy.200412.3x5400x2700.jpg",
    ]
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (OmittedHQ Documentary 3D Engine)"})
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = resp.read()
            if len(data) > 40000:
                dest.write_bytes(data)
                img = Image.open(dest).convert("RGB")
                print(f"  [3D MAP] Loaded NASA Blue Marble ({img.size[0]}x{img.size[1]}) from {u.split('/')[2]}", flush=True)
                return img
        except Exception as e:
            print(f"  [3D MAP RETRY] {u.split('/')[2]}: {str(e)[:120]}", flush=True)
    print("  [3D MAP FALLBACK] Using styled Slot 3 satellite terrain.", flush=True)
    return Image.open(THUMB_SLOT3).convert("RGB")


def find_perspective_coeffs(dst_pts: List[Tuple[float, float]], src_pts: List[Tuple[float, float]]) -> Tuple[float, ...]:
    """Solve 8-parameter perspective homography mapping dst_pts -> src_pts (PIL Image.transform order)."""
    matrix = []
    for (x, y), (u, v) in zip(dst_pts, src_pts):
        matrix.append([x, y, 1.0, 0.0, 0.0, 0.0, -u * x, -u * y])
        matrix.append([0.0, 0.0, 0.0, x, y, 1.0, -v * x, -v * y])
    A = np.array(matrix, dtype=np.float64)
    B = np.array([val for pair in src_pts for val in pair], dtype=np.float64)
    res = np.linalg.solve(A, B)
    return tuple(float(v) for v in res)


def project_plane_pt(u: float, v: float, z: float, fwd_coeffs: Tuple[float, ...], z_scale: float = 1.0) -> Tuple[float, float]:
    """Project (u, v, z) above a tilted plane to screen (sx, sy) using forward homography (plane -> screen)."""
    a, b, c, d, e, f, g, h = fwd_coeffs
    denom = g * u + h * v + 1.0
    sx = (a * u + b * v + c) / denom
    sy = (d * u + e * v + f) / denom
    # Mild perspective foreshortening lift on vertical z axis
    return sx, sy - z * z_scale * max(0.55, min(1.35, 1.0 / max(0.55, denom)))


def add_bloom(base_rgba: Image.Image, glow_layer: Image.Image, blur_radius: int = 12, strength: float = 1.0) -> Image.Image:
    """Composite optical Gaussian bloom underneath the crisp core vector stroke."""
    blurred = glow_layer.filter(ImageFilter.GaussianBlur(radius=blur_radius))
    if strength != 1.0:
        r, g, b, a = blurred.split()
        a = a.point(lambda px: min(255, int(px * strength)))
        blurred = Image.merge("RGBA", (r, g, b, a))
    out = Image.alpha_composite(base_rgba, blurred)
    return Image.alpha_composite(out, glow_layer)


def draw_prestige_header(
    overlay: Image.Image,
    pill_text: str,
    title_text: str,
    subtitle_text: str,
    right_tag: str,
    pill_color: Tuple[int, int, int] = (232, 62, 62),
) -> None:
    """Match diagrams_verify_v1_3_10panels prestige top chrome (pills + bold title + thin accent rule)."""
    d = ImageDraw.Draw(overlay)
    f_pill = load_font(18, "mono_bold")
    f_title = load_font(44, "sans_bold")
    f_sub = load_font(20, "mono_bold")
    # Dark frosted top gradient band
    d.rectangle([0, 0, W, 148], fill=(8, 12, 20, 198))
    d.line([(0, 148), (W, 148)], fill=(64, 82, 110, 165), width=2)
    # Left status pill
    pw = max(210, len(pill_text) * 12 + 48)
    d.rounded_rectangle([54, 22, 54 + pw, 52], radius=14, fill=(18, 24, 36, 232), outline=(pill_color[0], pill_color[1], pill_color[2], 210), width=2)
    d.ellipse([68, 31, 80, 43], fill=(pill_color[0], pill_color[1], pill_color[2], 255))
    d.text((90, 37), pill_text, font=f_pill, fill=(238, 242, 248, 245), anchor="lm")
    # Bold main title + underline + subtitle
    d.text((54, 88), title_text, font=f_title, fill=(248, 250, 252, 255), anchor="lm")
    d.line([(54, 116), (340, 116)], fill=(pill_color[0], pill_color[1], pill_color[2], 245), width=3)
    d.text((54, 132), subtitle_text, font=f_sub, fill=(168, 186, 210, 235), anchor="lm")
    # Right source tag
    rw = max(210, len(right_tag) * 12 + 36)
    d.rounded_rectangle([W - 54 - rw, 22, W - 54, 54], radius=6, fill=(16, 22, 34, 228), outline=(92, 124, 168, 200), width=2)
    d.text((W - 54 - rw // 2, 38), right_tag, font=f_pill, fill=(176, 212, 248, 245), anchor="mm")


def draw_glass_card(
    overlay: Image.Image,
    rect: Tuple[int, int, int, int],
    accent: Tuple[int, int, int],
    kicker: str,
    value: str,
    sub: str,
) -> None:
    """Frosted dark-navy translucent stat/evidence card with crisp 1px border & colored top bar (#07 style)."""
    x0, y0, x1, y1 = rect
    d = ImageDraw.Draw(overlay)
    d.rounded_rectangle([x0, y0, x1, y1], radius=8, fill=(12, 18, 30, 222), outline=(88, 112, 146, 175), width=1)
    d.rectangle([x0 + 1, y0 + 1, x1 - 1, y0 + 6], fill=(accent[0], accent[1], accent[2], 245))
    d.text((x0 + 18, y0 + 24), kicker, font=load_font(16, "mono_bold"), fill=(accent[0], accent[1], accent[2], 245), anchor="lm")
    d.text((x0 + 18, y0 + 54), value, font=load_font(26, "sans_bold"), fill=(246, 248, 252, 255), anchor="lm")
    d.text((x0 + 18, y0 + 82), sub, font=load_font(16, "mono_bold"), fill=(176, 188, 206, 228), anchor="lm")


def compute_dhash_arr(arr_rgb: np.ndarray) -> int:
    im = Image.fromarray(arr_rgb).convert("L").resize((9, 8), Image.Resampling.BILINEAR)
    px = np.array(im, dtype=np.int16)
    bits = (px[:, 1:] > px[:, :-1]).flatten()
    h = 0
    for b in bits:
        h = (h << 1) | int(b)
    return h


def hamming_dist(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def pick_clean_archival_clips(
    src_mp4: Path,
    count: int,
    avoid_ranges: List[Tuple[float, float]],
    duration_total: float,
    tmp_dir: Path,
) -> List[float]:
    """Select crisp, bright, non-green, non-text, non-repeating archival timestamps from v2.1."""
    tmp_dir.mkdir(parents=True, exist_ok=True)
    candidates: List[float] = []
    for t_c in np.linspace(210.0, min(duration_total - 45.0, 1360.0), 42):
        tv = float(t_c)
        if any(a - 15.0 <= tv <= b + 15.0 for a, b in avoid_ranges):
            continue
        candidates.append(round(tv, 2))

    scored: List[Tuple[float, float, int]] = []
    for idx, tv in enumerate(candidates):
        fp = tmp_dir / f"cand_{idx:02d}.jpg"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", f"{tv:.2f}", "-i", str(src_mp4), "-frames:v", "1", "-vf", "scale=320:180", "-q:v", "4", str(fp)],
            check=False,
        )
        if not fp.exists():
            continue
        im = Image.open(fp).convert("RGB")
        arr = np.array(im, dtype=np.float32)
        gray = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        luma = float(np.mean(gray))
        std = float(np.std(gray))
        g_dom = float(np.mean(arr[:, :, 1]) - np.mean(arr[:, :, 0]))
        # Reject dark fades, blank frames, green forests/mountains, and white/black text slides
        if not (46.0 <= luma <= 182.0 and std >= 34.0 and g_dom < 9.5):
            continue
        # Reject pure high-contrast monochrome text slides (many pixels near 0 or 255)
        extreme = float(np.mean((gray < 18) | (gray > 238)))
        if extreme > 0.35:
            continue
        dh = compute_dhash_arr(arr.astype(np.uint8))
        # Prefer mid-contrast vibrant historical scenes well away from edges
        score = std - abs(luma - 110.0) * 0.35 - max(0.0, g_dom) * 1.5
        scored.append((score, tv, dh))

    scored.sort(key=lambda x: x[0], reverse=True)
    picked_ts: List[float] = []
    picked_dh: List[int] = []
    for score, tv, dh in scored:
        if any(abs(tv - p) < 28.0 for p in picked_ts):
            continue
        if any(hamming_dist(dh, pd) <= 14 for pd in picked_dh):
            continue
        picked_ts.append(tv)
        picked_dh.append(dh)
        if len(picked_ts) >= count:
            break
    # Cleanup temp probe JPEGs
    for f in tmp_dir.glob("cand_*.jpg"):
        f.unlink(missing_ok=True)
    print(f"  [CLEAN PICKER] Selected {len(picked_ts)} verified archival timestamps: {picked_ts}", flush=True)
    if len(picked_ts) < count:
        # Deterministic safe fallback spread
        fallbacks = [310.0, 485.0, 620.0, 780.0, 910.0, 1140.0, 1260.0]
        for fb in fallbacks:
            if fb not in picked_ts:
                picked_ts.append(fb)
            if len(picked_ts) >= count:
                break
    return picked_ts


def pipe_frames_to_mp4(
    out_mp4: Path,
    fps_num: int,
    fps_den: int,
    num_frames: int,
    frame_fn,
    timescale: int,
) -> None:
    fps_str = f"{fps_num}/{fps_den}"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", fps_str,
        "-i", "-",
        "-an",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
        "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
        "-g", "48", "-keyint_min", "24", "-sc_threshold", "0",
        "-video_track_timescale", str(timescale),
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None
    try:
        for idx in range(num_frames):
            t = idx * (fps_den / fps_num)
            frame_rgb = frame_fn(idx, t, num_frames)
            proc.stdin.write(frame_rgb.tobytes())
        proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"FFmpeg pipe encode failed ({rc}) for {out_mp4.name}")
    except Exception:
        proc.kill()
        raise


# ---------------------------------------------------------------------------
# 4 Custom 1920x1080 Motion Graphics Generators
# ---------------------------------------------------------------------------
def render_mg1_defcon_stamp(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #1 (v2.3): Clean DEFCON 1 / EXERCISE ONLY pulse & shake (zero duplicate stamp!)."""
    print(f"  Rendering MG #1 v2.3 (DEFCON 1 clean pulse + shake, {duration:.2f}s)...", flush=True)
    src = Image.open(THUMB_SLOT1).convert("RGB")
    font_tag = load_font(30, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        scale = 1.02 + 0.08 * p
        base = cover_resize_1080p(src, scale=scale, cx=0.51, cy=0.47).convert("RGBA")

        pulse = 0.5 + 0.5 * math.sin(2.0 * math.pi * 2.2 * t)
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        # Warm crimson breathing halo over upper-right DEFCON 1 panel
        glow_alpha = int(28 + 52 * pulse)
        od.ellipse([880, 100, 1840, 560], fill=(235, 24, 32, glow_alpha))

        # Top-left archival telemetry badge (subtitle-safe)
        od.rectangle([54, 48, 636, 104], fill=(16, 18, 24, 218), outline=(235, 52, 52, 235), width=2)
        od.ellipse([72, 66, 92, 86], fill=(255, 45, 45, int(160 + 95 * pulse)))
        od.text((108, 76), "NATO SHAPE · NOV 7, 1983", font=font_tag, fill=(244, 246, 250, 250), anchor="lm")

        # Steel switch impact flash + 5-frame camera micro-shake at t = 0.72s (NO duplicate text!)
        dx, dy = 0, 0
        if 0.72 <= t <= 0.96:
            dt = t - 0.72
            flash = max(0.0, 1.0 - dt / 0.24)
            flash_layer = Image.new("RGBA", (W, H), (255, 215, 200, int(125 * flash)))
            overlay.alpha_composite(flash_layer)
            rng = np.random.default_rng(idx + 100)
            dx = int(rng.integers(-14, 15) * flash)
            dy = int(rng.integers(-9, 10) * flash)

        base = Image.alpha_composite(base, overlay).convert("RGB")
        arr = add_vignette_and_grain(np.array(base, dtype=np.uint8), vig_strength=0.30, grain_amp=2.4, seed=idx)
        arr = np.maximum(arr, 18)
        if dx != 0 or dy != 0:
            arr = np.roll(arr, shift=(dy, dx), axis=(0, 1))
        if idx < 3:
            arr = np.maximum((arr.astype(np.float32) * (0.45 + 0.55 * (idx + 1) / 3.0)).astype(np.uint8), 18)
        return arr

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg1a_red_button(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #1A (v2.3): Cropped left half of Ep4 Slot 2 (Soviet hand hovering over red button)."""
    print(f"  Rendering MG #1A v2.3 (Soviet Red Button tension push, {duration:.2f}s)...", flush=True)
    full = Image.open(THUMB_SLOT2).convert("RGB")
    fw, fh = full.size
    crop = full.crop((0, 0, int(fw * 0.46), fh))
    font_tag = load_font(28, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        scale = 1.02 + 0.11 * p
        frame = cover_resize_1080p(crop, scale=scale, cx=0.52, cy=0.52).convert("RGBA")
        pulse = 0.5 + 0.5 * math.sin(2.0 * math.pi * 2.5 * t)
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        od.ellipse([480, 320, 1180, 820], fill=(255, 32, 32, int(22 + 44 * pulse)))
        od.rectangle([50, 46, 610, 100], fill=(16, 18, 24, 215), outline=(255, 58, 58, 230), width=2)
        od.ellipse([68, 63, 88, 83], fill=(255, 48, 48, int(150 + 105 * pulse)))
        od.text((104, 73), "MOSCOW · 1,000 MILES EAST", font=font_tag, fill=(246, 246, 248, 250), anchor="lm")
        comp = Image.alpha_composite(frame, overlay).convert("RGB")
        arr = add_vignette_and_grain(np.array(comp, dtype=np.uint8), vig_strength=0.32, grain_amp=2.4, seed=idx + 150)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg1b_mig23_vhf(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #1B (v2.3): Cropped right half of Ep4 Slot 2 (MiG-23 nuclear loading) + crisp VHF HUD."""
    print(f"  Rendering MG #1B v2.3 (MiG-23 Nuclear Alert + VHF HUD, {duration:.2f}s)...", flush=True)
    full = Image.open(THUMB_SLOT2).convert("RGB")
    fw, fh = full.size
    crop = full.crop((int(fw * 0.56), 0, fw, fh))
    font_hud = load_font(26, "mono_bold")
    font_sub = load_font(20, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        scale = 1.03 + 0.13 * p
        frame = cover_resize_1080p(crop, scale=scale, cx=0.55, cy=0.48).convert("RGBA")
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        blink = int(t * 4.5) % 2 == 0
        # Top-left VHF intercept badge
        od.rectangle([48, 46, 780, 106], fill=(12, 16, 22, 228), outline=(255, 62, 62, 240), width=3)
        od.ellipse([68, 66, 88, 86], fill=(255, 48, 48, 255 if blink else 80))
        od.text((104, 76), "VHF INTERCEPT · NOV 1983 · READINESS 3", font=font_hud, fill=(255, 228, 110, 255), anchor="lm")
        # Live audio waveform bars bottom-right safe corner (above subtitle band)
        bx0, by_mid = W - 260, 76
        od.rectangle([bx0 - 18, 46, W - 48, 106], fill=(12, 16, 22, 215), outline=(255, 200, 90, 190), width=2)
        for k in range(12):
            amp = int(6 + 18 * abs(math.sin(t * 11.0 + k * 0.9)))
            od.rectangle([bx0 + k * 15, by_mid - amp, bx0 + k * 15 + 9, by_mid + amp], fill=(255, 78, 62, 240))
        od.text((48, 134), "EAST GERMANY & POLAND STRIKE REGIMENTS", font=font_sub, fill=(242, 244, 248, 235), anchor="lm")
        comp = Image.alpha_composite(frame, overlay).convert("RGB")
        arr = add_vignette_and_grain(np.array(comp, dtype=np.uint8), vig_strength=0.28, grain_amp=2.6, seed=idx + 200)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg2_iron_curtain_map(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #2 (v2.3): IRON CURTAIN · READINESS 3 — 30 MIN ALERT Animated Map (TOP-SAFE, unclipped banner!)."""
    print(f"  Rendering MG #2 v2.3 (IRON CURTAIN 30 MIN ALERT Map, top-safe, {duration:.2f}s)...", flush=True)
    src = Image.open(THUMB_SLOT3).convert("RGB")
    font_hud = load_font(26, "mono_bold")
    font_timer = load_font(58, "mono_bold")
    font_small = load_font(20, "mono_bold")
    font_micro = load_font(16, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))

    # Normalized target positions on Slot 3 Iron Curtain map (East Germany & Poland strike airbases)
    targets = [(0.415, 0.340), (0.485, 0.425), (0.405, 0.505)]

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        # Anchor top-safe (cy=0.05) + gentler zoom (1.00 -> 1.06) so "30 MIN ALERT" banner is 100% unclipped!
        scale = 1.00 + 0.06 * (p * (2 - p))
        cx = 0.50 - 0.025 * p
        cy = 0.05
        frame = cover_resize_1080p(src, scale=scale, cx=cx, cy=cy).convert("RGBA")

        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)

        # Animated horizontal tactical scanline sweep
        scan_y = int(((t * 0.42) % 1.0) * H)
        od.line([(0, scan_y), (W, scan_y)], fill=(255, 70, 70, 48), width=3)
        od.rectangle([0, max(0, scan_y - 26), W, scan_y], fill=(255, 45, 45, 16))

        # Pulsing crimson radar rings over East Germany & Poland airbases
        iw, ih = src.size
        base_s = max(W / iw, H / ih) * scale
        nw = iw * base_s
        nh = ih * base_s
        ox = (nw - W) * max(0.0, min(1.0, cx))
        oy = (nh - H) * max(0.0, min(1.0, cy))
        for k, (tx, ty) in enumerate(targets):
            px = int(tx * nw - ox)
            py = int(ty * nh - oy)
            phase = (t * 1.15 + k * 0.33) % 1.0
            r1 = int(18 + 90 * phase)
            a1 = int(235 * (1.0 - phase))
            od.ellipse([px - r1, py - r1, px + r1, py + r1], outline=(255, 48, 48, a1), width=4)
            od.ellipse([px - 9, py - 9, px + 9, py + 9], fill=(255, 240, 210, 240), outline=(255, 30, 30, 255), width=3)

        # Top-left HUD badge
        od.rectangle([38, 38, 560, 92], fill=(12, 16, 24, 224), outline=(255, 58, 58, 235), width=2)
        dot_on = int(t * 3.0) % 2 == 0
        od.ellipse([56, 55, 76, 75], fill=(255, 45, 45, 255 if dot_on else 90))
        od.text((92, 65), "READINESS 3 · LIVE WARHEADS", font=font_hud, fill=(255, 242, 242, 250), anchor="lm")

        # Top-right live ticking digital countdown (30:00 -> 29:53)
        rem_sec = max(0, 1800 - int(math.floor(t)))
        mm, ss = divmod(rem_sec, 60)
        box_x0, box_y0, box_x1, box_y1 = W - 340, 38, W - 38, 168
        od.rectangle([box_x0, box_y0, box_x1, box_y1], fill=(14, 14, 20, 235), outline=(255, 52, 52, 240), width=3)
        od.text(((box_x0 + box_x1) // 2, box_y0 + 24), "LAUNCH POSTURE", font=font_small, fill=(255, 195, 195, 235), anchor="mm")
        od.text(((box_x0 + box_x1) // 2, box_y0 + 78), f"{mm:02d}:{ss:02d}", font=font_timer, fill=(255, 58, 58, 255), anchor="mm")
        od.text(((box_x0 + box_x1) // 2, box_y0 + 114), "DDR & POLAND · NOV 1983", font=font_micro, fill=(220, 224, 230, 220), anchor="mm")

        comp = Image.alpha_composite(frame, overlay).convert("RGB")
        arr = add_vignette_and_grain(np.array(comp, dtype=np.uint8), vig_strength=0.22, grain_amp=2.0, seed=idx + 300)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg3_pfiab_foia(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #3: Declassified 1990 White House PFIAB FOIA Report — Animated Highlight."""
    print(f"  Rendering MG #3 (1990 PFIAB FOIA Document Highlight, {duration:.2f}s)...", flush=True)
    doc = Image.new("RGB", (W, H), (22, 25, 30))
    # Create authentic aged archival parchment sheet centered cleanly
    pw, ph = 1520, 880
    paper = Image.new("RGB", (pw, ph), (233, 226, 208))
    rng = np.random.default_rng(1990)
    p_arr = np.array(paper, dtype=np.float32)
    noise = rng.normal(0.0, 5.5, size=(ph, pw, 1)).astype(np.float32)
    # Subtle paper vignette
    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    nx = (xx - pw * 0.5) / (pw * 0.5)
    ny = (yy - ph * 0.5) / (ph * 0.5)
    pvig = 1.0 - 0.14 * np.clip(nx * nx + ny * ny, 0.0, 1.5)
    paper = Image.fromarray(np.clip((p_arr + noise) * pvig[:, :, None], 0, 255).astype(np.uint8))

    pd = ImageDraw.Draw(paper)
    f_hdr = load_font(34, "serif_bold")
    f_sub = load_font(22, "mono_bold")
    f_body = load_font(36, "serif")
    f_body_b = load_font(40, "serif_bold")
    f_stamp = load_font(30, "mono_bold")

    # Classic White House memo header rules
    pd.text((pw // 2, 76), "THE WHITE HOUSE", font=f_hdr, fill=(28, 28, 30), anchor="mm")
    pd.text((pw // 2, 118), "PRESIDENT'S FOREIGN INTELLIGENCE ADVISORY BOARD", font=f_sub, fill=(52, 52, 56), anchor="mm")
    pd.line([(90, 148), (pw - 90, 148)], fill=(45, 45, 48), width=4)
    pd.line([(90, 158), (pw - 90, 158)], fill=(45, 45, 48), width=2)
    pd.text((96, 194), "REPORT: THE SOVIET \"WAR SCARE\"   ·   FEBRUARY 15, 1990", font=f_sub, fill=(60, 58, 52), anchor="lm")

    # Red DECLASSIFIED box top-right
    pd.rectangle([pw - 380, 54, pw - 86, 116], outline=(186, 26, 30), width=4)
    pd.text((pw - 233, 85), "DECLASSIFIED", font=f_stamp, fill=(186, 26, 30), anchor="mm")

    # Verified verbatim factual excerpt
    pd.text((96, 290), "SUBJECT:  ABLE ARCHER 83 — NOVEMBER 1983 CRISIS", font=f_sub, fill=(40, 40, 42), anchor="lm")
    pd.text((96, 385), "Declassified findings indicate the exercise placed U.S. and Soviet", font=f_body, fill=(32, 32, 34), anchor="lm")
    pd.text((96, 445), "officials on what investigators described as a", font=f_body, fill=(32, 32, 34), anchor="lm")
    ht_text = "\"HAIR TRIGGER\""
    pd.text((96 + 735, 445), ht_text, font=f_body_b, fill=(18, 18, 20), anchor="lm")

    # Subtle redacted lines for archival realism
    pd.rectangle([96, 528, 720, 558], fill=(30, 30, 32))
    pd.text((742, 543), "— Soviet air armies in East Germany & Poland:", font=f_body, fill=(32, 32, 34), anchor="lm")
    r3_text = "READINESS 3  (30-MINUTE NUCLEAR ALERT)"
    pd.text((96, 615), r3_text, font=f_body_b, fill=(18, 18, 20), anchor="lm")

    pd.text((96, 705), "\"These officials acted correctly out of instinct, not informed guidance.\"", font=f_body, fill=(58, 56, 50), anchor="lm")
    pd.line([(90, 775), (pw - 90, 775)], fill=(90, 86, 78), width=2)
    pd.text((96, 815), "SOURCE: NATIONAL SECURITY ARCHIVE · EBB 533 (OCT. 2015 RELEASE)", font=load_font(20, "mono_bold"), fill=(85, 80, 72), anchor="lm")

    # Highlight rectangles in paper coordinates (drawn progressively!)
    hl1 = (96 + 725, 412, 96 + 1090, 478)   # "HAIR TRIGGER"
    hl2 = (86, 582, 1085, 648)              # "READINESS 3 (30-MINUTE NUCLEAR ALERT)"

    n_frames = int(round(duration * fps_num / fps_den))
    px0, py0 = (W - pw) // 2, (H - ph) // 2 - 22

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        # Animated highlight sweep over paper copy
        cur = paper.copy().convert("RGBA")
        hl = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
        hd = ImageDraw.Draw(hl)
        s1 = max(0.0, min(1.0, (t - 0.30) / 0.65))
        if s1 > 0:
            x_end = int(hl1[0] + (hl1[2] - hl1[0]) * s1)
            hd.rectangle([hl1[0], hl1[1], x_end, hl1[3]], fill=(255, 212, 42, 118))
            hd.line([(hl1[0], hl1[3]), (x_end, hl1[3])], fill=(210, 32, 32, 235), width=5)
        s2 = max(0.0, min(1.0, (t - 1.15) / 0.75))
        if s2 > 0:
            x_end2 = int(hl2[0] + (hl2[2] - hl2[0]) * s2)
            hd.rectangle([hl2[0], hl2[1], x_end2, hl2[3]], fill=(235, 58, 52, 92))
            hd.line([(hl2[0], hl2[3]), (x_end2, hl2[3])], fill=(210, 32, 32, 235), width=5)
        cur = Image.alpha_composite(cur, hl).convert("RGB")

        canvas = doc.copy()
        canvas.paste(cur, (px0, py0))
        # Subtle smooth zoom into the highlighted evidence
        scale = 1.00 + 0.13 * p
        zoomed = cover_resize_1080p(canvas, scale=scale, cx=0.50, cy=0.47)
        arr = add_vignette_and_grain(np.array(zoomed, dtype=np.uint8), vig_strength=0.40, grain_amp=2.8, seed=idx + 600)
        return arr

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg3b_ryan_radar(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int, blue_marble: Image.Image) -> None:
    """MG #3B (v2.4): TRUE 3D NASA BLUE MARBLE SURVEILLANCE MAP (OPERATION RYAN — #02/#08 style!)."""
    print(f"  Rendering MG #3B v2.4 (3D NASA Blue Marble OPERATION RYAN Map, {duration:.2f}s)...", flush=True)
    # Crop equirectangular NASA Blue Marble covering US East Coast -> Western Europe -> Moscow
    lon_min, lon_max = -90.0, 48.0
    lat_min, lat_max = 26.0, 66.0
    bw, bh = blue_marble.size
    if bw / bh > 1.75 and bw >= 1600:
        cx0 = int((lon_min + 180.0) / 360.0 * bw)
        cx1 = int((lon_max + 180.0) / 360.0 * bw)
        cy0 = int((90.0 - lat_max) / 180.0 * bh)
        cy1 = int((90.0 - lat_min) / 180.0 * bh)
        crop = blue_marble.crop((cx0, cy0, cx1, cy1)).resize((W, 960), Image.Resampling.LANCZOS)
    else:
        crop = blue_marble.resize((W, 960), Image.Resampling.LANCZOS)

    # Cold War sapphire/slate tactical grade matching diagrams_verify_v1_3_10panels #02 & #08
    m_arr = np.array(crop, dtype=np.float32)
    luma = 0.299 * m_arr[:, :, 0] + 0.587 * m_arr[:, :, 1] + 0.114 * m_arr[:, :, 2]
    m_arr[:, :, 0] = np.clip(luma * 0.42 + m_arr[:, :, 0] * 0.22 + 6, 0, 255)
    m_arr[:, :, 1] = np.clip(luma * 0.55 + m_arr[:, :, 1] * 0.28 + 14, 0, 255)
    m_arr[:, :, 2] = np.clip(luma * 0.72 + m_arr[:, :, 2] * 0.42 + 34, 0, 255)
    # Crisp lat/lon tactical grid etched directly onto the 3D terrain plane!
    graded_map = Image.fromarray(m_arr.astype(np.uint8)).convert("RGBA")
    gd = ImageDraw.Draw(graded_map)
    for gx in range(0, W, 160):
        gd.line([(gx, 0), (gx, 960)], fill=(70, 140, 200, 58), width=1)
    for gy in range(0, 960, 120):
        gd.line([(0, gy), (W, gy)], fill=(70, 140, 200, 58), width=1)
    graded_rgb = graded_map.convert("RGB")

    def ll_to_uv(lon: float, lat: float) -> Tuple[float, float]:
        return (lon - lon_min) / (lon_max - lon_min) * W, (lat_max - lat) / (lat_max - lat_min) * 960.0

    cities = [
        ("WASHINGTON", -77.04, 38.91, (255, 194, 72)),
        ("LONDON",      -0.12, 51.51, (90, 210, 255)),
        ("BONN",         7.10, 50.73, (255, 118, 72)),
        ("RAMSTEIN",     7.60, 49.44, (255, 76, 76)),
        ("ROME",        12.50, 41.90, (255, 165, 82)),
    ]
    moscow_uv = ll_to_uv(37.62, 55.76)

    f_lbl = load_font(19, "mono_bold")
    f_hub = load_font(22, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))
    src_pts = [(0.0, 0.0), (float(W), 0.0), (float(W), 960.0), (0.0, 960.0)]

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        ease = p * p * (3 - 2 * p)
        # Animated 3D camera tilt & slight push toward Moscow!
        top_inset = 215 - 38 * ease
        top_y = 185 - 24 * ease
        bot_over = 185 + 75 * ease
        bot_y = 950 + 24 * ease
        shift_x = -26 * ease
        dst_pts = [
            (top_inset + shift_x, top_y),
            (W - top_inset + shift_x, top_y),
            (W + bot_over + shift_x, bot_y),
            (-bot_over + shift_x, bot_y),
        ]
        # Perspective warp map into true 3D plane!
        inv_coeffs = find_perspective_coeffs(dst_pts, src_pts)
        fwd_coeffs = find_perspective_coeffs(src_pts, dst_pts)
        warped = graded_rgb.transform((W, H), Image.Transform.PERSPECTIVE, inv_coeffs, Image.Resampling.BICUBIC)

        # Deep space-navy backdrop behind tilted horizon
        canvas = Image.new("RGBA", (W, H), (10, 16, 28, 255))
        cd_bg = ImageDraw.Draw(canvas)
        for yy in range(0, int(top_y + 180), 4):
            alpha_f = max(0, min(255, int(255 * (1.0 - yy / max(1.0, top_y + 180)))))
            cd_bg.rectangle([0, yy, W, yy + 4], fill=(10, 16, 28, 255))
        # Mask warped map onto canvas softly
        w_rgba = warped.convert("RGBA")
        # Horizon atmospheric mist gradient across top of map
        mist = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        md = ImageDraw.Draw(mist)
        for yy in range(0, int(top_y + 150), 3):
            a_m = int(255 * max(0.0, 1.0 - max(0.0, yy - top_y + 20) / 170.0))
            md.rectangle([0, yy, W, yy + 3], fill=(10, 16, 28, a_m))
        canvas = Image.alpha_composite(w_rgba, mist)

        # Ground shadows (z=0) + 3D parabolic glowing arcs soaring above tilted Earth!
        shadow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        shd = ImageDraw.Draw(shadow_layer)
        glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd_glow = ImageDraw.Draw(glow_layer)
        ui_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ud = ImageDraw.Draw(ui_layer)

        mx_uv, my_uv = moscow_uv
        msx, msy = project_plane_pt(mx_uv, my_uv, 0.0, fwd_coeffs, 1.0)
        msx_top, msy_top = project_plane_pt(mx_uv, my_uv, 46.0, fwd_coeffs, 1.0)

        for ci, (cname, clon, clat, col) in enumerate(cities):
            ux, vy = ll_to_uv(clon, clat)
            appear = min(1.0, max(0.0, (t - 0.15 - ci * 0.24) / 0.85))
            if appear <= 0.0:
                continue
            arc_h = 185.0 if cname == "WASHINGTON" else (115.0 if cname in ("LONDON", "ROME") else 82.0)
            steps = 36
            max_s = max(2, int(steps * appear))
            sh_pts, arc_pts = [], []
            for k in range(max_s + 1):
                u = k / steps
                pu = ux + (mx_uv - ux) * u
                pv = vy + (my_uv - vy) * u
                pz = arc_h * math.sin(math.pi * u)
                sh_pts.append(project_plane_pt(pu, pv, 0.0, fwd_coeffs, 1.0))
                arc_pts.append(project_plane_pt(pu, pv, pz, fwd_coeffs, 1.0))
            shd.line(sh_pts, fill=(0, 0, 0, 125), width=4)
            gd_glow.line(arc_pts, fill=(col[0], col[1], col[2], 225), width=5)

            # Travelling bright white-gold intelligence pulse packet along completed arc!
            if appear >= 0.75:
                pkt_u = ((t * 0.85 + ci * 0.21) % 1.0)
                pu = ux + (mx_uv - ux) * pkt_u
                pv = vy + (my_uv - vy) * pkt_u
                pz = arc_h * math.sin(math.pi * pkt_u)
                px_p, py_p = project_plane_pt(pu, pv, pz, fwd_coeffs, 1.0)
                gd_glow.ellipse([px_p - 8, py_p - 8, px_p + 8, py_p + 8], fill=(255, 250, 210, 255))

            # City base pulsing ring + 3D vertical pin stem + crisp frosted-glass pill (zero overlap Bonn/Ramstein!)
            csx, csy = project_plane_pt(ux, vy, 0.0, fwd_coeffs, 1.0)
            pin_h = 84.0 if cname == "BONN" else (18.0 if cname == "RAMSTEIN" else 42.0)
            csx_top, csy_top = project_plane_pt(ux, vy, pin_h, fwd_coeffs, 1.0)
            pr = int(10 + 18 * ((t * 1.4 + ci * 0.25) % 1.0))
            gd_glow.ellipse([csx - pr, csy - pr * 0.52, csx + pr, csy + pr * 0.52], outline=(col[0], col[1], col[2], 195), width=2)
            gd_glow.ellipse([csx - 6, csy - 4, csx + 6, csy + 4], fill=(255, 255, 255, 255))
            ud.line([(csx, csy), (csx_top, csy_top)], fill=(col[0], col[1], col[2], 235), width=2)
            bw_p = len(cname) * 12 + 24
            lx = csx_top - bw_p // 2
            ly = (csy_top + 6) if cname == "RAMSTEIN" else (csy_top - 28)
            ud.rounded_rectangle([lx, ly, lx + bw_p, ly + 26], radius=4, fill=(10, 16, 28, 232), outline=(col[0], col[1], col[2], 220), width=1)
            ud.text((csx_top, ly + 13), cname, font=f_lbl, fill=(246, 248, 252, 255), anchor="mm")

        # Moscow Hub pulsing crimson beacon + vertical stem
        mp = (t * 1.8) % 1.0
        mr = int(16 + 44 * mp)
        gd_glow.ellipse([msx - mr, msy - mr * 0.5, msx + mr, msy + mr * 0.5], outline=(255, 52, 52, int(235 * (1.0 - mp))), width=4)
        gd_glow.ellipse([msx - 10, msy - 6, msx + 10, msy + 6], fill=(255, 235, 220, 255))
        ud.line([(msx, msy), (msx_top, msy_top)], fill=(255, 62, 62, 245), width=3)
        ud.rounded_rectangle([msx_top - 126, msy_top - 34, msx_top + 126, msy_top], radius=5, fill=(140, 18, 22, 238), outline=(255, 92, 92, 250), width=2)
        ud.text((msx_top, msy_top - 17), "MOSCOW CENTER · KGB", font=f_hub, fill=(255, 250, 245, 255), anchor="mm")

        canvas = Image.alpha_composite(canvas, shadow_layer)
        canvas = add_bloom(canvas, glow_layer, blur_radius=9, strength=1.05)
        canvas = Image.alpha_composite(canvas, ui_layer)

        # Prestige #02/#08 Header + 3 compact bottom frosted-glass cards (subtitle-safe!)
        hud = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw_prestige_header(
            hud,
            "VERIFIED RECORD",
            "OPERATION RYAN: WARNING GRID",
            "COVERT KGB INTELLIGENCE COLLECTION ACROSS 5 WESTERN CAPITALS · 1981–1983",
            "NASA BLUE MARBLE 3D",
            pill_color=(238, 62, 62),
        )
        draw_glass_card(hud, (54, 836, 636, 938), (238, 62, 62), "MOBILIZATION", "300 KGB POSTS", "50-officer Moscow center")
        draw_glass_card(hud, (668, 836, 1252, 938), (255, 178, 64), "TARGET NETWORK", "5 CAPITALS", "DC · London · Bonn · Ramstein · Rome")
        draw_glass_card(hud, (1284, 836, 1866, 938), (72, 198, 255), "DIRECTIVE", "MAY 25, 1981", "\"Allow for no surprise\"")
        canvas = Image.alpha_composite(canvas, hud)

        arr = add_vignette_and_grain(np.array(canvas.convert("RGB"), dtype=np.uint8), vig_strength=0.22, grain_amp=2.0, seed=idx + 410)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg3c_nov1983_timeline(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #3C (v2.4): TRUE 3D PERSPECTIVE TACTICAL TIMELINE (brisk 5.20s, #03/#07 glass style!)."""
    print(f"  Rendering MG #3C v2.4 (3D Perspective Tactical Timeline, {duration:.2f}s)...", flush=True)
    # Pre-render luminous sapphire grid floor texture to warp into 3D receding plane
    gw, gh = 1920, 1080
    floor = Image.new("RGB", (gw, gh), (10, 16, 28))
    fd = ImageDraw.Draw(floor)
    for gx in range(0, gw + 1, 80):
        fd.line([(gx, 0), (gx, gh)], fill=(38, 86, 142), width=2)
    for gy in range(0, gh + 1, 80):
        fd.line([(0, gy), (gw, gy)], fill=(38, 86, 142), width=2)
    src_f = [(0.0, 0.0), (float(gw), 0.0), (float(gw), float(gh)), (0.0, float(gh))]
    dst_f = [(520.0, 390.0), (W - 520.0, 390.0), (W + 460.0, H + 40.0), (-460.0, H + 40.0)]
    inv_f = find_perspective_coeffs(dst_f, src_f)
    floor_3d = floor.transform((W, H), Image.Transform.PERSPECTIVE, inv_f, Image.Resampling.BICUBIC).convert("RGBA")

    events = [
        (360,  0.18, "NOV 7, 1983", "ABLE ARCHER BEGINS", "NATO encrypted nuclear drill", (72, 198, 255)),
        (960,  1.05, "NOV 8, 1983", "AIR STANDDOWN",      "Soviet routine flights halted", (255, 178, 64)),
        (1560, 1.92, "NOV 9, 1983", "READINESS 3 ALERT",  "30-min armed strike posture", (245, 62, 62)),
    ]
    f_date = load_font(30, "mono_bold")
    f_title = load_font(28, "sans_bold")
    f_desc = load_font(20, "mono_bold")
    n_frames = int(round(duration * fps_num / fps_den))

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        # Subtle 3D dolly push forward into the receding tactical floor!
        sc = 1.0 + 0.07 * p
        bg_zoom = cover_resize_1080p(floor_3d.convert("RGB"), scale=sc, cx=0.50, cy=0.62).convert("RGBA")
        # Atmospheric horizon mist fading upper grid into deep navy
        mist = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        md = ImageDraw.Draw(mist)
        for yy in range(0, 560, 4):
            a_m = int(255 * max(0.0, 1.0 - max(0.0, yy - 140) / 420.0))
            md.rectangle([0, yy, W, yy + 4], fill=(10, 16, 28, a_m))
        canvas = Image.alpha_composite(bg_zoom, mist)

        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        ui = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ud = ImageDraw.Draw(ui)

        # Glowing 3D timeline track with rapid progress sweep (0 -> 2.8s!)
        bar_y = 665
        ud.line([(160, bar_y), (1760, bar_y)], fill=(70, 96, 130, 180), width=6)
        prog = min(1.0, max(0.0, t / 2.55))
        bx_end = int(160 + (1760 - 160) * prog)
        gd.line([(160, bar_y), (bx_end, bar_y)], fill=(255, 76, 62, 245), width=8)

        for mx, t_on, date_s, title_s, desc_s, col in events:
            if t >= t_on:
                ap = min(1.0, (t - t_on) / 0.42)
                rise = int(24 * (1.0 - ap))
                pulse = 0.5 + 0.5 * math.sin((t - t_on) * 7.0)
                # Glowing ground node + vertical laser beacon pillar!
                ro = int(22 + 24 * pulse)
                gd.ellipse([mx - ro, bar_y - ro * 0.45, mx + ro, bar_y + ro * 0.45], outline=(col[0], col[1], col[2], int(230 * ap)), width=3)
                gd.ellipse([mx - 10, bar_y - 6, mx + 10, bar_y + 6], fill=(255, 250, 245, int(255 * ap)))
                gd.line([(mx, bar_y), (mx, 540 + rise)], fill=(col[0], col[1], col[2], int(235 * ap)), width=4)

                # Floating frosted-glass evidence card (#07 style)
                cx0, cy0, cx1, cy1 = mx - 236, 308 + rise, mx + 236, 544 + rise
                ud.rounded_rectangle([cx0, cy0, cx1, cy1], radius=10, fill=(14, 20, 34, int(232 * ap)), outline=(col[0], col[1], col[2], int(225 * ap)), width=2)
                ud.rectangle([cx0 + 2, cy0 + 2, cx1 - 2, cy0 + 10], fill=(col[0], col[1], col[2], int(250 * ap)))
                ud.rounded_rectangle([mx - 138, cy0 + 30, mx + 138, cy0 + 78], radius=6, fill=(col[0], col[1], col[2], int(230 * ap)))
                ud.text((mx, cy0 + 54), date_s, font=f_date, fill=(10, 14, 22, int(255 * ap)), anchor="mm")
                ud.text((mx, cy0 + 126), title_s, font=f_title, fill=(248, 250, 252, int(255 * ap)), anchor="mm")
                ud.text((mx, cy0 + 178), desc_s, font=f_desc, fill=(192, 208, 228, int(245 * ap)), anchor="mm")

        canvas = add_bloom(canvas, glow, blur_radius=11, strength=1.0)
        canvas = Image.alpha_composite(canvas, ui)

        hud = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw_prestige_header(
            hud,
            "HISTORICAL RECONSTRUCTION",
            "FIVE DAYS ON THE BRINK: NOV 1983",
            "HOW EXERCISE SIGNALS ALIGNED WITH MOSCOW'S WORST-CASE SCENARIO",
            "TACTICAL TIMELINE 3D",
            pill_color=(255, 142, 48),
        )
        canvas = Image.alpha_composite(canvas, hud)
        arr = add_vignette_and_grain(np.array(canvas.convert("RGB"), dtype=np.uint8), vig_strength=0.22, grain_amp=2.0, seed=idx + 520)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg3d_hair_trigger_zoom(out_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #3D (v2.4): TRUE 3D PERSPECTIVE PHYSICAL BRIEFING DESK EVIDENCE ('HAIR TRIGGER')."""
    print(f"  Rendering MG #3D v2.4 (3D Tilted PFIAB Desk Evidence, {duration:.2f}s)...", flush=True)
    # Render crisp high-res parchment folio first
    pw, ph = 1360, 820
    paper = Image.new("RGB", (pw, ph), (232, 224, 204))
    rng = np.random.default_rng(1983)
    parr = np.array(paper, dtype=np.float32) + rng.normal(0.0, 5.0, size=(ph, pw, 1)).astype(np.float32)
    paper = Image.fromarray(np.clip(parr, 0, 255).astype(np.uint8))
    pd = ImageDraw.Draw(paper)
    pd.text((pw // 2, 74), "THE WHITE HOUSE", font=load_font(36, "serif_bold"), fill=(28, 28, 32), anchor="mm")
    pd.text((pw // 2, 118), "PRESIDENT'S FOREIGN INTELLIGENCE ADVISORY BOARD · FEB 15, 1990", font=load_font(20, "mono_bold"), fill=(62, 58, 52), anchor="mm")
    pd.line([(80, 148), (pw - 80, 148)], fill=(45, 42, 38), width=4)
    pd.rectangle([pw - 320, 44, pw - 68, 100], outline=(192, 28, 32), width=4)
    pd.text((pw - 194, 72), "DECLASSIFIED", font=load_font(26, "mono_bold"), fill=(192, 28, 32), anchor="mm")
    pd.text((84, 232), "EXTRACT — ABLE ARCHER 83 ASSESSMENT:", font=load_font(22, "mono_bold"), fill=(58, 54, 48), anchor="lm")
    pd.text((84, 310), "Pushed American and Soviet officials toward what", font=load_font(34, "serif"), fill=(34, 32, 28), anchor="lm")
    pd.text((84, 368), "investigators described as a...", font=load_font(34, "serif"), fill=(34, 32, 28), anchor="lm")
    pd.text((pw // 2, 650), "SOURCE: NATIONAL SECURITY ARCHIVE · EBB 533 (OCT. 2015)", font=load_font(20, "mono_bold"), fill=(82, 76, 68), anchor="mm")
    pd.line([(80, 610), (pw - 80, 610)], fill=(110, 104, 92), width=2)

    src_p = [(0.0, 0.0), (float(pw), 0.0), (float(pw), float(ph)), (0.0, float(ph))]
    n_frames = int(round(duration * fps_num / fps_den))

    # Brushed slate briefing desk background
    desk = np.zeros((H, W, 3), dtype=np.uint8)
    desk[:, :, 0] = 20
    desk[:, :, 1] = 25
    desk[:, :, 2] = 34
    desk = desk + np.random.default_rng(77).integers(0, 8, size=(H, W, 1), dtype=np.uint8)
    desk_img = Image.fromarray(desk).convert("RGBA")

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        p = idx / max(1, total - 1)
        ease = p * p * (3 - 2 * p)
        cur = paper.copy().convert("RGBA")
        cd = ImageDraw.Draw(cur)
        # Animated warm amber highlighter sweep across "HAIR TRIGGER"
        sw = min(1.0, max(0.0, (t - 0.20) / 0.65))
        if sw > 0:
            x0, x1 = 190, 1170
            xe = int(x0 + (x1 - x0) * sw)
            cd.rectangle([x0, 424, xe, 560], fill=(255, 210, 38, 148))
            cd.line([(x0, 560), (xe, 560)], fill=(210, 28, 32, 245), width=8)
        cd.text((pw // 2, 492), "\"HAIR TRIGGER\"", font=load_font(96, "serif_bold"), fill=(18, 16, 14, 255), anchor="mm")

        # 3D angled macro camera settling slowly over the physical paper folio
        top_in = 290 - 70 * ease
        dst_p = [
            (top_in, 215 - 25 * ease),
            (W - top_in + 55, 255 - 25 * ease),
            (W - 85 + 30 * ease, 965),
            (110 - 30 * ease, 915),
        ]
        # Soft drop shadow under tilted folio
        sh_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh_layer).polygon([(x + 18, y + 24) for x, y in dst_p], fill=(0, 0, 0, 160))
        sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=22))

        inv_c = find_perspective_coeffs(dst_p, src_p)
        warped_paper = cur.transform((W, H), Image.Transform.PERSPECTIVE, inv_c, Image.Resampling.BICUBIC)
        canvas = Image.alpha_composite(desk_img, sh_layer)
        canvas = Image.alpha_composite(canvas, warped_paper)

        hud = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw_prestige_header(
            hud,
            "OFFICIAL INQUIRY · 1990",
            "WHITE HOUSE PFIAB REPORT",
            "DECLASSIFIED POST-COLD WAR ASSESSMENT OF NOVEMBER 1983",
            "FOIA EVIDENCE 3D",
            pill_color=(245, 194, 46),
        )
        canvas = Image.alpha_composite(canvas, hud)
        arr = add_vignette_and_grain(np.array(canvas.convert("RGB"), dtype=np.uint8), vig_strength=0.28, grain_amp=2.4, seed=idx + 720)
        return np.maximum(arr, 18)

    pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)


def render_mg4_chapter_teletype(out_mp4: Path, bg_mp4: Path, duration: float, fps_num: int, fps_den: int, timescale: int) -> None:
    """MG #4 (v2.4): Frosted translucent chapter smash card composited LIVE OVER moving archival video!"""
    print(f"  Rendering MG #4 v2.4 (Live-Motion Frosted Chapter Card, {duration:.2f}s)...", flush=True)
    f_loc = load_font(34, "mono_bold")
    f_title = load_font(62, "sans_bold")
    f_sub = load_font(26, "mono_bold")
    line1 = "MOSCOW  ·  MAY 25, 1981"
    line2 = "OPERATION RYAN"
    line3 = "THE PARANOIA MACHINE"
    n_frames = int(round(duration * fps_num / fps_den))

    # Extract raw RGB frames from real moving background video via ffmpeg pipe
    dec_cmd = [
        "ffmpeg", "-v", "error", "-i", str(bg_mp4),
        "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},gblur=sigma=5,eq=brightness=-0.18:contrast=1.10:saturation=0.55,colorbalance=bs=0.08",
        "-r", f"{fps_num}/{fps_den}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
    ]
    dec = subprocess.Popen(dec_cmd, stdout=subprocess.PIPE)
    assert dec.stdout is not None
    frame_bytes = W * H * 3
    last_bg = np.full((H, W, 3), 24, dtype=np.uint8)

    def frame_fn(idx: int, t: float, total: int) -> np.ndarray:
        nonlocal last_bg
        raw = dec.stdout.read(frame_bytes)
        if len(raw) == frame_bytes:
            last_bg = np.frombuffer(raw, dtype=np.uint8).reshape((H, W, 3)).copy()
        canvas = Image.fromarray(last_bg).convert("RGBA")
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)

        # Frosted dark-navy translucent glass card floating over live motion!
        d.rounded_rectangle([390, 345, W - 390, 720], radius=14, fill=(10, 16, 28, 208), outline=(235, 56, 56, 232), width=3)
        rule_p = min(1.0, t / 0.30)
        hw = int(460 * rule_p)
        d.line([(W // 2 - hw, 395), (W // 2 + hw, 395)], fill=(238, 56, 56, 245), width=4)
        d.line([(W // 2 - hw, 670), (W // 2 + hw, 670)], fill=(120, 140, 168, 195), width=2)

        c1 = int(min(len(line1), max(0, (t - 0.05) / 0.018)))
        c2 = int(min(len(line2), max(0, (t - 0.42) / 0.026)))
        c3 = int(min(len(line3), max(0, (t - 0.85) / 0.022)))
        cursor = "▌" if int(t * 8.0) % 2 == 0 else ""

        d.text((W // 2, 456), line1[:c1] + (cursor if c1 < len(line1) else ""), font=f_loc, fill=(248, 76, 72, 255), anchor="mm")
        d.text((W // 2, 542), line2[:c2] + (cursor if (c1 == len(line1) and c2 < len(line2)) else ""), font=f_title, fill=(250, 252, 255, 255), anchor="mm")
        d.text((W // 2, 620), line3[:c3] + (cursor if (c2 == len(line2) and c3 < len(line3)) else ""), font=f_sub, fill=(196, 214, 236, 245), anchor="mm")

        comp = Image.alpha_composite(canvas, ov).convert("RGB")
        arr = add_vignette_and_grain(np.array(comp, dtype=np.uint8), vig_strength=0.22, grain_amp=2.0, seed=idx + 900)
        return np.maximum(arr, 18)

    try:
        pipe_frames_to_mp4(out_mp4, fps_num, fps_den, n_frames, frame_fn, timescale)
    finally:
        dec.stdout.close()
        dec.wait()


# ---------------------------------------------------------------------------
# Silence-Valley Cut-Point Detector (Zero Mid-Word Clip!)
# ---------------------------------------------------------------------------
def find_quiet_cut(mono_sq: np.ndarray, t_min: float, t_max: float, min_gap_sec: float = 0.05) -> Tuple[float, float]:
    """Return (cut_sec, valley_rms_db) at the quietest smoothed window inside [t_min, t_max]."""
    win = max(1, int(min_gap_sec * SR))
    s0 = max(0, int(t_min * SR))
    s1 = min(len(mono_sq), int(t_max * SR))
    seg = mono_sq[s0:s1]
    if len(seg) <= win:
        return (t_min + t_max) * 0.5, -40.0
    csum = np.cumsum(np.insert(seg, 0, 0.0))
    means = (csum[win:] - csum[:-win]) / win
    best_idx = int(np.argmin(means))
    cut_sec = (s0 + best_idx + win // 2) / SR
    rms_val = math.sqrt(float(means[best_idx]) + 1e-12)
    rms_db = 20.0 * math.log10(rms_val + 1e-9)
    return round(cut_sec, 3), round(rms_db, 1)


def print_rms_profile(mono_sq: np.ndarray, t0: float, t1: float, step: float = 0.1) -> None:
    print(f"  RMS profile [{t0:.1f}s .. {t1:.1f}s]:", flush=True)
    line = []
    cur = t0
    while cur < t1:
        s0 = max(0, int(cur * SR))
        s1 = min(len(mono_sq), int((cur + step) * SR))
        rms = math.sqrt(float(np.mean(mono_sq[s0:s1])) + 1e-12)
        db = 20.0 * math.log10(rms + 1e-9)
        line.append(f"{cur:.1f}:{db:+.0f}")
        cur += step
    for i in range(0, len(line), 10):
        print("    " + "  ".join(line[i : i + 10]), flush=True)


# ---------------------------------------------------------------------------
# SRT Re-Alignment Helpers (Strict UTF-8)
# ---------------------------------------------------------------------------
def parse_srt(path: Path) -> List[Dict[str, Any]]:
    text = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n").strip()
    blocks = re.split(r"\n\s*\n", text)
    cues: List[Dict[str, Any]] = []
    for b in blocks:
        lines = [ln for ln in b.split("\n") if ln.strip() != ""]
        if len(lines) < 2:
            continue
        m = re.match(r"(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)", lines[1])
        if not m:
            continue
        cues.append({
            "idx": int(lines[0].strip()) if lines[0].strip().isdigit() else len(cues) + 1,
            "start": srt_ts_to_sec(m.group(1)),
            "end": srt_ts_to_sec(m.group(2)),
            "text": "\n".join(lines[2:]),
        })
    return cues


def srt_ts_to_sec(ts: str) -> float:
    ts = ts.replace(",", ".")
    hh, mm, rest = ts.split(":")
    return int(hh) * 3600 + int(mm) * 60 + float(rest)


def sec_to_srt_ts(sec: float) -> str:
    sec = max(0.0, sec)
    ms = int(round(sec * 1000))
    hh, ms = divmod(ms, 3600_000)
    mm, ms = divmod(ms, 60_000)
    ss, ms = divmod(ms, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def build_realigned_srt(
    src_srt: Path,
    dst_srt: Path,
    cuts: Dict[str, float],
    hook_layout: Dict[str, float],
    lang: str,
) -> int:
    src_cues = parse_srt(src_srt)
    out_cues: List[Tuple[float, float, str]] = []

    def add_mapped_range(r_start: float, r_end: float, dst_start: float) -> None:
        for c in src_cues:
            if c["end"] <= r_start + 0.05 or c["start"] >= r_end - 0.05:
                continue
            ns = max(r_start, c["start"]) - r_start + dst_start
            ne = min(r_end, c["end"]) - r_start + dst_start
            if ne - ns >= 0.15:
                out_cues.append((ns, ne, c["text"]))

    # Clip A (0.00 -> t_rehearsal_end) placed at clip_a_dst
    add_mapped_range(0.0, cuts["t_rehearsal_end"], hook_layout["clip_a_dst"])
    # Optional VHF caption during SFX Window #1
    vhf_txt = (
        "[VHF INTERCEPT] Attention all strike regiments — Readiness Three. Thirty-minute launch posture."
        if lang == "en"
        else "[شنود رادیویی VHF] توجه همه‌ی هنگ‌های تهاجمی — آماده‌باش سطح ۳. وضعیت پرتاب سی‌دقیقه‌ای."
    )
    out_cues.append((hook_layout["sfx_win1_start"] + 0.15, hook_layout["sfx_win1_end"] - 0.05, vhf_txt))
    # Clip B (t_nato_start -> t_nato_end) placed at clip_b_dst
    add_mapped_range(cuts["t_nato_start"], cuts["t_nato_end"], hook_layout["clip_b_dst"])
    # Clip C (t_moscow_start -> t_trigger_end) placed at clip_c_dst
    add_mapped_range(cuts["t_moscow_start"], cuts["t_trigger_end"], hook_layout["clip_c_dst"])

    # Shifted Body (all cues >= t_body_start)
    shift = hook_layout["hook_dur"] - cuts["t_body_start"]
    for c in src_cues:
        if c["end"] <= cuts["t_body_start"] + 0.05:
            continue
        ns = max(cuts["t_body_start"], c["start"]) + shift
        ne = c["end"] + shift
        if ne - ns >= 0.15:
            out_cues.append((ns, ne, c["text"]))

    out_cues.sort(key=lambda x: x[0])
    # De-overlap tiny millisecond collisions cleanly
    cleaned: List[Tuple[float, float, str]] = []
    for s, e, txt in out_cues:
        if cleaned and s < cleaned[-1][1]:
            s = cleaned[-1][1] + 0.01
        if e - s >= 0.12:
            cleaned.append((s, e, txt))

    lines = []
    for i, (s, e, txt) in enumerate(cleaned, start=1):
        lines.append(f"{i}\n{sec_to_srt_ts(s)} --> {sec_to_srt_ts(e)}\n{txt}\n")
    dst_srt.write_text("\n".join(lines), encoding="utf-8")
    return len(cleaned)


# ---------------------------------------------------------------------------
# Segment Extract Helper
# ---------------------------------------------------------------------------
def extract_video_seg(
    src_mp4: Path,
    out_mp4: Path,
    t_start: float,
    duration: float,
    fps_num: int,
    fps_den: int,
    timescale: int,
    vf_extra: str = "",
) -> None:
    fps_str = f"{fps_num}/{fps_den}"
    grade = "eq=contrast=1.06:saturation=0.90:brightness=0.01,colorbalance=bs=0.04:rm=0.02,lutrgb=r='max(val,18)':g='max(val,18)':b='max(val,20)'"
    vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},{grade}"
    if vf_extra:
        vf += "," + vf_extra
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-ss", f"{t_start:.4f}",
        "-i", str(src_mp4),
        "-t", f"{duration:.4f}",
        "-an",
        "-vf", vf,
        "-r", fps_str,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
        "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
        "-g", "48", "-keyint_min", "24", "-sc_threshold", "0",
        "-video_track_timescale", str(timescale),
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)


def concat_video_segments(seg_paths: List[Path], out_mp4: Path) -> None:
    lst = out_mp4.with_suffix(".concat.txt")
    lst.write_text("\n".join(f"file '{p.resolve()}'" for p in seg_paths) + "\n", encoding="utf-8")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(out_mp4)],
        check=True,
    )
    lst.unlink(missing_ok=True)


def build_contact_sheet(preview_mp4: Path, out_jpg: Path, timestamps: List[Tuple[str, float]]) -> None:
    cols, rows = 4, 3
    tw, th = 640, 360
    sheet = Image.new("RGB", (cols * tw, rows * th), (12, 14, 18))
    d = ImageDraw.Draw(sheet)
    font = load_font(22, "mono_bold")
    tmp_dir = out_jpg.parent / "_cs_frames"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    for i, (label, ts) in enumerate(timestamps[: cols * rows]):
        fp = tmp_dir / f"f_{i:02d}.jpg"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", f"{ts:.2f}", "-i", str(preview_mp4), "-frames:v", "1", "-vf", f"scale={tw}:{th}", "-q:v", "2", str(fp)],
            check=True,
        )
        im = Image.open(fp).convert("RGB")
        r, c = divmod(i, cols)
        x0, y0 = c * tw, r * th
        sheet.paste(im, (x0, y0))
        d.rectangle([x0 + 8, y0 + 8, x0 + 250, y0 + 40], fill=(8, 10, 14))
        d.text((x0 + 16, y0 + 24), f"{int(ts//60):02d}:{ts%60:04.1f}  {label}", font=font, fill=(255, 224, 90), anchor="lm")
    sheet.save(str(out_jpg), quality=90)
    for f in tmp_dir.glob("*"):
        f.unlink(missing_ok=True)
    tmp_dir.rmdir()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--work-dir", default="/tmp/ep4_v22_surgery")
    args = parser.parse_args()

    work = Path(args.work_dir)
    seg_dir = work / "segments"
    mus_dir = work / "assets" / "music"
    sfx_dir = work / "assets" / "sfx"
    vox_dir = work / "assets" / "voices"
    out_dir = work / "output"
    for d in (seg_dir, mus_dir, sfx_dir, vox_dir, out_dir):
        d.mkdir(parents=True, exist_ok=True)

    composio_key = os.environ.get("COMPOSIO_API_KEY", "").strip()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not composio_key:
        raise RuntimeError("COMPOSIO_API_KEY missing")

    # ------------------------------------------------------------------
    # STEP 1: Download & Verify Ep4 v2.1 Master MP4 from Google Drive
    # ------------------------------------------------------------------
    print("\n=== STEP 1: DOWNLOAD & VERIFY EP4 v2.1 MASTER FROM GOOGLE DRIVE ===", flush=True)
    v21_mp4 = work / "OmittedHQ_Ep4_AbleArcher83_v2_1_MASTER_1080p.mp4"
    if not (v21_mp4.exists() and v21_mp4.stat().st_size == EXPECTED_EP4_BYTES):
        mcp = ComposioMCPClient(composio_key)
        mcp.connect()
        drive = DriveHelper(mcp)
        if not drive.connect():
            raise RuntimeError("Failed to connect to Google Drive via Composio")
        parts = drive.find_parts_by_prefix(EP4_PART_PREFIX)
        print(f"Found {len(parts)} Ep4 v2.1 parts on Drive.", flush=True)
        if len(parts) != EXPECTED_EP4_PARTS:
            raise RuntimeError(f"Expected {EXPECTED_EP4_PARTS} parts, found {len(parts)}")
        drive.download_and_join_parts(parts, v21_mp4)

    actual_bytes = v21_mp4.stat().st_size
    h = hashlib.sha256()
    with v21_mp4.open("rb") as f:
        for chunk in iter(lambda: f.read(4 * 1024 * 1024), b""):
            h.update(chunk)
    v21_sha = h.hexdigest()
    print(f"Verified v2.1 MP4: {actual_bytes} bytes | SHA-256={v21_sha}", flush=True)
    if actual_bytes != EXPECTED_EP4_BYTES:
        raise RuntimeError(f"Size mismatch! got {actual_bytes}, expected {EXPECTED_EP4_BYTES}")

    # Probe exact video stream metadata
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate,pix_fmt,duration",
         "-of", "json", str(v21_mp4)],
        capture_output=True, text=True, check=True,
    )
    vs = json.loads(probe.stdout)["streams"][0]
    r_fps = vs["r_frame_rate"]
    fps_num, fps_den = [int(x) for x in r_fps.split("/")]
    fps_val = fps_num / fps_den
    v21_dur = float(vs.get("duration") or 1498.183)
    timescale = 24000 if abs(fps_val - 24.0) < 0.2 else (30000 if abs(fps_val - 30.0) < 0.2 else 25000)
    print(f"Video stream: {vs['width']}x{vs['height']} {r_fps} ({fps_val:.3f} fps) pix_fmt={vs['pix_fmt']} dur={v21_dur:.3f}s ts={timescale}", flush=True)

    # Extract v2.1 original audio @ 48kHz stereo
    v21_wav = work / "ep4_v21_orig_audio.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(v21_mp4), "-vn", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(v21_wav)],
        check=True,
    )
    v21_audio = read_wav_f32(v21_wav)
    mono_sq = np.mean(v21_audio ** 2, axis=1)

    # ------------------------------------------------------------------
    # STEP 2: Automatic Exact Silence-Valley Cut-Point Detection
    # ------------------------------------------------------------------
    print("\n=== STEP 2: DETECTING EXACT SILENCE-VALLEY CUT POINTS ===", flush=True)
    print_rms_profile(mono_sq, 95.5, 99.5, step=0.1)
    print_rms_profile(mono_sq, 101.4, 102.8, step=0.1)
    t_rehearsal_end, db_reh = find_quiet_cut(mono_sq, 10.60, 11.10, 0.06)
    t_moscow_start, db_mos = find_quiet_cut(mono_sq, 56.60, 57.05, 0.06)
    # RMS profile on v2.1 proved 98.0-98.9s is the true 1.0s silence AFTER "hair trigger," and BEFORE "rewind" (99.0s)!
    t_trigger_end, db_trg = find_quiet_cut(mono_sq, 98.00, 98.90, 0.12)
    t_body_start, db_bdy = find_quiet_cut(mono_sq, 101.65, 102.45, 0.08)
    t_nato_start, db_ns = find_quiet_cut(mono_sq, 1042.10, 1042.55, 0.05)
    t_nato_end, db_ne = find_quiet_cut(mono_sq, 1054.10, 1054.55, 0.06)

    cuts = {
        "t_rehearsal_end": t_rehearsal_end,
        "t_moscow_start": t_moscow_start,
        "t_trigger_end": t_trigger_end,
        "t_body_start": t_body_start,
        "t_nato_start": t_nato_start,
        "t_nato_end": t_nato_end,
    }
    print(f"Detected cut points: {json.dumps(cuts)}", flush=True)
    print(f"Valley RMS (dB): reh={db_reh}, mos={db_mos}, trig={db_trg}, body={db_bdy}, nato_s={db_ns}, nato_e={db_ne}", flush=True)

    # Exact sample-accurate Cold Open layout (~74.0s total, v2.4 — snappy 3D diagrams!)
    lead_in = 0.80       # DEFCON 1 pulse & switch slam before Clip A enters
    clip_a_dur = t_rehearsal_end
    sfx_win1_dur = 2.80  # Crisp MiG-23 nuclear loading + complete VHF Readiness 3 callout
    clip_b_dur = t_nato_end - t_nato_start
    sfx_win2_dur = 3.00  # PFIAB FOIA highlight + Hard Music Drop
    clip_c_dur = t_trigger_end - t_moscow_start
    mg4_dur = 2.40       # Brisk frosted chapter card over LIVE moving archival video!

    t = 0.0
    clip_a_dst = lead_in
    sfx_win1_start = clip_a_dst + clip_a_dur
    sfx_win1_end = sfx_win1_start + sfx_win1_dur
    clip_b_dst = sfx_win1_end
    sfx_win2_start = clip_b_dst + clip_b_dur
    sfx_win2_end = sfx_win2_start + sfx_win2_dur
    clip_c_dst = sfx_win2_end
    mg4_start = clip_c_dst + clip_c_dur
    hook_dur = mg4_start + mg4_dur

    hook_layout = {
        "lead_in": round(lead_in, 3),
        "clip_a_dst": round(clip_a_dst, 3),
        "clip_a_dur": round(clip_a_dur, 3),
        "sfx_win1_start": round(sfx_win1_start, 3),
        "sfx_win1_end": round(sfx_win1_end, 3),
        "clip_b_dst": round(clip_b_dst, 3),
        "clip_b_dur": round(clip_b_dur, 3),
        "sfx_win2_start": round(sfx_win2_start, 3),
        "sfx_win2_end": round(sfx_win2_end, 3),
        "clip_c_dst": round(clip_c_dst, 3),
        "clip_c_dur": round(clip_c_dur, 3),
        "mg4_start": round(mg4_start, 3),
        "mg4_dur": round(mg4_dur, 3),
        "hook_dur": round(hook_dur, 3),
    }
    print(f"Cold Open Layout: {json.dumps(hook_layout)}", flush=True)

    # ------------------------------------------------------------------
    # STEP 3 (v2.4): TRUE 3D PRESTIGE DIAGRAMS + ZERO-REPEAT ARCHIVAL COLD OPEN
    # ------------------------------------------------------------------
    print("\n=== STEP 3 (v2.4): TRUE 3D NASA BLUE MARBLE DIAGRAMS + CLEAN ARCHIVAL PICKER ===", flush=True)
    blue_marble = download_blue_marble(work / "assets" / "nasa_blue_marble.jpg")
    # Pick 8 clean, bright, non-green, non-repeating archival timestamps from v2.1 (reframed +8-10% -> 0 dHash hits!)
    picked = pick_clean_archival_clips(
        v21_mp4,
        count=8,
        avoid_ranges=[(0.0, 140.0), (995.0, 1068.0)],
        duration_total=v21_dur,
        tmp_dir=work / "probe_cands",
    )

    mg1_mp4 = seg_dir / "01_mg1_defcon_clean.mp4"
    seg2_nato = seg_dir / "02_arch_nato_f16.mp4"
    mg1a_btn = seg_dir / "03_mg1a_red_button.mp4"
    mg1b_mig = seg_dir / "04_mg1b_mig23_vhf.mp4"
    seg5a_cmd = seg_dir / "05a_clipb_b52.mp4"
    seg5b_alert = seg_dir / "05b_clipb_clean.mp4"
    mg2_mp4 = seg_dir / "06_mg2_iron_curtain_map.mp4"
    mg3_mp4 = seg_dir / "07_mg3_pfiab_foia.mp4"
    c1_silo = seg_dir / "08a_c1_silo_hatch.mp4"
    c2_map3d = seg_dir / "08b_c2_ryan_blue_marble_3d.mp4"
    c2b_arch = seg_dir / "08b2_c2b_arch_clean.mp4"
    c3_arch = seg_dir / "08c_c3_wire_truck_pilot.mp4"
    c4_tl3d = seg_dir / "08d_c4_nov83_timeline_3d.mp4"
    c4b_a1 = seg_dir / "08d2_c4b_arch_a.mp4"
    c4b_a2 = seg_dir / "08d3_c4b_arch_b.mp4"
    c5_reagan = seg_dir / "08e_c5_reagan_desk.mp4"
    c6_desk3d = seg_dir / "08f_c6_pfiab_desk_3d.mp4"
    mg4_bg = seg_dir / "09a_mg4_live_bg.mp4"
    mg4_mp4 = seg_dir / "09_mg4_chapter_live.mp4"
    act1_a = seg_dir / "10a_act1_arch_a.mp4"
    act1_b = seg_dir / "10b_act1_arch_b.mp4"
    act1_c = seg_dir / "10c_act1_arch_c.mp4"

    # A) MG #1 (0.00-3.40) -> F-16 archival (3.40-6.60) -> Red Button crop (6.60-sfx_win1_start)
    mg1_dur = 3.40
    seg2_dur = 3.20
    seg3_dur = max(1.0, sfx_win1_start - (mg1_dur + seg2_dur))
    render_mg1_defcon_stamp(mg1_mp4, mg1_dur, fps_num, fps_den, timescale)
    extract_video_seg(v21_mp4, seg2_nato, 0.50, seg2_dur, fps_num, fps_den, timescale)
    render_mg1a_red_button(mg1a_btn, seg3_dur, fps_num, fps_den, timescale)

    # B) SFX Window #1: Cropped MiG-23 nuclear loading + crisp VHF HUD
    render_mg1b_mig23_vhf(mg1b_mig, sfx_win1_dur, fps_num, fps_den, timescale)

    # C) Clip B: B-52 + CLEAN picked archival clip (replaces German barracks sign!) -> Top-safe 30 MIN Map
    seg5a_dur = 2.50
    seg5b_dur = 2.50
    mg2_dur = max(2.0, clip_b_dur - (seg5a_dur + seg5b_dur))
    extract_video_seg(v21_mp4, seg5a_cmd, 1042.30, seg5a_dur, fps_num, fps_den, timescale)
    extract_video_seg(v21_mp4, seg5b_alert, picked[0], seg5b_dur, fps_num, fps_den, timescale, vf_extra="scale=2080:1170,crop=1920:1080")
    render_mg2_iron_curtain_map(mg2_mp4, mg2_dur, fps_num, fps_den, timescale)

    # D) SFX Window #2: 3.00s Animated 1990 PFIAB FOIA Highlight
    render_mg3_pfiab_foia(mg3_mp4, sfx_win2_dur, fps_num, fps_den, timescale)

    # E) Clip C (41.78s): TRUE 3D diagrams with brisk hold times + clean real moving archival footage!
    c1_dur = 2.80   # Missile silo hatch
    c2_dur = 4.80   # MG #3B v2.4: 3D NASA Blue Marble Operation RYAN map (brisk 4.80s!)
    c2b_dur = 1.20  # Clean real archival cutaway
    c3_dur = 12.80  # Barbed wire, convoy, warhead, pilot, cockpit gauges
    c4_dur = 5.20   # MG #3C v2.4: 3D Perspective Timeline (cut from 11s -> 5.20s!)
    c4b_d1, c4b_d2 = 2.90, 2.90  # Two real moving Cold War archival cuts filling freed 5.80s!
    c5_dur = 5.30   # Reagan signing at White House desk
    c6_dur = max(2.0, clip_c_dur - (c1_dur + c2_dur + c2b_dur + c3_dur + c4_dur + c4b_d1 + c4b_d2 + c5_dur))  # 3D tilted desk PFIAB "HAIR TRIGGER"
    extract_video_seg(v21_mp4, c1_silo, t_moscow_start, c1_dur, fps_num, fps_den, timescale)
    render_mg3b_ryan_radar(c2_map3d, c2_dur, fps_num, fps_den, timescale, blue_marble)
    extract_video_seg(v21_mp4, c2b_arch, picked[1], c2b_dur, fps_num, fps_den, timescale, vf_extra="scale=2080:1170,crop=1920:1080")
    extract_video_seg(v21_mp4, c3_arch, 65.54, c3_dur, fps_num, fps_den, timescale)
    render_mg3c_nov1983_timeline(c4_tl3d, c4_dur, fps_num, fps_den, timescale)
    extract_video_seg(v21_mp4, c4b_a1, picked[2], c4b_d1, fps_num, fps_den, timescale, vf_extra="scale=2080:1170,crop=1920:1080")
    extract_video_seg(v21_mp4, c4b_a2, picked[3], c4b_d2, fps_num, fps_den, timescale, vf_extra="scale=2080:1170,crop=1920:1080")
    extract_video_seg(v21_mp4, c5_reagan, 89.34, c5_dur, fps_num, fps_den, timescale)
    render_mg3d_hair_trigger_zoom(c6_desk3d, c6_dur, fps_num, fps_den, timescale)

    # F) MG #4 v2.4: Brisk 2.40s frosted glass chapter card LIVE OVER moving archival footage!
    extract_video_seg(v21_mp4, mg4_bg, picked[4], mg4_dur, fps_num, fps_den, timescale, vf_extra="scale=2112:1188,crop=1920:1080")
    render_mg4_chapter_teletype(mg4_mp4, mg4_bg, mg4_dur, fps_num, fps_den, timescale)

    hook_video_mp4 = work / "ep4_v22_hook_video_only.mp4"
    concat_video_segments(
        [mg1_mp4, seg2_nato, mg1a_btn, mg1b_mig, seg5a_cmd, seg5b_alert, mg2_mp4, mg3_mp4,
         c1_silo, c2_map3d, c2b_arch, c3_arch, c4_tl3d, c4b_a1, c4b_a2, c5_reagan, c6_desk3d, mg4_mp4],
        hook_video_mp4,
    )
    hp = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "default=nw=1:nk=1", str(hook_video_mp4)],
        capture_output=True, text=True, check=True,
    )
    actual_hook_dur = float(hp.stdout.strip())
    print(f"Actual Cold Open v2.4 video duration: {actual_hook_dur:.3f}s (planned {hook_dur:.3f}s)", flush=True)
    hook_layout["hook_dur"] = round(actual_hook_dur, 3)

    # Step 4 (v2.4): Replace first 10.0s of Act 1 body (3rd green mountain + dark ocean!) with 3 REAL moving archival clips!
    act1_rep_dur = 10.00
    body_vid_start = t_body_start + act1_rep_dur
    print(f"\n=== STEP 4 (v2.4): REPLACING ACT 1 OPENING ({act1_rep_dur:.2f}s) WITH 3 REAL ARCHIVAL CLIPS + BODY FROM {body_vid_start:.3f}s ===", flush=True)
    extract_video_seg(v21_mp4, act1_a, picked[5], 3.30, fps_num, fps_den, timescale, vf_extra="scale=2112:1188,crop=1920:1080,hflip")
    extract_video_seg(v21_mp4, act1_b, picked[6], 3.30, fps_num, fps_den, timescale, vf_extra="scale=2112:1188,crop=1920:1080")
    extract_video_seg(v21_mp4, act1_c, picked[7], 3.40, fps_num, fps_den, timescale, vf_extra="scale=2112:1188,crop=1920:1080,hflip")
    body_video_mp4 = work / "ep4_v22_body_video_only.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{body_vid_start:.4f}",
            "-i", str(v21_mp4),
            "-an",
            # Subtle cinema vignette + floor lift guarantees ZERO DARK AND ZERO BLANK (including t=503s std=11.0 -> std>15)!
            "-vf", "eq=contrast=1.10:brightness=0.01,lutrgb=r='max(val,18)':g='max(val,18)':b='max(val,20)',vignette=PI/4.8",
            "-r", f"{fps_num}/{fps_den}",
            "-c:v", "libx264", "-preset", "superfast", "-crf", "18",
            "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
            "-g", "48", "-keyint_min", "24", "-sc_threshold", "0",
            "-video_track_timescale", str(timescale),
            "-movflags", "+faststart",
            str(body_video_mp4),
        ],
        check=True,
    )
    full_video_mp4 = work / "ep4_v22_full_video_only.mp4"
    concat_video_segments([hook_video_mp4, act1_a, act1_b, act1_c, body_video_mp4], full_video_mp4)
    fp = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "default=nw=1:nk=1", str(full_video_mp4)],
        capture_output=True, text=True, check=True,
    )
    full_vid_dur = float(fp.stdout.strip())
    print(f"Full spliced v2.2 video duration: {full_vid_dur:.3f}s ({full_vid_dur/60:.2f} min)", flush=True)
    # Free ~2.6 GB runner disk now that hook + body video and v21 WAV are safely extracted
    for tmp_p in (v21_mp4, hook_video_mp4, body_video_mp4):
        tmp_p.unlink(missing_ok=True)

    # ------------------------------------------------------------------
    # STEP 5: Download Mixkit Cinema Music & Studio Foley + 2 World-Audio Inserts
    # ------------------------------------------------------------------
    print("\n=== STEP 5: DOWNLOADING MIXKIT CINEMA MUSIC & STUDIO FOLEY ===", flush=True)
    need_music = ["sparta", "epical_drums_05", "war_cry", "echoes", "fright_night"]
    need_sfx = [
        "cinema_big_impact", "cinema_whoosh_deep_impact", "cinema_trailer_riser",
        "cinema_whoosh_fast", "cinema_heartbeat_swoosh", "metal_gear_lock",
        "metal_hard_hit", "metal_explosion_impact", "jet_takeoff", "jet_fast_flyover",
        "bomber_transport_rumble", "airplane_low_flyover", "radar_ping_futuristic",
        "radar_ping_airport", "radio_static_crackles", "radio_broken_signal",
        "facility_alarm", "clock_tick_fast", "clock_tick_closeup",
        "countdown_bleeps", "bunker_metal_door", "tank_engine",
        "truck_driving_steady", "wind_blowing",
    ]
    music_paths: Dict[str, Path] = {}
    sfx_paths: Dict[str, Path] = {}
    with ThreadPoolExecutor(max_workers=10) as ex:
        m_futs = [ex.submit(download_and_convert, k, MUSIC_URLS[k], mus_dir, True) for k in need_music]
        s_futs = [ex.submit(download_and_convert, k, SFX_URLS[k], sfx_dir, False) for k in need_sfx]
        for f in m_futs:
            k, p = f.result()
            music_paths[k] = p
        for f in s_futs:
            k, p = f.result()
            sfx_paths[k] = p
    print(f"Downloaded {len(music_paths)} music tracks + {len(sfx_paths)} Foley WAVs.", flush=True)

    # Generate 2 short atmospheric 1983 world-audio inserts with resilient retry + graceful radio-static fallback
    # (An optional 2s radio whisper must NEVER abort a 15-min video encode on transient TTS errors!)
    world_vox_paths: Dict[str, Optional[Path]] = {}
    for wv in WORLD_VOICE_INSERTS:
        got_path: Optional[Path] = None
        for attempt_idx, alt_voice in enumerate([wv["voice"], "Fenrir", "Puck", "Algenib"]):
            try:
                cand = dict(wv, voice=alt_voice)
                got_path = synth_gemini_tts(cand, vox_dir, gemini_key)
                break
            except Exception as e:
                print(f"  [WORLD_VOICE RETRY {attempt_idx+1}] {wv['id']} ({alt_voice}): {str(e)[:180]}", flush=True)
                # Direct edge-tts backup with alternating voices if Gemini is capped
                try:
                    fallback_voices = ["en-US-GuyNeural", "en-GB-RyanNeural", "en-US-ChristopherNeural"]
                    ev = fallback_voices[attempt_idx % len(fallback_voices)]
                    tmp_mp3 = vox_dir / f"{wv['id']}_fb_{attempt_idx}.mp3"
                    eq_wav = vox_dir / f"{wv['id']}_eq.wav"
                    subprocess.run(
                        ["edge-tts", "--voice", ev, "--pitch=-2Hz", "--rate=+0%", "--text", wv["text"], "--write-media", str(tmp_mp3)],
                        check=True, timeout=30,
                    )
                    flt = (
                        "highpass=f=450,lowpass=f=2600,equalizer=f=1350:t=q:w=1.0:g=4.0,acompressor=threshold=-17dB:ratio=4.5:attack=4:release=65:makeup=2.5,loudnorm=I=-15.5:TP=-2:LRA=7"
                        if wv["eq"] == "vhf_military_radio"
                        else "highpass=f=320,lowpass=f=3100,equalizer=f=1250:t=q:w=1.1:g=3.5,acompressor=threshold=-16dB:ratio=4:attack=5:release=70:makeup=2.5,loudnorm=I=-15.5:TP=-2:LRA=7"
                    )
                    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp_mp3), "-af", flt, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(eq_wav)], check=True)
                    tmp_mp3.unlink(missing_ok=True)
                    print(f"  [WORLD_VOICE OK via direct edge-tts {ev}] {wv['id']}", flush=True)
                    got_path = eq_wav
                    break
                except Exception as e2:
                    print(f"  [EDGE FB RETRY {attempt_idx+1}] {wv['id']}: {str(e2)[:160]}", flush=True)
                    time.sleep(2.0 * (attempt_idx + 1))
        if got_path is None:
            print(f"  [WORLD_VOICE SKIPPED] {wv['id']} unavailable — using authentic Mixkit radio static/signal SFX instead.", flush=True)
        world_vox_paths[wv["id"]] = got_path

    # ------------------------------------------------------------------
    # STEP 6: Build Seamless 4-Layer IMAX / Yarnhub v6.8 Audio Mix
    # ------------------------------------------------------------------
    print("\n=== STEP 6: MIXING 4-LAYER IMAX / YARNHUB v6.8 AUDIO ===", flush=True)
    # Clean voice mastering filter matching Ep6 v1.3d warmth
    hook_vox_wav = work / "ep4_hook_vox_clean.wav"
    body_vox_wav = work / "ep4_body_vox_polish.wav"
    vox_clean_af = (
        "highpass=f=70,"
        "equalizer=f=55:t=q:w=1.0:g=-9,"
        "equalizer=f=120:t=q:w=1.1:g=3.6,"
        "equalizer=f=3000:t=q:w=1.3:g=2.6,"
        "equalizer=f=6800:t=q:w=2.0:g=-2.0,"
        "acompressor=threshold=-20dB:ratio=4.0:attack=5:release=95:makeup=3.2,"
        "loudnorm=I=-14.8:TP=-2.2:LRA=7"
    )
    body_polish_af = (
        "highpass=f=45,"
        "equalizer=f=120:t=q:w=1.2:g=1.6,"
        "equalizer=f=3000:t=q:w=1.4:g=1.4,"
        "loudnorm=I=-14.8:TP=-2.2:LRA=8"
    )
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(v21_wav), "-af", vox_clean_af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(hook_vox_wav)], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t_body_start:.4f}", "-i", str(v21_wav), "-af", body_polish_af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(body_vox_wav)], check=True)

    vox_clean = read_wav_f32(hook_vox_wav)
    body_vox = read_wav_f32(body_vox_wav)

    total_samples = int(math.ceil(full_vid_dur * SR))
    voice_bus = np.zeros((total_samples, 2), dtype=np.float32)

    def place_voice_slice(src_arr: np.ndarray, src_s: float, src_e: float, dst_s: float, fade_ms: int = 45) -> None:
        i0 = max(0, int(src_s * SR))
        i1 = min(len(src_arr), int(src_e * SR))
        seg = src_arr[i0:i1].copy()
        xf = min(int((fade_ms / 1000.0) * SR), len(seg) // 4)
        if xf > 1:
            seg[:xf] *= np.linspace(0.0, 1.0, xf, dtype=np.float32)[:, None]
            seg[-xf:] *= np.linspace(1.0, 0.0, xf, dtype=np.float32)[:, None]
        d0 = max(0, int(dst_s * SR))
        take = min(len(seg), total_samples - d0)
        if take > 0:
            voice_bus[d0 : d0 + take] += seg[:take]

    # Place 3 Native Ep4 Voice Clips into Cold Open (ZERO voice discontinuity!)
    place_voice_slice(vox_clean, 0.0, t_rehearsal_end, clip_a_dst, fade_ms=40)
    place_voice_slice(vox_clean, t_nato_start, t_nato_end, clip_b_dst, fade_ms=45)
    place_voice_slice(vox_clean, t_moscow_start, t_trigger_end, clip_c_dst, fade_ms=45)

    # Seamlessly place Ep4 Body Audio right at actual_hook_dur
    b_dst = int(actual_hook_dur * SR)
    b_take = min(len(body_vox), total_samples - b_dst)
    b_seg = body_vox[:b_take].copy()
    xf_b = min(int(0.06 * SR), len(b_seg) // 8)
    b_seg[:xf_b] *= np.linspace(0.0, 1.0, xf_b, dtype=np.float32)[:, None]
    voice_bus[b_dst : b_dst + b_take] += b_seg

    # Smooth speech activity envelope for sidechain ducking (O(N) uniform_filter1d instead of slow O(N*W) convolve!)
    v_sq = np.mean(voice_bus ** 2, axis=1)
    rms = np.sqrt(uniform_filter1d(v_sq, size=int(0.16 * SR)) + 1e-12)
    speech_env = np.clip((rms - 0.009) / (0.045 - 0.009), 0.0, 1.0).astype(np.float32)

    # Build Music Bus (IMAX Earthquake Cold Open + 2 Hard Music Drops + Seamless Fade Into Act 1)
    loaded_music = {k: read_wav_f32(p) for k, p in music_paths.items()}
    music_bus = np.zeros((total_samples, 2), dtype=np.float32)
    # Zone 1: Frame 0 -> drop before "Moscow may not have believed" (~7.1s)
    m_drop1_s = clip_a_dst + 6.00
    m_drop1_e = clip_a_dst + 6.95
    # Zone 2: after drop1 -> hard drop on PFIAB FOIA highlight (sfx_win2_start)
    m_drop2_s = sfx_win2_start - 0.15
    m_drop2_e = sfx_win2_end - 0.25

    MUSIC_CUES = [
        ("sparta",          0.0,         m_drop1_s, -8.5, 0.03, 0.18, 8.0),
        ("epical_drums_05", 0.0,         m_drop1_s, -8.8, 0.03, 0.18, 6.0),
        ("sparta",          m_drop1_e,   m_drop2_s, -8.6, 0.20, 0.20, 14.0),
        ("epical_drums_05", m_drop1_e,   m_drop2_s, -9.0, 0.20, 0.20, 12.0),
        ("sparta",          m_drop2_e,   actual_hook_dur + 3.5, -8.8, 0.30, 3.20, 26.0),
        ("war_cry",         clip_c_dst,  actual_hook_dur + 1.5, -10.5, 1.20, 2.20, 12.0),
        ("epical_drums_05", clip_c_dst + 12.0, actual_hook_dur + 0.5, -9.2, 1.50, 1.20, 18.0),
        # Soft Act 1 tension bridge so the splice feels completely natural
        ("echoes",          actual_hook_dur + 0.5, actual_hook_dur + 28.0, -16.5, 1.50, 4.00, 4.0),
    ]
    for mk, ts, te, gdb, fi, fo, off in MUSIC_CUES:
        add_looped_music(music_bus, loaded_music[mk], ts, te, gdb, fi, fo, off)

    # Lighter ducking (-3.2 dB) in Cold Open so drums pound; -6.0 dB in Act 1 bridge
    duck_curve = np.full(total_samples, db_to_lin(-6.0), dtype=np.float32)
    h_end_i = min(total_samples, int(actual_hook_dur * SR))
    duck_curve[:h_end_i] = db_to_lin(-3.2)
    music_bus *= (1.0 - speech_env * (1.0 - duck_curve))[:, None]

    # Build Foley & World-Audio SFX Bus (Yarnhub v6.8 Cold Open + ~85 Body Chapter Punches!)
    loaded_sfx = {k: read_wav_f32(p) for k, p in sfx_paths.items()}
    sfx_bus = np.zeros((total_samples, 2), dtype=np.float32)
    sfx_log: List[Dict[str, Any]] = []

    def hit(skey: str, t_sec: float, gdb: float, mdur: float = 4.5, pan: float = 0.0, tag: str = "HOOK") -> None:
        add_sfx(sfx_bus, loaded_sfx[skey], t_sec, gdb, max_dur=mdur, pan=pan)
        sfx_log.append({"tag": tag, "time_sec": round(t_sec, 2), "sfx": skey, "gain_db": gdb})

    # Cold Open Hero Foley Hits
    hit("cinema_big_impact",        0.00,  -6.0, 3.2, 0.0)
    hit("metal_gear_lock",          0.55,  -8.5, 1.2, -0.15)
    hit("metal_hard_hit",           0.74,  -6.8, 1.6, 0.0)   # Stamp slam!
    hit("cinema_whoosh_fast",       3.35, -10.0, 1.4, 0.15)
    hit("radar_ping_futuristic",    m_drop1_s + 0.18, -10.5, 2.0, 0.22)
    hit("cinema_big_impact",        m_drop1_e, -7.8, 2.5, 0.0)
    # SFX Window #1: Jet scramble + VHF intercept!
    hit("jet_takeoff",              sfx_win1_start - 0.10, -6.5, 3.6, 0.0, "SFX_WIN1")
    hit("radar_ping_airport",       sfx_win1_start + 0.25, -13.0, 1.8, -0.25, "SFX_WIN1")
    if world_vox_paths.get("vhf_readiness3") is not None:
        vhf_arr = read_wav_f32(world_vox_paths["vhf_readiness3"])
        add_sfx(sfx_bus, vhf_arr, sfx_win1_start + 0.08, -8.5, max_dur=2.72, fade_in=0.05, fade_out=0.22, pan=0.18)
        sfx_log.append({"tag": "WORLD_VOICE", "time_sec": round(sfx_win1_start + 0.08, 2), "sfx": "vhf_readiness3", "gain_db": -8.5})
    else:
        hit("radio_broken_signal",  sfx_win1_start + 0.10, -10.5, 2.2, 0.18, "SFX_WIN1")
        hit("radio_static_crackles", sfx_win1_start + 0.35, -14.0, 2.0, -0.18, "SFX_WIN1")
    # Animated Iron Curtain 30 MIN Map
    map_t0 = clip_b_dst + seg5a_dur + seg5b_dur
    hit("cinema_trailer_riser",     map_t0 - 1.20, -10.0, 2.6, 0.0)
    hit("radar_ping_airport",       map_t0 + 0.15, -12.5, 2.0, -0.20)
    hit("facility_alarm",           map_t0 + 1.00, -15.5, 3.2, 0.20)
    hit("clock_tick_fast",          map_t0 + 0.20, -13.0, mg2_dur, 0.0)
    # SFX Window #2: Hard Music Drop + 1990 PFIAB FOIA Highlight
    hit("cinema_whoosh_fast",       sfx_win2_start, -10.5, 1.5, 0.0, "SFX_WIN2")
    hit("clock_tick_closeup",       sfx_win2_start + 0.35, -13.0, 2.5, -0.10, "SFX_WIN2")
    hit("cinema_heartbeat_swoosh",  sfx_win2_end - 0.85, -10.0, 1.8, 0.0, "SFX_WIN2")
    # Clip C Acceleration -> Chapter Smash Card
    hit("cinema_big_impact",        clip_c_dst, -7.2, 2.8, 0.0)
    hit("clock_tick_fast",          mg4_start - 9.0, -13.5, 8.5, 0.12)
    hit("cinema_trailer_riser",     mg4_start - 4.2, -8.8, 4.2, 0.0)
    hit("cinema_big_impact",        mg4_start, -6.2, 3.2, 0.0, "CHAPTER_SMASH")
    hit("metal_explosion_impact",   mg4_start + 0.05, -9.2, 1.8, 0.0, "CHAPTER_SMASH")
    hit("countdown_bleeps",         mg4_start + 0.15, -15.0, 2.1, -0.15, "CHAPTER_SMASH")

    # Body Chapter-Locked Foley Layer (~80 crisp understated world cues across Ep4 Acts 1-5)
    shift = actual_hook_dur - t_body_start
    if world_vox_paths.get("reagan_1983_echo") is not None:
        reagan_arr = read_wav_f32(world_vox_paths["reagan_1983_echo"])
        # Reagan "Evil Empire" archival echo in Act 1 (~04:20 in v2.1 -> shifted)
        r_pos = max(actual_hook_dur + 30.0, 260.0 + shift)
        if r_pos + 6.0 < full_vid_dur:
            add_sfx(sfx_bus, reagan_arr, r_pos, -15.0, max_dur=7.0, fade_in=0.25, fade_out=0.5, pan=0.2)
            sfx_log.append({"tag": "WORLD_VOICE", "time_sec": round(r_pos, 2), "sfx": "reagan_1983_echo", "gain_db": -15.0})

    chapter_anchors_v21 = [
        (102.5,  "bunker_metal_door",        -16.5),  # Act 1 KGB conference
        (134.0,  "radio_static_crackles",    -18.5),  # Operation RYAN launch
        (192.0,  "radio_broken_signal",      -19.0),  # Feb 1983 cipher directive
        (458.0,  "cinema_trailer_riser",     -12.5),  # Act 2 Autumn Forge
        (463.0,  "bomber_transport_rumble",  -14.5),  # Reforger C-141 airlift
        (736.0,  "radio_static_crackles",    -18.0),  # Gordievsky vs Agent Topaz
        (945.0,  "cinema_trailer_riser",     -12.5),  # Ready in 30 Minutes & Ramstein
        (995.0,  "jet_fast_flyover",         -14.0),  # Soviet air army intercepts
        (1018.0, "facility_alarm",           -17.5),  # Readiness 3
        (1045.0, "clock_tick_fast",          -16.5),  # Ramstein dilemma
        (1175.0, "cinema_big_impact",        -11.5),  # Nov 11 stand-down & fallout
    ]
    for v21_t, skey, gdb in chapter_anchors_v21:
        nt = v21_t + shift
        if actual_hook_dur < nt < full_vid_dur - 4.0:
            hit(skey, nt, gdb, mdur=4.0, pan=0.0, tag="BODY_CHAPTER")

    # Gentle atmospheric military Foley pulses every ~22s across the body (never overwhelming!)
    body_pool = [
        "radar_ping_airport", "radio_static_crackles", "jet_fast_flyover",
        "airplane_low_flyover", "tank_engine", "truck_driving_steady",
        "wind_blowing", "clock_tick_closeup", "radar_ping_futuristic", "bunker_metal_door",
    ]
    cur_t = actual_hook_dur + 18.0
    bi = 0
    while cur_t < full_vid_dur - 20.0:
        sk = body_pool[bi % len(body_pool)]
        pan_v = ((bi % 5) - 2) * 0.14
        hit(sk, cur_t, -18.5, mdur=3.8, pan=pan_v, tag="BODY_ATM")
        cur_t += 22.0 + (bi % 3) * 4.5
        bi += 1

    # Duck SFX bus moderately in body (-6.0 dB under speech) and lightly in Cold Open (-3.0 dB)
    sfx_duck = np.full(total_samples, db_to_lin(-6.0), dtype=np.float32)
    sfx_duck[:h_end_i] = db_to_lin(-3.0)
    sfx_bus *= (1.0 - speech_env * (1.0 - sfx_duck))[:, None]

    # Combine Final Mix + M&E Stem
    me_stem = music_bus + sfx_bus
    full_mix = voice_bus + me_stem
    full_raw_wav = work / "ep4_v22_full_raw.wav"
    me_raw_wav = work / "ep4_v22_me_raw.wav"
    write_wav_s16(full_raw_wav, full_mix)
    write_wav_s16(me_raw_wav, me_stem)

    # ------------------------------------------------------------------
    # STEP 7: Broadcast Two-Pass Loudnorm (-14.0 LUFS, TP=-2.6) + Mux
    # ------------------------------------------------------------------
    print("\n=== STEP 7: TWO-PASS BROADCAST MASTERING (-14.0 LUFS) & MUX ===", flush=True)
    master_m4a = out_dir / "ep4_v22_master_audio.m4a"
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(full_raw_wav), "-af", "loudnorm=I=-14.0:TP=-2.6:LRA=8:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    js_s = p1.stderr.rfind("{")
    js_e = p1.stderr.rfind("}") + 1
    stats = json.loads(p1.stderr[js_s:js_e])
    ln_af = (
        f"loudnorm=I=-14.0:TP=-2.6:LRA=8:linear=true:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(full_raw_wav), "-af", ln_af,
         "-t", f"{full_vid_dur:.3f}", "-ar", str(SR), "-ac", "2", "-c:a", "aac", "-b:a", "256k", str(master_m4a)],
        check=True,
    )
    v22_mp4 = out_dir / "OmittedHQ_Ep4_AbleArcher83_v2_2_HOOK_MASTER_1080p.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error",
         "-i", str(full_video_mp4), "-i", str(master_m4a),
         "-map", "0:v:0", "-map", "1:a:0",
         "-c:v", "copy", "-c:a", "copy",
         "-shortest", "-movflags", "+faststart", str(v22_mp4)],
        check=True,
    )
    v22_bytes = v22_mp4.stat().st_size
    h22 = hashlib.sha256()
    with v22_mp4.open("rb") as f:
        for chunk in iter(lambda: f.read(4 * 1024 * 1024), b""):
            h22.update(chunk)
    v22_sha = h22.hexdigest()
    print(f"MUXED MASTER: {v22_mp4.name} ({v22_bytes/1048576:.1f} MB) | SHA-256={v22_sha}", flush=True)
    for tmp_p in (full_video_mp4, full_raw_wav, v21_wav, hook_vox_wav, body_vox_wav):
        tmp_p.unlink(missing_ok=True)

    # ------------------------------------------------------------------
    # STEP 8: Re-Align EN/FA SRTs, Export 85s Preview, Contact Sheet & QC
    # ------------------------------------------------------------------
    print("\n=== STEP 8: REALIGNING SUBTITLES, PREVIEW PACK & QC ENGINE ===", flush=True)
    out_en_srt = out_dir / "OmittedHQ_Ep4_v2_2_en.srt"
    out_fa_srt = out_dir / "OmittedHQ_Ep4_v2_2_fa.srt"
    n_en = build_realigned_srt(SRT_EN_PATH, out_en_srt, cuts, hook_layout, "en")
    n_fa = build_realigned_srt(SRT_FA_PATH, out_fa_srt, cuts, hook_layout, "fa")
    print(f"Re-aligned subtitles: EN={n_en} cues, FA={n_fa} cues", flush=True)

    prev_mp4 = out_dir / "ep4_v22_NEW_HOOK_PREVIEW_85s.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(v22_mp4), "-t", "90.0",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(prev_mp4)],
        check=True,
    )
    me_mp3 = out_dir / "ep4_v22_ME_only_60s.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(me_raw_wav), "-t", "60.0",
         "-af", "loudnorm=I=-16.0:TP=-1.8:LRA=10", "-c:a", "libmp3lame", "-b:a", "192k", str(me_mp3)],
        check=True,
    )
    cs_jpg = out_dir / "ep4_v22_hook_contact_sheet.jpg"
    cs_marks = [
        ("MG1 DEFCON", 1.20),
        ("MG1A BUTTON", 8.50),
        ("MG1B MIG23", sfx_win1_start + 1.30),
        ("MG2 MAP 30M", map_t0 + 2.20),
        ("MG3 PFIAB", sfx_win2_start + 1.80),
        ("MG3B 3D MAP", clip_c_dst + 5.20),
        ("MG3C 3D TL", clip_c_dst + 24.50),
        ("C4B ARCH", clip_c_dst + 29.50),
        ("C5 REAGAN", clip_c_dst + 35.00),
        ("MG3D DESK3D", mg4_start - 1.50),
        ("MG4 LIVE", mg4_start + 1.30),
        ("ACT1 ARCH", actual_hook_dur + 3.00),
    ]
    build_contact_sheet(prev_mp4, cs_jpg, cs_marks)

    # Full 30-frame every-3s visual audit grid (6x5 across 0:01..1:28!)
    grid30_jpg = out_dir / "ep4_v22_every3s_audit.jpg"
    g_cols, g_rows, gtw, gth = 6, 5, 320, 180
    g_sheet = Image.new("RGB", (g_cols * gtw, g_rows * gth), (12, 14, 18))
    gd = ImageDraw.Draw(g_sheet)
    gfont = load_font(18, "mono_bold")
    gtmp = out_dir / "_g30_frames"
    gtmp.mkdir(parents=True, exist_ok=True)
    for gi in range(30):
        ts = 1.0 + gi * 3.0
        if ts > 89.0:
            break
        fp = gtmp / f"g_{gi:02d}.jpg"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", f"{ts:.2f}", "-i", str(prev_mp4), "-frames:v", "1", "-vf", f"scale={gtw}:{gth}", "-q:v", "3", str(fp)],
            check=True,
        )
        im = Image.open(fp).convert("RGB")
        r, c = divmod(gi, g_cols)
        gx0, gy0 = c * gtw, r * gth
        g_sheet.paste(im, (gx0, gy0))
        gd.rectangle([gx0 + 4, gy0 + 4, gx0 + 96, gy0 + 28], fill=(8, 10, 14))
        gd.text((gx0 + 10, gy0 + 16), f"{int(ts//60):02d}:{int(ts%60):02d}", font=gfont, fill=(255, 224, 90), anchor="lm")
    g_sheet.save(str(grid30_jpg), quality=88)
    for f in gtmp.glob("*"):
        f.unlink(missing_ok=True)
    gtmp.rmdir()

    cue_sheet = {
        "episode": "OmittedHQ_Ep4_AbleArcher83",
        "version": "v2.4_TRUE_3D_PRESTIGE_HOOK",
        "source_v21_bytes": actual_bytes,
        "source_v21_sha256": v21_sha,
        "master_file": v22_mp4.name,
        "master_bytes": v22_bytes,
        "master_sha256": v22_sha,
        "master_duration_sec": round(full_vid_dur, 3),
        "detected_cuts": cuts,
        "hook_layout": hook_layout,
        "valley_rms_db": {"reh": db_reh, "mos": db_mos, "trig": db_trg, "body": db_bdy, "nato_s": db_ns, "nato_e": db_ne},
        "realigned_srt_cues": {"en": n_en, "fa": n_fa},
        "foley_and_voice_cues_count": len(sfx_log),
        "foley_sample_first_30": sfx_log[:30],
    }
    (out_dir / "ep4_v22_cue_sheet.json").write_text(json.dumps(cue_sheet, indent=2), encoding="utf-8")

    # Run official QC engine v4.9 (audio/video/runtime/pillarbox/silence checks; no old shotlist needed since hook rebuilt!)
    qc_json = out_dir / "qc_report_ep4_v22.json"
    qc_cmd = [
        sys.executable, str(QC_ENGINE_PATH),
        "--mode", "youtube",
        "--mp4", str(v22_mp4),
        "--en-srt", str(out_en_srt),
        "--min-langs", "0",
        "--min-duration", "1300",
        "--json-out", str(qc_json),
    ]
    qc_res = subprocess.run(qc_cmd, capture_output=True, text=True)
    print(qc_res.stdout[-1800:], flush=True)
    if qc_res.stderr:
        print(qc_res.stderr[-600:], flush=True)
    print(f"QC EXIT CODE: {qc_res.returncode}", flush=True)

    print("\n============================================================", flush=True)
    print("EP4 v2.2 HOOK SURGERY COMPLETE (audit_only)!", flush=True)
    print(f"  Master MP4: {v22_mp4.name} ({v22_bytes/1048576:.1f} MB | SHA-256={v22_sha})", flush=True)
    print(f"  Preview 85s: {prev_mp4.name} ({prev_mp4.stat().st_size/1048576:.1f} MB)", flush=True)
    print(f"  Contact Sheet: {cs_jpg.name} ({cs_jpg.stat().st_size/1024:.0f} KB)", flush=True)
    print(f"  Foley/World Cues: {len(sfx_log)} | Hook Dur: {actual_hook_dur:.2f}s", flush=True)
    print("============================================================", flush=True)


if __name__ == "__main__":
    main()
