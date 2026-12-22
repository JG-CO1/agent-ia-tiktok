"""
Miniatures du lot 33 (22 décembre 2026) — UNE miniature 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot33.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402,F401

S = "histoires/sorties"
O = "output"


def a() -> None:
    # Jade, bouche ouverte, regarde sur la glace deux lignes lumineuses que personne ne devrait tracer ; Lou et la chaise non montrées.
    fabriquer(f"{S}/patinoire-trace/miniature-brut-1.png", f"{O}/video_A_patinoire/miniature.jpg",
              "QUI ME SUIT ?", y=1335, taille=230, couleur=JAUNE, coupe=["QUI ME", "SUIT ?"],
              recadrage=(0.52, 0.5, 1.0), vignette=(0.25, 0.75, 0.45), etal=(1.15, 1.35, 1.12))


def b() -> None:
    # Sacha en larmes derrière sa chaise marron ; sous la peinture éclatée, du bleu (la révélation n'est pas expliquée).
    fabriquer(f"{S}/regle-chaise/miniature-brut-1.png", f"{O}/video_B_regle_18/miniature.jpg",
              "ELLE EST PRISE", y=415, taille=160, couleur=JAUNE, coupe=["ELLE EST", "PRISE"],
              recadrage=(0.5, 0.476, 1.05), vignette=(0.3, 0.7, 0.5), etal=(1.12, 1.25, 1.0))


def c() -> None:
    # Norbert en pyjama, yeux exorbités, sa tartine à la main, deux micros tendus ; Jacky le commentateur hurle derrière lui.
    fabriquer(f"{S}/humour-commentateurs/miniature-brut-1.png", f"{O}/video_C_commentateurs/miniature.jpg",
              "TOUTE MA VIE", y=412, taille=168, couleur=JAUNE, coupe=["TOUTE", "MA VIE"],
              recadrage=(0.5, 0.476, 1.05), vignette=(0.3, 0.7, 0.5), etal=(1.12, 1.25, 1.0))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
