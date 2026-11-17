# V22 video-first rebuild: cut graded 1080p clips from public-domain archive.org films (Prelinger, NARA/FedFlix).
# usage: python3 videos/22/cut-archive.py [name ...]   (no args = all)  -> public/v22/clips/<name>.mp4, 7 s from (t - 1.5)
import json, subprocess, sys, urllib.request, urllib.parse
R = '/home/user/Pooyanfp'
CUTS = [l.split() for l in """
tt_switch Telephon1946 39.7
tt_room Telephon1946 119.0
tt_women Telephon1946 145.4
tt_machines Telephon1946 277.6
tt_room2 Telephon1946 330.5
tg_key Telegram1956 24.4
tg_ticker Telegram1956 219.4
tg_wallphone Telegram1956 268.1
tg_envelope Telegram1956 560.6
tg_usmap Telegram1956 609.3
tg_operator Telegram1956 511.8
tg_rows Telegram1956 1096.8
tg_banks Telegram1956 901.8
np_phone NewspaperSto 226.5
np_read NewspaperSto 61.8
np_plate NewspaperSto 844.3
np_press NewspaperSto 926.7
np_press2 NewspaperSto 885.5
np_paper NewspaperSto 967.8
np_type NewspaperSto 761.9
cw_riders AmericanCowb 357.5
cw_herd AmericanCowb 904.3
cw_ranch AmericanCowb 273.4
cw_cattle AmericanCowb 525.8
cw_valley AmericanCowb 736.1
tw_street TownThe1945 229.9
tw_hill TownThe1945 13.5
tw_porch TownThe1945 338.1
tw_reader TownThe1945 446.4
tw_kids TownThe1945 419.3
th_pilots gov.archives.341-roswell-8 1453.5
th_plane gov.archives.341-roswell-8 319.1
th_radar gov.archives.341-roswell-8 673.6
th_balloon gov.archives.341-roswell-8 1169.9
th_phone gov.archives.341-roswell-8 1524.4
th_dayton gov.archives.341-roswell-8 1949.8
th_planes2 gov.archives.341-roswell-8 1737.1
th_lab gov.archives.341-roswell-8 460.9
th_archive gov.archives.341-roswell-8 248.2
sam_desk 111-LC-30875 115
sam_close 111-LC-30875 145
sam_radar 111-LC-30875 175
sam_map 111-LC-30875 185
sam_officer 111-LC-30875 270
b29_ground 111-adc-1808 57.5
b29_walk 111-adc-1808 73.9
b29_fly 111-adc-1808 139.6
b29_taxi 111-adc-1808 271.0
b29_land 111-adc-1808 238.1
mo_square 111-lc-41530 330.8
mo_kremlin 111-lc-41530 432.6
mo_parade 111-lc-41530 839.7
mo_crowd 111-lc-41530 534.3
mo_rockets 111-lc-41530 941.4
wit_1 gov.archives.341-roswell-19 1534.5
seis_man MenSteel1960 604.9
seis_inst MenSteel1960 698.0
gos_group Gossip1953 151.3
gos_phone Gossip1953 319.4
gos_women Gossip1953 386.6
gos_whisper Gossip1953 453.8
""".strip().split('\n')]
want = set(sys.argv[1:])
src = {}
def url(ident):
    if ident in src: return src[ident]
    md = json.load(urllib.request.urlopen(f'https://archive.org/metadata/{ident}'))
    fs = md['files']
    def sc(f):
        n = f['name'].lower(); w = int(f.get('width') or 0)
        if n.endswith(('.mpeg', '.mpg', '.m2v')): return 5 + w / 1e4
        if n.endswith('.mp4') and '512kb' not in n: return 4 + w / 1e4
        if n.endswith('.mp4'): return 2
        if n.endswith(('.mov', '.avi')): return 3
        return -1
    f = max(fs, key=sc); src[ident] = f"https://archive.org/download/{ident}/{urllib.parse.quote(f['name'])}"
    return src[ident]
G = "hqdn3d=1.5:1.5:4:4,eq=contrast=1.08:saturation=0.85,unsharp=5:5:0.6,setsar=1"
for name, ident, t in CUTS:
    if want and name not in want: continue
    u = url(ident); a = max(0, float(t) - 1.5)
    vf = f"yadif,scale=-2:480,crop=min(iw\\,ih*4/3):ih,scale=640:480,crop=640:360:0:60,scale=1920:1080:flags=lanczos,fps=30,{G}"
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-i', u, '-t', '7', '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', f'{R}/public/v22/clips/{name}.mp4'], capture_output=True, text=True, timeout=300)
    print('ok' if r.returncode == 0 else 'FAIL', name, u.rsplit('/', 1)[-1], r.stderr[-200:] if r.returncode else '', flush=True)
