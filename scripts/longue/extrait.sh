#!/usr/bin/env bash
# Rend un extrait d'une longue (essai d'un combat) : scripts/longue/extrait.sh <id> <première image> <dernière image exclue> <dossier de travail>
# Code figé, un paquet, tranches de 238 images (ou TRANCHE ; RENDER_PARALLELE à la fois), puis <dossier>/muet.mp4. Reprise : relancer la même commande. Le son se pose ensuite (mixage.py avec PLAGE).
set -euo pipefail
cd "$(dirname "$0")/../.."; ID=$1 A=$2 B=$3 D=$4 PAS=${TRANCHE:-238}
renice -n -8 -p $$ >/dev/null 2>&1 || true
mkdir -p "$D/tr"; bash scripts/figer-code.sh "$D/code"; export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
[ -s "$RENDER_PAQUET/index.html" ] || rm -rf "$RENDER_PAQUET"
for passe in 1 2 3; do
  for ((a = A; a < B; a += PAS)); do b=$((a + PAS < B ? a + PAS - 1 : B - 1)); f=$(printf "%s/tr/t-%06d.mp4" "$D" "$a"); [ -s "$f" ] || echo "$a,$b,$f"; done > "$D/manque.txt"
  [ -s "$D/manque.txt" ] || break
  # la première tranche fait le paquet, les autres le partagent
  [ -s "$RENDER_PAQUET/index.html" ] || { (cd "$D/code" && npx tsx scripts/longue/rendre.ts "$ID" --plage "$(head -1 "$D/manque.txt" | sed -E 's/^([0-9]+),[0-9]+,.*/\1,\1/'),$D/amorce.mp4"); }
  xargs -r -P "${RENDER_PARALLELE:-4}" -a "$D/manque.txt" -I{} sh -c 'cd "$1"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$2" --plage "$3"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$D/code" "$ID" {} || true
done
ls "$D"/tr/t-*.mp4 | sed "s/^/file '/;s/$/'/" > "$D/liste.txt"; ffmpeg -v error -y -f concat -safe 0 -i "$D/liste.txt" -c copy "$D/muet.mp4"
echo "extrait : $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$D/muet.mp4") images (attendu $((B - A)))"
