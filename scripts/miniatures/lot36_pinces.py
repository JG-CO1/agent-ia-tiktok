"""
Miniatures de « Gaston » (pinces-gaston) — deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature pinces-gaston histoires/sorties/pinces-gaston/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot36_pinces.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

D, O = "histoires/sorties/pinces-gaston", "output/video_A_pinces"

if __name__ == "__main__":
    # 1 : Malo derrière la vitre, la pince ouverte au-dessus de lui. 2 : Gaston, l'éléphant à une oreille, tendu vers nous.
    fabriquer(f"{D}/miniature-brut-1.png", f"{O}/miniature.jpg", "SORS DE LÀ !", y=345, taille=235, couleur=JAUNE,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.1, 1.14, 1.06))
    fabriquer(f"{D}/miniature-brut-2.png", f"{O}/miniature_b.jpg", "VENDU 2 €", y=345, taille=220, couleur=BLANC,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.1, 1.16, 1.12))
