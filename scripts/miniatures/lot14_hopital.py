"""
Miniature lot 14 · VIDEO_A_HOPITAL (récit `hopital-bracelet`) — « DANS CET HÔPITAL, TOUS ONT UN NOM… SAUF MOI ».
100 % local : rendu 3D brut du moteur (monde conte/hopital, plan du bracelet PERSONNE) + Pillow/numpy. Ne révèle pas le twist (la mère).
Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature hopital-bracelet scripts/miniatures/lot14_hopital_bracelet.json
  python3 scripts/miniatures/lot14_hopital.py
Sortie : videos/lot14/VIDEO_A_HOPITAL/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, screen, xx, yy

BRUT = Path("histoires/sorties/hopital-bracelet")
SORTIE = Path("videos/lot14/VIDEO_A_HOPITAL/miniature.jpg")
W, H = L.W, L.H

f = arr(L.charger(BRUT / "miniature-brut-bracelet.png"))
lum = f.mean(axis=2, keepdims=True)
f = (f * 0.7 + lum * 0.3) * np.array([0.78, 0.9, 1.1], np.float32)  # plus froid, plus clinique
# assombrit tout sauf le bracelet (reste le point lumineux)
bracelet = np.clip(1 - np.hypot((xx - 540) / 470, (yy - 770) / 190), 0, 1) ** 0.6
f = f * (0.72 + 0.28 * bracelet[..., None]) * 1.0
bas = np.clip((yy - 900) / 380, 0, 1)  # bas plus sombre pour le texte
f = f * (1 - 0.45 * bas[..., None])
haut = np.clip((330 - yy) / 330, 0, 1)
f = f * (1 - 0.45 * haut[..., None])
base = img(f)
b = arr(base)
b = screen(b, (255, 60, 70), np.clip(1 - np.hypot((xx - 540) / 600, (yy - 770) / 300), 0, 1) ** 2 * 0.22)  # halo d'alerte rouge discret
base = img(b)
base = L.vignette(base, force=0.45, rayon=0.6, cy=0.5)
base = L.etalonner(base, contraste=1.12, saturation=1.1)

JAUNE = (255, 214, 60)
base, bb1, t1 = L.texte_adapte(base, ["DANS CET HÔPITAL,"], 110, 100, marge_texte=6, remplissage=(255, 255, 255), contour=(6, 10, 30), epaisseur_contour=0.1, halo_couleur=(60, 130, 255))
base, bb2, t2 = L.texte_adapte(base, ["TOUS ONT UN NOM"], 1010, 120, marge_texte=6, remplissage=(255, 255, 255), contour=(6, 10, 30), epaisseur_contour=0.1, halo_couleur=(60, 130, 255))
base, bb3, t3 = L.texte_adapte(base, ["SAUF MOI"], 1170, 300, marge_texte=6, degrade=(JAUNE, (255, 110, 30)), contour=(6, 10, 30), epaisseur_contour=0.11, halo_couleur=(255, 60, 70))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2), ("l3", bb3, t3)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
