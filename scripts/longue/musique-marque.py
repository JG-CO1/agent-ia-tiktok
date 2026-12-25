"""
Musique de fond d'une vidéo longue : MUSIQUE DE MARQUE, posée comme musiqueMarque() de video/histoire/blocs/conte/marque.ts.
  python3 scripts/longue/musique-marque.py <id> [--version melancolique|rapide] [--chute 412.3 …] [--silence 120.5-131 …] [--sortie x.wav]
- le gain est LU dans marque.ts (NIVEAU_MUSIQUE), jamais recopié ici : un seul réglage pour les Shorts et les longues ;
- --chute : début (s) de la réplique qui frappe ; la musique se coupe net COUPURE secondes avant et revient en 0,5 s. Sans l'option, c'est la
  dernière phrase prononcée. En donner une par chapitre est une bonne habitude ;
- --silence a-b : musique coupée de a à b (silences écrits dans le texte), retour en 1,2 s ;
- boucle parfaite posée par tuiles depuis 0 s, entrée en 1,2 s, fondu final de 1,5 s. La baisse sous la voix est faite par mixage.py.
100 % local. Écrit histoires/sorties/<id>/musique.wav.
"""
import argparse, json, re, subprocess
from pathlib import Path
import numpy as np

SR = 44100
P = argparse.ArgumentParser()
P.add_argument("id"); P.add_argument("--version", default="melancolique", choices=["melancolique", "rapide"])
P.add_argument("--chute", nargs="*", type=float); P.add_argument("--silence", nargs="*", default=[]); P.add_argument("--sortie")
A = P.parse_args()
RACINE = Path("histoires/sorties") / A.id
TS = Path("video/histoire/blocs/conte/marque.ts").read_text()
lire = lambda nom: float(re.search(rf"export const {nom} = ([\d.]+);", TS).group(1))
GAIN, COUPURE = lire("NIVEAU_MUSIQUE"), lire("COUPURE")
images = int(re.search(rf'{A.version}: \{{ src: "[^"]+", images: (\d+) \}}', TS).group(1))

M = json.load(open(RACINE / "minutage.json")); FIN = M["duree"]; mots = M["mots"]
k = len(mots) - 1  # début de la dernière phrase prononcée
while k > 0 and mots[k - 1]["scene"] == mots[k]["scene"] and not re.search(r"[.?!…]\s*»?$", mots[k - 1]["texte"].strip()): k -= 1
chutes = A.chute or [mots[k]["debut"]]
silences = [tuple(map(float, s.split("-"))) for s in A.silence]

N = int((FIN + 0.5) * SR)
boucle = Path(f"video/public/musique/marque-{A.version}-boucle.wav")
brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(boucle), "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
b = np.frombuffer(brut, np.float32).reshape(-1, 2); L = int(round(images / 30 * SR))
b = b[:L] if len(b) >= L else np.pad(b, ((0, L - len(b)), (0, 0)))
x = np.tile(b, (int(np.ceil(N / L)), 1))[:N].copy()

t = np.arange(N) / SR
g = np.minimum(1, t / 1.2) * np.clip((FIN - t) / 1.5, 0, 1)
for a, z, retour in [(c - COUPURE, c, 0.5) for c in chutes] + [(a, z, 1.2) for a, z in silences]:
    g *= np.interp(t, [a - 0.06, a, z, z + retour], [1, 0, 0, 1])
x *= (GAIN * g)[:, None].astype(np.float32)
sortie = Path(A.sortie) if A.sortie else RACINE / "musique.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", str(sortie)], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
print(f"musique de marque ({A.version}) : {sortie}, {N / SR:.1f} s, gain {GAIN}, coupée {COUPURE} s avant {', '.join(f'{c:.2f} s' for c in chutes)}"
      + (f" ; silences {', '.join(A.silence)}" if silences else ""))
