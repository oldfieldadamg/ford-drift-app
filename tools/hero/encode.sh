#!/bin/sh
# Joins the two shots of each half into one film without an end, and takes its first moment as a picture: sh tools/hero/encode.sh <frames> <on|off> <tall|wide>. Needs ffmpeg.
# Each shot has 240 pictures, 30 a second. They melt into each other for 0.8 s, also the last one into the first. The rate keeps each film near 1.5 MB.
set -e
in=$1 side=$2 shape=$3 out=$(dirname "$0")/../../app/data/hero tmp=$(mktemp -d)
case $side in
  on) look="eq=contrast=1.05:saturation=1.06" ;;
  off) look="eq=contrast=1.04:saturation=1.04:gamma=1.05" ;;
esac
case $shape in tall) size=810:1134 ;; wide) size=1440:648 ;; esac
mkdir -p "$out"
ffmpeg -v error -y -framerate 30 -i "$in/$side-$shape-0/%04d.jpg" -framerate 30 -i "$in/$side-$shape-1/%04d.jpg" -filter_complex \
  "[0]format=yuv444p,split[a0][a1];[1]format=yuv444p[b];[a0][b]xfade=duration=0.8:offset=7.2,trim=start=0.8,setpts=PTS-STARTPTS,fps=30[x];[a1]trim=end=0.8,setpts=PTS-STARTPTS,fps=30[y];[x][y]xfade=duration=0.8:offset=13.6,$look,split[v][p];[v]hqdn3d=1.5:1.5:5:5,scale=$size:flags=lanczos,format=yuv420p[film];[p]select=eq(n\,0)[first]" \
  -map "[film]" -c:v libx264 -preset slow -b:v 850k -maxrate 1700k -bufsize 3400k -profile:v high -level 4.0 -movflags +faststart -an "$out/$side-$shape.mp4" -map "[first]" -frames:v 1 "$tmp/first.png"
ffmpeg -v error -y -i "$tmp/first.png" -c:v libwebp -quality 74 "$out/$side-$shape.webp"
rm "$tmp/first.png" && rmdir "$tmp"
ls -l "$out/$side-$shape".*
