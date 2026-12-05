"""
Miniature lot 10 · VIDEO_B_REGLE2 (récit `regle-photo`) — « PAPA A DISPARU ».
100 % local : rendus 3D bruts du moteur (monde conte/photo) + Pillow/numpy. Régénération (toujours sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-photo scripts/miniatures/lot10_photo_<nom>.json
  pour <nom> dans : famille (la photo de famille « été » : la mère et l'enfant, personne d'autre, t = 20 s),
                    pere    (Étienne en gros plan, fond vert incrustable, t = 30 s).
  python3 scripts/miniatures/lot10_photo.py
Sortie : videos/lot10/VIDEO_B_REGLE2/miniature.jpg (1080×1920).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, "scripts")
sys.path.insert(0, "scripts/miniatures")
import miniature_lib as L
from outils import arr, img, m01, flou, screen, cle_vert, calque, poser, rampe, xx, yy

BRUT = Path("histoires/sorties/regle-photo")
SORTIE = Path("videos/lot10/VIDEO_B_REGLE2/miniature.jpg")
W, H = L.W, L.H
assert "PAPA A DISPARU" == " ".join(["PAPA", "A DISPARU"])

JAUNE = (255, 214, 60)
CYAN = (30, 230, 255)
VIOLET = (140, 40, 255)

# ------------------------------------------------------------ 1. fond : violet électrique profond, lueur cyan
t_ = yy / H
fond = rampe(t_, [(0.0, (14, 4, 40)), (0.35, (44, 10, 96)), (0.7, (28, 8, 70)), (1.0, (8, 3, 26))])
fond = screen(fond, VIOLET, np.clip(1 - np.hypot((xx - 300) / 700, (yy - 1050) / 800), 0, 1) ** 1.6 * 0.55)
fond = screen(fond, CYAN, np.clip(1 - np.hypot((xx - 900) / 480, (yy - 1000) / 700), 0, 1) ** 1.8 * 0.55)
base = img(fond)

# ------------------------------------------------------------ 2. le père (rendu 3D incrusté), à droite, dans l'ombre
pere = L.charger(BRUT / "miniature-brut-pere.png")
rgb, al = cle_vert(pere)
al[:760, :] = 0  # un bloc rose du décor flotte en haut du brut : seul le père (têtes et épaules) est gardé
SP, PXc, PYt = 0.78, 722, 800  # échelle, centre x de la tête, haut des cheveux
oxp, oyp = PXc - 540 * SP, PYt - 855 * SP
sil_p = img(al * 255).convert("L")
yc_ = oyp + np.arange(H, dtype=np.float32)[:, None] * SP
al = al * np.clip((1590 - yc_) / 170.0, 0, 1)
xc_ = oxp + np.arange(W, dtype=np.float32)[None, :] * SP
al = al * np.clip((1030 - xc_) / 60.0, 0, 1)  # épaule : fondue avant le bord droit
# étalonnage « seul, à part » : froid, désaturé, sombre, rim cyan à gauche (côté photo)
lum = rgb.mean(axis=2, keepdims=True)
rgb = (rgb * 0.78 + lum * 0.22) * np.array([0.92, 0.88, 1.1], np.float32) * 1.1
rgb = 255 * (np.clip(rgb, 0, 255) / 255) ** 0.85
cal_p = calque(rgb, al)
sil_r = img(al * 255).convert("L").resize((int(W * SP), int(H * SP)), Image.LANCZOS)
ombre = Image.new("L", (W, H), 0)
ombre.paste(sil_r, (int(oxp) + 14, int(oyp) + 10))
base = img(arr(base) * (1 - m01(flou(ombre, 24))[..., None] * 0.7))
base = poser(base, cal_p, SP, oxp, oyp)
sil_big = Image.new("L", (W, H), 0)
sil_big.paste(sil_r, (int(oxp), int(oyp)))
m = m01(sil_big)
rimg = np.clip(m - np.roll(m, 12, axis=1), 0, 1)  # bord gauche éclairé
b = screen(arr(base), CYAN, m01(flou(img(rimg * 255).convert("L"), 3)) * 1.3)
base = img(b)

# ------------------------------------------------------------ 3. la photo de famille (rendu 3D), au premier plan, tenue vers la caméra
fam = L.charger(BRUT / "miniature-brut-famille.png")
pola = fam.crop((22, 262, 1058, 1632))  # le polaroïd « été » entier : cadre blanc, plage, mère et enfant
PW = 468
pola = pola.resize((PW, int(pola.size[1] * PW / pola.size[0])), Image.LANCZOS)
ph = pola.size[1]
# la place vide : à gauche de la mère, la silhouette effacée de celui qui manque (père), contour cyan en pointillés
dr = ImageDraw.Draw(pola, "RGBA")
sx, sy = int(PW * 0.11), int(ph * 0.34)  # coin haut-gauche de la silhouette dans la photo
sw, sh = int(PW * 0.20), int(ph * 0.50)
forme = [  # tête + corps simplifiés, style bloc
    (sx + sw * 0.25, sy, sx + sw * 0.75, sy + sh * 0.2),  # tête
    (sx, sy + sh * 0.19, sx + sw, sy + sh * 0.64),  # torse
    (sx + sw * 0.1, sy + sh * 0.64, sx + sw * 0.9, sy + sh),  # jambes
]
masque_f = Image.new("L", pola.size, 0)
mf = ImageDraw.Draw(masque_f)
for f in forme:
    mf.rectangle(f, fill=255)
fond_vide = Image.new("RGBA", pola.size, (255, 244, 220, 0))
fv = np.zeros((ph, PW, 4), np.uint8)
fv[..., :3] = (255, 246, 226)
fv[..., 3] = (m01(masque_f) * 215).astype(np.uint8)  # sable « effacé »
pola = Image.alpha_composite(pola.convert("RGBA"), Image.fromarray(fv, "RGBA"))
# contour pointillé cyan
bord = m01(masque_f) - m01(masque_f.filter(ImageFilter.MinFilter(13)))
yy_p, xx_p = np.mgrid[0:ph, 0:PW]
pts = ((xx_p // 12 + yy_p // 12) % 2 == 0)
ov = np.zeros((ph, PW, 4), np.uint8)
ov[..., 0], ov[..., 1], ov[..., 2] = CYAN
ov[..., 3] = (np.clip(bord, 0, 1) * pts * 255).astype(np.uint8)
pola = Image.alpha_composite(pola, Image.fromarray(ov, "RGBA"))
# cadre : léger liseré sombre + ombre portée, rotation
cadre = Image.new("RGBA", (PW + 12, ph + 12), (0, 0, 0, 0))
ImageDraw.Draw(cadre).rectangle((0, 0, PW + 11, ph + 11), fill=(30, 20, 40, 255))
cadre.alpha_composite(pola, (6, 6))
ROT = -4.0
cadre_r = cadre.rotate(-ROT, resample=Image.BICUBIC, expand=True)
CX, CY = 352, 1195
pos = (CX - cadre_r.size[0] // 2, CY - cadre_r.size[1] // 2)
ombre_c = Image.new("L", (W, H), 0)
ombre_c.paste(cadre_r.split()[3], (pos[0] + 26, pos[1] + 30))
base = img(arr(base) * (1 - m01(flou(ombre_c, 28))[..., None] * 0.75))
# halo chaud autour de la photo
b = screen(arr(base), JAUNE, np.clip(1 - np.hypot((xx - CX) / 520, (yy - CY) / 640), 0, 1) ** 2.2 * 0.5)
base = img(b)
b2 = base.convert("RGBA")
b2.alpha_composite(cadre_r, pos)
base = b2.convert("RGB")

# ------------------------------------------------------------ 4. ambiance : particules, vignette, grain
base = L.particules(base, n=90, couleur=(160, 240, 255), graine=11, zone=(0, 0, W, 1600), taille=(1.5, 4.5), alpha=(70, 200))
base = L.vignette(base, force=0.5, rayon=0.58, cy=0.5)
base = L.etalonner(base, contraste=1.1, saturation=1.12)

# ------------------------------------------------------------ 5. texte : PAPA / A DISPARU
base, bb1, t1 = L.texte_adapte(base, ["PAPA"], 235, 330, marge_texte=6, remplissage=(255, 255, 255), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(40, 200, 255))
base, bb2, t2 = L.texte_adapte(base, ["A DISPARU"], 490, 330, marge_texte=6, degrade=(JAUNE, (255, 150, 30)), contour=(0, 0, 0), epaisseur_contour=0.1, halo_couleur=(150, 50, 255))
for nom, bb, t in (("PAPA", bb1, t1), ("A DISPARU", bb2, t2)):
    L.verifier_zone(bb, nom)
    print(nom, bb, "taille", t)

base = L.bruit_film(base, force=4.0)
SORTIE.parent.mkdir(parents=True, exist_ok=True)
mo = L.exporter(base, SORTIE)
print("miniature ->", SORTIE, f"{mo:.2f} Mo", Image.open(SORTIE).size)
