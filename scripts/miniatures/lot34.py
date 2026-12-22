"""
Miniatures du lot 34 (22 décembre 2026) — UNE miniature 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot34.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402,F401

S = "histoires/sorties"
O = "output"


def a() -> None:
    # Malo, le visage éclairé de rouge par une lumière hors champ ; derrière lui, le phare est éteint. Yanis non montré.
    fabriquer(f"{S}/phare-dix-secondes/miniature-brut-1.png", f"{O}/video_A_phare/miniature.jpg",
              "ÉTEINS TOUT !", y=400, taille=230, couleur=JAUNE, coupe=["ÉTEINS", "TOUT !"],
              recadrage=(0.5, 0.5, 1.0), vignette=(0.35, 0.6, 0.4), etal=(1.25, 1.35, 1.12))


def b() -> None:
    # Nina, éclairée par en dessous, regarde la lumière qui filtre entre les lattes du plancher ; Tom non montré.
    fabriquer(f"{S}/regle-rires/miniature-brut-1.png", f"{O}/video_B_regle_19/miniature.jpg",
              "QUI RIT ENCORE ?", y=400, taille=230, couleur=JAUNE, coupe=["QUI RIT", "ENCORE ?"],
              recadrage=(0.5, 0.55, 1.12), vignette=(0.45, 0.65, 0.3), etal=(1.12, 1.08, 1.08))


def c() -> None:
    # Margot hurle, yeux injectés, pendant que la maison violette part en fumée ; bulle « … ».
    fabriquer(f"{S}/humour-phrases/miniature-brut-1.png", f"{O}/video_C_phrases/miniature.jpg",
              "FINIS TA PHRASE !", y=1325, taille=230, couleur=JAUNE, coupe=["FINIS TA", "PHRASE !"],
              recadrage=(0.511, 0.514, 1.12), vignette=(0.25, 0.7, 0.35), etal=(1.15, 1.35, 1.12))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
