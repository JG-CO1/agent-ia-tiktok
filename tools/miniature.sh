#!/bin/bash
# Miniature : bash tools/miniature.sh ep001 -> sorties/ep001/miniature.jpg
cd "$(dirname "$0")/.."; . tools/navigateur.sh; mkdir -p sorties/$1; npx remotion bundle src/Root.tsx --out-dir .paquet-mini >/dev/null 2>&1; npx remotion still .paquet-mini mini-$1 sorties/$1/miniature.jpg --image-format=jpeg --jpeg-quality=92 $NAV 2>&1 | grep -iE "error" | head; ls -la sorties/$1/miniature.jpg
