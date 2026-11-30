#!/bin/bash
# contact sheets of whole archive.org films: 1 frame / N s, labelled with the time. usage: scan.sh <ident> <file> <every_s>
id=$1; f=$2; n=${3:-8}; o=/home/user/Pooyanfp/videos/42/scan
u="https://archive.org/download/$id/$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$f")"
ffmpeg -v error -y -i "$u" -an -vf "fps=1/$n,scale=200:-2,drawtext=text='%{eif\:t\:d}':x=3:y=3:fontsize=15:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=10x8" "$o/${id}_%02d.jpg" && echo "done $id"
