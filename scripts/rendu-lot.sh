#!/usr/bin/env bash
# Rendu complet d'un lot (à partir du 33), puis assemblage et livraison dans output/.
# Usage : scripts/rendu-lot.sh <lot> [id …]   (sans id : toutes les vidéos de scripts/lots/lot<N>.json, dans l'ordre)
# Méthode réellement utilisée : rendu PAR TRANCHES de 300 images (un seul rendu à la fois, quatre tranches en même temps, même paquet, concurrence 1),
# piste son rendue à part, recollage de l'IMAGE SEULE des tranches puis ajout du son.
# (Recoller les tranches avec leurs pistes son vides faisait perdre des images : ne pas le faire.)
set -euo pipefail
cd "$(dirname "$0")/.."
# tout le rendu (navigateur, encodeur, lanceur) passe avant les contrôles : mesuré le 23 décembre, 40 → 70 images par minute quand la machine est chargée
renice -n -8 -p $$ >/dev/null 2>&1 || true
bash scripts/priorite-rendu.sh $$ & # Chromium remet à 0 le fil qui dessine : on le remonte tant que ce script vit
# le noyau regroupe sinon les processus par session et ignore les priorités : le rendu n'aurait pas plus de temps qu'une planche
echo 0 2>/dev/null > /proc/sys/kernel/sched_autogroup_enabled || true
LOT=$1; shift
TMP=${TMP_RENDU:-/tmp/lot$LOT-tranches}

rendre() { # rendre <id> <nombre_d_images>
  local id=$1 n=$2 d=$TMP/$1; mkdir -p "$d/vseul"
  # Un seul rendu complet à la fois (verrou tenu du début à la fin) ; ses tranches avancent par quatre.
  exec 9>"${RENDER_VERROU:-/tmp/rendu.lock}"; flock 9 # RENDER_VERROU : un autre verrou, pour finir de remplir la machine pendant les derniers morceaux d'un autre rendu (cinq morceaux au plus en tout)
  export RENDER_PAQUET="$d/paquet" RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1
  # toutes les tranches partent du même code figé, même si d'autres mondes sont en travaux (pour repartir du code neuf : effacer "$d").
  # Si la copie tombe pendant qu'un autre monde s'écrit, le paquet échoue : on recopie et on recommence.
  for essai in 1 2 3 4 5 6; do
    bash scripts/figer-code.sh "$d/code"
    [ -s "$RENDER_PAQUET/index.html" ] && break
    rm -rf "$RENDER_PAQUET"
    if (cd "$d/code" && RENDER_PAQUET_SEUL=1 npx tsx scripts/histoire.ts rendu "$id") && [ -s "$RENDER_PAQUET/index.html" ]; then break; fi
    [ "$essai" -lt 6 ] || { echo "ÉCHEC : paquet de $id impossible"; exit 1; }
    rm -rf "$RENDER_PAQUET" "$d/code"; sleep 30
  done
  # une tranche = « début fin fichier » ; la piste son est une tranche comme une autre (fin = son). Une tranche qui échoue (page fermée, délai) est refaite, trois passes au plus.
  for passe in 1 2 3; do { [ -s "$d/audio.m4a" ] || echo "0 son $d/audio.m4a"
    [ -s "$d/audio-sans.m4a" ] || echo "0 sans-musique $d/audio-sans.m4a" # seconde version sonore, pour TikTok et Instagram
    for ((a = 0; a < n; a += 300)); do f=$(printf "%s/t-%05d.mp4" "$d" "$a"); [ -s "$f" ] || echo "$a $((a + 300 < n ? a + 299 : n - 1)) $f"; done
  } | xargs -r -P "${RENDER_PARALLELE:-4}" -L 1 sh -c 'cd "$1"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX)
    if [ "$4" = son ]; then RENDER_AUDIO_SEUL="$5" npx tsx scripts/histoire.ts rendu "$2"; elif [ "$4" = sans-musique ]; then SANS_MUSIQUE=1 RENDER_AUDIO_SEUL="$5" npx tsx scripts/histoire.ts rendu "$2"; else RENDER_RANGE="$3,$4" RENDER_SORTIE="$5" npx tsx scripts/histoire.ts rendu "$2"; fi
    r=$?; rm -rf "$TMPDIR"; echo "tranche $3 finie (code $r) $(date -u +%H:%M:%S)"; exit $r' _ "$d/code" "$id" && break
    [ $passe -lt 3 ] || { echo "ÉCHEC : des tranches de $id manquent"; exit 1; }
  done
  exec 9>&-
  # frameRange de Remotion est INCLUSIF : chaque tranche fait exactement b - a images (fin exclusive ci-dessus).
  # Une tranche au mauvais compte est réencodée à m images, sinon simple copie de l'image.
  for f in "$d"/t-*.mp4; do
    local s0 e0 m k; s0=$((10#$(basename "$f" .mp4 | cut -c3-))); e0=$((s0 + 300 < n ? s0 + 300 : n)); m=$((e0 - s0))
    k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,)
    if [ "$k" -eq "$m" ]; then ffmpeg -v error -y -i "$f" -an -c copy "$d/vseul/$(basename "$f")"
    else ffmpeg -v error -y -i "$f" -an -frames:v "$m" -c:v libx264 -crf 16 -preset medium -pix_fmt yuvj420p -color_range pc -r 30 -video_track_timescale 90000 "$d/vseul/$(basename "$f")"; fi
  done
  ls "$d"/vseul/t-*.mp4 | sed "s/^/file '/;s/$/'/" > "$d/vseul/liste.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$d/vseul/liste.txt" -i "$d/audio.m4a" -map 0:v -map 1:a -c copy \
    "histoires/sorties/$id/$id.mp4"
  cp "$d/audio.m4a" "histoires/sorties/$id/audio-normal.m4a"; cp "$d/audio-sans.m4a" "histoires/sorties/$id/audio-sans-musique.m4a"
  echo "$id : $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 \
    "histoires/sorties/$id/$id.mp4") images (attendu $n)"
  npx tsx scripts/assembler-videos.ts "$id"
  # les textes (découpage, fiches) arrivent après le contrôle : leur absence ne doit pas arrêter les vidéos suivantes
  npx tsx scripts/sortie-lot.ts "$id" || echo "sortie-lot de $id : à relancer après le découpage"
}

# Nombre d'images = arrondi supérieur de (durée du minutage × 30).
nb() { python3 -c "import json,math,sys; print(math.ceil(round(json.load(open(f'histoires/sorties/{sys.argv[1]}/minutage.json'))['duree']*30, 3)))" "$1"; }
[ $# -gt 0 ] || set -- $(python3 -c "import json; print(*json.load(open('scripts/lots/lot$LOT.json'))['videos'])")
for id in "$@"; do rendre "$id" "$(nb "$id")"; done
[ -f "scripts/miniatures/lot$LOT.py" ] && python3 "scripts/miniatures/lot$LOT.py" || true
