"""Le Dernier Prénom, épisode 1 : pose les voix sur les scènes, puis découpe la bouche par scène et par personnage.
   voix_prenom.py <dossier> pose     -> voix.wav + minutage.json (puis scripts/bouche.py … ecrit, juge)
   voix_prenom.py <dossier> decoupe  -> video/public/mouvement/paroles-prenom.json"""
import json, subprocess, sys
import numpy as np
D, mode = sys.argv[1], sys.argv[2]; SR, V, DEMI = 48000, "histoires/voix/longue-prenom", 30 / 176
# scène : début dans l'épisode, premier instant joué, durée (les combats restent calés sur les demi-temps de la musique)
A = 108 * DEMI; SCENES = {"s1": (0, 0, 8.6), "s2": (8.6, 0, A + .35 - 8.6), "duelA": (A + .35, .35, 44 * DEMI - .35), "phase2": (152 * DEMI, 0, 50.5 * DEMI), "duelB": (202.5 * DEMI, 44.5 * DEMI, 13.1 - 44.5 * DEMI), "s3": (158 * DEMI + 13.1, 0, 20.3)}
LIGNES = [("00-mael", "s1", .15, "mael", "Ce soir, j'ai provoqué un homme qui n'a pas d'ombre. Ici, tu perds, on te prend ton prénom. Plus ton ombre est petite, plus t'es fort."),
 ("02-mael", "s2", .85, "mael", None), ("03-elma", "s2", 2.3, "elma", None), ("04-elma", "s2", 6.5, "elma", None), ("05-mael", "s2", 8.45, "mael", None),
 ("06-elma", "s3", 2.45, "elma", None), ("07-minuit", "s3", 7.25, "minuit", None), ("08-mael", "s3", 10.05, "mael", None), ("09-mamie", "s3", 13.9, "mamie", None), ("10-mael", "s3", 17.2, "mael", None)]
DUREE = SCENES["s3"][0] + 20.3
def lit(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, "<f4").astype(float)
def mots(d):
    d = d.get("al", d); c, a, b = d["characters"], d["character_start_times_seconds"], d["character_end_times_seconds"]; r, m, t0, t1 = [], "", 0, 0; bal = False
    for x, u, v in zip(c, a, b):
        if x == "[": bal = True
        if not bal and not x.isspace(): m, t0, t1 = m + x, (t0 if m else u), v
        if (x.isspace() or bal) and m: r.append([m, t0, t1]); m = ""
        if x == "]": bal = False
    if m: r.append([m, t0, t1])
    q = []
    for w in r:   # « ? » et « ! » restent collés au mot
        if q and all(z in "?!:.…»" for z in w[0]): q[-1][0] += " " + w[0]
        else: q.append(w)
    return q
if mode == "pose":
    x = np.zeros(int(DUREE * SR)); P = []
    for f, s, t, q, _ in LIGNES:
        y = lit(f"{V}/{f}.mp3"); e = np.sqrt(np.convolve(y ** 2, np.ones(2400) / 2400, "same")); y = y * 10 ** (-19 / 20) / np.sqrt(np.mean(y[e > e.max() * .12] ** 2)); y = np.tanh(y * 1.05) if abs(y).max() > .9 else y
        g = SCENES[s][0] + t; i = int(g * SR); n = min(len(y), len(x) - i); x[i:i + n] += y[:n]
        try: j = json.load(open(f"{V}/{f}.align.json"))
        except FileNotFoundError: j = json.load(open(f"{V}/{f}.json"))
        W = [[m, round(a + g, 3), round(b + g, 3)] for m, a, b in mots(j)]; P.append({"qui": q, "scene": s, "mots": W}); print(f, s, round(g, 2), " ".join(w[0] for w in W), W[-1][2])
    x *= min(1, .7 / abs(x).max()); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", f"{D}/voix.wav"], input=x.astype("<f4").tobytes(), check=True)
    json.dump({"duree": DUREE, "phrases": P}, open(f"{D}/minutage.json", "w"), ensure_ascii=False); print("durée", round(DUREE, 2))
else:
    M = json.load(open(f"{D}/minutage.json")); o, r = M["bouche"]["o"], M["bouche"]["r"]; B = [{"scene": p["scene"], "qui": p["qui"], "a": round(p["mots"][0][1] - SCENES[p["scene"]][0] - .1, 3), "b": round(p["mots"][-1][2] - SCENES[p["scene"]][0] + .15, 3)} for p in M["phrases"]]
    for b in B: g = round((SCENES[b["scene"]][0] + b["a"]) * 60); n = round((b["b"] - b["a"]) * 60); b["o"], b["r"] = o[g:g + n], r[g:g + n]
    json.dump({"duree": DUREE, "scenes": [[k, *v] for k, v in SCENES.items()], "bouches": B, "mots": [w for p in M["phrases"] for w in p["mots"]]}, open("video/public/mouvement/paroles-prenom.json", "w"), ensure_ascii=False); print("découpé")
