#!/usr/bin/env bash
# V05: download the archival films (archive.org, public domain US government works) and cut the graded clips.
set -e
cd "$(dirname "$0")/../.."
mkdir -p out/v05/raw public/v05/clips && cd out/v05/raw
dl(){ [ -s "$2" ] || curl -sSL --retry 3 -o "$2" "https://archive.org/download/$1/$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$3")"; }
dl AirForceFilmReport33operationHeadstart-AirborneAlertPart1Of2 headstart1.mp4 342_FR_33_pt1.mp4
dl AirForceFilmReport33operationHeadstart-AirborneAlertPart1Of2 headstart2.mp4 342_FR_33_pt2.mp4
dl 74892BrokenArrow brokenarrow.mov "74892 Broken Arrow.mov"
dl sac-airborn-alert sacalert.mp4 "SAC - AIRBORN ALERT.mp4"
dl 1961-01-23_Inauguration inauguration.mpeg 1961-01-23_Inauguration.mpeg
dl gov.dod.dimoc.20791 sac1968.mpeg gov.dod.dimoc.20791.mpeg
dl 1965-04-26_McNamara_On_Vietnam mcn.mpeg 1965-04-26_McNamara_On_Vietnam.mp4
G="eq=saturation=0.22:contrast=1.1:brightness=-0.01,colorchannelmixer=rr=1.0:gg=0.97:bb=0.88,unsharp=5:5:0.6,setsar=1"
C=../../../public/v05/clips
cut(){ ffmpeg -v error -y -ss $3 -i $2 -t $4 -an -vf "crop=$5,scale=1920:1080,fps=30,$G" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p $C/$1.mp4 && echo "ok $1"; }
SAC=912:513:184:104; HS=720:405:0:70; BA=720:405:120:40
cut b52_overhead sacalert.mp4 131 13 $SAC; cut b52_takeoff_sac sacalert.mp4 105 14 $SAC; cut crews_run sacalert.mp4 5 13 $SAC; cut engines sacalert.mp4 60 18 $SAC
cut alert_map headstart1.mp4 72 50 $HS; cut hs_takeoff headstart1.mp4 420 32 720:405:0:90; cut cockpit headstart1.mp4 462 30 720:405:0:60
cut tanker_taxi headstart2.mp4 13 6 720:405:0:80; cut refuel headstart2.mp4 28 38 $HS; cut b52_fly headstart2.mp4 66 40 $HS
cut pilot_radio headstart2.mp4 98.5 7 720:405:0:40; cut landing headstart2.mp4 119 16 720:405:0:90; cut declass2 headstart2.mp4 288 8 720:405:0:60
cut ba_official brokenarrow.mov 5.8 3.4 $BA; cut ba_phones brokenarrow.mov 44 100 $BA; cut ba_fire brokenarrow.mov 1405 110 $BA
cut ba_wreck brokenarrow.mov 1690 110 $BA; cut smoke brokenarrow.mov 1797 12 $BA
cut jfk_oath inauguration.mpeg 100 40 706:397:6:40
cut thule sac1968.mpeg 388 32 584:328:72:76
cut mcnamara mcn.mpeg 36 25 636:358:4:40
