#!/usr/bin/env bash
# Rendu complet du lot 29 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.
set -euo pipefail
cd "$(dirname "$0")/../.."
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu piscine-couloir6
npx tsx scripts/assembler-videos.ts piscine-couloir6
npx tsx scripts/sortie-lot29.ts piscine-couloir6
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-arbre
npx tsx scripts/assembler-videos.ts regle-arbre
npx tsx scripts/sortie-lot29.ts regle-arbre
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-poignees
npx tsx scripts/assembler-videos.ts humour-poignees
npx tsx scripts/sortie-lot29.ts humour-poignees
python3 scripts/miniatures/lot29.py
