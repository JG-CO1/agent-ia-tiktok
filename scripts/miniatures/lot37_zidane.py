"""
Miniatures de la longue Zinédine Zidane (sportif-zidane) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920 (parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature sportif-zidane scripts/miniatures/brut/zidane/<points|vestiaire|points-v|vestiaire-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot37_zidane.py` (ne compose que les images brutes déjà là).
"""
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/sportif-zidane", "videos/lot37/VIDEO_LONGUE_ZIDANE"
B = lambda n: f"{D}/miniature-brut-{n}.png"  # noqa: E731

if __name__ == "__main__":
    # 1 : assis, mort de rire, ses deux « points faibles » (la tête et le pied gauche) cerclés de lumière. 2 : à genoux, il frotte le vestiaire, de la mousse sur le nez.
    if os.path.exists(B("points")):
        fabriquer_large(B("points"), f"{S}/miniature.jpg", "2 POINTS FAIBLES", x=640, y=84, taille=135, couleur=JAUNE, etal=(1.06, 1.08, 1.0))
    if os.path.exists(B("vestiaire")):
        fabriquer_large(B("vestiaire"), f"{S}/miniature_b.jpg", "IL LAVE LE VESTIAIRE", x=640, y=92, taille=125, couleur=BLANC, etal=(1.08, 1.12, 1.0))
    if os.path.exists(B("points-v")):
        fabriquer(B("points-v"), f"{S}/miniature_verticale.jpg", "2 POINTS FAIBLES", y=420, taille=210, couleur=JAUNE, coupe=["2 POINTS", "FAIBLES"], etal=(1.06, 1.08, 1.0))
    if os.path.exists(B("vestiaire-v")):
        fabriquer(B("vestiaire-v"), f"{S}/miniature_verticale_b.jpg", "IL LAVE LE VESTIAIRE", y=420, taille=190, couleur=BLANC, coupe=["IL LAVE", "LE VESTIAIRE"], etal=(1.08, 1.12, 1.0))
