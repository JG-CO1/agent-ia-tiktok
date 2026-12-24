"""
Miniatures du lot 40 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot40.py [mur|mer|objets]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def mur():
    fabriquer(f"{S}/mur-ballon/miniature-brut-1.png", "output/video_A_mur/miniature.jpg", "C'EST QUI ?", y=345, taille=170, couleur=JAUNE,
              recadrage=(0.5, 0.52, 1.0), vignette=(0.2, 0.75, 0.6), etal=(1.12, 1.16, 1.14))
    fabriquer(f"{S}/mur-ballon/miniature-brut-2.png", "output/video_A_mur/miniature_b.jpg", "Y'A PERSONNE…", y=420, taille=190, couleur=BLANC,
              coupe=["Y'A", "PERSONNE…"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.55), etal=(1.12, 1.16, 1.14))


def objets():
    fabriquer(f"{S}/humour-objets/miniature-brut-1.png", "output/video_C_objets/miniature.jpg", "ENCORE TOI ?!", y=430, taille=190, couleur=BLANC,
              coupe=["ENCORE", "TOI ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.6), etal=(1.12, 1.16, 1.16))
    fabriquer(f"{S}/humour-objets/miniature-brut-2.png", "output/video_C_objets/miniature_b.jpg", "C'EST UN PIÈGE", y=400, taille=180, couleur=JAUNE,
              coupe=["C'EST UN", "PIÈGE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.6), etal=(1.12, 1.18, 1.24))


def mer():
    fabriquer(f"{S}/regle-mer/miniature-brut-1.png", "output/video_B_regle_25/miniature.jpg", "ELLE A SONNÉ", y=385, taille=170, couleur=JAUNE,
              coupe=["ELLE", "A SONNÉ"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.18, 1.16))
    fabriquer(f"{S}/regle-mer/miniature-brut-2.png", "output/video_B_regle_25/miniature_b.jpg", "QUI ARRIVE ?", y=400, taille=200, couleur=BLANC,
              coupe=["QUI", "ARRIVE ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.14, 1.2, 1.14))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["mur", "mer", "objets"]:
        globals()[nom]()
