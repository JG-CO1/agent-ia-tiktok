"""
Miniatures du lot 30 (19 décembre 2026) — UNE miniature par vidéo (consigne de Gabriel), règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-<n>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot30.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def a() -> None:
    # Lina, les yeux embués, le museau du chien noir contre elle (scène 6) ; le texte reprend le panneau de l'accroche, sans la médaille.
    fabriquer(f"{S}/ferry-chien/miniature-brut-1.png", f"{O}/video_A_bateau/miniature.jpg",
              "NE PAS TOUCHER", y=470, taille=210, couleur=JAUNE, coupe=["NE PAS", "TOUCHER"],
              recadrage=(0.42, 0.62, 1.2), vignette=(0.3, 0.7, 0.6), etal=(1.2, 1.45, 1.3))


def b() -> None:
    # Le narrateur, bouche ouverte, devant le miroir : sa première mèche blanche (sans dire pourquoi elle est apparue).
    fabriquer(f"{S}/regle-meches/miniature-brut-1.png", f"{O}/video_B_regle_15/miniature.jpg",
              "MA PREMIÈRE MÈCHE BLANCHE", y=470, taille=150, couleur=JAUNE, coupe=["MA PREMIÈRE", "MÈCHE", "BLANCHE"],
              vignette=(0.35, 0.7, 0.5))


def c() -> None:
    # Bernard craque dans la file (scène 6), un client en rouge le regarde, bouche bée ; le texte va sur le corps (haut du cadre trop court).
    fabriquer(f"{S}/humour-dernier-file/miniature-brut-2b.png", f"{O}/video_C_dernier_de_la_file/miniature.jpg",
              "TOUJOURS DERNIER", y=1290, taille=200, couleur=JAUNE, coupe=["TOUJOURS", "DERNIER"], vignette=(0.3, 0.7, 0.45))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
