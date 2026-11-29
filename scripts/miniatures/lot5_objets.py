"""Miniature 02 — « CE N'ÉTAIT PAS À MOI » (objets-trouves). Régénération :
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature objets-trouves scripts/miniatures/lot5_objets_a.json   (visage de Sacha)
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature objets-trouves scripts/miniatures/lot5_objets_b.json   (montre ouverte, diorama table)
  python3 scripts/miniatures/lot5_objets.py
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as m

W, H = m.W, m.H
SORTIE = Path("histoires/sorties/objets-trouves")
A = m.charger(SORTIE / "miniature-brut-a.png")
B = m.charger(SORTIE / "miniature-brut-b.png")
NUIT = (6, 16, 46)

# ---------- fond : la ruelle (même image de Sacha) floutée, bleu nuit / cyan
bg = A.resize((int(W * 1.5), int(H * 1.5)), Image.LANCZOS).crop((int(W * 0.25), int(H * 0.2), int(W * 1.25), int(H * 1.2))).resize((W, H))
bg = bg.filter(ImageFilter.GaussianBlur(26))
bg = m.etalonner(bg, 1.25, 0.5, 0.55, teinte=(60, 140, 255), force_teinte=0.8)
bg = ImageChops.blend(bg, Image.new("RGB", (W, H), NUIT), 0.35)

# ---------- visage de Sacha : tête chaude et éclairée, tout le reste plongé dans le bleu nuit / cyan
ECH = 1.12
ox, oy = int(540 - 570 * ECH), -385
chaud = m.etalonner(A, 1.35, 1.25, 1.0, teinte=(255, 225, 200), force_teinte=0.25)
froid = m.etalonner(A, 1.3, 0.55, 0.5, teinte=(40, 110, 255), force_teinte=0.9)
froid = ImageChops.blend(froid, Image.new("RGB", (W, H), (4, 14, 48)), 0.45)
tete = m.masque_ellipse(570, 1000, 330, 420, 110)  # autour de la tête (coordonnées de l'image brute)
face = Image.composite(chaud, froid, tete)
face = m.halo(face, 900, 760, 420, (0, 225, 255), 0.5)  # liseré cyan côté caméra droite
face = m.halo(face, 160, 1100, 360, (0, 110, 255), 0.35)
fw, fh = int(W * ECH), int(H * ECH)
fg = face.resize((fw, fh), Image.LANCZOS)
im = bg.copy()
im.paste(fg, (ox, oy))
# ombres dures : côté gauche du visage et passant du fond dans le noir, lumière froide sur le haut
noir = Image.new("RGB", (W, H), (2, 8, 28))
for cx, cy, rx, ry, a in [(940, 640, 230, 260, 0.88), (60, 1230, 330, 280, 0.85), (60, 700, 260, 380, 0.6)]:
    im = Image.composite(noir, im, m.masque_ellipse(cx, cy, rx, ry, 90).point(lambda v, a=a: int(v * a)))
im = m.halo(im, 620, 330, 380, (0, 200, 255), 0.25)

# ---------- la montre (diorama table), détourée au masque, étalonnée or / cyan
mont = m.etalonner(B, 1.25, 1.35, 1.0)
mont = m.halo(mont, 540, 1180, 600, (255, 200, 70), 0.35)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lid = (((xx - 540) / 395) ** 2 + ((yy - 560) / 395) ** 2) < 1
dial = (((xx - 540) / 445) ** 2 + ((yy - 1190) / 290) ** 2) < 1
mm = (lid | dial).astype(np.float32)
mm = Image.fromarray((mm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
BOX = (80, 150, 1000, 1500)  # région utile de l'image de la montre
SW = 0.56
bw, bh = int((BOX[2] - BOX[0]) * SW), int((BOX[3] - BOX[1]) * SW)
mont_s = mont.crop(BOX).resize((bw, bh), Image.LANCZOS)
mm_s = mm.crop(BOX).resize((bw, bh), Image.LANCZOS)
mx, my = W - bw - 100, 1615 - bh
im = m.halo(im, mx + bw * 0.5, my + bh * 0.5, 560, (255, 190, 50), 0.55)
im = m.halo(im, mx + bw * 0.5, my + bh * 0.55, 460, (0, 230, 255), 0.35)
im.paste(mont_s, (mx, my), mm_s)
# la montre éclaire le visage et le sol : lumière dorée concentrée, très contrastée
im = m.halo(im, mx + bw * 0.5, my + bh * 0.48, 300, (255, 215, 90), 0.45)
im = m.halo(im, mx + bw * 0.2, my - 60, 330, (255, 190, 60), 0.4)
im = m.faisceau(im, mx + bw * 0.45, my + bh * 0.25, 380, 820, 40, 340, (255, 205, 90), 0.2)

# ---------- faisceau de lumière sur la montre, particules, grain
im = m.faisceau(im, 980, 40, mx + bw * 0.5, my + bh * 0.55, 30, 380, (120, 230, 255), 0.22)
im = m.particules(im, 90, (160, 240, 255), 5, zone=(0, 100, W, 1600), alpha=(60, 190))
im = m.particules(im, 50, (255, 215, 110), 8, zone=(300, 800, W, 1600), alpha=(80, 220))
im = m.vignette(im, 0.65, 0.6, 0.5)
im = m.bruit_film(im, 4.0)

# ---------- texte
im, bb, taille = m.texte_adapte(im, ["CE N'ÉTAIT", "PAS À MOI"], 270, 190, remplissage=(255, 255, 255), contour=(4, 10, 40), epaisseur_contour=0.14, ombre=(0, 0, 20), halo_couleur=(0, 220, 255), degrade=((255, 255, 255), (255, 214, 70)), interligne=0.98)
m.verifier_zone(bb, "texte")
print("texte", bb, taille)
poids = m.exporter(im, "videos/lot5/VIDEO_02_OBJETS/miniature.jpg")
print("poids Mo", round(poids, 2))
