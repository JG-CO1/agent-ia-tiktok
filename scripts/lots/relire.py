"""Relecture d'un Short pendant son rendu : lit les morceaux déjà calculés (/tmp/lotNN-tranches/<id>/t-*.mp4) et compose des planches.
python3 scripts/lots/relire.py <lot> <id> <sortie.jpg> <t1,t2,…|plans> [colonnes] [largeur]   (« plans » : 55 % de chaque plan, plus 92 % si le plan dépasse 3 s)"""
import glob, json, subprocess, sys
from pathlib import Path
lot, i, sortie, quoi = sys.argv[1:5]
col, larg = int((sys.argv + ["10"])[5]) if len(sys.argv) > 5 else 10, int(sys.argv[6]) if len(sys.argv) > 6 else 216
T = sorted(glob.glob(f"/tmp/lot{lot}-tranches/{i}/t-*.mp4"))
deb = [(int(Path(f).stem[2:]), f) for f in T]
def nb(f): return int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().strip(","))
morceaux = [(a, a + nb(f), f) for a, f in deb]
if quoi == "plans":
    ts = []
    for l in json.load(open(f"histoires/sorties/{i}/cadrage.json"))["lignes"]:
        a, b = l["debut"], l["fin"]; ts.append(a + 0.55 * (b - a))
        if b - a > 3: ts.append(a + 0.92 * (b - a))
else: ts = [float(x) for x in quoi.split(",")]
from PIL import Image, ImageDraw
import io
V = []
for t in ts:
    k = round(t * 30); m = next((m for m in morceaux if m[0] <= k < m[1]), None)
    if not m: continue
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, (k - m[0]) / 30 - 0.012):.3f}", "-i", m[2], "-frames:v", "1", "-vf", f"scale={larg}:-2", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True)
    if r.stdout: V.append((t, Image.open(io.BytesIO(r.stdout)).convert("RGB")))
h = V[0][1].size[1]; n = (len(V) + col - 1) // col
P = Image.new("RGB", (col * (larg + 4), n * (h + 4)), "white")
for j, (t, im) in enumerate(V):
    d = ImageDraw.Draw(im); d.rectangle((0, 0, 58, 15), fill="black"); d.text((3, 2), f"{t:.2f}", fill="yellow"); P.paste(im, ((j % col) * (larg + 4), (j // col) * (h + 4)))
P.save(sortie, quality=86); print(sortie, len(V), "images sur", len(ts), P.size)
