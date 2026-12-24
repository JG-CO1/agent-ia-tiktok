"""
Miniatures du lot 40 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot40.py [mur|mer|objets]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def mer():
    fabriquer(f"{S}/regle-mer/miniature-brut-1.png", "output/video_B_regle_25/miniature.jpg", "ELLE A SONNÉ", y=385, taille=170, couleur=JAUNE,
              coupe=["ELLE", "A SONNÉ"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.16, 1.04))
    fabriquer(f"{S}/regle-mer/miniature-brut-2.png", "output/video_B_regle_25/miniature_b.jpg", "QUI ARRIVE ?", y=400, taille=200, couleur=BLANC,
              coupe=["QUI", "ARRIVE ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.14, 1.18, 1.0))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["mur", "mer", "objets"]:
        globals()[nom]()
