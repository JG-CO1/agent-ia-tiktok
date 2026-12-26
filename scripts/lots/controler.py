"""Contrôles réels d'un Short livré : python3 scripts/lots/controler.py <lot> <id> [dossier_planches]
Mesure le MP4 de output/ (ffprobe, décodage complet, noir, figé, silence, loudness, synchro voix/mixage, coupes face au découpage, physique 3D),
affiche les résultats en JSON et écrit deux planches (24 images réparties ; 1 image au milieu de chaque plan) à relire à l'œil."""
import json, math, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from flashs import coupes as coupes_prevues, flashs, lire
from familier import compter as compter_familier
from fluidite import mesurer as mesurer_fluidite
from ouverture import mesurer as mesurer_ouverture
from clignote import mesure as mesurer_clignote

lot, id_ = sys.argv[1], sys.argv[2]
# Le code figé qui a servi au rendu, s'il est encore là : mêmes plans que le MP4, et un autre monde en travaux ne peut pas fausser les mesures.
# Après une retouche (retouche-plans.sh), c'est le code de la retouche qui fait foi : le plus récent des deux.
FIGES = [f for f in (f"/tmp/lot{lot}-tranches/{id_}/code", f"/tmp/retouche-plans/{id_}/code") if os.path.isfile(f"{f}/.fige")]
if FIGES: os.chdir(max(FIGES, key=lambda f: os.path.getmtime(f"{f}/.fige")))
D = Path(sys.argv[3] if len(sys.argv) > 3 else "/tmp/controles"); D.mkdir(parents=True, exist_ok=True)
Path(f"histoires/sorties/{id_}/controles.json").unlink(missing_ok=True)  # un contrôle qui échoue ne laisse jamais les mesures d'une ancienne version
v = json.load(open(f"scripts/lots/lot{lot}.json"))["videos"][id_]
F = f"output/{v['dossier']}/{v['fichier']}"
min_ = json.load(open(f"histoires/sorties/{id_}/minutage.json"))
R = {"fichier": F, "Mo": round(Path(F).stat().st_size / 1e6, 1)}
run = lambda *a: subprocess.run(a, capture_output=True, text=True)

