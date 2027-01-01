# essai.sh sNNN part images : planche des plans + images précises, empilées dans a.jpg
cd "$(dirname "$0")/.."; export MODULES=$(realpath ../node_modules)
python3 outils/vues.py $1 $2 2>&1 | grep -vE "^\s+at |^$" | tail -${4:-14} && cp $1/sorties/vues.jpg $1/sorties/a.jpg && [ -n "$3" ] && python3 outils/vues.py $1 im $3 0.4 | tail -3
python3 - $1 <<'P'
import sys
from PIL import Image
d=sys.argv[1]+'/sorties/'; a=Image.open(d+'a.jpg');b=Image.open(d+'vues.jpg');b=b.resize((a.width,b.height*a.width//b.width));S=Image.new('RGB',(a.width,a.height+b.height));S.paste(b,(0,0));S.paste(a,(0,b.height));S=S.resize((1450,S.height*1450//S.width));S.save(d+'a.jpg',quality=82)
P
