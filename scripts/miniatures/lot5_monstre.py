"""
Miniature 01 « LE MONSTRE » (monstre-porte), v2. Régénération :
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature monstre-porte scripts/miniatures/lot5_monstre_a.json   (Inès, visage terrifié)
  NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature monstre-porte scripts/miniatures/lot5_monstre_e.json   (la visiteuse immense, en pied, vue d'en bas)
  python3 scripts/miniatures/lot5_monstre.py
Sortie : videos/lot5/VIDEO_01_MONSTRE/miniature.jpg
Composition : créature géante en silhouette noire sur fond rouge/orange incandescent, brume ; Inès devant, détourée, contre-jour froid.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/monstre-porte")
SORTIE = Path("videos/lot5/VIDEO_01_MONSTRE/miniature.jpg")
W, H = L.W, L.H
rng = np.random.default_rng(5)

ines = L.charger(BRUT / "miniature-brut-a.png")
monstre = L.charger(BRUT / "miniature-brut-e.png")


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def brume(couleur, alpha, graine, echelle=6, flou_px=60):
    """Nappe de brume : bruit basse fréquence, floue."""
    r = np.random.default_rng(graine)
    n = r.random((H // echelle, W // echelle)).astype(np.float32)
    im = Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(flou_px))
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip((a - 0.35) * 2.2, 0, 1) * alpha
    return a  # (H, W)


def screen_couleur(base_arr, couleur, a):
    c = np.array(couleur, np.float32)
    return 255 - (255 - base_arr) * (1 - (a[..., None] * c / 255))


# ---------------------------------------------------------------- fond : ouverture de porte béante, lueur rouge/orange incandescente
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.hypot((xx - 540) / 760, (yy - 900) / 1150)
glow = np.clip(1 - r, 0, 1) ** 0.9
fond = np.zeros((H, W, 3), np.float32)
fond += glow[..., None] * np.array([255, 135, 30]) * 1.25
fond += (np.clip(1 - r * 0.8, 0, 1) ** 1.3)[..., None] * np.array([190, 14, 8])
fond = np.clip(fond, 0, 255)
# la lueur est plus forte en bas (lumière du porche / de la maison) et rouge sang vers le haut
haut = np.clip(1 - yy / 1100, 0, 1)[..., None]
fond = fond * (0.55 + 0.45 * (1 - haut)) + haut * np.array([70, 4, 4]) * np.clip(1 - r * 0.9, 0, 1)[..., None]
base = Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8))

# montants de la porte, très larges, au bord du cadre : fondus (pas de rectangle net)
cad = np.zeros((H, W), np.float32)
cad += np.clip((150 - xx) / 150, 0, 1) ** 1.2 * 0.95
cad += np.clip((xx - 930) / 150, 0, 1) ** 1.2 * 0.95
cad += np.clip((170 - yy) / 170, 0, 1) ** 1.1 * 0.9
cad = np.clip(cad, 0, 1)
cadI = flou(Image.fromarray((cad * 255).astype(np.uint8)), 22)
arr = np.asarray(base).astype(np.float32) * (1 - np.asarray(cadI).astype(np.float32)[..., None] / 255 * 0.92)
# arête du battant éclairée par la maison (orange), très floue
arete = np.clip(1 - np.abs(xx - 150) / 10, 0, 1) * np.clip((yy - 200) / 300, 0, 1) * np.clip((1700 - yy) / 300, 0, 1)
arr = screen_couleur(arr, (255, 150, 40), np.asarray(flou(Image.fromarray((arete * 255).astype(np.uint8)), 6)).astype(np.float32) / 255 * 0.8)
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

# ---------------------------------------------------------------- la créature : détourée, assombrie en masse noire, légèrement floue (profondeur de champ)
mr = np.asarray(monstre).astype(np.int32)
R, G, B = mr[..., 0], mr[..., 1], mr[..., 2]
cle = ((R - B) > 5) | (mr.min(axis=2) > 95)
cle[:, 1028:] = False
cle[1705:, :] = False
cle[:130, :] = False
cle[600:965, 370:840] = True        # tête (visage sombre sous le chapeau, cheveux gris, cou)
cle[955:1010, 330:860] |= True
mk = Image.fromarray((cle * 255).astype(np.uint8))
mk = mk.filter(ImageFilter.MaxFilter(45)).filter(ImageFilter.MinFilter(45))     # fermeture : remplit le visage sombre
mk = mk.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
mk = flou(mk, 2.5)
# transformation : un peu plus petite, remontée pour que les yeux restent au-dessus de la tête d'Inès
sc, dx, dy = 1.0, 0, -205
def transf(im, fill):
    t = im.resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    c = Image.new(im.mode, (W, H), fill)
    c.paste(t, (int((W - t.size[0]) / 2 + dx), int((770 - 770 * sc) + dy)))
    return c
monstre_t = transf(monstre, (0, 0, 0))
mk_t = transf(mk, 0)
# masse noire : détails à peine visibles, reflets rouges sur les arêtes
ma = np.asarray(monstre_t).astype(np.float32)
lum = ma.mean(axis=2, keepdims=True)
noir = ma * 0.14 + lum * 0.05
noir = noir + np.array([26, 3, 2], np.float32)
sil = Image.fromarray(np.clip(noir, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
# contour incandescent (lumière derrière la créature)
bord = ImageChops.subtract(mk_t.filter(ImageFilter.MaxFilter(15)), mk_t.filter(ImageFilter.MinFilter(5)))
bord = flou(bord, 7)
base = Image.composite(sil, base, mk_t)
arr = np.asarray(base).astype(np.float32)
arr = screen_couleur(arr, (255, 110, 20), np.asarray(bord).astype(np.float32) / 255 * 0.42)
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
# brume rouge devant les jambes, lueur sous les pieds
arr = np.asarray(base).astype(np.float32)
arr = screen_couleur(arr, (230, 40, 15), brume(None or (1, 1, 1), 0.5, 11, 5, 70) * np.clip((yy - 700) / 900, 0, 1))
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

# yeux jaune pâle dans l'ombre du chapeau : nets, avec halo (positions relevées sur le rendu brut puis transformées)
def pt(x, y):
    return (540 + (x - 540) * sc + dx, 770 + (y - 770) * sc + dy)
yeux = [pt(543, 768), pt(663, 776)]
for (ex, ey) in yeux:
    base = L.halo(base, ex, ey, 150, (255, 225, 110), 0.7)
dr = ImageDraw.Draw(base)
for (ex, ey) in yeux:
    dr.ellipse((ex - 27, ey - 17, ex + 27, ey + 17), fill=(255, 246, 175))
    dr.ellipse((ex - 8, ey - 15, ex + 8, ey + 15), fill=(70, 8, 0))

# ---------------------------------------------------------------- Inès : détourée par la couleur, très grand plan, contre-jour froid
S = 1.25
im = ines.resize((int(W * S), int(H * S)), Image.LANCZOS)
hsv = np.asarray(im.convert("HSV")).astype(np.float32)
h_, s_, v_ = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255, hsv[..., 2] / 255
cle = (v_ < 0.16) | ((h_ >= 8) & (h_ <= 36) & (s_ > 0.28) & (v_ > 0.5))
y0 = int(800 * S)
cle[:y0, :] = False
cle[int(780 * S):int(890 * S), int(645 * S):int(705 * S)] = False
cle[int(1805 * S):, int(880 * S):] = False
cle[int(1740 * S):, int(945 * S):] = False                                 # bout de mur sous le menton        # reste de la serrure au-dessus des cheveux
mki = Image.fromarray((cle * 255).astype(np.uint8))
mki = mki.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
mki = flou(mki, 1.2)
ox, oy = -600, -618
im = L.etalonner(im, contraste=1.4, saturation=1.3, luminosite=0.8, gamma=1.15, teinte=(255, 70, 30), force_teinte=0.22)
calque = Image.new("RGB", (W, H), (0, 0, 0))
calque.paste(im, (ox, oy))
masque = Image.new("L", (W, H), 0)
masque.paste(mki, (ox, oy))
# contre-jour froid : liseré bleuté autour de la silhouette d'Inès (côté extérieur / froid), net près du bord, diffus plus loin
ext1 = ImageChops.subtract(masque.filter(ImageFilter.MaxFilter(21)), masque)
ext2 = ImageChops.subtract(masque.filter(ImageFilter.MaxFilter(61)), masque)
arr = np.asarray(base).astype(np.float32)
arr = screen_couleur(arr, (70, 150, 255), np.asarray(flou(ext2, 26)).astype(np.float32) / 255 * 0.4)
arr = screen_couleur(arr, (120, 190, 255), np.asarray(flou(ext1, 5)).astype(np.float32) / 255 * 0.6)
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
base = Image.composite(calque, base, masque)
# liseré froid intérieur, léger, sur le contour des cheveux et de la joue
int_ = ImageChops.subtract(masque, masque.filter(ImageFilter.MinFilter(9)))
arr = np.asarray(base).astype(np.float32)
arr = screen_couleur(arr, (90, 170, 255), np.asarray(flou(int_, 2)).astype(np.float32) / 255 * 0.55)
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
# lumière chaude de la maison sur le visage (de face, côté caméra) et rouge sur la joue gauche
base = L.halo(base, 480, 1350, 330, (255, 120, 30), 0.16)
base = L.halo(base, 110, 1450, 300, (255, 25, 10), 0.28)

# ---------------------------------------------------------------- finitions : fumée, braises, vignette, grain
arr = np.asarray(base).astype(np.float32)
arr = screen_couleur(arr, (200, 50, 25), brume(None or (1, 1, 1), 0.35, 23, 4, 45) * np.clip((yy - 1100) / 500, 0, 1) * 0.8)
base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
base = L.particules(base, n=170, couleur=(255, 140, 50), graine=7, zone=(0, 250, W, 1550), taille=(1.5, 5), alpha=(90, 230))
base = L.vignette(base, 0.45, 0.7, 0.5)
base = L.etalonner(base, contraste=1.12, saturation=1.12)
base, bb, taille = L.texte_adapte(base, ["IL EST", "DEVANT NOUS"], 215, 210, remplissage=(255, 255, 255), degrade=((255, 238, 70), (255, 40, 10)), halo_couleur=(255, 20, 10), contour=(0, 0, 0), epaisseur_contour=0.1, angle=-3, interligne=0.95)
L.verifier_zone(bb, "texte")
base = L.bruit_film(base, 6.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("texte", bb, "taille", taille, "| poids", round(mo, 2), "Mo ->", SORTIE)
