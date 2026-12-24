"""
Miniatures du lot 44 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot44.py [retourne] [1|2]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def retourne(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/regle-retourne/miniature-brut-1.png", "output/video_B_regle_29/miniature.jpg", "C'EST LA MÊME !", y=1365, taille=165, couleur=JAUNE,
                  coupe=["C'EST LA", "MÊME !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/regle-retourne/miniature-brut-2.png", "output/video_B_regle_29/miniature_b.jpg", "ELLE EST RESTÉE", y=410, taille=175, couleur=BLANC,
                  coupe=["ELLE EST", "RESTÉE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))


TOUT = {"retourne": retourne}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)
