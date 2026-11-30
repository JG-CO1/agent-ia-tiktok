"""
Miniature lot 6 — VIDEO_02_PHONK « Dans cette ville, chaque bruit devient du phonk… jusqu'à la porte blanche » (récit bruits-phonk).
100 % local : rendus 3D bruts du moteur + Pillow/numpy. Régénération (toujours sous flock, un seul rendu à la fois) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature bruits-phonk scripts/miniatures/lot6_phonk_kai.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature bruits-phonk scripts/miniatures/lot6_phonk_lit.json
  python3 scripts/miniatures/lot6_phonk.py
Bruts : kai = Kaï en très gros plan, bouche ouverte et yeux écarquillés (chambre, t = 44,9 s, fond vert incrustable) ;
        lit  = la chambre vue de la porte (t = 37 s) : le double couché dans le lit, le moniteur cardiaque.
Sortie : videos/lot6/VIDEO_02_PHONK/miniature.jpg (1080×1920).
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L
from miniature_lib import H, W

BRUT = Path("histoires/sorties/bruits-phonk")
SORTIE = Path("videos/lot6/VIDEO_02_PHONK/miniature.jpg")
TEXTE = ["IL Y AVAIT", "MON DOUBLE"]
assert " ".join(TEXTE) == "IL Y AVAIT MON DOUBLE"

CYAN = (40, 215, 255)
BLEU = (30, 110, 255)
# fenêtre de la porte (bord intérieur, ouverture sombre sur la chambre)
WX0, WY0, WX1, WY1 = 505, 585, 960, 1480
CX, CY = (WX0 + WX1) // 2, (WY0 + WY1) // 2 + 20  # point lumineux central


def lueur(im, masque, couleur, rayon, a=1.0):
    """Ajoute (écran) une lueur colorée : masque L flouté par `rayon`, intensité `a`."""
    m = masque.filter(ImageFilter.GaussianBlur(rayon)) if rayon else masque
    arr = np.clip(np.asarray(m).astype(np.float32) / 255 * a, 0, 1)
    base = np.asarray(im).astype(np.float32)
    c = np.array(couleur, np.float32)
    out = 255 - (255 - base) * (1 - arr[..., None] * c / 255)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def calque_masque():
    return Image.new("L", (W, H), 0)


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
rng = np.random.default_rng(6)
rnd = random.Random(6)

# ------------------------------------------------------------------ 1. fond : noir profond, brume bleu électrique autour de la porte
r = np.hypot((xx - CX) / 760, (yy - CY) / 980)
bg = np.zeros((H, W, 3), np.float32) + np.array([2, 4, 12], np.float32)
bg += (np.clip(1 - r, 0, 1) ** 1.7)[..., None] * np.array([8, 55, 150], np.float32)
bg += (np.clip(1 - r * 1.6, 0, 1) ** 2.0)[..., None] * np.array([30, 120, 200], np.float32) * 0.5
n = rng.random((H // 40, W // 40)).astype(np.float32)
brume = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(50))).astype(np.float32) / 255
bg += (np.clip((brume - 0.4) * 2.0, 0, 1) * np.clip(1 - r, 0, 1))[..., None] * np.array([6, 40, 90], np.float32)
bg = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))

# rayons de lumière qui partent de la porte (derrière tout)
ray = calque_masque()
dr = ImageDraw.Draw(ray)
for k in range(26):
    ang = rnd.uniform(0, 2 * math.pi)
    w = rnd.uniform(0.012, 0.045)
    ln = 2400
    dr.polygon([(CX, CY), (CX + ln * math.cos(ang - w), CY + ln * math.sin(ang - w)), (CX + ln * math.cos(ang + w), CY + ln * math.sin(ang + w))], fill=rnd.randint(40, 120))
bg = lueur(bg, ray, (120, 200, 255), 16, 0.38)

# ondes sonores concentriques (phonk, discrètes) : anneaux légèrement tremblés, dédoublés en bleu / cyan
ondes = calque_masque()
do = ImageDraw.Draw(ondes)
for k in range(9):
    rad = 470 + k * 120
    a = int(210 * (1 - k / 10) ** 1.5)
    for dec, _ in ((0, 0), (7, 1)):
        pts = []
        for i in range(0, 361, 3):
            th = math.radians(i)
            rr = rad * (1 + 0.011 * math.sin(7 * th + k * 1.3) + 0.006 * math.sin(13 * th - k))
            pts.append((CX + dec + rr * math.cos(th) * 0.86, CY + rr * math.sin(th)))
        do.line(pts, fill=a if dec == 0 else a // 2, width=6 if dec == 0 else 4, joint="curve")
bg = lueur(bg, ondes, (30, 140, 255), 3, 1.0)
bg = lueur(bg, ondes, (150, 235, 255), 0, 0.35)

# colonnes d'égaliseur (rappel de la rue), bleu → cyan, très discrètes, en haut à gauche de la porte
eq = calque_masque()
de = ImageDraw.Draw(eq)
hs = [60, 110, 150, 90, 170, 120, 70, 150, 100, 60, 130, 90]
for i, h in enumerate(hs):
    x0 = 52 + i * 38
    for j in range(int(h // 24)):
        y1 = 808 - j * 24
        de.rectangle((x0, y1 - 18, x0 + 26, y1), fill=int(150 * (1 - j / 12)) + 35)
bg = lueur(bg, eq, BLEU, 1.2, 0.6)
bg = lueur(bg, eq, (110, 220, 255), 0, 0.22)

# distorsion : tranches décalées + aberration chromatique (fond seulement)
arr = np.asarray(bg).copy()
for (y0, y1, dx) in [(1568, 1580, 24), (1180, 1188, -18)]:
    band = np.roll(arr[y0:y1], dx, axis=1)
    if dx > 0:
        band[:, :dx] = arr[y0:y1, :1]
    else:
        band[:, dx:] = arr[y0:y1, -1:]
    arr[y0:y1] = band
def decale(c, d):
    o = np.roll(c, d, axis=1)
    if d > 0:
        o[:, :d] = c[:, :1]
    else:
        o[:, d:] = c[:, -1:]
    return o


arr[..., 0] = decale(arr[..., 0], 7)
arr[..., 2] = decale(arr[..., 2], -7)
bg = Image.fromarray(arr)

# ------------------------------------------------------------------ 2. la porte : chambre sombre, le double couché en grand, le moniteur complet au-dessus
ww, wh = WX1 - WX0, WY1 - WY0


def nuit_de(img, g=2.5, tint=(0.14, 0.42, 1.0), expo=0.78):
    a = np.asarray(img).astype(np.float32) / 255
    return Image.fromarray(np.clip((a ** g) * np.array(tint, np.float32) * expo * 255, 0, 255).astype(np.uint8))


# (a) moniteur cardiaque complet (rendu « moni », t = 37 s), en haut de l'ouverture
moni = L.charger(BRUT / "miniature-brut-moni.png")
SM = 0.42
MY = -221  # y de collage du rendu réduit dans la fenêtre : le cadre du moniteur commence à y = 22
moni_s = nuit_de(moni.resize((int(W * SM), int(H * SM)), Image.LANCZOS), g=2.2, tint=(0.16, 0.45, 1.0), expo=0.85)
win = Image.new("RGB", (ww, wh), tuple(int(c) for c in np.asarray(moni_s)[40, 30]))
win.paste(moni_s, (0, MY))
wdraw = ImageDraw.Draw(win)
# écran repeint : fond noir quadrillé + ligne ECG (le cœur repart : pics de plus en plus rapprochés et hauts)
sx0, sy0, sx1, sy1 = int(142 * SM), int(652 * SM) + MY, int(1000 * SM), int(1200 * SM) + MY
wdraw.polygon([(sx0, sy0), (sx1, sy0 - 5), (sx1, sy1 - 4), (int(310 * SM), sy1 - 4), (int(310 * SM), int(1100 * SM) + MY), (sx0, int(1100 * SM) + MY)], fill=(0, 12, 24))
for gx_ in range(sx0 + 6, sx1, 20):
    wdraw.line((gx_, sy0 - 4, gx_, sy1 - 4), fill=(5, 44, 62), width=1)
for gy_ in range(sy0 + 6, sy1, 20):
    wdraw.line((sx0, gy_, sx1, gy_), fill=(5, 44, 62), width=1)
yb = sy0 + int((sy1 - sy0) * 0.66)
ecg_w = [(sx0 + 4, yb)]
x = sx0 + 4
for i, (gap, amp) in enumerate([(52, 22), (44, 48), (38, 78), (32, 112), (28, 140), (26, 150)]):
    x += gap
    ecg_w += [(x - 8, yb), (x - 3, yb - amp * 0.12), (x + 2, yb + amp * 0.18), (x + 7, yb - amp), (x + 13, yb + amp * 0.42), (x + 18, yb)]
    x += 22
ecg_w += [(sx1 - 2, yb)]
pic = ecg_w[-9]
ecg = Image.new("L", (ww, wh), 0)
ImageDraw.Draw(ecg).line(ecg_w, fill=255, width=7, joint="curve")
ecg_full = calque_masque()
ecg_full.paste(ecg, (WX0, WY0))
pic_full = (WX0 + pic[0], WY0 + pic[1])

# (b) le double, couché dans le lit, vu du pied : rendu « patient » (t = 37 s), visage de Kaï, éclairé par la lueur froide du moniteur
pat = Image.open(BRUT / "miniature-brut-patient.png").convert("RGB")
dp = ImageDraw.Draw(pat)
for (p0, p1) in [((420, 668), (522, 652)), ((600, 656), (702, 670))]:  # sourcils de Kaï (détendus), même teinte que les siens
    dp.line([p0, p1], fill=(26, 24, 26), width=22)
    for q in (p0, p1):
        dp.ellipse((q[0] - 11, q[1] - 11, q[0] + 11, q[1] + 11), fill=(26, 24, 26))
SP = 0.72
PX0, PY0 = 242, 351  # fenêtre source (632 x 1243) du brut « patient »
patch_src = pat.crop((PX0, PY0, PX0 + int(ww / SP) + 1, PY0 + int((wh - 275) / SP) + 1))
patch = nuit_de(patch_src, g=1.45, tint=(0.52, 0.80, 1.0), expo=0.95).resize((ww, wh - 275), Image.LANCZOS)
# lumière : le visage est le point le plus clair, le reste plonge dans l'ombre
px, py = np.meshgrid(np.arange(ww, dtype=np.float32), np.arange(wh - 275, dtype=np.float32))
fcx, fcy = (541 - PX0) * SP, (700 - PY0) * SP
dist = np.hypot((px - fcx) / 300, (py - fcy) / 330)
lum = 0.38 + 0.9 * np.exp(-dist ** 2 * 1.6)
patch = Image.fromarray(np.clip(np.asarray(patch).astype(np.float32) * lum[..., None] + np.exp(-dist ** 2 * 2.0)[..., None] * np.array([6, 22, 40]), 0, 255).astype(np.uint8))
fond = np.clip((np.arange(wh - 275, dtype=np.float32) - 8) / 100, 0, 1)[:, None] * np.ones((1, ww), np.float32)
win.paste(patch, (0, 275), Image.fromarray((fond * 255).astype(np.uint8)))
cr_full = Image.new("RGB", (W, H), (0, 0, 0))
cr_full.paste(win, (WX0, WY0))
# lueurs : ECG, puis lumière cyan du moniteur sur le double
cr_full = lueur(cr_full, ecg_full, (0, 190, 255), 20, 1.7)
cr_full = lueur(cr_full, ecg_full, (60, 235, 255), 5, 1.0)
cr_full = lueur(cr_full, ecg_full.filter(ImageFilter.MinFilter(3)), (255, 255, 255), 1.0, 1.0)
cr_full = L.halo(cr_full, pic_full[0], pic_full[1], 260, (60, 210, 255), 0.9)
fx, fy = WX0 + fcx, WY0 + 275 + fcy
cr_full = L.halo(cr_full, fx, fy - 40, 520, (70, 170, 255), 0.45)

# fenêtre : on découpe l'ouverture
masque_fen = calque_masque()
ImageDraw.Draw(masque_fen).rectangle((WX0, WY0, WX1, WY1), fill=255)
im = Image.composite(cr_full, bg, masque_fen)

# ------------------------------------------------------------------ 3. porte blanche extrêmement lumineuse : cadre, battant entrouvert, bloom
EP = 34
cadre = calque_masque()
dc = ImageDraw.Draw(cadre)
dc.rectangle((WX0 - EP, WY0 - EP, WX1 + EP, WY1 + 12), fill=255)
dc.rectangle((WX0, WY0, WX1, WY1 + 12), fill=0)
# battant ouvert vers nous, charnière à droite : bord libre plus haut et plus proche
battant = calque_masque()
ImageDraw.Draw(battant).polygon([(WX1, WY0 - 6), (WX1, WY1 + 6), (WX1 - 50, WY1 + 50), (WX1 - 50, WY0 - 56)], fill=255)
tm = calque_masque()
ImageDraw.Draw(tm).polygon([(WX1, WY0 - 6), (WX1, WY1 + 6), (WX1 - 50, WY1 + 50), (WX1 - 50, WY0 - 56)], fill=255)
porte = np.maximum(np.asarray(cadre), np.asarray(battant))
porte_m = Image.fromarray(porte)
# ombre portée du battant sur l'ouverture
ombre_b = battant.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.5))
im = Image.composite(Image.new("RGB", (W, H), (0, 0, 8)), im, ImageChops.multiply(ombre_b, masque_fen))
# matière du cadre / battant : blanc très lumineux, très légère teinte froide, côté ombre du battant un peu plus bleu
blanc = np.zeros((H, W, 3), np.float32) + np.array([246, 251, 255], np.float32)
face_b = np.clip((xx - (WX1 - 50)) / 50, 0, 1)[..., None]
blanc = np.where(np.asarray(battant)[..., None] > 0, blanc * (0.80 + 0.2 * (1 - face_b)) + np.array([0, 4, 16]) * face_b, blanc)
im = Image.composite(Image.fromarray(np.clip(blanc, 0, 255).astype(np.uint8)), im, porte_m.filter(ImageFilter.GaussianBlur(0.8)))
# bloom : lumière qui déborde de la porte
for rad, al, col in [(10, 1.0, (255, 255, 255)), (34, 0.95, (220, 240, 255)), (90, 0.85, (130, 205, 255)), (200, 0.7, (40, 140, 255)), (380, 0.55, (20, 90, 255))]:
    im = lueur(im, porte_m, col, rad, al)
# lueur du cœur de l'ouverture (le point lumineux central)
im = L.halo(im, CX, CY - 40, 620, (150, 215, 255), 0.35)
# lumière de la porte répandue sur le sol / vers le spectateur
spill = calque_masque()
ImageDraw.Draw(spill).polygon([(WX0 - 20, WY1 + 20), (WX1 + 10, WY1 + 20), (WX1 + 190, 1700), (WX0 - 340, 1700)], fill=170)
spill = Image.fromarray((np.asarray(spill).astype(np.float32) * np.clip(1 - (yy - WY1) / 230, 0, 1)).astype(np.uint8))
im = lueur(im, spill, (120, 200, 255), 24, 0.7)

# ------------------------------------------------------------------ 4. Kaï, premier plan, terrifié, face à la porte (incrustation du fond vert)
k = np.asarray(Image.open(BRUT / "miniature-brut-kai.png").convert("RGB")).astype(np.float32)
rr_, gg_, bb_ = k[..., 0], k[..., 1], k[..., 2]
vert = np.clip((gg_ - np.maximum(rr_, bb_) - 25) / 70, 0, 1)
alpha = 1 - vert
k[..., 1] = np.where(vert > 0, np.minimum(gg_, np.maximum(rr_, bb_) + 6), gg_)
fg = Image.fromarray(np.clip(k, 0, 255).astype(np.uint8))
al = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
SK = 0.72
OX, OY = -240, 437
fg = L.etalonner(fg, contraste=1.2, saturation=1.0, luminosite=0.95, teinte=(170, 210, 255), force_teinte=0.45)
fg_s = fg.resize((int(W * SK), int(H * SK)), Image.LANCZOS)
al_s = al.resize((int(W * SK), int(H * SK)), Image.LANCZOS)
cal = Image.new("RGB", (W, H), (0, 0, 0))
cal.paste(fg_s, (OX, OY))
mk = calque_masque()
mk.paste(al_s, (OX, OY))
# le corps s'enfonce dans le noir en bas (zone interdite) ; pas de reste du lit
fade = np.clip(1 - (yy - 1470) / 150, 0, 1)
mk = Image.fromarray((np.asarray(mk).astype(np.float32) * fade).astype(np.uint8))
# éclairage venant de la porte (côté droit) : lumière bleutée sur le visage, ombre côté gauche
cal_a = np.asarray(cal).astype(np.float32)
lumi = np.clip((xx - 60) / 520, 0, 1) ** 1.3
cal_a = cal_a * (0.72 + 0.5 * lumi[..., None]) + lumi[..., None] * np.array([8, 34, 80], np.float32)
cal = Image.fromarray(np.clip(cal_a, 0, 255).astype(np.uint8))
# lueur derrière lui + liseré lumineux (contre-jour de la porte) sur le côté droit
glow_bg = lueur(im, mk.filter(ImageFilter.MaxFilter(21)), (60, 160, 255), 30, 0.5)
im = glow_bg
im = Image.composite(cal, im, mk)
bord = ImageChops.subtract(mk, ImageChops.offset(mk, -16, 0))
bord = ImageChops.multiply(bord, Image.fromarray((np.clip((xx - 150) / 300, 0, 1) * 255).astype(np.uint8)))
im = lueur(im, bord, (180, 235, 255), 2.5, 1.3)
im = lueur(im, bord, (60, 170, 255), 10, 1.0)

# goutte de sueur froide sur la tempe (peur)
def pk(x, y):
    return (x * SK + OX, y * SK + OY)
gx0, gy0 = pk(900, 850)
goutte = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dg = ImageDraw.Draw(goutte)
dg.polygon([(gx0, gy0 - 34), (gx0 - 15, gy0 + 6), (gx0 + 15, gy0 + 6)], fill=(170, 230, 255, 235))
dg.ellipse((gx0 - 16, gy0 - 8, gx0 + 16, gy0 + 24), fill=(170, 230, 255, 245))
dg.ellipse((gx0 - 8, gy0 - 2, gx0 - 2, gy0 + 10), fill=(255, 255, 255, 255))
im = Image.alpha_composite(im.convert("RGBA"), goutte.filter(ImageFilter.GaussianBlur(0.7))).convert("RGB")

# ------------------------------------------------------------------ 5. éléments phonk secondaires : petit cowbell stylisé qui vibre
def cowbell(im, cx, cy, ech=1.0, ang=-12):
    """Vrai cowbell : cloche évasée (tronc de pyramide) vue d'un peu dessous, ouverture sombre, anse à barre, reflet métallique."""
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))

    def P(pts):
        return [(cx + (x * ca - y * sa) * ech, cy + (x * sa + y * ca) * ech) for (x, y) in pts]
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.polygon(P([(-18, -62), (-12, -62), (-12, -50), (-18, -50)]), fill=(150, 195, 240, 255))  # anse : montants + barre
    d.polygon(P([(12, -62), (18, -62), (18, -50), (12, -50)]), fill=(150, 195, 240, 255))
    d.polygon(P([(-22, -72), (22, -72), (22, -62), (-22, -62)]), fill=(200, 235, 255, 255))
    d.polygon(P([(-46, 46), (46, 46), (64, 58), (-28, 58)]), fill=(3, 14, 52, 255))  # ouverture vue d'un peu dessous
    d.polygon(P([(26, -50), (46, -58), (66, 50), (46, 46)]), fill=(14, 62, 170, 255))  # flanc droit dans l'ombre
    d.polygon(P([(-26, -50), (26, -50), (46, -58), (-6, -58)]), fill=(225, 246, 255, 255))  # dessus
    for i, col in enumerate([(205, 238, 255), (130, 205, 255), (60, 150, 245), (32, 108, 225)]):  # face avant : dégradé métallique
        x0 = -26 + i * 13
        d.polygon(P([(x0, -50), (x0 + 13.5, -50), (x0 * 1.77 + 24, 46) if False else (-46 + (i + 1) * 23.1, 46), (-46 + i * 23, 46)]), fill=(*col, 255))
    d.line(P([(-14, -44), (-30, 40)]), fill=(255, 255, 255, 200), width=max(2, int(4 * ech)))  # reflet
    d.line(P([(-46, 46), (46, 46)]), fill=(220, 245, 255, 255), width=max(2, int(4 * ech)))  # lèvre
    out = Image.alpha_composite(im.convert("RGBA"), c.filter(ImageFilter.GaussianBlur(0.6)))
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(P([(-26, -50), (26, -50), (66, 50), (-46, 46)]), fill=255)
    out = lueur(out.convert("RGB"), m, (40, 170, 255), 24, 0.9)
    v = Image.new("L", (W, H), 0)
    dv = ImageDraw.Draw(v)
    for sgn in (-1, 1):
        for i, rad in enumerate((96, 126, 156)):
            dv.arc((cx - rad, cy - rad, cx + rad, cy + rad), (0 if sgn > 0 else 180) - 24 + ang, (0 if sgn > 0 else 180) + 24 + ang, fill=int(235 - i * 60), width=6)
    out = lueur(out, v, (30, 170, 255), 4, 1.0)
    return lueur(out, v, (200, 245, 255), 0, 0.4)


