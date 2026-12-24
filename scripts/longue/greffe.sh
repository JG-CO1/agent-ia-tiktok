#!/usr/bin/env bash
# Greffe : refait quelques PASSAGES d'une longue déjà encodée pour la livraison ; le reste de l'image et le son sont copiés sans réencodage.
# Usage : scripts/longue/greffe.sh <id> <video_finale.mp4> <débit kb/s de la livraison> <a-b> [<a-b>…]   images a comprise à b exclue, a et b images clés de la vidéo livrée.
# Reprenable. Code corrigé entre deux essais : effacer /tmp/greffe/<id> d'abord.
set -euo pipefail
cd "$(dirname "$0")/../.."; id=$1 v=$2 kb=$3; shift 3; d=/tmp/greffe/$id; mkdir -p "$d"
compte() { ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -d ' ,'; }
total=$(compte "$v")
bornes=$(ffprobe -v error -select_streams v -skip_frame nokey -show_entries frame=pts_time -of csv=p=0 "$v" | tr -d , | python3 -c "
import sys; cles={round(float(l)*30) for l in sys.stdin if l.strip()}|{$total}; b=set()
for x in sys.argv[1:]:
    a,z=map(int,x.split('-')); assert a<z<=$total and a in cles and z in cles, f'{x} : une borne n est pas une image clé'; b|={a,z}
print(','.join(map(str,sorted(b-{0,$total}))))" "$@")
export RENDER_PAQUET="$d/paquet" NODE_USE_ENV_PROXY=1
manque=0; for x in "$@"; do [ -s "$d/r-$x.mp4" ] || manque=1; done
if [ $manque = 1 ]; then bash scripts/figer-code.sh "$d/code"; (cd "$d/code" && npx tsx scripts/longue/rendre.ts "$id" --tranches 450); fi   # prépare le paquet
rm -f "$d"/g-*.mp4; ffmpeg -v error -y -i "$v" -an -c copy -f segment -segment_frames "$bornes" -reset_timestamps 1 -segment_format_options video_track_timescale=15360 "$d/g-%03d.mp4"
for x in "$@"; do a=${x%-*} z=${x#*-}
  [ -s "$d/r-$x.mp4" ] || (cd "$d/code"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$id" --plage "$a,$((z - 1)),$d/t-$x.mp4" && mv "$d/t-$x.mp4" "$d/r-$x.mp4"; r=$?; rm -rf "$TMPDIR"; exit $r)
  # le morceau se colle tel quel s'il a exactement le même en-tête H.264 que la vidéo livrée (voir jumeler.sh)
  [ "$d/m-$x.mp4" -nt "$d/r-$x.mp4" ] || bash scripts/longue/jumeler.sh "$d/r-$x.mp4" "$d/g-000.mp4" "$d/m-$x.mp4" $((kb * 14 / 10))
  [ "$(compte "$d/m-$x.mp4")" -eq $((z - a)) ] || { echo "ÉCHEC : $x n'a pas $((z - a)) images"; exit 1; }
done
python3 - "$d" "$total" "$bornes" "$@" <<'P'
import subprocess, sys
d, b, refaits = sys.argv[1], [0] + [int(x) for x in sys.argv[3].split(",")] + [int(sys.argv[2])], set(sys.argv[4:]); L, E = [], set()
def sonde(f, e): return subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", *e, f], capture_output=True, text=True).stdout
for i, (a, z) in enumerate(zip(b, b[1:])):
    f = f"{d}/m-{a}-{z}.mp4" if f"{a}-{z}" in refaits else f"{d}/g-{i:03d}.mp4"; L.append(f)
    n = int(sonde(f, ["-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0"]).strip(" ,\n")); assert n == z - a, f"{f} : {n} images au lieu de {z - a}"
    E.add(sonde(f, ["-show_entries", "stream=extradata_hash", "-show_data_hash", "md5", "-of", "csv=p=0"]).strip(" ,\n"))
print("en-têtes H.264 :", E); assert len(E) == 1, "les en-têtes diffèrent : ne pas coller"
open(f"{d}/liste.txt", "w").write("".join(f"file '{x}'\n" for x in L))
P
ffmpeg -v error -y -f concat -safe 0 -i "$d/liste.txt" -i "$v" -map 0:v -map 1:a -c copy -movflags +faststart "$d/final.mp4"
[ "$(compte "$d/final.mp4")" -eq "$total" ] || { echo "ÉCHEC : nombre d'images"; exit 1; }
[ -z "$(ffmpeg -v error -i "$d/final.mp4" -map 0:v -f null - 2>&1)" ] || { echo "ÉCHEC : erreurs de décodage"; exit 1; }
python3 scripts/lots/cadence.py "$d/final.mp4" "$total"
mv "$v" "$d/avant.mp4"; mv "$d/final.mp4" "$v"; echo "$id : $# passages greffés, $total images, ancienne vidéo dans $d/avant.mp4"
