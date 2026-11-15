# V22 (from V20): real satellite base maps (NASA Blue Marble Next Generation, July 2004, public domain) in orthographic projection.
# Writes public/v22/geo/<name>.jpg (2400×1350) + params; the same projection is used in src/v20 for the overlays.
import numpy as np, json, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = '/home/user/Pooyanfp'
W, H = 2400, 1350
world = np.asarray(Image.open(f'{R}/out/v20/geo/bm-july.jpg').convert('RGB'))       # 5400x2700, lon -180..180, lat 90..-90
tile = None
tileA = None
def sample(lat, lon, hi):
    global tile, tileA
    if hi == 'A':
        if tileA is None: tileA = np.asarray(Image.open(f'{R}/out/v22/geo/bm-july-A1.jpg').convert('RGB'))  # lon -180..-90, lat 90..0
        n = tileA.shape[0]
        x = ((lon + 180) / 90 * n).clip(0, n - 1).astype(np.int32); y = ((90 - lat) / 90 * n).clip(0, n - 1).astype(np.int32)
        return tileA[y, x]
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
        ina = vis & (lon >= -180) & (lon < -90) & (lat > 0)
        out[ina] = sample(lat[ina], lon[ina], 'A')
        rest = vis & ~inb & ~ina
        out[rest] = sample(lat[rest], lon[rest], False)
    else:
        out[vis] = sample(lat[vis], lon[vis], False)
    # limb shading for the globe views
    shade = np.where(vis, 0.55 + 0.45 * np.sqrt(np.clip(1 - (rho / Rpx) ** 2, 0, 1)), 1)
    out = (out * shade[..., None]).astype(np.uint8)
    Image.fromarray(out).save(f'{R}/public/v22/geo/{name}.jpg', quality=90)
    return {'lat0': lat0, 'lon0': lon0, 'R': Rpx, 'W': W, 'H': H}
import os; os.makedirs(f'{R}/public/v22/geo', exist_ok=True)
P = {}
P['usa'] = ortho('usa', 37.5, -96, 3300, hi=True)            # Roswell, Fort Worth, Wright Field (Dayton)
P['newmexico'] = ortho('newmexico', 33.5, -105.3, 26000, hi=True)  # Alamogordo → Foster ranch (Corona) → Roswell
P['globe'] = ortho('globe', 55, -140, 620)                   # globe: New Mexico to the USSR
json.dump(P, open(f'{R}/src/v22/geo.json', 'w'), indent=1)
print(P)
