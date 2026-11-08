# V12 cover: Mozaffar ad-Din Shah (PD portrait) above the real 1903 photo of his Gardner-Serpollet (Jules Beau, PD).
# Collage, clearly designed. 1080x1920; text inside the centre 3:4 (y 240..1680).
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps, ImageChops
W, H = 1080, 1920
I = "out/v12/img/"
c = Image.new("RGB", (W, H), (13, 11, 9))
# --- the Shah's car (bottom photo of the album page), warm sepia
pg = Image.open(I + "btv12.jpg").convert("RGB")
car = pg.crop((int(0.15*pg.width), int(0.545*pg.height), int(0.87*pg.width), int(0.905*pg.height)))
car = ImageOps.colorize(ImageOps.autocontrast(car.convert("L"), cutoff=1), (14, 11, 8), (246, 234, 210), mid=(132, 112, 86))
cw = 1180; ch = int(cw * car.height / car.width); car = car.resize((cw, ch), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
m = Image.new("L", car.size, 255); d = ImageDraw.Draw(m)
for y in range(260): d.line([(0, y), (cw, y)], fill=int(255 * (y / 260) ** 1.4))
c.paste(car, ((W - cw) // 2 + 20, 900), m)
# --- portrait, feathered into the dark
p = Image.open(I + "shahmon.jpg").convert("L")
p = p.crop((int(p.width*0.12), int(p.height*0.06), int(p.width*0.88), int(p.height*0.62)))
p = ImageOps.autocontrast(p, cutoff=1); p = ImageEnhance.Contrast(p).enhance(1.12)
pw = 760; ph = int(pw * p.height / p.width); p = p.resize((pw, ph), Image.LANCZOS)
p = ImageOps.colorize(p, (10, 8, 7), (248, 238, 216))
pm = Image.new("L", p.size, 0); dm = ImageDraw.Draw(pm)
for y in range(ph):
    a = min(1.0, y / 140) * (1.0 if y < ph * 0.55 else max(0.0, 1 - (y - ph * 0.55) / (ph * 0.42)) ** 1.3)
    dm.line([(0, y), (pw, y)], fill=int(255 * a))
side = Image.new("L", p.size, 0); ds = ImageDraw.Draw(side)
for x in range(pw):
    e = min(x, pw - 1 - x); ds.line([(x, 0), (x, ph)], fill=int(255 * min(1.0, e / 260) ** 1.4))
c.paste(p, ((W - pw) // 2, 340), ImageChops.multiply(pm, side))
# --- vignette + type zones
vg = Image.new("L", (W // 4, H // 4), 0); vd = vg.load()
for yy in range(H // 4):
    for xx in range(W // 4):
        dx = (xx * 4 - 540) / 560; dy = (yy * 4 - 980) / 900
        vd[xx, yy] = int(255 * min(1.0, max(0.0, (math.hypot(dx, dy) - 0.55) / 0.6)) * 0.85)
c.paste(Image.new("RGB", (W, H), (9, 8, 7)), (0, 0), vg.resize((W, H), Image.BILINEAR))
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 330: a = 235
    if y > 1200: a = min(240, int((y - 1200) / 240 * 240))
    if a: d.line([(0, y), (W, y)], fill=(11, 11, 12, a))
FA = lambda s: ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", s)
FB = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 46)
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 30)
CREAM, RED, GOLD, DIM = (244, 241, 234), (227, 38, 44), (201, 164, 92), (244, 241, 234, 150)
lab = "ماشینِ آدم‌های معروف · قسمت ۲"
d.text((W // 2, 280), lab, font=FB, fill=CREAM, anchor="mm", direction="rtl")
lw = d.textlength(lab, font=FB, direction="rtl"); d.rectangle((W // 2 - lw / 2, 322, W // 2 + lw / 2, 328), fill=RED)
d.text((W // 2, 1335), "اولین ماشینِ ایران", font=FA(66), fill=GOLD, anchor="mm", direction="rtl")
t1, t2, t3 = "از ", "اسب", " کندتر!"
size = 180
full = t1 + t2 + t3
tw = d.textlength(full, font=FA(size), direction="rtl")
# draw RTL as whole in cream, then overprint «اسب» in red at its measured position
d.text((W // 2 + 4, 1478), full, font=FA(size), fill=(0, 0, 0, 170), anchor="mm", direction="rtl")
d.text((W // 2, 1466), full, font=FA(size), fill=CREAM, anchor="mm", direction="rtl")
right = W // 2 + tw / 2
w1 = d.textlength(t1, font=FA(size), direction="rtl"); w2 = d.textlength(t2, font=FA(size), direction="rtl")
d.text((right - w1 - w2 / 2, 1466), t2, font=FA(size), fill=RED, anchor="mm", direction="rtl")
sub = "۱۲۰ سال پیش"; sw = d.textlength(sub, font=FA(58), direction="rtl")
d.polygon([(W/2 - sw/2 - 40, 1590), (W/2 + sw/2 + 50, 1590), (W/2 + sw/2 + 30, 1668), (W/2 - sw/2 - 60, 1668)], fill=RED)
d.text((W // 2, 1627), sub, font=FA(58), fill=CREAM, anchor="mm", direction="rtl")
d.text((W // 2, 1770), "BLACK GARAGE", font=LAT, fill=DIM, anchor="mm")
c.save("videos/12/cover.jpg", quality=94)
c.resize((540, 960)).save("/tmp/claude-0/-home-user-Pooyanfp/7e9d0fb9-806f-5ad8-9ca6-5e1d787e3c05/scratchpad/c12.jpg")
