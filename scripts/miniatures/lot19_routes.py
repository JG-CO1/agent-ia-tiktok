"""
Miniature lot 19 · VIDEO_B_REGLE7 (récit `regle-route`) — « RÈGLE N°7 / JAMAIS LA MÊME ROUTE ».
100 % local : rendu 3D brut du moteur (monde conte/routes, t = 58,6 s : le narrateur en larmes, la main sur le mur de craie) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-route scripts/miniatures/lot19_routes_a.json
  python3 scripts/miniatures/lot19_routes.py
Sortie : videos/lot19/VIDEO_B_REGLE7/miniature.jpg (1080×1920), recopiée dans output/video_B_regle_7/.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/regle-route/miniature-brut-a.png")
SORTIE = Path("videos/lot19/VIDEO_B_REGLE7/miniature.jpg")
COPIE = Path("output/video_B_regle_7/miniature.jpg")

base = L.charger(BRUT)
base = L.halo(base, 620, 760, 800, couleur=(255, 200, 140), alpha=0.3)
base = L.particules(base, n=50, couleur=(255, 230, 190), graine=7, zone=(0, 0, L.W, 1500), taille=(1.5, 4.5), alpha=(60, 170))
base = L.vignette(base, force=0.5, rayon=0.66, cy=0.48)
base = L.etalonner(base, contraste=1.1, saturation=1.12)
base, bb1, t1 = L.texte_adapte(base, ["RÈGLE N°7"], 190, 190, marge_texte=6, degrade=((255, 235, 120), (255, 150, 40)), contour=(40, 16, 40), epaisseur_contour=0.09, halo_couleur=(120, 40, 60))
base, bb2, t2 = L.texte_adapte(base, ["JAMAIS LA", "MÊME ROUTE"], 1370, 150, marge_texte=6, remplissage=(255, 255, 255), contour=(40, 16, 40), epaisseur_contour=0.1, halo_couleur=(60, 20, 60))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)
base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
COPIE.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SORTIE, COPIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
