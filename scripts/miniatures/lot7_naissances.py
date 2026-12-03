"""
Miniature lot 7 · VIDEO_02_NAISSANCES (récit `bebes-horloge`) — « OÙ SONT LES VIEUX ? ».
100 % local : rendus 3D bruts du moteur (Remotion/Three.js) + Pillow/numpy. Régénération des bruts (un seul rendu à la fois, `flock`) :
  for n in bebe_a bebe_c horloge rangee; do
    flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature bebes-horloge scripts/miniatures/lot7_naissances_$n.json
  done
  python3 scripts/miniatures/lot7_naissances.py
Bruts (caméras : scripts/miniatures/lot7_naissances_<nom>.json) :
  bebe_a  = visage du bébé 13 en plongée, lunettes d'Odette (verre gauche fêlé), t = 41,9 s (plan s06p2), fov 30,5 : source nette des lunettes ;
  bebe_c  = même caméra, fov 42 : la tête entière (cube low-poly) avec la couverture ;
  horloge = cadran de la tour de la mairie, de face, t = 30 s (aiguilles qui reculent) ;
  rangee  = salle des 47 berceaux numérotés en perspective, t = 10 s.
Sortie : output/video_02_naissances/miniature.jpg (1080x1920).
Composition : fond rouge brûlé ; cadran monumental doré derrière ; couloir de berceaux (rangée symétrique, mêmes bruts) qui fuit vers la tête ;
le bébé 13 au premier plan (tête de la vidéo, étalonnée chaud), lunettes d'Odette agrandies (zoom du brut net bebe_a), verre fêlé,
yeux fixes ; halos, brume, poussière dorée, texte intégré.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
import miniature_lib as L
from miniature_lib import H, W

BRUT = Path("histoires/sorties/bebes-horloge")
SORTIE = Path("output/video_02_naissances/miniature.jpg")
TEXTE = ["OÙ SONT", "LES VIEUX ?"]  # " ".join(TEXTE) == "OÙ SONT LES VIEUX ?"
assert " ".join(TEXTE) == "OÙ SONT LES VIEUX ?"
DEBUG = "--debug" in sys.argv
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
rng = np.random.default_rng(73)


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def screen(base, couleur, a):
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - np.clip(a, 0, 1)[..., None] * c / 255)


def rampe(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out


def charger_brut(nom):
    return Image.open(BRUT / f"miniature-brut-{nom}.png").convert("RGB")


def lueur_radiale(cx, cy, rx, ry, p=1.5):
    return np.clip(1 - np.hypot((xx - cx) / rx, (yy - cy) / ry), 0, 1) ** p


# ============================================================ 1. CADRAN monumental (brut 3D de la tour)
CLK_CX, CLK_CY = 540, 585  # centre du cadran dans la composition
hor = charger_brut("horloge")
hor = hor.transform((W, H), Image.AFFINE, (1, 0, 0, 0, 1, -(CLK_CY - 583)), resample=Image.BICUBIC, fillcolor=(40, 30, 50))
h = arr(hor)
lum = (0.3 * h[..., 0] + 0.55 * h[..., 1] + 0.15 * h[..., 2]) / 255.0
r_cl = np.hypot(xx - CLK_CX, yy - CLK_CY)
# dégradé « braise » : sombre = rouge sang, clair = or ; le cadran crème devient or incandescent
cad = rampe(np.clip(lum, 0, 1) ** 1.6, [(0.0, (10, 1, 2)), (0.28, (60, 8, 6)), (0.48, (120, 28, 10)), (0.70, (205, 92, 18)), (0.86, (246, 160, 40)), (1.0, (255, 214, 110))])
# aiguilles (gris-violet du brut) : presque noires, elles doivent se lire sur l'or
mh = ((h[..., 0] > 85) & (h[..., 0] < 150) & (np.abs(h[..., 2] - h[..., 0]) < 20) & (np.abs(h[..., 0] - h[..., 1]) < 16) & (np.hypot(xx - CLK_CX, yy - CLK_CY) < 470)).astype(np.float32)
mh = np.asarray(flou(img(mh * 255), 1.2)).astype(np.float32) / 255
cad = cad * (1 - mh[..., None]) + np.array([26, 2, 3], np.float32) * mh[..., None]
# le fond derrière la tour (hors cadran) est neutre : on le noie dans l'ombre rouge, avec un halo incandescent autour du cadran
base = np.zeros((H, W, 3), np.float32)
base[:] = rampe(np.clip(1 - yy / H, 0, 1) * 0.35, [(0, (20, 2, 3)), (1, (60, 8, 6))])
base = screen(base, (255, 90, 15), lueur_radiale(CLK_CX, CLK_CY, 950, 950, 1.3) * 0.65)
base = screen(base, (255, 40, 10), lueur_radiale(CLK_CX, CLK_CY, 760, 760, 2.2) * 0.35)
# lumière sur le cadran : cœur très chaud, bords plus sombres (profondeur), aiguilles et chiffres restent sombres
eclat = 0.62 + 0.55 * np.clip(1 - r_cl / 520, 0, 1) ** 1.1
cad = np.clip(cad * eclat[..., None], 0, 255)
cad = screen(cad * (1 - mh[..., None] * 0.0), (255, 150, 40), np.clip(1 - r_cl / 400, 0, 1) ** 2.2 * 0.35 * (1 - mh))
cad = cad * (1 - mh[..., None]) + np.array([26, 2, 3], np.float32) * mh[..., None]
dans_cadran = np.clip((640 - r_cl) / 6, 0, 1)
base = base * (1 - dans_cadran[..., None]) + cad * dans_cadran[..., None]
# assombrit le haut (le texte repose dessus)
base = base * (0.55 + 0.45 * np.clip(1 - np.hypot((xx - 540) / 700, (yy - 700) / 640), 0, 1) ** 0.7)[..., None]
bg = img(base)


# ============================================================ 2. couloir de berceaux (brut « rangee », moitié gauche en miroir) sous le cadran
ran = charger_brut("rangee")
ran_g = ran.crop((0, 0, 610, H))
sym = Image.new("RGB", (1220, H))
sym.paste(ran_g, (0, 0))
sym.paste(ran_g.transpose(Image.FLIP_LEFT_RIGHT), (610, 0))
SC, VPX, VPY = 1.12, 540, 1040
sym = sym.resize((int(1220 * SC), int(H * SC)), Image.LANCZOS)
ox, oy = int(VPX - 610 * SC), int(VPY - 960 * SC)
cor = Image.new("RGB", (W, H), (10, 1, 2))
cor.paste(sym, (ox, oy))
c = arr(cor)
lum_c = (0.3 * c[..., 0] + 0.55 * c[..., 1] + 0.15 * c[..., 2]) / 255.0
cr = rampe(np.clip(lum_c, 0, 1) ** 1.5, [(0.0, (8, 1, 2)), (0.3, (62, 8, 6)), (0.55, (150, 40, 14)), (0.75, (225, 100, 24)), (1.0, (255, 218, 120))])
# lumière : tout s'éteint vers le haut (le cadran règne) et sur les côtés ; le point de fuite derrière la tête brille
tombe = np.clip((yy - 880) / 330, 0, 1) ** 1.1
cr = cr * (0.10 + 0.9 * tombe)[..., None] * (0.55 + 0.45 * np.clip(1.15 - np.hypot((xx - 540) / 760, (yy - 1250) / 760), 0, 1))[..., None]
cr = screen(cr, (255, 120, 20), lueur_radiale(VPX, VPY + 20, 380, 300, 1.4) * 0.8)
cr = screen(cr, (255, 60, 12), lueur_radiale(VPX, VPY + 200, 900, 520, 1.6) * 0.30)
m_cor = np.clip((yy - 860) / 260, 0, 1)
bgc = arr(bg)
bgc = bgc * (1 - m_cor[..., None]) + cr * m_cor[..., None]
bgc = np.maximum(bgc, cr * 0.9 * m_cor[..., None])
bg = img(bgc)

# ============================================================ 3. le bébé 13 : la tête de la vidéo (brut bebe_c) + lunettes d'Odette agrandies (brut net bebe_a)
SKIN = np.array([199, 186, 168], np.float32)
BLUSH = np.array([216, 165, 153], np.float32)
C = arr(charger_brut("bebe_c"))
A = arr(charger_brut("bebe_a"))


def non_peau(a, tol=9):
    return np.abs(a - SKIN).max(axis=2) > tol


def pas_joue(a):
    return np.abs(a - BLUSH).max(axis=2) > 14


# a) on efface les yeux / lunettes d'origine du brut c (peau unie), sans toucher aux joues, aux rides du front ni à la bouche
zone_c = (xx > 120) & (xx < 960) & (yy > 805) & (yy < 1042)
zone_j = (xx > 120) & (xx < 960) & (yy > 800) & (yy < 1100)
joue = ((C[..., 0] - C[..., 1]) > 17) & (C[..., 0] > 175) & zone_j  # joues rosées retirées (pâleur cireuse)
efface = (non_peau(C) & pas_joue(C) & zone_c) | joue
efface = np.asarray(img(efface * 255).filter(ImageFilter.MaxFilter(7))).astype(np.float32) / 255 > 0.5
efface &= zone_j
C2 = C.copy()
C2[efface] = SKIN

# b) calque de lunettes issu du brut net a : agrandi K fois par rapport à son échelle dans c (c = a réduit de 0.7096 autour du centre)
K = 1.42
S_AC = 0.7096 * K
PA, PC = (535.0, 900.0), (537.0, 903.0)
disc = np.zeros((H, W), bool)
for (cx, cy) in [(340, 905), (730, 890)]:
    disc |= np.hypot(xx - cx, yy - cy) < 200
rect = ((xx > 165) & (xx < 495) & (yy > 738) & (yy < 870)) | ((xx > 550) & (xx < 880) & (yy > 738) & (yy < 850))
bras = ((xx < 180) & (yy > 860) & (yy < 945)) | ((xx > 880) & (yy > 805) & (yy < 890))
reg = (disc | rect | bras) & (yy > 738) & (yy < 1070)
A = A.copy()
A[~pas_joue(A) | (((A[..., 0] - A[..., 1]) > 17) & (A[..., 0] > 175) & (A[..., 0] < 225) & (A[..., 2] > 130) & (A[..., 2] < 175) & (yy > 940))] = SKIN  # joues rosées -> peau
m_a = reg & non_peau(A) & pas_joue(A)
m_a_img = flou(img(np.asarray(img(m_a * 255).filter(ImageFilter.MaxFilter(3))).astype(np.float32)), 0.8)
aff = (1 / S_AC, 0, PA[0] - PC[0] / S_AC, 0, 1 / S_AC, PA[1] - PC[1] / S_AC)
A_w = img(A).transform((W, H), Image.AFFINE, aff, resample=Image.BICUBIC)
M_w = m_a_img.transform((W, H), Image.AFFINE, aff, resample=Image.BICUBIC)
Mw = arr(M_w)[..., None] / 255.0
# les trous des disques (peau claire à l'intérieur du verre) restent opaques : on ferme le masque dans les disques
disc_w = img((disc & (yy > 738) & (yy < 1070)) * 255).transform((W, H), Image.AFFINE, aff, resample=Image.BICUBIC)
Mw = np.maximum(Mw, (arr(disc_w)[..., None] / 255.0) * 1.0)
Cc = C2 * (1 - Mw) + arr(A_w) * Mw

# c) silhouette de la tête (polygone sur le brut c) + bras des lunettes qui dépassent
poly = [(108, 670), (206, 646), (210, 632), (798, 593), (803, 608), (900, 624), (1056, 1290), (968, 1545), (1080, 1535), (1080, 1920), (30, 1920), (38, 1618), (172, 1608), (95, 1365)]
mk = Image.new("L", (W, H), 0)
ImageDraw.Draw(mk).polygon(poly, fill=255)
mk = arr(mk) / 255.0
bras_w = np.maximum(Mw[..., 0], 0) * (1 - (np.abs(arr(A_w) - SKIN).max(axis=2) < 9))  # lunettes seules (hors peau) : peuvent dépasser de la tête
mask_tete = np.maximum(mk, np.clip(bras_w * 1.4, 0, 1))

# d) étalonnage chaud de la tête (classes de couleur du brut), avant le placement
Cl = Cc.copy()
R_, G_, B_ = Cl[..., 0], Cl[..., 1], Cl[..., 2]
peau = (R_ > 150) & (R_ < 215) & ((R_ - B_) > 14) & ((R_ - B_) < 48) & (np.abs(R_ - G_) < 22)
couv = ((B_ - R_) > 25) & (B_ > 195) & (B_ < 240) & (R_ < 215)       # bande de couverture bleue sur le front
lila = ((B_ - R_) > 40) & (B_ > 236)                                  # lange du bas
blanc = (R_ > 235) & (G_ > 238) & (B_ > 235)


def pm(m, r=1.3):
    return (np.asarray(flou(img(m * 255), r)).astype(np.float32) / 255)[..., None]


lum_p = (R_ / 199.0)[..., None]
Cl = Cl * (1 - pm(peau)) + np.clip(np.array([228, 152, 112], np.float32) * lum_p, 0, 255) * pm(peau)
Cl = Cl * (1 - pm(couv)) + np.array([176, 44, 22], np.float32) * (0.75 + 0.35 * (G_ / 202.0)[..., None]) * pm(couv)
Cl = Cl * (1 - pm(lila)) + np.array([112, 18, 14], np.float32) * pm(lila)
Cl = Cl * (1 - pm(blanc)) + np.array([255, 246, 226], np.float32) * pm(blanc)
Cc = np.clip(Cl, 0, 255)

# ============================================================ 4. placement de la tête sur le fond, lumière, halos
S_F, PIV_F = 0.83, (540.0, 1150.0)
aff_f = (1 / S_F, 0, 540 - 540 / S_F, 0, 1 / S_F, 903 - PIV_F[1] / S_F)
tete = img(Cc).transform((W, H), Image.AFFINE, aff_f, resample=Image.BICUBIC)
m_t = img(mask_tete * 255).transform((W, H), Image.AFFINE, aff_f, resample=Image.BICUBIC)
m_t = flou(m_t, 0.8)
mt = arr(m_t) / 255.0
t_ = arr(tete)
# lumière : le visage reçoit la lueur orange venue d'en bas (le couloir) et du cadran derrière ; bords et bas retombent dans le noir
cx_v, cy_v = 540, 1190
face = 0.50 + 0.62 * np.clip(1.05 - np.hypot((xx - cx_v) / 560, (yy - cy_v) / 640), 0, 1) ** 0.85
face *= np.clip(1.15 - np.clip((yy - 1500) / 330, 0, 1) * 0.95, 0.12, 1.1)
face *= 0.84 + 0.22 * np.clip((1000 - yy) / 260, -1, 1) * -1  # sous la couverture, le haut du visage plonge dans l'ombre
t_ = t_ * face[..., None]
t_ = np.clip(t_, 0, 255)
# lueur rouge qui monte du bas sur la joue gauche, braise dorée sur la droite (deux sources, contraste chaud/inquiétant)
t_ = screen(t_, (255, 40, 12), np.clip((xx < 420) * (1 - xx / 420), 0, 1) * np.clip((yy - 1000) / 400, 0, 1) * 0.28)
t_ = screen(t_, (255, 170, 60), np.clip((xx - 700) / 300, 0, 1) * np.clip(1 - np.abs(yy - 1050) / 380, 0, 1) * 0.22)

fond = arr(bg)
# ombre portée de la tête sur le couloir / halo incandescent derrière
ombre = arr(flou(m_t.filter(ImageFilter.MaxFilter(25)), 38)) / 255.0
fond = fond * (1 - 0.55 * ombre[..., None])
contour_ext = arr(flou(m_t.filter(ImageFilter.MaxFilter(9)), 22)) / 255.0 * (1 - mt)
fond = screen(fond, (255, 110, 20), contour_ext * 0.75)
out = fond * (1 - mt[..., None]) + t_ * mt[..., None]
# liseré de contre-jour sur la silhouette (côté cadran, en haut) : l'ancien est « éclairé de dos »
bord_int = np.clip(mt - arr(flou(m_t, 7)) / 255.0 * 0 - arr(m_t.filter(ImageFilter.MinFilter(9))) / 255.0, 0, 1)
bord_int = arr(flou(img(bord_int * 255), 2.2)) / 255.0
out = screen(out, (255, 190, 80), bord_int * np.clip((1250 - yy) / 600, 0, 1) * 0.8)
im = img(out)

# ---- sourcils : deux traits épais, rabattus vers le nez (regard dur de grand-mère), dessinés au-dessus des verres
def f_pt(u, v):
    """point du repère c -> composition"""
    return (540 + (u - 540) * S_F, PIV_F[1] + (v - 903) * S_F)


brows = Image.new("L", (W, H), 0)
db = ImageDraw.Draw(brows)
for sens in (-1, 1):
    cxu = 540 + sens * 140 * 1.0
    pts = [f_pt(540 + sens * 40, 806), f_pt(540 + sens * 150, 758), f_pt(540 + sens * 292, 738), f_pt(540 + sens * 300, 764), f_pt(540 + sens * 160, 800), f_pt(540 + sens * 44, 842)]
    db.polygon(pts, fill=255)
brows = flou(brows, 1.4)
bm = arr(brows)[..., None] / 255.0
out = out * (1 - bm * 0.93) + np.array([20, 3, 4], np.float32) * bm * 0.93
im = img(out)

if DEBUG:
    im.save("/tmp/claude-0/n_dbg_comp.jpg")
if DEBUG:
    Image.fromarray(np.clip(np.dstack([Cc, mask_tete * 255]), 0, 255).astype(np.uint8), "RGBA").save("/tmp/claude-0/n_dbg_tete.png")
    bg.save("/tmp/claude-0/n_dbg_bg.jpg")
    print("debug ok")
