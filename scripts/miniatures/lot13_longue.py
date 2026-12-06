"""
Miniature de la vidéo longue (lot 13) « 10 règles de notre ville qui ont détruit des familles » — 1280×720, JPG < 2 Mo, 100 % local.
Éléments : rendus 3D bruts du moteur (voir scripts/miniatures/lot13_*.json) + Pillow/numpy.
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature longue-dimanche scripts/miniatures/lot13_<nom>.json
  pour <nom> dans : ville3 (la place de nuit, dix panneaux), visage3 (le narrateur en larmes, fond vert), fenetre (la fenêtre éclairée de « notre maison »)
  python3 scripts/miniatures/lot13_longue.py [nom_du_visage]
Sortie : videos/lot13/VIDEO_LONGUE_DIMANCHE/miniature.jpg
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRUT = Path("histoires/sorties/longue-dimanche")
SORTIE = Path("videos/lot13/VIDEO_LONGUE_DIMANCHE/miniature.jpg")
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
W, H = 1280, 720
VISAGE = sys.argv[1] if len(sys.argv) > 1 else "visage3"
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def arr(im): return np.asarray(im).astype(np.float32)
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def flou(m, r): return m.filter(ImageFilter.GaussianBlur(r))
def m01(m): return np.asarray(m).astype(np.float32) / 255.0
def screen(base, couleur, a):
    return 255 - (255 - base) * (1 - np.clip(a, 0, 1)[..., None] * np.array(couleur, np.float32) / 255)


def cle_vert(im):
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def texte_gros(base, ligne, cx, cy, hauteur, remplissage, contour=(10, 6, 20), halo=None, epaisseur=0.075, espacement=2):
    """Une ligne de texte massif centrée en (cx, cy) dont la hauteur des capitales vaut `hauteur` ; retourne (image, bbox)."""
    taille = int(hauteur / 0.73)
    f = ImageFont.truetype(POLICE, taille)
    tmp = ImageDraw.Draw(Image.new("L", (10, 10)))
    larg = sum(int(tmp.textlength(c, font=f)) + espacement + (int(taille * 0.16) if c == " " else 0) for c in ligne) - espacement
    pad = int(taille * 0.7)
    sz = (larg + 2 * pad, int(taille * 1.3) + 2 * pad)
    m = Image.new("L", sz, 0)
    d = ImageDraw.Draw(m)
    x = pad
    for c in ligne:
        d.text((x, pad), c, font=f, fill=255)
        x += int(tmp.textlength(c, font=f)) + espacement + (int(taille * 0.16) if c == " " else 0)
    ep = max(3, int(taille * epaisseur))
    cm = m.filter(ImageFilter.MaxFilter(ep * 2 + 1))
    out = Image.new("RGBA", sz, (0, 0, 0, 0))
    if halo:
        h = Image.new("RGBA", sz, (*halo, 0)); h.putalpha(cm.filter(ImageFilter.GaussianBlur(taille * 0.22)).point(lambda v: min(255, int(v * 1.1))))
        out = Image.alpha_composite(out, h)
    o = Image.new("RGBA", sz, (0, 0, 0, 0)); oc = Image.new("RGBA", sz, (0, 0, 0, 0)); oc.putalpha(cm.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.85)))
    o.paste(oc, (7, 10), oc); out = Image.alpha_composite(out, o)
    c_ = Image.new("RGBA", sz, (*contour, 0)); c_.putalpha(cm); out = Image.alpha_composite(out, c_)
    if isinstance(remplissage[0], tuple):
        g = np.zeros((sz[1], sz[0], 3), np.uint8)
        for j in range(sz[1]):
            t = min(1, max(0, (j - pad) / max(1, taille * 0.9)))
            g[j, :, :] = [int(remplissage[0][k] * (1 - t) + remplissage[1][k] * t) for k in range(3)]
        r_ = Image.fromarray(g).convert("RGBA")
    else:
        r_ = Image.new("RGBA", sz, (*remplissage, 255))
    r_.putalpha(m); out = Image.alpha_composite(out, r_)
    b = base.convert("RGBA")
    x0, y0 = int(cx - sz[0] / 2), int(cy - sz[1] / 2)
    b.alpha_composite(out, (x0, y0))
    bb = m.point(lambda v: 255 if v > 40 else 0).getbbox()
    return b.convert("RGB"), (x0 + bb[0], y0 + bb[1], x0 + bb[2], y0 + bb[3])


# ---------------------------------------------------------------- 1. fond : la place de nuit, dix panneaux
fond = Image.open(BRUT / "miniature-brut-ville3.png").convert("RGB").resize((W, H), Image.LANCZOS)
f = arr(fond)
lum = f.mean(axis=2, keepdims=True)
f = (f * 0.80 + lum * 0.20) * np.array([0.78, 0.80, 1.12], np.float32)  # nuit plus froide, plus sombre
f = f + np.array([10, 0, 28], np.float32) * np.clip(1 - lum / 140, 0, 1)
# la lune : atténuée (le texte passe devant)
lune = np.clip(1 - np.hypot((xx - 700) / 120, (yy - 130) / 100), 0, 1) ** 0.7
f = f * (1 - 0.45 * lune[..., None])
base = img(f)
# panneaux : halo jaune plus fort (zone y 330-470)
b = arr(base)
bandes = np.clip(1 - np.abs(yy - 400) / 120, 0, 1) * np.clip(((xx > 420) & (xx < 1180)).astype(np.float32), 0, 1)
b = screen(b, (255, 200, 60), flou(img(bandes * 255).convert("L"), 30).__array__() / 255.0 * 0.28)
base = img(b)

# ---------------------------------------------------------------- 2. le narrateur en larmes, très gros plan à droite
raw = Image.open(BRUT / f"miniature-brut-{VISAGE}.png").convert("RGB")
rgb, al = cle_vert(raw)
rw, rh = raw.size
S = 0.66
fw, fh = int(rw * S), int(rh * S)
OX, OY = W - fw + 150, -20
sil = img(al * 255).convert("L").resize((fw, fh), Image.LANCZOS)
cal = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8), "RGBA").resize((fw, fh), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0); ombre.paste(sil, (OX - 14, OY + 10))
b = arr(base) * (1 - m01(flou(ombre, 28))[..., None] * 0.65)
base = img(b)
# étalonnage de la peau : plus froid, plus contrasté (terreur)
cal_a = arr(cal)
cal_a[..., :3] = np.clip((cal_a[..., :3] - 110) * 1.1 + 118, 0, 255) * np.array([0.98, 0.96, 1.04], np.float32)
cal = Image.fromarray(cal_a.astype(np.uint8), "RGBA")
b2 = base.convert("RGBA"); b2.alpha_composite(cal, (OX, OY)); base = b2.convert("RGB")
# liseré lumineux jaune côté panneaux (gauche du visage)
sb = Image.new("L", (W, H), 0); sb.paste(sil, (OX, OY)); m = m01(sb)
rim = np.clip(m - np.roll(m, 12, axis=1), 0, 1)
b = screen(arr(base), (255, 205, 80), m01(flou(img(rim * 255).convert("L"), 3)) * 1.5)
base = img(b)

# ---------------------------------------------------------------- 3. la fenêtre éclairée et la silhouette qui regarde (médaillon)
try:
    fen = Image.open(BRUT / "miniature-brut-fenetre.png").convert("RGB")
except FileNotFoundError:
    fen = None
if fen is not None:
    R = 138
    cx, cy = 175, 545
    crop = fen.crop((560, 200, 1360, 900)).resize((2 * R, 2 * R), Image.LANCZOS)  # recadrage provisoire ajusté après vérification visuelle
    msk = Image.new("L", (2 * R, 2 * R), 0); ImageDraw.Draw(msk).ellipse((0, 0, 2 * R - 1, 2 * R - 1), fill=255)
    cal2 = crop.convert("RGBA"); cal2.putalpha(msk)
    halo = np.clip(1 - np.hypot((xx - cx) / (R * 1.7), (yy - cy) / (R * 1.7)), 0, 1) ** 1.5
    base = img(screen(arr(base), (255, 170, 60), halo * 0.55))
    b2 = base.convert("RGBA"); b2.alpha_composite(cal2, (cx - R, cy - R)); base = b2.convert("RGB")
    d = ImageDraw.Draw(base)
    d.ellipse((cx - R, cy - R, cx + R, cy + R), outline=(255, 214, 70), width=8)

# ---------------------------------------------------------------- 4. ambiance : vignette, grain
d2 = np.hypot((xx - W * 0.5) / (W * 0.62), (yy - H * 0.5) / (H * 0.66))
b = arr(base) * (1 - np.clip(d2 - 0.55, 0, 1)[..., None] * 0.7)
b = np.clip((b - 128) * 1.1 + 128, 0, 255)
b = b + np.random.default_rng(5).normal(0, 3.0, (H, W, 1))
base = img(b)

# ---------------------------------------------------------------- 5. texte : 10 RÈGLES / INTERDITES
base, bb1 = texte_gros(base, "10 RÈGLES", 405, 105, 118, ((255, 232, 90), (255, 160, 30)), halo=(255, 120, 20))
base, bb2 = texte_gros(base, "INTERDITES", 405, 255, 118, ((255, 255, 255), (255, 210, 215)), contour=(120, 0, 10), halo=(230, 20, 30))
for nom, bb in (("10 RÈGLES", bb1), ("INTERDITES", bb2)):
    print(nom, bb)
    assert bb[0] >= 30 and bb[1] >= 14 and bb[3] <= H - 20, f"{nom} sort du cadre : {bb}"

SORTIE.parent.mkdir(parents=True, exist_ok=True)
q = 92
while True:
    base.save(SORTIE, "JPEG", quality=q, optimize=True, subsampling=0)
    mo = SORTIE.stat().st_size / 1e6
    if mo < 1.9 or q <= 70: break
    q -= 4
print(f"miniature -> {SORTIE} {mo:.2f} Mo (qualité {q}) {Image.open(SORTIE).size}")
