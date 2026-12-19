#!/usr/bin/env bash
# Rendu complet du lot 30 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.
set -euo pipefail
cd "$(dirname "$0")/../.."
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ferry-chien
npx tsx scripts/assembler-videos.ts ferry-chien
npx tsx scripts/sortie-lot30.ts ferry-chien
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-meches
npx tsx scripts/assembler-videos.ts regle-meches
npx tsx scripts/sortie-lot30.ts regle-meches
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-dernier-file
npx tsx scripts/assembler-videos.ts humour-dernier-file
npx tsx scripts/sortie-lot30.ts humour-dernier-file
python3 scripts/miniatures/lot30.py
