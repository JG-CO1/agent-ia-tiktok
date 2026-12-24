"""
Miniatures du lot 44 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot44.py [radio|retourne|gps] [1|2]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def radio(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/radio-messages/miniature-brut-1.png", "output/video_A_radio/miniature.jpg", "ELLE A TOUT LU", y=390, taille=170, couleur=JAUNE,
                  coupe=["ELLE A", "TOUT LU"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.04))
    if 2 in quoi:
        fabriquer(f"{S}/radio-messages/miniature-brut-2.png", "output/video_A_radio/miniature_b.jpg", "312 MESSAGES", y=390, taille=170, couleur=BLANC,
                  coupe=["312", "MESSAGES"], recadrage=(0.5, 0.455, 1.1), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 0.98))


def retourne(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/regle-retourne/miniature-brut-1.png", "output/video_B_regle_29/miniature.jpg", "C'EST LA MÊME !", y=1365, taille=165, couleur=JAUNE,
                  coupe=["C'EST LA", "MÊME !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/regle-retourne/miniature-brut-2.png", "output/video_B_regle_29/miniature_b.jpg", "ELLE EST RESTÉE", y=410, taille=175, couleur=BLANC,
                  coupe=["ELLE EST", "RESTÉE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))


def gps(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/humour-gps/miniature-brut-1.png", "output/video_C_gps/miniature.jpg", "DEMI- TOUR !", y=380, taille=185, couleur=JAUNE,
                  coupe=["DEMI-", "TOUR !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/humour-gps/miniature-brut-2.png", "output/video_C_gps/miniature_b.jpg", "C'ÉTAIT ELLE !", y=390, taille=185, couleur=BLANC,
                  coupe=["C'ÉTAIT", "ELLE !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))


TOUT = {"radio": radio, "retourne": retourne, "gps": gps}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)
