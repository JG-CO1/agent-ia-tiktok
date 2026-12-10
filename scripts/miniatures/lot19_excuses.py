"""
Miniature lot 19 · VIDEO_C_HUMOUR_EXCUSES (récit `humour-excuses`) — cri du conducteur + « EXCUSE REFUSÉE ».
100 % local : rendu 3D brut du moteur (monde conte/excuses, t = 55,0 s : « MAIS JE SUIS JUSTE EN RETARD ! », texte du plan) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-excuses scripts/miniatures/lot19_excuses_a.json
  python3 scripts/miniatures/lot19_excuses.py
Sortie : videos/lot19/VIDEO_C_HUMOUR_EXCUSES/miniature.jpg (1080×1920), recopiée dans output/video_C_excuses/.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/humour-excuses/miniature-brut-a.png")
SORTIE = Path("videos/lot19/VIDEO_C_HUMOUR_EXCUSES/miniature.jpg")
COPIE = Path("output/video_C_excuses/miniature.jpg")

base = L.charger(BRUT)
base = L.vignette(base, force=0.4, rayon=0.7, cy=0.5)
base = L.etalonner(base, contraste=1.08, saturation=1.1)
base, bb1, t1 = L.texte_adapte(base, ["EXCUSE", "REFUSÉE"], 1475, 118, marge_texte=6, remplissage=(255, 255, 255), contour=(150, 12, 12), epaisseur_contour=0.11, halo_couleur=(90, 0, 0))
L.verifier_zone(bb1, "l1")
print("l1", bb1, "taille", t1)
base = L.bruit_film(base, force=3.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
COPIE.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SORTIE, COPIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
