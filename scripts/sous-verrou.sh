#!/usr/bin/env bash
# Lance `scripts/histoire.ts <args…>` (planche, image, miniature : contrôles courts) sous le verrou des CONTRÔLES : une planche à la fois, à côté d'un seul
# rendu complet au plus (`rendu-lot.sh`, `longue/rendre.ts` gardent /tmp/rendu.lock). Dossier temporaire privé, effacé à la fin : aucun rendu n'efface
# le paquet d'un autre. Le dossier public est lié, pas copié (1,3 Go économisés à chaque essai).
# Les variables PAR_PAGE et COLONNES passent telles quelles. Exemple : PAR_PAGE=12 scripts/sous-verrou.sh planche <id> 1.2,3.4 <nom>
set -uo pipefail
cd "$(dirname "$0")/.."
exec flock /tmp/planche.lock sh -c 'export TMPDIR=$(mktemp -d /tmp/planche-XXXXXX); RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts "$@"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$@"
