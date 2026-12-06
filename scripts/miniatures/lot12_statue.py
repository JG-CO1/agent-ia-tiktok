"""
Miniature lot 12 · VIDEO_B_REGLE3 (récit `regle-statue`) — « ELLE M'A RÉPONDU ».
100 % local : rendus 3D bruts du moteur (monde conte/statue) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-statue scripts/miniatures/lot12_statue_<nom>.json
  pour <nom> dans : visage (la statue debout, yeux ouverts, poitrine lumineuse, t = 30,5 s, fond vert incrustable),
                    gar    (le garçon surpris, 3/4, t = 34,5 s, fond vert incrustable).
  python3 scripts/miniatures/lot12_statue.py
Sortie : videos/lot12/VIDEO_B_REGLE3/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, m01, flou, screen, cle_vert, calque, poser, rampe, xx, yy

BRUT = Path("histoires/sorties/regle-statue")
SORTIE = Path("videos/lot12/VIDEO_B_REGLE3/miniature.jpg")
W, H = L.W, L.H
rng = np.random.default_rng(12)

ORANGE = (255, 120, 20)
ROUGE = (200, 20, 20)
TURQ = (20, 235, 215)
JAUNE = (255, 224, 90)

# ------------------------------------------------------------ 1. fond : nuit incandescente (dégradé procédural, rayons autour de la tête)
CX, CY = 600, 1000  # centre du halo : la tête de la statue
d = np.hypot((xx - CX) / 760.0, (yy - CY) / 880.0)
fond = rampe(np.clip(1 - d, 0, 1), [(0, (6, 4, 22)), (0.25, (40, 6, 40)), (0.5, (150, 20, 25)), (0.75, (235, 80, 15)), (1.0, (255, 170, 50))])
ang = np.arctan2(yy - CY, xx - CX)
rayons = 0.5 + 0.5 * np.sin(ang * 11 + 0.8) * np.sin(ang * 5 - 1.1)
fond = fond * (0.82 + 0.28 * rayons[..., None] * np.clip(1.15 - d, 0, 1)[..., None])
# turquoise : lumière froide surnaturelle sur les côtés bas et haut-droit
fond = screen(fond, TURQ, np.clip(1 - np.hypot((xx - 0) / 520, (yy - 1500) / 620), 0, 1) ** 1.6 * 0.55)
fond = screen(fond, (30, 170, 255), np.clip(1 - np.hypot((xx - 1080) / 480, (yy - 280) / 520), 0, 1) ** 1.8 * 0.45)
base = img(fond)

# ------------------------------------------------------------ 2. la statue en gros plan (rendu 3D), virée orange / rouge, liseré turquoise
raw = L.charger(BRUT / "miniature-brut-visage.png")
rgb, al = cle_vert(raw)
ciel = np.clip((rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1]) - 18) / 30, 0, 1) * (1 - np.clip((rgb[..., 0] - 90) / 40, 0, 1))
al = al * (1 - ciel)
al[:520, :] = 0  # ciel, lune, clocher du rendu brut
al = al * np.clip((900 - xx) / 70.0, 0, 1)  # épaule droite : fondu avant le bord (marges ≥ 86 px)
al = al * np.clip((xx - 10) / 60.0, 0, 1)
SS, OX, OY = 0.92, 150, 110
yc = OY + yy[:, :1].repeat(W, axis=1) * SS
al = al * np.clip((1590 - yc) / 140.0, 0, 1)  # le buste s'éteint avant la zone basse
lum = rgb.mean(axis=2)
t = np.clip((lum - 20) / 215.0, 0, 1) ** 1.05
gr = rampe(t, [(0, (20, 2, 22)), (0.3, (120, 14, 16)), (0.62, (240, 90, 16)), (1.0, (255, 205, 100))])
rgb_s = np.clip(gr * 0.78 + rgb * np.array([1.15, 0.75, 0.5], np.float32) * 0.34, 0, 255)
cal_s = calque(rgb_s, al)
# ombre portée sombre pour détacher la statue du halo
sil = img(al * 255).convert("L").resize((int(W * SS), int(H * SS)), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0)
ombre.paste(sil, (OX - 8, OY + 16))
b = arr(base) * (1 - m01(flou(ombre, 34))[..., None] * 0.6)
base = img(b)
base = poser(base, cal_s, SS, OX, OY)
sil_big = Image.new("L", (W, H), 0)
sil_big.paste(sil, (OX, OY))
m = m01(sil_big)
b = arr(base)
rim_g = np.clip(m - np.roll(m, 14, axis=1), 0, 1)
rim_d = np.clip(m - np.roll(m, -14, axis=1), 0, 1)
b = screen(b, TURQ, m01(flou(img(rim_g * 255).convert("L"), 3)) * 1.6)
b = screen(b, (255, 170, 60), m01(flou(img(rim_d * 255).convert("L"), 3)) * 1.1)
base = img(b)


def P(x, y):  # coordonnées brutes -> miniature
    return OX + x * SS, OY + y * SS


# ------------------------------------------------------------ 3. fissures lumineuses (turquoise) clipées sur la pierre + yeux qui s'allument
lueur = Image.new("L", (W, H), 0)
dl = ImageDraw.Draw(lueur)


def fissure(x, y, ang0, n, pas, ecart):
    pts = [(x, y)]
    a = ang0
    for _ in range(n):
        a += rng.uniform(-ecart, ecart)
        x += np.cos(a) * pas * rng.uniform(0.6, 1.3)
        y += np.sin(a) * pas * rng.uniform(0.6, 1.3)
        pts.append((x, y))
    return pts


fiss = [
    fissure(*P(640, 560), 1.9, 9, 46, 0.9),   # front -> tempe droite
    fissure(*P(300, 700), 1.0, 8, 42, 0.8),   # tempe gauche
    fissure(*P(700, 900), 2.2, 7, 40, 0.8),   # joue droite
    fissure(*P(110, 1200), 0.2, 9, 48, 0.7),  # épaule gauche
    fissure(*P(520, 1330), 1.55, 8, 50, 0.6),  # sous le menton -> poitrine
    fissure(*P(260, 1330), 1.3, 7, 44, 0.7),
    fissure(*P(820, 1250), 1.7, 8, 46, 0.7),
]
for pts in fiss:
    dl.line(pts, fill=255, width=7, joint="curve")
    for k in range(1, len(pts) - 1, 2):  # petites branches
        br = fissure(pts[k][0], pts[k][1], rng.uniform(0, 6.28), 3, 22, 0.8)
        dl.line(br, fill=200, width=4)
fine = lueur.copy()
large = flou(lueur, 14)
masque_pierre = m01(sil_big)[..., None]
c = arr(base)
c = screen(c, TURQ, np.clip(m01(flou(fine, 1.2)) * 1.8, 0, 1) * masque_pierre[..., 0])
c = screen(c, (60, 255, 235), np.clip(m01(large) * 2.4, 0, 1) * masque_pierre[..., 0] * 0.8)
base = img(c)

# yeux de la statue : deux points d'un turquoise éclatant + halo
EYES = [P(292, 1106), P(526, 1084)]
c = arr(base)
for ex, ey in EYES:
    c = screen(c, TURQ, np.clip(1 - np.hypot((xx - ex) / 150, (yy - ey) / 110), 0, 1) ** 1.8 * 1.0)
    c = screen(c, (210, 255, 250), np.clip(1 - np.hypot((xx - ex) / 34, (yy - ey) / 20), 0, 1) ** 1.2)
base = img(c)

# lueur de la poitrine (l'âme qui s'éveille) : chaud, au bas du visage
c = arr(base)
c = screen(c, (255, 190, 70), np.clip(1 - np.hypot((xx - 590) / 380, (yy - 1560) / 220), 0, 1) ** 1.5 * 0.6)
base = img(c)

# ------------------------------------------------------------ 4. le garçon au second plan (rendu 3D), surpris, regarde la statue
gar = L.charger(BRUT / "miniature-brut-gar.png")
grgb, gal = cle_vert(gar)
gal[1650:, :] = 0  # rocher du piédestal en bas à droite
gal = gal[:, ::-1].copy()  # retournement : le garçon regarde vers la statue (à droite)
grgb = grgb[:, ::-1].copy()
SB, BX, BY = 0.40, 66, 1090
ybc = BY + yy[:, :1].repeat(W, axis=1) * SB
gal = gal * np.clip((1560 - ybc) / 120.0, 0, 1)
gal = gal * np.clip((xx - 4) / 90.0, 0, 1)  # fondu sur le bord gauche du rendu (veste)
# ombre portée et étalonnage froid (turquoise/bleu) pour l'opposer à la statue chaude
sb = img(gal * 255).convert("L").resize((int(W * SB), int(H * SB)), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0)
ombre.paste(sb, (BX + 8, BY + 12))
b = arr(base) * (1 - m01(flou(ombre, 24))[..., None] * 0.7)
base = img(b)
grgb = np.clip(grgb * np.array([0.95, 1.02, 1.05], np.float32) * 1.05, 0, 255)
base = poser(base, calque(grgb, gal), SB, BX, BY)
sbg = Image.new("L", (W, H), 0)
sbg.paste(sb, (BX, BY))
mb = m01(sbg)
b = arr(base)
rim_d = np.clip(mb - np.roll(mb, -12, axis=1), 0, 1)
rim_g = np.clip(mb - np.roll(mb, 12, axis=1), 0, 1)
b = screen(b, (255, 150, 40), m01(flou(img(rim_d * 255).convert("L"), 3)) * 1.5)  # reflet incandescent de la statue
b = screen(b, TURQ, m01(flou(img(rim_g * 255).convert("L"), 3)) * 1.1)
base = img(b)

# ------------------------------------------------------------ 5. ambiance : braises, vignette, grain
base = L.particules(base, n=150, couleur=(255, 190, 90), graine=7, zone=(0, 0, W, 1620), taille=(1.5, 6.0), alpha=(80, 235))
base = L.particules(base, n=60, couleur=(120, 255, 240), graine=19, zone=(0, 0, W, 1620), taille=(1.5, 4.5), alpha=(80, 220))
base = L.vignette(base, force=0.5, rayon=0.62, cy=0.52)
base = L.etalonner(base, contraste=1.1, saturation=1.12)

# ------------------------------------------------------------ 6. texte : ELLE / M'A RÉPONDU
base, bb1, t1 = L.texte_adapte(base, ["ELLE M'A"], 215, 330, marge_texte=6, remplissage=(255, 255, 255), contour=(30, 4, 8), epaisseur_contour=0.1, halo_couleur=(255, 90, 20))
base, bb2, t2 = L.texte_adapte(base, ["RÉPONDU"], 455, 330, marge_texte=6, degrade=(JAUNE, (255, 120, 25)), contour=(30, 4, 8), epaisseur_contour=0.1, halo_couleur=(20, 220, 205))
for nom, bb, tt in (("ELLE M'A", bb1, t1), ("RÉPONDU", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", tt)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
