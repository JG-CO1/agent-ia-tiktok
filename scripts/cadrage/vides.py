"""Plans vides (caméra derrière un mur ou dans un meuble), que controle-cadrage.ts ne voit pas : un croquis au quart, au milieu et à la fin de chaque plan, puis on cherche les images presque unies.
python3 scripts/cadrage/vides.py <id> [--plans a,b]      |      python3 scripts/cadrage/vides.py --video <mp4>…"""
import json, subprocess, sys, os, tempfile, time
import numpy as np
from PIL import Image
SEUIL = 0.72  # part de l'image couverte par une seule teinte
def uni(im):
    a = np.asarray(im.convert("RGB").resize((96, 96))).astype(int)[8:80]; q = (a // 24) @ np.array([1, 16, 256]); v, n = np.unique(q, return_counts=True)
    g = np.asarray(im.convert("L").resize((96, 96))).astype(int)[8:80]; bords = ((np.abs(np.diff(g, axis=1)) > 10).mean() + (np.abs(np.diff(g, axis=0)) > 10).mean()) / 2
    return n.max() / q.size, bords
def suspect(u, b): return u > SEUIL or b < 0.012
if sys.argv[1] == "--video":
    for f in sys.argv[2:]:
        d = tempfile.mkdtemp(); subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "fps=2,scale=192:-2", f"{d}/%05d.png"], check=True)
        for n in sorted(os.listdir(d)):
            u, b = uni(Image.open(f"{d}/{n}"))
            if suspect(u, b): print(f"{os.path.basename(f)} à {(int(n[:5]) - 1) / 2:.1f} s : image presque vide (teinte {u:.0%}, bords {b:.1%})")
    sys.exit()
ID = sys.argv[1]; L = json.load(open(f"histoires/sorties/{ID}/cadrage.json"))["lignes"]
if "--plans" in sys.argv: P = sys.argv[sys.argv.index("--plans") + 1].split(","); L = [l for l in L if l["plan"] in P]
T = [(l["plan"], round(l["debut"] + (l["fin"] - l["debut"]) * k, 2)) for l in L for k in (0.06, 0.5, 0.94)]; W, C, N, mal = 192, 8, 96, 0
for i in range(0, len(T), N):
    lot = T[i:i + N]; f = f"/tmp/vides-{ID}-{i}.jpg"
    for essai in range(6):  # un autre décor en cours d'écriture peut casser le chargement quelques secondes
        r = subprocess.run(["npx", "tsx", "scripts/croquis.ts", ID, ",".join(str(t) for _, t in lot), f, str(C), str(W)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if r.returncode == 0: break
        time.sleep(20)
    else: sys.exit("croquis impossible après six essais")
    im = Image.open(f); w = im.width / (C if im.width > 0.95 * C * W else min(C, len(lot))); h = im.height / -(-len(lot) // C)
    for k, (p, t) in enumerate(lot):
        x, y = (k % C) * w, (k // C) * h; u, b = uni(im.crop((int(x) + 3, int(y) + 3, int(x + w) - 3, int(y + h) - 3)))
        if suspect(u, b): mal += 1; print(f"{ID} {p} à {t} s : image presque vide (teinte {u:.0%}, bords {b:.1%})")
print(f"{ID} : {len(T)} images regardées, {mal} suspecte(s)")
