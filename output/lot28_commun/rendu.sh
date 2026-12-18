#!/usr/bin/env bash
# Rendu complet du lot 28 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.
set -euo pipefail
cd "$(dirname "$0")/../.."
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu musee-coeur
npx tsx scripts/assembler-videos.ts musee-coeur
npx tsx scripts/sortie-lot28.ts musee-coeur
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-bougie
npx tsx scripts/assembler-videos.ts regle-bougie
npx tsx scripts/sortie-lot28.ts regle-bougie
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-musique-entree
npx tsx scripts/assembler-videos.ts humour-musique-entree
npx tsx scripts/sortie-lot28.ts humour-musique-entree
python3 scripts/miniatures/lot28.py
