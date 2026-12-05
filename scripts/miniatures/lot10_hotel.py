"""
Miniature lot 10 · VIDEO_A_HOTEL (récit `hotel-chambre31`) — « DEPUIS 30 ANS… ».
100 % local : rendus 3D bruts du moteur (monde conte/hotel) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature hotel-chambre31 scripts/miniatures/lot10_hotel_<nom>.json
  pour <nom> dans : gab   (Gabriel de face, surpris, dans la cabine d'ascenseur, t = 38,5 s, fond vert incrustable),
                    porte (la porte 31 au bout du couloir, lumière sous la porte, t = 60,5 s).
  python3 scripts/miniatures/lot10_hotel.py
Sortie : videos/lot10/VIDEO_A_HOTEL/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, m01, flou, screen, cle_vert, calque, poser, rampe, xx, yy

BRUT = Path("histoires/sorties/hotel-chambre31")
SORTIE = Path("videos/lot10/VIDEO_A_HOTEL/miniature.jpg")
W, H = L.W, L.H
assert "DEPUIS 30 ANS…" == " ".join(["DEPUIS", "30 ANS…"])

JAUNE = (255, 214, 60)
ORANGE = (255, 120, 20)
ROUGE = (200, 20, 30)

# ------------------------------------------------------------ 1. fond : noir bleuté, braise rouge
t_ = yy / H
fond = rampe(t_, [(0.0, (3, 5, 20)), (0.4, (8, 10, 34)), (0.75, (30, 8, 22)), (1.0, (14, 6, 14))])
BX, BY = 790, 1500  # point d'où vient la lumière : le dessous de la porte
fond = screen(fond, (230, 40, 20), np.clip(1 - np.hypot((xx - BX) / 760, (yy - BY) / 900), 0, 1) ** 1.5 * 0.75)
fond = screen(fond, (30, 60, 200), np.clip(1 - np.hypot((xx - 60) / 520, (yy - 700) / 760), 0, 1) ** 1.8 * 0.45)
base = img(fond)

# ------------------------------------------------------------ 2. la porte 31 (rendu 3D), à droite, derrière
porte = L.charger(BRUT / "miniature-brut-porte.png")
SD, PX, PY = 0.92, 805, 760  # échelle, centre de la plaque « 31 » dans la composition
oxd, oyd = PX - 540 * SD, PY - 720 * SD
d = arr(porte)
# étalonnage : bois rouge sombre, murs vert/or écrasés dans le noir bleuté
lum = d.mean(axis=2, keepdims=True)
d = d * 0.78 + lum * 0.22
d = d * np.array([1.05, 0.62, 0.52], np.float32)
d = np.clip((d - 18) * 1.25, 0, 255)
cal_d = calque(d, np.ones((H, W), np.float32))
gd = cal_d.resize((int(W * SD), int(H * SD)), Image.LANCZOS)
masque = np.ones((gd.size[1], gd.size[0]), np.float32)
gx, gy = np.mgrid[0:gd.size[1], 0:gd.size[0]].astype(np.float32)
masque *= np.clip((gx - 40) / 300.0, 0, 1)  # fondu à gauche
masque *= np.clip((gy - 20) / 260.0, 0, 1)  # fondu en haut
gd.putalpha(img(masque * 255).convert("L"))
b2 = base.convert("RGBA")
b2.alpha_composite(gd, (int(oxd), int(oyd)))
base = b2.convert("RGB")

# lumière sous la porte : trait incandescent + nappe sur le sol + halo
yl = int(oyd + 1560 * SD)
xl0, xl1 = int(oxd + 255 * SD), int(oxd + 840 * SD)
b = arr(base)
b = screen(b, (255, 150, 30), np.clip(1 - np.hypot((xx - (xl0 + xl1) / 2) / 520, (yy - yl) / 150), 0, 1) ** 1.3 * 0.95)
b = screen(b, (255, 70, 20), np.clip(1 - np.hypot((xx - (xl0 + xl1) / 2) / 700, (yy - (yl + 90)) / 300), 0, 1) ** 1.6 * 0.7)
base = img(b)
dr = ImageDraw.Draw(base)
dr.rectangle((xl0 + 10, yl - 5, xl1 - 10, yl + 7), fill=(255, 238, 170))
base = base.filter(ImageFilter.GaussianBlur(0.6))
# faisceau montant le long de la porte
b = arr(base)
b = screen(b, (255, 120, 30), np.clip(1 - np.abs(xx - (xl0 + xl1) / 2) / 300, 0, 1) ** 2 * np.clip((yy - 800) / 700, 0, 1) * np.clip((yl + 30 - yy) / 400, 0, 1) * 0.7)
# halo chaud autour de la plaque 31
b = screen(b, (255, 170, 60), np.clip(1 - np.hypot((xx - PX) / 230, (yy - PY) / 150), 0, 1) ** 2 * 0.25)
base = img(b)

# plaque « 31 » nette (recadrée du rendu brut, couleurs d'origine) : le numéro doit se lire immédiatement
plq = porte.crop((440, 648, 660, 792))
plq = plq.resize((int(plq.size[0] * SD * 1.2), int(plq.size[1] * SD * 1.2)), Image.LANCZOS)
halo_p = Image.new("RGBA", (plq.size[0] + 160, plq.size[1] + 160), (0, 0, 0, 0))
ImageDraw.Draw(halo_p).rounded_rectangle((60, 60, halo_p.size[0] - 60, halo_p.size[1] - 60), radius=26, fill=(255, 120, 30, 230))
halo_p = halo_p.filter(ImageFilter.GaussianBlur(34))
b2 = base.convert("RGBA")
b2.alpha_composite(halo_p, (PX - halo_p.size[0] // 2, PY - halo_p.size[1] // 2))
mk = Image.new("L", plq.size, 0)
ImageDraw.Draw(mk).rounded_rectangle((0, 0, plq.size[0] - 1, plq.size[1] - 1), radius=18, fill=255)
plq_rgb = np.clip(arr(plq) * 1.08, 0, 255)
b2.alpha_composite(calque(plq_rgb, m01(mk)), (PX - plq.size[0] // 2, PY - plq.size[1] // 2))
base = b2.convert("RGB")

# ------------------------------------------------------------ 3. Gabriel en très gros plan (rendu 3D, fond vert incrusté)
gab = L.charger(BRUT / "miniature-brut-gab.png")
rgb, al = cle_vert(gab)
SG, GX, GY = 0.68, 432, 850  # échelle, centre x de la tête, haut des cheveux
oxg, oyg = GX - 540 * SG, GY - 465 * SG
# ombre portée (silhouette décalée, floue) puis rim light orange côté porte
bx = np.arange(W, dtype=np.float32)[None, :]
by = np.arange(H, dtype=np.float32)[:, None]
# fondu du buste : dans la composition il doit être éteint à y = 1560
yc = oyg + by * SG
al = al * np.clip((1650 - yc) / 130.0, 0, 1)
sil = img(al * 255).convert("L")
sil_r = sil.resize((int(W * SG), int(H * SG)), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0)
ombre.paste(sil_r, (int(oxg) - 18, int(oyg) + 10))
ombre = flou(ombre, 26)
b = arr(base) * (1 - m01(ombre)[..., None] * 0.65)
base = img(b)
# étalonnage du personnage : côté gauche froid/sombre, côté droit éclairé par la porte
lum = rgb.mean(axis=2, keepdims=True)
cx = (np.arange(W, dtype=np.float32)[None, :, None] - 540) / 540.0
chaud = np.clip(0.5 + 0.5 * cx, 0, 1)
tint = np.array([1.0, 0.92, 0.9], np.float32) * chaud + np.array([0.82, 0.74, 0.8], np.float32) * (1 - chaud)
rgb = rgb * tint * 0.95
cal_g = calque(rgb, al)
base = poser(base, cal_g, SG, oxg, oyg)
# rim light : contour de la silhouette côté droit, orange
sil_big = Image.new("L", (W, H), 0)
sil_big.paste(sil_r, (int(oxg), int(oyg)))
m = m01(sil_big)
dil = m01(flou(img(np.roll(m, 14, axis=1) * 255).convert("L"), 6))
rim = np.clip(dil - m, 0, 1)
rim = np.roll(rim, 0, axis=1)
b = screen(arr(base), (255, 140, 40), rim * 0.0)
# bord éclairé : différence entre silhouette et silhouette décalée vers la gauche
rimg = np.clip(m - np.roll(m, -12, axis=1), 0, 1)
b = screen(b, (255, 150, 50), m01(flou(img(rimg * 255).convert("L"), 3)) * 1.2)
base = img(b)
# ------------------------------------------------------------ 4. ambiance : braises, vignette, grain
base = L.particules(base, n=110, couleur=(255, 150, 60), graine=7, zone=(0, 0, W, 1600), taille=(1.5, 5.0), alpha=(80, 230))
base = L.vignette(base, force=0.55, rayon=0.55, cy=0.5)
base = L.etalonner(base, contraste=1.1, saturation=1.1)

# ------------------------------------------------------------ 5. texte : DEPUIS / 30 ANS…
base, bb1, t1 = L.texte_adapte(base, ["DEPUIS"], 215, 330, marge_texte=6, remplissage=(255, 255, 255), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(255, 40, 20))
base, bb2, t2 = L.texte_adapte(base, ["30 ANS…"], 470, 330, marge_texte=6, degrade=(JAUNE, ORANGE), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(255, 40, 20))
for nom, bb in (("DEPUIS", bb1), ("30 ANS…", bb2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t1 if nom == "DEPUIS" else t2)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
