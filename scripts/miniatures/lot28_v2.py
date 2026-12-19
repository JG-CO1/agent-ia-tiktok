"""
Miniatures du lot 28 refaites selon les règles v2 (consigne du 18 décembre 2026) : 2 variantes par vidéo,
une seule phrase de 2 à 4 mots, sans sous-titre secondaire (voir regles_v2.py).
- miniature.jpg   : l'émotion du personnage ;
- miniature_b.jpg : l'élément mystérieux ou le gag.
Images brutes : `npx tsx scripts/histoire.ts miniature <id> scripts/miniatures/lot28_<nom>_<a|b|c>.json` (une à la fois).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot28_v2.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def a() -> None:
    # Variante 1 : la gardienne de nuit en larmes devant la vitrine 214 (Théo était son fils).
    fabriquer(f"{S}/musee-coeur/miniature-brut-a.png", f"{O}/video_A_musee/miniature.jpg",
              "C'ÉTAIT MON FILS", y=1330, taille=150, couleur=JAUNE, coupe=["C'ÉTAIT", "MON FILS"],
              recadrage=(0.3, 0.48, 1.25), vignette=(0.35, 0.7, 0.45))
    # Variante 2 : le mystère — la vitrine 214, seule sous son cône de lumière.
    fabriquer(f"{S}/musee-coeur/miniature-brut-c.png", f"{O}/video_A_musee/miniature_b.jpg",
              "MON CŒUR EST EXPOSÉ", y=430, taille=150, couleur=BLANC, coupe=["MON CŒUR", "EST EXPOSÉ"],
              vignette=(0.35, 0.7, 0.55))


def b() -> None:
    # Variante 1 : le fils, bouche bée, et sa mère devant les bougies de la marche.
    fabriquer(f"{S}/regle-bougie/miniature-brut-b.png", f"{O}/video_B_regle_13/miniature.jpg",
              "TROIS BOUGIES ?!", y=1340, taille=160, couleur=JAUNE, coupe=["TROIS", "BOUGIES ?!"],
              recadrage=(0.55, 0.42, 1.15), vignette=(0.35, 0.7, 0.4))
    # Variante 2 : le mystère — les trois flammes, la troisième penchée vers lui.
    fabriquer(f"{S}/regle-bougie/miniature-brut-c.png", f"{O}/video_B_regle_13/miniature_b.jpg",
              "LA BOUGIE EN TROP", y=1390, taille=150, couleur=BLANC, coupe=["LA BOUGIE", "EN TROP"],
              recadrage=(0.5, 0.5, 1.06), vignette=(0.35, 0.7, 0.45))


def c() -> None:
    # Variante 1 : le héros jaillit du tas de papier en hurlant.
    fabriquer(f"{S}/humour-musique-entree/miniature-brut-a.png", f"{O}/video_C_musique_entree/miniature.jpg",
              "SAUF MOI ?!", y=1350, taille=170, couleur=JAUNE, vignette=(0.3, 0.75, 0.45))
    # Variante 2 : le gag — il a forcé la console sonore municipale.
    fabriquer(f"{S}/humour-musique-entree/miniature-brut-b.png", f"{O}/video_C_musique_entree/miniature_b.jpg",
              "J'AI PIRATÉ LA VILLE", y=1290, taille=150, couleur=BLANC, coupe=["J'AI", "PIRATÉ", "LA VILLE"],
              recadrage=(0.5, 0.42, 1.12), vignette=(0.35, 0.7, 0.45))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
