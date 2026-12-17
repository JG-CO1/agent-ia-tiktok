#!/usr/bin/env bash
# Rendu complet du lot 27 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.
set -euo pipefail
cd "$(dirname "$0")/../.."
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu supermarche-caddie
npx tsx scripts/assembler-videos.ts supermarche-caddie
npx tsx scripts/sortie-lot27.ts supermarche-caddie
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-ombre
npx tsx scripts/assembler-videos.ts regle-ombre
npx tsx scripts/sortie-lot27.ts regle-ombre
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-lutin
npx tsx scripts/assembler-videos.ts humour-lutin
npx tsx scripts/sortie-lot27.ts humour-lutin
python3 scripts/miniatures/lot27.py
