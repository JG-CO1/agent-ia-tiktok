#!/usr/bin/env python3
"""Épisode 2 : gros titres, cercle et flèche sur les images t = 100 et 101 de video/rinto/ep2.ts
  EP=2 NU=1 npx tsx scripts/rinto/combat.ts images <dossier> 1 2 3000,3030 ; python3 scripts/rinto/miniatures2.py <3000.jpg> <3030.jpg> <dossier de sortie>"""
import re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[1] / "shorts/coin_miniatures.py"; exec(compile(re.split(r"(?m)^S = ", R.read_text())[0].replace("__file__", repr(str(R))), str(R), "exec"))
S = Path(sys.argv[3])
A = ouvre(sys.argv[1]); dessin(A, lambda d: fleche(d, (960, 1400), (700, 1480))); titre(A, [("IL EST À", 220, "white"), ("ZÉRO ?!", 300, JAUNE)], 745, 4); A.save(S / "miniature_1.jpg", quality=90)
B = ouvre(sys.argv[2]); titre(B, [("N'OUVRE", 230, "white"), ("PAS !!", 300, JAUNE)], 1020, 3); dessin(B, lambda d: cercle(d, (745, 720), (195, 245))); B.save(S / "miniature_2.jpg", quality=90)
