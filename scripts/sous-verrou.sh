#!/usr/bin/env bash
# Lance `scripts/histoire.ts <args…>` (planche, miniature…) SOUS le verrou de rendu commun, puis efface le paquet webpack (≈ 1,4 Go).
# Un seul rendu à la fois sur la machine ; le nettoyage se fait aussi sous le verrou, pour ne jamais effacer le paquet d'un autre rendu.
# Les variables PAR_PAGE et COLONNES passent telles quelles. Exemple : PAR_PAGE=12 scripts/sous-verrou.sh planche <id> 1.2,3.4 <sortie.jpg>
set -uo pipefail
cd "$(dirname "$0")/.."
exec flock /tmp/rendu.lock sh -c 'RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts "$@"; r=$?; rm -rf /tmp/remotion-webpack-bundle-*; exit $r' _ "$@"
