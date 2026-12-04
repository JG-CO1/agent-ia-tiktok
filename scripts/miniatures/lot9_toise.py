"""
Miniature lot 9 · VIDEO_B_REGLE1 (récit `regle-toise`) — « IL NE ME RESTE QU'1 CM ! ».
100 % local : rendus 3D bruts du moteur Remotion/Three.js (monde conte/toise) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-toise scripts/miniatures/lot9_toise_<nom>.json
  pour <nom> dans : fils2 (le fils, de face, paniqué : yeux écarquillés, t = 5,0 s, ciel vert),
                    mere2 (la mère, de face, sourire en coin, t = 5,0 s, ciel vert).
  (fils, mere, talons, talons2, talons3, colonne : essais de cadrage, non utilisés.)
  python3 scripts/miniatures/lot9_toise.py
Sortie : videos/lot9/VIDEO_B_REGLE1/miniature.jpg (1080×1920).
Composition : violet électrique / cyan / rose ; le fils (panique) et la mère (regard sournois, sourcils en V, sourire en coin) de part et d'autre d'une
grande toise graduée ; le curseur cyan du fils est à 1 cm sous le curseur rose de la mère (loupe jaune « 1 CM ») ; une bulle de zoom montre les
talons-plateformes de la mère (la triche) ; texte intégré en haut.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/regle-toise")
SORTIE = Path("videos/lot9/VIDEO_B_REGLE1/miniature.jpg")
W, H = L.W, L.H
TEXTE = ["IL NE ME", "RESTE", "QU'1 CM !"]
assert " ".join(TEXTE) == "IL NE ME RESTE QU'1 CM !"

VIOLET = (120, 40, 255)
CYAN = (40, 230, 255)
ROSE = (255, 50, 170)
JAUNE = (255, 224, 30)
NUIT = (14, 4, 50)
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


def rampe(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out


def cle_vert(im):
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def calque(rgb, alpha):
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), "RGBA")


def poser(base, cal, S, ox, oy):
    w, h = cal.size
    g = cal.resize((int(w * S), int(h * S)), Image.LANCZOS)
    out = base.convert("RGBA")
    out.alpha_composite(g, (int(ox), int(oy)))
    return out.convert("RGB")


def composante(mask, seed):
    m = Image.fromarray(((mask > 0.5) * 255).astype(np.uint8)).copy()
    ImageDraw.floodfill(m, seed, 128)
    return (np.asarray(m) == 128).astype(np.float32)


def glow_add(base, cal_rgba, rayon, fois=2):
    g = cal_rgba.filter(ImageFilter.GaussianBlur(rayon))
    bb = base.convert("RGBA")
    for _ in range(fois):
        bb = Image.alpha_composite(bb, g)
    return Image.alpha_composite(bb, cal_rgba).convert("RGB")


# =============================================================== 0. personnages : détourage (ciel vert + curseur de bois de la Toise au-dessus de la tête)
def preparer(nom, slab, y_max_slab, seed, comble=None):
    im = Image.open(BRUT / f"miniature-brut-{nom}.png").convert("RGB")
    rgb, al = cle_vert(im)
    a = arr(im)
    d = np.abs(a - np.array(slab, np.float32)).max(axis=2)
    teinte_slab = (d < 26) & (np.arange(H)[:, None] < y_max_slab)
    rim = (a[..., 0] > 190) & (a[..., 1] > 120) & (a[..., 1] < 200) & (a[..., 2] < 90) & (np.arange(H)[:, None] < y_max_slab)
    retire = (teinte_slab | rim).astype(np.float32)
    retire = m01(img(retire * 255).filter(ImageFilter.MaxFilter(5)))
    al = al * (1 - retire)
    if comble is not None:  # on recolle le chignon de la mère à ses cheveux (le curseur le masquait)
        (x0, y0, x1, y1), col = comble
        rgb[y0:y1, x0:x1] = col
        al[y0:y1, x0:x1] = 1.0
    comp = composante(al, seed)
    al = al * m01(img(comp * 255).filter(ImageFilter.MaxFilter(3)))
    return rgb, al


fils_rgb, fils_al = preparer("fils2", (107, 66, 34), 700, (500, 1000))
mere_rgb, mere_al = preparer("mere2", (120, 77, 42), 760, (520, 1200), comble=((440, 540, 700, 720), (156, 99, 57)))

# la mère : regard sournois (paupières à moitié fermées, sourcils en V) et sourire en coin
SKIN_M = np.array([255, 203, 155], np.float32)
pm = Image.fromarray(np.clip(mere_rgb, 0, 255).astype(np.uint8))
dm = ImageDraw.Draw(pm)
ys_, xs_ = np.nonzero((mere_rgb.sum(axis=2) < 200)[940:1060, 380:650])
for (ex0, ex1) in ((403, 470), (560, 628)):
    dm.rectangle((ex0 - 6, 944, ex1 + 6, 992), fill=tuple(int(v) for v in SKIN_M))  # paupière : cache le haut de l'œil
dm.polygon([(386, 918), (476, 962), (476, 982), (386, 948)], fill=(60, 30, 20))  # sourcil gauche : tombe vers le nez
dm.polygon([(646, 918), (556, 962), (556, 982), (646, 948)], fill=(60, 30, 20))  # sourcil droit
dm.rectangle((470, 1110, 575, 1185), fill=tuple(int(v) for v in SKIN_M))  # efface le sourire sage
dm.line([(482, 1152), (530, 1160), (566, 1146), (584, 1118)], fill=(23, 23, 28), width=14, joint="curve")  # sourire en coin
dm.ellipse((578, 1108, 596, 1126), fill=(23, 23, 28))
mere_rgb = arr(pm)

# =============================================================== 1. fond : violet électrique, rayons cyan / rose
t_ = yy / H
fond = rampe(t_, [(0.0, (10, 3, 44)), (0.3, (46, 12, 130)), (0.62, (96, 26, 214)), (1.0, (40, 8, 110))])
CX, CY = 540, 900
b = screen(fond, CYAN, np.clip(1 - np.hypot((xx - 60) / 520, (yy - 1250) / 640), 0, 1) ** 1.7 * 0.65)
b = screen(b, ROSE, np.clip(1 - np.hypot((xx - 1020) / 520, (yy - 1000) / 640), 0, 1) ** 1.7 * 0.65)
b = screen(b, (200, 120, 255), np.clip(1 - np.hypot((xx - CX) / 560, (yy - CY) / 520), 0, 1) ** 1.6 * 0.55)
base = img(b)

ang = np.arctan2(yy - CY, xx - CX)
rayon = np.sin(ang * 12.0 + 0.2)
r_c = m01(flou(img((rayon > 0.55) * 255), 2.0))
r_r = m01(flou(img((rayon < -0.55) * 255), 2.0))
dist = np.hypot(xx - CX, yy - CY)
fen = np.clip(1 - dist / 1500.0, 0, 1) ** 1.2 * np.clip((dist - 150) / 160.0, 0, 1)
b = screen(arr(base), CYAN, r_c * fen * 0.30)
b = screen(b, ROSE, r_r * fen * 0.30)
base = img(b)

# règles graduées géantes très discrètes sur les bords (le thème de la mesure)
bords = Image.new("RGBA", (W, H), (0, 0, 0, 0))
db = ImageDraw.Draw(bords)
for y in range(780, 1700, 30):
    long_ = 56 if (y // 30) % 5 == 0 else 30
    db.line([(0, y), (long_, y)], fill=(120, 240, 255, 110), width=4)
    db.line([(W, y), (W - long_, y)], fill=(255, 130, 210, 110), width=4)
base = Image.alpha_composite(base.convert("RGBA"), bords).convert("RGB")

# =============================================================== 3. les deux personnages
S_F, S_M = 0.56, 0.66
# le fils : sommet des cheveux à y = 912 (curseur cyan), centre x = 262
NYF = 912 - int(560 * S_F)
NXF = 262 - int(515 * S_F)
# la mère : sommet des cheveux à y = 852 (curseur rose), 1 cm plus haut ; centre x = 812
NYM = 852 - int(700 * S_M)
NXM = 812 - int(534 * S_M)


def buste(rgb, al, y_fin):
    lg = np.arange(H)[:, None]
    return al * np.clip((y_fin - lg) / 260.0, 0, 1)


fa = buste(fils_rgb, fils_al, 1780)
ma = buste(mere_rgb, mere_al, 1780)


def contour_clair(al, couleur):
    c = np.clip(m01(img(al * 255).filter(ImageFilter.MaxFilter(15))) - al, 0, 1)
    return calque(np.dstack([np.full_like(al, couleur[0]), np.full_like(al, couleur[1]), np.full_like(al, couleur[2])]), c * 0.95)


# halos de couleur derrière chacun
b = arr(base)
b = screen(b, CYAN, np.clip(1 - np.hypot((xx - 262) / 360, (yy - 1130) / 420), 0, 1) ** 1.6 * 0.70)
b = screen(b, ROSE, np.clip(1 - np.hypot((xx - 812) / 360, (yy - 1090) / 420), 0, 1) ** 1.6 * 0.70)
base = img(b)

base = poser(base, contour_clair(fa, (200, 250, 255)), S_F, NXF, NYF)
base = poser(base, calque(fils_rgb, fa), S_F, NXF, NYF)
base = poser(base, contour_clair(ma, (255, 210, 240)), S_M, NXM, NYM)
base = poser(base, calque(mere_rgb, ma), S_M, NXM, NYM)

# =============================================================== 2. la toise centrale (verticale) : règle de verre graduée, cm lisibles
RX0, RX1 = 468, 612
RY0, RY1 = 700, 1625
reg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dr = ImageDraw.Draw(reg)
dr.rounded_rectangle((RX0, RY0, RX1, RY1), radius=14, fill=(235, 250, 255, 255))
for x in range(RX0, RX1):
    pass
dr.rounded_rectangle((RX0 + 6, RY0 + 6, RX1 - 6, RY1 - 6), radius=10, fill=(200, 235, 255, 255))
CM = 60  # pixels par centimètre
Y160 = 882  # niveau 1,60 m (entre les deux curseurs)
fnt = ImageFont.truetype(L.POLICE, 30)
for k in range(-14, 14):
    y = Y160 - k * CM // 2  # un trait tous les 0,5 cm
    if y < RY0 + 14 or y > RY1 - 14:
        continue
    major = (k % 2 == 0)
    longueur = 56 if major else 32
    dr.line([(RX0 + 8, y), (RX0 + 8 + longueur, y)], fill=(20, 10, 70, 255), width=5 if major else 3)
    dr.line([(RX1 - 8, y), (RX1 - 8 - longueur, y)], fill=(20, 10, 70, 255), width=5 if major else 3)
reg_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(reg_glow).rounded_rectangle((RX0 - 8, RY0 - 8, RX1 + 8, RY1 + 8), radius=20, outline=(*CYAN, 255), width=14)
base = glow_add(base, reg_glow, 18)
base = Image.alpha_composite(base.convert("RGBA"), reg).convert("RGB")

# curseurs (barres de la Toise) : cyan sur le fils, rose sur la mère ; l'écart = 1 cm
bar = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dbr = ImageDraw.Draw(bar)
dbr.rounded_rectangle((110, 912 - 24, RX0 + 4, 912 + 8), radius=10, fill=(*CYAN, 255))
dbr.polygon([(RX0 + 4, 912 - 36), (RX0 + 40, 912 - 8), (RX0 + 4, 912 + 20)], fill=(*CYAN, 255))
dbr.rounded_rectangle((RX1 - 4, 852 - 24, 972, 852 + 8), radius=10, fill=(*ROSE, 255))
dbr.polygon([(RX1 - 4, 852 - 36), (RX1 - 40, 852 - 8), (RX1 - 4, 852 + 20)], fill=(*ROSE, 255))
base = glow_add(base, bar, 14)

# gouttes de sueur et traits de panique autour du fils
ca = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dc = ImageDraw.Draw(ca)
for (gx, gy, gs) in ((440, 960, 1.0), (468, 1050, 0.8), (84, 1000, 0.9)):
    dc.polygon([(gx, gy - 46 * gs), (gx - 20 * gs, gy), (gx, gy + 18 * gs), (gx + 20 * gs, gy)], fill=(200, 250, 255, 255))
    dc.ellipse((gx - 20 * gs, gy - 10 * gs, gx + 20 * gs, gy + 26 * gs), fill=(200, 250, 255, 255))
for (a0, a1, rr) in ((-150, -112, 270), (-68, -30, 270), (-160, -100, 300)):
    cx_, cy_ = 262, 1110
    dc.arc((cx_ - rr, cy_ - rr, cx_ + rr, cy_ + rr), start=a0, end=a1, fill=(255, 255, 255, 255), width=8)
base = glow_add(base, ca, 10, fois=1)

# =============================================================== 4. loupe jaune « 1 CM » centrée sur l'écart entre les deux curseurs
LX, LY, LR = 540, 882, 150
loupe = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dl = ImageDraw.Draw(loupe)
dl.ellipse((LX - LR, LY - LR, LX + LR, LY + LR), fill=(20, 6, 70, 245))
# graduation agrandie dans la loupe
for k in range(-4, 5):
    y = LY + k * 30
    major = k % 2 == 0
    dl.line([(LX - (86 if major else 56), y), (LX + (86 if major else 56), y)], fill=(180, 235, 255, 255), width=5 if major else 3)
# curseurs agrandis : cyan en bas, rose en haut, flèche jaune de 1 cm entre les deux
dl.rounded_rectangle((LX - 118, LY + 30 - 9, LX - 6, LY + 30 + 9), radius=6, fill=(*CYAN, 255))
dl.rounded_rectangle((LX + 6, LY - 30 - 9, LX + 118, LY - 30 + 9), radius=6, fill=(*ROSE, 255))
dl.line([(LX, LY - 26), (LX, LY + 26)], fill=(*JAUNE, 255), width=8)
dl.polygon([(LX - 14, LY - 18), (LX + 14, LY - 18), (LX, LY - 40)], fill=(*JAUNE, 255))
dl.polygon([(LX - 14, LY + 18), (LX + 14, LY + 18), (LX, LY + 40)], fill=(*JAUNE, 255))
anneau = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(anneau).ellipse((LX - LR, LY - LR, LX + LR, LY + LR), outline=(*JAUNE, 255), width=16)
base = glow_add(base, anneau, 16, fois=2)
base = Image.alpha_composite(base.convert("RGBA"), loupe).convert("RGB")
base = Image.alpha_composite(base.convert("RGBA"), anneau).convert("RGB")
# étiquette « 1 CM » sous la loupe
base, bbl, tl = L.texte_adapte(base, ["1 CM"], LY + LR + 38, 112, marge_texte=6, remplissage=JAUNE, contour=(10, 0, 30), epaisseur_contour=0.13, ombre=(0, 0, 0), degrade=((255, 244, 90), (255, 190, 20)), halo_couleur=(255, 120, 20))
print("1 CM", bbl, tl)

# =============================================================== 5. bulle de zoom : les talons-plateformes de la mère (la triche)
TX_, TY_, TR = 846, 1436, 172
cal = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dt = ImageDraw.Draw(cal)
dt.ellipse((TX_ - TR, TY_ - TR, TX_ + TR, TY_ + TR), fill=(30, 8, 80, 255))
masque_t = Image.new("L", (W, H), 0)
ImageDraw.Draw(masque_t).ellipse((TX_ - TR, TY_ - TR, TX_ + TR, TY_ + TR), fill=255)
dessin = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dd = ImageDraw.Draw(dessin)
# sol rose
dd.rectangle((TX_ - TR, TY_ + 96, TX_ + TR, TY_ + TR), fill=(140, 40, 200, 255))
# talon-plateforme de profil (grand, bien lisible) : empeigne rose, semelle plateforme épaisse, talon haut
SX, SY = TX_ - 118, TY_ - 82  # coin haut-gauche du dessin (236 x 170)
dd.polygon([(SX + 0, SY + 0), (SX + 70, SY + 0), (SX + 82, SY + 52), (SX + 150, SY + 66), (SX + 222, SY + 96), (SX + 236, SY + 122), (SX + 0, SY + 122)], fill=ROSE + (255,))
dd.polygon([(SX + 0, SY + 0), (SX + 70, SY + 0), (SX + 74, SY + 20), (SX + 0, SY + 20)], fill=(255, 150, 215, 255))  # liseré clair de la cheville
dd.rectangle((SX + 112, SY + 122, SX + 238, SY + 160), fill=(70, 26, 120, 255))  # plateforme sous l'avant-pied
dd.rectangle((SX + 112, SY + 122, SX + 238, SY + 134), fill=(130, 60, 190, 255))
dd.rectangle((SX + 0, SY + 122, SX + 52, SY + 160), fill=(70, 26, 120, 255))  # talon
dd.rectangle((SX + 0, SY + 122, SX + 52, SY + 134), fill=(130, 60, 190, 255))
dd.rectangle((SX + 0, SY + 160, SX + 238, SY + 170), fill=(30, 10, 60, 255))  # sol
# flèches de gain de hauteur
for ax in (TX_ - 142, TX_ + 142):
    dd.polygon([(ax, TY_ - 140), (ax - 22, TY_ - 100), (ax + 22, TY_ - 100)], fill=JAUNE + (255,))
    dd.rectangle((ax - 8, TY_ - 100, ax + 8, TY_ - 60), fill=JAUNE + (255,))
cal.paste(dessin, (0, 0), dessin)
cal.putalpha(masque_t)
anneau_t = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(anneau_t).ellipse((TX_ - TR, TY_ - TR, TX_ + TR, TY_ + TR), outline=(*ROSE, 255), width=16)
base = glow_add(base, anneau_t, 18, fois=2)
base = Image.alpha_composite(base.convert("RGBA"), cal).convert("RGB")
base = Image.alpha_composite(base.convert("RGBA"), anneau_t).convert("RGB")
# fil de liaison bulle -> la mère
lien = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(lien).line([(TX_ - 40, TY_ - TR + 6), (830, 1290)], fill=(*ROSE, 255), width=8)
base = glow_add(base, lien, 8, fois=1)

# =============================================================== 6. finitions
base = L.particules(base, n=130, couleur=(210, 200, 255), graine=7, zone=(0, 700, W, 1600), taille=(1.5, 4.6), alpha=(80, 220))
base = L.vignette(base, force=0.55, rayon=0.66, cy=0.5)
base = L.etalonner(base, contraste=1.10, saturation=1.15)

# texte : blanc / jaune, contour noir épais
b = arr(base)
tcx, tcy = 540, 380
a2 = np.arctan2(yy - tcy, xx - tcx)
r2 = (np.sin(a2 * 20.0) > 0.2).astype(np.float32)
fen2 = np.clip(1 - np.hypot((xx - tcx) / 700, (yy - tcy) / 420), 0, 1) ** 1.3
b = screen(b, (255, 120, 220), r2 * fen2 * 0.22)
base = img(b)
kw = dict(contour=(10, 2, 24), epaisseur_contour=0.115, ombre=(0, 0, 0), angle=-3.0)
LIG = [(TEXTE[0], 190, 290, (255, 255, 255), ((255, 255, 255), (214, 226, 255)), (40, 230, 255)),
       (TEXTE[1], 395, 300, JAUNE, ((255, 242, 70), (255, 170, 20)), (255, 50, 170)),
       (TEXTE[2], 590, 280, JAUNE, ((255, 236, 60), (255, 130, 20)), (255, 50, 170))]
for txt, y, tmax, col, deg, halo in LIG:
    base, bb_, tl = L.texte_adapte(base, [txt], y, tmax, marge_texte=6, remplissage=col, degrade=deg, halo_couleur=halo, **kw)
    L.verifier_zone(bb_, txt)
    print(txt, bb_, tl)
base = L.bruit_film(base, 3.0)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
poids = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", base.size)
