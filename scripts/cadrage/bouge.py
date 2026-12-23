"""Mouvement des ouvertures sur un croquis à 2 images (0,0 et 0,5 s), avant tout rendu : python3 scripts/cadrage/bouge.py <croquis.jpg> (croquis.ts <id> 0,0.5 <f> 2 270). Même mesure que scripts/lots/ouverture.py."""
import sys
import numpy as np
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert("L"); w = im.width // 2; A = [np.asarray(im.crop((k * w, 0, k * w + w, im.height)).resize((216, 384))).astype(int) for k in (0, 1)]
    m = np.ones((384, 216), bool); m[:92] = False; m[238:296] = False; m[:, :4] = m[:, -4:] = False
    d = np.abs(A[1] - A[0])[m]; print(f, f"{(d > 14).mean():.0%} de l'image a changé (55 % voulus)")
