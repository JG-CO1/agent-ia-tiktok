"""
Miniature « LES MASQUES » (lot 5, vidéo 03) — régénérable.
Rendus 3D bruts (moteur du projet, `histoire.ts miniature masques <cam>.json`, t = 35 s : les 15 masques du cercle tournés vers Noé) :
  a = gros plan du masque nacré qui se tord (fond vert incrustable), c et d = passants masqués derrière (fond d'arrière-plan).
Usage : python3 scripts/miniatures/lot5_masques.py
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
from miniature_lib import (BAS_INTERDIT, H, W, bruit_film, charger, etalonner, exporter, faisceau, halo, particules, texte_adapte, verifier_zone, vignette)

BRUT = Path("histoires/sorties/masques")
SORTIE = Path("videos/lot5/VIDEO_03_MASQUES/miniature.jpg")
TEXTE = ["ILS", "SOURIAIENT", "TOUS"]

# ------------------------------------------------------------------ arrière-plan : la rue pastel passée en nuit violette, floue
C = charger(BRUT / "miniature-brut-c.png")
D = charger(BRUT / "miniature-brut-d.png")
bg = Image.new("RGB", (W, H))
bg.paste(D, (-300, 0))
m = np.zeros((H, W), np.float32)
m[:, 480:] = 1
m = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(70))
bg = Image.composite(C, bg, m)
bg = etalonner(bg, contraste=1.3, saturation=0.95, luminosite=0.85, gamma=1.0, teinte=(130, 50, 210), force_teinte=0.55)
bg = bg.filter(ImageFilter.GaussianBlur(5))
bg = halo(bg, 540, 980, 560, (255, 0, 190), 0.55)
bg = halo(bg, 150, 1090, 260, (255, 40, 200), 0.5)
bg = halo(bg, 940, 1000, 260, (255, 40, 200), 0.5)
bg = faisceau(bg, 80, -40, 620, 1100, 30, 420, (190, 120, 255), 0.22)
bg = vignette(bg, force=0.8, rayon=0.35, cy=0.52)

# ------------------------------------------------------------------ figurants masqués derrière (découpés dans les rendus 3D, tous face caméra)
def figurant(src, centre, cible, echelle, flou, force=0.55):
    """Découpe un personnage (tête + buste) du rendu `src`, le réduit, le teinte violet, le floute et le colle à `cible`."""
    cw, ch = 380, 760
    x0, y0 = int(centre[0] - cw / 2), int(centre[1] - 330)
    boite = (x0, y0, x0 + cw, y0 + ch)
    img = src.crop(boite)
    al = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(al).rounded_rectangle((20, 10, cw - 20, ch - 120), 40, fill=255)
    al = al.filter(ImageFilter.GaussianBlur(14))
    img = etalonner(img, 1.2, 1.0, 0.8, teinte=(150, 70, 240), force_teinte=force).filter(ImageFilter.GaussianBlur(flou))
    nw, nh = int(cw * echelle), int(ch * echelle)
    img, al = img.resize((nw, nh), Image.LANCZOS), al.resize((nw, nh), Image.LANCZOS)
    px, py = int(cible[0] - nw / 2), int(cible[1] - 330 * echelle)
    cal = Image.new("RGB", (W, H))
    cal.paste(img, (px, py))
    mk = Image.new("L", (W, H), 0)
    mk.paste(al, (px, py))
    return cal, mk
bg_base = bg
for src, cen, cib, ech, fl in [
    (C, (400, 1090), (930, 840), 0.62, 4),
    (D, (900, 1150), (130, 830), 0.62, 4),
    (D, (450, 1100), (60, 1010), 0.85, 3),
    (C, (940, 1100), (1030, 1020), 0.9, 3),
]:
    cal, mk = figurant(src, cen, cib, ech, fl)
    bg = Image.composite(cal, bg, mk)
    bg = halo(bg, cib[0], cib[1] - 80, 150 * ech + 40, (255, 40, 200), 0.3)
bg = vignette(bg, force=0.55, rayon=0.4, cy=0.52)

# ------------------------------------------------------------------ premier plan : masque nacré (incrustation du fond vert)
a = np.asarray(Image.open(BRUT / "miniature-brut-a.png").convert("RGB")).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
alpha = 1 - vert
g2 = np.minimum(g, np.maximum(r, b) + 6)
a[..., 1] = np.where(vert > 0, g2, g)
fg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
al = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
# étalonnage : peau/cheveux/pull passés au violet nuit, porcelaine gardée blanc froid
blanc = np.clip((np.minimum(np.minimum(a[..., 0], a[..., 1]), a[..., 2]) - 150) / 60, 0, 1)
blanc = Image.fromarray((blanc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
sombre = etalonner(fg, contraste=1.25, saturation=0.9, luminosite=0.42, teinte=(130, 60, 255), force_teinte=0.95)
froid = etalonner(fg, contraste=1.25, saturation=0.5, luminosite=1.08, teinte=(225, 232, 255), force_teinte=0.5)
fg = Image.composite(froid, sombre, blanc)
S = 0.8
CX, CY = 570, 865  # centre du masque dans le brut
TX, TY = 535, 1135
nw = int(W * S)
fg_s = fg.resize((nw, int(H * S)), Image.LANCZOS)
al_s = al.resize((nw, int(H * S)), Image.LANCZOS)
ox, oy = int(TX - CX * S), int(TY - CY * S)
# le corps s'enfonce dans le noir
grad = np.ones((fg_s.size[1], fg_s.size[0]), np.float32)
yy = np.arange(fg_s.size[1])[:, None] + oy
grad = np.clip(1 - (yy - 1380) / 230, 0, 1) * np.ones((1, fg_s.size[0]), np.float32)
al_s = Image.fromarray((np.asarray(al_s).astype(np.float32) * grad).astype(np.uint8))

im = bg.copy()
# lueur magenta derrière le sujet, puis détourage
im = halo(im, 545, 1000, 470, (255, 30, 200), 0.6)
calque = Image.new("RGB", (W, H))
calque.paste(fg_s, (ox, oy))
masque = Image.new("L", (W, H), 0)
masque.paste(al_s, (ox, oy))
# liseré lumineux magenta autour du contour (lumière de contre-jour)
liser = masque.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(9))
im = Image.composite(Image.new("RGB", (W, H), (255, 40, 210)), im, Image.fromarray((np.asarray(liser) * 0.55).astype(np.uint8)))
im = Image.composite(calque, im, masque)

# ------------------------------------------------------------------ déformation : fissures lumineuses, coin de bouche étiré, larme
def pos(x, y):
    """Coordonnées du brut -> coordonnées de la miniature."""
    return (ox + x * S, oy + y * S)

# efface l'ancien sourire : la porcelaine lisse située juste en dessous est recopiée par-dessus
efface = [pos(*q) for q in [(372, 1002), (470, 1002), (600, 962), (720, 902), (818, 846)]]
pm = Image.new("L", (W, H), 0)
ImageDraw.Draw(pm).line(efface, fill=255, width=40, joint="curve")
pm = pm.filter(ImageFilter.GaussianBlur(7))
decale = Image.new("RGB", (W, H))
decale.paste(im.crop((0, 120, W, H)), (0, 0))
im = Image.composite(decale, im, pm)
rnd = random.Random(11)
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dg = ImageDraw.Draw(glow)
def fissure(pts, ep=4):
    p = [pos(*q) for q in pts]
    dg.line(p, fill=(255, 40, 200, 230), width=ep + 8, joint="curve")
    dg.line(p, fill=(30, 0, 50, 255), width=ep, joint="curve")
for pts in [
    [(520, 500), (560, 590), (525, 665), (570, 735)],
    [(840, 500), (800, 570), (835, 640), (790, 720)],
    [(300, 640), (350, 700), (335, 770), (385, 830)],
    [(640, 880), (610, 940), (645, 1000), (620, 1060)],
    [(250, 900), (310, 930), (330, 990)],
]:
    fissure(pts)
# sourire repeint, étiré jusqu'à la joue (les coins de la bouche sont tirés vers le haut, un côté plus que l'autre)
bouche = [pos(*q) for q in [(385, 1010), (470, 1040), (600, 1030), (730, 975), (820, 890), (880, 790), (890, 730)]]
dg.line(bouche, fill=(255, 30, 120, 90), width=34, joint="curve")
dg.line(bouche, fill=(225, 25, 85, 255), width=20, joint="curve")
dg.line([(x, y - 4) for x, y in bouche], fill=(255, 120, 170, 150), width=5, joint="curve")
dg.line([pos(385, 1010), pos(360, 1040), pos(356, 1075)], fill=(225, 25, 85, 255), width=15, joint="curve")
glow = glow.filter(ImageFilter.GaussianBlur(0.6))
im = Image.alpha_composite(im.convert("RGBA"), glow).convert("RGB")
# larme qui perle sous l'œil gauche
lx, ly = pos(360, 845)
tear = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dt = ImageDraw.Draw(tear)
dt.line([(lx, ly - 40), (lx - 2, ly + 70)], fill=(150, 215, 255, 190), width=20)
dt.ellipse((lx - 25, ly + 55, lx + 25, ly + 125), fill=(170, 225, 255, 245))
dt.ellipse((lx - 13, ly + 66, lx - 3, ly + 86), fill=(255, 255, 255, 255))
tear = tear.filter(ImageFilter.GaussianBlur(0.8))
im = Image.alpha_composite(im.convert("RGBA"), tear).convert("RGB")
im = halo(im, lx, ly + 90, 90, (150, 215, 255), 0.5)

# ------------------------------------------------------------------ lumière, particules, grain
im = halo(im, 470, 960, 360, (235, 240, 255), 0.22)
bas = np.clip(1 - (np.arange(H)[:, None] - 1430) / 260, 0, 1)
im = Image.fromarray((np.asarray(im).astype(np.float32) * (0.15 + 0.85 * bas[..., None])).astype(np.uint8))
im = particules(im, n=150, couleur=(255, 120, 230), graine=7, zone=(0, 0, W, int(H * 0.84)), taille=(1.5, 6), alpha=(70, 200))
im = vignette(im, force=0.55, rayon=0.55, cy=0.5)
im = bruit_film(im, 5)

# ------------------------------------------------------------------ texte
im, bb2, t2 = texte_adapte(im, ["SOURIAIENT"], 330, 190, remplissage=(246, 249, 255), contour=(28, 0, 62), epaisseur_contour=0.13, ombre=(10, 0, 30), halo_couleur=(255, 0, 200))
im, bb1, t1 = texte_adapte(im, ["ILS"], 175, 150, remplissage=(246, 249, 255), contour=(28, 0, 62), epaisseur_contour=0.13, ombre=(10, 0, 30), halo_couleur=(255, 0, 200))
im, bb3, t3 = texte_adapte(im, ["TOUS"], 485, 150, remplissage=(246, 249, 255), contour=(28, 0, 62), epaisseur_contour=0.13, ombre=(10, 0, 30), halo_couleur=(255, 0, 200))
for nom, bb in (("ILS", bb1), ("SOURIAIENT", bb2), ("TOUS", bb3)):
    verifier_zone(bb, nom)
    print(nom, bb)
poids = exporter(im, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", im.size)
