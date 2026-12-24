"""
Miniatures du lot 43 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot43.py [coiffeur|floue|marche] [1|2]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def coiffeur(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/coiffeur-papi/miniature-brut-1.png", "output/video_A_coiffeur/miniature.jpg", "IL EST CHAUVE !", y=420, taille=190, couleur=BLANC,
                  coupe=["IL EST", "CHAUVE !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.1, 1.14, 1.02))
    if 2 in quoi:
        fabriquer(f"{S}/coiffeur-papi/miniature-brut-2.png", "output/video_A_coiffeur/miniature_b.jpg", "J'AI TOUT VU", y=430, taille=190, couleur=JAUNE,
                  coupe=["J'AI", "TOUT VU"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.2, 1.02))


def floue(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/regle-floue/miniature-brut-1.png", "output/video_B_regle_28/miniature.jpg", "MAMAN EST FLOUE", y=1360, taille=165, couleur=BLANC,
                  coupe=["MAMAN EST", "FLOUE"], recadrage=(0.52, 0.47, 1.05), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.12, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/regle-floue/miniature-brut-2.png", "output/video_B_regle_28/miniature_b.jpg", "REGARDE L'OMBRE", y=1375, taille=160, couleur=JAUNE,
                  coupe=["REGARDE", "L'OMBRE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.2, 0.98))


def negocie(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/humour-negocie/miniature-brut-1.png", "output/video_C_negocie/miniature.jpg", "J'AI PAYÉ !", y=365, taille=185, couleur=BLANC,
                  coupe=["J'AI PAYÉ !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.12, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/humour-negocie/miniature-brut-2.png", "output/video_C_negocie/miniature_b.jpg", "ELLE A TOUT PRIS", y=405, taille=165, couleur=JAUNE,
                  coupe=["ELLE A", "TOUT PRIS"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.12, 1.0))


if __name__ == "__main__":
    TOUT = {"coiffeur": coiffeur, "floue": floue, "negocie": negocie}
    n = tuple(int(x) for x in sys.argv[1:] if x.isdigit()) or (1, 2)
    for v in [x for x in sys.argv[1:] if not x.isdigit()] or TOUT:
        TOUT[v](n)
