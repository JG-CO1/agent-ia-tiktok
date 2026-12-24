#!/usr/bin/env bash
# Lance `scripts/histoire.ts <args…>` (planche, image, miniature : contrôles courts) sous le verrou des CONTRÔLES : deux planches à la fois au plus,
# la seconde, quand un rendu complet tourne (`rendu-lot.sh`, `longue/rendre.ts` gardent /tmp/rendu.lock), seulement s'il reste 3,5 Go de mémoire. Dossier temporaire privé, effacé à la fin : aucun
# rendu n'efface le paquet d'un autre. Le dossier public est lié, pas copié (1,3 Go économisés à chaque essai).
# Priorité basse (nice, et setpriv pour que Chromium ne la remonte pas) : le rendu complet passe devant les contrôles.
# Les variables PAR_PAGE et COLONNES passent telles quelles. Exemple : PAR_PAGE=12 scripts/sous-verrou.sh planche <id> 1.2,3.4 <nom>
set -uo pipefail
cd "$(dirname "$0")/.."
export TRAVAIL='export TMPDIR=$(mktemp -d /tmp/planche-XXXXXX); RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 setpriv --bounding-set=-sys_nice nice -n 8 npx tsx scripts/histoire.ts "$@"; r=$?; rm -rf "$TMPDIR"; exit $r'
# le cache Webpack grossit sans fin (19 Go en une journée) : on le vide au-delà de 6 Go, il se refait tout seul
[ "$(du -sm node_modules/.cache/webpack 2>/dev/null | cut -f1 || echo 0)" -gt 6000 ] 2>/dev/null && rm -rf node_modules/.cache/webpack
libre() { flock -n /tmp/rendu.lock true 2>/dev/null || [ "$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)" -gt 3500 ]; } # aucun rendu complet en cours, ou assez de mémoire
# ordre de livraison : ce qui sort en premier interroge le verrou plus souvent (à changer quand un lot est livré)
case "${2:-}" in vie-curie|mur-ballon|regle-mer|humour-objets|planetarium-mamie|regle-telephone|humour-soustitres|coiffeur-papi) PAUSE=0.4 ;; *) PAUSE=6 ;; esac
while :; do
  # code 75 = verrou occupé (flock -E), à ne pas confondre avec un échec du rendu
  flock -n -E 75 /tmp/planche.lock sh -c "$TRAVAIL" _ "$@"; r=$?; [ $r -ne 75 ] && exit $r
  if libre; then flock -n -E 75 /tmp/planche2.lock sh -c "$TRAVAIL" _ "$@"; r=$?; [ $r -ne 75 ] && exit $r; fi
  sleep $PAUSE
done
