"""
Miniatures des 4 Shorts « Niveau 99 » (1080×1920) : miniature.jpg = l'émotion, miniature_b.jpg = le mystère ou le danger.
Images brutes : `scripts/sous-verrou.sh miniature niveau99-ep<N> scripts/miniatures/brut/niveau99/<nom>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/niveau99_shorts.py [ep1 …]`.
"""
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

E = (1.1, 1.22, 1.12)
# short : [(image brute, sortie, phrase, lignes, y, taille, couleur, recadrage)]
M = {
    "ep1": [
        ("ep1-pleure", "miniature.jpg", "IL A PLEURÉ", ["IL A", "PLEURÉ"], 1330, 230, JAUNE, (0.55, 0.52, 1.28)),
        ("ep1-porte", "miniature_b.jpg", "61 CONTRE 99", ["61", "CONTRE 99"], 1330, 200, BLANC, None),
    ],
    "ep2": [
        ("ep2-main", "miniature_b.jpg", "LÂCHE PAS", ["LÂCHE", "PAS"], 1330, 230, JAUNE, None),
        ("ep2-neuf", "miniature.jpg", "J'SUIS QUE 9", ["J'SUIS", "QUE 9"], 1330, 220, BLANC, None),
    ],
    "ep3": [
        ("ep3-mere", "miniature.jpg", "C'EST MA MÈRE ?", ["C'EST", "MA MÈRE ?"], 1330, 190, JAUNE, None),
        ("ep3-photo", "miniature_b.jpg", "C'EST QUI, LUI ?", ["C'EST QUI,", "LUI ?"], 1330, 190, BLANC, None),
    ],
    "ep4": [
        ("ep4-bouge", "miniature_b.jpg", "IL BOUGE PAS", ["IL BOUGE", "PAS"], 1330, 210, BLANC, None),
        ("ep4-poing", "miniature.jpg", "J'PEUX PAS FRAPPER", ["J'PEUX PAS", "FRAPPER"], 1330, 180, JAUNE, None),
    ],
}

for ep in sys.argv[1:] or list(M):
    os.makedirs(f"output/video_S_niveau99_{ep}", exist_ok=True)
    for brut, sortie, phrase, lignes, y, taille, couleur, cadre in M[ep]:
        fabriquer(f"histoires/sorties/niveau99-{ep}/miniature-brut-{brut}.png", f"output/video_S_niveau99_{ep}/{sortie}", phrase, y=y, taille=taille, couleur=couleur, coupe=lignes, recadrage=cadre, etal=E)