im = cowbell(im, 215, 590, 1.25, -10)

# ------------------------------------------------------------------ 6. lumière, particules, vignette, grain
im = L.particules(im, n=140, couleur=(150, 225, 255), graine=9, zone=(0, 460, W, 1560), taille=(1.5, 5.0), alpha=(70, 210))
im = L.vignette(im, force=0.6, rayon=0.55, cy=0.5)
im = L.etalonner(im, contraste=1.08, saturation=1.08)
im = L.bruit_film(im, 5.0)

# ------------------------------------------------------------------ 7. texte : 2 lignes capitales, contour sombre + ombre + halo cyan
kw = dict(contour=(2, 8, 34), epaisseur_contour=0.13, ombre=(0, 4, 22), halo_couleur=(0, 150, 255))
im, bb1, t1 = L.texte_adapte(im, [TEXTE[0]], 195, 170, marge_texte=6, remplissage=(255, 255, 255), **kw)
im, bb2, t2 = L.texte_adapte(im, [TEXTE[1]], 375, 190, marge_texte=6, degrade=((255, 255, 255), (115, 225, 255)), **kw)
for nom, bb in ((TEXTE[0], bb1), (TEXTE[1], bb2)):
    L.verifier_zone(bb, nom)
    print(nom, bb)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
poids = L.exporter(im, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", im.size, "| tailles texte", t1, t2)
