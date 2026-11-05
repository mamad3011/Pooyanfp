#!/bin/bash
# Prepare the owner's clips: c1 is stored sideways (rotate), number plates are blurred (privacy), sound removed.
set -e
O=out/v06/src; U=uploads/v06/footage; mkdir -p $O
blur() { echo "[0:v]$1,split=2[a][b];[b]crop=$2:$3:$4:$5,boxblur=10:2[p];[a][p]overlay=$4:$5:enable='between(t,$6,$7)'"; }
# c1: rotate 90° (left), blur the plate in the front roll (1.0–5.4), rear roll (5.4–8.0) and rear close-up (9.8–12.0)
ffmpeg -v error -y -i $U/c1.mp4 -filter_complex "[0:v]transpose=2,split=4[a][f][r][c];\
[f]crop=118:46:284:320,boxblur=luma_radius=10:luma_power=3:chroma_radius=10:chroma_power=3[fp];[r]crop=100:40:264:224,boxblur=luma_radius=10:luma_power=3:chroma_radius=10:chroma_power=3[rp];[c]crop=270:84:472:54,boxblur=luma_radius=10:luma_power=4:chroma_radius=10:chroma_power=3[cp];\
[a][fp]overlay=284:320:enable='between(t,0,5.45)'[a1];[a1][rp]overlay=264:224:enable='between(t,5.45,8.0)'[a2];[a2][cp]overlay=472:54:enable='between(t,9.75,12.0)',format=yuv420p" -an -c:v libx264 -crf 14 -preset medium $O/c1r.mp4
cp $U/c2.mp4 $O/c2.mp4.tmp && ffmpeg -v error -y -i $O/c2.mp4.tmp -an -c:v libx264 -crf 14 $O/c2.mp4 && rm $O/c2.mp4.tmp
ffmpeg -v error -y -i $U/c3.mp4 -an -c:v libx264 -crf 14 $O/c3.mp4
echo prepared
