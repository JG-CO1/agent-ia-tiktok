#!/usr/bin/env bash
# Refait seulement les plans recadrés d'une longue déjà rendue (voir retouche.py). Reprise : relancer la même commande.
#   scripts/longue/retouche.sh <id> <ancienne video muette> [dossier de travail]
set -euo pipefail
cd "$(dirname "$0")/../.."; ID=$1 ANC=$2 D=${3:-/tmp/retouche-$1}
renice -n -8 -p $$ >/dev/null 2>&1 || true
bash scripts/priorite-rendu.sh $$ &
echo 0 2>/dev/null > /proc/sys/kernel/sched_autogroup_enabled || true
mkdir -p "$D"; exec 9>/tmp/rendu.lock; flock 9
bash scripts/figer-code.sh "$D/code"
export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
[ -s "$RENDER_PAQUET/index.html" ] || rm -rf "$RENDER_PAQUET"
(cd "$D/code" && npx tsx scripts/longue/rendre.ts "$ID" --tranches 450)   # prépare le paquet
un() { # un <« début,fin,fichier »> : rend un morceau
  (cd "$D/code"; f=${1##*,}; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$ID" --plage "${1%,*},$f.part.mp4" && mv "$f.part.mp4" "$f"; r=$?; rm -rf "$TMPDIR"; exit $r)
}
# témoin : le morceau le plus court d'abord, comparé à l'ancienne vidéo, avant de lancer des heures de rendu
if ! ls "$D"/p-*.mp4 >/dev/null 2>&1; then
  python3 scripts/longue/retouche.py plages "$ID" "$D" "$ANC"
  un "$(awk -F, '{print $2-$1, $0}' "$D/plages.txt" | sort -n | head -n 1 | cut -d' ' -f2-)"
fi
python3 scripts/longue/retouche.py temoin "$ID" "$D" "$ANC"
for passe in 1 2 3; do
  python3 scripts/longue/retouche.py plages "$ID" "$D" "$ANC"
  [ -s "$D/plages.txt" ] || break
  [ $passe -lt 3 ] || { echo "ÉCHEC : des morceaux manquent"; exit 1; }
  xargs -r -P "${RENDER_PARALLELE:-5}" -a "$D/plages.txt" -I{} sh -c 'cd "$1"; f=${3##*,}; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$2" --plage "${3%,*},$f.part.mp4" && mv "$f.part.mp4" "$f"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$D/code" "$ID" {} || true
done
exec 9>&-
python3 scripts/longue/retouche.py recoller "$ID" "$D" "$ANC"
