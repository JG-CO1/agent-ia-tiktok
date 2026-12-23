"""Avant / après recadrage, plan par plan : l'ancienne vidéo (ou le croquis sans réglage) au-dessus, le croquis recadré en dessous. Sert à voir ce que le recadrage a fait PERDRE (tableau, reflet, objet dont on parle).
  python3 scripts/cadrage/avant-apres.py <id> <ancienne video muette, ou - s'il n'y en a pas> <dossier> [part du plan, 0.5] [a,b,… : seulement ces plans]   -> <dossier>/revue-N.jpg (40 plans par feuille)"""
import json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

ident, anc, dos, part = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
os.makedirs(dos, exist_ok=True)
R = json.load(open(f"video/histoire/blocs/cadrages/{ident}.json"))
L = [l for l in json.load(open(f"histoires/sorties/{ident}/cadrage.json"))["lignes"] if l["plan"] in R]
SEULS = set(sys.argv[5].split(",")) if len(sys.argv) > 5 else None
L = [l for l in L if not SEULS or l["plan"] in SEULS]
P = [(l["plan"], l["debut"] + part * (l["fin"] - l["debut"])) for l in L]
V = not ident.startswith(("sportif-", "vie-"))  # Short vertical
W, H, C = (169, 300, 14) if V else (300, 169, 8)


def croquis(c, **k):
    for _ in range(6):  # un autre décor en cours d'écriture peut casser le chargement quelques secondes
        if subprocess.run(c, capture_output=True, **k).returncode == 0: return
        time.sleep(20)
    sys.exit("croquis impossible après six essais")


def feuille(n):
    q = P[n * 40:(n + 1) * 40]
    f = f"{dos}/croquis-{n}.jpg"
    cmd = lambda x: ["npx", "tsx", "scripts/croquis.ts", ident, ",".join(f"{t:.2f}" for _, t in q), x, str(C), str(W)]
    croquis(cmd(f))
    if anc == "-":
        g = f"{dos}/brut-{n}.jpg"; croquis(cmd(g), env={**os.environ, "SANS_CADRAGE": "1"}); br = Image.open(g)
    cr = Image.open(f); lig = -(-len(q) // C); cw, ch = cr.width / C, cr.height / lig
    im = Image.new("RGB", (C * (W + 4), lig * (2 * H + 22)), "white"); d = ImageDraw.Draw(im)
    for i, (p, t) in enumerate(q):
        x, y = (i % C) * (W + 4), (i // C) * (2 * H + 22); case = (int((i % C) * cw), int((i // C) * ch), int((i % C + 1) * cw), int((i // C + 1) * ch))
        im.paste(cr.crop(case).resize((W, H)), (x, y + H)); d.text((x + 4, y + 2 * H + 4), f"{p}  {t:.1f} s", fill="black")
        if anc == "-":
            im.paste(br.crop(case).resize((W, H)), (x, y)); continue
        a = f"{dos}/a-{n}-{i}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", anc, "-frames:v", "1", "-vf", f"scale={W}:{H}", a], check=True)
        im.paste(Image.open(a), (x, y)); os.remove(a)
    im.save(f"{dos}/revue-{n}.jpg", quality=86)


with ThreadPoolExecutor(2) as ex:
    list(ex.map(feuille, range(-(-len(P) // 40))))
print(len(P), "plans,", -(-len(P) // 40), "feuilles dans", dos)
