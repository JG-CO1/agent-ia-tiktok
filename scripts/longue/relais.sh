#!/usr/bin/env bash
# Relais d'un rendu de vidéo longue quand la tâche qui le porte approche de sa durée limite (2 h) : aucune tranche commencée n'est perdue.
# Usage : scripts/longue/relais.sh <id> <tranches en même temps>
#   1. lancer ce relais avec 1 tranche, puis à chaque `kill -USR2 <xargs de l'ancien>` envoyer `kill -USR1 <xargs du relais>` : l'un se vide, l'autre se remplit ;
#   2. l'ancien garde toujours une tranche : l'arrêter juste après la fin de celle-ci.
# Le relais part de la FIN de la liste (l'ancien vient du début), saute ce qui est déjà rendu, puis passe la main à rendu-longue.sh (tranches manquantes, recollage).
set -uo pipefail
cd "$(dirname "$0")/../.."
ID=$1 D=/tmp/longue-$1 TR=$PWD/histoires/sorties/$1/seg/tr
renice -n -8 -p $$ >/dev/null 2>&1 || true
bash scripts/priorite-rendu.sh $$ &
export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
tac "$TR/manquantes.txt" > "$TR/relais.txt"
xargs -r -P "$2" -a "$TR/relais.txt" -I{} sh -c '[ -s "${3##*,}" ] && exit 0; cd "$1"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$2" --plage "$3"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$D/code" "$ID" {} || echo "des tranches ont échoué : rendu-longue.sh les refait"
RENDER_PARALLELE=5 exec bash scripts/rendu-longue.sh "$ID"
