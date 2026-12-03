"""
Miniature lot 7 — VIDEO_03_NOURRITURE (récit « faim-memoire ») — 100 % local, régénérable.
Rendus 3D bruts (moteur du projet, `histoire.ts miniature faim-memoire <cam>.json`), fond vert incrustable (brouillard #00FF00) :
  NODE_USE_ENV_PROXY=1 flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature faim-memoire scripts/miniatures/lot7_nourriture_nina.json    (Nina choquée, pomme croquée, t = 23,03 s)
  NODE_USE_ENV_PROXY=1 flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature faim-memoire scripts/miniatures/lot7_nourriture_bulle.json   (bulle dorée au visage du père, t = 25,4 s)
  NODE_USE_ENV_PROXY=1 flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature faim-memoire scripts/miniatures/lot7_nourriture_brisk.json   (capitaine Brisk, regard dur, t = 20,7 s)
Puis : python3 scripts/miniatures/lot7_nourriture.py   ->   output/video_03_nourriture/miniature.jpg
Composition : ville froide turquoise fabriquée (brume, gratte-ciel, rayons), Brisk menaçant au fond (détouré, rendu brut),
bulle dorée recomposée (visage du père détouré du rendu brut, qui se désintègre en particules d'or), Nina choquée devant
(détourée, contre-jour cyan + or), pomme croquée (morsure peinte à la couleur de la chair de la pomme de la vidéo), texte intégré.
Aucun asset externe, aucun logo.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

sys.path.insert(0, "scripts")
import miniature_lib as L

W, H = L.W, L.H
BRUT = Path("histoires/sorties/faim-memoire")
SORTIE = Path("output/video_03_nourriture/miniature.jpg")
TEXTE = ["UNE BOUCHÉE,", "UN SOUVENIR"]  # " ".join(TEXTE) == « UNE BOUCHÉE, UN SOUVENIR »
assert " ".join(TEXTE) == "UNE BOUCHÉE, UN SOUVENIR"
OR = (255, 200, 60)
CYAN = (40, 230, 230)
POMME = (225, 30, 30)
SKY = np.array([172, 180, 187], np.float32)


# ====================================================================== outils
def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a, mode="RGB"):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), mode)


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def screen_arr(base, couleur, a):
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - (a[..., None] * c / 255))


def remplir_depuis_bord(candidat: Image.Image) -> Image.Image:
    """candidat (L, 255 = fond possible) -> fond réellement relié au bord (255)."""
    p = ImageOps.expand(candidat, 2, 255)
    p = p.point(lambda v: 255 if v > 127 else 0)
    ImageDraw.floodfill(p, (0, 0), 128)
    return p.point(lambda v: 255 if v == 128 else 0).crop((2, 2, W + 2, H + 2))


def composante(masque: Image.Image, graine: tuple[int, int]) -> Image.Image:
    """Composante connexe de `masque` (255) qui contient `graine`."""
    p = masque.point(lambda v: 255 if v > 127 else 0)
    ImageDraw.floodfill(p, graine, 200)
    return p.point(lambda v: 255 if v == 200 else 0)


def fond_vert_et_ciel(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = (g - np.maximum(r, b)) > 38
    mx, mn = a.max(-1), a.min(-1)
    ciel = ((mx - mn) < 26) & (mx > 120) & (np.abs(b - r) < 40) & (b >= r - 4)
    halo = (r > 190) & (g > 175) & (b > 90) & ((r - b) < 140)
    return vert | ciel | halo


def decontaminer(a, masque):
    """Remplace les pixels de bord teintés (vert, gris-ciel) par la couleur du voisin intérieur le plus proche."""
    m = Image.fromarray((masque * 255).astype(np.uint8))
    int_ = m.filter(ImageFilter.MinFilter(5))
    a = a.copy()
    spill = a[..., 1] > np.maximum(a[..., 0], a[..., 2]) + 3
    a[..., 1] = np.where(spill, np.maximum(a[..., 0], a[..., 2]) + 2, a[..., 1])
    # bord : étale la couleur intérieure
    inter = arr(int_) > 127
    comp = a.copy()
    for _ in range(3):
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dec = np.roll(np.roll(comp, dy, 0), dx, 1)
            decm = np.roll(np.roll(inter, dy, 0), dx, 1)
            prend = (~inter) & decm
            comp = np.where(prend[..., None], dec, comp)
            inter = inter | prend
    bord = (masque > 0) & (arr(int_) <= 127)
    a = np.where(bord[..., None], comp, a)
    return a


# ====================================================================== Nina (rendu brut, pomme croquée, mine choquée)
def decouper_nina():
    a = arr(L.charger(BRUT / "miniature-brut-nina.png"))
    cand = fond_vert_et_ciel(a)
    # les pixels très saturés (cheveux, pomme, manteau) ne sont jamais du fond
    cand = Image.fromarray((cand * 255).astype(np.uint8))
    fond = remplir_depuis_bord(cand)
    m = ImageOps.invert(fond)
    # on garde la plus grosse composante (Nina), puis on lisse
    m = composante(m, (700, 1100))
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    # trous (yeux, bouche...) : tout est rempli
    inv = ImageOps.expand(m, 2, 0)
    ImageDraw.floodfill(inv, (0, 0), 128)
    plein = inv.point(lambda v: 0 if v == 128 else 255).crop((2, 2, W + 2, H + 2))
    plein = plein.filter(ImageFilter.GaussianBlur(0.9))
    ma = arr(plein) / 255
    a = decontaminer(a, (ma > 0.5).astype(np.float32))
    return img(a), plein


def retoucher_cheveux(col: Image.Image) -> Image.Image:
    """La petite bulle naissante recouvre le haut des cheveux (reflet doré) : on repeint à la couleur des cheveux."""
    a = arr(col)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dore = (r > 120) & (r < 175) & (g > 90) & (g < 135) & (b > 30) & (b < 80) & ((r - b) > 60)
    Y = np.arange(H)[:, None] * np.ones((1, W))
    dore &= (Y < 760)
    # la bulle naissante (jaune-vert sur le fond vert) au-dessus des cheveux est retirée du masque (voir decouper_nina)
    m = Image.fromarray((dore * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    cheveux = np.array([87, 56, 36], np.float32)
    k = arr(m)[..., None] / 255
    return img(a * (1 - k) + cheveux * k)


# ====================================================================== Brisk
def decouper_brisk():
    a = arr(L.charger(BRUT / "miniature-brut-brisk.png"))
    cand = Image.fromarray((fond_vert_et_ciel(a) * 255).astype(np.uint8))
    fond = remplir_depuis_bord(cand)
    m = ImageOps.invert(fond)
    m = composante(m, (700, 1100))
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    inv = ImageOps.expand(m, 2, 0)
    ImageDraw.floodfill(inv, (0, 0), 128)
    plein = inv.point(lambda v: 0 if v == 128 else 255).crop((2, 2, W + 2, H + 2)).filter(ImageFilter.GaussianBlur(0.9))
    a = decontaminer(a, (arr(plein) > 127).astype(np.float32))
    return img(a), plein


# ====================================================================== visage du père (rendu brut de la bulle)
def decouper_visage():
    a = arr(L.charger(BRUT / "miniature-brut-bulle.png"))
    pal = np.array([
        (235, 192, 154), (94, 117, 146), (74, 95, 121), (111, 74, 44), (179, 48, 42), (30, 24, 18), (232, 232, 232), (170, 103, 80), (233, 160, 130),
    ], np.float32)
    d = np.min(np.linalg.norm(a[:, :, None, :] - pal[None, None], axis=-1), axis=-1)
    m = Image.fromarray(((d < 26) * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    # composante du visage (centre), trous remplis
    m = composante(m, (540, 1100))
    inv = ImageOps.expand(m, 2, 0)
    ImageDraw.floodfill(inv, (0, 0), 128)
    plein = inv.point(lambda v: 0 if v == 128 else 255).crop((2, 2, W + 2, H + 2))
    bb = plein.getbbox()
    return img(a), plein, bb


# ====================================================================== retouches des découpes
def nettoyer_nina(col, masque):
    """Retire la bulle naissante (jaune) au-dessus des cheveux et repeint le reflet doré des cheveux."""
    a = arr(col)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    Y = np.arange(H)[:, None] * np.ones((1, W))
    blob = (g > 140) & (g > b + 40) & (r > 120) & (Y < 500)
    blob_i = Image.fromarray((blob * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    masque = ImageChops.subtract(masque, blob_i)
    col = retoucher_cheveux(col)
    # morceau rouge parasite sur le bord droit (autre main/pomme hors cadre) : repeint en cheveux
    a = arr(col)
    X = np.arange(W)[None, :] * np.ones((H, 1))
    rp = (a[..., 0] > 150) & (a[..., 1] < 60) & (a[..., 2] < 60) & (X > 960)
    rp = arr(Image.fromarray((rp * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) / 255
    a = a * (1 - rp[..., None]) + np.array([87, 56, 36], np.float32) * rp[..., None]
    col = img(a)
    return col, masque


def corriger_visage(col, masque, bb):
    """Le reflet blanc du rendu mord la casquette : on la reconstruit (rectangle arrondi + couleurs de la texture)."""
    x0, y0, x1, y1 = bb
    a = arr(col)
    h_bonnet = int((y1 - y0) * 0.375)
    bonnet = Image.new("L", (W, H), 0)
    ImageDraw.Draw(bonnet).rounded_rectangle((x0, y0, x1, y0 + h_bonnet), 56, fill=255)
    masque = ImageChops.lighter(masque, bonnet)
    yy = np.arange(H)[:, None] * np.ones((1, W))
    zone = (arr(bonnet) > 127)
    haut = zone & (yy < y0 + h_bonnet * 0.755)
    bas = zone & (yy >= y0 + h_bonnet * 0.755)
    a[haut] = (94, 117, 146)
    a[bas] = (74, 95, 121)
    return img(a), masque


# ====================================================================== fond fabriqué : ville froide turquoise
def fond():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = yy / H
    base = (np.array([4, 34, 48], np.float32) * (1 - t[..., None]) + np.array([12, 104, 116], np.float32) * np.clip(t[..., None] * 1.7, 0, 1))
    base = np.where(t[..., None] > 0.62, np.array([12, 104, 116], np.float32) * (1 - (t[..., None] - 0.62) * 1.6) + np.array([3, 40, 52], np.float32) * ((t[..., None] - 0.62) * 1.6), base)
    # lueur turquoise derrière Nina
    d = np.hypot((xx - 560) / 620, (yy - 1050) / 760)
    base = base + np.clip(1 - d, 0, 1)[..., None] ** 1.9 * np.array([30, 190, 195], np.float32) * 0.9
    im = img(base)
    # gratte-ciel lointains (deux plans), fenêtres turquoise
    rnd = random.Random(7)
    for plan, (hmin, hmax, col, fl, nfen) in enumerate([(560, 1120, (16, 96, 112), 2.4, 60), (380, 820, (8, 62, 76), 0.8, 40)]):
        c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d_ = ImageDraw.Draw(c)
        x = -40
        while x < W + 40:
            w = rnd.randint(70, 150)
            h = rnd.randint(hmin, hmax)
            top = 1480 - h
            d_.rectangle((x, top, x + w, 1700), fill=(*col, 255))
            if rnd.random() < 0.45:
                d_.rectangle((x + w * 0.35, top - rnd.randint(30, 110), x + w * 0.65, top), fill=(*col, 255))
            for _ in range(nfen // 4):
                fx = x + rnd.randint(8, max(9, w - 14))
                fy = top + rnd.randint(14, max(15, h - 30))
                c0 = (70, 235, 235, 200) if rnd.random() < 0.8 else (255, 205, 80, 190)
                d_.rectangle((fx, fy, fx + 7, fy + 11), fill=c0)
            x += w + rnd.randint(-6, 14)
        c = c.filter(ImageFilter.GaussianBlur(fl))
        im = Image.alpha_composite(im.convert("RGBA"), c).convert("RGB")
        if plan == 0:
            im = L.halo(im, 540, 1100, 1000, (30, 190, 195), 0.6)  # brume entre les deux plans
    # faisceaux de projecteurs de la police (cyan), depuis le haut
    im = L.faisceau(im, 40, -40, 360, 1300, 10, 190, (120, 255, 250), 0.55)
    im = L.faisceau(im, 1040, -40, 700, 1180, 10, 170, (120, 255, 250), 0.45)
    # brume basse
    rng = np.random.default_rng(3)
    bruit = flou(Image.fromarray((rng.random((H // 16, W // 16)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), 40)
    bz = arr(bruit) / 255
    bande = np.exp(-((yy - 1420) / 240) ** 2)
    a = screen_arr(arr(im), (40, 200, 205), np.clip(bande * (0.35 + 0.75 * bz), 0, 1) * 0.55)
    bande2 = np.exp(-((yy - 700) / 300) ** 2)
    a = screen_arr(a, (30, 150, 165), np.clip(bande2 * bz, 0, 1) * 0.3)
    return img(a)


def rayons(im, cx, cy, force=0.4, graine=8, couleur=(255, 205, 90)):
    """Rayons divins qui partent de la bulle (intensité fonction de l'angle)."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    n = 70
    rng = np.random.default_rng(graine)
    v = rng.random(n).astype(np.float32)
    v = np.convolve(np.r_[v, v[:4]], np.ones(3) / 3, "same")[:n]
    ang = (np.arctan2(yy - cy, xx - cx) + math.pi) / (2 * math.pi) * n
    i0 = np.floor(ang).astype(int) % n
    t = ang - np.floor(ang)
    ray = v[i0] * (1 - t) + v[(i0 + 1) % n] * t
    ray = np.clip((ray - 0.42) * 2.8, 0, 1)
    dist = np.hypot(xx - cx, yy - cy)
    fall = np.clip(1.2 - dist / 1250, 0, 1) ** 1.6 * np.clip((dist - 180) / 120, 0, 1)
    return img(screen_arr(arr(im), couleur, ray * fall * force))


# ====================================================================== pose d'un calque redimensionné
def poser(couleur, masque, echelle, cible, ancre, flip=False):
    c, m = couleur, masque
    if flip:
        c, m = ImageOps.mirror(c), ImageOps.mirror(m)
        ancre = (W - ancre[0], ancre[1])
    nw, nh = int(W * echelle), int(H * echelle)
    c = c.resize((nw, nh), Image.LANCZOS)
    m = m.resize((nw, nh), Image.LANCZOS)
    ox, oy = int(cible[0] - ancre[0] * echelle), int(cible[1] - ancre[1] * echelle)
    cal = Image.new("RGB", (W, H))
    cal.paste(c, (ox, oy))
    mk = Image.new("L", (W, H), 0)
    mk.paste(m, (ox, oy))
    return cal, mk


def liseré(masque, rayon_ext, flou_px, couleur, force, dir_x=None):
    """Lueur de contour (lumière de bord). dir_x : tableau (W,) pondérant le côté éclairé."""
    ext = ImageChops.subtract(masque.filter(ImageFilter.MaxFilter(rayon_ext)), masque)
    a = arr(ext.filter(ImageFilter.GaussianBlur(flou_px))) / 255
    if dir_x is not None:
        a = a * dir_x[None, :]
    return a * force


# ====================================================================== la bulle dorée et le visage du père qui se désintègre
def disque(cx, cy, r, adouci=0):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    return flou(m, adouci) if adouci else m


def bulle_verre(im, cx, cy, r):
    """Sphère dorée translucide : bord lumineux (Fresnel), voile or saturé, reflets, reflet turquoise de la ville en bas à droite."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.hypot(xx - cx, yy - cy) / r
    dedans = np.clip((1.0 - d) * r / 2.5, 0, 1)
    a = arr(im)
    # lueur extérieure surnaturelle (hors de la sphère seulement)
    ext = np.clip(1 - dedans, 0, 1)
    glow = np.clip(1 - np.maximum(d - 1.0, 0) / 1.5, 0, 1) ** 2.2
    a = screen_arr(a, (255, 160, 20), glow * ext * 0.95)
    glow2 = np.clip(1 - np.maximum(d - 1.0, 0) / 0.42, 0, 1) ** 2
    a = screen_arr(a, (255, 225, 130), glow2 * ext * 0.7)
    # voile d'or saturé dans la sphère : ambre sur les bords, miel lumineux au centre
    centre = np.clip(1 - d, 0, 1)
    c_or = np.array([255, 150, 10], np.float32) * (1 - centre[..., None] ** 0.8) + np.array([255, 214, 96], np.float32) * centre[..., None] ** 0.8
    voile = dedans * 0.82
    a = a * (1 - voile[..., None]) + c_or * voile[..., None]
    # bord (Fresnel)
    fres = dedans * np.clip((d - 0.78) / 0.22, 0, 1) ** 2.0
    a = screen_arr(a, (255, 230, 130), fres * 0.9)
    # reflet turquoise du décor, en bas à droite
    refl = dedans * np.exp(-(((xx - (cx + 0.45 * r)) / (0.55 * r)) ** 2 + ((yy - (cy + 0.74 * r)) / (0.2 * r)) ** 2)) * np.clip((d - 0.4) / 0.4, 0, 1)
    a = screen_arr(a, (60, 235, 235), refl * 0.6)
    im = img(a)
    # reflet spéculaire (haut gauche) + petit reflet secondaire
    spec = Image.new("L", (W, H), 0)
    ImageDraw.Draw(spec).ellipse((cx - 0.64 * r, cy - 0.76 * r, cx - 0.2 * r, cy - 0.5 * r), fill=255)
    spec = ImageChops.multiply(flou(spec, 5), disque(cx, cy, r * 0.97))
    a = screen_arr(arr(im), (255, 255, 255), arr(spec) / 255 * 0.9)
    sp2 = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sp2).ellipse((cx + 0.55 * r, cy - 0.5 * r, cx + 0.64 * r, cy - 0.3 * r), fill=255)
    a = screen_arr(a, (255, 255, 235), arr(flou(sp2, 3)) / 255 * 0.6)
    return img(a)


def visage_qui_fond(im, col, masque, bb, cx, cy, larg, graine=5):
    """Pose le visage du père (détouré du rendu) dans la bulle ; il se désintègre vers le haut-droit : transparence
    croissante, blocs qui se détachent et s'envolent en particules d'or."""
    x0, y0, x1, y1 = bb
    echelle = larg / (x1 - x0)
    fw, fh = int((x1 - x0) * echelle), int((y1 - y0) * echelle)
    c = col.crop(bb).resize((fw, fh), Image.LANCZOS)
    m = masque.crop(bb).resize((fw, fh), Image.LANCZOS)
    ca, ma = arr(c), arr(m) / 255
    rnd = np.random.default_rng(graine)
    B = 11  # taille des blocs (px)
    nbx, nby = fw // B + 1, fh // B + 1
    # u : 0 en bas à gauche (intact) -> 1 en haut à droite (dissous)
    bx, by = np.meshgrid(np.arange(nbx) / max(1, nbx - 1), np.arange(nby) / max(1, nby - 1))
    u = np.clip((bx * 0.8 + (1 - by) * 0.4 - 0.28) / 0.85, 0, 1)
    seuil = rnd.random((nby, nbx))
    reste = (u + (seuil - 0.5) * 0.3) < 0.6          # blocs qui restent dans le visage
    alpha_b = np.clip(1.0 - (u - 0.12) / 0.6, 0.22, 1.0)  # transparence croissante
    alpha = np.repeat(np.repeat(np.where(reste, alpha_b, 0.0), B, 0), B, 1)[:fh, :fw]
    # la transparence est lissée par un léger flou pour un fondu doux
    alpha_img = flou(Image.fromarray((alpha * 255).astype(np.uint8)), 3)
    alpha = arr(alpha_img) / 255
    face = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
    face_rgb = img(ca)
    face.paste(face_rgb, (0, 0))
    face.putalpha(img(ma * alpha * 255, "L"))
    # teinte dorée croissante avec la dissolution : le visage rougeoie en s'éteignant
    ox, oy = int(cx - fw / 2), int(cy - fh / 2)
    calque = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    calque.paste(face, (ox, oy))
    im = im.convert("RGBA")
    im.alpha_composite(calque)
    # blocs détachés : petits carrés dorés qui s'échappent vers le haut-droit
    part = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dp = ImageDraw.Draw(part)
    lueur = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(lueur)
    for j in range(nby):
        for i in range(nbx):
            if reste[j, i] or u[j, i] < 0.12:
                continue
            px, py = i * B, j * B
            if px >= fw or py >= fh or ma[min(fh - 1, py + B // 2), min(fw - 1, px + B // 2)] < 0.5:
                continue
            k = rnd.random()
            dist = 40 + 260 * k ** 1.3 * (0.4 + u[j, i])
            ang = math.radians(rnd.uniform(-75, -20))   # vers le haut-droit
            qx = ox + px + math.cos(ang) * dist + rnd.uniform(-10, 10)
            qy = oy + py + math.sin(ang) * dist + rnd.uniform(-10, 10)
            s = max(3, B * (1.0 - 0.75 * k))
            coul = tuple(int(0.35 * v + 0.65 * o) for v, o in zip(ca[min(fh - 1, py + B // 2), min(fw - 1, px + B // 2)], (255, 205, 80)))
            al = int(235 * (1 - k ** 1.4))
            dp.rectangle((qx - s / 2, qy - s / 2, qx + s / 2, qy + s / 2), fill=(*coul, al))
            dl.ellipse((qx - s * 1.4, qy - s * 1.4, qx + s * 1.4, qy + s * 1.4), fill=(255, 190, 50, int(al * 0.45)))
    lueur = lueur.filter(ImageFilter.GaussianBlur(7))
    im.alpha_composite(lueur)
    im.alpha_composite(part)
    return im.convert("RGB")


def etincelles(im, cx, cy, n, graine, rayon_min, rayon_max, couleur=(255, 225, 120), cone=None, taille=(2, 6)):
    rnd = random.Random(graine)
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    for _ in range(n):
        ang = rnd.uniform(0, 2 * math.pi) if not cone else math.radians(rnd.uniform(*cone))
        r = rnd.uniform(rayon_min, rayon_max)
        x, y = cx + math.cos(ang) * r, cy + math.sin(ang) * r
        s = rnd.uniform(*taille)
        al = int(rnd.uniform(110, 255))
        if rnd.random() < 0.35:  # petites étoiles à quatre branches
            d.polygon([(x, y - s * 2.4), (x + s * 0.5, y - s * 0.5), (x + s * 2.4, y), (x + s * 0.5, y + s * 0.5), (x, y + s * 2.4), (x - s * 0.5, y + s * 0.5), (x - s * 2.4, y), (x - s * 0.5, y - s * 0.5)], fill=(*couleur, al))
        else:
            d.ellipse((x - s, y - s, x + s, y + s), fill=(*couleur, al))
    g = c.filter(ImageFilter.GaussianBlur(5))
    base = im.convert("RGBA")
    base.alpha_composite(g)
    base.alpha_composite(c)
    return base.convert("RGB")


# ====================================================================== pomme croquée : morsure (chair crème) + brillance
def pomme_croquee(im, pomme_masque_canvas, cx, cy, rayon):
    """Morsure peinte sur la pomme (même chair crème que la pomme du film), dents marquées, reflet brillant."""
    m = pomme_masque_canvas
    chair = Image.new("RGB", (W, H), (244, 232, 198))
    # forme de la morsure : cercles qui se chevauchent (dents), côté visage (haut-droit de la pomme)
    morsure = Image.new("L", (W, H), 0)
    dm = ImageDraw.Draw(morsure)
    bx, by = cx + 0.46 * rayon, cy - 0.3 * rayon
    for dx, dy, rr in [(0, 0, 0.46), (0.32, -0.34, 0.26), (0.5, 0.08, 0.26), (0.16, 0.42, 0.24), (-0.28, -0.32, 0.22), (0.62, -0.24, 0.2)]:
        dm.ellipse((bx + dx * rayon - rr * rayon, by + dy * rayon - rr * rayon, bx + dx * rayon + rr * rayon, by + dy * rayon + rr * rayon), fill=255)
    morsure = ImageChops.multiply(morsure.filter(ImageFilter.GaussianBlur(1.2)), m)
    # liseré rouge sombre (peau coupée) puis chair claire, cœur plus jaune
    bord = ImageChops.subtract(morsure.filter(ImageFilter.MaxFilter(9)), morsure)
    bord = ImageChops.multiply(bord, m)
    a = arr(im)
    k = (arr(bord) / 255)[..., None]
    a = a * (1 - k) + np.array([120, 14, 14], np.float32) * k
    k2 = (arr(morsure) / 255)[..., None]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ombre = np.clip(((xx - bx) * 0.5 + (yy - by) * 0.7) / (0.7 * rayon), -1, 1) * 0.5 + 0.5
    chair_c = np.array([255, 246, 218], np.float32) * (1 - ombre[..., None]) + np.array([232, 200, 140], np.float32) * ombre[..., None]
    a = a * (1 - k2) + chair_c * k2
    # petits pépins sombres et traces de dents
    im = img(a)
    d = ImageDraw.Draw(im)
    for dx, dy in [(0.08, 0.1), (0.32, 0.22)]:
        px, py = bx + dx * rayon, by + dy * rayon
        d.ellipse((px - 5, py - 8, px + 5, py + 8), fill=(86, 52, 30))
    # reflet brillant en haut à gauche de la pomme
    ref = Image.new("L", (W, H), 0)
    ImageDraw.Draw(ref).ellipse((cx - 0.62 * rayon, cy - 0.68 * rayon, cx - 0.12 * rayon, cy - 0.38 * rayon), fill=255)
    ref = ImageChops.multiply(flou(ref, 6), m)
    a = screen_arr(arr(im), (255, 215, 205), arr(ref) / 255 * 0.65)
    return img(a)


# ====================================================================== assemblage
# Nina (rendu brut) : le centre de la tête est en (≈ 695, 800) du rendu, la pomme en (286, 880)
S_N = 1.05
NINA_CIBLE = (702, 1180)   # centre de la tête dans la miniature
NINA_ANCRE = (695, 800)
POMME_RENDU = (286, 880, 168)  # centre x, y et rayon (px du rendu)
BULLE = (744, 612, 250)        # cx, cy, r
BRISK_ECH = 0.5
BRISK_CIBLE = (300, 600)       # centre de la tête de Brisk (après miroir)
BRISK_ANCRE = (520, 600)


def construire():
    im = fond()
    im = rayons(im, BULLE[0], BULLE[1], 1.0)
    im = L.halo(im, 290, 640, 700, (30, 200, 205), 0.55)  # lueur turquoise derrière Brisk

    # ---------- Brisk (derrière) : rendu brut détouré, miroir (il regarde vers Nina et la bulle), grade froid + lumière d'or côté bulle
    b_col, b_mask = decouper_brisk()
    b_mask = ImageChops.multiply(b_mask, Image.fromarray((np.clip((1840 - np.arange(H)[:, None] * np.ones((1, W))) / 10, 0, 1) * 255).astype(np.uint8)))
    bc, bm = poser(b_col, b_mask, BRISK_ECH, BRISK_CIBLE, BRISK_ANCRE, flip=True)
    xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    ba = arr(bc)
    lum = 0.30 + 0.5 * np.clip((xx - 0.1) / 0.55, 0, 1) ** 1.2   # sombre à gauche (dos), éclairé à droite (face, par la bulle)
    ba = ba * lum[..., None] * np.array([0.85, 1.0, 1.08], np.float32)
    bc = img(ba)
    # ombre/brume pour le reculer
    a = arr(im)
    hm = bm.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(30))
    a = a * (1 - arr(hm)[..., None] / 255 * 0.45)
    im = img(a)
    # contour : turquoise froid à gauche (projecteurs), or (bulle) à droite
    rim_c = liseré(bm, 13, 5, (60, 240, 240), 0.9, np.clip(1.15 - xx[0] * 1.6, 0, 1))
    rim_o = liseré(bm, 13, 6, (255, 200, 70), 0.95, np.clip((xx[0] - 0.25) * 2.2, 0, 1))
    im = Image.composite(bc, im, bm)
    a = arr(im)
    a = screen_arr(a, (70, 235, 235), rim_c)
    a = screen_arr(a, (255, 195, 60), rim_o)
    im = img(a)

    # ---------- bulle dorée + visage du père
    cx, cy, r = BULLE
    v_col, v_mask, v_bb = decouper_visage()
    v_col, v_mask = corriger_visage(v_col, v_mask, v_bb)
    im = bulle_verre(im, cx, cy, r)
    im = visage_qui_fond(im, v_col, v_mask, v_bb, cx - 4, cy - 2, 300)
    # lumière dorée sur Brisk et le décor
    a = screen_arr(arr(im), (255, 190, 60), np.clip(1 - np.hypot(np.mgrid[0:H, 0:W][1] - cx, np.mgrid[0:H, 0:W][0] - cy) / 780, 0, 1) ** 3 * 0.2)
    im = img(a)

    # ---------- Nina (devant)
    n_col, n_mask = decouper_nina()
    n_col, n_mask = nettoyer_nina(n_col, n_mask)
    nc, nm = poser(n_col, n_mask, S_N, NINA_CIBLE, NINA_ANCRE)
    # étalonnage : lumière dorée venant du haut-droit (bulle), froid turquoise dans l'ombre à gauche
    na = arr(nc)
    yy2 = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    lum_n = 0.62 + 0.52 * np.clip((xx - 0.15) / 0.7, 0, 1) ** 0.9 - 0.12 * np.clip((yy2 - 0.8) / 0.2, 0, 1)
    na = na * lum_n[..., None]
    na = na * (np.array([0.9, 0.98, 1.06], np.float32) * (1 - np.clip(xx, 0, 1))[..., None] + np.array([1.04, 1.0, 0.9], np.float32) * np.clip(xx, 0, 1)[..., None])
    nc = L.etalonner(img(na), contraste=1.16, saturation=1.12)
    # pomme : centre et masque rouge (avant la composition)
    pa = arr(nc)
    rouge = ((pa[..., 0] > 120) & (pa[..., 1] < 70) & (pa[..., 2] < 70)).astype(np.uint8) * 255
    pomme_m = Image.fromarray(rouge).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    pomme_m = ImageChops.multiply(pomme_m, nm)
    pcx = POMME_RENDU[0] * S_N + (NINA_CIBLE[0] - NINA_ANCRE[0] * S_N)
    pcy = POMME_RENDU[1] * S_N + (NINA_CIBLE[1] - NINA_ANCRE[1] * S_N)
    pr = POMME_RENDU[2] * S_N
    pomme_m = ImageChops.multiply(pomme_m, disque(pcx, pcy, pr * 1.5))  # uniquement autour de la pomme
    # la pomme « claque » : rouge vif, non assombrie par l'éclairage
    pk = arr(pomme_m.filter(ImageFilter.GaussianBlur(1.5)))[..., None] / 255
    pa2 = arr(nc)
    vif = np.clip(pa2 * np.array([1.5, 0.95, 0.95], np.float32) + np.array([10, 0, 0], np.float32), 0, 255)
    nc = img(pa2 * (1 - pk) + vif * pk)
    nc = pomme_croquee(nc, pomme_m, pcx, pcy, pr)
    # ombre portée de Nina sur le fond, lueur rouge de la pomme, contre-jour
    ombre = nm.filter(ImageFilter.GaussianBlur(28))
    im = Image.composite(Image.new("RGB", (W, H), (0, 8, 14)), im, ombre.point(lambda v: int(v * 0.55)))
    halo_pomme = L.halo(im, pcx, pcy, 760, (235, 25, 30), 1.0)
    im = Image.composite(halo_pomme, im, ImageChops.subtract(pomme_m.filter(ImageFilter.MaxFilter(121)).filter(ImageFilter.GaussianBlur(60)), pomme_m))
    rim_c = liseré(nm, 17, 6, (60, 240, 240), 0.9, np.clip(0.9 - xx[0] * 1.2, 0, 1))
    rim_o = liseré(nm, 17, 8, (255, 200, 70), 1.0, np.clip((xx[0] - 0.4) * 2.2, 0, 1))
    im = Image.composite(nc, im, nm)
    a = arr(im)
    a = screen_arr(a, (70, 235, 235), rim_c)
    a = screen_arr(a, (255, 195, 60), rim_o)
    # reflet rouge de la pomme sur la joue
    im = img(a)
    cheek = L.halo(im, pcx + 150, pcy + 40, 330, (255, 40, 40), 0.35)
    im = Image.composite(cheek, im, nm)
    return im, nm, (pcx, pcy, pr)


def finitions(im, pomme):
    pcx, pcy, pr = pomme
    # morceaux de pomme / miettes dorées qui jaillissent de la morsure, particules de mémoire
    im = etincelles(im, pcx + 40, pcy - 60, 18, 3, 60, 200, couleur=(255, 70, 60), cone=(-165, -95), taille=(2, 5))
    im = etincelles(im, BULLE[0] + 60, BULLE[1] - 80, 70, 5, 120, 420, couleur=(255, 220, 110), cone=(-170, 10), taille=(1.5, 5.5))
    im = L.particules(im, n=90, couleur=(120, 245, 240), graine=2, zone=(0, 0, W, int(H * 0.85)), taille=(1.5, 4.0), alpha=(60, 170))
    bas = np.clip(1 - 0.42 * np.clip((np.arange(H, dtype=np.float32) - 1480) / 440, 0, 1), 0, 1)[:, None, None]
    im = img(arr(im) * bas)
    im = L.vignette(im, 0.5, 0.6, 0.48)
    im = L.etalonner(im, contraste=1.08, saturation=1.12)
    im = L.bruit_film(im, 4.0)
    return im


def ajouter_texte(im):
    commun = dict(contour=(2, 14, 22), epaisseur_contour=0.1, ombre=(0, 0, 0), espacement=0)
    im, bb2, t2 = L.texte_adapte(im, [TEXTE[1]], 300, 170, remplissage=(255, 255, 255), degrade=((255, 246, 120), (255, 170, 20)), halo_couleur=(255, 190, 20), marge_texte=18, **commun)
    im, bb1, t1 = L.texte_adapte(im, [TEXTE[0]], 150, 170, remplissage=(255, 255, 255), halo_couleur=(235, 20, 30), marge_texte=18, **commun)
    for nom, bb in (("UNE BOUCHÉE,", bb1), ("UN SOUVENIR", bb2)):
        L.verifier_zone(bb, nom)
        print(nom, bb, "taille", t1 if nom.startswith("UNE") else t2)
    return im


if __name__ == "__main__":
    im, nm, pomme = construire()
    im = finitions(im, pomme)
    im = ajouter_texte(im)
    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    mo = L.exporter(im, SORTIE)
    print("miniature ->", SORTIE, f"{mo:.2f} Mo", im.size)
