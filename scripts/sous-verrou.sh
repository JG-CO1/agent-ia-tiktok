#!/usr/bin/env bash
# Lance `scripts/histoire.ts <args…>` (planche, image, miniature : contrôles courts) sous le verrou des CONTRÔLES : deux planches à la fois au plus,
# une seule quand un rendu complet tourne (`rendu-lot.sh`, `longue/rendre.ts` gardent /tmp/rendu.lock). Dossier temporaire privé, effacé à la fin : aucun
# rendu n'efface le paquet d'un autre. Le dossier public est lié, pas copié (1,3 Go économisés à chaque essai).
# Les variables PAR_PAGE et COLONNES passent telles quelles. Exemple : PAR_PAGE=12 scripts/sous-verrou.sh planche <id> 1.2,3.4 <nom>
set -uo pipefail
cd "$(dirname "$0")/.."
export TRAVAIL='export TMPDIR=$(mktemp -d /tmp/planche-XXXXXX); RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts "$@"; r=$?; rm -rf "$TMPDIR"; exit $r'
libre() { flock -n /tmp/rendu.lock true 2>/dev/null; } # aucun rendu complet en cours
while :; do
  # code 75 = verrou occupé (flock -E), à ne pas confondre avec un échec du rendu
  flock -n -E 75 /tmp/planche.lock sh -c "$TRAVAIL" _ "$@"; r=$?; [ $r -ne 75 ] && exit $r
  if libre; then flock -n -E 75 /tmp/planche2.lock sh -c "$TRAVAIL" _ "$@"; r=$?; [ $r -ne 75 ] && exit $r; fi
  sleep 2
done
