"""
Miniature 01 « LE MONSTRE » (monstre-porte). Régénération :
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature monstre-porte scripts/miniatures/lot5_monstre_a.json   (Inès, visage terrifié)
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature monstre-porte scripts/miniatures/lot5_monstre_d.json   (la visiteuse immense, visage dans l'ombre du chapeau)
  python3 scripts/miniatures/lot5_monstre.py
Sortie : videos/lot5/VIDEO_01_MONSTRE/miniature.jpg
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/monstre-porte")
SORTIE = Path("videos/lot5/VIDEO_01_MONSTRE/miniature.jpg")
W, H = L.W, L.H

ines = L.charger(BRUT / "miniature-brut-a.png")
monstre = L.charger(BRUT / "miniature-brut-d.png")

# ---------------------------------------------------------------- fond : noir profond, rouge sang derrière l'ouverture
fond = np.zeros((H, W, 3), np.float32)
yy = np.linspace(0, 1, H)[:, None]
fond[:] = (np.array([10, 2, 3]) * (1 - yy) + np.array([30, 5, 4]) * yy)[:, None, :]
base = Image.fromarray(fond.astype(np.uint8))
base = L.halo(base, W / 2, 700, 620, (190, 20, 10), 0.55)

# ---------------------------------------------------------------- l'ouverture de la porte : la visiteuse immense, vue d'en bas
OX0, OY0, OX1, OY1 = 130, 420, 910, 940
ech = 0.66
dm = monstre.resize((int(W * ech), int(H * ech)), Image.LANCZOS)
cr = Image.new("RGB", (OX1 - OX0, OY1 - OY0), (6, 2, 2))
cr.paste(dm, (40, -315))     # chapeau en haut de l'ouverture, yeux vers le bas
cr = L.etalonner(cr, contraste=1.35, saturation=1.2, luminosite=1.2, teinte=(220, 20, 10), force_teinte=0.55)
# yeux jaune pâle dans l'ombre du chapeau (positions relevées sur le rendu brut d, ramenées à l'ouverture)
EYES = ((416, 427), (532, 437))
for (ex, ey) in EYES:
    cr = L.halo(cr, ex, ey, 130, (255, 235, 130), 0.6)
dd = ImageDraw.Draw(cr)
for (ex, ey) in EYES:
    dd.ellipse((ex - 24, ey - 15, ex + 24, ey + 15), fill=(255, 244, 170))
    dd.ellipse((ex - 7, ey - 13, ex + 7, ey + 13), fill=(70, 10, 0))
_a = np.asarray(cr).astype(np.float32)
_yy, _xx = np.mgrid[0:_a.shape[0], 0:_a.shape[1]]
_r = np.hypot((_xx - _a.shape[1] / 2) / (_a.shape[1] * 0.6), (_yy - _a.shape[0] * 0.5) / (_a.shape[0] * 0.65))
cr = Image.fromarray(np.clip(_a * (1 - 0.7 * np.clip(_r - 0.4, 0, 1) ** 1.3)[..., None], 0, 255).astype(np.uint8))
base.paste(cr, (OX0, OY0))
# contre-jour froid sur le bord droit de la silhouette (extérieur FROID) + brume basse rouge
base = L.halo(base, OX1 - 60, 760, 260, (40, 120, 150), 0.22)
base = L.halo(base, W / 2, OY1 - 20, 520, (200, 30, 10), 0.35)

# cadre de porte : montants noirs épais, linteau, battant entrouvert à gauche
cadre = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dc = ImageDraw.Draw(cadre)
e = 46
dc.rectangle((OX0 - e, OY0 - e, OX1 + e, OY0), fill=(8, 4, 4, 255))
dc.rectangle((OX0 - e, OY0 - e, OX0, OY1 + 30), fill=(8, 4, 4, 255))
dc.rectangle((OX1, OY0 - e, OX1 + e, OY1 + 30), fill=(8, 4, 4, 255))
dc.polygon([(OX0, OY0), (OX0 + 150, OY0 + 40), (OX0 + 150, OY1 - 20), (OX0, OY1)], fill=(14, 7, 6, 255))  # battant
dc.line([(OX0 + 150, OY0 + 40), (OX0 + 150, OY1 - 20)], fill=(255, 120, 30, 255), width=5)              # arête éclairée par la maison
cadre = cadre.filter(ImageFilter.GaussianBlur(1.2))
base = base.convert("RGBA")
base.alpha_composite(cadre)
base = base.convert("RGB")
base = L.halo(base, OX0 + 150, 760, 150, (255, 120, 20), 0.35)  # lumière chaude de la maison qui filtre

# ---------------------------------------------------------------- Inès, visage terrifié, en gros plan (bas de l'image)
S = 0.8
im = ines.resize((int(W * S), int(H * S)), Image.LANCZOS)
# détourage par la couleur : cheveux/ombres noirs, peau et sweat orange (la porte brune, la lueur et le mur sont écartés)
hsv = np.asarray(im.convert("HSV")).astype(np.float32)
h_, s_, v_ = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255, hsv[..., 2] / 255
cle = ((v_ < 0.16)) | ((h_ >= 8) & (h_ <= 36) & (s_ > 0.28) & (v_ > 0.5)) | ((v_ > 0.8) & (s_ < 0.25) & (h_ < 80))
cle[:, :int(0.17 * im.size[0])] &= (v_[:, :int(0.17 * im.size[0])] < 0.16) | (h_[:, :int(0.17 * im.size[0])] < 36)
cle[int(0.7 * im.size[1]):, int(0.84 * im.size[0]):] = False
cle[630:705, 500:545] = False   # reste de la serrure au-dessus des cheveux
mk = Image.fromarray((cle * 255).astype(np.uint8))
mk = mk.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.5))
ox, oy = 130, 905 - int(820 * S)
im = L.etalonner(im, contraste=1.4, saturation=1.3, luminosite=0.82, gamma=1.15, teinte=(255, 70, 30), force_teinte=0.22)
base.paste(im, (ox, oy), mk)
base = L.halo(base, 840, 1260, 300, (255, 90, 20), 0.14)     # chaleur de la maison sur le visage
base = L.halo(base, 300, 1250, 300, (255, 20, 10), 0.32)

# ---------------------------------------------------------------- finitions
base = L.particules(base, n=140, couleur=(255, 130, 40), graine=7, zone=(0, 300, W, 1500), taille=(1.5, 5), alpha=(90, 230))
base = L.vignette(base, 0.7, 0.6, 0.5)
base = L.etalonner(base, contraste=1.12, saturation=1.1)
base, bb, taille = L.texte_adapte(base, ["IL EST", "DEVANT NOUS"], 235, 210, remplissage=(255, 255, 255), degrade=((255, 238, 70), (255, 40, 10)), halo_couleur=(255, 20, 10), contour=(0, 0, 0), epaisseur_contour=0.1, angle=-3, interligne=0.95)
L.verifier_zone(bb, "texte")
base = L.bruit_film(base, 5.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("texte", bb, "taille", taille, "| poids", round(mo, 2), "Mo ->", SORTIE)
