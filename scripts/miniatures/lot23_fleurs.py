"""
Miniature lot 23 · VIDEO_B_REGLE_9 (récit `regle-fleurs`) — le narrateur vient de se retourner : bouche bée, les vagues figées en mur derrière lui
(texte : « DOS À LA MER »). 100 % local : rendu 3D brut du moteur (monde conte/plage, t = 40,0 s, caméra du plan, sans sous-titre) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-fleurs scripts/miniatures/lot23_fleurs_a.json
  python3 scripts/miniatures/lot23_fleurs.py
Sortie : videos/lot23/B_REGLE_9/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/regle-fleurs/miniature-brut-a.png")
SORTIE = Path("videos/lot23/B_REGLE_9/miniature.jpg")

base = L.charger(BRUT)
base = L.vignette(base, force=0.35, rayon=0.78, cy=0.42)
base = L.etalonner(base, contraste=1.08, saturation=1.1)
base, bb1, t1 = L.texte_adapte(base, ["DOS À LA MER"], 1440, 170, marge_texte=8, remplissage=(255, 214, 10), contour=(20, 14, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
L.verifier_zone(bb1, "l1")
print("l1", bb1, "taille", t1)
base = L.bruit_film(base, force=3.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
