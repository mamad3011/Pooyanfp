# V41 Tybee: cut graded 1080p clips from public-domain / free-licence archive.org films.
# usage: python3 videos/41/cut-archive.py [name ...]  -> public/v41/clips/<name>.mp4, 7 s from (t - 1.5). "hd" = keep 16:9 (modern HD sources)
import json, subprocess, sys, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
R = '/home/user/Pooyanfp'
CUTS = [l.split() for l in """
b47_taxi 1951B47 22
b47_roll 1951B47 46
b47_lift 1951B47 58
b47_jato 1951B47 76
b47_climb 1951B47 82
b47_fly 1951B47 92
b47_bank 1951B47 100
b47_high 1951B47 110
b47_refuel 1951B47 126
b47_tanker 1951B47 150
b47_land 1951B47 194
b47_chute 1951B47 26
f86_cock 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 12 pf
f86_taxi 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 20 pf
f86_takeoff 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 34 pf
f86_fly 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 55 pf
f86_turn 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 106 pf
f86_fly2 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 119 pf
f86_land 60264-us-air-force-recruting-service-footage-b-roll-mos-vwr 172 pf
dv_boat 111-adc-9978 16
dv_helmet 111-adc-9978 34
dv_down 111-adc-9978 64
dv_bubbles 111-adc-9978 86
dv_swirl 111-adc-9978 103
dv_under 111-adc-9978 122
dv_dock 111-adc-9978 142
dv_suit 111-adc-9978 212
dv_ladder 111-adc-9978 236
dv_surface 111-adc-9978 282
sv_map 21174SubmarineSalvage 142 pf
sv_ship 21174SubmarineSalvage 188 pf
sv_plan 21174SubmarineSalvage 245 pf
sv_mud 21174SubmarineSalvage 268 pf
sv_mud2 21174SubmarineSalvage 280 pf
sv_diver 21174SubmarineSalvage 425 pf
sv_diver2 21174SubmarineSalvage 431 pf
ca_flash MilitaryEffectsStudiesonOperationCastle1954 58
ca_fire MilitaryEffectsStudiesonOperationCastle1954 66
ca_cloud MilitaryEffectsStudiesonOperationCastle1954 90
ca_cloud2 MilitaryEffectsStudiesonOperationCastle1954 116
ca_atoll MilitaryEffectsStudiesonOperationCastle1954 140
ca_meter MilitaryEffectsStudiesonOperationCastle1954 350
ca_dome MilitaryEffectsStudiesonOperationCastle1954 388
im_fire 42244c-us-hydrogen-test-mos 82
im_cloud 42244c-us-hydrogen-test-mos 150
cg_dc NewsMaga00 513
cg_capitol NewsMaga00 522
cg_members NewsMaga00 532
cg_house NewsMaga00 600
cg_chamber NewsMaga00 664
ty_surf nothing-but-the-waves-july-2nd-2023-tybee-island 2 hd
ty_sea nothing-but-the-waves-july-2nd-2023-tybee-island 20 hd
ty_mud Flickr-15931450782 9 hd
ty_dozer Flickr-15931450782 24 hd
ty_beach Flickr-15931450782 40 hd
ty_ship Flickr-15931450782 66 hd
ty_barge Flickr-15931450782 112 hd
""".strip().split('\n')]
want = set(sys.argv[1:])
src = {}
def url(ident):
    if ident in src: return src[ident]
    fs = json.load(urllib.request.urlopen(f'https://archive.org/metadata/{ident}'))['files']
    def sc(f):
        n = f['name'].lower(); w = int(f.get('width') or 0)
        if n.endswith(('.mpeg', '.mpg', '.m2v')): return 5 + w / 1e4
        if n.endswith('.mp4') and '512kb' not in n: return 4 + w / 1e4
        if n.endswith(('.mov', '.avi', '.mkv', '.webm')): return 3
        if n.endswith('.mp4'): return 2
        return -1
    f = max(fs, key=sc); src[ident] = f"https://archive.org/download/{ident}/{urllib.parse.quote(f['name'])}"
    return src[ident]
G = "hqdn3d=1.5:1.5:4:4,eq=contrast=1.08:saturation=0.85,unsharp=5:5:0.6,setsar=1"
for c in CUTS: url(c[1])
def cut(c):
    name, ident, t = c[:3]; hd = len(c) > 3 and c[3] == "hd"; pf = len(c) > 3 and c[3] == "pf"
    if want and name not in want: return
    a = max(0, float(t) - 1.5)
    vf = (f"yadif,scale=-2:480,crop=min(iw\\,ih*4/3):ih,scale=640:480,crop=604:340:18:40,scale=1920:1080:flags=lanczos,fps=30,{G}" if pf else
          f"scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,{G}" if hd else
          f"yadif,scale=-2:480,crop=min(iw\\,ih*4/3):ih,scale=640:480,crop=640:360:0:60,scale=1920:1080:flags=lanczos,fps=30,{G}")
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-i', src[ident], '-t', '7', '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', f'{R}/public/v41/clips/{name}.mp4'], capture_output=True, text=True, timeout=400)
    print('ok' if r.returncode == 0 else 'FAIL', name, r.stderr[-160:] if r.returncode else '', flush=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(cut, CUTS))
