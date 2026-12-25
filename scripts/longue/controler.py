"""Contrôles réels d'une vidéo longue livrée : python3 scripts/longue/controler.py <id> <dossier de livraison> [dossier des planches]
Un seul décodage de l'image (réduite) et un du son : format, nombre d'images, noir, figé, images-flash aux coupes, coupes vues, silence, niveau sonore,
synchro voix/mixage, marge de la voix, physique 3D, livrables (publication, chapitres, 6 coupes, sources, 4 miniatures). Résultat en JSON + planches à relire à l'œil.
Code de sortie 1 si un point bloquant échoue."""
import json, math, re, subprocess, sys
from pathlib import Path
import numpy as np

ID, OUT = sys.argv[1], Path(sys.argv[2])
P = Path(sys.argv[3] if len(sys.argv) > 3 else "/tmp/controles"); P.mkdir(parents=True, exist_ok=True)
F, D = str(OUT / "video_finale.mp4"), Path("histoires/sorties") / ID
M = json.loads((D / "minutage.json").read_text())
R, KO = {"fichier": F, "Mo": round(Path(F).stat().st_size / 1e6, 1)}, []
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
if R["Mo"] > 99: KO.append("fichier trop lourd pour GitHub (100 Mo)")

# en parallèle : physique, plans, niveau sonore, image réduite
W, H = 96, 54
pp = lambda *a, **k: subprocess.Popen(a, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **k)
phys = pp("npx", "tsx", "scripts/controle-physique.ts", ID, text=True)
decoup = pp("npx", "tsx", "scripts/histoire.ts", "plans", ID, text=True)
niveau = pp("ffmpeg", "-hide_banner", "-nostats", "-i", F, "-vn", "-af", "silencedetect=n=-45dB:d=2.5,ebur128=peak=true", "-f", "null", "-", text=True)
cache = P / f"{ID}-{Path(F).stat().st_size}-{int(Path(F).stat().st_mtime)}.rgb"  # image réduite gardée tant que la vidéo ne change pas (le décodage est la partie lente)
image = None if cache.exists() else pp("ffmpeg", "-v", "error", "-skip_loop_filter", "nokey", "-i", F, "-an", "-vf", f"scale={W}:{H}:flags=fast_bilinear", "-f", "rawvideo", "-pix_fmt", "rgb24", "-")

s = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,duration,sample_rate,channels", "-of", "json", F).stdout)["streams"]
R["flux"] = s
v = next(x for x in s if "width" in x)
if (v["width"], v["height"], v["r_frame_rate"]) != (1920, 1080, "30/1"): KO.append("format image")
if not any(x["codec_name"] == "aac" for x in s): KO.append("piste son absente")

if image:
    b, err = image.communicate(); err or cache.write_bytes(b)
else: b, err = cache.read_bytes(), b""
x = np.frombuffer(b, np.uint8).reshape(-1, H, W, 3).astype(np.int16); n = len(x)
R["erreurs_decodage"] = err.decode()[-300:]
att = math.ceil(round(M["duree"] * 30, 3))
R["images"] = f"{n} (attendu {att}, soit {M['duree']:.1f} s)"
if abs(n - att) > 2: KO.append("nombre d'images")
if R["erreurs_decodage"]: KO.append("erreurs de décodage")

def suites(masque, mini):  # intervalles (s) où le masque reste vrai au moins « mini » images
    z = np.flatnonzero(np.diff(np.concatenate([[0], masque.astype(int), [0]])))
    return [(round(a / 30, 2), round(c / 30, 2)) for a, c in zip(z[::2], z[1::2]) if c - a >= mini]
hors_st = x[:, : int(H * 0.74)]  # sans la bande des sous-titres
R["noir"] = suites(hors_st.max(axis=3).mean(axis=(1, 2)) < 9, 10)
ecart = np.concatenate([[1.0], np.abs(np.diff(hors_st, axis=0)).mean(axis=(1, 2, 3))])
R["fige"] = suites(ecart < 0.004, 45)

plans = [(g[0], float(g[1]), float(g[2])) for g in re.findall(r"^(\S+)\s+([\d.]+) s\s+([\d.]+) s", decoup.communicate()[0], re.M)]
R["plans"] = len(plans)
d = lambda i, j: float((np.abs(hors_st[i] - hors_st[j]).max(axis=2) > 24).mean())
flash, vues = [], 0
for q in plans[1:]:
    c = math.ceil(round(q[1] * 30, 2))
    if c + 3 >= n or c < 5: continue
    c = max((c - 1, c, c + 1), key=lambda i: d(i, i - 1) - 2 * d(i + 1, i) + (0.05 if i == c else 0))
    vues += d(c, c - 1) > 0.12
    av, ap = (d(c - 1, c - 2), max(d(c - 2, c - 3), d(c - 3, c - 4))), (d(c, c + 1), max(d(c + 1, c + 2), d(c + 2, c + 3)))
    if av[0] > 0.05 and av[0] > 2.2 * av[1] + 0.03 and d(c - 1, c) > 0.12: flash.append([q[0], c - 1])
    if ap[0] > 0.05 and ap[0] > 2.2 * ap[1] + 0.03 and d(c, c - 1) > 0.12: flash.append([q[0], c])
