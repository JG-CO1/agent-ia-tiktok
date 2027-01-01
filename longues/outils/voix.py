"""La voix d'un épisode.
   voix.py <épisode> estime                     minutage provisoire, sans voix : pour préparer les images sans rien dépenser
   voix.py <épisode> pose <prise.wav> <mots.json>   la vraie voix : silences réglés, chaque mot daté
Écrit <épisode>/minutage.json ; « pose » écrit aussi <épisode>/sorties/voix.wav."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from synthe import SR, ecrit
ep, mode = sys.argv[1:3]; X = json.load(open(f"{ep}/texte.json")); T, AV, AP = X["phrases"], X["avant"], X["apres"]; VIT = float(os.environ.get("VITESSE", "1.08"))
def lit(src, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
E, t = [], .15
if mode == "estime":
    for i, q, s in T:
        t += AV.get(i, 0); m = []
        for w in s.split():
            if w in "?!:;" and m: m[-1][0] += " " + w; t += .18; continue
            d = .10 + .056 * len(w.strip(".,!?…:")); m.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".!?" else .16 if w[-1] in ",:" else 0)
        E.append({"id": i, "qui": q, "t0": m[0][1], "t1": m[-1][2], "mots": m}); t = m[-1][2] + .22 + AP.get(i, 0)
else:
    x, W = lit(sys.argv[3]), json.load(open(sys.argv[4])); out = np.zeros(int(560 * SR)); fo = int(.006 * SR); os.makedirs(f"{ep}/sorties", exist_ok=True); tmp = f"{ep}/sorties/_p.wav"; W = dict(W)
    for i, _, s in T:   # l'ordre du texte peut changer sans refaire la voix ; une phrase Q reprend des mots déjà dits
        if i[0] != 'Q': continue
        s = s.replace(' ?', '?').split(); C = [M[k:k + len(s)] for j, M in W.items() if j[0] != 'Q' for k in range(len(M))]; W[i] = next(c for c in C if [w[0].replace(' ?', '?') for w in c] == s)
    assert {i for i, *_ in T} == set(W), 'phrases sans voix ou en trop'
    for i, q, _ in T:
        M = W[i]
        a, b = max(0, M[0][1] - .05), M[-1][2] + .12; y = x[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f * 4:] *= np.linspace(1, 0, f * 4); co = []
        for k in range(len(M) - 1):   # les silences trop longs de la prise sont raccourcis
            g = .46 if M[k][0][-1] in ".!?…" else .28
            if M[k + 1][1] - M[k][2] > g: co.append((int((M[k][2] - a + g * .55) * SR), int((M[k + 1][1] - a - g * .45) * SR)))
        z, p0 = None, 0
        for c, d in co + [(len(y), len(y))]:
            p = y[p0:c]; p0 = d; z = p if z is None else np.concatenate([z[:-fo], z[-fo:] * np.linspace(1, 0, fo) + p[:fo] * np.linspace(0, 1, fo), p[fo:]])
        ecrit(tmp, z, None); z = lit(tmp, f"atempo={VIT}")
        f = z[np.abs(z) > .02]; z *= min(2.0, max(.5, .11 / (np.sqrt(np.mean(f ** 2)) + 1e-9)))   # tous les personnages au même volume
        def pos(u): n = [(d - c) / SR for c, d in co if (u - a) * SR >= d - 1]; return (u - a - sum(n) - fo / SR * len(n)) / VIT
        t += AV.get(i, 0); out[int(t * SR):int(t * SR) + len(z)] += z; m = [[w, round(t + pos(u), 3), round(t + pos(v), 3)] for w, u, v in M]
        E.append({"id": i, "qui": q, "t0": m[0][1], "t1": m[-1][2], "mots": m}); t = m[-1][2] + .16 + AP.get(i, 0)
D = round(E[-1]["t1"] + 11, 2)   # 11 s : fondu et écran de fin
if mode != "estime":
    ecrit(f"{ep}/sorties/_b.wav", out[:int(D * SR)], .8)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{ep}/sorties/_b.wav", "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=140:makeup=2,loudnorm=I=-16:TP=-3:LRA=9", "-ar", "44100", f"{ep}/sorties/voix.wav"], stdin=subprocess.DEVNULL, check=True)
json.dump({"duree": D, "phrases": E}, open(f"{ep}/minutage.json", "w"), ensure_ascii=False); print("durée %d min %02d, %d mots, %d caractères" % (D // 60, D % 60, sum(len(e["mots"]) for e in E), sum(len(s) for *_, s in T)))