p = json.loads(run("ffprobe", "-v", "error", "-count_packets", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration,sample_rate,channels", "-of", "json", F).stdout)["streams"]
R["flux"] = p
R["images_attendues"] = math.ceil(round(min_["duree"] * 30, 3))
e = run("ffmpeg", "-hide_banner", "-nostats", "-i", F, "-vf", "blackdetect=d=0.3:pix_th=0.08,freezedetect=n=-60dB:d=1.5,scdet=t=6:s=0", "-af", "silencedetect=n=-45dB:d=1.2,ebur128=peak=true", "-f", "null", "-").stderr
R["erreurs"] = [l for l in e.splitlines() if re.search(r"error|invalid|corrupt", l, re.I)]
R["noir"] = re.findall(r"black_start:\S+ black_end:\S+", e)
R["fige"] = re.findall(r"freeze_(?:start|end): \S+", e)
R["silence"] = re.findall(r"silence_(?:start|end): [\d.]+", e)
f = e[e.rfind("Summary:"):]
R["loudness"] = {k: re.search(r, f).group(1) for k, r in {"I": r"I:\s+(-?[\d.]+)", "LRA": r"LRA:\s+(-?[\d.]+)", "crete": r"Peak:\s+(-?[\d.]+)"}.items()}

# Musique (consignes permanentes du 26 décembre 2026) : la différence entre la piste normale et la piste sans musique donne la musique seule.
def mesurer_musique():
    N, S = f"histoires/sorties/{id_}/audio-normal.m4a", f"histoires/sorties/{id_}/audio-sans-musique.m4a"
    if not (os.path.exists(N) and os.path.exists(S)): return None
    lit = lambda f: np.frombuffer(run_b("ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"), np.float32)
    x, y = lit(N), lit(S); n = min(len(x), len(y)); m = x[:n] - y[:n]; vx = lit(f"video/public/histoires/{id_}.mp3")[:n]
    db = lambda z: round(20 * math.log10(float(np.sqrt(np.mean(z ** 2))) + 1e-6), 1)
    parle = np.zeros(n, bool)
    for w in min_["mots"]: parle[int(w["debut"] * 16000):int(w["fin"] * 16000)] = True
    parle[len(vx):] = False; k = 800; e = np.sqrt(np.convolve(m ** 2, np.ones(k) / k, "same"))[::160]  # niveau de la musique, tous les centièmes de seconde
    bas, creux, d0 = e < 0.0015, [], None
    for i, b in enumerate(list(bas) + [False]):
        if b and d0 is None: d0 = i
        if not b and d0 is not None:
            if (i - d0) / 100 >= 0.45 and i / 100 < n / 16000 - 1.6: creux.append([round(d0 / 100, 2), round(i / 100, 2)])
            d0 = None
    return {"voix_dB": db(vx[parle[:len(vx)]]), "musique_sous_la_voix_dB": db(m[parle]), "ecart_dB": round(db(vx[parle[:len(vx)]]) - db(m[parle]), 1), "coupures": creux}
run_b = lambda *a: subprocess.run(a, capture_output=True).stdout
R["musique"] = mesurer_musique()
SM = F.replace(".mp4", "_SANS_MUSIQUE.mp4")
PISTE = f"histoires/sorties/{id_}/audio-sans-musique.m4a"
# Absente ou plus vieille que la vidéo ou que sa piste : on la refait ici (image copiée), pour contrôler en une seule fois les deux fichiers livrés (jamais pour les lots livrés avant la consigne).
if (not lot.isdigit() or int(lot) >= 50) and os.path.exists(PISTE) and (not os.path.exists(SM) or os.path.getmtime(SM) < max(os.path.getmtime(F), os.path.getmtime(PISTE))):
    subprocess.run(["python3", "scripts/lots/version-sans-musique.py", F, PISTE], check=True)
if os.path.exists(SM):
    md5 = lambda f: run("ffmpeg", "-v", "error", "-i", f, "-map", "0:v:0", "-c", "copy", "-f", "md5", "-").stdout.strip()
    z = run("ffmpeg", "-hide_banner", "-nostats", "-i", SM, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-").stderr; z = z[z.rfind("Summary:"):]
    R["sans_musique"] = {"fichier": SM, "image_identique": md5(F) == md5(SM) != "", "I": re.search(r"I:\s+(-?[\d.]+)", z).group(1), "crete": re.search(r"Peak:\s+(-?[\d.]+)", z).group(1)}

son = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(float)
a, b = son(f"video/public/histoires/{id_}.mp3"), son(F)
R["synchro"] = []
for t in (3, min_["duree"] / 2, min_["duree"] - 9):
    i, n, m = int(t * 16000), 64000, 1600
    x = a[i:i + n]; y = b[i - m:i + n + m]
    c = np.correlate(y, x, "valid"); k = int(np.argmax(c))
    z = y[k:k + len(x)]
    R["synchro"].append({"t": round(t, 1), "decalage_ms": round((k - m) / 16, 1), "corr": round(float(c[k] / (np.linalg.norm(x) * np.linalg.norm(z) + 1e-9)), 2)})

plans = [(g[0], float(g[1]), float(g[2])) for g in re.findall(r"^(\S+)\s+([\d.]+) s\s+([\d.]+) s", run("npx", "tsx", "scripts/histoire.ts", "plans", id_).stdout, re.M)]
coupes = [float(x) for x in re.findall(r"lavfi\.scd\.time: ([\d.]+)", e)]
if not plans: sys.exit("CONTRÔLE IMPOSSIBLE : le découpage ne se charge pas (monde en travaux ?), relancer.")
R["plans"] = len(plans)
R["coupes_vues"] = f"{sum(any(abs(c - q[1]) < 0.1 for c in coupes) for q in plans[1:])}/{len(plans) - 1}"
R["images_flash"] = [q[0] for q in flashs(lire(F), coupes_prevues(id_))]  # doit être vide, sinon flashs.py --reparer
R["coupes_hors_plan"] = [c for c in coupes if not any(abs(c - q[1]) < 0.1 for q in plans)]
R["fluidite"] = mesurer_fluidite(F, id_)  # 30 i/s constants, rien d'immobile plus de 1,5 s, du mouvement autour des coupes, pas de saut (ordres du 23 décembre)
R["plan_le_plus_long"] = max(plans, key=lambda q: q[2])

# Physique (obligatoire depuis le lot 35, docs/PHYSIQUE-3D.md) : une alerte grave interdit la livraison.
g = run("npx", "tsx", "scripts/controle-physique.ts", id_)
R["physique"] = next((l for l in g.stdout.splitlines() if "grave(s)" in l), "détecteur muet : " + g.stderr[-200:])
R["physique_ok"] = g.returncode == 0
if "grave(s)" not in R["physique"]: sys.exit("CONTRÔLE IMPOSSIBLE : le détecteur de physique ne se charge pas (monde en travaux ?), relancer.\n" + g.stderr[-600:])

# Personnages entiers, ouverture, langage (corrections de Gabriel du 23 décembre 2026)
run("npx", "tsx", "scripts/controle-cadrage.ts", id_)
C = json.load(open(f"histoires/sorties/{id_}/cadrage.json"))
R["cadrage"] = {**{k: C[k] for k in ("plans", "avec_personnage", "entiers", "coupes", "gros_plans", "graves", "moyennes", "legeres", "objectif_atteint")},
                "fautifs": [{k: l[k] for k in ("plan", "debut", "gravite", "quoi")} for l in C["lignes"] if l["gravite"] in ("grave", "moyen")]}
R["ouverture"] = mesurer_ouverture(F, id_, str(D / f"{id_}-ouverture.jpg"))
R["familier"] = compter_familier(id_)
pire, ou = mesurer_clignote(F); R["clignote"] = {"pire": pire, "ou": ou}  # plus de 3 flashs par seconde : dangereux pour les personnes photosensibles, livraison refusée

def planche(ts, nom, col):
    im = [int(round(t * 30)) for t in ts]
    run("ffmpeg", "-v", "error", "-y", "-i", F, "-vf", "select='" + "+".join(f"eq(n,{k})" for k in im) + f"',scale=270:-2,tile={col}x{math.ceil(len(im) / col)}:padding=4", "-frames:v", "1", "-fps_mode", "passthrough", "-q:v", "3", str(D / nom))
    return str(D / nom)
d = min_["duree"]
R["planches"] = [planche([0.2 + k * (d - 0.5) / 23 for k in range(24)], f"{id_}-24.jpg", 8)]
R["planches"] += [planche([q[1] + q[2] * 0.75 for q in plans[k:k + 24]], f"{id_}-plans-{k // 24 + 1}.jpg", 8) for k in range(0, len(plans), 24)]
print(json.dumps(R, ensure_ascii=False, indent=1))
json.dump(R, open(f"histoires/sorties/{id_}/controles.json", "w"), ensure_ascii=False, indent=1)  # repris par fiches.py
num = int(lot) if lot.isdigit() else 999  # une vidéo hors lot (« test ») suit les règles les plus récentes
refus = (["alerte physique grave"] if num >= 35 and not R["physique_ok"] else []) + (["cadrage : " + str(R["cadrage"]["graves"]) + " alerte(s) grave(s), " + str(R["cadrage"]["entiers"]) + " plans entiers sur " + str(R["cadrage"]["avec_personnage"])] if num >= 37 and not R["cadrage"]["objectif_atteint"] else [])
refus += [f"{pire} flashs par seconde (3 au plus) à {ou[:6]} s"] if pire > 3 else []
if num >= 50:  # consignes permanentes du 26 décembre 2026
    if float(R["loudness"]["crete"]) > -3: refus.append(f"crête {R['loudness']['crete']} dBFS (−3 au plus)")
    if not R.get("sans_musique"): refus.append("version sans musique absente")
    elif not R["sans_musique"]["image_identique"] or float(R["sans_musique"]["crete"]) > -3: refus.append("version sans musique : image ou crête")
    if R["musique"] and R["musique"]["ecart_dB"] < 10: refus.append(f"voix seulement {R['musique']['ecart_dB']} dB au-dessus de la musique (10 au moins)")
    if R["musique"] and not R["musique"]["coupures"]: refus.append("aucune coupure de musique avant la chute")
if refus:
    sys.exit("CONTRÔLE REFUSÉ : " + " ; ".join(refus))
