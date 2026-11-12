#!/usr/bin/env bash
# V20 Iceworm: cut + grade clips from the U.S. Army film "The Big Picture: City Under the Ice" (Army Pictorial Center, c. 1961-62;
# NARA 111-TV-514, ARC 2569752, public domain; archive.org gov.archives.arc.2569752, MPEG-2 DVD copy in out/v20/city-under-ice.mpeg)
set -e
cd "$(dirname "$0")/../.."
S=out/v20/city-under-ice.mpeg; C=public/v20/clips
G="hqdn3d=1.5:1.5:4:4,eq=contrast=1.12:brightness=0.0:saturation=0,colorchannelmixer=rr=1.0:gg=0.98:bb=0.92,unsharp=5:5:0.7,setsar=1"
cut(){ y=${4:-60}; ffmpeg -v error -y -ss $2 -i $S -t $3 -an -vf "yadif,scale=640:480,crop=640:360:0:$y,scale=1920:1080:flags=lanczos,fps=30,$G" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p $C/$1.mp4 && echo "ok $1"; }
cut cu_globe 1 6; cut cu_card 32 24; cut cu_map 56 6 40; cut cu_train 64 12; cut cu_officer 88 5 30; cut cu_flags 120 8
cut cu_crevasse 136 6; cut cu_wind 152 6; cut cu_cargo 176 10; cut cu_crane 192 6; cut cu_crew 288 6; cut cu_plane 304 6
cut cu_kitchen 328 8 50; cut cu_bunks 352 6; cut cu_briefing 392 8; cut cu_plan 408 8 40; cut cu_aerial 416 22
cut cu_blower 448 12; cut cu_trench 480 10; cut cu_trenchwide 512 6; cut cu_arch 528 12 40; cut cu_portal 568 6
cut cu_interior 576 10; cut cu_floor 600 10; cut cu_tunnel 656 8; cut cu_wall 704 10; cut cu_saw 736 6
cut cu_blower2 768 14; cut cu_archbuild 800 16; cut cu_hole 816 6; cut cu_well 888 16; cut cu_tank 936 10
cut cu_dog 960 8; cut cu_trucktunnel 1008 12; cut cu_ship 1024 8 30; cut cu_vessel 1040 10; cut cu_crate 1048 8
cut cu_sledtrain 1064 8; cut cu_pm2a 1104 8 50; cut cu_haul 1120 10; cut cu_alco 1168 6; cut cu_craneice 1176 10
cut cu_vesseltunnel 1200 16; cut cu_pipes 1248 12; cut cu_control 1264 8; cut cu_reactorbox 1280 12; cut cu_valves 1304 8
cut cu_radiation 1320 10 80; cut cu_core 1368 12; cut cu_controlroom 1384 8; cut cu_core2 1400 10; cut cu_storm 1432 14
cut cu_switches 1448 8; cut cu_panel 1480 12; cut cu_watch 1496 6; cut cu_bulb 1504 6; cut cu_tunnelcar 1512 8
cut cu_lab 1536 8 40; cut cu_xray 1544 6; cut cu_mess 1592 8; cut cu_lounge 1608 12; cut cu_tunnelcar2 1640 16
cut cu_husky 1680 6; cut cu_whiteout 1688 20
