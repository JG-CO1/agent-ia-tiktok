"""
Miniatures du lot 29 (18 décembre 2026) — 2 variantes par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-<n>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot29.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def a() -> None:
    # Variante 1 : Inès en larmes dans le hall (« Bonjour, mademoiselle » : son grand-père ne la reconnaît plus).
    fabriquer(f"{S}/piscine-couloir6/miniature-brut-1b.png", f"{O}/video_A_piscine/miniature.jpg",
              "IL M'A OUBLIÉE", y=1372, taille=140, couleur=JAUNE, coupe=["IL M'A", "OUBLIÉE"],
              recadrage=(0.475, 0.45, 1.12), vignette=(0.4, 0.7, 0.45))
    # Variante 2 : le mystère — vue plongeante sur le couloir 6 et le prénom en carreaux.
    fabriquer(f"{S}/piscine-couloir6/miniature-brut-2.png", f"{O}/video_A_piscine/miniature_b.jpg",
              "LE COULOIR INTERDIT", y=440, taille=160, couleur=BLANC, coupe=["LE COULOIR", "INTERDIT"],
              vignette=(0.35, 0.7, 0.55))


def b() -> None:
    # Variante 1 : le fils en larmes sous l'érable illuminé (il comprend que papa lui donne ses branches).
    fabriquer(f"{S}/regle-arbre/miniature-brut-1.png", f"{O}/video_B_regle_14/miniature.jpg",
              "IL M'A TOUT DONNÉ", y=1330, taille=150, couleur=JAUNE, coupe=["IL M'A", "TOUT DONNÉ"],
              vignette=(0.4, 0.7, 0.45))
    # Variante 2 : le mystère — la croix rouge sur le chêne de papa.
    fabriquer(f"{S}/regle-arbre/miniature-brut-2b.png", f"{O}/video_B_regle_14/miniature_b.jpg",
              "SON ARBRE VA MOURIR", y=400, taille=150, couleur=BLANC, coupe=["SON ARBRE", "VA MOURIR"], recadrage=(0.5, 0.5, 1.15),
              vignette=(0.35, 0.7, 0.55))


def c() -> None:
    # Variante 1 : l'inspecteur, bouche ouverte, couvert de ses propres amendes (la chute du sketch).
    fabriquer(f"{S}/humour-poignees/miniature-brut-1b.png", f"{O}/video_C_poignees_de_main/miniature.jpg",
              "POIGNÉE NON CONFORME", y=490, taille=150, couleur=JAUNE, coupe=["POIGNÉE", "NON", "CONFORME"],
              vignette=(0.35, 0.7, 0.5))
    # Variante 2 : le gag — le boîtier CLAC-BIP verbalise une poignée de main ordinaire.
    fabriquer(f"{S}/humour-poignees/miniature-brut-2b.png", f"{O}/video_C_poignees_de_main/miniature_b.jpg",
              "VERBALISÉ POUR UN BONJOUR", y=1300, taille=130, couleur=BLANC, coupe=["VERBALISÉ", "POUR UN", "BONJOUR"],
              recadrage=(0.5, 0.56, 1.12), vignette=(0.35, 0.7, 0.4))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
