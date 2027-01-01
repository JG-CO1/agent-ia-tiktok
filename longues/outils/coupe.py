"""Découpe la prise de voix dans ses VRAIS silences (jamais à l'heure annoncée des mots : elle est fausse d'un dixième de seconde, ce qui faisait bégayer ou couper la voix).
   coupe.py <épisode>   refait <épisode>/sorties/voix.wav sans toucher à minutage.json : chaque bout de phrase reste à l'heure des images déjà faites, puis contrôle."""
import json, subprocess, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from synthe import SR, ecrit
PAS = int(.01 * SR)
def lit(src, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL, check=True).stdout, "<f4").astype(float)
def force(x): n = len(x) // PAS; return 20 * np.log10(np.sqrt((x[:n * PAS].reshape(n, PAS) ** 2).mean(1)) + 1e-6)
class Prise:
    """La prise entière, accélérée d'un seul tenant, et ses bouts : un bout va d'un vrai silence au suivant."""
    def __init__(s, wav, mots, vit):
        brut = lit(wav); s.x = lit(wav, f"atempo={vit}"); s.r = len(s.x) / len(brut); e = force(s.x); s.muet = e < np.percentile(e, 75) - 25; s.mots = [(i, k, w, u * s.r, v * s.r) for i, M in mots for k, (w, u, v) in enumerate(M)]
        d = np.flatnonzero(np.diff(np.r_[0, s.muet.astype(int), 0])); s.sil = [(a / 100, b / 100) for a, b in zip(d[::2], d[1::2])]; n = len(s.mots); s.av = {0: (0, s.mots[0][3])}; pris = 0   # av[j] : le silence juste avant le mot j
        for j in range(1, n):
            (_, _, _, u0, _), (i, k, _, u, _) = s.mots[j - 1:j + 1]; C = [(a, b) for a, b in s.sil if b - a >= .09 and a >= pris and b > u0 + .05 and abs(b - u) < (.35 if k == 0 else .17)]
            if C: s.av[j] = min(C, key=lambda c: abs(c[1] - u) - .5 * min(.4, c[1] - c[0])); pris = s.av[j][1]   # un silence ne sert qu'une fois
            else: assert k, ("pas de silence avant", i)
        s.ix = {(i, k): j for j, (i, k, *_) in enumerate(s.mots)}; s.av[n] = (min([a for a, b in s.sil if a > s.mots[-1][3] + .05] or [len(s.x) / SR]), len(s.x) / SR)
    def bouts(s, j0, j1):
        """Les bouts qui portent les mots j0 à j1 : (premier mot, début, fin), avec un peu du silence de chaque côté."""
        L = [j for j in range(j0, j1 + 1) if j == j0 or j in s.av]; R = []
        for j, q in zip(L, L[1:] + [j1 + 1]):
            a, b = s.av.get(j, (s.mots[j][3] - .01,) * 2), s.av.get(q, (s.mots[min(q, len(s.mots) - 1)][3] - .01,) * 2); R.append((j, b_(a[1] - min(.09, (a[1] - a[0]) / 2)), b_(b[0] + min(.12, (b[1] - b[0]) / 2))))
        return R
    def son(s, a, b): y = s.x[int(a * SR):int(b * SR)].copy(); f = min(int(.008 * SR), len(y) // 2); y[:f] *= np.linspace(0, 1, f); y[len(y) - f:] *= np.linspace(1, 0, f); return y
    def place(s, i, mots_phrase): return next(j for j in range(len(s.mots)) if s.mots[j][0] == i) if mots_phrase is None else next(j for j in range(len(s.mots) - len(mots_phrase) + 1) if [q[2].replace(" ?", "?") for q in s.mots[j:j + len(mots_phrase)]] == mots_phrase and len({q[0] for q in s.mots[j:j + len(mots_phrase)]}) == 1 and s.mots[j][0][0] != "Q")
def b_(v): return max(0.0, v)
def gain(z): f = z[np.abs(z) > .02]; return min(2.0, max(.5, .11 / (np.sqrt(np.mean(f ** 2)) + 1e-9))) if len(f) else 1.0   # tous les personnages au même volume
def finit(ep, out, D):
    ecrit(f"{ep}/sorties/_b.wav", out[:int(D * SR)], .8)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{ep}/sorties/_b.wav", "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=140:makeup=2,loudnorm=I=-16:TP=-3:LRA=9", "-ar", "44100", f"{ep}/sorties/voix.wav"], stdin=subprocess.DEVNULL, check=True)
def controle(P, pris):
    """Chaque instant de parole de la prise est-il gardé une fois et une seule ? Renvoie les endroits (heure, durée, mot) perdus, puis redits."""
    n = len(P.muet); c = np.zeros(n)
    for a, b in pris: c[int(round(a * 100)):int(round(b * 100))] += 1
    p = ~P.muet; p = np.convolve(p, np.ones(3), "same") >= 3; p[int(pris[-1][1] * 100):] = False   # après le dernier mot, il n'y a qu'une respiration
    def ou(q): d = np.flatnonzero(np.diff(np.r_[0, q.astype(int), 0])); return [(a / 100, (b - a) / 100, next((f"{m[0]} {m[2]}" for m in reversed(P.mots) if m[3] <= a / 100 + .1), "")) for a, b in zip(d[::2], d[1::2])]
    return ou(p & (c == 0)), ou(p & (c > 1))
if __name__ == "__main__":
    ep = sys.argv[1]; MI = json.load(open(f"{ep}/minutage.json")); W = json.load(open(f"{ep}/sorties/mots.json")); H = {i: M for i, M in W}; rap = []
    for p in MI["phrases"]:
        if p["id"] in H and len(H[p["id"]]) > 2: M = H[p["id"]]; rap += [(v - u) / (b - a) for (_, u, v), (_, a, b) in zip(M, p["mots"]) if b - a > .15]
    vit = round(float(np.median(rap)), 3); P = Prise(f"{ep}/sorties/prise.wav", W, vit); D = MI["duree"]; out = np.zeros(int((D + 2) * SR)); libre, pris, ecart = 0.0, [], []
    for p in MI["phrases"]:
        i, O = p["id"], p["mots"]; j0 = P.place(i, None if i in H else [w[0].replace(" ?", "?") for w in O]); B = P.bouts(j0, j0 + len(O) - 1); g = gain(np.concatenate([P.son(a, b) for _, a, b in B]))
        for j, a, b in B:
            veut = O[j - j0][1] - (P.mots[j][3] - a); t = max(veut, libre - .1);   # deux bords silencieux peuvent se recouvrir
            y = P.son(a, b) * g; out[int(t * SR):int(t * SR) + len(y)] += y; libre = t + len(y) / SR; ecart.append((t - veut, i))
            if i in H: pris.append((a, b))
    LP, LR = controle(P, pris); perdu, redit = (sum(z[1] for z in L) for L in (LP, LR)); e = np.array([x for x, _ in ecart]); finit(ep, out, D)
    print(f"{ep} vitesse {vit} : {len(ecart)} bouts, parole perdue {perdu:.2f} s, redite {redit:.2f} s | retard sur les images : max {e.max():.2f} s ({max(ecart)[1]}), plus de 0,15 s : {(e > .15).sum()}")
    if perdu + redit > 0: print("   perdu", LP[:12], "redit", LR[:12])
    assert perdu < .1 and redit < .1, "voix coupée ou redite"
