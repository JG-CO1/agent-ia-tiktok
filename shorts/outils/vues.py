"""Planche contact d'un Short : une image par plan (par défaut à 60 % du plan).   python outils/vues.py s001 [part] [échelle]   -> s001/sorties/vues.jpg
   vues.py s001 im 30,60,…   des images précises ;  vues.py s001 hook   le début, 4 images par seconde pendant 9 s"""
import json, os, subprocess, sys, glob, shutil
from PIL import Image, ImageDraw
ep = sys.argv[1]; a = sys.argv[2] if len(sys.argv) > 2 else "0.6"; ech = sys.argv[3] if len(sys.argv) > 3 and a not in ("im",) else "0.34"; d = f"{ep}/sorties/vues"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
run = lambda *x: subprocess.run(["node", "outils/rendre.mjs", ep, *x], capture_output=True, text=True, stdin=subprocess.DEVNULL)
r = run("plans"); assert r.returncode == 0, r.stderr[-3000:] + r.stdout[-500:]
P = json.loads(r.stdout.strip().split("\n")[-1]); D = json.load(open(f"{ep}/minutage.json"))["duree"]; T = [max(0, p[2]) for p in P] + [D - 5.2]
if a == "im": N = {int(n): n for n in sys.argv[3].split(",")}; ech = sys.argv[4] if len(sys.argv) > 4 else "0.5"
elif a == "hook": N = {int(k * 7.5): f"{k / 4:.2f}s" for k in range(36)}
else: N = {int((T[i] + (T[i + 1] - T[i]) * float(a)) * 30): f"{p[0]}.{p[1]} {T[i + 1] - T[i]:.1f}s" for i, p in enumerate(P)}; N[int((D - 1.0) * 30)] = "fin"
L = sorted(N); k = 2; G = [L[i::k] for i in range(k) if L[i::k]]
Q = [subprocess.Popen(["node", "outils/rendre.mjs", ep, "images", d, ech, ",".join(map(str, g))], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True) for g in G]
for q in Q: e = q.communicate()[1]; assert q.returncode == 0, e[-3000:]
F = sorted(glob.glob(d + "/*.jpg")); w = 250 if a != "im" else 420; h = w * 16 // 9; c = min(len(F), 8 if a != "im" else 4); S = Image.new("RGB", (c * w, -(-len(F) // c) * h))
for i, f in enumerate(F): im = Image.open(f).resize((w, h)); g = ImageDraw.Draw(im); t = f"{N[int(os.path.basename(f)[:-4].lstrip("0") or 0)]} #{os.path.basename(f)[:-4].lstrip("0")}"; g.rectangle((0, 0, 7 * len(t) + 6, 14), fill="black"); g.text((3, 1), t, fill="yellow"); S.paste(im, (i % c * w, i // c * h))
S.save(f"{ep}/sorties/vues.jpg", quality=84); print(f"{ep}/sorties/vues.jpg", len(F), "images")
