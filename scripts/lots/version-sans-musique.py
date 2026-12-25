"""Seconde version sonore d'un Short (consigne permanente de Gabriel, 26 décembre 2026) : voix, bruitages et ambiances, SANS musique.
Elle sert à TikTok et à Instagram, où la musique est ajoutée depuis la bibliothèque de l'application (jamais dans nos fichiers) ; la version normale sert à YouTube.
  python3 scripts/lots/version-sans-musique.py <mp4 livré> <piste sans musique .m4a>   → <même nom>_SANS_MUSIQUE.mp4, même dossier
La piste vidéo est COPIÉE telle quelle (empreintes comparées), seul le son change. Même limiteur que la version normale : aucune crête au-dessus de −3 dBFS."""
import re, subprocess, sys
from pathlib import Path

F, SON = Path(sys.argv[1]), Path(sys.argv[2])
run = lambda *a: subprocess.run([str(x) for x in a], capture_output=True, text=True)
S = F.with_name(F.stem + "_SANS_MUSIQUE.mp4")
if not SON.exists(): sys.exit(f"piste sans musique absente : {SON} (scripts/lots/refaire-son.sh <id>)")


def image(f):
    """Empreinte des paquets vidéo, sans les décoder : identique = image non réencodée."""
    r = run("ffmpeg", "-v", "error", "-i", f, "-map", "0:v:0", "-c", "copy", "-f", "md5", "-")
    return r.stdout.strip() or sys.exit(r.stderr)


def crete(f):
    e = run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    return float(re.search(r"Peak:\s+(-?[\d.]+)", e[e.rfind("Summary:"):]).group(1))


duree = lambda f: float(run("ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=duration", "-of", "csv=p=0", f).stdout.strip().strip(","))
if abs(duree(F) - duree(SON)) > 0.15: sys.exit(f"durées différentes : {duree(F):.2f} s et {duree(SON):.2f} s")
for debit in ("192k", "256k", "320k"):
    r = run("ffmpeg", "-v", "error", "-y", "-i", F, "-i", SON, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", "alimiter=limit=0.66:level=disabled", "-c:a", "aac", "-b:a", debit, "-movflags", "+faststart", S)
    if r.returncode: sys.exit(r.stderr)
    c = crete(S)
    if c <= -3: break
else: sys.exit(f"crête {c} dBFS même en {debit}")
if image(F) != image(S): S.unlink(); sys.exit("la piste vidéo n'est pas identique : version refusée")
print(f"{S} : image copiée à l'identique, crête {c} dBFS, {S.stat().st_size / 1e6:.1f} Mo")
