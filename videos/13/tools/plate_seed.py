# Plate replacement v4: hand-placed seeds (centre x, y, length, height, angle) per shot → local template tracking forward and
# backward inside that shot only (bounded by scene cuts), on frames padded so half-visible plates still track.
import cv2, numpy as np, sys, json
sys.path.insert(0, "/home/user/Pooyanfp/videos/08/tools")
from plate import plate as make_plate
SRC, OUT = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(SRC); fps = cap.get(5); W = int(cap.get(3)); H = int(cap.get(4))
frames = []
while True:
    ok, fr = cap.read()
    if not ok: break
    frames.append(fr)
n = len(frames); PAD = 500
# windows (s): [start, end, [(t, cx, cy, L, S, angle), ...]]
WINS = [
 (2.95, 3.80, [(3.3, 940, 918, 112, 25, 0)]),
 (17.84, 19.10, [(17.9, 950, 546, 250, 56, -1), (18.3, 1030, 590, 250, 58, 0), (18.6, 1035, 648, 260, 62, 0), (18.95, 1045, 702, 270, 64, 0)]),
 (19.70, 21.05, [(19.75, 1000, 908, 270, 66, 0)]),
 (23.90, 24.75, [(23.95, 340, 995, 310, 68, 0), (24.6, -15, 1080, 260, 60, 0)]),
 (24.90, 26.75, [(24.95, -50, 1158, 290, 72, 0), (26.03, 255, 1109, 406, 86, 0), (26.43, 375, 1123, 432, 94, 0)]),
 (26.85, 27.75, [(26.95, 565, 1355, 510, 108, -1), (27.36, 832, 1558, 497, 118, -1)]),
 (27.78, 30.45, [(28.0, 220, 845, 165, 40, -15), (29.5, 235, 880, 150, 38, -15)]),
]
G = [cv2.copyMakeBorder(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), PAD, PAD, PAD, PAD, cv2.BORDER_REPLICATE) for f in frames]
def rot_crop(g, b):
    cx, cy, L, S, a = b
    M = cv2.getRotationMatrix2D((cx + PAD, cy + PAD), a, 1.0)
    r = cv2.warpAffine(g, M, (g.shape[1], g.shape[0]))
    x0, y0 = int(cx + PAD - L / 2), int(cy + PAD - S / 2)
    return r[y0:y0 + int(S), x0:x0 + int(L)]
def track(i0, i1, b0):
    out = {i0: b0}; tpl = rot_crop(G[i0], b0)
    for step in (1, -1):
        b = b0; t = tpl.copy(); i = i0
        while True:
            i += step
            if i < i1[0] or i > i1[1]: break
            cx, cy, L, S, a = b; best = (-1, None)
            for s in (0.95, 1.0, 1.05):
                tw, th = int(t.shape[1] * s), int(t.shape[0] * s)
                if tw < 16 or th < 5: continue
                tt = cv2.resize(t, (tw, th)); R = int(max(30, L * 0.45))
                M = cv2.getRotationMatrix2D((cx + PAD, cy + PAD), a, 1.0); g = cv2.warpAffine(G[i], M, (G[i].shape[1], G[i].shape[0]))
                x0, y0 = int(cx + PAD - tw / 2 - R), int(cy + PAD - th / 2 - R)
                sub = g[max(0, y0):y0 + th + 2 * R, max(0, x0):x0 + tw + 2 * R]
                if sub.shape[0] < th or sub.shape[1] < tw: continue
                res = cv2.matchTemplate(sub, tt, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(res)
                if mv > best[0]:
                    dx = max(0, x0) + ml[0] + tw / 2 - (cx + PAD); dy = max(0, y0) + ml[1] + th / 2 - (cy + PAD)
                    ar = np.deg2rad(a); ux, uy = dx * np.cos(ar) - dy * np.sin(ar), dx * np.sin(ar) + dy * np.cos(ar)
                    best = (mv, (cx + ux, cy + uy, L * s, S * s, a))
            if best[0] < 0.45: break
            b = best[1]; out[i] = b
            nt = rot_crop(G[i], b)
            if nt.shape[0] >= 5 and nt.shape[1] >= 16: t = cv2.addWeighted(cv2.resize(t, (nt.shape[1], nt.shape[0])), 0.5, nt, 0.5, 0)
    return out
boxes = {}
for a, b, seeds in WINS:
    rng = (int(round(a * fps)), int(round(b * fps)))
    per = [(int(round(t * fps)), track(int(round(t * fps)), rng, (cx, cy, L, S, ang))) for t, cx, cy, L, S, ang in seeds]
    for i in range(rng[0], rng[1] + 1):
        cand = [(abs(i - si), tr[i]) for si, tr in per if i in tr]
        if cand: boxes[i] = min(cand, key=lambda c: c[0])[1]
P = np.array(make_plate().convert("RGB"))[:, :, ::-1].copy(); ph, pw = P.shape[:2]
wr = cv2.VideoWriter(OUT, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H))
for i, fr in enumerate(frames):
    if i in boxes:
        nb = [boxes[j] for j in range(i - 1, i + 2) if j in boxes]
        cx, cy, L, S, a = np.mean(nb, axis=0)
        ar = np.deg2rad(a); cx, cy = cx + 0.10 * S * np.sin(ar), cy - 0.10 * S * np.cos(ar)  # nudge up: the old plate's top edge was peeking out
        q = cv2.boxPoints(((cx, cy), (L * 1.09, S * 1.45), a)).astype(np.float32)
        q = q[np.argsort(q[:, 0])]; l, r = q[:2], q[2:]; tl, bl = l[np.argsort(l[:, 1])]; tr, br = r[np.argsort(r[:, 1])]
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), np.float32([tl, tr, br, bl]))
        warped = cv2.warpPerspective(P, M, (W, H)); mask = cv2.warpPerspective(np.full((ph, pw), 255, np.uint8), M, (W, H))
        mask = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32)[:, :, None] / 255; warped = cv2.GaussianBlur(warped, (3, 3), 0)
        fr = (fr * (1 - mask) + warped * mask).astype(np.uint8)
    wr.write(fr)
wr.release(); json.dump({int(k): [float(x) for x in v] for k, v in boxes.items()}, open(OUT + ".boxes.json", "w"))
tot = sum(int(round(b * fps)) - int(round(a * fps)) + 1 for a, b, _ in WINS)
print("window frames", tot, "plate frames", len(boxes))
