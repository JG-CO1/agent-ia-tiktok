"""
Miniature lot 15 · VIDEO_ALLO_DOUDOU (récit `allo-doudou`) — « ALLO DOUDOU / MAMAN APPELLE ».
100 % local : rendu 3D brut du moteur (monde conte/doudou, plan de la vérité : Théo sur son banc, la ville qui danse derrière, horloge arrêtée)
+ Pillow/numpy (anneaux d'appel dorés = l'élément « souvenir de maman »). Ne révèle pas le twist.
Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature allo-doudou scripts/miniatures/lot15_doudou_e.json
  python3 scripts/miniatures/lot15_doudou.py
Sortie : videos/lot15/VIDEO_ALLO_DOUDOU/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, screen, xx, yy

BRUT = Path("histoires/sorties/allo-doudou")
SORTIE = Path("videos/lot15/VIDEO_ALLO_DOUDOU/miniature.jpg")
W, H = L.W, L.H
DEC = 300  # on descend l'image et on prolonge le haut (assombri) pour le texte

src = arr(L.charger(BRUT / "miniature-brut-e.png"))
fond = np.zeros((H, W, 3), np.float32)
fond[DEC:] = src[: H - DEC]
fond[:DEC] = src[0:1]  # prolonge la ligne du haut
haut = np.clip((DEC + 160 - yy) / (DEC + 160), 0, 1)[..., None]
fond = fond * (1 - 0.62 * haut)
base = img(fond)
base = base.filter(ImageFilter.GaussianBlur(0)).copy()
# flou doux sur le raccord
bandeau = base.crop((0, DEC - 40, W, DEC + 40)).filter(ImageFilter.GaussianBlur(7))
base.paste(bandeau, (0, DEC - 40))

# anneaux d'appel dorés autour de la tête de Théo + lueur dorée (souvenir de maman)
cx, cy = 895, 960 + DEC
cal = Image.new("RGB", (W, H), (0, 0, 0))
d = ImageDraw.Draw(cal)
for i, r in enumerate((150, 235, 330, 435)):
    ep = 12 - i * 2
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(255, 214, 110), width=max(ep, 4))
cal = cal.filter(ImageFilter.GaussianBlur(2.2))
glow = cal.filter(ImageFilter.GaussianBlur(16))
b = arr(base)
b = screen(b, (255, 214, 110), np.clip(arr(cal).mean(axis=2) / 255.0 * 1.4, 0, 1) * 0.9)
b = screen(b, (255, 190, 90), np.clip(arr(glow).mean(axis=2) / 255.0 * 2.2, 0, 1) * 0.8)
b = screen(b, (255, 205, 110), np.clip(1 - np.hypot((xx - cx) / 600, (yy - cy) / 650), 0, 1) ** 1.8 * 0.38)
base = img(b)
base = L.particules(base, n=70, couleur=(255, 225, 150), graine=15, zone=(0, 0, W, 1500), taille=(1.5, 5.0), alpha=(70, 200))
base = L.vignette(base, force=0.42, rayon=0.64, cy=0.52)
base = L.etalonner(base, contraste=1.1, saturation=1.1)

OR = (255, 214, 90)
base, bb1, t1 = L.texte_adapte(base, ["ALLO DOUDOU"], 150, 170, marge_texte=6, remplissage=(255, 255, 255), contour=(40, 12, 50), epaisseur_contour=0.1, halo_couleur=(255, 150, 60))
base, bb2, t2 = L.texte_adapte(base, ["MAMAN APPELLE"], 335, 150, marge_texte=6, degrade=(OR, (255, 150, 40)), contour=(40, 12, 50), epaisseur_contour=0.1, halo_couleur=(255, 120, 60))
for nom, bb, t in (("l1", bb1, t1), ("l2", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
