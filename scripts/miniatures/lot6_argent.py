"""
Miniature lot 6 — VIDEO_01_ARGENT (récit « prenom-vivant ») — 100 % local, régénérable.
Rendus 3D bruts (moteur du projet, `histoire.ts miniature prenom-vivant <cam>.json`), fond vert incrustable (brouillard #00FF00) :
  NODE_USE_ENV_PROXY=1 flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature prenom-vivant scripts/miniatures/lot6_argent_leo.json     (Léo qui hurle, t = 42,45 s)
  NODE_USE_ENV_PROXY=1 flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature prenom-vivant scripts/miniatures/lot6_argent_homme.json   (l'homme-lettres doré, t = 31,1 s)
Puis : python3 scripts/miniatures/lot6_argent.py   ->   videos/lot6/VIDEO_01_ARGENT/miniature.jpg
Composition : double doré (homme-lettres) derrière, lettres L-É-O qui s'en détachent, Léo terrifié devant (détouré, contre-jour or),
billets et pièces dessinés en Pillow, texte en 3 lignes. Aucun asset externe, aucun logo.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

sys.path.insert(0, "scripts")
import miniature_lib as L

W, H = L.W, L.H
BRUT = Path("histoires/sorties/prenom-vivant")
SORTIE = Path("videos/lot6/VIDEO_01_ARGENT/miniature.jpg")
TEXTE = ["MON", "PRÉNOM", "M'A REMPLACÉ"]  # " ".join(TEXTE) == « MON PRÉNOM M'A REMPLACÉ »
assert " ".join(TEXTE) == "MON PRÉNOM M'A REMPLACÉ"
OR = (255, 196, 40)
JAUNE = (255, 236, 60)


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def screen_arr(base, couleur, a):
    """Éclaircit `base` (H, W, 3 float) avec une couleur pondérée par `a` (H, W)."""
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - (a[..., None] * c / 255))


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ====================================================================== fond : lueur dorée, rayons, ténèbres
def fond(cx=640, cy=930):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.hypot((xx - cx) / 600, (yy - cy) / 800)
    noyau = np.clip(1 - d, 0, 1) ** 1.7
    halo_ = np.clip(1 - d * 0.7, 0, 1) ** 2.4
    f = noyau[..., None] * np.array([255, 205, 60]) * 1.1 + halo_[..., None] * np.array([150, 68, 0])
    # rayons divins : intensité fonction de l'angle
    rng = np.random.default_rng(8)
    n = rng.random(90).astype(np.float32)
    n = np.convolve(np.r_[n, n[:6]], np.ones(3) / 3, "same")[:90]
    ang = (np.arctan2(yy - cy, xx - cx) + math.pi) / (2 * math.pi) * 90
    i0 = np.floor(ang).astype(int) % 90
    t = ang - np.floor(ang)
    ray = n[i0] * (1 - t) + n[(i0 + 1) % 90] * t
    ray = np.clip((ray - 0.45) * 2.6, 0, 1)
    f = screen_arr(f, (255, 215, 90), ray * np.clip(1.15 - d * 0.8, 0, 1) ** 1.5 * 0.55)
    f = np.clip(f, 0, 255)
    # braise rouge en bas à gauche et sang en haut
    im = img(f)
    im = L.halo(im, 40, 1450, 760, (190, 12, 20), 0.75)
    im = L.halo(im, 1060, 120, 500, (150, 10, 10), 0.45)
    return im


# ====================================================================== l'homme-lettres : découpe du rendu 3D (fond vert)
def decouper_homme():
    a = arr(L.charger(BRUT / "miniature-brut-homme.png"))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    Y = np.arange(H)[:, None]
    store = (r < 228) & (g < 165) & (b > 30) & (Y < 500)  # l'auvent de la porte, derrière la tête
    sol = (b < 0.55 * r) & (r > 150)
    m = ((1 - vert) > 0.5) & sol & ~store
    mi = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    mi = ImageOps.expand(mi, 4, 0)
    f = mi.copy()
    ImageDraw.floodfill(f, (540 + 4, 1000 + 4), 200, thresh=10)
    comp = Image.fromarray(((np.asarray(f) == 200) * 255).astype(np.uint8))
    inv = comp.copy()
    ImageDraw.floodfill(inv, (0, 0), 128)  # le visage (fenêtre du « O ») est rempli
    plein = Image.fromarray(((np.asarray(inv) != 128) * 255).astype(np.uint8)).crop((4, 4, W + 4, H + 4))
    plein = plein.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    return Image.fromarray(a.astype(np.uint8)), plein


def poser(base, couleur, masque, echelle, cible, ancre):
    """Colle (couleur, masque) réduit : le point `ancre` du brut va en `cible`. Retourne (base, masque plein cadre)."""
    nw, nh = int(W * echelle), int(H * echelle)
    c = couleur.resize((nw, nh), Image.LANCZOS)
    m = masque.resize((nw, nh), Image.LANCZOS)
    ox, oy = int(cible[0] - ancre[0] * echelle), int(cible[1] - ancre[1] * echelle)
    calque = Image.new("RGB", (W, H))
    calque.paste(c, (ox, oy))
    mk = Image.new("L", (W, H), 0)
    mk.paste(m, (ox, oy))
    return calque, mk


# ====================================================================== Léo : découpe (fond vert + ciel orangé + bulle de cri retirés)
def decouper_leo():
    a = arr(L.charger(BRUT / "miniature-brut-leo.png"))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    Y = np.arange(H)[:, None] * np.ones((1, W))
    cheveux = (r > 85) & (r < 165) & (g > 50) & (g < 110) & (b > 20) & (b < 70) & ((r - b) > 65)
    ciel = (r > 235) & (g > 150) & (g < 200) & (b > 85) & (b < 130)
    garde = ((1 - vert) > 0.5) & ~ciel & ((Y >= 700) | cheveux)
    mi = Image.fromarray((garde * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    mi = ImageOps.expand(mi, 4, 0)
    f = mi.copy()
    ImageDraw.floodfill(f, (540 + 4, 1500 + 4), 200, thresh=10)  # chemise
    comp = Image.fromarray(((np.asarray(f) == 200) * 255).astype(np.uint8))
    inv = comp.copy()
    ImageDraw.floodfill(inv, (0, 0), 128)
    plein = Image.fromarray(((np.asarray(inv) != 128) * 255).astype(np.uint8)).crop((4, 4, W + 4, H + 4))
    plein = plein.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    plein.paste(0, (905, 0, W, H))  # le bras droit levé, trop anguleux, est coupé
    # on corrige les pixels de bord teintés de vert (spill)
    b2 = a.copy()
    spill = b2[..., 1] > np.maximum(b2[..., 0], b2[..., 2]) + 4
    b2[..., 1] = np.where(spill, np.maximum(b2[..., 0], b2[..., 2]) + 2, b2[..., 1])
    return Image.fromarray(b2.astype(np.uint8)), plein


# ====================================================================== billets, pièces, lettres dorées (dessinés)
def piece(taille, rot=0.0, graine=1):
    s = taille
    c = Image.new("RGBA", (s * 2, s * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    cx = cy = s
    # tranche épaisse + face : pièce vue de trois quarts
    ry = int(s * 0.9)
    rx = int(s * 0.62)
    for k in range(14, 0, -1):
        d.ellipse((cx - rx, cy - ry + k, cx + rx, cy + ry + k), fill=(150, 88, 0, 255))
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(255, 205, 50, 255))
    d.ellipse((cx - rx * 0.82, cy - ry * 0.82, cx + rx * 0.82, cy + ry * 0.82), outline=(200, 130, 0, 255), width=max(2, s // 16))
    f = ImageFont.truetype(L.POLICE, int(s * 1.05))
    d.text((cx, cy), "$", font=f, fill=(190, 115, 0, 255), anchor="mm")
    d.arc((cx - rx * 0.9, cy - ry * 0.9, cx + rx * 0.9, cy + ry * 0.9), 200, 290, fill=(255, 250, 200, 255), width=max(2, s // 14))
    return c.rotate(rot, resample=Image.BICUBIC, expand=True)


def billet(largeur, rot=0.0, graine=1):
    w = largeur
    h = int(w * 0.5)
    c = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    x0, y0 = 20, 20
    d.rounded_rectangle((x0, y0 + 7, x0 + w, y0 + h + 7), 8, fill=(18, 70, 40, 255))
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 8, fill=(84, 190, 104, 255))
    d.rounded_rectangle((x0 + 8, y0 + 8, x0 + w - 8, y0 + h - 8), 6, outline=(214, 248, 196, 255), width=3)
    d.ellipse((x0 + w * 0.32, y0 + h * 0.18, x0 + w * 0.68, y0 + h * 0.82), fill=(138, 220, 148, 255), outline=(30, 110, 60, 255), width=3)
    f = ImageFont.truetype(L.POLICE, int(h * 0.62))
    d.text((x0 + w / 2, y0 + h / 2 + 2), "$", font=f, fill=(28, 100, 54, 255), anchor="mm")
    f2 = ImageFont.truetype(L.POLICE, int(h * 0.26))
    d.text((x0 + 16, y0 + 12), "100", font=f2, fill=(24, 96, 50, 255))
    d.text((x0 + w - 16, y0 + h - 12), "100", font=f2, fill=(24, 96, 50, 255), anchor="rd")
    return c.rotate(rot, resample=Image.BICUBIC, expand=True)


def lettre_doree(ch, taille, rot=0.0, profondeur=22):
    """Grosse lettre dorée extrudée (relief), éclat de bord."""
    f = ImageFont.truetype(L.POLICE, taille)
    pad = profondeur + 40
    bb = f.getbbox(ch)
    w, h = bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).text((pad - bb[0], pad - bb[1]), ch, font=f, fill=255)
    c = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for k in range(profondeur, 0, -1):
        t = k / profondeur
        col = (int(120 + 40 * (1 - t)), int(60 + 30 * (1 - t)), 0, 255)
        calque = Image.new("RGBA", (w, h), col)
        calque.putalpha(m)
        c.alpha_composite(calque, (int(k * 0.55), int(k * 0.8)))
    g = np.zeros((h, w, 3), np.uint8)
    for j in range(h):
        u = min(1, max(0, (j - pad) / max(1, h - 2 * pad)))
        g[j, :] = [int(255 * (1 - 0.1 * u)), int(238 - 70 * u), int(110 - 100 * u)]
    face = Image.fromarray(g).convert("RGBA")
    face.putalpha(m)
    c.alpha_composite(face)
    # liseré clair en haut à gauche
    clair = ImageChops.subtract(m, ImageChops.offset(m, 4, 5))
    cl = Image.new("RGBA", (w, h), (255, 255, 235, 0))
    cl.putalpha(clair.filter(ImageFilter.GaussianBlur(1)))
    c.alpha_composite(cl)
    return c.rotate(rot, resample=Image.BICUBIC, expand=True)


def goutte(h, rot=0.0):
    """Goutte de sueur froide (bleu glacé, reflet), dessinée en supersampling."""
    k = 4
    w = int(h * 0.62)
    c = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    r = w * k / 2
    d.polygon([(r, 0), (r * 0.12, h * k * 0.62), (r * 1.88, h * k * 0.62)], fill=(150, 214, 255, 255))
    d.ellipse((0, h * k - 2 * r, 2 * r, h * k), fill=(150, 214, 255, 255))
    d.ellipse((r * 0.42, h * k * 0.62, r * 0.78, h * k * 0.62 + r * 0.7), fill=(255, 255, 255, 235))
    d.line([(r * 1.5, h * k * 0.82), (r * 1.62, h * k * 0.92)], fill=(70, 150, 230, 255), width=int(r * 0.2))
    c = c.resize((w, h), Image.LANCZOS)
    return c.rotate(rot, resample=Image.BICUBIC, expand=True)


def coller(base, sprite, x, y, flou_px=0, lueur=None, alpha=1.0):
    """Colle un sprite RGBA centré en (x, y) ; lueur=(couleur, rayon, alpha) ajoute un halo derrière."""
    base = base.convert("RGBA")
    if flou_px:
        sprite = sprite.filter(ImageFilter.GaussianBlur(flou_px))
    if alpha < 1:
        sprite = sprite.copy()
        sprite.putalpha(sprite.getchannel("A").point(lambda v: int(v * alpha)))
    pos = (int(x - sprite.size[0] / 2), int(y - sprite.size[1] / 2))
    if lueur:
        col, ray, al = lueur
        gl = Image.new("RGBA", sprite.size, (*col, 0))
        a = sprite.getchannel("A").filter(ImageFilter.MaxFilter(9))
        gl.putalpha(a.filter(ImageFilter.GaussianBlur(ray)).point(lambda v: int(min(255, v * al))))
        pad = int(ray * 3)
        big = Image.new("RGBA", (sprite.size[0] + 2 * pad, sprite.size[1] + 2 * pad), (0, 0, 0, 0))
        big.paste(gl, (pad, pad))
        big = big.filter(ImageFilter.GaussianBlur(ray * 0.4))
        base.alpha_composite(big, (pos[0] - pad, pos[1] - pad)) if pos[0] - pad >= 0 and pos[1] - pad >= 0 else base.alpha_composite(big, (max(0, pos[0] - pad), max(0, pos[1] - pad)))
    tmp = Image.new("RGBA", base.size, (0, 0, 0, 0))
    tmp.paste(sprite, pos, sprite)
    return Image.alpha_composite(base, tmp).convert("RGB")


# ====================================================================== assemblage
def construire():
    im = fond()

    # ---------- l'homme-lettres doré (derrière)
    h_col, h_mask = decouper_homme()
    # les lettres (« O » de la tête, « LÉ » du torse) restent claires, le corps passe en orange profond : le nom se lit
    ha = arr(h_col)
    let = ((ha[..., 0] > 235) & (ha[..., 1] > 200) & (ha[..., 2] < 140)).astype(np.float32)
    let = arr(img(let * 255).filter(ImageFilter.GaussianBlur(1.2))) / 255
    peau = ((ha[..., 2] > 0.5 * ha[..., 0]) & (ha[..., 0] > 190)).astype(np.float32)
    peau = arr(img(peau * 255).filter(ImageFilter.GaussianBlur(1.0))) / 255
    ha = ha * (0.8 + 0.4 * np.maximum(let, peau)[..., None])
    ha = ha * np.array([1.0, 0.94, 0.78], np.float32)
    h_col = L.etalonner(img(ha), contraste=1.3, saturation=1.25, luminosite=1.0)
    S_H = 1.03
    hc, hm = poser(im, h_col, h_mask, S_H, (752, 590), (540, 350))
    hm = ImageChops.multiply(hm, Image.fromarray((np.clip((1700 - np.arange(H)[:, None] * np.ones((1, W))) / 260, 0, 1) * 255).astype(np.uint8)))
    # lueur de l'homme derrière lui (surnaturelle, pas écrasante)
    hm_f = hm.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(45))
    a = arr(im)
    a = screen_arr(a, (255, 170, 30), arr(hm_f) / 255 * 0.5)
    im = img(a)
    im = Image.composite(hc, im, hm)
    # contour blanc-chaud (halo du double) et bloom des lettres claires
    bord = ImageChops.subtract(hm.filter(ImageFilter.MaxFilter(11)), hm)
    a = arr(im)
    a = screen_arr(a, (255, 235, 150), arr(bord.filter(ImageFilter.GaussianBlur(4))) / 255 * 0.9)
    clair = img(np.clip((arr(hc) * let[..., None] - 150) * 2.2, 0, 255)).filter(ImageFilter.GaussianBlur(22))
    a = a + arr(clair) * np.array([1.0, 0.8, 0.3], np.float32) * 0.55
    im = img(a)
    homme_masque = hm

    # ---------- lettres L É O qui se détachent de lui
    for ch, taille, rot, (x, y), fl in [("L", 190, 14, (160, 650), 0), ("É", 140, -12, (470, 640), 0.8), ("O", 170, 20, (880, 1370), 2.0)]:
        s = lettre_doree(ch, taille, rot)
        im = coller(im, s, x, y, flou_px=fl, lueur=((255, 200, 60), 18, 0.9))

    # ---------- Léo (devant), terrifié
    l_col, l_mask = decouper_leo()
    l_col = L.etalonner(l_col, contraste=1.22, saturation=1.05, luminosite=0.9)
    S_L = 0.78
    lc, lm = poser(im, l_col, l_mask, S_L, (330, 1235), (562, 916))
    lm = ImageChops.multiply(lm, Image.fromarray((np.clip((1700 - np.arange(H)[:, None] * np.ones((1, W))) / 200, 0, 1) * 255).astype(np.uint8)))
    # éclairage : sombre à gauche, contre-jour or à droite, tête qui se perd dans le noir en haut
    xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    lum = 0.92 + 0.3 * np.clip((xx - 0.1) / 0.75, 0, 1) ** 1.1
    haut = np.clip((yy * H - 640) / 300, 0, 1) ** 1.3
    la = arr(lc) * (lum * (0.25 + 0.75 * haut))[..., None]
    teinte = np.array([1.0, 0.93, 0.8], np.float32) * np.clip(xx, 0, 1)[..., None] + np.array([1.0, 1.0, 1.0], np.float32) * (1 - np.clip(xx, 0, 1))[..., None]
    la = la * teinte
    lc = img(la)
    # liseré rouge sur le contour gauche (lueur d'alarme)
    ext0 = ImageChops.subtract(lm.filter(ImageFilter.MaxFilter(19)), lm)
    rg = arr(ext0.filter(ImageFilter.GaussianBlur(9))) / 255 * np.clip((0.5 - xx) / 0.4, 0, 1)
    a0 = screen_arr(arr(im), (255, 30, 30), rg * 0.9)
    im = img(a0)
    # liseré or sur le contour droit (lumière du double)
    ext = ImageChops.subtract(lm.filter(ImageFilter.MaxFilter(19)), lm)
    rim = arr(ext.filter(ImageFilter.GaussianBlur(7))) / 255 * np.clip((xx - 0.25) / 0.5, 0, 1)
    a = arr(im)
    a = screen_arr(a, (255, 190, 40), rim * 0.95)
    im = img(a)
    # ombre portée de Léo sur le double (il le recouvre)
    ombre = lm.filter(ImageFilter.GaussianBlur(35))
    im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, ombre.point(lambda v: int(v * 0.5)))
    im = Image.composite(lc, im, lm)
    # la lumière dorée du double frappe le côté droit du visage de Léo
    im = Image.composite(L.halo(im, 600, 1330, 420, (255, 170, 50), 0.4), im, lm)
    # liseré de bord intérieur doré, léger
    inter = ImageChops.subtract(lm, lm.filter(ImageFilter.MinFilter(9)))
    a = arr(im)
    a = screen_arr(a, (255, 200, 70), arr(inter.filter(ImageFilter.GaussianBlur(2.5))) / 255 * np.clip((xx - 0.3) / 0.4, 0, 1) * 0.6)
    im = img(a)
    return im, homme_masque, lm


def finitions(im):
    # billets et pièces flottants (peu nombreux)
    rnd = random.Random(4)
    for taille, rot, (x, y), fl, w_ in [
        (56, 25, (105, 175), 0, 0),
        (44, -30, (975, 175), 1.5, 0),
        (88, 10, (985, 1500), 5, 0),
    ]:
        im = coller(im, piece(taille, rot), x, y, flou_px=fl, lueur=((255, 190, 40), 10, 0.5))
    for larg, rot, (x, y), fl in [(170, -18, (740, 1565), 0), (130, 24, (975, 800), 2.5)]:
        im = coller(im, billet(larg, rot), x, y, flou_px=fl)
    for h_, rot, (x, y) in [(70, 12, (592, 1000)), (46, -8, (612, 1085)), (52, 10, (100, 1140))]:
        im = coller(im, goutte(h_, rot), x, y, lueur=((150, 214, 255), 6, 0.35))
    im = L.particules(im, n=90, couleur=(255, 225, 110), graine=11, zone=(430, 560, W, 1500), taille=(2, 7), alpha=(120, 255))
    im = L.particules(im, n=140, couleur=(255, 215, 90), graine=5, zone=(0, 0, W, int(H * 0.84)), taille=(1.5, 5.5), alpha=(90, 230))
    im = L.vignette(im, 0.62, 0.52, 0.5)
    im = L.etalonner(im, contraste=1.1, saturation=1.1)
    im = L.bruit_film(im, 4.5)
    return im


def ajouter_texte(im):
    commun = dict(contour=(12, 4, 0), epaisseur_contour=0.11, ombre=(0, 0, 0))
    im, bb3, t3 = L.texte_adapte(im, [TEXTE[2]], 470, 126, remplissage=(255, 255, 255), halo_couleur=(230, 20, 20), **commun)
    im, bb2, t2 = L.texte_adapte(im, [TEXTE[1]], 330, 215, remplissage=(255, 255, 255), degrade=((255, 244, 90), (255, 160, 10)), halo_couleur=(255, 190, 20), **commun)
    im, bb1, t1 = L.texte_adapte(im, [TEXTE[0]], 170, 150, remplissage=(255, 255, 255), halo_couleur=(230, 20, 20), **commun)
    for nom, bb in (("MON", bb1), ("PRÉNOM", bb2), ("M'A REMPLACÉ", bb3)):
        L.verifier_zone(bb, nom)
        print(nom, bb)
    return im


if __name__ == "__main__":
    im, hm, lm = construire()
    im = finitions(im)
    im = ajouter_texte(im)
    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    mo = L.exporter(im, SORTIE)
    print("miniature ->", SORTIE, f"{mo:.2f} Mo", im.size)
