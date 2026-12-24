"""Vérifie qu'une vidéo recollée garde une image toutes les 1/30 s, du début à la fin : python3 scripts/lots/cadence.py <mp4> <nombre d'images>
Sort en erreur sinon (un collage de morceaux aux bases de temps différentes donne le bon nombre d'images mais une vidéo figée)."""
import subprocess, sys
t = sorted(float(x.strip(" ,")) for x in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", sys.argv[1]], capture_output=True, text=True).stdout.split() if x.strip(" ,"))
n = int(sys.argv[2]); pire = max((abs(b - a - 1 / 30), a) for a, b in zip(t, t[1:]))
if len(t) != n or t[0] > 0.001 or pire[0] > 0.0015 or abs(t[-1] - (n - 1) / 30) > 0.01:
    sys.exit(f"ÉCHEC : cadence irrégulière dans {sys.argv[1]} : {len(t)} images sur {n}, début {t[0]:.3f} s, fin {t[-1]:.3f} s, pire écart {pire[0] * 1000:.1f} ms à {pire[1]:.2f} s")
print(f"cadence régulière : {n} images, 30 par seconde du début à la fin")
