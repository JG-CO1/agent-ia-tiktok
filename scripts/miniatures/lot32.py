"""
Miniatures du lot 32 (21 décembre 2026) — UNE miniature 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot32.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def c() -> None:
    # Zoé qui hurle, chignon dressé, lunettes de travers, bulles d'onomatopées ; zoom pour que le visage domine.
    fabriquer(f"{S}/humour-bruitages/miniature-brut-1.png", f"{O}/video_C_bruitages_humains/miniature.jpg",
              "SAUF MOI", y=400, taille=240, couleur=BLANC, coupe=["SAUF MOI"], recadrage=(0.5, 0.6, 1.2),
              vignette=(0.3, 0.7, 0.55), etal=(1.12, 1.25, 1.0))


def a() -> None:
    # Léo en larmes sur le siège n°9, bouche ouverte, haut-parleur aux ondes lumineuses ; papa non montré.
    fabriquer(f"{S}/ski-telesiege9/miniature-brut-1.png", f"{O}/video_A_station_ski/miniature.jpg",
              "NE RÉPONDS PAS", y=440, taille=200, couleur=JAUNE, coupe=["NE RÉPONDS", "PAS"],
              recadrage=(0.58, 0.5, 1.45), vignette=(0.3, 0.7, 0.55), etal=(1.12, 1.25, 1.0))


def b() -> None:
    # Lila en ciré rouge sous le parapluie jaune au pansement, larme, regard en arrière ; Noé caché.
    fabriquer(f"{S}/regle-parapluie/miniature-brut-1.png", f"{O}/video_B_regle_17/miniature.jpg",
              "QUI LE TIENT ?", y=1330, taille=230, couleur=JAUNE, coupe=["QUI LE", "TIENT ?"],
              recadrage=(0.55, 0.5, 1.15), vignette=(0.3, 0.7, 0.5), etal=(1.12, 1.25, 1.0))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
