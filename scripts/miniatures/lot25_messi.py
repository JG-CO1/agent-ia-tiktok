"""
Miniature de la vidéo longue Lionel Messi (lot 25) — 1280×720, JPG < 2 Mo, 100 % local. Texte : « DE ROSARIO AU SOMMET ».
Composition : à gauche, le jeune Messi en blocs sur le terrain de Rosario au couchant ; à droite, l'adulte bras levés sous une coupe dorée
stylisée (générique) dans un stade doré ; au centre, le ballon (le même que dans la vidéo) qui relie les deux par une ligne de lumière.
Fond de stade bleu profond et or. Éléments : rendus 3D bruts du moteur, sans sous-titres (scripts/miniatures/lot25_messi_*.json) + Pillow/numpy.
Aucun logo, aucune photo, aucun trophée officiel.
  for n in enfantB coupeA stade; do flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 \
    npx tsx scripts/histoire.ts miniature sportif-messi scripts/miniatures/lot25_messi_$n.json; done
  python3 scripts/miniatures/lot25_messi.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRUT = Path("histoires/sorties/sportif-messi")
DOSSIER = Path("videos/lot25/VIDEO_LONGUE_MESSI")
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
W, H = 1280, 720


def brut(nom):
    return Image.open(BRUT / f"miniature-brut-{nom}.png").convert("RGB")


def panneau(nom, boite, taille):
    return np.asarray(brut(nom).crop(boite).resize(taille, Image.LANCZOS)).astype(np.float32)


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# fond : le stade de nuit, refroidi en bleu profond, avec une lueur dorée au centre
stade = np.asarray(brut("stade").resize((W, H), Image.LANCZOS)).astype(np.float32)
lum = stade.mean(axis=2, keepdims=True)
bleu = lum * np.array([0.32, 0.5, 1.05], np.float32) + np.array([6, 12, 40], np.float32)
im = np.clip(bleu * 0.8, 0, 255)
g = np.exp(-(((xx - W / 2) / 260) ** 2 + ((yy - 300) / 230) ** 2))[..., None]
im = im + g * np.array([150, 105, 25], np.float32)


def poser(im, p, x0, fondu_g, fondu_d):
    h, w = p.shape[:2]
    m = np.ones(w, np.float32)
    if fondu_g:
        m[:fondu_g] = np.linspace(0, 1, fondu_g)
    if fondu_d:
        m[w - fondu_d:] = np.linspace(1, 0, fondu_d)
    zone = im[:, x0:x0 + w]
    im[:, x0:x0 + w] = p * m[None, :, None] + zone * (1 - m[None, :, None])


# gauche : l'enfant sur le terrain de Rosario au couchant (chaud)
enfant = panneau("enfantB", (650, 120, 1350, 1080), (525, 720))
enfant = np.clip(enfant * np.array([1.04, 0.98, 0.9], np.float32), 0, 255)
# droite : l'adulte bras levés sous la coupe dorée générique
coupe = panneau("coupeA", (560, 300, 1360, 1080), (740, 720))[:, 130:620]
coupe = np.clip(coupe * np.array([1.08, 1.02, 0.86], np.float32) * 1.05, 0, 255)

poser(im, enfant, 0, 0, 150)
poser(im, coupe, W - coupe.shape[1], 150, 0)

# vignette + bas assombri pour le texte
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
im = im * (1 - 0.4 * np.clip(r - 0.5, 0, 1))[..., None]
im = im * (1 - 0.62 * np.clip((yy - 470) / 250, 0, 1))[..., None]
im = np.clip((im - 128) * 1.08 + 128, 0, 255)
base = Image.fromarray(im.astype(np.uint8)).convert("RGBA")

# ligne de lumière : du pied de l'enfant au ballon central, puis jusqu'à la coupe
def bezier(p0, p1, p2, p3, n=200):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t * t * p2 + (t ** 3) * p3

BX, BY, BR = 640, 330, 74
pts = np.vstack([
    bezier(np.array([300, 470]), np.array([380, 430]), np.array([480, 400]), np.array([BX - BR, BY + 20])),
    bezier(np.array([BX + BR, BY - 20]), np.array([820, 260]), np.array([930, 170]), np.array([1040, 150])),
])
calque = Image.new("L", (W, H), 0)
ImageDraw.Draw(calque).line([tuple(p) for p in pts], fill=255, width=7, joint="curve")
for masque, couleur in ((calque.filter(ImageFilter.GaussianBlur(14)), (255, 170, 40)), (calque.filter(ImageFilter.GaussianBlur(1.5)), (255, 240, 180))):
    c = Image.new("RGBA", (W, H), (*couleur, 0))
    c.putalpha(masque)
    base = Image.alpha_composite(base, c)

# le ballon : découpé dans le rendu 3D (même modèle que dans la vidéo), halo doré
src = brut("enfantB")
cx, cy, rr = 553, 689, 72
bal = src.crop((cx - rr, cy - rr, cx + rr, cy + rr)).resize((2 * BR, 2 * BR), Image.LANCZOS).convert("RGBA")
m = Image.new("L", (2 * BR, 2 * BR), 0)
ImageDraw.Draw(m).ellipse((3, 3, 2 * BR - 3, 2 * BR - 3), fill=255)
bal.putalpha(m.filter(ImageFilter.GaussianBlur(1.2)))
halo = Image.new("L", (W, H), 0)
ImageDraw.Draw(halo).ellipse((BX - BR - 34, BY - BR - 34, BX + BR + 34, BY + BR + 34), fill=230)
hc = Image.new("RGBA", (W, H), (255, 200, 80, 0)); hc.putalpha(halo.filter(ImageFilter.GaussianBlur(30)))
base = Image.alpha_composite(base, hc)
base.alpha_composite(bal, (BX - BR, BY - BR))


def texte(base, ligne, x0, y0, hauteur, fill, halo):
    taille = int(hauteur / 0.73)
    f = ImageFont.truetype(POLICE, taille)
    pad = int(taille * 0.5)
    lw = int(ImageDraw.Draw(Image.new("L", (10, 10))).textlength(ligne, font=f))
    sz = (lw + 2 * pad, int(taille * 1.3) + 2 * pad)
    m = Image.new("L", sz, 0)
    ImageDraw.Draw(m).text((pad, pad), ligne, font=f, fill=255)
    cm = m.filter(ImageFilter.MaxFilter(2 * max(4, int(taille * 0.07)) + 1))
    out = Image.new("RGBA", sz, (0, 0, 0, 0))
    ombre = Image.new("RGBA", sz, (0, 0, 0, 0)); ombre.putalpha(cm.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.9)))
    out.alpha_composite(ombre, (6, 10))
    h = Image.new("RGBA", sz, (*halo, 0)); h.putalpha(cm.filter(ImageFilter.GaussianBlur(taille * 0.2)).point(lambda v: int(v * 0.8)))
    out = Image.alpha_composite(out, h)
    c = Image.new("RGBA", sz, (8, 12, 34, 255)); c.putalpha(cm); out = Image.alpha_composite(out, c)
    g = np.zeros((sz[1], sz[0], 3), np.uint8)
    for j in range(sz[1]):
        t = min(1, max(0, (j - pad) / max(1, taille * 0.9)))
        g[j, :, :] = [int(fill[0][k] * (1 - t) + fill[1][k] * t) for k in range(3)]
    fl = Image.fromarray(g).convert("RGBA"); fl.putalpha(m); out = Image.alpha_composite(out, fl)
    base.alpha_composite(out, (int(x0 - pad), int(y0 - pad)))
    return base


l1, l2 = "DE ROSARIO ", "AU SOMMET"
d = ImageDraw.Draw(Image.new("L", (10, 10)))
haut = 96
while True:
    f = ImageFont.truetype(POLICE, int(haut / 0.73))
    w1, w2 = d.textlength(l1, font=f), d.textlength(l2, font=f)
    if w1 + w2 <= 1150:
        break
    haut -= 2
x = (W - (w1 + w2)) / 2
base = texte(base, l1, x, 586, haut, ((255, 255, 255), (210, 222, 245)), (70, 120, 255))
base = texte(base, l2, x + w1, 586, haut, ((255, 228, 110), (255, 160, 30)), (255, 130, 0))
print("hauteur du texte", haut)

out = base.convert("RGB")
out.save(DOSSIER / "miniature.jpg", quality=92, optimize=True)
print(DOSSIER / "miniature.jpg", out.size, (DOSSIER / "miniature.jpg").stat().st_size)
