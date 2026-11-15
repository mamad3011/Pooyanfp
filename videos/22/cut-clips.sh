#!/usr/bin/env bash
# V22 Roswell: cut + grade clips from USAF "The Roswell Reports" (HQ USAF TV Center, 1997; NARA 341-ROSWELL-1,
# public domain; archive.org gov.archives.341-roswell-1, MPEG-2 copy in out/v22/dl/roswell1.mpeg). USAF-shot material only.
set -e
cd "$(dirname "$0")/../.."
S=out/v22/dl/roswell1.mpeg; C=public/v22/clips; mkdir -p $C
G="hqdn3d=1.5:1.5:4:4,eq=contrast=1.08:saturation=0.9,unsharp=5:5:0.6,setsar=1"
cut(){ y=${4:-60}; ffmpeg -v error -y -ss $2 -i $S -t $3 -an -vf "yadif,scale=640:480,crop=640:360:0:$y,scale=1920:1080:flags=lanczos,fps=30,$G" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p $C/$1.mp4 && echo "ok $1"; }
cut rw_capitol 61 4; cut rw_archive 91 6; cut rw_shelves 97 6; cut rw_mogul_letter 125 8; cut rw_nuke 138 6
cut rw_balloon_rise 165 5; cut rw_launch 169 6; cut rw_launch2 173 4; cut rw_target 177 10; cut rw_radar_truck 187 4
cut rw_aerial_nm 457 8; cut rw_dummy_fall 561 8; cut rw_dummy_launch 569 6; cut rw_balloon_high 579 6; cut rw_dummy_ground 597 6
cut rw_dummy_lab 648 6; cut rw_recovery 835 6; cut rw_c47 851 5; cut rw_dummy_recover 865 8; cut rw_dummy_airmen 873 4
cut rw_kc97 1185 6; cut rw_hospital 1207 5; cut rw_target2 1365 4; cut rw_launch3 1371 6
