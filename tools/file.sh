#!/bin/bash
# File d'attente de rendus : bash tools/file.sh "ep003 v1" "ep004 v1" (attend la fin du rendu en cours)
cd "$(dirname "$0")/.."; while pgrep -f "^bash tools/rendu.sh ep" >/dev/null; do sleep 3; done
for j in "$@"; do bash tools/rendu.sh $j; done
