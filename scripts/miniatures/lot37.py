"""
Miniatures du lot 37 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot37.py [chat|fenetre|garantie]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def chat():
    fabriquer(f"{S}/chat-cravate/miniature-brut-1.png", "output/video_A_chat/miniature.jpg", "IL VA OÙ ?", y=400, taille=230, couleur=JAUNE,
              recadrage=(0.52, 0.56, 1.12), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.14, 1.12))
    fabriquer(f"{S}/chat-cravate/miniature-brut-2.png", "output/video_A_chat/miniature_b.jpg", "MON CHAT GAGNE", y=375, taille=200, couleur=BLANC,
              coupe=["MON CHAT", "GAGNE"], recadrage=(0.5, 0.46, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.14))


def fenetre():
    fabriquer(f"{S}/regle-fenetre/miniature-brut-1.png", "output/video_B_regle_22/miniature.jpg", "REGARDE PAS DEHORS", y=400, taille=190, couleur=JAUNE,
              coupe=["REGARDE", "PAS DEHORS"], recadrage=(0.47, 0.54, 1.12), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.14, 1.12))
    fabriquer(f"{S}/regle-fenetre/miniature-brut-2.png", "output/video_B_regle_22/miniature_b.jpg", "MAMIE T'ATTEND", y=430, taille=190, couleur=BLANC,
              coupe=["MAMIE", "T'ATTEND"], recadrage=(0.46, 0.45, 1.4), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.12))


def garantie():
    fabriquer(f"{S}/humour-garantie/miniature-brut-1.png", "output/video_C_garantie/miniature.jpg", "RENDU AU MAGASIN", y=395, taille=200, couleur=JAUNE,
              coupe=["RENDU AU", "MAGASIN"], recadrage=(0.47, 0.6, 1.12), vignette=(0.25, 0.75, 0.6), etal=(1.12, 1.14, 1.0))
    fabriquer(f"{S}/humour-garantie/miniature-brut-2.png", "output/video_C_garantie/miniature_b.jpg", "MON REMPLAÇANT", y=400, taille=200, couleur=BLANC,
              coupe=["MON", "REMPLAÇANT"], recadrage=(0.5, 0.6, 1.1), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.0))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["chat", "fenetre", "garantie"]:
        globals()[nom]()
