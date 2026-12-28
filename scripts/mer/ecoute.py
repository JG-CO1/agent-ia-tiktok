"""Écoute une voix avec un outil libre (Whisper) : date chaque mot du texte, ou compte les mots compris.
   ecoute.py date <modele> <prise.wav> <mots.json>      -> [[id, [[mot, début, fin], …]], …]
   ecoute.py juge <modele> <voix.wav> [<minutage.json>] -> part des mots compris, et ceux qui ne le sont pas"""
import json, re, subprocess, sys, unicodedata
import numpy as np, torch
from transformers import pipeline

mode, modele, son = sys.argv[1:4]; torch.set_num_threads(4)
r = subprocess.run(["ffmpeg", "-v", "error", "-i", son, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout; x = np.frombuffer(r, "<f4").copy()
asr = pipeline("automatic-speech-recognition", model=modele, dtype=torch.float32, device="cpu")
# dater les mots demande les attentions du décodeur ; celles de l'encodeur (6 Go) ne servent à rien : on ne les garde pas
enc = asr.model.model.encoder; vrai = enc.forward; enc.forward = lambda *a, **k: vrai(*a, **{**k, "output_attentions": False})
# par morceaux coupés dans un silence : la mémoire est rendue entre deux (d'un seul tenant, deux minutes de voix prenaient 10 Go)
mm = np.convolve(x ** 2, np.ones(3200) / 3200, "same"); C, a = [], 0
while a < len(x): b = len(x) if len(x) - a < 26 * 16000 else a + 14 * 16000 + int(np.argmin(mm[a + 14 * 16000:a + 25 * 16000])); C.append((a, b)); a = b
Q = []
for a, b in C:
    with torch.inference_mode(): o = asr({"raw": x[a:b].copy(), "sampling_rate": 16000}, return_timestamps="word", generate_kwargs={"language": "french", "task": "transcribe"})
    Q += [(c["text"], c["timestamp"][0] + a / 16000, (c["timestamp"][1] or (b - a) / 16000) + a / 16000) for c in o["chunks"]]
net = lambda w: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", w.lower().replace("œ", "oe")).encode("ascii", "ignore").decode())
R = []
for w, u, v in Q:  # « l' » + « eau » est un seul mot du texte
    if R and re.search(r"['’]$", R[-1][0].strip()): R[-1] = (R[-1][0] + w.strip(), R[-1][1], v)
    else: R.append((w, u, v))
E = [(net(w), u, v) for w, u, v in R if net(w)]


def mots(s):
    L = []
    for w in s.split():
        if re.fullmatch(r"[:!?;]+", w): L[-1] += " " + w
        else: L.append(w)
    return L


T = [(i, w) for i, q, s in json.load(open("histoires/monde-mer/texte.json"))["phrases"] for w in mots(s)]
if mode == "date" or len(sys.argv) > 4 or len(x) > 16000 * 60:
    # accord mot à mot entre le texte et ce qui est entendu (programmation dynamique)
    A, B = [net(w) for _, w in T], [e[0] for e in E]; n, k = len(A), len(B); S = np.zeros((n + 1, k + 1)); S[:, 0] = np.arange(n + 1); S[0] = np.arange(k + 1)

    def ecart(a, b):
        if a == b: return 0
        d = list(range(len(b) + 1))
        for i, ca in enumerate(a, 1):
            p, d[0] = d[0], i
            for j, cb in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
        return .2 + 1.4 * d[-1] / max(len(a), len(b))

    G = [[ecart(a, b) for b in B] for a in A]
    for i in range(1, n + 1):
        for j in range(1, k + 1): S[i, j] = min(S[i - 1, j - 1] + G[i - 1][j - 1], S[i - 1, j] + 1, S[i, j - 1] + 1)
    i, j, L = n, k, [None] * n
    while i and j:
        if S[i, j] == S[i - 1, j - 1] + G[i - 1][j - 1]: L[i - 1] = j - 1; i -= 1; j -= 1
        elif S[i, j] == S[i - 1, j] + 1: i -= 1
        else: j -= 1
    juste = sum(l is not None and A[i] == B[l] for i, l in enumerate(L)); print("mots compris : %d sur %d (%.1f %%), entendus %d" % (juste, n, 100 * juste / n, k))
    print("écarts :", "; ".join("%s « %s » → « %s »" % (T[i][0], T[i][1], B[l] if l is not None else "—") for i, l in enumerate(L) if l is None or A[i] != B[l]))
    if mode == "date":
        d = [[E[l][1], E[l][2]] if l is not None else None for l in L]
        for i in range(n):
            if d[i] is None:  # mot non retrouvé : réparti entre ses voisins
                a = next((d[q][1] for q in range(i - 1, -1, -1) if d[q]), 0); q = next((q for q in range(i + 1, n) if L[q] is not None), n); b = d[q][0] if q < n else len(x) / 16000; d[i] = [a + (b - a) * .05, a + (b - a) / max(1, q - i) * .95]
        # les bords de phrase sont recalés sur le vrai silence
        h = 160; e = np.sqrt(np.convolve(x ** 2, np.ones(400) / 400, "same"))[::h]; seuil = max(.012 * np.abs(x).max(), np.percentile(e, 12) * 2.2); O = []; ids = [i for i, _ in T]
        for p in dict.fromkeys(ids):
            q = [i for i, z in enumerate(ids) if z == p]; a, b = q[0], q[-1]
            g0, g1 = (d[a - 1][0] + d[a - 1][1]) / 2 if a else 0, (d[a][0] + d[a][1]) / 2; z = np.arange(int(g0 * 100), max(int(g0 * 100) + 2, int(g1 * 100))); z = z[z < len(e)]; c = [w for w in z if e[w] < seuil]
            if c: d[a][0] = c[-1] / 100 + .01
            g0, g1 = (d[b][0] + d[b][1]) / 2, (d[b + 1][0] + d[b + 1][1]) / 2 if b + 1 < n else len(x) / 16000; c = [w for w in range(int(g0 * 100), min(len(e), int(g1 * 100))) if e[w] < seuil]
            if c: d[b][1] = c[0] / 100
            O.append([p, [[T[i][1], round(d[i][0], 3), round(max(d[i][1], d[i][0] + .04), 3)] for i in q]])
        json.dump(O, open(sys.argv[4], "w"), ensure_ascii=False)
else: print("texte entendu :", "".join(q[0] for q in Q))
