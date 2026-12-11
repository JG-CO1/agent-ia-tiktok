"""
Miniature lot 20 · VIDEO_BAKOUTOUBO (récit `humour-bakoutoubo`) — le héros craque à l'aéroport.
100 % local : rendu 3D brut du moteur (monde conte/bakoutoubo, t = 74,35 s, caméra du plan, sans sous-titre) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-bakoutoubo scripts/miniatures/lot20_bakoutoubo_b.json
  python3 scripts/miniatures/lot20_bakoutoubo.py
Sortie : videos/lot20/VIDEO_BAKOUTOUBO/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/humour-bakoutoubo/miniature-brut-b.png")
SORTIE = Path("videos/lot20/VIDEO_BAKOUTOUBO/miniature.jpg")

base = L.charger(BRUT)
base = L.vignette(base, force=0.45, rayon=0.72, cy=0.34)
base = L.etalonner(base, contraste=1.08, saturation=1.12)
base, bb1, t1 = L.texte_adapte(base, ["BAKOUTOUBO"], 1330, 190, marge_texte=8, remplissage=(255, 214, 10), contour=(20, 14, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb1, "l1")
base, bb2, t2 = L.texte_adapte(base, ["SAUF MOI !"], 1555, 150, marge_texte=8, remplissage=(255, 255, 255), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb2, "l2")
print("l1", bb1, "taille", t1, "| l2", bb2, "taille", t2)
base = L.bruit_film(base, force=3.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
