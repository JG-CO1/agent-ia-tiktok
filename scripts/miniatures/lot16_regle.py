"""
Miniature lot 16 · VIDEO_B_REGLE5 (récit `regle-enchante`) — « RÈGLE N°5 / MÊME À MA MÈRE ».
100 % local : rendu 3D brut du moteur (monde conte/enchante, maman qui sourit devant la ville en étoile) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-enchante scripts/miniatures/lot16_regle_c.json
  python3 scripts/miniatures/lot16_regle.py
Sortie : videos/lot16/VIDEO_B_REGLE5/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, screen, xx, yy

BRUT = Path("histoires/sorties/regle-enchante")
SORTIE = Path("videos/lot16/VIDEO_B_REGLE5/miniature.jpg")
W, H = L.W, L.H
DEC = 230

src = arr(L.charger(BRUT / "miniature-brut-c.png"))
fond = np.zeros((H, W, 3), np.float32)
fond[DEC:] = src[: H - DEC]
fond[:DEC] = src[0:1]
haut = np.clip((DEC + 200 - yy) / (DEC + 200), 0, 1)[..., None]
fond = fond * (1 - 0.7 * haut)
base = img(fond)
bandeau = base.crop((0, DEC - 40, W, DEC + 40)).filter(ImageFilter.GaussianBlur(7))
base.paste(bandeau, (0, DEC - 40))
b = arr(base)
# lueur dorée du matin
b = screen(b, (255, 200, 120), np.clip(1 - np.hypot((xx - 540) / 700, (yy - 1100) / 700), 0, 1) ** 1.8 * 0.30)
base = img(b)
base = L.particules(base, n=45, couleur=(255, 225, 150), graine=16, zone=(0, 0, W, 1500), taille=(1.5, 4.5), alpha=(60, 170))
base = L.vignette(base, force=0.45, rayon=0.66, cy=0.55)
base = L.etalonner(base, contraste=1.1, saturation=1.08)

OR = (255, 214, 90)
base, bb1, t1 = L.texte_adapte(base, ["RÈGLE N°5"], 190, 130, marge_texte=6, remplissage=(255, 255, 255), contour=(20, 14, 40), epaisseur_contour=0.1, halo_couleur=(255, 150, 60))
base, bb2, t2 = L.texte_adapte(base, ["MÊME À MA MÈRE"], 360, 100, marge_texte=6, degrade=(OR, (255, 150, 40)), contour=(20, 14, 40), epaisseur_contour=0.1, halo_couleur=(255, 120, 60))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)
base = L.bruit_film(base, force=4.0)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
