"""
Miniatures du lot 48 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot48.py [veto|numero|onyva] [1|2]`.
"""
import json
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot48.json"))["videos"].items()}


def veto(quoi=(1, 2)):
    i = "veto-une-minute"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL PARLE ?!", y=430, taille=185, couleur=JAUNE,
                  coupe=["IL", "PARLE ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "TOUTES LES NUITS", y=985, taille=165, couleur=BLANC,
                  coupe=["TOUTES", "LES NUITS"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


def numero(quoi=(1, 2)):
    i = "regle-numero"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "T'ES QUI ?", y=430, taille=200, couleur=JAUNE,
                  coupe=["T'ES", "QUI ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "ELLE A OUBLIÉ", y=430, taille=185, couleur=BLANC,
                  coupe=["ELLE A", "OUBLIÉ"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


def onyva(quoi=(1, 2)):
    i = "humour-on-y-va"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL A MENTI", y=430, taille=200, couleur=JAUNE,
                  coupe=["IL A", "MENTI"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "DEPUIS 3 H", y=1450, taille=165, couleur=JAUNE,
                  coupe=["DEPUIS 3 H"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


TOUT = {"veto": veto, "numero": numero, "onyva": onyva}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)
