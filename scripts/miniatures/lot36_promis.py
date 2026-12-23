"""
Miniatures de la règle n°21 (regle-promis) — deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature regle-promis histoires/sorties/regle-promis/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot36_promis.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

D = "histoires/sorties/regle-promis"

if __name__ == "__main__":
    # 1 : Lina en larmes, bouche ouverte, le lien rouge au poignet. 2 : papa givré derrière la pelote géante, dans la porte.
    fabriquer(f"{D}/miniature-brut-1.png", f"{D}/miniature.jpg", "IL AVAIT PROMIS", y=485, taille=235, couleur=JAUNE, coupe=["IL AVAIT", "PROMIS"],
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.6), etal=(1.1, 1.12, 1.1))
    fabriquer(f"{D}/miniature-brut-2.png", f"{D}/miniature_b.jpg", "3 ANS APRÈS", y=335, taille=200, couleur=BLANC,
              recadrage=(0.49, 0.42, 1.1), vignette=(0.25, 0.75, 0.5), etal=(1.1, 1.1, 1.12))
