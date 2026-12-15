"""
Miniatures lot 26 (lundi 14 décembre 2026) — 3 miniatures YouTube Shorts / TikTok, 1080×1920, < 2 Mo, texte très court, visage expressif,
cadrage dézoomé (personnage en pied ou en plan moyen, décor visible). 100 % local : rendu 3D brut du moteur (caméra du plan, sans sous-titre)
+ Pillow/numpy.

Régénération des images brutes (une à la fois, sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature cimetiere-cloches scripts/miniatures/lot26_cimetiere_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-plomb scripts/miniatures/lot26_plomb_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-permis-parler scripts/miniatures/lot26_permis_a.json
puis : python3 scripts/miniatures/lot26.py
Sorties : videos/lot26/{A_CIMETIERE,B_REGLE_11,C_PERMIS_DE_PARLER}/miniature.jpg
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

# A — le narrateur en larmes, la nuit, au cimetière (lampe torche, cloche et lanterne derrière lui ; t = 63,9 s) : « ELLE A REFUSÉ… »
fabriquer("histoires/sorties/cimetiere-cloches/miniature-brut-a.png", "videos/lot26/A_CIMETIERE/miniature.jpg",
          [["ELLE A REFUSÉ"], ["SON ENTERREMENT"]], [150, 300], [120, 110], [BLANC, JAUNE])

# B — la mère qui rit enfin, en serrant son fils dans le ciel de nuit (t = 53,3 s) : « RÈGLE N°11 »
fabriquer("histoires/sorties/regle-plomb/miniature-brut-a.png", "videos/lot26/B_REGLE_11/miniature.jpg",
          [["RÈGLE N°11"], ["ELLE S'EST ENVOLÉE"]], [180, 345], [130, 100], [BLANC, JAUNE], vignette=(0.25, 0.85, 0.45))

# C — l'agent écarlate de colère, la veine qui bat (« MOI ?! », t = 55,0 s) : « 150 € POUR UN BONJOUR »
fabriquer("histoires/sorties/humour-permis-parler/miniature-brut-a.png", "videos/lot26/C_PERMIS_DE_PARLER/miniature.jpg",
          [["150 €"], ["POUR UN BONJOUR !"]], [200, 380], [170, 105], [ROUGE, BLANC], vignette=(0.2, 0.85, 0.45), etal=(1.05, 1.08))