R["coupes_vues"] = f"{vues}/{len(plans) - 1}"
R["images_flash"] = flash  # à regarder à la main (un éclair voulu en fait partie)
R["plan_le_plus_long"] = max(plans, key=lambda q: q[2])

e = niveau.communicate()[1]; z = e[e.rfind("Summary:"):]
R["silence"] = re.findall(r"silence_(?:start|end): [\d.]+", e)
R["niveau"] = {k: float(re.search(r, z).group(1)) for k, r in {"I": r"I:\s+(-?[\d.]+)", "LRA": r"LRA:\s+(-?[\d.]+)", "crete": r"Peak:\s+(-?[\d.]+)"}.items()}
if not -18 < R["niveau"]["I"] < -13: KO.append("niveau sonore")

son = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(float)
a, y = son(str(D / "voix.mp3")), son(F)
R["synchro"] = []
for t in [M["scenes"][k]["debut"] + 4 for k in range(len(M["scenes"]))]:
    i, m = int(t * 16000), 1600
    q, w = a[i:i + 64000], y[i - m:i + 64000 + m]
    N = 1 << (len(w) + len(q)).bit_length()
    c = np.fft.irfft(np.fft.rfft(w, N) * np.conj(np.fft.rfft(q, N)), N)[: 2 * m + 1]; k = int(np.argmax(c)); u = w[k:k + len(q)]
    R["synchro"].append({"t": round(t, 1), "decalage_ms": round((k - m) / 16, 1), "corr": round(float(c[k] / (np.linalg.norm(q) * np.linalg.norm(u) + 1e-9)), 2)})
if any(abs(q["decalage_ms"]) > 60 or q["corr"] < 0.6 for q in R["synchro"]): KO.append("voix décalée ou couverte")
# marge de la voix : énergie de la voix contre le reste (mixage moins voix au meilleur gain), par tranche de 1 s où l'on parle
L = min(len(a), len(y)) // 16000
va, vy = a[: L * 16000].reshape(L, -1), y[: L * 16000].reshape(L, -1)
ea = (va ** 2).mean(1); parle = ea > (np.median(ea[ea > 100]) * 0.15 if (ea > 100).any() else 1)
g = (va * vy).sum(1) / ((va ** 2).sum(1) + 1e-9); reste = ((vy - g[:, None] * va) ** 2).mean(1)
marge = 10 * np.log10((g ** 2 * ea + 1e-9) / (reste + 1e-9))
R["marge_voix_dB"] = {"mediane": round(float(np.median(marge[parle])), 1), "secondes_faibles": [[int(i), round(float(marge[i]), 1)] for i in np.flatnonzero(parle & (marge < 3))][:40]}

o, er = phys.communicate()
R["physique"] = next((l for l in o.splitlines() if "grave(s)" in l), "détecteur muet : " + er[-200:])
if phys.returncode: KO.append("alerte physique grave")

# personnages entiers dans le cadre (correction de Gabriel du 23 décembre 2026)
run("npx", "tsx", "scripts/controle-cadrage.ts", ID)
C = json.load(open(f"histoires/sorties/{ID}/cadrage.json"))
R["cadrage"] = {**{k: C[k] for k in ("plans", "avec_personnage", "entiers", "coupes", "gros_plans", "graves", "moyennes", "legeres", "objectif_atteint")}, "fautifs": [{k: l[k] for k in ("plan", "debut", "gravite", "quoi")} for l in C["lignes"] if l["gravite"] in ("grave", "moyen")]}
if not C["objectif_atteint"]: KO.append("personnages coupés par le cadre")

pub = (OUT / "publication.txt").read_text(encoding="utf-8") if (OUT / "publication.txt").exists() else ""
R["livrables"] = {"chapitres": len(re.findall(r"^\d\d:\d\d \S", pub, re.M)), "coupes": len(re.findall(r"^Coupe \d", pub, re.M)), "script": (OUT / "script.txt").exists(), "sources": (OUT / "sources.txt").exists(), "miniatures": {}}
for f, t in {"miniature.jpg": "1280,720", "miniature_b.jpg": "1280,720", "miniature_verticale.jpg": "1080,1920", "miniature_verticale_b.jpg": "1080,1920"}.items():
    k = OUT / f; r = run("ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(k)).stdout.strip().strip(",") if k.exists() else "absente"
    R["livrables"]["miniatures"][f] = r
    if r != t or k.stat().st_size > 2e6: KO.append(f"{f} : {r}")
if R["livrables"]["coupes"] != 6 or R["livrables"]["chapitres"] < 7 or not R["livrables"]["script"] or not (R["livrables"]["sources"] or json.loads(Path(f"histoires/recits/{ID}.json").read_text(encoding="utf-8")).get("short_origine")): KO.append("textes de livraison")

# planches : une image aux trois quarts de chaque plan, 40 par page, extraites en une passe
im = sorted({min(n - 1, int((q[1] + q[2] * 0.75) * 30)) for q in plans})
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F, "-an", "-vf", "select='" + "+".join(f"eq(n,{k})" for k in im) + "',scale=320:-2,tile=8x5:padding=4", "-fps_mode", "passthrough", "-q:v", "3", str(P / f"{ID}-%d.jpg")])
R["planches"] = sorted(str(f) for f in P.glob(f"{ID}-*.jpg"))
R["BLOQUANT"] = KO
print(json.dumps(R, ensure_ascii=False, indent=1))
sys.exit(1 if KO else 0)
