"""La bouche suit le VRAI son de la voix (demande de Gabriel, 28 déc. 2026) : ouverte selon la force de la voix, fermée dans les silences et sur « m, b, p », arrondie sur « o, ou, u ».
   bouche.py <voix seule, sans musique> <minutage.json> [ecrit | juge]
   ecrit : ajoute « bouche » au minutage (60 valeurs par seconde, ouverture 0 à 9, arrondi 0 ou 1) ; les moteurs la lisent tout seuls. À refaire dès que la voix change.
   juge : compare la bouche au son, avec et sans l'outil ; sort en erreur si elle est en retard, en avance ou ouverte dans le silence."""
import json, re, subprocess, sys, unicodedata
import numpy as np

SR, IPS, AVANCE = 16000, 60, 2  # la bouche précède le son de 2 pas (33 ms), comme dans la vraie vie
voix, fm, mode = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else "ecrit")
M = json.load(open(fm)); W = [(m, a, b) for p in M["phrases"] for m, a, b in p["mots"]] if "phrases" in M else [(m["texte"], m["debut"], m["fin"]) for m in M["mots"] if not m.get("muet")]
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", voix, "-af", "highpass=f=200,lowpass=f=3200", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
n = int(max(len(x) / SR, float(M["duree"])) * IPS) + 1; x = np.pad(x, (0, max(0, n * SR // IPS + SR - len(x))))
F = np.hanning(int(.040 * SR)); e = np.sqrt(np.convolve(x ** 2, F / F.sum(), "same"))[(np.arange(n) * SR / IPS).astype(int)]
db = 20 * np.log10(e + 1e-7); ref = np.percentile(db[db > db.max() - 30], 85)  # voix pleine
son = np.clip((db - (ref - 24)) / 24, 0, 1)
nu = lambda m: re.sub("[^a-z]", "", unicodedata.normalize("NFD", m.lower().replace("œ", "oe")).encode("ascii", "ignore").decode())
o, r = son ** 1.25, np.zeros(n)
for m, a, b in W:
    l = nu(m)
    if not l: continue
    c = max(b - a, .06) / len(l)
    for k, q in enumerate(l):
        t = a + (k + .5) * c; i, j = int((t - .5 * c - .02) * IPS), int((t + .5 * c + .02) * IPS) + 1
        nasale = q == "m" and k > 0 and l[k - 1] in "aeiou" and (k + 1 == len(l) or l[k + 1] not in "aeiouy")  # « comme » se ferme, « temps » non
        if q in "mbp" and not (nasale and k + 1 < len(l) and l[k + 1] in "bp") and not (k + 1 == len(l) and q in "pb") and i < n:
            # la fermeture tombe sur le creux du son le plus proche de la lettre
            u, v = max(0, i - 3), min(n, j + 3); z = u + int(np.argmin(db[u:v] + .8 * np.abs(np.arange(u, v) - t * IPS))); o[max(0, z - 1):z + 2] *= .08
        if q in "ou" and not (q == "o" and l[k + 1:k + 2] in ("i", "n")) and not (q == "u" and l[k - 1:k] in ("a", "e", "q", "g")): r[max(0, i):j] = 1
o = np.convolve(np.pad(o, 1, "edge"), [.25, .5, .25], "valid"); o[son < .02] = np.minimum(o[son < .02], .16)  # le lissage ne rouvre pas la bouche dans un silence
o = np.r_[o[AVANCE:], np.zeros(AVANCE)]; r = np.r_[r[AVANCE:], np.zeros(AVANCE)]; o[o < .10] = 0
O = np.round(o * 9).astype(int)
if mode == "ecrit":
    M["bouche"] = {"ips": IPS, "o": "".join(map(str, O)), "r": "".join(str(int(v)) for v in r)}
    json.dump(M, open(fm, "w"), ensure_ascii=False, indent=None if "phrases" in M else 2); print("bouche écrite :", n, "valeurs,", len(W), "mots")


def note(b, nom):  # b : ouverture 0..1
    mots = np.zeros(n, bool)
    for _, a, z in W: mots[max(0, int((a - .1) * IPS)):int((z + .25) * IPS)] = 1
    c = [np.corrcoef(b[20:-20][mots[20:-20]], np.roll(son, -d)[20:-20][mots[20:-20]])[0, 1] for d in range(-15, 16)]; d = int(np.argmax(c)) - 15
    sil, fort = son < .02, son > .55
    r_ = (max(c), d * 1000 / IPS, 100 * np.mean(np.roll(b, AVANCE)[sil & mots] > .2), 100 * np.mean(np.roll(b, AVANCE)[fort] < .05))
    print("%s : ressemblance avec le son %.2f, bouche en avance de %.0f ms, ouverte dans le silence %.0f %% du temps, fermée en pleine voix %.0f %%" % (nom, *r_)); return r_


if mode == "juge":
    ancien = np.zeros(n)
    for m, a, b in W:
        i = np.arange(max(0, int(np.ceil(a * IPS))), min(n, int(b * IPS) + 1)); h = max(.11, (b - a) / max(1, round((b - a) / .17))); ancien[i] = .18 + .75 * np.abs(np.sin((i / IPS - a) / h * np.pi))
    note(ancien, "ancienne façon")
    if "bouche" not in M: sys.exit("pas de « bouche » dans ce minutage : lancer d'abord « ecrit »")
    B = np.array([int(v) for v in M["bouche"]["o"]]) / 9; B = np.pad(B, (0, max(0, n - len(B))))[:n]; q = note(B, "bouche du minutage")
    if q[0] < .8 or not 0 <= q[1] <= 70 or q[2] > 5 or q[3] > 8: sys.exit("À REFAIRE : la bouche ne suit pas la voix")
    print("bouche calée sur la voix")
