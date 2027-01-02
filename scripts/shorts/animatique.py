#!/usr/bin/env python3
"""Maquette d'un Short : images fixes, voix, bruitages et sous-titres mot à mot.
python3 scripts/shorts/animatique.py <dossier de voix> <sortie.mp4> <image@début> <image@début> …"""
import json, subprocess, sys, tempfile
from pathlib import Path
COUL = {"hugo": "FFFFFF", "david": "3FD8FF", "jeunot": "9BFF7A", "adrien": "C6FF19", "adina": "4FD6FF", "clement": "4A4AFF", "jeanne": "D9A6FF", "raphael": "3C8CFF"}  # bleu, vert, rouge : ordre du format ASS
h = lambda t: "%d:%02d:%05.2f" % (t // 3600, t % 3600 // 60, t % 60)
def sous_titres(J):
    """fichier ASS : trois mots au plus, le mot dit s'allume ; J["marges"] = [[début, fin, hauteur depuis le bas]] écarte le texte d'un objet à voir"""
    A = ["[Script Info]", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "[V4+ Styles]", "Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Bold", "Style: S,Inter Display Black,88,&H00FFFFFF,&H000A0708,1,9,0,2,40,40,430,0", "[Events]", "Format: Layer,Start,End,Style,MarginV,Text"]
    for l in J["lignes"]:
        G = []
        for m in l.get("mots", []):
            if m[0] in "!?" and G: G[-1][-1] = [G[-1][-1][0] + " " + m[0], G[-1][-1][1], m[2]]; continue
            if not G or len(G[-1]) == 3 or sum(len(x[0]) + 1 for x in G[-1]) + len(m[0]) > 17 or G[-1][-1][0][-1] in ".…!?": G.append([])
            G[-1].append(m)
        for i, g in enumerate(G):
            bout = G[i + 1][0][1] if i + 1 < len(G) else l["b"] + .15
            for k in range(len(g)):
                u, v = g[k][1], g[k + 1][1] if k + 1 < len(g) else bout
                A.append("Dialogue: 0,%s,%s,S,%d,%s" % (h(u), h(v), next((c for a, b, c in J.get("marges", []) if a <= g[0][1] < b), 0), " ".join(("{\\1c&H%s&}" % (COUL[l["voix"]] if j <= k else "B8B0AC")) + w[0] for j, w in enumerate(g))))
    return "\n".join(A)

if __name__ == "__main__":
    D, S = Path(sys.argv[1]), sys.argv[2]; R = Path(__file__).resolve().parents[2]; J = json.loads((D / "minutage.json").read_text()); fin = J["duree"]; P = [(p.rsplit("@", 1)[0], float(p.rsplit("@", 1)[1])) for p in sys.argv[3:]]
    t = Path(tempfile.mkdtemp()); (t / "s.ass").write_text(sous_titres(J)); E, F = [], ""
    for i, (p, a) in enumerate(P):
        n = round(((P[i + 1][1] if i + 1 < len(P) else fin) - a) * 24); E += ["-i", p]; F += f"[{i}:v]scale=2160:-1,zoompan=z='1+0.10*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s=1080x1920:fps=24,setsar=1[v{i}];"
    F += "".join(f"[v{i}]" for i in range(len(P))) + f"concat=n={len(P)},ass={t}/s.ass:fontsdir={R}/video/public/fonts,format=yuv420p[v];[{len(P)}:a][{len(P) + 1}:a]amix=2:normalize=0,volume=5dB,alimiter=limit=0.52:level=disabled:attack=2:release=60[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *E, "-i", str(D / "voix.wav"), "-i", str(D / "effets.wav"), "-filter_complex", F, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "320k", "-t", str(fin), "-movflags", "+faststart", S], check=True)
