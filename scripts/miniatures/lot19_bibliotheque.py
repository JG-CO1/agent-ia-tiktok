"""
Miniature lot 19 · VIDEO_A_BIBLIOTHEQUE (récit `bibliotheque-mots`) — « CE LIVRE M'A VOLÉ / (P'TIT LOUP) / LE MOT DE MAMAN ».
100 % local : rendu 3D brut du moteur (monde conte/bibliotheque, t = 25,9 s : le surnom s'échappe du livre) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature bibliotheque-mots scripts/miniatures/lot19_bibliotheque_a.json
  python3 scripts/miniatures/lot19_bibliotheque.py
Sortie : videos/lot19/VIDEO_A_BIBLIOTHEQUE/miniature.jpg (1080×1920), recopiée dans output/video_A_bibliotheque/.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/bibliotheque-mots/miniature-brut-a.png")
SORTIE = Path("videos/lot19/VIDEO_A_BIBLIOTHEQUE/miniature.jpg")
COPIE = Path("output/video_A_bibliotheque/miniature.jpg")

base = L.charger(BRUT)
base = L.halo(base, 540, 980, 900, couleur=(255, 210, 130), alpha=0.35)
base = L.particules(base, n=60, couleur=(255, 225, 150), graine=19, zone=(0, 0, L.W, 1500), taille=(1.5, 4.5), alpha=(60, 170))
base = L.vignette(base, force=0.5, rayon=0.66, cy=0.5)
base = L.etalonner(base, contraste=1.1, saturation=1.1)
base, bb1, t1 = L.texte_adapte(base, ["CE LIVRE M'A VOLÉ"], 150, 118, marge_texte=6, remplissage=(255, 255, 255), contour=(30, 16, 8), epaisseur_contour=0.1, halo_couleur=(90, 40, 10))
base, bb2, t2 = L.texte_adapte(base, ["LE MOT DE MAMAN"], 1290, 124, marge_texte=6, degrade=((255, 240, 150), (255, 170, 40)), contour=(30, 16, 8), epaisseur_contour=0.1, halo_couleur=(120, 50, 0))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)
base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
COPIE.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SORTIE, COPIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
