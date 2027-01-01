"""La voix d'un épisode.
   voix.py <épisode> estime                     minutage provisoire, sans voix : pour préparer les images sans rien dépenser
   voix.py <épisode> pose <prise.wav> <mots.json>   la vraie voix : silences réglés, chaque mot daté
Écrit <épisode>/minutage.json ; « pose » écrit aussi <épisode>/sorties/voix.wav."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from synthe import SR, ecrit
ep, mode = sys.argv[1:3]; X = json.load(open(f"{ep}/texte.json")); T, AV, AP = X["phrases"], X["avant"], X["apres"]; CO = X0.get("ids", []) if (X0 := json.load(open(f"{ep}/coupe.json")) if os.path.exists(f"{ep}/coupe.json") else {}) else []; T = [p for p in T if p[0] not in CO]; VIT = float(os.environ.get("VITESSE", "1.0"))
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
    x, W = lit(sys.argv[3]), json.load(open(sys.argv[4])); out = np.zeros(int(560 * SR)); fo = int(.006 * SR); os.makedirs(f"{ep}/sorties", exist_ok=True); tmp = f"{ep}/sorties/_p.wav"
    en = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, "same")); bas = np.percentile(en[en > .01], 60) * 10 ** (-36 / 20); PRE, SUI = {}, {}
    for (i, A), (j, B) in zip(W, W[1:]):   # la coupe entre deux phrases : au milieu du vrai silence, pour qu'aucun son ne soit pris deux fois
        g = int(min(A[-1][1] + .1, B[0][1] - .05) * SR); h = int(max(A[-1][2] + .12, B[0][2] - .04) * SR); z = en[g:h]; n, L, c = 0, .045 * SR, g + int(np.argmin(z))
        for k, s in enumerate(np.append(z < bas, False)):
            if s: n += 1
            else:
                if n > L: L, c = n, g + k - n // 2
                n = 0
        SUI[i] = PRE[j] = c / SR
    for (i, q, _), (j, M) in zip(T, [w for w in W if w[0] not in CO], strict=True):   # coupe.json : phrases retirées après coup, sans repayer la voix
        assert i == j, (i, j)
        a, b = max(0, M[0][1] - .25, PRE.get(i, 0)), min(M[-1][2] + .25, SUI.get(i, 9e9)); y = x[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f * 4:] *= np.linspace(1, 0, f * 4); co = []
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
D = round(E[-1]["t1"] + 5.5, 2)   # fondu et écran de fin
if mode != "estime" and D > (59.4 if VIT == 1 else 59.75):   # trop long : la voix est accélérée juste ce qu'il faut (1,15 au plus)
    v = round(VIT * (D - 5.5) / 53.4, 3); assert VIT == 1 and v <= 1.15, f"trop long : {D} s, raccourcir le texte"; sys.exit(subprocess.run([sys.executable, *sys.argv], env={**os.environ, "VITESSE": str(v)}).returncode)
if mode != "estime":
    ecrit(f"{ep}/sorties/_b.wav", out[:int(D * SR)], .8)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{ep}/sorties/_b.wav", "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=140:makeup=2,loudnorm=I=-16:TP=-3:LRA=9", "-ar", "44100", f"{ep}/sorties/voix.wav"], stdin=subprocess.DEVNULL, check=True)
json.dump({"duree": D, "phrases": E}, open(f"{ep}/minutage.json", "w"), ensure_ascii=False); print("vitesse", VIT, "durée %d min %02d, %d mots, %d caractères" % (D // 60, D % 60, sum(len(e["mots"]) for e in E), sum(len(s) for *_, s in T)))
