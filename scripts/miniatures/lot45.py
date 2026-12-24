"""
Miniatures du lot 45 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot45.py [passer|ascenseur|dessin] [1|2]`.
"""
import json
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot45.json"))["videos"].items()}


def passer(quoi=(1, 2)):
    i = "humour-passer"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "PASSE MA TANTE", y=390, taille=175, couleur=JAUNE,
                  coupe=["PASSE", "MA TANTE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "J'AI DIT OUI ?!", y=390, taille=175, couleur=BLANC,
                  coupe=["J'AI DIT", "OUI ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))


def ascenseur(quoi=(1, 2)):
    i = "ascenseur-ages"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "C'EST MON PÈRE", y=390, taille=175, couleur=JAUNE,
                  coupe=["C'EST MON", "PÈRE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.12, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "MAUVAIS BOUTON !", y=390, taille=175, couleur=BLANC,
                  coupe=["MAUVAIS", "BOUTON !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.12, 1.0))


def dessin(quoi=(1, 2)):
    i = "regle-dessin"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL EST REVENU !", y=365, taille=165, couleur=JAUNE,
                  coupe=["IL EST", "REVENU !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "JETTE PAS ÇA !", y=365, taille=165, couleur=BLANC,
                  coupe=["JETTE", "PAS ÇA !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.16, 1.0))


TOUT = {"passer": passer, "ascenseur": ascenseur, "dessin": dessin}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)
