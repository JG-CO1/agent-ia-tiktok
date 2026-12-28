"""Miniatures du film « J'ai pleuré, et la mer est descendue du ciel » : 1 = les larmes (émotion), 2 = l'œil (mystère)."""
import sys
sys.path.insert(0, "scripts")
import miniature_lib as L

B, O = "scripts/miniatures/brut/", "output/video_S_mer/"
im = L.recadrer(L.charger(B + "mer_larmes.jpg"), 0.47, 0.60, 1.12)
im = L.vignette(L.etalonner(im, 1.12, 1.25, 1.05), 0.35)
im, b = L.texte(im, ["NE PLEURE", "JAMAIS"], 1350, 156, remplissage=(255, 226, 40), epaisseur_contour=0.13, angle=3)
print(b); print(L.exporter(im, O + "miniature.jpg"))
im = L.recadrer(L.charger(B + "mer_oeil.jpg"), 0.5, 0.60, 1.10)
im = L.vignette(L.etalonner(im, 1.15, 1.3, 1.08), 0.4)
im, b = L.texte(im, ["CE N'ÉTAIT", "PAS MOI"], 1372, 146, remplissage=(255, 255, 255), epaisseur_contour=0.13, angle=-2)
print(b); print(L.exporter(im, O + "miniature_b.jpg"))
