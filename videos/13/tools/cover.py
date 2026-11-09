# V13 cover: hero frame (plate already replaced with BLACK GARAGE) + title + rating hook. 1080x1920, text in the centre 3:4.
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
W, H = 1080, 1920
c = Image.open("out/edit/hero.png").convert("RGB").resize((W, H))
c = ImageEnhance.Contrast(c).enhance(1.08); c = ImageEnhance.Color(c).enhance(1.1)
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 700: a = int(200 * (1 - y / 700) ** 1.4)
    if y > 1450: a = max(a, int(210 * ((y - 1450) / 470) ** 1.3))
    if a: d.line([(0, y), (W, y)], fill=(0, 0, 0, a))
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-BlackItalic.otf", 190)
LAT2 = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 46)
FA = ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", 84)
d.text((W // 2, 300), "FERRARI", font=LAT2, fill=(244, 241, 234, 230), anchor="mm")
d.text((W // 2 + 4, 440), "F430", font=LAT, fill=(0, 0, 0, 150), anchor="mm")
d.text((W // 2, 430), "F430", font=LAT, fill=(244, 241, 234), anchor="mm")
t = "نمره بده: ۱ تا ۱۰"; tw = d.textlength(t, font=FA, direction="rtl")
d.polygon([(W/2 - tw/2 - 40, 1530), (W/2 + tw/2 + 50, 1530), (W/2 + tw/2 + 30, 1640), (W/2 - tw/2 - 60, 1640)], fill=(227, 38, 44))
d.text((W // 2, 1583), t, font=FA, fill=(244, 241, 234), anchor="mm", direction="rtl")
c.save("videos/13/cover.jpg", quality=94)
c.resize((540, 960)).save("out/edit/cover_s.jpg")
