"""
Miniatures lot 27 (mardi 15 décembre 2026) — 3 miniatures YouTube Shorts / TikTok, 1080×1920, < 2 Mo, texte très court, visage expressif,
cadrage dézoomé (personnage en pied ou en plan moyen, décor visible). 100 % local : rendu 3D brut du moteur (caméra du plan, sans sous-titre)
+ Pillow/numpy.

Régénération des images brutes (une à la fois, sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature supermarche-caddie scripts/miniatures/lot27_supermarche_c.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-ombre scripts/miniatures/lot27_ombre_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-lutin scripts/miniatures/lot27_lutin_b.json
puis : python3 scripts/miniatures/lot27.py [A|B|C]
Sorties : output/{video_A_supermarche,video_B_regle_12,video_C_lutin}/miniature.jpg
"""
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L


def fabriquer(brut: str, sortie: str, lignes: list[list[str]], ys: list[int], tailles: list[int], couleurs, vignette=(0.35, 0.8, 0.45), etal=(1.08, 1.1)):
    base = L.charger(Path(brut))
    base = L.vignette(base, force=vignette[0], rayon=vignette[1], cy=vignette[2])
    base = L.etalonner(base, contraste=etal[0], saturation=etal[1])
    for i, (l, y, t, c) in enumerate(zip(lignes, ys, tailles, couleurs)):
        base, bb, tt = L.texte_adapte(base, l, y, t, marge_texte=8, remplissage=c, contour=(10, 8, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
        L.verifier_zone(bb, f"l{i + 1}")
        print(sortie, f"l{i + 1}", bb, "taille", tt)
    base = L.bruit_film(base, force=3.0)
    s = Path(sortie)
    s.parent.mkdir(parents=True, exist_ok=True)
    mo = L.exporter(base, s)
    print("miniature ->", s, f"{mo:.2f} Mo", Image.open(s).size)


JAUNE, BLANC, ROUGE = (255, 214, 10), (255, 255, 255), (255, 60, 50)
quoi = sys.argv[1:] or ["A", "B", "C"]

# A — flash-back sépia : la jeune mère en larmes, penchée sur le caddie n°7 où elle dépose son bébé (t = 54,9 s)
if "A" in quoi:
    fabriquer("histoires/sorties/supermarche-caddie/miniature-brut-c.png", "output/video_A_supermarche/miniature.jpg",
              [["ELLE M'A LAISSÉ"], ["DANS UN CADDIE"]], [170, 330], [120, 110], [BLANC, JAUNE], vignette=(0.3, 0.85, 0.5))

# B — l'enfant en larmes dans la rue, son ombre en laisse découpée en diagonale derrière lui (t = 43,2 s)
if "B" in quoi:
    fabriquer("histoires/sorties/regle-ombre/miniature-brut-a.png", "output/video_B_regle_12/miniature.jpg",
              [["RÈGLE N°12"], ["PAS MON OMBRE"]], [170, 350], [130, 110], [BLANC, JAUNE], vignette=(0.25, 0.85, 0.45))

# C — le héros en pyjama, assis par terre, yeux ronds, le lutin hilare derrière lui au milieu des paquets (t = 23,3 s)
if "C" in quoi:
    fabriquer("histoires/sorties/humour-lutin/miniature-brut-b.png", "output/video_C_lutin/miniature.jpg",
              [["SURPRISE !"], ["TOUT EST EMBALLÉ"]], [150, 340], [130, 100], [ROUGE, BLANC], vignette=(0.2, 0.85, 0.45), etal=(1.05, 1.08))
