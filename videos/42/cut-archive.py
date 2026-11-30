# V42 Palomares: cut graded 1080p clips from public-domain archive.org films. 7 s from (t - 1.5).
# modes: n = 4:3 film (pillarbox removed, 16:9 centre crop) · pf = Periscope scans (timecode cropped) · bw = faded colour → B&W
import json, subprocess, sys, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
R = '/home/user/Pooyanfp'
FILES = {
 'FR375': ('342-FR-375', 'Strategic Air Command semiannual film report (Feb - Jul 1966).mp4'),
 'FR646': ('342-FR-646', 'Strategic Air Command semiannual film report (Aug 1965 - Jan 1966) (720p_30fps_H264-192kbit_AAC).mp4'),
 'KC': ('gov.archives.arc.64130', 'gov.archives.arc.64130.mpeg'),
 'CURV': ('34744ADeepSeaRetrieverCalledCurv', '34744 A Deep Sea Retriever Called Curv.mov'),
 'ALVIN': ('50654USNavalResearchProjectAlvin', '50654 US Naval Research Project Alvin.mov'),
 'SPAIN': ('gov.archives.arc.1635438.r3', 'gov.archives.arc.1635438.r3.mp4'),
}
CUTS = [l.split() for l in """
fr_title FR375 259 n
fr_wreck1 FR375 266 n
fr_wreck2 FR375 276 n
fr_wreck3 FR375 285 n
fr_crowd FR375 298 n
fr_line FR375 306 n
fr_walk FR375 314 n
fr_field FR375 322 n
fr_sheep FR375 331 n
fr_search FR375 346 n
fr_land FR375 356 n
fr_meter FR375 370 n
fr_coast FR375 378 n
fr_coast2 FR375 386 n
fr_heli FR375 394 n
fr_dig FR375 402 n
fr_dig2 FR375 410 n
fr_dig3 FR375 418 n
fr_wall FR375 426 n
fr_divers FR375 434 n
fr_divers2 FR375 442 n
fr_divers3 FR375 450 n
fr_shore FR375 458 n
fr_suits FR375 466 n
fr_tent FR375 474 n
fr_tomato FR375 482 n
fr_suits2 FR375 490 n
fr_team FR375 498 n
fr_bin FR375 506 n
fr_barrel FR375 514 n
fr_barrels FR375 522 n
fr_load FR375 530 n
fr_load2 FR375 538 n
fr_load3 FR375 546 n
fr_load4 FR375 554 n
fr_ship FR375 562 n
fr_x340 FR375 340 n
fr_x470 FR375 470 n
fr_x398 FR375 398 n
fr_b52take FR375 706 n
fr_b52fly FR375 722 n
fr_b52land FR375 760 n
fr_b52taxi FR375 786 n
fr_chute1 FR375 1248 n
fr_chute2 FR375 1278 n
fr_impact FR375 1288 n
fr_secret FR375 27 n
f6_tanker FR646 204 bw
f6_tanker2 FR646 300 bw
f6_boom FR646 426 bw
f6_crew FR646 1492 bw
f6_crew2 FR646 1530 bw
f6_b52 FR646 1474 bw
f6_b52b FR646 1620 bw
f6_drop FR646 1676 bw
f6_takeoff FR646 1826 bw
f6_secret FR646 1858 bw
kc_takeoff KC 3 n
kc_boomop KC 137 n
kc_b52take KC 306 n
kc_boom KC 322 n
kc_boom2 KC 334 n
kc_cells KC 610 n
kc_b52gear KC 642 n
kc_b52run KC 668 n
kc_b52air KC 690 n
kc_kctake KC 706 n
kc_kcair KC 714 n
kc_boom3 KC 1182 n
cu_news CURV 728 pf
cu_fleet CURV 746 pf
cu_fleet2 CURV 758 pf
cu_curv CURV 770 pf
cu_chute CURV 784 pf
cu_chute2 CURV 794 pf
cu_bomb CURV 806 pf
cu_heaqui CURV 812 pf
cu_foto CURV 818 pf
cu_deck CURV 824 pf
cu_under CURV 830 pf
cu_sonar CURV 548 pf
cu_dark CURV 606 pf
cu_ship CURV 152 pf
cu_crane CURV 306 pf
cu_splash CURV 332 pf
cu_tv CURV 486 pf
cu_ops CURV 650 pf
cu_rov CURV 716 pf
al_under ALVIN 54 pf
al_under2 ALVIN 118 pf
al_launch ALVIN 556 pf
al_cat ALVIN 566 pf
al_swim ALVIN 612 pf
al_dive ALVIN 690 pf
al_pilot ALVIN 704 pf
al_port ALVIN 734 pf
al_sonar ALVIN 646 pf
al_arm ALVIN 752 pf
al_bottom ALVIN 518 pf
al_surface ALVIN 530 pf
sp_palm SPAIN 9 n
sp_field SPAIN 18 n
sp_village SPAIN 27 n
sp_village2 SPAIN 34 n
sp_aerial SPAIN 90 n
sp_aerial2 SPAIN 98 n
sp_street SPAIN 106 n
sp_street2 SPAIN 114 n
sp_sunset SPAIN 170 n
sp_town SPAIN 178 n
sp_farmer SPAIN 266 n
sp_farmer2 SPAIN 276 n
sp_farmer3 SPAIN 285 n
sp_crowd SPAIN 386 n
sp_crowd2 SPAIN 394 n
sp_mass SPAIN 521 n
sp_dusk SPAIN 157 n
fr_petrel FR375 454.0 n
sp_man SPAIN 190 n
sp_mother SPAIN 202 n
sp_doctor SPAIN 346 n
sp_watch SPAIN 159.8 n
fr_beach FR375 382.0 n
""".strip().split('\n')]
want = set(sys.argv[1:])
url = {k: f"https://archive.org/download/{i}/{urllib.parse.quote(f)}" for k, (i, f) in FILES.items()}
G = "hqdn3d=1.5:1.5:4:4,eq=contrast=1.08:saturation=0.9,unsharp=5:5:0.6,setsar=1"
def cut(c):
    name, src, t, mode = c
    if want and name not in want: return
    a = max(0, float(t) - 1.5)
    base = "yadif,scale=-2:480,crop=min(iw\\,ih*4/3):ih,scale=640:480,"
    vf = (base + f"crop=604:340:18:40,scale=1920:1080:flags=lanczos,fps=30,{G}" if mode == 'pf' else
          base + f"crop=640:360:0:60,scale=1920:1080:flags=lanczos,fps=30,hue=s=0,eq=contrast=1.15:brightness=0.02,{G}" if mode == 'bw' else
          base + f"crop=640:360:0:60,scale=1920:1080:flags=lanczos,fps=30,{G}")
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-i', url[src], '-t', '7', '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', f'{R}/public/v42/clips/{name}.mp4'], capture_output=True, text=True, timeout=600)
    print('ok' if r.returncode == 0 else 'FAIL', name, r.stderr[-160:] if r.returncode else '', flush=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(cut, CUTS))
print('CUTDONE')
# fr_swim: FR375 460.5-465.2 slowed 1.5x (manual cut, see build notes)
