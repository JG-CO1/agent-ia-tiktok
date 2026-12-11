"""
Miniature de la vidéo longue LeBron James (lot 22) — 1280×720, JPG < 2 Mo, 100 % local. Texte : « DE ZÉRO À LÉGENDE ».
Composition : l'enfant au panier de rue la nuit (gauche) → le joueur adulte en contre-jour doré, ballon en main (centre)
→ les trophées éclairés dans l'arène (droite), reliés par une ligne de lumière. Bleu nuit, orange basket, or.
Éléments : rendus 3D bruts du moteur, sans sous-titres (voir scripts/miniatures/lot22_lebron_*.json) + Pillow/numpy. Aucun logo, aucune photo.
  for n in enfant tir trophees; do flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 \
    npx tsx scripts/histoire.ts miniature sportif-lebron scripts/miniatures/lot22_lebron_$n.json; done
  python3 scripts/miniatures/lot22_lebron.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRUT = Path("histoires/sorties/sportif-lebron")
DOSSIER = Path("videos/lot22/VIDEO_LONGUE_LEBRON")
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
W, H = 1280, 720


def panneau(nom, boite, taille):
    im = Image.open(BRUT / f"miniature-brut-{nom}.png").convert("RGB")
    return np.asarray(im.crop(boite).resize(taille, Image.LANCZOS)).astype(np.float32)


# fond bleu nuit
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
fond = np.zeros((H, W, 3), np.float32)
fond[..., 0], fond[..., 1], fond[..., 2] = 8, 14, 38
im = fond.copy()


def poser(im, p, x0, fondu_g, fondu_d):
    h, w = p.shape[:2]
    m = np.ones(w, np.float32)
    if fondu_g:
        m[:fondu_g] = np.linspace(0, 1, fondu_g)
    if fondu_d:
        m[w - fondu_d:] = np.linspace(1, 0, fondu_d)
    zone = im[:, x0:x0 + w]
    im[:, x0:x0 + w] = p * m[None, :, None] + zone * (1 - m[None, :, None])


# gauche : l'enfant au panier de rue (nuit, rendu froid et sombre)
enfant = panneau("enfant", (690, 150, 1190, 987), (430, 720))
enfant = enfant * np.array([0.78, 0.86, 1.12], np.float32) * 0.92
# droite : les trophées dans l'arène éclairée
troph = panneau("trophees", (1240, 40, 1900, 1080), (457, 720))
troph = np.clip(troph * np.array([1.08, 1.0, 0.86], np.float32) * 1.08, 0, 255)
# centre : le joueur adulte, ballon en main, en contre-jour doré (sous le carton de date, qui est hors cadre)
tir = panneau("tir", (735, 360, 1265, 1080), (530, 720))

poser(im, enfant, 0, 0, 110)
poser(im, troph, W - 457, 120, 0)
poser(im, tir, 375, 120, 120)

# vignette + assombrissement du bas pour le texte
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
im = im * (1 - 0.4 * np.clip(r - 0.5, 0, 1))[..., None]
im = im * (1 - 0.6 * np.clip((yy - 470) / 250, 0, 1))[..., None]
im = np.clip((im - 128) * 1.1 + 128, 0, 255)
base = Image.fromarray(im.astype(np.uint8)).convert("RGBA")

# ligne de lumière : du ballon de l'enfant au ballon du joueur, puis jusqu'aux trophées
def bezier(p0, p1, p2, p3, n=200):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t * t * p2 + (t ** 3) * p3

pts = np.vstack([
    bezier(np.array([262, 488]), np.array([360, 340]), np.array([600, 330]), np.array([735, 440])),
    bezier(np.array([735, 440]), np.array([850, 530]), np.array([1000, 330]), np.array([1150, 262])),
])
calque = Image.new("L", (W, H), 0)
ImageDraw.Draw(calque).line([tuple(p) for p in pts], fill=255, width=7, joint="curve")
halo = calque.filter(ImageFilter.GaussianBlur(14))
coeur = calque.filter(ImageFilter.GaussianBlur(1.5))
for masque, couleur, force in ((halo, (255, 150, 30), 1.0), (coeur, (255, 236, 170), 1.0)):
    c = Image.new("RGBA", (W, H), (*couleur, 0))
    c.putalpha(masque.point(lambda v: int(min(255, v * force))))
    base = Image.alpha_composite(base, c)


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
    c = Image.new("RGBA", sz, (8, 10, 26, 255)); c.putalpha(cm); out = Image.alpha_composite(out, c)
    g = np.zeros((sz[1], sz[0], 3), np.uint8)
    for j in range(sz[1]):
        t = min(1, max(0, (j - pad) / max(1, taille * 0.9)))
        g[j, :, :] = [int(fill[0][k] * (1 - t) + fill[1][k] * t) for k in range(3)]
    fl = Image.fromarray(g).convert("RGBA"); fl.putalpha(m); out = Image.alpha_composite(out, fl)
    base.alpha_composite(out, (int(x0 - pad), int(y0 - pad)))
    return base, lw


# taille du texte : la ligne entière tient dans 1180 px de large
l1, l2 = "DE ZÉRO ", "À LÉGENDE"
d = ImageDraw.Draw(Image.new("L", (10, 10)))
haut = 96
while True:
    f = ImageFont.truetype(POLICE, int(haut / 0.73))
    w1, w2 = d.textlength(l1, font=f), d.textlength(l2, font=f)
    if w1 + w2 <= 1150:
        break
    haut -= 2
x = (W - (w1 + w2)) / 2
base, _ = texte(base, l1, x, 586, haut, ((255, 255, 255), (214, 222, 240)), (90, 140, 255))
base, _ = texte(base, l2, x + w1, 586, haut, ((255, 222, 90), (255, 150, 20)), (255, 120, 0))
print("hauteur du texte", haut)

out = base.convert("RGB")
for nom in ("miniature.jpg", "thumbnail.jpg"):
    out.save(DOSSIER / nom, quality=92, optimize=True)
    print(DOSSIER / nom, out.size, (DOSSIER / nom).stat().st_size)
