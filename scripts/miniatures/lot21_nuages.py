"""
Miniature lot 21 · video_B_regle_8 (récit `regle-nuages`) — le narrateur lève les yeux, bouche ouverte, sous la pluie de papiers.
100 % local : rendu 3D brut du moteur (monde conte/nuages, t = 47,1 s, caméra du plan, sans sous-titre) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-nuages scripts/miniatures/lot21_nuages_a.json
  python3 scripts/miniatures/lot21_nuages.py
Sortie : videos_decembre_2026/video_B_regle_8/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/regle-nuages/miniature-brut-a.png")
SORTIE = Path("videos_decembre_2026/video_B_regle_8/miniature.jpg")

base = L.charger(BRUT)
base = L.vignette(base, force=0.45, rayon=0.72, cy=0.40)
base = L.etalonner(base, contraste=1.08, saturation=1.1)
base, bb1, t1 = L.texte_adapte(base, ["IL PLEUT"], 1330, 170, marge_texte=8, remplissage=(255, 255, 255), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb1, "l1")
base, bb2, t2 = L.texte_adapte(base, ["DES REGRETS"], 1530, 190, marge_texte=8, remplissage=(255, 214, 10), contour=(20, 14, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb2, "l2")
print("l1", bb1, "taille", t1, "| l2", bb2, "taille", t2)
base = L.bruit_film(base, force=3.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
