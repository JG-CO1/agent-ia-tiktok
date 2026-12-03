#!/usr/bin/env bash
# Installe les paquets système du studio (FFmpeg, hunspell, ImageMagick) en temps borné.
#
# Constaté le 3/12/2026 : le miroir Ubuntu d'Azure a servi les paquets au compte-gouttes (13 Mo en 6 min) ; le passage
# de publication est resté bloqué ici 29 min, jusqu'à son annulation. Désormais : 1 min pour la liste des paquets et
# 2 min 30 pour l'installation (30 s d'habitude), puis un second essai sur le miroir principal d'Ubuntu, qui reprend
# les téléchargements déjà faits.
#
# Usage : paquets-systeme.sh [--facultatif] paquet…
#   --facultatif : un échec n'arrête pas le job (publication : seul l'envoi Instagram a besoin de FFmpeg, et il est
#   retenté au passage suivant ; le brouillon TikTok et la vérification YouTube n'attendent pas).
set -uo pipefail

FACULTATIF=0
if [ "${1:-}" = "--facultatif" ]; then FACULTATIF=1; shift; fi
[ "$#" -gt 0 ] || { echo "Usage : paquets-systeme.sh [--facultatif] paquet…" >&2; exit 2; }

installer() { # $1 = délai de l'installation en secondes, puis les paquets
  local delai="$1"; shift
  sudo timeout 60 apt-get update -q -o Acquire::Retries=2 || return 1
  sudo timeout "$delai" apt-get install -y -q -o Acquire::Retries=2 "$@"
}

if installer 150 "$@"; then exit 0; fi

echo "::warning::Paquets système : miroir lent ou en panne, second essai sur archive.ubuntu.com"
sudo dpkg --configure -a || true
# Les images GitHub lisent leurs miroirs dans apt-mirrors.txt (Azure en premier) ou directement dans les sources.
sudo sed -i '/azure\.archive\.ubuntu\.com/d' /etc/apt/apt-mirrors.txt 2>/dev/null || true
for f in /etc/apt/sources.list /etc/apt/sources.list.d/*.sources /etc/apt/sources.list.d/*.list; do
  [ -f "$f" ] && sudo sed -i 's|http://azure\.archive\.ubuntu\.com/ubuntu|http://archive.ubuntu.com/ubuntu|g' "$f"
done
if installer 240 "$@"; then exit 0; fi

if [ "$FACULTATIF" = 1 ]; then
  echo "::warning::Paquets système non installés ($*) : le passage continue sans eux"
  exit 0
fi
echo "::error::Paquets système non installés ($*)"
exit 1
