"""
Miniature lot 8 · VIDEO_04_REGGAE (récit `reggae-remede`) — « TRISTE ? MET DU REGGAE ».
100 % local : rendus 3D bruts du moteur Remotion/Three.js (monde conte/reggae) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature reggae-remede scripts/miniatures/lot8_reggae_<nom>.json
  pour <nom> dans : nar      (le narrateur en larmes, gros plan, rue sous la pluie, t = 22,3 s, fond vert incrustable),
                    chien2   (le chien au casque de DJ, vu de 3/4 en plongée sur l'estrade, t = 51,6 s, fond vert incrustable),
                    salle_e2 (la salle souterraine vue en plongée depuis le fond : foule noire aux contours néon, mur de LED, DJ, t = 33 s),
                    salle_e1 (même salle, couloir central symétrique : sert à compléter la foule dense en bas à droite, t = 33 s).
  (salle_a/b/c/d et chien : essais de cadrage, non utilisés.)
  python3 scripts/miniatures/lot8_reggae.py
Sortie : output/video_04_reggae/miniature.jpg (1080×1920).
Composition : fond = la salle (miroir horizontal) dont les teintes néon sont remappées vers jaune / vert / rouge / noir (palette reggae) ;
au premier plan, le narrateur détouré, en larmes, tout froid (reflets cyan) éclairé de chaud par la fête derrière lui, la laisse rouge vide au poing ;
le chien au casque (la mascotte) en bas à gauche, queue levée ; rayons jaune/rouge, fumée, notes, texte intégré en haut (froid « TRISTE ? », chaud « MET DU REGGAE »).
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

sys.path.insert(0, "scripts")
import miniature_lib as L

BRUT = Path("histoires/sorties/reggae-remede")
SORTIE = Path("output/video_04_reggae/miniature.jpg")
W, H = L.W, L.H
TEXTE = ["TRISTE ?", "MET DU", "REGGAE"]  # " ".join(TEXTE) == "TRISTE ? MET DU REGGAE"
assert " ".join(TEXTE) == "TRISTE ? MET DU REGGAE"

JAUNE = (255, 214, 20)
VERT = (30, 200, 70)
ROUGE = (235, 30, 25)
NOIR = (6, 8, 4)
CYAN = (70, 200, 255)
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
    """(rgb dévert, alpha 0..1) d'un brut sur fond vert (le vert de brouillard n'est pas un vert pur : g - max(r, b) > 25)."""
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def composante(masque, seed, seuil=0.5):
    m = Image.fromarray(((masque > seuil) * 255).astype(np.uint8)).copy()
    ImageDraw.floodfill(m, seed, 128)
    return (np.asarray(m) == 128).astype(np.float32)


def remplir_trous(masque_bin):
    """Remplit les trous d'un masque binaire (HxW float 0/1) : tout ce qui n'est pas relié au bord extérieur."""
    inv = Image.fromarray(((1 - masque_bin) * 255).astype(np.uint8)).copy()
    ImageDraw.floodfill(inv, (0, 0), 128)
    ext = np.asarray(inv) == 128
    return (~ext).astype(np.float32)


def affine(im, S, ox, oy, fill=(0, 0, 0), sortie=(W, H)):
    """Échelle S puis translation : (x, y) du brut -> (S x + ox, S y + oy)."""
    return im.transform(sortie, Image.AFFINE, (1 / S, 0, -ox / S, 0, 1 / S, -oy / S), resample=Image.BICUBIC, fillcolor=fill)


# =============================================================== 1. fond : la salle, teintes remappées vers la palette reggae
KN_IN = [0, 25, 60, 110, 160, 178, 200, 225, 250, 285, 305, 335, 360]
KN_OUT = [0, 40, 58, 112, 125, 104, 88, 58, 128, 138, -8, 6, 0]


def rasta(salle_im):
    """Remappe les teintes néon (rose, violet, cyan, bleu) vers rouge / vert / jaune ; le sol et les murs violets deviennent noir chaud."""
    hsv = np.asarray(salle_im.convert("HSV")).astype(np.float32)
    h_deg = hsv[..., 0] * 360.0 / 255.0
    hsv[..., 0] = np.mod(np.interp(h_deg, KN_IN, KN_OUT), 360.0) * 255.0 / 360.0
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.08, 0, 255)
    f = np.asarray(Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")).astype(np.float32)
    lum_f = 0.299 * f[..., 0] + 0.587 * f[..., 1] + 0.114 * f[..., 2]
    sombre_m = np.clip(1 - lum_f / 150.0, 0, 1) ** 1.2
    f = f * (1 - 0.55 * sombre_m[..., None]) + sombre_m[..., None] * np.array([6, 14, 8], np.float32) * 0.55
    return img(f * 0.95)


# miroir : le DJ et le mur de LED passent à droite du narrateur (E2) ; la foule dense du couloir (E1) complète le bas à droite
fond2 = rasta(ImageOps.mirror(L.charger(BRUT / "miniature-brut-salle_e2.png")))
fond1 = rasta(L.charger(BRUT / "miniature-brut-salle_e1.png"))
mx_ = np.clip((xx - 470) / 170.0, 0, 1) * np.clip((yy - 860) / 110.0, 0, 1)
fond = arr(fond2) * (1 - mx_[..., None]) + arr(fond1) * mx_[..., None]
base = img(fond).filter(ImageFilter.GaussianBlur(1.6))
# lumière d'ambiance jaune/rouge au fond de la salle (côté DJ)
b = arr(base)
b = screen(b, JAUNE, np.clip(1 - np.hypot((xx - 780) / 520, (yy - 880) / 430), 0, 1) ** 1.8 * 0.30)
b = screen(b, ROUGE, np.clip(1 - np.hypot((xx - 960) / 380, (yy - 1250) / 520), 0, 1) ** 1.8 * 0.32)
b = screen(b, VERT, np.clip(1 - np.hypot((xx - 120) / 420, (yy - 760) / 420), 0, 1) ** 1.8 * 0.28)
base = img(b)

# rayons de soleil reggae derrière la tête du narrateur (jaune / rouge alternés)
CX, CY = 315, 1010
ang = np.arctan2(yy - CY, xx - CX)
rayons = (np.sin(ang * 14.0 + 0.3) > 0.1).astype(np.float32)
rayons = np.asarray(img(rayons * 255).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255.0
dist = np.hypot(xx - CX, yy - CY)
fen = np.clip(1 - dist / 1300.0, 0, 1) ** 1.4 * np.clip((dist - 150) / 120.0, 0, 1)
b = arr(base)
col_r = np.where(np.sin(ang * 14.0 + 0.3)[..., None] > 0.62, np.array(JAUNE, np.float32), np.array([255, 80, 30], np.float32))
b = 255 - (255 - b) * (1 - (rayons * fen * 0.46)[..., None] * col_r / 255.0)
base = img(b)
# halo chaud autour de la tête (la fête dans son dos)
b = arr(base)
b = screen(b, (255, 190, 40), np.clip(1 - dist / 560.0, 0, 1) ** 1.6 * 0.55)
base = img(b)

# bloom néon : les contours des silhouettes, les barres de LED et les spots rayonnent
b = arr(base)
lum_b = 0.299 * b[..., 0] + 0.587 * b[..., 1] + 0.114 * b[..., 2]
vif = np.clip((lum_b - 95) / 110.0, 0, 1)[..., None] * b
bloom = arr(flou(img(vif), 11))
b = 255 - (255 - b) * (1 - np.clip(bloom * 1.0, 0, 255) / 255.0)
base = img(b)

# lasers vert / jaune / rouge qui traversent la salle derrière lui
las = [((985, -20), (60, 1500), (40, 255, 90), 5), ((1075, 260), (330, 1560), (255, 235, 40), 4), ((720, -20), (1080, 1250), (255, 50, 40), 4), ((20, 80), (700, 900), (255, 235, 40), 3)]
for (p0, p1, col, ep) in las:
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).line([p0, p1], fill=255, width=ep)
    b = arr(base)
    b = screen(b, col, m01(flou(m, 14)) * 1.6)
    b = screen(b, col, m01(flou(m, 4)) * 1.2)
    b = screen(b, (255, 255, 255), m01(flou(m, 1.0)) * 0.9)
    base = img(b)

# =============================================================== 2. le narrateur : détouré, en larmes, froid
nar = Image.open(BRUT / "miniature-brut-nar.png").convert("RGB")
n_rgb, n_al = cle_vert(nar)
n_al = composante(n_al, (480, 1000)) * (n_al > 0.5)
n_al = remplir_trous(n_al) * 1.0
n_img = img(n_rgb)
# tonalité froide, plus contrastée ; le visage reçoit un reflet cyan (tristesse), les larmes brillent
na = arr(n_img)
na = na * np.array([0.86, 1.0, 1.12], np.float32)
n_img = L.etalonner(img(na), contraste=1.22, saturation=1.25, luminosite=1.04)
dn = ImageDraw.Draw(n_img)
for tx0, ty0 in ((404, 1020), (578, 1020)):  # larmes : reflet blanc brillant
    dn.line([(tx0 - 3, ty0 + 6), (tx0 + 5, ty0 + 56)], fill=(230, 250, 255), width=5)
# une grosse goutte qui tombe de l'œil gauche (côté caméra) le long de la joue
dn.polygon([(396, 1108), (380, 1148), (412, 1148)], fill=(120, 205, 250))
dn.ellipse((380, 1132, 412, 1164), fill=(120, 205, 250))
dn.ellipse((386, 1140, 394, 1152), fill=(255, 255, 255))
S_N, OX_N, OY_N = 0.72, 315 - 487 * 0.72, 1010 - 1000 * 0.72
n_rgb_t = affine(n_img, S_N, OX_N, OY_N)
n_al_t = affine(img(n_al * 255).convert("RGB"), S_N, OX_N, OY_N).convert("L")
fade = np.clip(1 - (yy - 1545) / 110, 0, 1)  # le bas du corps se perd dans la fumée (zone interdite)
mk = flou(img(arr(n_al_t) * fade), 0.8)
mkf = m01(mk)

# ombre portée sombre derrière le narrateur + lueur chaude de contour pour le détacher
b = arr(base)
sombre = m01(flou(mk.filter(ImageFilter.MaxFilter(25)), 36))
b = b * (1 - 0.55 * sombre[..., None])
b = screen(b, (255, 170, 30), m01(flou(mk.filter(ImageFilter.MaxFilter(31)), 30)) * 0.50 * np.clip((xx - 120) / 400, 0.15, 1))
base = img(b)

# éclairage : froid à gauche (cyan), chaud à droite (la fête)
lia = arr(n_rgb_t)
foc = np.clip(np.hypot((xx - 315) / 480, (yy - 1010) / 640), 0, 1)
lia = lia * (1.04 - 0.58 * foc[..., None] ** 1.15) * (1 - 0.32 * np.clip((yy - 1230) / 330, 0, 1))[..., None]
cote = np.clip((xx - 150) / 520, 0, 1)
froid = np.array([0.84, 1.0, 1.12], np.float32)
chaud = np.array([1.20, 1.0, 0.80], np.float32)
lia = lia * (0.88 + 0.14 * cote[..., None]) * (froid * (1 - cote[..., None]) + chaud * cote[..., None])
base = Image.composite(img(lia), base, mk)
# liserés : jaune-orangé à droite, cyan à gauche
inte = ImageChops.subtract(mk, mk.filter(ImageFilter.MinFilter(13)))
b = arr(base)
b = screen(b, (255, 200, 40), m01(flou(inte, 3)) * np.clip((xx - 350) / 250, 0, 1) * 1.05)
b = screen(b, (70, 210, 255), m01(flou(inte, 3)) * np.clip((420 - xx) / 250, 0, 1) * 0.80)
base = img(b)
# lueur cyan froide sur le visage (autour des yeux et des larmes)
fx0, fy0 = S_N * 487 + OX_N, S_N * 1030 + OY_N
b = arr(base)
b = screen(b, CYAN, np.clip(1 - np.hypot((xx - fx0) / 300, (yy - fy0) / 210), 0, 1) ** 1.8 * 0.20 * mkf)
base = img(b)

# pluie fine qui ne tombe que sur lui (côté froid) : traînées cyan diagonales, estompées vers la fête
pluie = Image.new("L", (W, H), 0)
dpl = ImageDraw.Draw(pluie)
rr = np.random.default_rng(12)
for _ in range(190):
    x0, y0 = rr.uniform(-40, 640), rr.uniform(500, 1500)
    ln = rr.uniform(40, 120)
    dpl.line([(x0, y0), (x0 - ln * 0.16, y0 + ln)], fill=int(rr.uniform(70, 170)), width=int(rr.choice([1, 2, 2, 3])))
pl_a = m01(flou(pluie, 0.7)) * np.clip((600 - xx) / 260, 0, 1) * np.clip(1 - (yy - 1380) / 220, 0, 1)
b = arr(base)
b = screen(b, (170, 225, 255), pl_a * 0.85)
base = img(b)

# =============================================================== 3. la laisse rouge, vide, qui pend du poing (côté droit)
# poing : repère du brut (≈ (940, 1560)) -> composition
hx, hy = S_N * 950 + OX_N, S_N * 1530 + OY_N
lai = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dl = ImageDraw.Draw(lai)
pts = []
for i in range(41):
    t = i / 40
    pts.append((hx + 4 + 26 * math.sin(t * 2.6) + 16 * t, hy + 6 + 150 * t))
dl.line(pts, fill=(25, 5, 4, 255), width=34, joint="curve")
dl.line(pts, fill=(235, 34, 26, 255), width=22, joint="curve")
dl.line([(x - 5, y) for x, y in pts], fill=(255, 140, 120, 255), width=5, joint="curve")
ex, ey = pts[-1]
# mousqueton à l'extrémité (vide : pas de chien)
dl.rounded_rectangle((ex - 16, ey - 4, ex + 16, ey + 38), radius=8, fill=(25, 25, 25, 255))
dl.rounded_rectangle((ex - 11, ey + 1, ex + 11, ey + 33), radius=5, fill=(190, 195, 200, 255))
dl.rounded_rectangle((ex - 5, ey + 8, ex + 5, ey + 26), radius=3, fill=(25, 25, 25, 255))
laisse = lai
base_a = base.convert("RGBA")
base_a.alpha_composite(laisse)
base = base_a.convert("RGB")

# projecteur jaune qui tombe du plafond sur le coin du chien (la fête)
base = L.faisceau(base, 1010, -40, 860, 1450, largeur0=24, largeur1=230, couleur=(255, 225, 90), alpha=0.42)
base = L.faisceau(base, 640, -40, 800, 1420, largeur0=14, largeur1=130, couleur=(60, 255, 110), alpha=0.22)

# =============================================================== 4. le chien au casque (la mascotte), en bas à gauche, miroir -> il regarde vers le narrateur
chien = Image.open(BRUT / "miniature-brut-chien2.png").convert("RGB")
ca = arr(chien)
cr, cg, cb = ca[..., 0], ca[..., 1], ca[..., 2]
lum_c = 0.299 * cr + 0.587 * cg + 0.114 * cb
chaud_m = ((cr - cb) > 22) & (cg < cr + 15)  # tons chauds du chien (le vert de brouillard, même jaune-vert, a g > r + 15)
noir_m = (lum_c < 56) & (cb <= cr + 12)
vert_m = (cg > cr + 40) & (cg > cb + 25) & (cg < 200)  # oreillette verte du casque
bin_c = (chaud_m | noir_m | vert_m).astype(np.float32)
# fermeture (trous des yeux), puis ouverture (la raie de transition brouillard/sol, ~12 px, ne doit pas relier le chien au bord du cadre)
bin_c = np.asarray(img(bin_c * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(3))) / 255.0
bin_c = np.asarray(img(bin_c * 255).filter(ImageFilter.MinFilter(21)).filter(ImageFilter.MaxFilter(21))) / 255.0
seed_c = (240, 880)
bin_c = composante(bin_c, seed_c, 0.5)
bin_c = remplir_trous(bin_c)
c_al = flou(img(bin_c * 255), 1.0)
c_al = img(arr(c_al) * 1.0)
BB = c_al.point(lambda v: 255 if v > 128 else 0).getbbox()
print("chien bbox brut", BB)
SC = 0.42
chien_m = chien
c_al_m = c_al
bx0, by0, bx1, by1 = BB
# le chien (la mascotte) est du côté de la fête, à droite : on pose son pied (bas) à y = 1600 et son bord droit à x = 990
DX = 990 - SC * bx1
DY = 1600 - SC * by1
c_rgb_t = affine(chien_m, SC, DX, DY)
c_al_t = affine(c_al_m.convert("RGB"), SC, DX, DY).convert("L")
ck = c_al_t
# ombre portée / halo sombre autour du chien (il se détache des silhouettes néon) puis liseré chaud
b = arr(base)
ombre_c = m01(flou(ck.filter(ImageFilter.MaxFilter(23)), 22))
b = b * (1 - 0.70 * ombre_c[..., None])
b = screen(b, (255, 190, 30), m01(flou(ck.filter(ImageFilter.MaxFilter(15)), 18)) * 0.62)
base = img(b)
cl = arr(c_rgb_t)
cl = cl * np.array([1.10, 1.03, 0.92], np.float32)
c_g = L.etalonner(img(cl), contraste=1.10, saturation=1.18, luminosite=1.02)
base = Image.composite(c_g, base, ck)
inte_c = ImageChops.subtract(ck, ck.filter(ImageFilter.MinFilter(9)))
b = arr(base)
b = screen(b, (255, 225, 90), m01(flou(inte_c, 2.5)) * 0.85)
base = img(b)
# ondes sonores qui sortent du casque du chien (le dernier mot de l'histoire : la mascotte du reggae souterrain)
cx_, cy_ = DX + SC * 470, DY + SC * 780
ring = Image.new("L", (W, H), 0)
dr = ImageDraw.Draw(ring)
for k, rad in enumerate((250, 330, 410)):
    dr.arc((cx_ - rad, cy_ - rad, cx_ + rad, cy_ + rad), 205, 335, fill=int(230 - 60 * k), width=7)
b = arr(base)
b = screen(b, (255, 225, 60), m01(flou(ring, 6)) * 1.1)
b = screen(b, (255, 255, 220), m01(flou(ring, 1.2)) * 0.8)
base = img(b)

# =============================================================== 5. ambiance : fumée, notes, particules, vignette
b = arr(base)
bas = np.clip((yy - 1480) / 300, 0, 1) ** 1.5
b = b * (1 - 0.55 * bas[..., None]) + bas[..., None] * np.array([10, 16, 6], np.float32) * 0.5
base = img(b)
rng = np.random.default_rng(81)


def fumee(im, n, zone, rmin, rmax, couleur, alpha, graine):
    r = np.random.default_rng(graine)
    cal = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(cal)
    for _ in range(n):
        x, y = r.uniform(zone[0], zone[2]), r.uniform(zone[1], zone[3])
        rad = r.uniform(rmin, rmax)
        d.ellipse((x - rad, y - rad * 0.6, x + rad, y + rad * 0.6), fill=int(255 * r.uniform(0.4, 1.0)))
    cal = cal.filter(ImageFilter.GaussianBlur(rmax * 0.45))
    return img(screen(arr(im), couleur, m01(cal) * alpha))


base = fumee(base, 9, (0, 1380, W, 1640), 140, 260, (120, 130, 40), 0.30, 3)
base = fumee(base, 6, (0, 640, W, 900), 120, 220, (110, 70, 20), 0.16, 4)
NOTES = [(JAUNE, 86), (ROUGE, 70), (VERT, 78)]


def note(im, x, y, taille, couleur, rot=0.0):
    cal = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(cal)
    t = taille
    d.ellipse((x - 0.30 * t, y - 0.12 * t, x + 0.30 * t, y + 0.20 * t), fill=(*couleur, 255))
    d.rectangle((x + 0.22 * t, y - 0.95 * t, x + 0.32 * t, y), fill=(*couleur, 255))
    d.polygon([(x + 0.32 * t, y - 0.95 * t), (x + 0.72 * t, y - 0.72 * t), (x + 0.72 * t, y - 0.52 * t), (x + 0.32 * t, y - 0.72 * t)], fill=(*couleur, 255))
    if rot:
        cal = cal.rotate(rot, center=(x, y), resample=Image.BICUBIC)
    halo = cal.filter(ImageFilter.GaussianBlur(10))
    lui = Image.alpha_composite(im.convert("RGBA"), halo)
    return Image.alpha_composite(lui, cal).convert("RGB")


for (nx, ny, nt, nc, nr) in ((935, 720, 92, JAUNE, -12), (715, 1010, 70, VERT, -8), (1000, 1030, 72, ROUGE, 10), (640, 700, 60, ROUGE, -6)):
    base = note(base, nx, ny, nt, nc, nr)
base = L.particules(base, n=130, couleur=(255, 220, 90), graine=9, zone=(0, 640, W, 1560), taille=(1.2, 4.2), alpha=(70, 220))
base = L.vignette(base, force=0.50, rayon=0.62, cy=0.52)
base = L.etalonner(base, contraste=1.10, saturation=1.12)

# =============================================================== 6. texte intégré (en haut) : « TRISTE ? » froid, « MET DU REGGAE » chaud jaune -> rouge
# rayons d'impact derrière le texte
b = arr(base)
tcx, tcy = 540, 340
a2 = np.arctan2(yy - tcy, xx - tcx)
r2 = (np.sin(a2 * 22.0) > 0.2).astype(np.float32)
fen2 = np.clip(1 - np.hypot((xx - tcx) / 760, (yy - tcy) / 420), 0, 1) ** 1.3
b = 255 - (255 - b) * (1 - (r2 * fen2 * 0.26)[..., None] * np.array([255, 190, 40], np.float32) / 255.0)
base = img(b)
kw_f = dict(contour=(6, 12, 28), epaisseur_contour=0.115, ombre=(0, 0, 10), halo_couleur=(60, 190, 255), angle=-3.0)
kw_c = dict(contour=(10, 4, 2), epaisseur_contour=0.115, ombre=(0, 0, 0), angle=-3.0)
base, bb1, t1 = L.texte_adapte(base, [TEXTE[0]], 168, 215, marge_texte=6, remplissage=(235, 250, 255), degrade=((250, 253, 255), (150, 215, 255)), **kw_f)
base, bb2, t2 = L.texte_adapte(base, [TEXTE[1]], 342, 300, marge_texte=6, remplissage=JAUNE, degrade=((255, 238, 60), (255, 120, 20)), halo_couleur=(235, 40, 20), **kw_c)
base, bb3, t3 = L.texte_adapte(base, [TEXTE[2]], 530, 250, marge_texte=6, remplissage=JAUNE, degrade=((255, 232, 50), (235, 30, 25)), halo_couleur=(30, 200, 70), **kw_c)
for nom, bb in zip(TEXTE, (bb1, bb2, bb3)):
    L.verifier_zone(bb, nom)
    print(nom, bb)
base = L.bruit_film(base, 3.5)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
poids = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{poids:.2f} Mo", base.size, "| tailles texte", t1, t2, t3)
