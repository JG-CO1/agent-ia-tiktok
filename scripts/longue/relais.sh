#!/usr/bin/env bash
# Relais d'un rendu de vidéo longue quand la tâche qui le porte approche de sa durée limite (2 h) : aucune tranche commencée n'est perdue.
# Usage : scripts/longue/relais.sh <id> <tranches en même temps> <pid xargs de l'ancien> <pid rendu-longue.sh de l'ancien>
# L'ancien ne prend plus de nouvelle tranche ; à chaque tranche qu'il finit, le relais en commence une : le nombre total ne change pas (cinq au plus, mémoire).
# Quand l'ancien n'a plus rien, il est arrêté. Le relais part de la FIN de la liste, saute ce qui est déjà rendu, puis passe la main à rendu-longue.sh (manquantes, recollage).
set -uo pipefail
cd "$(dirname "$0")/../.."
ID=$1 P=$2 ANCIEN=$3 SCRIPT=$4 D=/tmp/longue-$1 TR=$PWD/histoires/sorties/$1/seg/tr
renice -n -8 -p $$ >/dev/null 2>&1 || true
bash scripts/priorite-rendu.sh $$ &
export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
enfants() { pgrep -P "$ANCIEN" | wc -l; }
arbre() { local e; for e in $(pgrep -P "$1"); do arbre "$e"; done; kill "$1" 2>/dev/null; }
dit() { echo "$(date -u +%H:%M:%S) $*"; }
for _ in $(seq 2 "$P"); do kill -USR2 "$ANCIEN"; done
tac "$TR/manquantes.txt" > "$TR/relais.txt"; : > "$TR/relais.en-cours"
until [ "$(enfants)" -lt "$P" ]; do sleep 2; done
dit "première place libre"
xargs -r -P 1 -a "$TR/relais.txt" -I{} sh -c '[ -s "${3##*,}" ] && exit 0; cd "$1"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/longue/rendre.ts "$2" --plage "$3"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$D/code" "$ID" {} &
X=$! PLACES=1 DERNIER=
sleep 3
while kill -0 "$ANCIEN" 2>/dev/null; do
  n=$(enfants)
  [ "$n" -eq 1 ] && [ -z "$DERNIER" ] && DERNIER=$(pgrep -P "$ANCIEN")
  if [ -n "$DERNIER" ] && ! kill -0 "$DERNIER" 2>/dev/null; then kill "$SCRIPT" 2>/dev/null; arbre "$ANCIEN"; dit "ancien rendu vidé puis arrêté"; sleep 2; n=0; fi
  while [ $PLACES -lt $((P - n)) ]; do kill -USR1 $X; PLACES=$((PLACES + 1)); dit "relais : $PLACES tranche(s) à la fois"; sleep 1; done
  sleep 3
done
while [ $PLACES -lt "$P" ]; do kill -USR1 $X; PLACES=$((PLACES + 1)); sleep 1; done
( flock 9; while [ -e "$TR/relais.en-cours" ]; do sleep 2; done ) 9>/tmp/rendu.lock & # les planches savent qu'un rendu complet tourne
while kill -0 $X 2>/dev/null; do wait $X; done
rm -f "$TR/relais.en-cours"; dit "relais fini"
RENDER_PARALLELE=$P exec bash scripts/rendu-longue.sh "$ID"
