#!/bin/bash
# Le film final (<100 Mo) : les morceaux, les plans refaits posés par-dessus (sorties/reprises/<1re image>.mp4), le son mixé.   bash outils/assemble.sh ep01
set -e; ep=$1; d=$ep/sorties; o=$d/film_final.mp4; e=(); f="[0:v]null[v0]"; k=0
for p in $(ls $d/reprises/[0-9]*[0-9].mp4 2>/dev/null); do a=$((10#$(basename $p .mp4))); n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $p); i=$((k + 1))
  e+=(-i $p); f="$f;[$i:v]setpts=PTS-STARTPTS+$a/30/TB[p$i];[v$k][p$i]overlay=enable='between(n,$a,$((a + n - 1)))':eof_action=pass:format=yuv420[v$i]"; k=$i; done
D=$(python3 -c "import json;print(json.load(open('$ep/minutage.json'))['duree'])"); b=$(python3 -c "print(int(min(3500, 96e6*8/$D/1000-165)))")
x=(-f concat -safe 0 -i $d/film/liste.txt "${e[@]}"); c=(-filter_complex "$f" -map "[v$k]" -r 30 -c:v libx264 -preset medium -b:v ${b}k -maxrate 5000k -bufsize 10000k -pix_fmt yuv420p)
ffmpeg -v error -y "${x[@]}" "${c[@]}" -pass 1 -passlogfile $d/passe -an -f null /dev/null
ffmpeg -v error -y "${x[@]}" -i $d/mixe.wav "${c[@]}" -pass 2 -passlogfile $d/passe -map $((k + 1)):a -c:a aac -b:a 160k -movflags +faststart -shortest $o
rm -f $d/passe*; ls -l $o
