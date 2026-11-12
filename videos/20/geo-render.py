# V20: real satellite base maps (NASA Blue Marble Next Generation, July 2004, public domain) in orthographic projection.
# Writes public/v20/geo/<name>.jpg (2400×1350) + params; the same projection is used in src/v20 for the overlays.
import numpy as np, json, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = '/home/user/Pooyanfp'
W, H = 2400, 1350
world = np.asarray(Image.open(f'{R}/out/v20/geo/bm-july.jpg').convert('RGB'))       # 5400x2700, lon -180..180, lat 90..-90
tile = None
def sample(lat, lon, hi):
    global tile
    if hi:
        if tile is None: tile = np.asarray(Image.open(f'{R}/out/v20/geo/bm-july-B1.jpg').convert('RGB'))  # lon -90..0, lat 90..0
        n = tile.shape[0]
        x = ((lon + 90) / 90 * n).clip(0, n - 1).astype(np.int32); y = ((90 - lat) / 90 * n).clip(0, n - 1).astype(np.int32)
        return tile[y, x]
    h, w = world.shape[:2]
    x = (((lon + 180) % 360) / 360 * w).clip(0, w - 1).astype(np.int32); y = ((90 - lat) / 180 * h).clip(0, h - 1).astype(np.int32)
    return world[y, x]
def ortho(name, lat0, lon0, Rpx, hi=False, sky=(8, 12, 22)):
    p0, l0 = np.radians(lat0), np.radians(lon0)
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float64)
    x = xs - W / 2; y = -(ys - H / 2)
    rho = np.hypot(x, y); vis = rho < Rpx
    c = np.arcsin(np.clip(rho / Rpx, 0, 1))
    with np.errstate(invalid='ignore', divide='ignore'):
        lat = np.degrees(np.arcsin(np.cos(c) * np.sin(p0) + np.where(rho > 0, y * np.sin(c) * np.cos(p0) / rho, 0)))
        lon = np.degrees(l0 + np.arctan2(x * np.sin(c), rho * np.cos(c) * np.cos(p0) - y * np.sin(c) * np.sin(p0)))
    lon = (lon + 180) % 360 - 180
    out = np.zeros((H, W, 3), np.uint8); out[:] = sky
    if hi:
        inb = vis & (lon >= -90) & (lon < 0) & (lat > 0)
        out[inb] = sample(lat[inb], lon[inb], True)
        rest = vis & ~inb
        out[rest] = sample(lat[rest], lon[rest], False)
    else:
        out[vis] = sample(lat[vis], lon[vis], False)
    # limb shading for the globe views
    shade = np.where(vis, 0.55 + 0.45 * np.sqrt(np.clip(1 - (rho / Rpx) ** 2, 0, 1)), 1)
    out = (out * shade[..., None]).astype(np.uint8)
    Image.fromarray(out).save(f'{R}/public/v20/geo/{name}.jpg', quality=90)
    return {'lat0': lat0, 'lon0': lon0, 'R': Rpx, 'W': W, 'H': H}
import os; os.makedirs(f'{R}/public/v20/geo', exist_ok=True)
P = {}
P['pole'] = ortho('pole', 90, -60, 620)                 # globe from the top: America bottom-left, USSR top
P['greenland'] = ortho('greenland', 72, -42, 3400, hi=True)   # all of Greenland
P['northwest'] = ortho('northwest', 77.0, -64.5, 16000, hi=True)  # Thule → Camp Century
json.dump(P, open(f'{R}/src/v20/geo.json', 'w'), indent=1)
print(P)
