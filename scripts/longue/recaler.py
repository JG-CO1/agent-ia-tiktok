"""
Recalage fin du minutage sur l'audio réel (sans service externe) : l'alignement ElevenLabs place parfois le premier mot d'une phrase 0,1 à 0,3 s trop tard
après une pause. Pour chaque mot qui suit une vraie pause (≥ 0,12 s), on mesure l'attaque réelle de la voix (remontée d'énergie après un creux) ;
le décalage est appliqué à tous les mots jusqu'à la pause suivante (bornes : −0,35 s à +0,10 s). Le fichier d'origine est conservé (minutage-brut.json).
  python3 scripts/longue/recaler.py [id]
"""
import json, shutil, subprocess, sys
from pathlib import Path
import numpy as np

id_ = sys.argv[1] if len(sys.argv) > 1 else "longue-dimanche"
d = Path("histoires/sorties") / id_
brut = d / "minutage-brut.json"
if not brut.exists():
    shutil.copy(d / "minutage.json", brut)
m = json.loads(brut.read_text())
SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(d / "voix.mp3"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(float) / 32768
e = np.sqrt(np.convolve(a * a, np.ones(160) / 160, "same"))
seuil = 0.06 * e.max()
mots = m["mots"]
delta = 0.0
n_ancres = 0
deltas = []
for i, w in enumerate(mots):
    if i > 0 and w["debut"] - mots[i - 1]["fin"] >= 0.12:
        i0 = int(max(0, w["debut"] - 0.4) * SR)
        i1 = int((w["debut"] + 0.3) * SR)
        seg = e[i0:i1]
        bas = np.where(seg < seuil)[0]
        nouveau = 0.0
        if len(bas):
            haut = np.where(seg[bas[0]:] > seuil)[0]
            if len(haut):
                o = (i0 + bas[0] + haut[0]) / SR
                nouveau = float(np.clip(o - w["debut"], -0.35, 0.10))
                n_ancres += 1
        delta = nouveau
        deltas.append(delta)
    w["debut"] = max(0.02, w["debut"] + delta)
    w["fin"] = max(w["debut"] + 0.05, w["fin"] + delta)
# ordre croissant garanti
for i in range(1, len(mots)):
    if mots[i]["debut"] < mots[i - 1]["debut"] + 0.02:
        mots[i]["debut"] = mots[i - 1]["debut"] + 0.02
        mots[i]["fin"] = max(mots[i]["fin"], mots[i]["debut"] + 0.05)
m["scenes"] = [{"debut": 0.0 if s == 0 else next(w["debut"] for w in mots if w["scene"] == s), "fin": 0} for s in range(len(m["scenes"]))]
for s in range(len(m["scenes"])):
    m["scenes"][s]["fin"] = m["scenes"][s + 1]["debut"] if s + 1 < len(m["scenes"]) else mots[-1]["fin"] + 0.5
(d / "minutage.json").write_text(json.dumps(m, ensure_ascii=False, indent=2))
print(f"{n_ancres} ancres, décalage moyen {np.mean(deltas):.3f} s (min {min(deltas):.2f}, max {max(deltas):.2f})")
