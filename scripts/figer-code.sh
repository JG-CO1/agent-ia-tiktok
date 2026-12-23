#!/usr/bin/env bash
# Copie figée du code (30 Mo) pour un rendu long : les autres agents peuvent travailler dans le dépôt sans casser ni changer les tranches suivantes.
# Usage : scripts/figer-code.sh <dossier>   (ne refait rien si la copie existe : une reprise garde EXACTEMENT le même code). Données et sorties : liens vers le dépôt.
set -euo pipefail
cd "$(dirname "$0")/.."; R=$PWD D=$1
[ -f "$D/.fige" ] && exit 0
rm -rf "$D"; mkdir -p "$D/video"
cp -r src scripts config package.json tsconfig.json remotion.config.ts "$D/"
for f in video/*; do [ "$(basename "$f")" = public ] || cp -r "$f" "$D/video/"; done
ln -s "$R/video/public" "$D/video/public"
for l in node_modules histoires output videos data docs models; do [ -e "$R/$l" ] && ln -s "$R/$l" "$D/$l"; done
date -u > "$D/.fige"
