"""
Miniatures lot 28 (jeudi 17 décembre 2026) — 3 miniatures YouTube Shorts / TikTok, 1080×1920, < 2 Mo, texte très court, visage expressif.
100 % local : rendu 3D brut du moteur (caméra du plan, sans sous-titre) + Pillow/numpy.

Régénération des images brutes (une à la fois, sous flock) :
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature musee-coeur scripts/miniatures/lot28_musee_a.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature regle-bougie scripts/miniatures/lot28_bougie_b.json
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature humour-musique-entree scripts/miniatures/lot28_entree_a.json
puis : python3 scripts/miniatures/lot28.py [A|B|C]
Sorties : output/{video_A_musee,video_B_regle_13,video_C_musique_entree}/miniature.jpg
"""
import sys

from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L  # noqa: E402


def fabriquer(brut: str, sortie: str, lignes: list[list[str]], ys: list[int], tailles: list[int], couleurs, vignette=(0.35, 0.8, 0.45), etal=(1.08, 1.1)):
    base = L.charger(Path(brut))
    base = L.vignette(base, force=vignette[0], rayon=vignette[1], cy=vignette[2])
    base = L.etalonner(base, contraste=etal[0], saturation=etal[1])
    boites = []
    for i, (l, y, t, c) in enumerate(zip(lignes, ys, tailles, couleurs)):
        base, bb, tt = L.texte_adapte(base, l, y, t, marge_texte=8, remplissage=c, contour=(10, 8, 0), epaisseur_contour=0.1, halo_couleur=(0, 0, 0))
        L.verifier_zone(bb, f"l{i + 1}")
        assert not boites or bb[1] >= boites[-1][3], f"l{i + 1} chevauche la ligne précédente : {bb} / {boites[-1]}"
        boites.append(bb)
        print(sortie, f"l{i + 1}", bb, "taille", tt)
    base = L.bruit_film(base, force=3.0)
    s = Path(sortie)
    s.parent.mkdir(parents=True, exist_ok=True)
    mo = L.exporter(base, s)
    print("miniature ->", s, f"{mo:.2f} Mo", Image.open(s).size)


JAUNE, BLANC, ROUGE = (255, 214, 10), (255, 255, 255), (255, 60, 50)

quoi = sys.argv[1:] or ["A", "B", "C"]

# A — la gardienne de nuit en larmes devant la vitrine 214, la salle des cœurs derrière elle (t = 48,2 s)
if "A" in quoi:
    fabriquer("histoires/sorties/musee-coeur/miniature-brut-a.png", "output/video_A_musee/miniature.jpg",
              [["MON CŒUR"], ["DANS UNE VITRINE"]], [150, 330], [130, 100], [BLANC, JAUNE], vignette=(0.25, 0.85, 0.45))

# B — le fils et sa mère devant la maison n°12, les bougies sur la marche, la rue enneigée (t = 24,1 s)
if "B" in quoi:
    fabriquer("histoires/sorties/regle-bougie/miniature-brut-b.png", "output/video_B_regle_13/miniature.jpg",
              [["RÈGLE N°13"], ["UNE BOUGIE DE TROP"]], [1290, 1470], [130, 100], [BLANC, JAUNE], vignette=(0.25, 0.85, 0.4))

# C — le héros jaillit du tas de papier en hurlant, les feuilles volent autour de lui (t = 55,0 s)
if "C" in quoi:
    fabriquer("histoires/sorties/humour-musique-entree/miniature-brut-a.png", "output/video_C_musique_entree/miniature.jpg",
              [["SAUF MOI ?!"], ["BRUIT D'IMPRIMANTE"]], [1310, 1490], [150, 100], [ROUGE, JAUNE], vignette=(0.2, 0.85, 0.45), etal=(1.05, 1.08))
