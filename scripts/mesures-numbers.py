#!/usr/bin/env python3
"""Mesures du mix d'essai « Numbers » (sortie de scripts/mix-essai-numbers.ts) : voix contre musique/bruitages (loudness momentané EBU R128, par scène),
silences, crêtes, loudness intégré, soustraction de la voix par moindres carrés.   python3 scripts/mesures-numbers.py <dossier> <ecole|toise>"""
import sys, re, json, subprocess, tempfile, os
import numpy as np

dossier, qui = sys.argv[1], sys.argv[2]
ident = "ecole-diapason" if qui == "ecole" else "regle-toise"
m = json.load(open(f"histoires/sorties/{ident}/minutage.json"))
SR = 48000

def charge(nom):
    return np.fromfile(os.path.join(dossier, nom), dtype="<f4", offset=44).reshape(-1, 2)[:, 0].astype(np.float64)

def momentane(nom):
    """Série (t, M) du loudness momentané (fenêtre 400 ms, pas de 100 ms) via ffmpeg ebur128."""
    with tempfile.NamedTemporaryFile(suffix=".txt", delete=False) as f:
        chemin = f.name
    subprocess.run(["ffmpeg", "-nostats", "-v", "error", "-i", os.path.join(dossier, nom), "-af", f"ebur128=metadata=1,ametadata=mode=print:file={chemin}", "-f", "null", "-"], check=True)
    t, v = [], []
    cur = None
    for ln in open(chemin):
        mm = re.search(r"pts_time:([0-9.]+)", ln)
        if mm:
            cur = float(mm.group(1))
        mm = re.search(r"lavfi.r128.M=(-?[0-9.]+|-inf|nan)", ln)
        if mm and cur is not None:
            t.append(cur)
            v.append(-120.0 if mm.group(1) in ("-inf", "nan") else float(mm.group(1)))
    os.unlink(chemin)
    return np.array(t), np.array(v)

def integre(nom):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", os.path.join(dossier, nom), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[0-9.]+) LUFS", r)[-1]
    p = re.findall(r"Peak:\s+(-?[0-9.]+) dBFS", r)[-1]
    return float(i), float(p)

def db(x):
    return 20 * np.log10(np.maximum(x, 1e-9))

tv, Mv = momentane("voix.wav")
_, Mm = momentane("musique.wav")
_, Ms = momentane("sfx.wav")
_, Mo = momentane("sons.wav")
n = min(len(Mv), len(Mm), len(Ms), len(Mo))
tv, Mv, Mm, Ms, Mo = tv[:n], Mv[:n], Mm[:n], Ms[:n], Mo[:n]
parole = Mv > -24.0  # fenêtres où la voix parle franchement (les creux entre mots, plus bas, sont écartés)
print(f"== {ident} : {len(tv)*0.1:.1f} s ; fenêtres de parole : {parole.sum()} / {n}")
print("scène  début-fin        parole  voix M(med)  musique M(med)  écart voix-musique med / pire(p10)   écart voix-sons med / pire(p10)   %<8LU(musique)")
for i, s in enumerate(m["scenes"]):
    a, b = s["debut"], (m["scenes"][i + 1]["debut"] if i + 1 < len(m["scenes"]) else m["duree"])
    k = parole & (tv >= a) & (tv < b)
    if k.sum() < 3:
        continue
    dm = Mv[k] - Mm[k]
    do = Mv[k] - Mo[k]
    print(f"{i+1:>3}  {a:6.1f}-{b:6.1f}   {k.sum():4d}   {np.median(Mv[k]):7.1f}      {np.median(Mm[k]):7.1f}        {np.median(dm):6.1f} / {np.percentile(dm,10):6.1f}               {np.median(do):6.1f} / {np.percentile(do,10):6.1f}             {100*np.mean(dm<8):4.0f}%")
k = parole
print(f"TOTAL parole : écart voix-musique médian {np.median(Mv[k]-Mm[k]):.1f} LU (p10 {np.percentile(Mv[k]-Mm[k],10):.1f}) ; voix-sons médian {np.median(Mv[k]-Mo[k]):.1f} (p10 {np.percentile(Mv[k]-Mo[k],10):.1f}) ; fenêtres < 8 LU (sons) : {100*np.mean((Mv[k]-Mo[k])<8):.0f} %, < 10 LU : {100*np.mean((Mv[k]-Mo[k])<10):.0f} %")

for nom in ["voix.wav", "musique.wav", "sfx.wav", "sons.wav", "mix.wav"]:
    i, p = integre(nom)
    x = charge(nom)
    print(f"{nom:12s} LUFS intégré {i:6.1f}   crête vraie {p:6.1f} dBFS   crête échantillon {db(np.abs(x).max()):6.1f} dBFS")

# soustraction de la voix par moindres carrés : mix = g * voix + sons
mix, voix, sons = charge("mix.wav"), charge("voix.wav"), charge("sons.wav")
g = float(np.dot(mix, voix) / np.dot(voix, voix))
res = mix - g * voix
print(f"moindres carrés : mix = {g:.4f} * voix + résiduel ; résiduel vs sons.wav : erreur {db(np.sqrt(np.mean((res - sons) ** 2))):.1f} dBFS (≈ -inf attendu), RMS résiduel {db(np.sqrt(np.mean(res**2))):.1f} dBFS")

def rms(a, b, x=sons):
    seg = x[int(a * SR): int(b * SR)]
    return db(np.sqrt(np.mean(seg ** 2))) if len(seg) else -120
def pk(a, b, x=sons):
    seg = x[int(a * SR): int(b * SR)]
    return db(np.abs(seg).max()) if len(seg) else -120
spans = json.load(open(os.path.join(os.path.dirname(__file__), "mesures-numbers.json")))[qui] if os.path.exists(os.path.join(os.path.dirname(__file__), "mesures-numbers.json")) else {}
for nom, (a, b) in spans.items():
    print(f"  {nom:38s} {a:6.2f}-{b:6.2f} s : sons RMS {rms(a,b):7.1f} dBFS, crête {pk(a,b):7.1f} dBFS ; voix RMS {rms(a,b,voix):7.1f}")
