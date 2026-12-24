"""
Miniatures du lot 41 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot41.py [planetarium|telephone|soustitres]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def planetarium(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/planetarium-mamie/miniature-brut-1.png", "output/video_A_planetarium/miniature.jpg", "ELLE DÉVISSE LE CIEL", y=375, taille=150, couleur=BLANC,
                  coupe=["ELLE DÉVISSE", "LE CIEL"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.55), etal=(1.1, 1.14, 1.05))
    if 2 in quoi:
        fabriquer(f"{S}/planetarium-mamie/miniature-brut-2.png", "output/video_A_planetarium/miniature_b.jpg", "TOUT S'EST ÉTEINT", y=1290, taille=180, couleur=JAUNE,
                  coupe=["TOUT S'EST", "ÉTEINT"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.5), etal=(1.12, 1.2, 1.35))


def telephone(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/regle-telephone/miniature-brut-1.png", "output/video_B_regle_26/miniature.jpg", "DEPUIS 11 ANS", y=430, taille=215, couleur=BLANC,
                  coupe=["DEPUIS", "11 ANS"], recadrage=(0.55, 0.56, 1.14), vignette=(0.25, 0.75, 0.62), etal=(1.12, 1.16, 1.05))
    if 2 in quoi:
        fabriquer(f"{S}/regle-telephone/miniature-brut-2.png", "output/video_B_regle_26/miniature_b.jpg", "QUI RÉPOND ?", y=400, taille=220, couleur=JAUNE,
                  coupe=["QUI", "RÉPOND ?"], recadrage=(0.46, 0.5, 1.0), vignette=(0.1, 0.9, 0.4), etal=(1.12, 1.16, 1.1))


def soustitres(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/humour-soustitres/miniature-brut-1.png", "output/video_C_soustitres/miniature.jpg", "JE VAIS BIEN !", y=420, taille=205, couleur=BLANC,
                  coupe=["JE VAIS", "BIEN !"], recadrage=(0.5, 0.52, 1.06), vignette=(0.2, 0.75, 0.45), etal=(1.1, 1.14, 1.05))
    if 2 in quoi:
        fabriquer(f"{S}/humour-soustitres/miniature-brut-2.png", "output/video_C_soustitres/miniature_b.jpg", "LE CHAT AVOUE", y=420, taille=215, couleur=JAUNE,
                  coupe=["LE CHAT", "AVOUE"], recadrage=(0.5, 0.54, 1.06), vignette=(0.2, 0.75, 0.5), etal=(1.1, 1.14, 1.05))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["planetarium", "telephone", "soustitres"]:
        globals()[nom]()
