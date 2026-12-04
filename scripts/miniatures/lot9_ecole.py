"""
Miniature lot 9 · VIDEO_A_ECOLE (récit `ecole-diapason`) — « MA VOIX FAIT TREMBLER ! ».
100 % local : rendus 3D bruts du moteur Remotion/Three.js (monde conte/ecole) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature ecole-diapason scripts/miniatures/lot9_ecole_<nom>.json
  pour <nom> dans : nar2  (le narrateur de face, surpris, t = 47,45 s, fond vert incrustable),
                    diap6 (le Diapason et son écran « 0 » rouge, t = 4,95 s, ciel vert),
                    tour4 (le beffroi et sa cloche qui chante, t = 67,6 s, ciel vert).
  (nar1, diap, diap2-5, tour, tour2, tour3 : essais de cadrage, non utilisés.)
  python3 scripts/miniatures/lot9_ecole.py
Sortie : videos/lot9/VIDEO_A_ECOLE/miniature.jpg (1080×1920).
Composition : nuit bleue, le narrateur en très gros plan (bouche agrandie, il vient de lâcher une note), le beffroi doré qui vibre derrière lui
(images fantômes rouge/cyan), le Diapason et son « 0 » rouge énorme, ondes sonores jaune → rouge qui partent de sa bouche, texte intégré en haut.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/ecole-diapason")
SORTIE = Path("videos/lot9/VIDEO_A_ECOLE/miniature.jpg")
W, H = L.W, L.H
TEXTE = ["MA VOIX", "FAIT", "TREMBLER !"]
assert " ".join(TEXTE) == "MA VOIX FAIT TREMBLER !"

JAUNE = (255, 224, 30)
ORANGE = (255, 130, 20)
ROUGE = (240, 40, 30)
NUIT = (6, 12, 52)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def m01(m):
    return np.asarray(m).astype(np.float32) / 255.0


def screen(base, couleur, a):
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - np.clip(a, 0, 1)[..., None] * c / 255)


def cle_vert(im):
    """(rgb dévert, alpha 0..1) d'un brut sur fond vert."""
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def calque(im_rgb, alpha):
    """Image RGBA à partir d'un rgb float et d'un alpha 0..1."""
    return Image.fromarray(np.dstack([np.clip(im_rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), "RGBA")


def poser(base, cal, S, ox, oy, rot=0.0, pivot=None):
    """Colle le calque `cal` (RGBA, taille brute) à l'échelle S, translation (ox, oy) du coin haut-gauche, rotation rot (deg, sens horaire)."""
    w, h = cal.size
    g = cal.resize((int(w * S), int(h * S)), Image.LANCZOS)
    if rot:
        g = g.rotate(-rot, resample=Image.BICUBIC, expand=True)
    out = base.convert("RGBA")
    out.alpha_composite(g, (int(ox - (g.size[0] - int(w * S)) / 2), int(oy - (g.size[1] - int(h * S)) / 2)))
    return out.convert("RGB")


def rampe(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out


# =============================================================== 1. fond : nuit bleue, lueurs chaudes
t_ = yy / H
fond = rampe(t_, [(0.0, (3, 6, 30)), (0.35, (8, 20, 86)), (0.7, (14, 26, 112)), (1.0, (34, 16, 70))])
b = fond
BX, BY = 820, 925  # centre de la cloche (dans la composition finale)
b = screen(b, (255, 150, 30), np.clip(1 - np.hypot((xx - BX) / 620, (yy - BY) / 520), 0, 1) ** 1.6 * 0.85)
b = screen(b, (255, 60, 20), np.clip(1 - np.hypot((xx - 820) / 520, (yy - 1420) / 380), 0, 1) ** 1.7 * 0.55)
b = screen(b, (60, 90, 255), np.clip(1 - np.hypot((xx - 120) / 500, (yy - 560) / 600), 0, 1) ** 1.8 * 0.40)
base = img(b)

# rayons en éventail depuis la cloche (jaune pâle)
ang = np.arctan2(yy - BY, xx - BX)
ray = (np.sin(ang * 11.0 + 0.4) > 0.25).astype(np.float32)
ray = m01(flou(img(ray * 255), 2.0))
dist = np.hypot(xx - BX, yy - BY)
fen = np.clip(1 - dist / 1500.0, 0, 1) ** 1.2 * np.clip((dist - 120) / 160.0, 0, 1)
b = screen(arr(base), (255, 205, 60), ray * fen * 0.34)
base = img(b)

# =============================================================== 2. le beffroi doré (immense, derrière), images fantômes qui vibrent
tour = Image.open(BRUT / "miniature-brut-tour7.png").convert("RGB")
tr, ta = cle_vert(tour)
ligne = np.arange(ta.shape[0])[:, None]
ta = ta * np.clip((1640 - ligne) / 120.0, 0, 1)  # la façade en bas du brut disparaît (le pied de la tour se fond dans la nuit)
S_T, TX, TY = 0.72, 470, 330
tc = calque(tr, ta)
for dx, dy, col, al in ((-15, 6, (255, 40, 60), 0.50), (15, -6, (40, 220, 255), 0.50)):
    ghost = np.zeros_like(tr)
    ghost[...] = col
    base = poser(base, calque(ghost, ta * al), S_T, TX + dx, TY + dy)
base = poser(base, tc, S_T, TX, TY)
b = arr(base)
b = screen(b, (255, 200, 60), np.clip(1 - np.hypot((xx - BX) / 280, (yy - BY) / 230), 0, 1) ** 1.5 * 0.7)
base = img(b)

vib = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dv = ImageDraw.Draw(vib)
for r, wd, col in ((330, 8, (255, 230, 120)), (410, 6, (255, 180, 60)), (500, 5, (255, 110, 40))):
    dv.ellipse((BX - r, BY - r * 0.82, BX + r, BY + r * 0.82), outline=(*col, 200), width=wd)
vg = vib.filter(ImageFilter.GaussianBlur(7))
base = Image.alpha_composite(Image.alpha_composite(base.convert("RGBA"), vg), vib).convert("RGB")

# =============================================================== 3. le narrateur : très gros plan, bouche agrandie (préparé ici, posé après les ondes et l'écran)
nar = Image.open(BRUT / "miniature-brut-nar5.png").convert("RGB")
nr, na = cle_vert(nar)
SKIN = np.array([179, 153, 115], np.float32)
bouche = Image.new("L", nar.size, 0)
ImageDraw.Draw(bouche).rounded_rectangle((306, 1160, 430, 1296), radius=34, fill=255)  # efface la petite bouche
bm = m01(bouche)[..., None]
nr = nr * (1 - bm) + SKIN * bm
mo = Image.new("RGBA", nar.size, (0, 0, 0, 0))
dm = ImageDraw.Draw(mo)
MX0, MY0, MX1, MY1 = 300, 1150, 440, 1335
dm.rounded_rectangle((MX0, MY0, MX1, MY1), radius=64, fill=(30, 22, 24, 255))
dm.ellipse((MX0 + 26, MY1 - 100, MX1 - 26, MY1 + 24), fill=(215, 60, 70, 255))  # langue
dm.rounded_rectangle((MX0 + 30, MY0 + 5, MX1 - 30, MY0 + 38), radius=10, fill=(250, 245, 235, 255))  # dents
lg, cg = np.arange(na.shape[0])[:, None], np.arange(na.shape[1])[None, :]
na = na * np.clip((1560 - lg) / 200.0, 0, 1) * np.clip((1079 - cg) / 60.0, 0, 1) * np.clip(cg / 40.0, 0, 1) * np.where(lg > 1390, np.clip((cg - 60) / 300.0, 0, 1), 1.0)  # le buste se fond dans la nuit
face = Image.fromarray(np.dstack([nr, na * 255]).astype(np.uint8), "RGBA")
face.alpha_composite(mo)
S_N, NX, NY = 0.78, 20, 470
al = na
contour = np.clip(m01(img(al * 255).filter(ImageFilter.MaxFilter(13))) - al, 0, 1)
cont_c = calque(np.dstack([np.full_like(al, 255), np.full_like(al, 232), np.full_like(al, 140)]), contour * 0.9)

mx_c, my_c = NX + ((MX0 + MX1) / 2) * S_N, NY + ((MY0 + MY1) / 2) * S_N

# ondes sonores qui partent de la bouche (derrière le visage, devant le beffroi)
ondes = Image.new("RGBA", (W, H), (0, 0, 0, 0))
do = ImageDraw.Draw(ondes)
rings = [(130, 26), (215, 24), (310, 22), (420, 20), (550, 18), (700, 16), (870, 14), (1060, 12)]
cols = [JAUNE, JAUNE, (255, 190, 30), ORANGE, (255, 100, 30), ROUGE, ROUGE, ROUGE]
for (r, wd), col in zip(rings, cols):
    do.arc((mx_c - r, my_c - r, mx_c + r, my_c + r), start=-78, end=48, fill=(*col, 255), width=wd)
glow = ondes.filter(ImageFilter.GaussianBlur(14))
bb = base.convert("RGBA")
bb = Image.alpha_composite(bb, glow)
bb = Image.alpha_composite(bb, glow)
bb = Image.alpha_composite(bb, ondes)
base = bb.convert("RGB")

# =============================================================== 4. l'écran du Diapason : « 0 » rouge énorme, fenêtre arrondie en bas à droite
dia = Image.open(BRUT / "miniature-brut-diap7.png").convert("RGB")
cx0, cy0, cx1, cy1 = 0, 330, 1080, 1850
da_ = arr(dia)
rg = np.clip((da_[..., 0] - da_[..., 1] - 70) / 60.0, 0, 1)  # le chiffre rouge de l'écran (saumon) -> rouge vif
da_ = da_ * (1 - rg[..., None]) + rg[..., None] * np.array([255, 40, 28], np.float32)
glow0 = m01(flou(img(rg * 255), 28))
da_ = screen(da_, (255, 30, 20), glow0 * 0.9)
dia_c = img(da_).crop((cx0, cy0, cx1, cy1))
IW, IH = 340, int(340 * (cy1 - cy0) / (cx1 - cx0))
dia_c = dia_c.resize((IW, IH), Image.LANCZOS)
rm = Image.new("L", (IW, IH), 0)
ImageDraw.Draw(rm).rounded_rectangle((0, 0, IW - 1, IH - 1), radius=44, fill=255)
fen_d = Image.new("RGBA", (IW + 80, IH + 80), (0, 0, 0, 0))
fen_d.paste(dia_c, (40, 40), rm)
# cadre orange vif + halo rouge
cadre = Image.new("RGBA", fen_d.size, (0, 0, 0, 0))
ImageDraw.Draw(cadre).rounded_rectangle((40, 40, 40 + IW - 1, 40 + IH - 1), radius=44, outline=(255, 140, 30, 255), width=14)
halo_d = Image.new("RGBA", fen_d.size, (0, 0, 0, 0))
ImageDraw.Draw(halo_d).rounded_rectangle((40, 40, 40 + IW - 1, 40 + IH - 1), radius=44, outline=(255, 50, 30, 255), width=40)
halo_d = halo_d.filter(ImageFilter.GaussianBlur(26))
fen_d = Image.alpha_composite(Image.alpha_composite(halo_d, fen_d), cadre)
DX_, DY_ = 672, 1085
bb = base.convert("RGBA")
rot = fen_d.rotate(-3.0, resample=Image.BICUBIC, expand=True)
bb.alpha_composite(rot, (DX_, DY_))
base = bb.convert("RGB")

# narrateur au premier plan
base = poser(base, cont_c, S_N, NX, NY)
base = poser(base, face, S_N, NX, NY)

# =============================================================== 5. finitions : particules, vignette, étalonnage
base = L.particules(base, n=120, couleur=(255, 220, 90), graine=5, zone=(0, 780, W, 1620), taille=(1.5, 4.6), alpha=(80, 230))
base = L.vignette(base, force=0.55, rayon=0.66, cy=0.5)
base = L.etalonner(base, contraste=1.12, saturation=1.15)

# =============================================================== 6. texte (haut, zone centrale), images fantômes pour la vibration
b = arr(base)
tcx, tcy = 540, 420
a2 = np.arctan2(yy - tcy, xx - tcx)
r2 = (np.sin(a2 * 20.0) > 0.2).astype(np.float32)
fen2 = np.clip(1 - np.hypot((xx - tcx) / 700, (yy - tcy) / 420), 0, 1) ** 1.3
b = screen(b, (255, 190, 40), r2 * fen2 * 0.20)
base = img(b)
kw = dict(contour=(10, 6, 4), epaisseur_contour=0.115, ombre=(0, 0, 0), angle=-3.0)
LIG = [(TEXTE[0], 195, 300, JAUNE, ((255, 240, 80), (255, 170, 20))),
       (TEXTE[1], 392, 270, (255, 255, 255), ((255, 255, 255), (230, 230, 245))),
       (TEXTE[2], 598, 270, JAUNE, ((255, 236, 60), (255, 120, 20)))]
bbs = []
for txt, y, tmax, col, deg in LIG:
    base, bb_, tl = L.texte_adapte(base, [txt], y, tmax, marge_texte=6, remplissage=col, degrade=deg, halo_couleur=(255, 70, 20), **kw)
    L.verifier_zone(bb_, txt)
    bbs.append(bb_)
    print(txt, bb_, tl)
base = L.bruit_film(base, 3.0)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
poids = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", base.size)
