#!/usr/bin/env bash
# Contrôle des types partagé par tous les agents : UN seul à la fois (chaque tsc complet prend 1,6 Go), incrémental (≈ 15 s).
# Exemple : bash scripts/types.sh conte/ali/lieux/voyage   -> n'affiche que les erreurs de ce dossier ; sans argument : toutes.
set -uo pipefail
cd "$(dirname "$0")/.."
r=$(flock /tmp/types.lock nice -n -5 npx tsc --noEmit --incremental --tsBuildInfoFile /tmp/types.tsbuildinfo -p . | grep "^[a-z].*error" | grep -- "${1:-.}")
[ -z "$r" ] && echo "types : 0 erreur (${1:-tout le projet})" || echo "$r" | cut -c1-260
