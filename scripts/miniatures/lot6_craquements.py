"""
Miniature lot 6 · VIDEO_03_CRAQUEMENTS (récit `statue-craque`) — « ELLE A APPRIS À BOUGER ».
Régénération des bruts 3D (un seul rendu à la fois, `flock`) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature statue-craque scripts/miniatures/lot6_craquements_statue.json   (statue + main aux doigts qui se plient, t = 52,54 s)
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature statue-craque scripts/miniatures/lot6_craquements_theo.json     (Théo, visage terrifié, trois quarts)
  python3 scripts/miniatures/lot6_craquements.py
Sortie : videos/lot6/VIDEO_03_CRAQUEMENTS/miniature.jpg (1080x1920).
Composition : la chambre de Théo, la statue de pierre immense (étalonnée en pierre grise / braises / noir), fissures lumineuses
et main levée (centrale) ; Théo détouré par la couleur au premier plan à gauche, éclairé de côté par la lueur de la main.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/statue-craque")
SORTIE = Path("videos/lot6/VIDEO_03_CRAQUEMENTS/miniature.jpg")
W, H = L.W, L.H
TEXTE = ["ELLE A APPRIS", "À BOUGER"]  # " ".join(TEXTE) == "ELLE A APPRIS À BOUGER"
assert " ".join(TEXTE) == "ELLE A APPRIS À BOUGER"
rng = np.random.default_rng(66)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def screen(base, couleur, a):
    """Éclaircit `base` (float HxWx3) avec `couleur` pondérée par le masque `a` (HxW, 0..1)."""
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - a[..., None] * c / 255)


def rampe(l, stops):
    """Dégradé de couleurs sur la luminance l (0..1)."""
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out


# =============================================================== 1. la statue et la chambre (brut 3D, étalonné)
brut = L.charger(BRUT / "miniature-brut-statue.png")
# léger agrandissement centré sur la main : la statue domine le cadre, la main reste dans les marges
Z, PX, PY = 1.12, 700, 1100
brut = brut.transform((W, H), Image.AFFINE, (1 / Z, 0, PX - PX / Z, 0, 1 / Z, PY - PY / Z), resample=Image.BICUBIC)


def zoom_pt(x, y):
    return (PX + (x - PX) * Z, PY + (y - PY) * Z)


a = arr(brut) / 255.0
lum = (0.3 * a[..., 0] + 0.55 * a[..., 1] + 0.15 * a[..., 2])
bleu_sol = np.clip((a[..., 2] - a[..., 0] - 0.35) * 4, 0, 1)  # couverture bleue en bas
lum = lum * (1 - 0.35 * bleu_sol)
# pierre : gris chaud + dégradé braise selon la luminance
ramp = rampe(np.clip(lum, 0, 1) ** 1.25, [(0.0, (3, 1, 2)), (0.22, (44, 12, 11)), (0.42, (112, 44, 32)), (0.60, (176, 98, 70)), (0.80, (226, 160, 118)), (1.0, (255, 226, 190))])
gris = np.stack([lum * 255 * 1.0, lum * 255 * 0.92, lum * 255 * 0.88], axis=-1) ** 1.0
fond = 0.38 * ramp + 0.62 * gris * 1.12
# vide noir de la pièce (mur sud absent) : quasi noir rouge
vide = np.clip(1 - lum / 0.2, 0, 1) * (a[..., 2] < 0.2).astype(np.float32)
fond = fond * (1 - 0.8 * vide[..., None])
# éclairage : pas de lumière lointaine, tout tombe dans le noir sauf autour de la statue et de la main
cx, cy = zoom_pt(450, 1000)
r = np.hypot((xx - cx) / 700, (yy - cy) / 980)
spot = np.clip(1.05 - r, 0, 1) ** 0.85
fond = fond * (0.16 + 0.95 * spot[..., None])
# plafond et poutres : sombres, rouge sang
plafond = np.clip((620 - yy) / 620, 0, 1) ** 1.2
fond = fond * (1 - 0.55 * plafond[..., None])
fond += plafond[..., None] * np.array([34, 3, 2], np.float32) * (np.clip(1 - np.hypot((xx - 430) / 800, (yy - 300) / 520), 0, 1) ** 1.2)[..., None]
# couloir pâle derrière la statue (contre-jour) : lueur orange incandescente à gauche
glow_couloir = np.clip(1 - np.hypot((xx - 30) / 380, (yy - 1000) / 520), 0, 1) ** 1.5
fond = screen(fond, (255, 120, 30), glow_couloir * 0.55)
# lueur rouge sang dans le vide à droite, derrière la main
mx, my = zoom_pt(870, 1150)
glow_main = np.clip(1 - np.hypot((xx - mx) / 520, (yy - my) / 430), 0, 1) ** 1.6
fond = screen(fond, (255, 60, 12), glow_main * 0.75)
fond = np.clip(fond, 0, 255)
base = L.etalonner(img(fond), contraste=1.28, saturation=1.0, gamma=1.0)

def poly_masque(pts):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon([zoom_pt(*p) for p in pts], fill=255)
    return m


# ---- la main : éclaircie (pierre claire qui ressort sur la lueur), reflet orange sur les arêtes ; liseré de lumière sur la silhouette
m_main = flou(poly_masque([(655, 1085), (910, 1080), (968, 1190), (805, 1250), (655, 1268)]), 6)
mm_ = np.asarray(m_main).astype(np.float32)[..., None] / 255
fond_a = arr(base)
brut_a = arr(brut)
lum_b = (brut_a.mean(axis=2, keepdims=True) / 255.0)
pierre_claire = np.concatenate([lum_b * 255 * 1.12, lum_b * 255 * 0.86, lum_b * 255 * 0.66], axis=2)
fond_a = fond_a * (1 - 0.9 * mm_) + np.minimum(255, pierre_claire * 1.45) * 0.9 * mm_
base = img(fond_a)
sil = np.clip(np.asarray(flou(img(vide * 255), 3)).astype(np.float32) / 255 - 0.0, 0, 1)
bord = np.asarray(flou(ImageChops.subtract(img(vide * 255).filter(ImageFilter.MaxFilter(15)), img(vide * 255).filter(ImageFilter.MinFilter(3))), 5)).astype(np.float32) / 255
fond_a = screen(arr(base), (255, 120, 40), bord * (1 - vide) * 0.55 * np.clip((xx - 450) / 400, 0, 1))
base = img(fond_a)

# ---- fissures lumineuses (marche aléatoire dans les zones de pierre)
polys_brut = {
    "chapeau": [(300, 555), (540, 575), (545, 640), (300, 625)],
    "tete": [(305, 660), (527, 668), (527, 866), (335, 866)],
    "torse": [(250, 900), (722, 905), (722, 965), (620, 970), (620, 1230), (250, 1236)],
    "bras_d": [(620, 965), (745, 965), (762, 1100), (655, 1245), (620, 1230)],
    "bras_g": [(62, 955), (236, 962), (205, 1480), (40, 1470)],
    "bassin": [(190, 1240), (615, 1248), (632, 1450), (190, 1500)],
    "main": [(670, 1090), (905, 1086), (962, 1190), (800, 1245), (668, 1262)],
}


def fissure(d, x, y, ang, n, pas, jit, larg, branches=0.35, profondeur=0):
    pts = [(x, y)]
    for _ in range(n):
        ang += rng.normal(0, jit)
        x += math.cos(ang) * pas * rng.uniform(0.6, 1.3)
        y += math.sin(ang) * pas * rng.uniform(0.6, 1.3)
        pts.append((x, y))
        if profondeur < 2 and rng.random() < branches:
            fissure(d, x, y, ang + rng.choice([-1, 1]) * rng.uniform(0.5, 1.1), max(2, n // 2), pas * 0.8, jit * 1.2, max(2, larg - 1), branches * 0.5, profondeur + 1)
    d.line(pts, fill=255, width=larg, joint="curve")


def calque_fissures(specs):
    """specs : liste (zone, x, y, angle, n, pas, jit, largeur) en coordonnées du brut ; retourne un masque L net, borné à la zone."""
    out = Image.new("L", (W, H), 0)
    for zone, x, y, ang, n, pas, jit, larg in specs:
        c = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(c)
        px, py = zoom_pt(x, y)
        fissure(d, px, py, ang, n, pas * Z, jit, larg)
        c = ImageChops.multiply(c, poly_masque(polys_brut[zone]))
        out = ImageChops.lighter(out, c)
    return out


specs = [
    ("tete", 505, 690, 1.9, 7, 20, 0.5, 4), ("tete", 330, 800, -1.2, 5, 17, 0.5, 4), ("tete", 440, 850, -0.4, 3, 14, 0.7, 3),
    ("chapeau", 520, 585, 1.9, 4, 13, 0.6, 4),
    ("torse", 330, 930, 1.45, 11, 26, 0.45, 5), ("torse", 560, 1000, 1.7, 9, 26, 0.5, 5), ("torse", 470, 1190, -2.0, 6, 24, 0.5, 4), ("torse", 290, 1090, 0.4, 5, 24, 0.6, 4),
    ("bras_d", 700, 975, 1.5, 8, 26, 0.4, 5), ("bras_d", 740, 1090, 2.4, 3, 18, 0.6, 3),
    ("bras_g", 120, 970, 1.5, 9, 30, 0.35, 5), ("bras_g", 190, 1200, 1.8, 7, 28, 0.4, 4),
    ("bassin", 300, 1255, 1.5, 7, 25, 0.5, 4), ("bassin", 560, 1260, 1.6, 6, 26, 0.5, 4),
    ("main", 735, 1125, 0.15, 4, 22, 0.4, 5), ("main", 800, 1225, -0.6, 3, 20, 0.5, 4), ("main", 905, 1100, 1.3, 3, 15, 0.5, 4),
]
fis = calque_fissures(specs)
fis_halo = flou(fis, 14)
fis_med = flou(fis, 4)
fis_core = fis.filter(ImageFilter.MaxFilter(1)) if False else fis
f_arr = arr(base)
f_arr = screen(f_arr, (255, 40, 8), np.asarray(fis_halo).astype(np.float32) / 255 * 1.9)
f_arr = screen(f_arr, (255, 130, 20), np.asarray(fis_med).astype(np.float32) / 255 * 1.5)
f_arr = screen(f_arr, (255, 235, 150), np.asarray(fis_core).astype(np.float32) / 255 * 0.95)
base = img(f_arr)

# ---- yeux incandescents + halo (la lueur éclaire le visage de pierre)
ex = [zoom_pt(395, 750), zoom_pt(470, 755)]
for (x, y) in ex:
    base = L.halo(base, x, y, 190, (255, 110, 25), 0.85)
dr = ImageDraw.Draw(base)
for (x, y) in ex:
    dr.rectangle((x - 25, y - 12, x + 25, y + 12), fill=(255, 238, 170))
# éclair blanc d'origine sur la main : réchauffé en braise blanche
hx, hy = zoom_pt(870, 1145)
base = L.halo(base, hx, hy, 300, (255, 120, 20), 0.9)
base = L.halo(base, hx, hy, 130, (255, 220, 140), 0.7)
mm = arr(base)
vif = np.clip((np.asarray(brut).astype(np.float32).min(axis=2) - 200) / 40, 0, 1)
mm = screen(mm, (255, 190, 90), np.asarray(flou(img(vif * 255), 2)).astype(np.float32) / 255 * 1.0)
base = img(mm)

# =============================================================== 2. Théo : détourage par la couleur sur le brut, trois quarts
theo = L.charger(BRUT / "miniature-brut-theo.png")
t = arr(theo)
R, G, B = t[..., 0], t[..., 1], t[..., 2]
cheveux = (R < 63) & (G < 46) & (B < 36)
peau = (R > 150) & (R > B + 12) & (G > 130)
blanc_yeux = (R > 215) & (G > 215) & (B > 205)
trait_noir = (R < 40) & (G < 40) & (B < 48)
pull = ((B - R) > 55) & (B > 150) & (R < 200)
pull |= ((B - R) > 90) & (B > 110)
cle = cheveux | peau | blanc_yeux | trait_noir | pull
# coupe nette au-dessus du drap (bord haut du drap blanc) : ligne de (0, 1440) à (1080, 1280)
ligne_drap = 1440 - (xx / W) * 160
cle &= yy < (ligne_drap - 4)
m = Image.fromarray((cle * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))        # fermeture : yeux, bouche, sourcils
m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))        # ouverture : miettes de fond
# on ne garde que la composante de Théo (remplissage depuis le visage), puis on bouche les trous
m = m.point(lambda v: 255 if v > 127 else 0)
ImageDraw.floodfill(m, (650, 1000), 128)
m = m.point(lambda v: 255 if v == 128 else 0)
inv = ImageChops.invert(m)
ImageDraw.floodfill(inv, (2, 2), 0)
m = ImageChops.lighter(m, inv)
mm = np.asarray(m) > 127
m = Image.fromarray((mm * 255).astype(np.uint8))
m = flou(m, 1.2)
# fondu vers le noir sur le bas (le pull se perd dans l'ombre du drap)
fade_bas = np.clip((ligne_drap - yy) / 150, 0, 1)
m = ImageChops.multiply(m, img(fade_bas * 255))

S, TX, TY = 0.92, 92 - 230 * 0.92, 1010 - 540 * 0.92


def pose(im, fill, mode=Image.BICUBIC):
    return im.transform((W, H), Image.AFFINE, (1 / S, 0, -TX / S, 0, 1 / S, -TY / S), resample=mode, fillcolor=fill)


theo_t = pose(theo, (0, 0, 0))
m_t = pose(m, 0)
# lumière : lueur orange de la main à droite sur la face, rouge sang sur le côté gauche, très contrasté
x_g, x_d = 92 + 20, 92 + 640 * S * 0.98
face = np.clip((xx - (x_g + 150)) / 360, 0, 1)                      # 0 = côté tête sombre, 1 = face éclairée
lum_t = arr(theo_t)
grade = lum_t * 1.0
front = np.clip((lum_t[..., 0] - 168) / 14, 0, 1)
facette = 0.55 + 0.75 * np.clip((xx - 250) / 420, 0, 1)
grade = grade * (0.30 + 0.95 * face[..., None]) * np.array([1.18, 0.82, 0.62], np.float32)
grade = grade * (1 - front[..., None] * (1 - facette[..., None]))
# le bleu du pull garde un peu de froid (identité) mais vire au pourpre
pull_m = np.clip(((lum_t[..., 2] - lum_t[..., 0]) - 40) / 80, 0, 1)
grade = grade * (1 - 0.35 * pull_m[..., None]) + pull_m[..., None] * lum_t * np.array([0.62, 0.24, 0.5], np.float32) * (0.4 + 0.7 * face[..., None])
yeux_t = pose(Image.fromarray((blanc_yeux * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)), 0)
ye = (np.asarray(flou(yeux_t, 1.0)).astype(np.float32) / 255)[..., None]
cheveux_t = (np.asarray(flou(pose(Image.fromarray((cheveux * 255).astype(np.uint8)), 0), 1.5)).astype(np.float32) / 255)[..., None]
grade = grade * (1 + 0.6 * cheveux_t * (0.5 + 0.9 * np.clip((xx - 200) / 500, 0, 1)[..., None]))
grade = grade * (1 - ye) + ye * np.array([255, 238, 214], np.float32)
theo_g = img(np.clip(grade, 0, 255))
# liseré de lueur sur les contours
mt = m_t
ext = ImageChops.subtract(mt.filter(ImageFilter.MaxFilter(25)), mt.filter(ImageFilter.MinFilter(3)))
inte = ImageChops.subtract(mt, mt.filter(ImageFilter.MinFilter(13)))
# ombre portée sombre autour de Théo (détache du fond)
sombre = flou(mt.filter(ImageFilter.MaxFilter(31)), 40)
b = arr(base)
b = b * (1 - 0.62 * np.asarray(sombre).astype(np.float32)[..., None] / 255)
# halo chaud derrière la tête, côté statue
b = screen(b, (255, 90, 20), np.asarray(flou(ext, 18)).astype(np.float32) / 255 * (0.25 + 0.5 * np.clip((xx - 300) / 500, 0, 1)))
base = img(b)
base = Image.composite(theo_g, base, mt)
b = arr(base)
b = screen(b, (255, 150, 60), np.asarray(flou(inte, 3)).astype(np.float32) / 255 * np.clip((xx - 250) / 350, 0, 1) * 0.55)
b = screen(b, (255, 40, 10), np.asarray(flou(inte, 4)).astype(np.float32) / 255 * np.clip((350 - xx) / 300, 0, 1) * 0.45)
base = img(b)

# =============================================================== 3. ambiance : braises, poussière de pierre, lueur, vignette
# bas de l'image : noir profond (le drap et le sol se perdent)
b = arr(base)
bas = np.clip((yy - 1480) / 380, 0, 1) ** 1.3
b = b * (1 - 0.82 * bas[..., None])
base = img(b)
# poussière de pierre : grains clairs / gris chaud, plus gros au premier plan
base = L.particules(base, n=300, couleur=(214, 190, 170), graine=11, zone=(0, 380, W, 1560), taille=(1.0, 3.0), alpha=(40, 170))
base = L.particules(base, n=70, couleur=(255, 170, 110), graine=17, zone=(480, 850, W, 1500), taille=(1.5, 4.5), alpha=(90, 230))
base = L.particules(base, n=26, couleur=(190, 150, 130), graine=23, zone=(0, 500, W, 1600), taille=(5.0, 11.0), alpha=(25, 70))
# vignette rouge sang
b = arr(base)
r2 = np.hypot((xx - 540) / 700, (yy - 900) / 1250)
vg = np.clip((r2 - 0.5) / 0.75, 0, 1) ** 1.5
b = b * (1 - 0.55 * vg[..., None])
b = screen(b, (110, 6, 4), vg * 0.22)
base = img(b)
base = L.etalonner(base, contraste=1.14, saturation=1.08, luminosite=1.04)

# =============================================================== 4. texte
base, bb1, t1 = L.texte_adapte(base, [TEXTE[0]], 150, 118, remplissage=(255, 255, 255), degrade=((255, 250, 225), (255, 196, 110)), halo_couleur=(255, 30, 10), contour=(14, 0, 0), epaisseur_contour=0.11, angle=-2.2, ombre_decalage=(8, 12))
base, bb2, t2 = L.texte_adapte(base, [TEXTE[1]], 330, 210, remplissage=(255, 255, 255), degrade=((255, 246, 92), (255, 52, 8)), halo_couleur=(255, 20, 10), contour=(14, 0, 0), epaisseur_contour=0.1, angle=-2.2, ombre_decalage=(10, 14))
L.verifier_zone(bb1, "texte 1")
L.verifier_zone(bb2, "texte 2")
base = L.bruit_film(base, 5.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("texte", TEXTE, bb1, t1, bb2, t2, "| poids", round(mo, 2), "Mo ->", SORTIE)
