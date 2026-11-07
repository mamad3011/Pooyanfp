#!/usr/bin/env bash
# V09 War Plan Red: cut + grade the archival clips (all public domain: NARA / archive.org US government & Universal Newsreel).
# Raw films in out/v09/raw (see videos/09/CREDITS.md for the sources).
set -e
cd "$(dirname "$0")/../.."
mkdir -p public/v09/clips && cd out/v09/raw
G="eq=saturation=0.22:contrast=1.1:brightness=-0.01,colorchannelmixer=rr=1.0:gg=0.97:bb=0.88,unsharp=5:5:0.6,setsar=1"
C=../../../public/v09/clips
cut(){ ffmpeg -v error -y -ss $3 -i "$2" -t $4 -an -vf "crop=$5,scale=1920:1080:flags=lanczos,fps=30,$G" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p $C/$1.mp4 && echo "ok $1"; }
FULL=704:396:8:42; WG=636:358:40:60; AR=640:360:40:54; DC=640:360:0:60
# 1921–22 Washington conference + the US battle fleet (NARA 428-NPC-43405)
D=disarm-1922.mp4
cut d_gun $D 19 8 $FULL; cut d_battleship $D 58 12 $FULL; cut d_battleship2 $D 77 10 $FULL; cut d_battleship3 $D 116 10 $FULL
cut d_tophats $D 135 10 $FULL; cut d_liberty $D 154 8 $FULL; cut d_car $D 212 8 $FULL; cut d_arrive $D 251 12 $FULL
cut d_admirals $D 444 10 $FULL; cut d_cavalry $D 463 10 $FULL; cut d_hall $D 579 8 $FULL
cut d_conference $D 676 16 $FULL; cut d_conference2 $D 700 12 $FULL
# 1932 US fleet war games (Universal Newsreel, PD)
W=1932-02-22_Mightiest_War_Game.mpeg; A=1932-02-04_Pacific_Armada.mpeg
cut wg_bow $W 21 5 $WG; cut wg_spray $W 25 5 $WG; cut wg_wave $W 38 6 $WG; cut wg_deck $W 46 4 $WG; cut wg_planes $W 50 4 $WG
cut wg_carrier $W 58 8 $WG; cut wg_fleet $W 75 5 $WG; cut wg_landing $W 92 5 $WG; cut wg_smoke $W 96 4.5 $WG
cut wg_formation $W 117 4 $WG; cut wg_carrier2 $W 121 8 $WG
cut ar_battleship $A 7.5 8 $AR; cut ar_admiral $A 18 3.5 $AR; cut ar_smoke $A 50.5 10 $AR; cut ar_steam $A 58 6 $AR
# Washington, D.C., early 1930s (NARA 48-54, PD mark)
X=48-54.mp4
cut dc_city $X 35 10 $DC; cut dc_capitol $X 52 10 $DC; cut dc_whitehouse $X 104 12 $DC; cut dc_monument $X 311 12 $DC
cut dc_aerial $X 363 14 $DC; cut dc_aerial2 $X 380 12 $DC; cut dc_parade $X 519 14 $DC; cut dc_crowd $X 553 10 $DC
# Chemical Warfare Service training films (NARA 111-M-138)
Q=cws-snappy.mp4
cut cws_line $Q 52 12 $FULL; cut cws_cloud $Q 70 14 $FULL; cut cws_field $Q 100 14 $FULL; cut cws_burn $Q 123 8 $FULL
cut cws_grenades $Q 176 10 $FULL; cut cws_throw $Q 194 6 $FULL; cut cws_burst $Q 211 10 $FULL; cut cws_billow $Q 246 14 $FULL
cut cws_soldier $Q 282 8 $FULL; cut cws_candles $Q 300 14 $FULL; cut cws_candles2 $Q 317 12 $FULL; cut cws_shells $Q 370 10 $FULL
cut cws_wall $Q 405 10 $FULL; cut cws_masks $Q 458 10 $FULL; cut cws_squad $Q 493 10 $FULL
# 1939 royal tour of Canada: Quebec / Ottawa (Universal Newsreel, PD)
R=1939-05-22_King_and_Queen_Wildly_Welcomed_On_Canadian_Tour.mpeg
cut rt_dinner $R 42 10 $FULL; cut rt_ottawa $R 116 5 $FULL; cut rt_guards $R 136 10 $FULL; cut rt_parliament $R 168 10 $FULL
cut rt_queen $R 178 8 $FULL; cut rt_bearskins $R 189 10 $FULL; cut rt_troop $R 199 10 $FULL; cut rt_rifles $R 210 10 $FULL
cut rt_crowds $R 220 10 $FULL; cut rt_king $R 252 14 $FULL
# Portland, Oregon / Minneapolis, 1918 (Ford Educational Library, NARA, PD): streets, cars, roads
F=fc-fc-18.mp4
cut ford_city $F 19 8 $FULL; cut ford_street $F 38 10 $FULL; cut ford_traffic $F 58 10 $FULL; cut ford_parade $F 270 10 $FULL
cut ford_skyline $F 386 10 $FULL; cut ford_cars $F 405 10 $FULL; cut ford_cars2 $F 425 10 $FULL; cut ford_lake $F 444 8 $FULL
cut ford_statue $F 521 6 $FULL; cut ford_skyline2 $F 618 10 $FULL; cut ford_street2 $F 695 10 $FULL
