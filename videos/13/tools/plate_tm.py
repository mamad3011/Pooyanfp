# Plate replacement by multi-scale, multi-angle template matching (robust to blur and plates half out of frame).
# Template = the real plate cut from a sharp frame; only frames inside the edit's source windows are searched.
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
T0 = cv2.cvtColor(frames[788][1054:1145, 124:546], cv2.COLOR_BGR2GRAY)  # sharp rear plate
th, tw = T0.shape
WIN = [(0.6, 3.5), (2.9, 3.8), (5.5, 6.7), (7.4, 8.5), (9.9, 11.7), (13.9, 16.7), (17.7, 19.2), (19.7, 22.7), (23.9, 26.7), (26.9, 30.5)]
need = set(i for a, b in WIN for i in range(max(0, int(a * fps) - 3), min(n, int(b * fps) + 4)))
SC = np.geomspace(0.13, 1.35, 18); AN = list(range(-27, 28, 6))
def variants(ds):
    out = []
    for s in SC:
        w, h = int(tw * s * ds), int(th * s * ds)
        if w < 12 or h < 4: continue
        t = cv2.resize(T0, (w, h), interpolation=cv2.INTER_AREA)
        for a in AN:
            M = cv2.getRotationMatrix2D((w / 2, h / 2), a, 1.0); cos, sin = abs(M[0, 0]), abs(M[0, 1])
            nw, nh = int(w * cos + h * sin) + 2, int(w * sin + h * cos) + 2; M[0, 2] += nw / 2 - w / 2; M[1, 2] += nh / 2 - h / 2
            r = cv2.warpAffine(t, M, (nw, nh), borderValue=0)
            m = cv2.warpAffine(np.full((h, w), 255, np.uint8), M, (nw, nh))
            out.append((s, a, r, m))
    return out
VC = variants(0.25)
def match(fr):
    g = cv2.GaussianBlur(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (3, 3), 0)
    gs = cv2.resize(g, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    pad = 60; gp = cv2.copyMakeBorder(gs, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
    best = (-1, None)
    for s, a, r, m in VC:
        if r.shape[0] >= gp.shape[0] or r.shape[1] >= gp.shape[1]: continue
        res = cv2.matchTemplate(gp, r, cv2.TM_CCORR_NORMED, mask=m) if False else cv2.matchTemplate(gp, r, cv2.TM_CCOEFF_NORMED)
        _, mv, _, ml = cv2.minMaxLoc(res)
        if mv > best[0]: best = (mv, (s, a, (ml[0] - pad + r.shape[1] / 2) * 4, (ml[1] - pad + r.shape[0] / 2) * 4))
    return best
det = [None] * n
for i in sorted(need):
    sc, info = match(frames[i])
    if sc >= 0.52: det[i] = (sc,) + info
# temporal clean-up: keep detections consistent with neighbours, fill short gaps, smooth
keep = [None] * n
for i in range(n):
    d = det[i]
    if not d: continue
    nb = [det[j] for j in range(max(0, i - 3), min(n, i + 4)) if j != i and det[j]]
    ok = sum(1 for e in nb if np.hypot(e[3] - d[3], e[4] - d[4]) < 90 and 0.7 < e[1] / d[1] < 1.4)
    if ok >= 2 or d[0] > 0.7: keep[i] = d
for i in range(n):
    if keep[i] is None:
        a = next((j for j in range(i - 1, max(-1, i - 4), -1) if keep[j]), None); b = next((j for j in range(i + 1, min(n, i + 4)) if keep[j]), None)
        if a is not None and b is not None and i in need:
            t = (i - a) / (b - a); keep[i] = tuple(keep[a][k] + (keep[b][k] - keep[a][k]) * t for k in range(5))
P = np.array(make_plate().convert("RGB"))[:, :, ::-1].copy(); ph, pw = P.shape[:2]
wr = cv2.VideoWriter(OUT, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H)); hits = 0; log = []
for i, fr in enumerate(frames):
    win = [keep[j] for j in range(max(0, i - 1), min(n, i + 2)) if keep[j]]
    if keep[i] and win:
        sc, s, a, cx, cy = np.mean(win, axis=0)
        w, h = tw * s * 1.08, th * s * 1.22
        box = cv2.boxPoints(((cx, cy), (w, h), -a)).astype(np.float32)
        box = box[np.argsort(box[:, 0])]; l, r = box[:2], box[2:]; tl, bl = l[np.argsort(l[:, 1])]; tr, br = r[np.argsort(r[:, 1])]
        q = np.float32([tl, tr, br, bl])
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), q)
        warped = cv2.warpPerspective(P, M, (W, H)); mask = cv2.warpPerspective(np.full((ph, pw), 255, np.uint8), M, (W, H))
        k = max(1, int(s * 3)) * 2 + 1
        mask = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32)[:, :, None] / 255; warped = cv2.GaussianBlur(warped, (k, k), 0)
        fr = (fr * (1 - mask) + warped * mask).astype(np.uint8); hits += 1; log.append([i, round(float(sc), 2), round(float(s), 2), int(a)])
    wr.write(fr)
wr.release(); json.dump(log, open(OUT + ".log.json", "w"))
print("searched", len(need), "detected", sum(1 for d in det if d), "replaced", hits)
