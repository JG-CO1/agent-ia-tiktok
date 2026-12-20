"""
Miniatures du lot 31 (20 décembre 2026) — UNE miniature par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot31.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def a() -> None:
    # La narratrice, une larme, la main contre l'écorce du chêne marqué d'une croix ; texte sur le corps (bande calme).
    fabriquer(f"{S}/foret-chene/miniature-brut-1.png", f"{O}/video_A_foret/miniature.jpg",
              "INTERDIT DE PARLER", y=1380, taille=190, couleur=JAUNE, coupe=["INTERDIT", "DE PARLER"],
              vignette=(0.35, 0.7, 0.5), etal=(1.2, 1.4, 1.1))


def b() -> None:
    # Le narrateur, bouche ouverte, à la fenêtre : derrière lui, la maison lilas d'en face s'est levée sur ses pieds.
    fabriquer(f"{S}/regle-maisons/miniature-brut-1.png", f"{O}/video_B_regle_16/miniature.jpg",
              "MA MAISON MARCHE", y=1320, taille=200, couleur=JAUNE, coupe=["MA MAISON", "MARCHE"],
              vignette=(0.3, 0.7, 0.5), etal=(1.15, 1.3, 1.05))


def c() -> None:
    # L'inspectrice abat le tampon géant au-dessus de Lucien accroupi sur la chaise jaune ; texte sur la façade jaune (bande calme).
    fabriquer(f"{S}/humour-permis-assis/miniature-brut-1.png", f"{O}/video_C_permis_de_s_asseoir/miniature.jpg",
              "NON CONFORME", y=480, taille=210, couleur=BLANC, coupe=["NON", "CONFORME"],
              vignette=(0.3, 0.7, 0.55), etal=(1.15, 1.3, 1.0))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
