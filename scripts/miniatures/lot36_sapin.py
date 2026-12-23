"""
Miniatures de l'humour du lot 36 (humour-sapin) — deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature humour-sapin histoires/sorties/humour-sapin/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot36_sapin.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

D, S = "histoires/sorties/humour-sapin", "output/video_C_sapin"

if __name__ == "__main__":
    # 1 : Kenza exaspérée, l'étoile sur la tête. 2 : Kenza furieuse, le chat perché sur elle.
    fabriquer(f"{D}/miniature-brut-1.png", f"{S}/miniature.jpg", "SAPIN HUMAIN", y=345, taille=215, couleur=JAUNE,
              recadrage=(0.53, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.08, 0.98, 1.24))
    fabriquer(f"{D}/miniature-brut-2.png", f"{S}/miniature_b.jpg", "DESCENDS !", y=360, taille=205, couleur=BLANC,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.08, 0.98, 1.24))
