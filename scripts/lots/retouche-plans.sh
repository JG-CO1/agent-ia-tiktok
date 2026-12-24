#!/usr/bin/env bash
# Refait seulement certains PASSAGES d'un Short déjà rendu (cadrage ou décor corrigé), puis recolle : le reste de l'image et le son sont copiés sans réencodage.
# Usage : scripts/lots/retouche-plans.sh <id> <a-b> [<a-b>…]   images a comprise à b exclue ; a et b sont des images clés (coupes franches), b peut être la fin.
# Reprenable. Écrit histoires/sorties/<id>/<id>.mp4 ; relancer ensuite assembler-videos.ts et sortie-lot.ts. Code neuf : effacer $d/code, $d/paquet et $d/n-*.mp4.
set -euo pipefail
cd "$(dirname "$0")/../.."; id=$1; shift; d=/tmp/retouche-plans/$id; v=histoires/sorties/$id/$id.mp4; mkdir -p "$d"
total=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$v" | tr -d ,)
bornes=$(ffprobe -v error -select_streams v -skip_frame nokey -show_entries frame=pts_time -of csv=p=0 "$v" | tr -d , | python3 -c "
import sys; cles={round(float(l)*30) for l in sys.stdin if l.strip()}|{$total}; b=set()
for x in sys.argv[1:]:
    a,z=map(int,x.split('-')); assert a<z<=$total and a in cles and z in cles, f'{x} : une borne n est pas une image clé'; b|={a,z}
print(','.join(map(str,sorted(b-{0,$total}))))" "$@")
bash scripts/figer-code.sh "$d/code"; export RENDER_PAQUET="$d/paquet" RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1
[ -s "$RENDER_PAQUET/index.html" ] || (cd "$d/code" && RENDER_PAQUET_SEUL=1 npx tsx scripts/histoire.ts rendu "$id")
refaire() { [ -s "$d/n-$1.mp4" ] || (cd "$d/code" && RENDER_RANGE="${1%-*},$((${1#*-} - 1))" RENDER_SORTIE="$d/t-$1.mp4" npx tsx scripts/histoire.ts rendu "$id" && mv "$d/t-$1.mp4" "$d/n-$1.mp4"); }
for x in "$@"; do while [ "$(jobs -rp | wc -l)" -ge "${PARALLELE:-3}" ]; do wait -n; done; refaire "$x" & done; wait
for x in "$@"; do k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$d/n-$x.mp4" | tr -d ,); [ "$k" -eq $((${x#*-} - ${x%-*})) ] || { echo "ÉCHEC : $x donne $k images"; exit 1; }; done
rm -f "$d"/g-*.mp4; ffmpeg -v error -y -i "$v" -an -c copy -f segment -segment_frames "$bornes" -reset_timestamps 1 -segment_format_options video_track_timescale=15360 "$d/g-%02d.mp4"
python3 - "$d" "$total" "$bornes" "$@" <<'P'
import subprocess, sys
d, total, b, refaits = sys.argv[1], int(sys.argv[2]), [0] + [int(x) for x in sys.argv[3].split(",")] + [int(sys.argv[2])], set(sys.argv[4:]); L = []
for i, (a, z) in enumerate(zip(b, b[1:])):
    if f"{a}-{z}" in refaits: L.append(f"{d}/m-{a}-{z}.mp4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/n-{a}-{z}.mp4", "-an", "-c", "copy", "-video_track_timescale", "15360", L[-1]], check=True)
    else:
        L.append(f"{d}/g-{i:02d}.mp4"); n = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", L[-1]], capture_output=True, text=True).stdout.strip(" ,\n"))
        assert n == z - a, f"morceau gardé {a}-{z} : {n} images"
open(f"{d}/liste.txt", "w").write("".join(f"file '{x}'\n" for x in L))
P
ffmpeg -v error -y -f concat -safe 0 -i "$d/liste.txt" -i "$v" -map 0:v -map 1:a -c copy "$d/final.mp4"
m=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$d/final.mp4" | tr -d ,); [ "$m" -eq "$total" ] || { echo "ÉCHEC : $m images au lieu de $total"; exit 1; }
python3 scripts/lots/cadence.py "$d/final.mp4" "$total"
mv "$v" "$d/avant.mp4"; mv "$d/final.mp4" "$v"; echo "$id : $# passages refaits, $m images au total, ancien film dans $d/avant.mp4"
