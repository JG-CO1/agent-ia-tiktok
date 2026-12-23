"""Enlève des mots en trop d'une voix DÉJÀ enregistrée, sans rien régénérer et sans toucher à la durée (corrections de Gabriel du 23 décembre 2026 : langage dosé, voix gardées).
python3 scripts/lots/muet.py <id> <indice> [<indice>…]   (indices globaux dans minutage.mots ; « 100-101 » pour un groupe)
Le mot devient silencieux dans voix.mp3 et voix-assemblee.wav (coupe posée au creux du son, fondus de 12 ms), il est marqué `muet` dans minutage.json (les sous-titres le sautent,
les repères des plans ne bougent pas) et il sort du texte du récit. L'original reste dans voix-avant-coupe.mp3. Affiche le niveau aux deux bords : un bord fort = mot collé au voisin, à écouter."""
import json, os, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
id_, D = sys.argv[1], Path("histoires/sorties") / sys.argv[1]
G = [tuple(int(x) for x in a.split("-")) if "-" in a else (int(a), int(a)) for a in sys.argv[2:]]
m = json.loads((D / "minutage.json").read_text()); M = m["mots"]; F = Path(f"histoires/recits/{id_}.json"); r = json.loads(F.read_text())
if not (D / "voix-avant-coupe.mp3").exists(): shutil.copyfile(D / "voix.mp3", D / "voix-avant-coupe.mp3")
lire = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).copy()
x = lire(D / "voix.mp3"); dec = -(r.get("decalage_mots") or 0)  # le minutage est avancé de ce délai par rapport au son
pas = SR // 200  # 5 ms
niv = np.sqrt((x[: len(x) // pas * pas].reshape(-1, pas) ** 2).mean(1) + 1e-12); ref = np.percentile(niv[niv > 1e-3], 90)
creux = lambda a, b: (lambda i, j: i + int(np.argmin(np.convolve(niv[i:j], np.ones(3) / 3, "same"))))(int(max(0, a) * 200), max(int(max(0, a) * 200) + 2, int(b * 200)))
gain = np.ones(len(x), np.float32); f = int(0.012 * SR); nu = lambda t: re.sub(r"[^\wàâäéèêëîïôöùûüç'’-]", "", t.lower())
for a, b in G:
    av = M[a - 1]["fin"] if a else 0; ap = M[b + 1]["debut"] if b + 1 < len(M) else m["duree"]
    i = creux(min(av, M[a]["debut"]) + dec - 0.05, M[a]["debut"] + dec + 0.06); j = creux(M[b]["fin"] + dec - 0.06, max(ap, M[b]["fin"]) + dec + 0.03)
    if 20 * np.log10(max(niv[i], niv[j]) / ref) > -17:
        print(f"REFUSÉ « {' '.join(q['texte'] for q in M[a:b + 1])} » ({i * 0.005:.2f} → {j * 0.005:.2f} s) : collé au mot voisin ({20 * np.log10(niv[i] / ref):.0f} et {20 * np.log10(niv[j] / ref):.0f} dB)"); continue
    s, e = i * pas, j * pas; g = np.zeros(e - s, np.float32); g[:f] = np.linspace(1, 0, f) ** 2; g[-f:] = np.linspace(0, 1, f) ** 2; gain[s:e] = np.minimum(gain[s:e], g)
    dit = " ".join(q["texte"] for q in M[a:b + 1]); print(f"« {dit} » {s / SR:.2f} → {e / SR:.2f} s ; bords à {20 * np.log10(niv[i] / ref):.0f} et {20 * np.log10(niv[j] / ref):.0f} dB")
    for q in M[a:b + 1]: q["muet"] = True
    # le texte : on retire la suite de mots dans la bonne réplique de la bonne scène
    motif = r"\s*,?\s*" + r"\s+".join(re.escape(re.sub(r"[.,;:!?…]+$", "", q["texte"])) for q in M[a:b + 1]) + r"(?=[\s.,;:!?…]|$)"
    sc = r["scenes"][M[a]["scene"]]; fait = 0
    for o in [sc] + sc.get("repliques", []):
        n, k = re.subn(motif, "", o["texte"], count=1); n = re.sub(r"^\s*[,!?.…]+\s*", "", n); n = re.sub(r",\s*([.!?…])", r"\1", n); n = re.sub(r"(?<!\.)\.\.(?!\.)", ".", n); n = re.sub(r"([.!?…])\s+[.,;:!?…]+(?=\s|$)", r"\1", n)
        if k: o["texte"] = n[:1].upper() + n[1:]; fait += 1
    print("   texte :", fait, "endroit(s) ;", sc["texte"][:150])
y = x * gain
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(D / "voix.n.mp3")], input=y.astype(np.float32).tobytes(), check=True); os.replace(D / "voix.n.mp3", D / "voix.mp3")
for p, o, ind in ((D / "minutage.json", m, 2), (F, r, 2)):
    t = p.with_suffix(".n"); t.write_text(json.dumps(o, ensure_ascii=False, indent=ind) + "\n"); os.replace(t, p)
