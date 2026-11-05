# Sepia cover in the «در دو دقیقه» page style: warm mono photo on top fading to black, big cream Lalezar title,
# small brick-red subtitle between two thin lines, small red icon on top. Usage: python3 cover.py <img> <x0,y0,x1,y1> <carCenterX> <title> <subtitle> <out>
import sys
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont, ImageChops
img, box, ccx, title, sub, out = sys.argv[1:7]; HHA = int(sys.argv[7]) if len(sys.argv) > 7 else 1240
W, H = 1080, 1920
src = Image.open(img).convert("RGB"); bx = [int(v) for v in box.split(",")]
crop = src.crop(bx); HH = HHA
hero = crop.resize((int(HH * crop.width / crop.height), HH), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=80, threshold=2))
cxs = int((int(ccx) - bx[0]) / crop.width * hero.width); x0 = max(0, min(hero.width - W, cxs - W // 2)); hero = hero.crop((x0, 0, x0 + W, HH))
g = ImageOps.autocontrast(ImageOps.grayscale(hero), cutoff=1).point(lambda v: int(255 * ((v / 255) ** 0.8)))
sep = ImageOps.colorize(g, black=(16, 9, 4), mid=(150, 98, 54), white=(250, 228, 190), blackpoint=8, whitepoint=245, midpoint=110)
canvas = Image.new("RGB", (W, H), (8, 6, 5)); canvas.paste(sep, (0, 230))
mask = Image.new("L", (W, H), 0); d = ImageDraw.Draw(mask)
for y in range(H):
    a = 0
    if y > 1040: a = min(255, int((y - 1040) / 360 * 255))
    if y < 560: a = max(a, int(max(0, (560 - y)) / 330 * 255) if y > 230 else 255)
    d.line([(0, y), (W, y)], fill=min(255, a))
canvas = Image.composite(Image.new("RGB", (W, H), (8, 6, 5)), canvas, mask)
vig = Image.new("L", (W, H), 0); dv = ImageDraw.Draw(vig)
for i in range(60): dv.ellipse((-320 + i * 6, -200 + i * 8, W + 320 - i * 6, H + 200 - i * 8), fill=int(i * 4.2))
canvas = Image.composite(canvas, Image.new("RGB", (W, H), (6, 4, 3)), vig.filter(ImageFilter.GaussianBlur(70)))
noise = Image.effect_noise((W, H), 28).convert("RGB"); canvas = ImageChops.blend(canvas, ImageChops.overlay(canvas, noise), 0.16)
dr = ImageDraw.Draw(canvas); CREAM = (240, 222, 196); RED = (200, 64, 44)
cx, cy = 540, 400
dr.ellipse((cx - 28, cy - 28, cx + 28, cy + 28), outline=RED, width=6); dr.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=RED)
dr.line((cx - 26, cy + 2, cx - 8, cy + 2), fill=RED, width=6); dr.line((cx + 8, cy + 2, cx + 26, cy + 2), fill=RED, width=6); dr.line((cx, cy + 8, cx, cy + 26), fill=RED, width=6)
T = ImageFont.truetype("public/fonts/Lalezar-Regular.ttf", 340); S = ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", 58)
ty = 1175
for dx, dy in ((0, 12), (5, 7)): dr.text((W // 2 + dx, ty + dy), title, font=T, fill=(0, 0, 0), anchor="mm", direction="rtl")
dr.text((W // 2, ty), title, font=T, fill=CREAM, anchor="mm", direction="rtl")
sy = 1400; bw = dr.textlength(sub, font=S, direction="rtl")
dr.text((W // 2, sy), sub, font=S, fill=RED, anchor="mm", direction="rtl")
dr.line((W // 2 - bw / 2 - 160, sy + 4, W // 2 - bw / 2 - 34, sy + 4), fill=RED, width=4); dr.line((W // 2 + bw / 2 + 34, sy + 4, W // 2 + bw / 2 + 160, sy + 4), fill=RED, width=4)
canvas.save(out, quality=93)
