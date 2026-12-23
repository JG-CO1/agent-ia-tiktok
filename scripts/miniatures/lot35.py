"""
Miniatures du lot 35 (23 décembre 2026) — DEUX variantes 1080×1920 par vidéo (1 = l'émotion, 2 = l'élément mystérieux ou le gag), règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot35.py [A|B|C]`.
"""
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402,F401

S = "histoires/sorties"
O = "output"


def a() -> None:
    d = f"{O}/video_A_laverie"; os.makedirs(d, exist_ok=True)
    # 1 : Zoé, bouche ouverte, derrière la chaîne, bulles autour. 2 : la machine n°13 enchaînée, seule.
    fabriquer(f"{S}/laverie-treize/miniature-brut-1.png", f"{d}/miniature.jpg", "N'OUVRE PAS !", y=375, taille=235, couleur=JAUNE, coupe=["N'OUVRE", "PAS !"],
              recadrage=(0.47, 0.5, 1.0), vignette=(0.3, 0.7, 0.5), etal=(1.12, 1.25, 1.12))
    fabriquer(f"{S}/laverie-treize/miniature-brut-3.png", f"{d}/miniature_b.jpg", "3 ANS NON-STOP", y=1370, taille=170, couleur=JAUNE, coupe=["3 ANS", "NON-STOP"],
              recadrage=(0.5, 0.6, 1.16), vignette=(0.3, 0.7, 0.5), etal=(1.12, 1.3, 1.05))


def b() -> None:
    d = f"{O}/video_B_regle_20"; os.makedirs(d, exist_ok=True)
    # 1 : la joue de Rayan se fissure en lumière. 2 : la main fendue du grand frère, tenue par du scotch.
    fabriquer(f"{S}/regle-cava/miniature-brut-1.png", f"{d}/miniature.jpg", "ÇA VA ?", y=380, taille=300, couleur=JAUNE,
              recadrage=(0.5, 0.52, 1.0), vignette=(0.3, 0.7, 0.55), etal=(1.12, 1.25, 1.05))
    fabriquer(f"{S}/regle-cava/miniature-brut-2.png", f"{d}/miniature_b.jpg", "IL A MENTI", y=370, taille=260, couleur=BLANC,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.3, 0.7, 0.55), etal=(1.12, 1.2, 0.98))


def c() -> None:
    d = f"{O}/video_C_pigeon"; os.makedirs(d, exist_ok=True)
    # 1 : Enzo, révolté, deux pigeons qui le jugent derrière lui. 2 : le canard, très fier, posé sur sa tête.
    fabriquer(f"{S}/humour-pigeon/miniature-brut-1.png", f"{d}/miniature.jpg", "SAUF MOI !", y=350, taille=260, couleur=JAUNE,
              recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.1, 1.2, 1.05))
    fabriquer(f"{S}/humour-pigeon/miniature-brut-2.png", f"{d}/miniature_b.jpg", "C'EST QUOI ÇA ?!", y=390, taille=260, couleur=JAUNE, coupe=["C'EST QUOI", "ÇA ?!"],
              recadrage=(0.5, 0.56, 1.1), vignette=(0.25, 0.75, 0.55), etal=(1.1, 1.2, 1.05))


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()
