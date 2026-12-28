"""La voix du film : la prise est découpée phrase par phrase, ses silences sont réglés, et chaque mot est daté.
   voix.py <prise.wav> <mots.json> <accéléré> <hauteur en plus> <dossier de travail>
   accéléré = vitesse façon bande (la hauteur monte avec) ; hauteur en plus = demi-tons ajoutés sans toucher au temps.
   « naturelle » à la place de la hauteur : plus vite sans changer la voix (voix ElevenLabs habituelles, prise faite par eleven.ts).
   <minutage d'avant> <phrase> en plus : à partir de cette phrase, le film garde les mêmes images, décalées d'un nombre entier d'images."""
import json, os, subprocess, sys
from math import ceil
from pathlib import Path
import numpy as np
sys.path.insert(0, "scripts/longue"); MONDE = os.environ.get("MONDE", "monde-mer")  # le film ; par défaut celui de la mer
from synthe import SR, ecrit

NAT = sys.argv[4] == "naturelle"; prise, fm, V, H, tmp = sys.argv[1], sys.argv[2], float(sys.argv[3]), 0. if NAT else float(sys.argv[4]), Path(sys.argv[5]) / "phrase.wav"
T = json.load(open(f"histoires/{MONDE}/texte.json"))["phrases"]
W = json.load(open(fm))  # [[id, [[mot, début, fin], …]], …] dans le temps de la prise
CALE = sys.argv[7] if len(sys.argv) > 7 else None; DEJA = next(p["t0"] for p in json.load(open(sys.argv[6]))["phrases"] if p["id"] == CALE) if CALE else 0
# les respirations du récit, en secondes : après une phrase, avant une phrase
APRES = {"P8b": .22, "P12": .45, "P13": .30, "P14": .55, "P19": .12, "P21": .30, "P23": .15, "P24b": .15, "P25": .25, "P27": .25, "P28": .25, "P29": .55, "P30": .35, "P31": .35, "P32": .35}
AVANT = {"P14": .55, "P15": .25, "P29": .25, "P34": 1.15}
if MONDE != "monde-mer": R_ = json.load(open(f"histoires/{MONDE}/texte.json")); APRES, AVANT = R_["apres"], R_["avant"]


def lit(af, src):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(r, "<f4").astype(float)


x = lit("aresample=44100:resampler=soxr", prise); out = np.zeros(int(220 * SR)); E = []; t = 0.10; fondu = int(.006 * SR)
for (i, q, _), (j, M) in zip(T, W):
    assert i == j, (i, j)
    a, b = max(0, M[0][1] - .05), M[-1][2] + .10; y = x[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f * 4:] *= np.linspace(1, 0, f * 4)
    # les silences trop longs de la prise sont raccourcis
    coupes = []
    for k in range(len(M) - 1):
        m, _, v = M[k]; suite = M[k + 1][1]; garde = (.40 if m[-1] in ".!?…" else .26) * V / 1.35
        if suite - v > garde: coupes.append((int((v - a + garde * .55) * SR), int((suite - a - garde * .45) * SR)))
    z, p0 = None, 0
    for c, d in coupes + [(len(y), len(y))]:
        p = y[p0:c]; p0 = d
        z = p if z is None else np.concatenate([z[:-fondu], z[-fondu:] * np.linspace(1, 0, fondu) + p[:fondu] * np.linspace(0, 1, fondu), p[fondu:]])
    ecrit(tmp, z, None); h = 2 ** (H / 12)
    z = lit(f"atempo={V}", str(tmp)) if NAT else lit(f"asetrate={int(44100 * V)},aresample=44100:resampler=soxr" + (f",rubberband=pitch={h:.5f}:transients=crisp:formant=shifted" if abs(h - 1) > 1e-3 else ""), str(tmp))

    def pos(u):
        n = [(d - c) / SR for c, d in coupes if (u - a) * SR >= d - 1]
        return (u - a - sum(n) - fondu / SR * len(n)) / V

    t += AVANT.get(i, 0)
    if i == CALE: d = t + pos(M[0][1]) - DEJA; t += ceil(d * 30 - 1e-6) / 30 - d
    i0 = int(t * SR); out[i0:i0 + len(z)] += z
    mots = [[m, round(t + pos(u), 3), round(t + pos(v), 3)] for m, u, v in M]
    E.append({"id": i, "qui": q, "t0": mots[0][1], "t1": mots[-1][2], "mots": mots}); t = mots[-1][2] + .11 + APRES.get(i, .02)

D = round(E[-1]["t1"] + 2.8, 2); brut = f"histoires/sorties/{MONDE}/voix_brute.wav"; ecrit(brut, out[:int(D * SR)], .8)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", brut, "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=140:makeup=2,loudnorm=I=-16:TP=-3:LRA=9", "-ar", "44100", f"histoires/sorties/{MONDE}/voix.wav"], stdin=subprocess.DEVNULL, check=True)
json.dump({"duree": D, "vitesse": V, "demi_tons": H, "phrases": E}, open(f"histoires/{MONDE}/minutage.json", "w"), ensure_ascii=False)
n = sum(len(e["mots"]) for e in E); print("durée %.1f s, %d mots, %.0f mots par minute" % (D, n, n / (D - 3) * 60))
