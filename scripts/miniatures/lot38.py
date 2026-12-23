"""
Miniatures du lot 38 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot38.py [cabine|pull|compliments]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def cabine():
    fabriquer(f"{S}/cabine-jumeau/miniature-brut-1.png", "output/video_A_cabine/miniature.jpg", "J'ÉTAIS TOUT SEUL", y=375, taille=190, couleur=JAUNE,
              coupe=["J'ÉTAIS", "TOUT SEUL"], recadrage=(0.5, 0.42, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.14, 1.06))
    fabriquer(f"{S}/cabine-jumeau/miniature-brut-2.png", "output/video_A_cabine/miniature_b.jpg", "DERRIÈRE MOI ?", y=375, taille=190, couleur=BLANC,
              coupe=["DERRIÈRE", "MOI ?"], recadrage=(0.5, 0.42, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.14, 1.06))


def pull():
    fabriquer(f"{S}/regle-pull/miniature-brut-1.png", "output/video_B_regle_23/miniature.jpg", "IL ME SERRE", y=345, taille=230, couleur=JAUNE,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.16, 1.16))
    fabriquer(f"{S}/regle-pull/miniature-brut-2.png", "output/video_B_regle_23/miniature_b.jpg", "VENDU. IL REVIENT", y=400, taille=200, couleur=BLANC,
              coupe=["VENDU.", "IL REVIENT"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.14))


def compliments():
    fabriquer(f"{S}/humour-compliments/miniature-brut-1.png", "output/video_C_compliments/miniature.jpg", "BEAUX CHEVEUX !", y=375, taille=160, couleur=JAUNE,
              coupe=["BEAUX", "CHEVEUX !"], recadrage=(0.52, 0.42, 1.08), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.14, 1.0))
    fabriquer(f"{S}/humour-compliments/miniature-brut-2.png", "output/video_C_compliments/miniature_b.jpg", "PAYÉE EN PAIN", y=375, taille=200, couleur=BLANC,
              coupe=["PAYÉE", "EN PAIN"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.14, 1.0))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["cabine", "pull", "compliments"]:
        globals()[nom]()
