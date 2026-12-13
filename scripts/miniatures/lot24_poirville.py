"""
Miniature lot 24 · VIDEO_E_HOMME_POIRE (récit `humour-homme-poire`) : le héros court dans la grande rue de Poirville,
poursuivi par les poires-alarmes (t = 44,6 s). Plan large, personnage en pied, décor lisible (règle de cadrage dézoomé).
Texte : « DIS POIRE… » (blanc) + « OU ALARME ! » (rouge).
100 % local : rendu 3D brut du moteur (monde conte/poirville, caméra du plan, sans sous-titre ni habillage) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-homme-poire scripts/miniatures/lot24_poirville_a.json
  python3 scripts/miniatures/lot24_poirville.py
Sorties : videos/lot24/VIDEO_E_HOMME_POIRE/THUMBNAIL.jpg et miniature.jpg (même image, 1080×1920).
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/humour-homme-poire/miniature-brut-cand44.6.png")
DOSSIER = Path("videos/lot24/VIDEO_E_HOMME_POIRE")
SORTIE = DOSSIER / "THUMBNAIL.jpg"

base = L.charger(BRUT)
base = L.vignette(base, force=0.25, rayon=0.85, cy=0.45)
base = L.etalonner(base, contraste=1.08, saturation=1.15)
base, bb1, t1 = L.texte_adapte(base, ["DIS POIRE…"], 1300, 150, marge_texte=8, remplissage=(255, 255, 255), contour=(10, 10, 10), epaisseur_contour=0.12, halo_couleur=(0, 0, 0))
L.verifier_zone(bb1, "l1")
base, bb2, t2 = L.texte_adapte(base, ["OU ALARME !"], bb1[3] + 125, 170, marge_texte=8, remplissage=(255, 46, 46), contour=(255, 255, 255), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb2, "l2")
print("l1", bb1, t1, "l2", bb2, t2)
base = L.bruit_film(base, force=3.0)
DOSSIER.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
shutil.copyfile(SORTIE, DOSSIER / "miniature.jpg")
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
