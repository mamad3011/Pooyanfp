# Cover cars: no people — tint the windows with dark glass (+ a soft reflection) so no driver shows. Writes public/v04/cover/<name>.png in place.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
POLY = {
 "xm": [[(138, 102), (200, 30), (330, 6), (548, 6), (580, 98)]],
 "x6": [[(322, 82), (420, 36), (520, 6), (792, 22), (806, 152), (740, 150), (560, 112)], [(806, 34), (876, 44), (936, 94), (952, 166), (905, 150), (814, 116)]],
 "i4": [[(148, 108), (195, 18), (300, 6), (482, 8), (544, 118), (470, 128), (200, 124)]],
 "m4y": [[(205, 80), (260, 40), (330, 16), (560, 6), (550, 106), (400, 102), (280, 98)], [(560, 18), (640, 24), (712, 70), (718, 102), (550, 106)]],
 "csl": [[(250, 106), (345, 34), (410, 16), (576, 10), (562, 122), (400, 124)], [(580, 18), (700, 28), (778, 80), (772, 102), (562, 122)]],
 "s3": [[(295, 96), (360, 34), (450, 14), (602, 14), (612, 106), (450, 106)], [(614, 16), (722, 14), (802, 40), (852, 70), (862, 106), (614, 106)]],
}
import sys
ONLY = set(sys.argv[1:])
ERASE = {"i4": [(0, 36, 64, 172)]}
for n, polys in POLY.items():
    if ONLY and n not in ONLY: continue
    im = Image.open(f"public/v04/cover/{n}.png").convert("RGBA")
    w, h = im.size
    mask = Image.new("L", (w, h), 0); d = ImageDraw.Draw(mask)
    for p in polys: d.polygon(p, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    glass = Image.new("RGBA", (w, h), (16, 18, 22, 255))
    # soft diagonal reflection
    yy, xx = np.mgrid[0:h, 0:w]
    refl = np.clip(1 - np.abs((xx * 0.55 + yy) - w * 0.32) / (w * 0.06), 0, 1) * 70
    g = np.array(glass); g[..., :3] = np.clip(g[..., :3] + refl[..., None], 0, 255); glass = Image.fromarray(g.astype("uint8"))
    a = np.array(im); m = np.array(mask)[..., None] / 255.0 * 0.96
    a[..., :3] = (a[..., :3] * (1 - m) + np.array(glass)[..., :3] * m).astype("uint8")
    for (x0, y0, x1, y1) in ERASE.get(n, []): a[y0:y1, x0:x1, 3] = 0
    Image.fromarray(a).save(f"public/v04/cover/{n}.png"); print(n, "tinted")
