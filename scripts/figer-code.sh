#!/usr/bin/env bash
# Copie figée du code (30 Mo) pour un rendu long : les autres agents peuvent travailler dans le dépôt sans casser ni changer les tranches suivantes.
# Usage : scripts/figer-code.sh <dossier>   (ne refait rien si la copie existe : une reprise garde EXACTEMENT le même code). Données et sorties : liens vers le dépôt.
set -euo pipefail
cd "$(dirname "$0")/.."; R=$PWD D=$1
[ -f "$D/.fige" ] && exit 0
# Un autre agent peut être en train d'écrire un monde à cet instant : la copie est vérifiée (assemblage à blanc, 2 s) et refaite tant qu'elle ne se charge pas.
for essai in $(seq 1 20); do
  rm -rf "$D"; mkdir -p "$D/video"
  cp -r src scripts config package.json tsconfig.json remotion.config.ts "$D/"
  for f in video/*; do [ "$(basename "$f")" = public ] || cp -r "$f" "$D/video/"; done
  ln -s "$R/video/public" "$D/video/public"
  for l in node_modules histoires output videos data docs models; do [ -e "$R/$l" ] && ln -s "$R/$l" "$D/$l"; done
  # 1) syntaxe de tous les fichiers ; 2) tous les découpages se chargent (.ts et .tsx à part, sans --bundle : esbuild confond decor.ts et Decor.tsx)
  if (cd "$D" && for x in ts tsx; do find video src scripts -path video/public -prune -o -name "*.$x" -print | xargs node_modules/.bin/esbuild --format=esm --outdir="$D/.essai/$x" --log-level=error > /dev/null || exit 1; done
      npx tsx scripts/histoire.ts plans chat-cravate > /dev/null); then rm -rf "$D/.essai"; date -u > "$D/.fige"; exit 0; fi
  echo "copie figée inutilisable (un monde s'écrit en ce moment), essai $essai" >&2; sleep 20
done
echo "ÉCHEC : le code ne se charge pas" >&2; exit 1
