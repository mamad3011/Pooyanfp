# Replace a number plate in a still with a clean «BLACK GARAGE» plate, warped onto the plate's four corners.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
def coeffs(dst, src):
    A = []; B = []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()
def plate(w=1040, h=230):
    p = Image.new("RGB", (w, h), (238, 236, 230)); d = ImageDraw.Draw(p)
    d.rectangle((0, 0, 120, h), fill=(16, 52, 150)); d.rectangle((6, 6, w - 7, h - 7), outline=(30, 30, 30), width=6)
    d.text((60, h // 2 + 50), "BG", font=ImageFont.truetype("/home/user/Pooyanfp/public/fonts/Oswald.ttf", 64), fill=(245, 245, 245), anchor="mm")
    size = 190
    while True:
        f = ImageFont.truetype("/home/user/Pooyanfp/public/fonts/Oswald.ttf", size)
        try: f.set_variation_by_axes([600])
        except Exception: pass
        if d.textlength("BLACK GARAGE", font=f) <= w - 120 - 70: break
        size -= 4
    d.text((120 + (w - 120) // 2, h // 2 + 2), "BLACK GARAGE", font=f, fill=(20, 20, 22), anchor="mm")
    p = Image.eval(p, lambda v: int(v * 0.86))
    return p
def apply(img, quad):  # quad: TL, TR, BR, BL in image pixels
    p = plate(); w, h = p.size
    c = coeffs(quad, [(0, 0), (w, 0), (w, h), (0, h)])
    warped = p.transform(img.size, Image.PERSPECTIVE, c, Image.BICUBIC)
    mask = Image.new("L", (w, h), 255).transform(img.size, Image.PERSPECTIVE, c, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))
    warped = warped.filter(ImageFilter.GaussianBlur(0.8))
    out = img.copy(); out.paste(warped, (0, 0), mask); return out
if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]; q = [tuple(map(float, s.split(","))) for s in sys.argv[3:7]]
    apply(Image.open(src).convert("RGB"), q).save(out, quality=95)
