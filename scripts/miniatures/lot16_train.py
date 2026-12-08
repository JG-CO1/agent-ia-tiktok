"""
Miniature lot 16 · VIDEO_A_TRAIN (récit `train-couchette`) — « UNE COUCHETTE VIDE / ELLE PORTE MON NOM ».
100 % local : rendu 3D brut du moteur (monde conte/train, carte « Réservé : Noé » sur la couchette vide) + Pillow/numpy.
Régénération (sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature train-couchette scripts/miniatures/lot16_train_a.json
  python3 scripts/miniatures/lot16_train.py
Sortie : videos/lot16/VIDEO_A_TRAIN/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, screen, xx, yy

BRUT = Path("histoires/sorties/train-couchette")
SORTIE = Path("videos/lot16/VIDEO_A_TRAIN/miniature.jpg")
W, H = L.W, L.H
DEC = 330

src = arr(L.charger(BRUT / "miniature-brut-a.png"))
fond = np.zeros((H, W, 3), np.float32)
fond[DEC:] = src[: H - DEC]
fond[:DEC] = src[0:1]
haut = np.clip((DEC + 200 - yy) / (DEC + 200), 0, 1)[..., None]
fond = fond * (1 - 0.7 * haut)
base = img(fond)
bandeau = base.crop((0, DEC - 40, W, DEC + 40)).filter(ImageFilter.GaussianBlur(7))
base.paste(bandeau, (0, DEC - 40))
b = arr(base)
# lueur chaude de la veilleuse sur la carte
b = screen(b, (255, 190, 100), np.clip(1 - np.hypot((xx - 520) / 700, (yy - 760) / 520), 0, 1) ** 1.8 * 0.30)
base = img(b)
base = L.particules(base, n=45, couleur=(255, 225, 150), graine=16, zone=(0, 0, W, 1500), taille=(1.5, 4.5), alpha=(60, 170))
base = L.vignette(base, force=0.45, rayon=0.66, cy=0.55)
base = L.etalonner(base, contraste=1.1, saturation=1.08)

OR = (255, 214, 90)
base, bb1, t1 = L.texte_adapte(base, ["UNE COUCHETTE VIDE"], 150, 150, marge_texte=6, remplissage=(255, 255, 255), contour=(20, 14, 40), epaisseur_contour=0.1, halo_couleur=(255, 150, 60))
base, bb2, t2 = L.texte_adapte(base, ["ELLE PORTE MON NOM"], 335, 140, marge_texte=6, degrade=(OR, (255, 150, 40)), contour=(20, 14, 40), epaisseur_contour=0.1, halo_couleur=(255, 120, 60))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)
base = L.bruit_film(base, force=4.0)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
