"""
Miniature lot 14 · VIDEO_B_REGLE4 (récit `regle-rives`) — « MAMAN M'A DIT : NE CHOISIS PAS ! ».
100 % local : rendu 3D brut du moteur (monde conte/rives, panneau RÈGLE N°4 et barrières ocre / turquoise) + Pillow/numpy.
Ne révèle pas le twist (le passé de la mère). Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-rives scripts/miniatures/lot14_rives_pont.json
  python3 scripts/miniatures/lot14_rives.py
Sortie : videos/lot14/VIDEO_B_REGLE4/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, screen, xx, yy

BRUT = Path("histoires/sorties/regle-rives")
SORTIE = Path("videos/lot14/VIDEO_B_REGLE4/miniature.jpg")
W, H = L.W, L.H
DEC = 300  # décalage vers le bas : on ajoute du ciel en haut pour le texte

src = arr(L.charger(BRUT / "miniature-brut-pont.png"))
fond = np.zeros((H, W, 3), np.float32)
fond[DEC:] = src[: H - DEC]
haut = src[0:6].mean(axis=0)  # couleur du ciel au sommet
degr = np.linspace(0.78, 1.0, DEC, dtype=np.float32)[:, None, None]  # un peu plus sombre vers le haut
fond[:DEC] = haut[None, :, :] * degr
fond[DEC - 8 : DEC + 8] = 0.5 * fond[DEC - 8 : DEC + 8] + 0.5 * np.array(haut) * 0.9  # raccord discret
base = img(fond)

# lumière : couchant chaud à gauche (ocre), froid à droite (turquoise) pour dire « deux camps »
b = arr(base)
b = screen(b, (255, 150, 60), np.clip(1 - np.hypot((xx - 60) / 520, (yy - 1000) / 700), 0, 1) ** 1.8 * 0.35)
b = screen(b, (30, 220, 200), np.clip(1 - np.hypot((xx - 1020) / 520, (yy - 1000) / 700), 0, 1) ** 1.8 * 0.38)
base = img(b)
base = L.particules(base, n=90, couleur=(255, 230, 170), graine=14, zone=(0, 0, W, 1500), taille=(1.5, 5.0), alpha=(60, 200))
base = L.vignette(base, force=0.45, rayon=0.62, cy=0.5)
base = L.etalonner(base, contraste=1.12, saturation=1.12)

JAUNE = (255, 214, 60)
base, bb1, t1 = L.texte_adapte(base, ["MAMAN M'A DIT :"], 102, 110, marge_texte=6, remplissage=(255, 255, 255), contour=(20, 8, 40), epaisseur_contour=0.1, halo_couleur=(255, 150, 60))
base, bb2, t2 = L.texte_adapte(base, ["NE CHOISIS"], 215, 190, marge_texte=6, degrade=(JAUNE, (255, 140, 30)), contour=(20, 8, 40), epaisseur_contour=0.1, halo_couleur=(120, 50, 230))
base, bb3, t3 = L.texte_adapte(base, ["PAS !"], 395, 300, marge_texte=6, remplissage=(255, 255, 255), contour=(20, 8, 40), epaisseur_contour=0.11, halo_couleur=(30, 220, 200))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2), ("l3", bb3, t3)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
