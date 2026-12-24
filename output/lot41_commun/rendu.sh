#!/usr/bin/env bash
# Rendu complet du lot 41 (par tranches, un seul rendu à la fois), assemblage, livraison et miniatures.
cd "$(dirname "$0")/../.."
exec scripts/rendu-lot.sh 41
