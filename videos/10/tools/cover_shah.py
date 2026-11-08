# V10 cover: 1950s portrait of Mohammad Reza Shah (Nationaal Archief, CC0) above his-era Maserati 5000 GT (Craig Howell, CC BY 2.0).
# A clear collage (portrait fades into the car), not a fake photo. 1080x1920; text inside the centre 3:4 (y 240..1680).
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps
W, H = 1080, 1920
R = "out/v10/img/"
c = Image.new("RGB", (W, H), (11, 11, 12))
# --- car hero (same framing as the series template: cx .5, cy .55, zoom 1.6)
src = Image.open(R + "i02.jpg").convert("RGB")
cx, cy, zoom = 0.5, 0.60, 1.3
hw = src.width / zoom; hh = hw * 1100 / 1080
car = src.crop((int(cx*src.width-hw/2), int(cy*src.height-hh/2), int(cx*src.width+hw/2), int(cy*src.height+hh/2))).resize((1080, 1100), Image.LANCZOS)
car = ImageEnhance.Contrast(car).enhance(1.12); car = ImageEnhance.Color(car).enhance(0.85)
car = car.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
m = Image.new("L", car.size, 255); d = ImageDraw.Draw(m)
for y in range(300): d.line([(0, y), (W, y)], fill=int(255 * (y / 300) ** 1.4))
c.paste(car, (0, 880), m)
# --- portrait (B&W, warm-toned), feathered into the dark
p = Image.open("public/v10/img/shah-portrait-1950s.jpg").convert("L")
p = p.crop((int(p.width*0.08), int(p.height*0.08), int(p.width*0.92), int(p.height*0.80)))
p = ImageOps.autocontrast(p, cutoff=1); p = ImageEnhance.Contrast(p).enhance(1.15)
pw = 760; ph = int(pw * p.height / p.width); p = p.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
p = ImageOps.colorize(p, (8, 8, 9), (246, 236, 214))
pm = Image.new("L", p.size, 0); dm = ImageDraw.Draw(pm)
for y in range(ph):
    for_x = 1.0
    a = min(1.0, y / 140) * (1.0 if y < ph * 0.50 else max(0.0, 1 - (y - ph * 0.50) / (ph * 0.42)) ** 1.3)
    dm.line([(0, y), (pw, y)], fill=int(255 * a))
side = Image.new("L", p.size, 0); ds = ImageDraw.Draw(side)
for x in range(pw):
    e = min(x, pw - 1 - x); ds.line([(x, 0), (x, ph)], fill=int(255 * min(1.0, e / 300) ** 1.5))
from PIL import ImageChops
pm = ImageChops.multiply(pm, side)
p = ImageEnhance.Brightness(p).enhance(0.95)
c.paste(p, ((W - pw) // 2, 360), pm)
# --- vignette: pull the eye to face + car, kill bright museum background
import math
vg = Image.new("L", (W // 4, H // 4), 0); vd = vg.load()
for yy in range(H // 4):
    for xx in range(W // 4):
        dx = (xx * 4 - 540) / 560; dy = (yy * 4 - 1000) / 900
        vd[xx, yy] = int(255 * min(1.0, max(0.0, (math.hypot(dx, dy) - 0.55) / 0.6)) * 0.85)
vg = vg.resize((W, H), Image.BILINEAR)
c.paste(Image.new("RGB", (W, H), (8, 8, 9)), (0, 0), vg)
# --- bottom and top darkening for the type
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 330: a = 235
    if y > 1300: a = min(245, int((y - 1300) / 220 * 245))
    if a: d.line([(0, y), (W, y)], fill=(11, 11, 12, a))
FA = lambda s: ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", s)
FB = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 46)
FN = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 40)
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 30)
CREAM, RED, GOLD, DIM = (244, 241, 234), (227, 38, 44), (201, 164, 92), (244, 241, 234, 150)
lab = "ماشینِ آدم‌های معروف · قسمت ۱"
d.text((W // 2, 290), lab, font=FB, fill=CREAM, anchor="mm", direction="rtl")
lw = d.textlength(lab, font=FB, direction="rtl"); d.rectangle((W // 2 - lw / 2, 332, W // 2 + lw / 2, 338), fill=RED)

title = "فقط برای شاه"; size = 300
while d.textlength(title, font=FA(size), direction="rtl") > 920: size -= 10
d.text((W // 2, 1452), title, font=FA(size), fill=(0, 0, 0, 170), anchor="mm", direction="rtl")
d.text((W // 2, 1440), title, font=FA(size), fill=CREAM, anchor="mm", direction="rtl")
sub = "۳۴ تا در کل دنیا"; sw = d.textlength(sub, font=FA(62), direction="rtl")
d.polygon([(W/2 - sw/2 - 40, 1575), (W/2 + sw/2 + 50, 1575), (W/2 + sw/2 + 30, 1660), (W/2 - sw/2 - 60, 1660)], fill=RED)
d.text((W // 2, 1615), sub, font=FA(62), fill=CREAM, anchor="mm", direction="rtl")
d.text((W // 2, 1765), "BLACK GARAGE", font=LAT, fill=DIM, anchor="mm")
c.save("videos/10/cover-alt-portrait.jpg", quality=94)
c.resize((540, 960)).save("/tmp/claude-0/-home-user-Pooyanfp/7e9d0fb9-806f-5ad8-9ca6-5e1d787e3c05/scratchpad/c10b.jpg")
