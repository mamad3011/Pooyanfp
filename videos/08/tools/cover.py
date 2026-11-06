# V08 cover 1080x1920; all text inside the centre 3:4 (y 240..1680). Photo: the owner's Xantia in the red garage.
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import arabic_reshaper  # noqa: F401 (Pillow raqm handles shaping; import kept to fail loudly if missing)
W, H = 1080, 1920
src = Image.open("public/v08/img/pgar.jpg").convert("RGB")
bg = src.resize((int(H * src.width / src.height), H)).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(40))
bg = ImageEnhance.Brightness(bg).enhance(0.35)
hero = src.resize((1500, int(1500 * src.height / src.width)), Image.LANCZOS)
hero = ImageEnhance.Contrast(hero).enhance(1.12)
c = bg.copy(); c.paste(hero.crop((260, 0, 260 + W, hero.height)), (0, 330))
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):  # top and bottom fades
    a = 0
    if y < 820: a = 245 if y < 330 else int((820 - y) / 490 * 245)
    if y > 1330: a = max(a, min(250, int((y - 1330) / 300 * 250)))
    d.line([(0, y), (W, y)], fill=(11, 11, 12, min(245, a)))
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-BlackItalic.otf", 520)
LAT2 = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 44)
FA = ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", 150)
FAS = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 60)
CREAM, RED = (244, 241, 234), (227, 38, 44)
for dx, dy, col in ((0, 14, (0, 0, 0, 170)), (0, 0, CREAM)):
    d.text((W // 2 + dx, 520 + dy), "25", font=LAT, fill=col, anchor="mm")
d.polygon([(W//2-190, 770), (W//2+215, 770), (W//2+190, 930), (W//2-215, 930)], fill=RED)
d.text((W // 2, 838), "سال", font=FA, fill=CREAM, anchor="mm", direction="rtl")
d.text((W // 2, 1560), "رکورددار دنیا… یه ماشین خانوادگی", font=FAS, fill=CREAM, anchor="mm", direction="rtl")
d.rounded_rectangle((W // 2 - 90, 1612, W // 2 + 90, 1620), 3, fill=RED)
d.text((W // 2, 1665), "ELK TEST · 85 KM/H", font=LAT2, fill=(244, 241, 234, 170), anchor="mm")
c.save("videos/08/cover.jpg", quality=93)
