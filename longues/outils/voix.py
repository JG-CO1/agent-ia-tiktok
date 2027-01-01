"""La voix d'un épisode.
   voix.py <épisode> estime                     minutage provisoire, sans voix : pour préparer les images sans rien dépenser
   voix.py <épisode> pose <prise.wav> <mots.json>   la vraie voix : silences réglés, chaque mot daté
Écrit <épisode>/minutage.json ; « pose » écrit aussi <épisode>/sorties/voix.wav."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from coupe import SR, Prise, controle, finit, gain
ep, mode = sys.argv[1:3]; X = json.load(open(f"{ep}/texte.json")); T, AV, AP = X["phrases"], X["avant"], X["apres"]; VIT = float(os.environ.get("VITESSE", "1.08"))
E, t = [], .15
if mode == "estime":
    for i, q, s in T:
        t += AV.get(i, 0); m = []
        for w in s.split():
            if w in "?!:;" and m: m[-1][0] += " " + w; t += .18; continue
            d = .10 + .056 * len(w.strip(".,!?…:")); m.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".!?" else .16 if w[-1] in ",:" else 0)
        E.append({"id": i, "qui": q, "t0": m[0][1], "t1": m[-1][2], "mots": m}); t = m[-1][2] + .22 + AP.get(i, 0)
else:
    W = json.load(open(sys.argv[4])); H = dict(W); os.makedirs(f"{ep}/sorties", exist_ok=True); P = Prise(sys.argv[3], W, VIT); out = np.zeros(int(560 * SR)); pris = []
    assert {i for i, *_ in T if i[0] != "Q"} == set(H), "phrases sans voix ou en trop"
    for i, q, s in T:   # l'ordre du texte peut changer sans refaire la voix ; une phrase Q reprend des mots déjà dits
        n = len(H[i]) if i in H else len(s.replace(" ?", "?").split()); j0 = P.place(i, None if i in H else s.replace(" ?", "?").split()); B = P.bouts(j0, j0 + n - 1); g = gain(np.concatenate([P.son(a, b) for _, a, b in B])); m = []; t += AV.get(i, 0)
        for k, (j, a, b) in enumerate(B):   # les silences trop longs de la prise sont raccourcis
            if k: d = P.mots[j - 1]; vrai = a - B[k - 1][2]; t += min(max(0, vrai), max(0, (.46 if d[2][-1] in ".!?…" else .28) - .2))
            y = P.son(a, b) * g; out[int(t * SR):int(t * SR) + len(y)] += y; F = B[k + 1][0] if k + 1 < len(B) else j0 + n
            m += [[w, round(t + max(0, u - a), 3), round(t + min(b, v) - a, 3)] for _, _, w, u, v in P.mots[j:F]]; t += b - a
            if i in H: pris.append((a, b))
        E.append({"id": i, "qui": q, "t0": m[0][1], "t1": m[-1][2], "mots": m}); t += .02 + AP.get(i, 0)
    LP, LR = controle(P, sorted(pris)); assert sum(z[1] for z in LP + LR) < .1, ("voix coupée ou redite", LP, LR)
D = round(E[-1]["t1"] + 11, 2)   # 11 s : fondu et écran de fin
if mode != "estime": finit(ep, out, D)
json.dump({"duree": D, "phrases": E}, open(f"{ep}/minutage.json", "w"), ensure_ascii=False); print("durée %d min %02d, %d mots, %d caractères" % (D // 60, D % 60, sum(len(e["mots"]) for e in E), sum(len(s) for *_, s in T)))
