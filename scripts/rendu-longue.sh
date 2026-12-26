#!/usr/bin/env bash
# Rendu complet d'une vidéo longue : code figé, un seul paquet, tranches de 450 images rendues quatre par quatre (un rendu n'occupe qu'un cœur sur quatre),
# puis recollage en segments histoires/sorties/<id>/seg/seg-NN.mp4 (un par chapitre, sans son). Reprise : relancer la même commande.
# Repartir d'un code neuf : effacer /tmp/longue-<id> et histoires/sorties/<id>/seg.   Usage : scripts/rendu-longue.sh <id>
# TRANCHES="525 975" : ne rend que les tranches qui commencent à ces images, sans recoller (morceaux d'un chapitre dont le lieu est fini).
# CHAPITRES="02 03" : ne rend que ces segments (chapitres dont les lieux sont finis), sans recoller ; relancer sans CHAPITRES pour le reste.
set -euo pipefail
cd "$(dirname "$0")/.."; R=$PWD ID=$1 D=${TMP_RENDU:-/tmp/longue-$1}; SEG="$R/histoires/sorties/$ID/seg"
# tout le rendu (navigateur, encodeur, lanceur) passe avant les contrôles : mesuré le 23 décembre, 40 → 70 images par minute quand la machine est chargée
renice -n -8 -p $$ >/dev/null 2>&1 || true
bash scripts/priorite-rendu.sh $$ & # Chromium remet à 0 le fil qui dessine : on le remonte tant que ce script vit
# le noyau regroupe sinon les processus par session et ignore les priorités : le rendu n'aurait pas plus de temps qu'une planche
echo 0 2>/dev/null > /proc/sys/kernel/sched_autogroup_enabled || true
mkdir -p "$D" "$SEG/tr"
exec 9>"${RENDER_VERROU:-/tmp/rendu.lock}"; flock 9   # un seul rendu complet par verrou (RENDER_VERROU pour en faire tourner un second, cinq tranches au plus en tout)
bash scripts/figer-code.sh "$D/code"
export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
[ -s "$RENDER_PAQUET/index.html" ] || rm -rf "$RENDER_PAQUET"
for passe in 1 2 3; do # une tranche qui échoue (page fermée, délai) est refaite
  (cd "$D/code" && npx tsx scripts/longue/rendre.ts "$ID" --tranches "${TRANCHE:-450}")
  [ -z "${CHAPITRES:-}" ] || { grep -E "seg-($(echo $CHAPITRES | tr " " "|"))-" "$SEG/tr/manquantes.txt" > "$SEG/tr/m.txt" || true; mv "$SEG/tr/m.txt" "$SEG/tr/manquantes.txt"; }
  [ -z "${TRANCHES:-}" ] || { grep -E "^($(echo $TRANCHES | tr " " "|"))," "$SEG/tr/manquantes.txt" > "$SEG/tr/m.txt" || true; mv "$SEG/tr/m.txt" "$SEG/tr/manquantes.txt"; }
  xargs -r -P "${RENDER_PARALLELE:-4}" -a "$SEG/tr/manquantes.txt" -I{} sh -c 'cd "$1"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$2" --plage "$3"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$D/code" "$ID" {} && break
  [ $passe -lt 3 ] || { echo "ÉCHEC : des tranches de $ID manquent"; exit 1; }
done
exec 9>&-
[ -z "${CHAPITRES:-}" ] || { echo "chapitres $CHAPITRES rendus"; exit 0; }
[ -z "${TRANCHES:-}" ] || { echo "tranches $TRANCHES rendues"; exit 0; }
# recollage : le nombre d'images de chaque tranche est vérifié
rm -f "$SEG"/tr/liste-*.txt
while read -r i f m; do
  k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,)
  [ "$k" -eq "$m" ] || { echo "TRANCHE FAUSSE : $f a $k images au lieu de $m" >&2; exit 1; }
  echo "file '$f'" >> "$SEG/tr/liste-$(printf %02d "$i").txt"
done < "$SEG/tr/attendu.txt"
for l in "$SEG"/tr/liste-*.txt; do n=$(basename "$l" .txt | cut -c7-); ffmpeg -v error -y -f concat -safe 0 -i "$l" -c copy "$SEG/seg-$n.mp4"; echo "segment $n : $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SEG/seg-$n.mp4") s"; done
# En cours de route : `kill -USR1 <pid de xargs>` ajoute une tranche simultanée, `-USR2` en retire une (suivre la vitesse avec scripts/longue/avancee.py).
