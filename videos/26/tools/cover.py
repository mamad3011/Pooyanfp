# V26 cover: drift frame (15.0 s of the edit) + DRIFT title + rating hook (V13/V24 style).
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
W, H = 1080, 1920
c = Image.open("out/v26/hero_15.0.png").convert("RGB").resize((W, H))
c = ImageEnhance.Contrast(c).enhance(1.1); c = ImageEnhance.Color(c).enhance(1.15); c = ImageEnhance.Brightness(c).enhance(1.12)
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 700: a = int(170 * (1 - y / 700) ** 1.4)
    if y > 1480: a = max(a, int(210 * ((y - 1480) / 440) ** 1.3))
    if a: d.line([(0, y), (W, y)], fill=(0, 0, 0, a))
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-BlackItalic.otf", 230)
LAT2 = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 46)
FA = ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", 84)
d.text((W // 2, 300), "NIGHT SESSION", font=LAT2, fill=(244, 241, 234, 235), anchor="mm")
d.text((W // 2 + 5, 465), "DRIFT", font=LAT, fill=(0, 0, 0, 150), anchor="mm")
d.text((W // 2, 455), "DRIFT", font=LAT, fill=(244, 241, 234), anchor="mm")
t = "نمره بده: ۱ تا ۱۰"; tw = d.textlength(t, font=FA, direction="rtl")
d.polygon([(W/2 - tw/2 - 40, 1600), (W/2 + tw/2 + 50, 1600), (W/2 + tw/2 + 30, 1710), (W/2 - tw/2 - 60, 1710)], fill=(227, 38, 44))
d.text((W // 2, 1653), t, font=FA, fill=(244, 241, 234), anchor="mm", direction="rtl")
c.save("videos/26/cover.jpg", quality=94)
