#!/usr/bin/env bash
# Refait les DEUX pistes son d'un Short déjà rendu, sans toucher à l'image (réglage de musique changé, bruitage corrigé).
#   bash scripts/lots/refaire-son.sh <id>     puis : npx tsx scripts/assembler-videos.ts <id>, et la livraison (sortie-lot.ts ou serie/sortie.py)
# Code du moment, figé à part ; la nouvelle piste normale remplace celle de histoires/sorties/<id>/<id>.mp4 (image copiée), la piste sans musique est posée à côté.
set -euo pipefail
cd "$(dirname "$0")/../.."; ID=$1 D=/tmp/son-$1 O=histoires/sorties/$1
rm -rf "/tmp/son-${ID:?}"; mkdir -p "$D"; bash scripts/figer-code.sh "$D/code"
export RENDER_PAQUET="$D/paquet" RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1
(cd "$D/code" && RENDER_PAQUET_SEUL=1 npx tsx scripts/histoire.ts rendu "$ID")
(cd "$D/code" && RENDER_AUDIO_SEUL="$D/audio.m4a" npx tsx scripts/histoire.ts rendu "$ID")
(cd "$D/code" && SANS_MUSIQUE=1 RENDER_AUDIO_SEUL="$D/audio-sans.m4a" npx tsx scripts/histoire.ts rendu "$ID")
cp "$D/audio-sans.m4a" "$O/audio-sans-musique.m4a"; cp "$D/audio.m4a" "$O/audio-normal.m4a"
if [ -s "$O/$ID.mp4" ]; then ffmpeg -v error -y -i "$O/$ID.mp4" -i "$D/audio.m4a" -map 0:v -map 1:a -c copy "$D/remux.mp4"; mv "$D/remux.mp4" "$O/$ID.mp4"; echo "$O/$ID.mp4 : son remplacé, image copiée"; else echo "pas encore de MP4 : pistes prêtes dans $O"; fi
rm -rf "/tmp/son-${ID:?}/code" "/tmp/son-${ID:?}/paquet"
