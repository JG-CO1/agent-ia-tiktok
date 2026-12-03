#!/usr/bin/env bash
# Lance un workflow du dépôt sur main (workflow_dispatch), avec trois essais espacés : une erreur passagère de l'API
# GitHub ne doit pas faire manquer un créneau ni arrêter le relais. Usage : lancer-workflow.sh publication.yml
set -euo pipefail
FICHIER="${1:?nom du fichier de workflow}"
for essai in 1 2 3; do
  if gh api -X POST "repos/$GITHUB_REPOSITORY/actions/workflows/$FICHIER/dispatches" -f ref=main; then
    echo "$FICHIER lancé"
    exit 0
  fi
  [ "$essai" = 3 ] || sleep $((essai * 20))
done
echo "::error::$FICHIER : lancement refusé après 3 essais"
exit 1
