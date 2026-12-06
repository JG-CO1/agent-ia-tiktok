"""
Miniature lot 12 · VIDEO_A_VILLAGE (récit `village-pleurs`) — « JE SUIS LE SEUL ».
100 % local : rendus 3D bruts du moteur (monde conte/village) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature village-pleurs scripts/miniatures/lot12_village_<nom>.json
  pour <nom> dans : gab   (le narrateur en larmes, face caméra, t = 55 s, fond vert incrustable),
                    fond2 (la place, villageois figés autour de lui, t = 59,9 s),
                    mere  (la mère à sa fenêtre éclairée, yeux fermés, t = 55 s).
  python3 scripts/miniatures/lot12_village.py
Sortie : videos/lot12/VIDEO_A_VILLAGE/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, m01, flou, screen, cle_vert, calque, poser, rampe, xx, yy

BRUT = Path("histoires/sorties/village-pleurs")
SORTIE = Path("videos/lot12/VIDEO_A_VILLAGE/miniature.jpg")
W, H = L.W, L.H
assert "JE SUIS LE SEUL" == " ".join(["JE SUIS", "LE SEUL"])

JAUNE = (255, 214, 60)
BLEU = (40, 110, 255)
VIOLET = (120, 40, 230)

# ------------------------------------------------------------ 1. fond : la place figée (rendu 3D), virée bleu électrique / violet
fond = L.charger(BRUT / "miniature-brut-fond2.png")
f = arr(fond.resize((W, H), Image.LANCZOS))
lum = f.mean(axis=2, keepdims=True)
f = (f * 0.45 + lum * 0.55) * np.array([0.62, 0.72, 1.35], np.float32)  # désaturé, froid : le temps est arrêté
f = f + np.array([18, 4, 40], np.float32) * np.clip(1 - lum / 160, 0, 1)  # ombres violettes
base = img(f)
base = base.filter(ImageFilter.GaussianBlur(1.3))
base = img(arr(base) * 1.3)  # le village est en arrière-plan, flou doux
b = arr(base)
b = screen(b, BLEU, np.clip(1 - np.hypot((xx - 140) / 620, (yy - 760) / 620), 0, 1) ** 1.7 * 0.5)
b = screen(b, VIOLET, np.clip(1 - np.hypot((xx - 900) / 560, (yy - 300) / 700), 0, 1) ** 1.6 * 0.55)
base = img(b)

# ------------------------------------------------------------ 2. la mère : fenêtre chaude en profondeur (rendu 3D), discrète
mere = L.charger(BRUT / "miniature-brut-mere.png").crop((170, 20, 1020, 780))
mw = 290
mere = mere.resize((mw, int(mere.size[1] * mw / mere.size[0])), Image.LANCZOS)
mk = Image.new("L", mere.size, 0)
ImageDraw.Draw(mk).rounded_rectangle((8, 8, mere.size[0] - 8, mere.size[1] - 8), radius=30, fill=255)
mk = flou(mk, 9)
mr = arr(mere) * np.array([1.05, 0.98, 0.82], np.float32)
cal_m = calque(mr, m01(mk) * 0.95)
MX, MY = 875, 880  # centre de la fenêtre de la mère
halo_m = np.clip(1 - np.hypot((xx - MX) / 300, (yy - MY) / 260), 0, 1) ** 1.6
b = screen(arr(base), (255, 170, 60), halo_m * 0.75)
base = img(b)
b2 = base.convert("RGBA")
b2.alpha_composite(cal_m.filter(ImageFilter.GaussianBlur(1.6)), (MX - mere.size[0] // 2, MY - mere.size[1] // 2))
base = b2.convert("RGB")

# ------------------------------------------------------------ 3. le narrateur en très gros plan (rendu 3D, fond vert incrusté)
gab = L.charger(BRUT / "miniature-brut-gab.png")
rgb, al = cle_vert(gab)
SG, GX, GY = 0.80, 530, 650  # échelle, centre x, haut des cheveux
oxg, oyg = GX - 520 * SG, GY - 78 * SG
bx = np.arange(W, dtype=np.float32)[None, :]
by = np.arange(H, dtype=np.float32)[:, None]
yc = oyg + by * SG
ciel = np.clip((rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1]) - 30) / 30, 0, 1) * (1 - np.clip((rgb[..., 0] - 70) / 30, 0, 1))
al = al * (1 - ciel)  # bande de ciel bleu au sommet du rendu brut (le fond vert ne la couvre pas)
al[:70, :] = 0
al[:, :80] = 0  # bras levé et manches : seuls la tête et le cou sont gardés
al[:, 945:] = 0
al = al * np.clip((1560 - yc) / 120.0, 0, 1)  # le buste s'éteint avant la zone basse
cote = np.clip(np.minimum(bx - 40, W - 41 - bx) / 130.0, 0, 1)
al = al * np.where(by > 1100, cote, 1.0)  # manches : fondu sur les bords du rendu
sil = img(al * 255).convert("L")
sil_r = sil.resize((int(W * SG), int(H * SG)), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0)
ombre.paste(sil_r, (int(oxg) - 10, int(oyg) + 14))
b = arr(base) * (1 - m01(flou(ombre, 30))[..., None] * 0.7)
base = img(b)
# étalonnage : peau claire éclairée, parka moutarde sauvée (c'est le seul point chaud), reste froid
rgb = np.clip(rgb * np.array([1.0, 0.98, 1.0], np.float32) * 1.02, 0, 255)
base = poser(base, calque(rgb, al), SG, oxg, oyg)
# lumière : liseré chaud (amour maternelle) côté fenêtre, liseré bleu côté gauche
sil_big = Image.new("L", (W, H), 0)
sil_big.paste(sil_r, (int(oxg), int(oyg)))
m = m01(sil_big)
b = arr(base)
rim_d = np.clip(m - np.roll(m, -16, axis=1), 0, 1)
rim_g = np.clip(m - np.roll(m, 16, axis=1), 0, 1)
b = screen(b, (255, 190, 70), m01(flou(img(rim_d * 255).convert("L"), 4)) * 1.4)
b = screen(b, (90, 150, 255), m01(flou(img(rim_g * 255).convert("L"), 4)) * 1.2)
base = img(b)

# ------------------------------------------------------------ 4. ambiance : particules suspendues, vignette, grain
base = L.particules(base, n=170, couleur=(190, 225, 255), graine=21, zone=(0, 0, W, 1620), taille=(1.5, 6.0), alpha=(70, 230))
base = L.vignette(base, force=0.5, rayon=0.6, cy=0.55)
base = L.etalonner(base, contraste=1.1, saturation=1.12)

# ------------------------------------------------------------ 5. texte : JE SUIS / LE SEUL
base, bb1, t1 = L.texte_adapte(base, ["JE SUIS"], 215, 330, marge_texte=6, remplissage=(255, 255, 255), contour=(6, 8, 40), epaisseur_contour=0.1, halo_couleur=(60, 120, 255))
base, bb2, t2 = L.texte_adapte(base, ["LE SEUL"], 460, 330, marge_texte=6, degrade=(JAUNE, (255, 140, 30)), contour=(6, 8, 40), epaisseur_contour=0.1, halo_couleur=(130, 50, 255))
for nom, bb, t in (("JE SUIS", bb1, t1), ("LE SEUL", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
