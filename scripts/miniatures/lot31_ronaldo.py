"""
Miniature de la vidéo longue Cristiano Ronaldo (série sportifs n°4) — 1280×720, JPG < 2 Mo, 100 % local. Texte : « DE MADÈRE À LA LÉGENDE ».
Composition : à droite, gros plan de Ronaldo adulte en blocs (maillot rouge sombre uni, sans numéro ni écusson) dans un stade plein, de nuit ;
à gauche, l'île de Madère au couchant (Funchal, la promenade, la jetée) qui se fond dans le stade. Rendus 3D bruts du moteur, sans sous-titres
(scripts/miniatures/lot31_ronaldo_*.json), recadrés (la partie haute de l'image « heros », qui porte les incrustations, est écartée) + Pillow/numpy.
Aucun logo, aucune photo, aucun maillot officiel, aucun trophée réel.
  for n in heros ile; do flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 \
    npx tsx scripts/histoire.ts miniature sportif-ronaldo scripts/miniatures/lot31_ronaldo_$n.json; done
  python3 scripts/miniatures/lot31_ronaldo.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRUT = Path("histoires/sorties/sportif-ronaldo")
DOSSIER = Path("videos/lot31/VIDEO_LONGUE_RONALDO")
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
W, H = 1280, 720
brut = lambda n: Image.open(BRUT / f"miniature-brut-{n}.png").convert("RGB")
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# fond : le stade et Ronaldo (partie basse de l'image, sans les incrustations du haut)
heros = np.asarray(brut("heros").crop((330, 300, 1690, 1065)).resize((W, H), Image.LANCZOS)).astype(np.float32)
heros = np.clip(heros * np.array([1.06, 1.0, 0.95], np.float32), 0, 255)
# gauche : Madère au couchant
ile = np.asarray(brut("ile").crop((230, 330, 830, 1050)).resize((600, H), Image.LANCZOS)).astype(np.float32)
ile = np.clip(ile * np.array([1.08, 0.98, 0.92], np.float32), 0, 255)
im = heros.copy()
m = np.ones(600, np.float32); m[380:] = np.linspace(1, 0, 220)
im[:, :600] = ile * m[None, :, None] + im[:, :600] * (1 - m[None, :, None])
# lueur dorée derrière la tête, vignette, bas gauche assombri pour le texte
g = np.exp(-(((xx - 900) / 300) ** 2 + ((yy - 250) / 220) ** 2))[..., None]
im = im + g * np.array([70, 50, 10], np.float32)
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
im = im * (1 - 0.45 * np.clip(r - 0.5, 0, 1))[..., None]
ombre = np.clip((yy - 380) / 260, 0, 1) * np.clip((820 - xx) / 500, 0, 1)
im = im * (1 - 0.6 * ombre)[..., None]
im = np.clip((im - 128) * 1.1 + 128, 0, 255)
base = Image.fromarray(im.astype(np.uint8)).convert("RGBA")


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
    o = Image.new("RGBA", sz, (0, 0, 0, 0)); o.putalpha(cm.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.9)))
    out.alpha_composite(o, (6, 10))
    h = Image.new("RGBA", sz, (*halo, 0)); h.putalpha(cm.filter(ImageFilter.GaussianBlur(taille * 0.2)).point(lambda v: int(v * 0.8)))
    out = Image.alpha_composite(out, h)
    c = Image.new("RGBA", sz, (10, 8, 6, 255)); c.putalpha(cm); out = Image.alpha_composite(out, c)
    gr = np.zeros((sz[1], sz[0], 3), np.uint8)
    for j in range(sz[1]):
        t = min(1, max(0, (j - pad) / max(1, taille * 0.9)))
        gr[j, :, :] = [int(fill[0][k] * (1 - t) + fill[1][k] * t) for k in range(3)]
    fl = Image.fromarray(gr).convert("RGBA"); fl.putalpha(m); out = Image.alpha_composite(out, fl)
    base.alpha_composite(out, (int(x0 - pad), int(y0 - pad)))
    return base, lw


base, _ = texte(base, "DE MADÈRE", 44, 452, 82, ((255, 255, 255), (225, 228, 236)), (40, 140, 120))
base, _ = texte(base, "À LA LÉGENDE", 44, 568, 82, ((255, 228, 110), (255, 160, 30)), (255, 120, 0))
out = base.convert("RGB")
out.save(DOSSIER / "miniature.jpg", quality=92, optimize=True)
print(DOSSIER / "miniature.jpg", out.size, (DOSSIER / "miniature.jpg").stat().st_size)
