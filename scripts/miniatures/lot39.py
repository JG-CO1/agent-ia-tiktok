"""Miniatures du lot 39 (petit déj dans le métro, règle n°24, hoquet) : python3 scripts/miniatures/lot39.py [metro lits hoquet]"""
import sys
from regles_v2 import BLANC, JAUNE, fabriquer

S = "histoires/sorties"


def paire(ident, dossier, un, deux):
    for k, (phrase, coupe, y, taille, couleur, vign, etal) in ((1, un), (2, deux)):
        fabriquer(f"{S}/{ident}/miniature-brut-{k}.png", f"output/{dossier}/miniature{'_b' if k == 2 else ''}.jpg", phrase, y=y, taille=taille, couleur=couleur, coupe=coupe, vignette=vign, etal=etal)


def metro():
    paire("metro-petit-dej", "video_A_metro", ("2 SECONDES", ["2", "SECONDES"], 400, 200, JAUNE, (0.2, 0.8, 0.62), (1.1, 1.16, 1.08)), ("QUI MANGE ICI ?", ["QUI MANGE", "ICI ?"], 400, 200, BLANC, (0.1, 0.9, 0.6), (1.1, 1.16, 1.12)))


def lits():
    paire("regle-lits", "video_B_regle_24", ("IL S'ENVOLE", ["IL", "S'ENVOLE"], 430, 215, JAUNE, (0.2, 0.8, 0.6), (1.1, 1.16, 1.06)), ("TOI AUSSI ?", ["TOI", "AUSSI ?"], 430, 200, BLANC, (0.2, 0.8, 0.55), (1.1, 1.14, 1.04)))


def hoquet():
    paire("humour-hoquet", "video_C_hoquet", ("J'AI LE HOQUET", ["J'AI LE", "HOQUET"], 430, 235, BLANC, (0.2, 0.8, 0.6), (1.08, 1.12, 1.02)), ("TOUS EN PAUSE", ["TOUS EN", "PAUSE"], 420, 235, JAUNE, (0.2, 0.8, 0.6), (1.08, 1.12, 1.0)))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ("metro", "lits", "hoquet"):
        globals()[nom]()
