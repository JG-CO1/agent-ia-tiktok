#!/bin/bash
# tranches.sh <dossier> <échelle> [plans…] : une tranche par plan (NNNN.mp4), 4 à la fois ; celles qui existent déjà sont gardées
cd "$(dirname "$0")/../.."; D=$1; E=$2; shift 2; mkdir -p "$D"
npx tsx scripts/ciel/rendre.ts liste x 0.1 > "$D/liste.txt"
python3 - "$D" "$@" <<'P' | xargs -P 4 -L 1 bash -c 'npx tsx scripts/ciel/rendre.ts plage "$0/$1.mp4" '"$E"' $2 $3 || echo "ÉCHEC $1"'
import json, os, sys
D, ch = sys.argv[1], set(sys.argv[2:]); L = [l.rstrip().rsplit(" ", 2) for l in open(D + "/liste.txt")]; N = round(json.load(open("histoires/monde-ciel/minutage.json"))["duree"] * 30); T = [round(float(l[1]) * 30) for l in L] + [N]
P = [(T[i + 1] - T[i], i) for i in range(len(L))]
for _, i in sorted(P, reverse=True):
    n = f"{T[i]:04d}"
    if (not ch or str(i) in ch) and not os.path.exists(f"{D}/{n}.mp4"): print(D, n, T[i], T[i + 1])
P
