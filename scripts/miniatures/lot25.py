"""
Miniatures lot 25 (dimanche 13 décembre 2026) — 3 miniatures YouTube Shorts / TikTok, 1080×1920, < 2 Mo, texte très court, visage expressif,
cadrage dézoomé (personnage en pied ou en plan moyen, décor visible). 100 % local : rendu 3D brut du moteur (caméra du plan, sans sous-titre)
+ Pillow/numpy.

Régénération des images brutes (une à la fois, sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature aeroport-annonce scripts/miniatures/lot25_aeroport_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-prenom-mere scripts/miniatures/lot25_prenommere_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-auto-ecole scripts/miniatures/lot25_autoecole_c.json
puis : python3 scripts/miniatures/lot25.py
Sorties : videos/lot25/{A_AEROPORT,B_REGLE_10,C_AUTO_ECOLE}/miniature.jpg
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

# A — Léo, inquiet, dans le terminal de nuit (plan moyen, t = 17,6 s) : « NE RÉPONDS PAS ! »
fabriquer("histoires/sorties/aeroport-annonce/miniature-brut-a.png", "videos/lot25/A_AEROPORT/miniature.jpg",
          [["NE RÉPONDS"], ["PAS !"]], [170, 330], [115, 130], [BLANC, JAUNE])

# B — Sacha, bouleversé, sur le pont avec sa mère (plan moyen, t = 46,6 s) : « SON PRÉNOM… »
fabriquer("histoires/sorties/regle-prenom-mere/miniature-brut-a.png", "videos/lot25/B_REGLE_10/miniature.jpg",
          [["RÈGLE N°10"], ["SON PRÉNOM…"]], [230, 400], [120, 150], [BLANC, JAUNE])

# C — le moniteur hilare au volant de la voiture d'auto-école (t = 19,35 s) : « IL N'A PAS LE PERMIS »
fabriquer("histoires/sorties/humour-auto-ecole/miniature-brut-c.png", "videos/lot25/C_AUTO_ECOLE/miniature.jpg",
          [["IL N'A PAS"], ["LE PERMIS !"]], [230, 400], [150, 150], [BLANC, ROUGE], vignette=(0.2, 0.85, 0.45), etal=(1.05, 1.08))
