# V24 cover: hero frame (src 45.2 s, blue Targa; real plate replaced with a «BLACK GARAGE» plate) + title + rating hook (V13 style).
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
W, H = 1080, 1920
img = cv2.imread("out/v24/hero_45.2.png")
pl = Image.new("RGB", (520, 112), "#f4f4f0"); d0 = ImageDraw.Draw(pl)
d0.rectangle([0, 0, 519, 111], outline="#111", width=6); d0.rectangle([6, 6, 62, 105], fill="#1d3fbf")
f0 = ImageFont.truetype("public/v04/fonts/InterDisplay-BlackItalic.otf", 52); tw = d0.textlength("BLACK GARAGE", font=f0)
d0.text((62 + (458 - tw) / 2, 56), "BLACK GARAGE", font=f0, fill="#111", anchor="lm")
P = cv2.GaussianBlur(np.array(pl)[:, :, ::-1], (0, 0), 2.2)
src = np.float32([[0, 0], [520, 0], [520, 112], [0, 112]]); dst = np.float32([[595, 1272], [938, 1220], [944, 1295], [608, 1342]])
M = cv2.getPerspectiveTransform(src, dst)
w = cv2.warpPerspective(P, M, (W, H)); m = cv2.warpPerspective(np.full((112, 520), 255, np.uint8), M, (W, H))
m = cv2.GaussianBlur(m, (5, 5), 0)[..., None] / 255.0
img = (img * (1 - m) + w * m * 0.8).astype(np.uint8)
c = Image.fromarray(img[:, :, ::-1])
c = ImageEnhance.Contrast(c).enhance(1.08); c = ImageEnhance.Color(c).enhance(1.12)
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 720: a = int(210 * (1 - y / 720) ** 1.4)
    if y > 1480: a = max(a, int(210 * ((y - 1480) / 440) ** 1.3))
    if a: d.line([(0, y), (W, y)], fill=(0, 0, 0, a))
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-BlackItalic.otf", 230)
LAT2 = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 50)
FA = ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", 84)
d.text((W // 2, 290), "PORSCHE", font=LAT2, fill=(244, 241, 234, 235), anchor="mm")
d.text((W // 2 + 5, 455), "911", font=LAT, fill=(0, 0, 0, 150), anchor="mm")
d.text((W // 2, 445), "911", font=LAT, fill=(244, 241, 234), anchor="mm")
t = "نمره بده: ۱ تا ۱۰"; tw = d.textlength(t, font=FA, direction="rtl")
d.polygon([(W/2 - tw/2 - 40, 1600), (W/2 + tw/2 + 50, 1600), (W/2 + tw/2 + 30, 1710), (W/2 - tw/2 - 60, 1710)], fill=(227, 38, 44))
d.text((W // 2, 1653), t, font=FA, fill=(244, 241, 234), anchor="mm", direction="rtl")
c.save("videos/24/cover.jpg", quality=94)
