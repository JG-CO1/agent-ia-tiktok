"""
Musique du documentaire Cristiano Ronaldo (série sportifs n°4) : MUSIQUE DE MARQUE, version « mélancolique » (consigne de Gabriel du
20/12/2026 : musique de marque par défaut pour les vidéos longues, à la place de « Numbers »). Même logique que musiqueMarque() de
video/histoire/blocs/conte/marque.ts : UNE piste, boucle parfaite (3200 images à 30 i/s) posée par tuiles exactes depuis t = 0,
gain linéaire NIVEAU_MUSIQUE = 0,30 (jamais plus fort), entrée en 1,2 s, fondu final de 1,5 s. Le ducking sous la voix est fait par
scripts/longue/mixage.py (la voix reste nettement au-dessus).
100 % local.   python3 scripts/longue/musique-ronaldo.py [id] [sortie.wav]
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
NIVEAU_MUSIQUE = 0.30
ID = sys.argv[1] if len(sys.argv) > 1 else "sportif-ronaldo"
RACINE = Path("histoires/sorties") / ID
SORTIE = Path(sys.argv[2]) if len(sys.argv) > 2 else RACINE / "musique.wav"
BOUCLE = Path("video/public/musique/marque-melancolique-boucle.wav")
PERIODE = 3200 / 30  # durée exacte de la boucle (s)

M = json.load(open(RACINE / "minutage.json"))
FIN = M["duree"]
N = int((FIN + 0.5) * SR)

brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(BOUCLE), "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
b = np.frombuffer(brut, np.float32).reshape(-1, 2)
L = int(round(PERIODE * SR))
b = b[:L] if len(b) >= L else np.pad(b, ((0, L - len(b)), (0, 0)))
x = np.tile(b, (int(np.ceil(N / L)), 1))[:N].copy()

t = np.arange(N) / SR
courbe = np.minimum(1, t / 1.2) * np.clip((FIN - t) / 1.5, 0, 1)
x *= (NIVEAU_MUSIQUE * courbe)[:, None].astype(np.float32)
pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", str(SORTIE)], input=pcm.tobytes(), check=True)
print(f"musique de marque (mélancolique) : {SORTIE} — {N / SR:.1f} s, gain {NIVEAU_MUSIQUE}, boucle {PERIODE:.3f} s")
