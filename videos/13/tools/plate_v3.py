# Plate replacement v3: strict detector (white rectangle WITH dark characters inside, on red paint) + local template tracking
# forward/backward from each detection to bridge blurred / half-out-of-frame frames. Only edit windows are processed.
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
n = len(frames)
WIN = [(2.9, 3.8), (17.7, 22.7), (23.9, 26.7), (26.9, 30.5)]
need = sorted(set(i for a, b in WIN for i in range(max(0, int(a * fps) - 3), min(n, int(b * fps) + 4))))
def detect(fr):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    white = ((hsv[:, :, 2] > 150) & (hsv[:, :, 1] < 80)).astype(np.uint8) * 255
    red = (((hsv[:, :, 0] < 12) | (hsv[:, :, 0] > 168)) & (hsv[:, :, 1] > 110) & (hsv[:, :, 2] > 60)).astype(np.uint8)
    best = None
    for k in (7, 13, 21):
        m = cv2.morphologyEx(white, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (k, max(3, k // 3))))
        for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
            a = cv2.contourArea(c)
            if a < 300 or a > 120000: continue
            (cx, cy), (w, h), ang = cv2.minAreaRect(c); L, S = max(w, h), min(w, h)
            if S < 8 or not (2.4 <= L / S <= 6.5) or a / (w * h + 1e-6) < 0.6: continue
            x, y, bw, bh = cv2.boundingRect(c); roi = g[y:y + bh, x:x + bw]
            if roi.size == 0: continue
            wv = np.percentile(roi, 85); dark = (roi < wv * 0.55).mean()
            if not (0.10 <= dark <= 0.55): continue
            x0, y0, x1, y1 = int(max(0, cx - L)), int(max(0, cy - L * 0.7)), int(min(W, cx + L)), int(min(H, cy + L * 0.7))
            rs = red[y0:y1, x0:x1].mean()
            if rs < 0.10: continue
            sc = rs + min(1, a / 4000) + (0.3 - abs(dark - 0.3))
            if best is None or sc > best[0]: best = (sc, (cx, cy, L, S, ang if w >= h else ang - 90))
    return None if best is None else best[1]
det = {i: detect(frames[i]) for i in need}
# local tracking from detections (forward and backward), template re-cut every frame
def crop(fr, b):
    cx, cy, L, S, a = b; x0, y0 = int(cx - L / 2), int(cy - S / 2)
    return fr[max(0, y0):max(0, y0) + int(S), max(0, x0):max(0, x0) + int(L)]
def track(i0, step, b0, maxn=18):
    out = {}; b = b0; tpl = cv2.cvtColor(crop(frames[i0], b), cv2.COLOR_BGR2GRAY)
    for k in range(1, maxn + 1):
        i = i0 + step * k
        if i < 0 or i >= n or i not in det: break
        if det[i] is not None: break
        g = cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY); cx, cy, L, S, a = b
        bestv, bestb = -1, None
        for s in (0.94, 1.0, 1.06):
            th, tw = int(tpl.shape[0] * s), int(tpl.shape[1] * s)
            if th < 6 or tw < 20: continue
            t = cv2.resize(tpl, (tw, th)); R = int(max(40, L * 0.5))
            x0, y0 = int(cx - tw / 2 - R), int(cy - th / 2 - R)
            pad = R + max(tw, th)
            gp = cv2.copyMakeBorder(g, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
            sub = gp[y0 + pad:y0 + pad + th + 2 * R, x0 + pad:x0 + pad + tw + 2 * R]
            if sub.shape[0] < th or sub.shape[1] < tw: continue
            res = cv2.matchTemplate(sub, t, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(res)
            if mv > bestv: bestv, bestb = mv, (x0 + ml[0] + tw / 2, y0 + ml[1] + th / 2, L * s, S * s, a)
        if bestv < 0.55: break
        b = bestb; out[i] = b
        c2 = cv2.cvtColor(crop(frames[i], b), cv2.COLOR_BGR2GRAY)
        if c2.shape[0] > 5 and c2.shape[1] > 15: tpl = cv2.resize(c2, (tpl.shape[1], tpl.shape[0])) if abs(c2.shape[1] - tpl.shape[1]) < 4 else c2
    return out
boxes = {i: b for i, b in det.items() if b is not None}
for i, b in list(boxes.items()):
    for st in (1, -1):
        for j, bb in track(i, st, b).items():
            if j not in boxes: boxes[j] = bb
P = np.array(make_plate().convert("RGB"))[:, :, ::-1].copy(); ph, pw = P.shape[:2]
wr = cv2.VideoWriter(OUT, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H)); log = []
for i, fr in enumerate(frames):
    if i in boxes:
        nb = [boxes[j] for j in range(i - 1, i + 2) if j in boxes]
        cx, cy, L, S, a = np.mean(nb, axis=0)
        q = cv2.boxPoints(((cx, cy), (L * 1.08, S * 1.25), a)).astype(np.float32)
        q = q[np.argsort(q[:, 0])]; l, r = q[:2], q[2:]; tl, bl = l[np.argsort(l[:, 1])]; tr, br = r[np.argsort(r[:, 1])]
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), np.float32([tl, tr, br, bl]))
        warped = cv2.warpPerspective(P, M, (W, H)); mask = cv2.warpPerspective(np.full((ph, pw), 255, np.uint8), M, (W, H))
        mask = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32)[:, :, None] / 255; warped = cv2.GaussianBlur(warped, (3, 3), 0)
        fr = (fr * (1 - mask) + warped * mask).astype(np.uint8); log.append([i, "D" if det.get(i) is not None else "T", int(L)])
    wr.write(fr)
wr.release(); json.dump(log, open(OUT + ".log.json", "w"))
print("searched", len(need), "detected", sum(1 for v in det.values() if v is not None), "replaced", len(log))
