"""planche.py <dossier> <sortie.jpg> <colonnes> <largeur> [n,n…] : planche contact légendée des images d'un dossier."""
import sys, glob, os
from PIL import Image, ImageDraw
d, s, c, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); q = sys.argv[5].split(",") if len(sys.argv) > 5 else None
F = sorted((f for f in glob.glob(d + "/*.[jp][pn]g")), key=lambda f: int("".join(filter(str.isdigit, os.path.basename(f))) or 0))
if q: F = [f for f in F if "".join(filter(str.isdigit, os.path.basename(f))).lstrip("0") in q]
h = w * 9 // 16; P = Image.new("RGB", (c * w, -(-len(F) // c) * h))
for i, f in enumerate(F):
    im = Image.open(f).convert("RGB").resize((w, h)); D = ImageDraw.Draw(im); t = os.path.basename(f)[:-4]; D.rectangle((0, 0, 9 * len(t) + 6, 16), fill="black"); D.text((3, 2), t, fill="yellow"); P.paste(im, (i % c * w, i // c * h))
P.save(s, quality=86)
