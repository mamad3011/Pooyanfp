# Replace the Ferrari's number plate on every frame with a clean «BLACK GARAGE» plate (no mosaic — owner's rule).
# Detect: bright, low-saturation rectangle (aspect 2.6–6.5) surrounded by red paint; smooth over time; warp the plate onto it.
import cv2, numpy as np, sys, json
sys.path.insert(0, "/home/user/Pooyanfp/videos/08/tools")
from plate import plate as make_plate
SRC, OUT = sys.argv[1], sys.argv[2]
P = np.array(make_plate().convert("RGB"))[:, :, ::-1].copy(); ph, pw = P.shape[:2]
cap = cv2.VideoCapture(SRC); fps = cap.get(cv2.CAP_PROP_FPS); W = int(cap.get(3)); H = int(cap.get(4))
wr = cv2.VideoWriter(OUT, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H))
def order(pts):
    pts = pts[np.argsort(pts[:, 0])]; l, r = pts[:2], pts[2:]
    tl, bl = l[np.argsort(l[:, 1])]; tr, br = r[np.argsort(r[:, 1])]; return np.array([tl, tr, br, bl], np.float32)
def detect(fr):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    white = ((hsv[:, :, 2] > 165) & (hsv[:, :, 1] < 70)).astype(np.uint8) * 255
    red = (((hsv[:, :, 0] < 12) | (hsv[:, :, 0] > 168)) & (hsv[:, :, 1] > 110) & (hsv[:, :, 2] > 60)).astype(np.uint8)
    best = None
    for k in (9, 15, 23):
        m = cv2.morphologyEx(white, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (k, max(3, k // 3))))
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for c in cs:
            a = cv2.contourArea(c)
            if a < 250 or a > 90000: continue
            (cx, cy), (w, h), ang = cv2.minAreaRect(c)
            L, S = max(w, h), min(w, h)
            if S < 6 or not (2.6 <= L / S <= 6.5): continue
            if a / (w * h + 1e-6) < 0.55: continue
            tilt = ang if w >= h else ang - 90
            if abs(((tilt + 90) % 180) - 90) > 35: continue
            x0, y0 = int(max(0, cx - L)), int(max(0, cy - L * 0.7)); x1, y1 = int(min(W, cx + L)), int(min(H, cy + L * 0.7))
            ring = red[y0:y1, x0:x1]
            if ring.size == 0: continue
            rs = ring.mean()
            if rs < 0.12: continue
            sc = rs * 2 + min(1, a / 3000)
            if best is None or sc > best[0]: best = (sc, cv2.boxPoints(((cx, cy), (w, h), ang)))
        if best: break
    return None if best is None else order(best[1])
frames = []
while True:
    ok, fr = cap.read()
    if not ok: break
    frames.append(fr)
quads = [detect(f) for f in frames]
# keep detections that persist ≥3 of 5 neighbouring frames; fill single gaps; light smoothing
n = len(quads); keep = [None] * n
for i in range(n):
    if quads[i] is None: continue
    near = sum(1 for j in range(max(0, i - 2), min(n, i + 3)) if quads[j] is not None and np.linalg.norm(quads[j].mean(0) - quads[i].mean(0)) < 60)
    if near >= 3: keep[i] = quads[i]
for i in range(1, n - 1):
    if keep[i] is None and keep[i - 1] is not None and keep[i + 1] is not None: keep[i] = (keep[i - 1] + keep[i + 1]) / 2
sm = [None] * n
for i in range(n):
    if keep[i] is None: continue
    win = [keep[j] for j in range(max(0, i - 1), min(n, i + 2)) if keep[j] is not None]
    sm[i] = np.mean(win, axis=0)
hits = 0
for i, fr in enumerate(frames):
    q = sm[i]
    if q is not None:
        c = q.mean(0); q2 = (c + (q - c) * np.array([1.10, 1.22])).astype(np.float32)  # cover the frame of the old plate
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), q2)
        warped = cv2.warpPerspective(P, M, (W, H)); mask = cv2.warpPerspective(np.full((ph, pw), 255, np.uint8), M, (W, H))
        mask = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32)[:, :, None] / 255
        warped = cv2.GaussianBlur(warped, (3, 3), 0)
        fr = (fr * (1 - mask) + warped * mask).astype(np.uint8); hits += 1
    wr.write(fr)
wr.release()
json.dump([None if q is None else q.tolist() for q in sm], open(OUT + ".quads.json", "w"))
print("frames", n, "plates replaced", hits)
