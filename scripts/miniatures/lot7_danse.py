"""
Miniature lot 7 · VIDEO_01_DANSE (récit `danse-miroir`) — « ELLE NOUS IMITE ».
100 % local : rendus 3D bruts du moteur Remotion/Three.js (monde conte/dansemiroir) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature danse-miroir scripts/miniatures/lot7_danse_<nom>.json
  pour <nom> dans : lina_a   (Lina de face, terrifiée, bras droit levé, t = 20,25 s, fond vert incrustable),
                    reflet_b (le Reflet géant vu en contre-plongée depuis le pied de l'estrade, bras gauche levé, t = 20,25 s),
                    maya_a   (Maya en larmes assise dans la salle de danse, t = 45,5 s, fond vert incrustable).
  python3 scripts/miniatures/lot7_danse.py
Sortie : output/video_01_danse/miniature.jpg (1080×1920).
Composition : ciel violet électrique / bleu nuit, le Reflet noir cerné de blanc dresse le bras gauche, Lina (premier plan, détourée)
lève le bras droit : les deux poses sont symétriques comme dans un miroir ; un grand miroir fissuré suspendu dans le ciel montre Maya en larmes
(le twist) ; halos magenta, faisceaux, confettis, étincelles, texte intégré en haut.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/danse-miroir")
SORTIE = Path("output/video_01_danse/miniature.jpg")
W, H = L.W, L.H
TEXTE = ["ELLE NOUS", "IMITE"]  # " ".join(TEXTE) == "ELLE NOUS IMITE"
assert " ".join(TEXTE) == "ELLE NOUS IMITE"

VIOLET = (120, 40, 255)
MAGENTA = (255, 30, 190)
NUIT = (8, 12, 60)
rng = np.random.default_rng(71)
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
    """Éclaircit `base` (float HxWx3) avec `couleur` pondérée par le masque `a` (HxW, 0..1)."""
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - np.clip(a, 0, 1)[..., None] * c / 255)


def rampe(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out


def affine(im, S, ox, oy, mode=Image.BICUBIC, fill=(0, 0, 0)):
    """Échelle S puis translation (ox, oy) : (x, y) du brut -> (S x + ox, S y + oy)."""
    return im.transform((W, H), Image.AFFINE, (1 / S, 0, -ox / S, 0, 1 / S, -oy / S), resample=mode, fillcolor=fill)


def affine_pad(im, S, ox, oy, pad=160):
    """Comme `affine`, mais les bords du brut sont répliqués (le Reflet peut être décalé sans bande vide)."""
    a = np.pad(arr(im), ((0, 0), (pad, pad), (0, 0)), mode="edge")
    big = img(a)
    return big.transform((W, H), Image.AFFINE, (1 / S, 0, -ox / S + pad, 0, 1 / S, -oy / S), resample=Image.BICUBIC)


def affine_rot(im, S, theta_deg, pivot, q, mode=Image.BICUBIC, fill=(0, 0, 0)):
    """Échelle S + rotation theta (sens horaire à l'écran si > 0) autour de `pivot` (brut) envoyé sur `q` (sortie)."""
    th = math.radians(theta_deg)
    A = S * np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
    Ai = np.linalg.inv(A)
    c = pivot[0] - (Ai[0, 0] * q[0] + Ai[0, 1] * q[1])
    f = pivot[1] - (Ai[1, 0] * q[0] + Ai[1, 1] * q[1])
    return im.transform((W, H), Image.AFFINE, (Ai[0, 0], Ai[0, 1], c, Ai[1, 0], Ai[1, 1], f), resample=mode, fillcolor=fill)


def cle_vert(im):
    """Retourne (rgb dévert, alpha 0..1) d'un brut sur fond vert pur."""
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def composante(alpha, seed, seuil=0.5):
    """Ne garde que la composante connexe (alpha > seuil) contenant `seed` (x, y)."""
    m = Image.fromarray(((alpha > seuil) * 255).astype(np.uint8)).copy()  # .copy() : fromarray est en lecture seule, floodfill échouerait en silence
    ImageDraw.floodfill(m, seed, 128)
    return (np.asarray(m) == 128).astype(np.float32)


# =============================================================== 1. fond : ciel violet électrique, le Reflet géant
S_R, DX_R, DY_R, AY_R = 1.10, 92, -30, 900
reflet = L.charger(BRUT / "miniature-brut-reflet_b.png")
reflet_t = affine_pad(reflet, S_R, 540 - 540 * S_R + DX_R, AY_R - AY_R * S_R + DY_R)
a = arr(reflet_t) / 255.0
lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
lg = np.clip(lum, 0, 1) ** 1.85
ramp = rampe(lg, [(0.0, (2, 1, 14)), (0.05, (10, 6, 48)), (0.18, (36, 14, 124)), (0.36, (104, 26, 214)), (0.56, (214, 32, 188)), (0.78, (255, 108, 218)), (1.0, (255, 236, 255))])
fond = 0.86 * ramp + 0.14 * a * 255 * np.array([0.8, 0.5, 1.0], np.float32)
# silhouette du Reflet : le liseré (blanc F4F0FF, couleur constante) forme un anneau fermé ; l'extérieur = remplissage depuis le coin haut-gauche
a255 = arr(reflet_t)
lis_c = (a255[..., 0] > 222) & (a255[..., 1] > 216) & (a255[..., 2] > 236) & (np.abs(a255[..., 0] - a255[..., 1]) < 32)
ferme = img(lis_c * 255).filter(ImageFilter.MaxFilter(9))
ferme_a = np.asarray(ferme).copy()
ferme_a[1640:, :] = 255  # le socle de l'estrade ferme le bas (pieds cachés par Lina)
ext = Image.fromarray(255 - ferme_a).copy()
ImageDraw.floodfill(ext, (3, 3), 128)
exterieur = np.asarray(ext) == 128
interieur = (~exterieur).astype(np.float32)
interieur_m = img(interieur * 255).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
interieur = m01(interieur_m)
noir = np.clip((0.07 - lum) / 0.05, 0, 1)
fente = np.clip((lum - 0.9) / 0.06, 0, 1) * interieur  # fentes blanches des yeux (dans la silhouette)
corps_noir = interieur * (1 - np.clip((lum - 0.8) / 0.1, 0, 1))  # intérieur du Reflet hors liseré
sombre = rampe(np.clip(lum, 0, 0.6) / 0.6, [(0.0, (3, 2, 12)), (0.5, (14, 8, 38)), (1.0, (60, 30, 120))])
fond = fond * (1 - corps_noir[..., None]) + corps_noir[..., None] * sombre

# ciel : plus sombre et bleu nuit en haut et sur les côtés (le texte et les personnages ressortent), lumière magenta derrière la tête du Reflet
hx, hy = 540 + (500 - 540) * S_R + DX_R, AY_R + (745 - AY_R) * S_R + DY_R  # centre de la tête du Reflet
haut = np.clip((620 - yy) / 620, 0, 1) ** 1.2
fond = fond * (1 - 0.70 * haut[..., None]) + haut[..., None] * np.array(NUIT, np.float32) * 0.55
bords = np.clip((np.abs(xx - 540) - 300) / 300, 0, 1) ** 1.2
fond = fond * (1 - 0.72 * bords[..., None]) + bords[..., None] * np.array([6, 10, 80], np.float32) * 0.55
corps = 1 - m01(flou(img(corps_noir * 255), 3))  # 0 dans l'intérieur du Reflet : la lumière ne le « délave » pas
glow_t = np.clip(1 - np.hypot((xx - hx) / 520, (yy - hy) / 600), 0, 1) ** 1.7
fond = screen(fond, (175, 55, 255), glow_t * 0.62 * corps)
fond = screen(fond, (140, 90, 255), np.clip(1 - np.hypot((xx - hx) / 900, (yy - 400) / 520), 0, 1) ** 2.2 * 0.35 * corps)
base = img(fond)

# faisceaux de projecteurs qui descendent des coins vers le Reflet (le noir du Reflet reste noir)
avant = base
base = L.faisceau(base, 20, -30, hx - 120, hy + 160, largeur0=26, largeur1=190, couleur=(255, 60, 210), alpha=0.7)
base = L.faisceau(base, 1070, -30, hx + 120, hy + 120, largeur0=26, largeur1=170, couleur=(80, 90, 255), alpha=0.75)
base = L.faisceau(base, 560, -60, hx, hy - 40, largeur0=16, largeur1=120, couleur=(200, 150, 255), alpha=0.35)
base = Image.composite(avant, base, img(corps_noir * 255).filter(ImageFilter.GaussianBlur(1.5)))

# le liseré blanc du Reflet « brille » : bloom violet/magenta sur les pixels très clairs de l'original qui touchent le noir
lis = np.clip((lum - 0.9) / 0.08, 0, 1)
near_noir = flou(img(corps_noir * 255), 9)
lis = lis * np.clip(m01(near_noir) * 5, 0, 1)
lis_m = img(lis * 255)
b = arr(base)
b = screen(b, (255, 60, 215), m01(flou(lis_m, 26)) * 2.2)
b = screen(b, (170, 120, 255), m01(flou(lis_m, 9)) * 1.4)
b = screen(b, (255, 235, 255), m01(flou(lis_m, 2.2)) * 0.9)
base = img(b)

# masque du Reflet (silhouette entière, liseré compris) : le miroir passera DERRIÈRE lui
masque_reflet = img(interieur * 255).filter(ImageFilter.GaussianBlur(0.8))
base_reflet = base.copy()

# =============================================================== 2. le grand miroir fissuré, suspendu dans le ciel : Maya en larmes (le twist)
maya = Image.open(BRUT / "miniature-brut-maya_a.png").convert("RGB")
ma_rgb, ma_al = cle_vert(maya)
MCX0, MCY0, MCX1, MCY1 = 130, 270, 950, 1180  # recadrage tête + bras de Maya dans le brut
ma_al = ma_al * (yy < 1270)
MW, MH = 360, 520  # taille du miroir (avant rotation)
EPAIS = 20
glace = np.zeros((MH, MW, 3), np.float32)
gy, gx = np.mgrid[0:MH, 0:MW].astype(np.float32)
t_ = gy / MH
glace[...] = np.array([38, 14, 120], np.float32) * (1 - t_[..., None]) + np.array([150, 30, 190], np.float32) * t_[..., None]
glace += np.clip(1 - np.hypot((gx - MW * 0.5) / (MW * 0.6), (gy - MH * 0.62) / (MH * 0.5)), 0, 1)[..., None] ** 1.6 * np.array([150, 60, 140], np.float32)
# Maya : duotone violet / magenta, lumineuse
mm = ma_rgb[MCY0:MCY1, MCX0:MCX1]
mal = ma_al[MCY0:MCY1, MCX0:MCX1]
sc_m = (MW - 2 * EPAIS) / (MCX1 - MCX0) * 1.08
mm_i = Image.fromarray(np.clip(mm, 0, 255).astype(np.uint8)).resize((int(mm.shape[1] * sc_m), int(mm.shape[0] * sc_m)), Image.LANCZOS)
mal_i = Image.fromarray((mal * 255).astype(np.uint8)).resize(mm_i.size, Image.LANCZOS)
ma_a = arr(mm_i) / 255.0
ml = 0.3 * ma_a[..., 0] + 0.59 * ma_a[..., 1] + 0.11 * ma_a[..., 2]
duo = rampe(np.clip(ml, 0, 1) ** 0.9, [(0.0, (10, 4, 50)), (0.25, (70, 24, 170)), (0.55, (200, 60, 210)), (0.8, (255, 170, 235)), (1.0, (255, 245, 255))])
ma_c = 0.62 * duo + 0.38 * ma_a * 255 * np.array([1.0, 0.8, 1.1], np.float32)
px_m, py_m = (MW - mm_i.size[0]) // 2 + 6, -14
g_img = img(glace)
g_img.paste(img(ma_c), (px_m, py_m), mal_i)
glace = arr(g_img)
# reflets de verre : deux bandes diagonales claires
for x0, wd, al in ((-60, 60, 0.13), (70, 22, 0.1), (150, 120, 0.07)):
    bande = np.clip(1 - np.abs((gx + gy * 0.55) - (x0 + MW * 0.5)) / wd, 0, 1)
    glace = screen(glace, (255, 235, 255), bande * al)
# fissures dans le verre (marche aléatoire depuis l'impact en haut à droite)
fis = Image.new("L", (MW, MH), 0)
df = ImageDraw.Draw(fis)


def fissure(x, y, ang, n, pas, jit, larg, prof=0, d=None):
    d = d or df
    pts = [(x, y)]
    for _ in range(n):
        ang += rng.normal(0, jit)
        x += math.cos(ang) * pas * rng.uniform(0.6, 1.3)
        y += math.sin(ang) * pas * rng.uniform(0.6, 1.3)
        pts.append((x, y))
        if prof < 2 and rng.random() < 0.3:
            fissure(x, y, ang + rng.choice([-1, 1]) * rng.uniform(0.5, 1.1), max(2, n // 2), pas * 0.8, jit * 1.2, max(1, larg - 1), prof + 1, d)
    d.line(pts, fill=255, width=larg, joint="curve")


pass
fis_a = m01(fis)
glace = screen(glace, (255, 80, 220), m01(flou(fis, 4)) * 1.1)
glace = screen(glace, (255, 240, 255), fis_a * 0.8)
g_img = img(glace)
# calque du miroir : glace + cadre arrondi en haut (arche), liseré blanc + biseau
CW, CH = MW + 80, MH + 80
cal = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
ox, oy = 40, 40
arche = Image.new("L", (CW, CH), 0)
da = ImageDraw.Draw(arche)
da.rounded_rectangle((ox, oy, ox + MW, oy + MH), radius=54, fill=255)
da.rectangle((ox, oy + 120, ox + MW, oy + MH), fill=255)
inter = Image.new("L", (CW, CH), 0)
di = ImageDraw.Draw(inter)
di.rounded_rectangle((ox + EPAIS, oy + EPAIS, ox + MW - EPAIS, oy + MH - EPAIS), radius=36, fill=255)
di.rectangle((ox + EPAIS, oy + 120, ox + MW - EPAIS, oy + MH - EPAIS), fill=255)
cadre_m = ImageChops.subtract(arche, inter)
# cadre : dégradé blanc rosé -> violet clair, arêtes plus claires
cg = np.zeros((CH, CW, 3), np.float32)
cy_, cx_ = np.mgrid[0:CH, 0:CW].astype(np.float32)
tc = np.clip((cy_ - oy) / MH, 0, 1)
cg[...] = (np.array([255, 245, 255], np.float32) * (1 - tc[..., None]) + np.array([190, 120, 255], np.float32) * tc[..., None])
cadre_i = img(cg)
glace_big = Image.new("RGB", (CW, CH), (0, 0, 0))
glace_big.paste(g_img, (ox, oy))
cal_rgb = Image.composite(cadre_i, glace_big, cadre_m)
cal_a = ImageChops.lighter(inter, cadre_m)
# biseau intérieur sombre (profondeur du cadre)
bis = ImageChops.subtract(inter, inter.filter(ImageFilter.MinFilter(9)))
cal_rgb = img(arr(cal_rgb) * (1 - 0.45 * m01(flou(bis, 3))[..., None]))
cal = cal_rgb.convert("RGBA")
cal.putalpha(cal_a)
ROT = -7
cal_r = cal.rotate(ROT, resample=Image.BICUBIC, expand=True)
MX, MY = 40, 440  # position (coin haut-gauche du calque tourné)
base_a = base.convert("RGBA")
# halo magenta + violet autour du miroir
halo_m = Image.new("L", (W, H), 0)
halo_m.paste(cal_r.getchannel("A"), (MX, MY))
b = arr(base)
b = screen(b, (255, 40, 200), m01(flou(halo_m.filter(ImageFilter.MaxFilter(15)), 40)) * 1.15)
b = screen(b, (150, 90, 255), m01(flou(halo_m.filter(ImageFilter.MaxFilter(5)), 12)) * 0.9)
base = img(b)
base_a = base.convert("RGBA")
base_a.alpha_composite(cal_r, (MX, MY))
base = base_a.convert("RGB")
# liseré lumineux autour du cadre
ligne = ImageChops.subtract(halo_m.filter(ImageFilter.MaxFilter(5)), halo_m.filter(ImageFilter.MinFilter(3)))
b = arr(base)
b = screen(b, (255, 255, 255), m01(flou(ligne, 1.2)) * 0.9)
base = img(b)
# fissures lumineuses dans le ciel : elles partent des coins du miroir (le ciel se fissure)
ciel_f = Image.new("L", (W, H), 0)
dcf = ImageDraw.Draw(ciel_f)
for (x0_, y0_, a0_, n0_) in ((100, 540, -2.55, 9), (104, 560, -3.35, 7), (110, 536, -1.95, 8), (96, 930, 3.0, 8), (150, 700, -3.1, 6), (430, 520, -1.25, 7), (452, 548, -0.5, 6)):
    fissure(x0_, y0_, a0_, n0_, 40, 0.2, 3, 0, dcf)
b = arr(base)
b = screen(b, (255, 40, 215), m01(flou(ciel_f, 9)) * 2.0)
b = screen(b, (255, 255, 255), m01(flou(ciel_f, 1.0)) * 0.95)
base = img(b)
# le Reflet (et son bloom) repasse devant le miroir
base = Image.composite(base_reflet, base, masque_reflet)

# ---- damier de la piste (derrière Lina)
b = arr(base)
# damier en perspective (magenta / bleu nuit), très sombre : la piste sous les pieds de Lina
YH = 1330
dd = np.maximum(yy - YH, 1.0)
zz = 760.0 / dd
wx = (xx - 540) * zz / 640.0
tuile = (np.floor(wx / 0.46) + np.floor(zz / 0.46)) % 2
fx = np.abs(((wx / 0.46) % 1) - 0.5)
fz = np.abs(((zz / 0.46) % 1) - 0.5)
ligne = np.clip((np.maximum(fx, fz) - 0.455) * 28, 0, 1)
sol = np.where(tuile[..., None] > 0, np.array([120, 14, 150], np.float32), np.array([20, 24, 120], np.float32)) * 0.5
sol = sol + ligne[..., None] * np.array([120, 70, 200], np.float32) * 0.38
sol_m = np.clip((yy - 1470) / 130, 0, 1) * np.clip(1 - (yy - 1860) / 120, 0.55, 1)  # le sol apparaît sous la brume, jamais dans le haut
b = b * (1 - sol_m[..., None]) + sol * sol_m[..., None]
base = img(b)

# =============================================================== 3. Lina : détourée, grande, premier plan, bras droit levé, terrifiée
lina = Image.open(BRUT / "miniature-brut-lina_a.png").convert("RGB")
li_rgb, li_al = cle_vert(lina)
_r, _g, _b = li_rgb[..., 0], li_rgb[..., 1], li_rgb[..., 2]
decor_sombre = ((_b - _g) > 30) & (_g < 34) & (_r < 50) & (_b < 100)  # structure violet sombre (27, 10, 58) du décor (ni cheveux, ni poignet, ni pantalon, ni bandeau)
decor_sombre = np.asarray(Image.fromarray((decor_sombre * 255).astype(np.uint8)).copy().filter(ImageFilter.MaxFilter(5))) > 0
li_al = li_al * (~decor_sombre)
li_al = composante(li_al, (560, 1500)) * (li_al > 0.5)
# visage plus expressif : bouche grande ouverte (cri), sourcils très relevés, gouttes de sueur
li_img = img(li_rgb)
dl = ImageDraw.Draw(li_img)
BOUCHE = (30, 32, 38)
dl.rounded_rectangle((472, 1148, 548, 1252), radius=30, fill=BOUCHE)  # bouche ouverte
dl.rounded_rectangle((486, 1170, 534, 1200), radius=14, fill=(70, 72, 82))  # reflet haut (dents / intérieur)
for p0, p1 in (((432, 1002), (492, 986)), ((540, 986), (598, 1002))):  # sourcils : relevés vers l'intérieur (inquiets)
    dl.line([p0, p1], fill=(26, 24, 30), width=22)
    for q in (p0, p1):
        dl.ellipse((q[0] - 11, q[1] - 11, q[0] + 11, q[1] + 11), fill=(26, 24, 30))
for gx0, gy0, ech in ((652, 1060, 1.0), (366, 1150, 0.75)):  # sueur froide
    dl.polygon([(gx0, gy0 - 40 * ech), (gx0 - 17 * ech, gy0 + 4 * ech), (gx0 + 17 * ech, gy0 + 4 * ech)], fill=(150, 225, 255))
    dl.ellipse((gx0 - 18 * ech, gy0 - 10 * ech, gx0 + 18 * ech, gy0 + 28 * ech), fill=(150, 225, 255))
    dl.ellipse((gx0 - 9 * ech, gy0 - 4 * ech, gx0 - 2 * ech, gy0 + 12 * ech), fill=(255, 255, 255))
S_L, ROT_L, PIV_L, Q_L = 1.06, 4.0, (540, 1075), (584, 1172)
li_rgb_t = affine_rot(li_img, S_L, ROT_L, PIV_L, Q_L)
li_al_t = affine_rot(img(li_al * 255).convert("RGB"), S_L, ROT_L, PIV_L, Q_L).convert("L")
# fondu dans l'ombre vers le bas (zone interdite) ; le corps se perd dans la brume violette
fade = np.clip(1 - (yy - 1500) / 150, 0, 1)
mk = img(arr(li_al_t) * fade)
mk = flou(mk, 0.9)
mkf = m01(mk)
# éclairage : bleu nuit froid côté gauche, magenta chaud côté droit (projecteurs), face lumineuse
lia = arr(li_rgb_t)
cote = np.clip((xx - 300) / 520, 0, 1)
lia = lia * (0.80 + 0.26 * cote[..., None]) * (np.array([0.90, 0.88, 1.10], np.float32) * (1 - cote[..., None]) + np.array([1.06, 0.96, 1.0], np.float32) * cote[..., None])
li_g = L.etalonner(img(lia), contraste=1.16, saturation=1.12, luminosite=1.0)
# ombre portée + lueur derrière Lina pour la détacher du fond (halo magenta/violet)
b = arr(base)
sombre = m01(flou(mk.filter(ImageFilter.MaxFilter(21)), 34))
b = b * (1 - 0.55 * sombre[..., None])
b = screen(b, (255, 50, 205), m01(flou(mk.filter(ImageFilter.MaxFilter(27)), 30)) * 0.95)
b = screen(b, (130, 90, 255), m01(flou(mk.filter(ImageFilter.MaxFilter(9)), 9)) * 0.9)
base = img(b)
base = Image.composite(li_g, base, mk)
# liseré de lumière : arête magenta à droite, bleu électrique à gauche
inte = ImageChops.subtract(mk, mk.filter(ImageFilter.MinFilter(11)))
b = arr(base)
b = screen(b, (255, 90, 220), m01(flou(inte, 3)) * np.clip((xx - 350) / 400, 0, 1) * 0.85)
b = screen(b, (90, 130, 255), m01(flou(inte, 3)) * np.clip((560 - xx) / 300, 0, 1) * 0.75)
base = img(b)

# =============================================================== 4. ambiance : brume, confettis, étincelles, vignette
b = arr(base)
bas = np.clip((yy - 1420) / 330, 0, 1) ** 1.6
b = b * (1 - 0.55 * bas[..., None]) + bas[..., None] * np.array([16, 6, 56], np.float32) * 0.5
base = img(b)


def confettis(im, n, zone, taille, graine, cols, flou_r=0.0, alpha=(150, 240)):
    rnd = np.random.default_rng(graine)
    cal = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(cal)
    for _ in range(n):
        x, y = rnd.uniform(zone[0], zone[2]), rnd.uniform(zone[1], zone[3])
        s = rnd.uniform(*taille)
        ang = rnd.uniform(0, math.pi)
        c = cols[int(rnd.integers(0, len(cols)))]
        w2, h2 = s, s * rnd.uniform(0.45, 1.0)
        pts = [(-w2, -h2), (w2, -h2), (w2, h2), (-w2, h2)]
        pts = [(x + px * math.cos(ang) - py * math.sin(ang), y + px * math.sin(ang) + py * math.cos(ang)) for px, py in pts]
        d.polygon(pts, fill=(*c, int(rnd.uniform(*alpha))))
    if flou_r:
        cal = cal.filter(ImageFilter.GaussianBlur(flou_r))
    return Image.alpha_composite(im.convert("RGBA"), cal).convert("RGB")


COLS = [(255, 60, 200), (150, 110, 255), (255, 255, 255), (255, 120, 225), (90, 150, 255)]
base = confettis(base, 38, (60, 520, 1020, 1560), (6, 11), 5, COLS, flou_r=0.8)
base = confettis(base, 10, (0, 700, W, 1560), (14, 24), 6, COLS, flou_r=5.0, alpha=(60, 130))  # bokeh d'avant-plan flou
def etoile(im, x, y, r, couleur=(255, 220, 255)):
    """Éclat à quatre branches (reflet de projecteur sur une arête brillante)."""
    c = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(c)
    d.polygon([(x - r, y), (x, y - r * 0.09), (x + r, y), (x, y + r * 0.09)], fill=255)
    d.polygon([(x, y - r * 0.8), (x + r * 0.07, y), (x, y + r * 0.8), (x - r * 0.07, y)], fill=255)
    b = arr(im)
    b = screen(b, couleur, m01(flou(c, 5)) * 1.3)
    b = screen(b, (255, 255, 255), m01(flou(c, 0.8)) * 0.9)
    b = L.halo(img(b), x, y, r * 1.3, couleur, 0.5)
    return b


for (ex_, ey_, er_) in ((116, 528, 70), (876, 668, 62), (318, 1034, 46), (706, 728, 50)):
    base = etoile(base, ex_, ey_, er_)
base = L.particules(base, n=120, couleur=(255, 190, 255), graine=9, zone=(0, 460, W, 1560), taille=(1.2, 4.0), alpha=(70, 220))
base = L.vignette(base, force=0.55, rayon=0.6, cy=0.5)
base = L.etalonner(base, contraste=1.08, saturation=1.08)

# =============================================================== 5. texte intégré (en haut, sans masquer le Reflet ni Lina)
kw = dict(contour=(12, 2, 46), epaisseur_contour=0.12, ombre=(6, 0, 30), halo_couleur=(255, 30, 200), angle=-2.5)
base, bb1, t1 = L.texte_adapte(base, [TEXTE[0]], 175, 190, marge_texte=6, remplissage=(255, 255, 255), degrade=((255, 255, 255), (255, 205, 245)), **kw)
base, bb2, t2 = L.texte_adapte(base, [TEXTE[1]], 372, 330, marge_texte=6, remplissage=(255, 255, 255), degrade=((255, 255, 255), (255, 110, 225)), **kw)
for nom, bb in ((TEXTE[0], bb1), (TEXTE[1], bb2)):
    L.verifier_zone(bb, nom)
    print(nom, bb)
base = L.bruit_film(base, 4.0)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
poids = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", base.size, "| tailles texte", t1, t2)
