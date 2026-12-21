#!/usr/bin/env bash
# Rendu complet du lot 31 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.
set -euo pipefail
cd "$(dirname "$0")/../.."
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu foret-chene
npx tsx scripts/assembler-videos.ts foret-chene
npx tsx scripts/sortie-lot31.ts foret-chene
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-maisons
npx tsx scripts/assembler-videos.ts regle-maisons
npx tsx scripts/sortie-lot31.ts regle-maisons
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-permis-assis
npx tsx scripts/assembler-videos.ts humour-permis-assis
npx tsx scripts/sortie-lot31.ts humour-permis-assis
python3 scripts/miniatures/lot31.py
