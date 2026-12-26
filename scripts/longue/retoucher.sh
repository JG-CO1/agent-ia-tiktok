#!/usr/bin/env bash
# Retouche d'une longue : ne recalcule que les images listées (une par ligne), puis les remet dans video-muette.mp4. Reprise : relancer la même commande.
# usage : scripts/longue/retoucher.sh <id> <liste d'images> <dossier de travail>   (4 calculs à la fois ; RENDER_PARALLELE ; SANS_COLLER=1 : ne pas recoller)
set -euo pipefail; cd "$(dirname "$0")/../.."; R=$PWD ID=$1 L=$2 D=$3 P=${RENDER_PARALLELE:-4}; mkdir -p "$D/im"
renice -n -8 -p $$ > /dev/null 2>&1 || true; bash scripts/priorite-rendu.sh $$ &
exec 9>"${RENDER_VERROU:-/tmp/rendu.lock}"; flock 9; bash scripts/figer-code.sh "$D/code"; export RENDER_PAQUET="$D/paquet" NODE_USE_ENV_PROXY=1
python3 - "$L" "$D" "$P" <<'PY'
import sys
L=sorted(int(x) for x in open(sys.argv[1]) if x.strip()); R=[]
for n in L:
    if R and n-R[-1][1]<=6: R[-1][1]=n
    else: R.append([n,n])
P=int(sys.argv[3]); lots=[[] for _ in range(P)]; charge=[0]*P  # ouvrir une plage coûte à peu près autant que 6 images
for a,b in sorted(R,key=lambda r:r[0]-r[1]):
    i=charge.index(min(charge)); lots[i].append((a,b)); charge[i]+=b-a+7
for i,l in enumerate(lots): open(f"{sys.argv[2]}/lot-{i}.txt","w").write(" ".join(f"{a}-{b}" for a,b in sorted(l)))
print(len(R),"plages,",sum(b-a+1 for a,b in R),"images")
PY
(cd "$D/code" && npx tsx scripts/longue/plages.ts "$ID" "$D/im")
for passe in 1 2 3; do e=0; for i in $(seq 0 $((P-1))); do (cd "$D/code"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); r=0; npx tsx scripts/longue/plages.ts "$ID" "$D/im" "$(cat "$D/lot-$i.txt")" || r=1; rm -rf "${TMPDIR:?}"; exit $r) & done
  for j in $(jobs -p | tail -n "$P"); do wait "$j" || e=1; done; [ $e = 0 ] && break; done
[ $e = 0 ] || { echo "ÉCHEC : des plages manquent"; exit 1; }
exec 9>&-; [ -z "${SANS_COLLER:-}" ] || { echo "plages rendues, sans recoller"; exit 0; }; python3 scripts/longue/remettre.py "$ID" "$D/im"; echo "retouche finie"
