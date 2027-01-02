#!/usr/bin/env python3
"""Le Dernier Prénom : LE FILM (Gabriel, 2 janvier 2027 : « un condensé de tous les épisodes pour en faire une longue vidéo »).
Les six épisodes à la suite, tels qu'ils ont été validés : un fondu entre deux épisodes, le titre de chacun affiché à son début. Aucune image refaite.
  python3 scripts/longue/film_prenom.py <sortie.mp4> [dossier des chapitres]
Le film pèse trop lourd pour le dépôt (plus de 100 Mo) : il se refabrique avec cette commande. Le fichier des chapitres (pour la description YouTube) va dans le dossier donné."""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
EPISODES = [("output/dernier-prenom-ep1/EPISODE_1_LE_VOLET.mp4", "Le volet"), ("output/dernier-prenom-ep2/EPISODE_2_CELUI_QU_ON_NE_TOUCHE_PAS.mp4", "Celui qu'on ne touche pas"), ("output/dernier-prenom-ep3/EPISODE_3_QUATRE_COUPS.mp4", "Quatre coups"),
            ("output/dernier-prenom-ep4/EPISODE_4_PLUS_GRANDE.mp4", "Plus grande"), ("output/dernier-prenom-ep5/EPISODE_5_CHEZ_MINUIT.mp4", "Chez Minuit"), ("output/dernier-prenom-ep6/EPISODE_6_LE_DERNIER_PRENOM.mp4", "Le dernier prénom")]
FONDU = 0.4   # secondes de fondu au noir à la fin de chaque épisode, et d'ouverture au suivant


def duree(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True, check=True).stdout)


def titre(i, nom, sortie):
    """le bandeau du début : « ÉPISODE n » en orange, le titre en blanc, contour sombre ; le premier porte aussi le nom de la série"""
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = 300

    def ligne(s, taille, coul, y):
        t = taille
        while ImageFont.truetype(POLICE, t).getlength(s) > 960: t -= 2
        d.text((540, y), s, coul, ImageFont.truetype(POLICE, t), "mm", stroke_width=round(t * .16), stroke_fill=(11, 10, 28, 255)); return t

    if i == 0: y += ligne("LE DERNIER PRÉNOM", 104, (255, 255, 255, 255), y) + 14
    y += ligne(f"ÉPISODE {i + 1}", 58, (255, 122, 28, 255), y) + 22; ligne(nom.upper(), 76 if i else 64, (255, 255, 255, 255), y); im.save(sortie)


def main():
    sortie = sys.argv[1]; tmp = Path(tempfile.mkdtemp()); D = [duree(f) for f, _ in EPISODES]; cmd = ["ffmpeg", "-v", "error", "-y"]; filtres, fin = [], ""
    for f, _ in EPISODES: cmd += ["-i", f]
    for i, (_, nom) in enumerate(EPISODES): p = tmp / f"t{i}.png"; titre(i, nom, p); cmd += ["-loop", "1", "-t", "4", "-i", str(p)]
    n = len(EPISODES)
    for i, d in enumerate(D):
        filtres.append(f"[{i}:v]fps=30,format=yuv420p,setsar=1,fade=t=in:st=0:d={FONDU if i else .2},fade=t=out:st={d - FONDU:.3f}:d={FONDU}[b{i}]")
        filtres.append(f"[{n + i}:v]format=rgba,fade=t=in:st=0.5:d=0.25:alpha=1,fade=t=out:st=3.3:d=0.35:alpha=1[t{i}]")
        filtres.append(f"[b{i}][t{i}]overlay=eof_action=pass[v{i}]")
        filtres.append(f"[{i}:a]aresample=48000,afade=t=in:st=0:d=0.12,afade=t=out:st={d - FONDU:.3f}:d={FONDU}[a{i}]"); fin += f"[v{i}][a{i}]"
    filtres.append(f"{fin}concat=n={n}:v=1:a=1[v][a0]"); filtres.append("[a0]alimiter=limit=0.66:level=false[a]")   # la crête reste sous −3 dBFS, même après le passage en AAC
    cmd += ["-filter_complex", ";".join(filtres), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-maxrate", "6000k", "-bufsize", "12000k", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sortie]
    subprocess.run(cmd, check=True)
    # les chapitres, pour la description
    t, lignes = 0.0, []
    for (_, nom), d in zip(EPISODES, D): lignes.append(f"{int(t // 60)}:{int(t % 60):02d} Épisode {len(lignes) + 1} : {nom}"); t += d
    texte = "\n".join(lignes); print(texte); print(f"durée : {int(t // 60)} min {int(t % 60):02d}")
    if len(sys.argv) > 2: Path(sys.argv[2]).mkdir(parents=True, exist_ok=True); (Path(sys.argv[2]) / "chapitres.txt").write_text(texte + "\n")


if __name__ == "__main__": main()
