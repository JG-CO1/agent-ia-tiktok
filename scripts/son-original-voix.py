#!/usr/bin/env python3
"""
Version « son original » d'une piste voix : à chaque occurrence du mot de la tendance, la voix de synthèse est COUPÉE
(fondus courts) et remplacée par un créneau de silence de la longueur utile du son original, que la composition Remotion
remplit avec le fichier fourni (jamais modifié, jamais imité). Tout ce qui suit est décalé d'autant ; le minutage
(mots, scènes, répliques) est recalé exactement, avec les mêmes indices de mots que la version voix de synthèse.

Usage : son-original-voix.py <recit.json> <sortie-base> <sortie-variante> <duree-son> <creneau> <avance> [toutes|balises]
  creneau : durée (s) du silence réservé au son ; avance : le son démarre `avance` s avant le créneau (silence de tête du fichier).
Écrit dans <sortie-variante> : voix.mp3, minutage.json, coupes.json (rapport mesuré de chaque coupe).
"""
import json
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

SR = 48000
IPS = 30
recit_f, base_d, var_d, duree_son, creneau, avance = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
mode = sys.argv[7] if len(sys.argv) > 7 else "toutes"
recit = json.load(open(recit_f, encoding="utf8"))
m = json.load(open(base_d / "minutage.json", encoding="utf8"))
dec = recit.get("decalage_mots", 0)
reglage = recit["son_original"]


def nrm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if c.isascii() and c.isalnum())


cle = nrm(reglage["mot"])
mots = m["mots"]
occ = [i for i, w in enumerate(mots) if cle in nrm(w["texte"])]
if mode == "balises":
    # seulement les répliques marquées `son: n` dans le récit (n-ième occurrence dans la réplique)
    ecrites = [r for s in recit["scenes"] for r in s.get("repliques", []) if not r.get("fond")]
    garde = []
    for rep, rm in zip(ecrites, m["repliques"]):
        if not rep.get("son"):
            continue
        n = 1 if rep["son"] is True else int(rep["son"])
        dans = [i for i in occ if rm["mot0"] <= i <= rm["mot1"]]
        if len(dans) >= n:
            garde.append(dans[n - 1])
    occ = garde

brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(base_d / "voix.mp3"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
x = np.frombuffer(brut, dtype=np.int16).astype(np.float64) / 32768.0
n = len(x)


def rms_db(a, b):
    a, b = max(0, int(a * SR)), min(n, int(b * SR))
    if b <= a:
        return -120.0
    return float(20 * np.log10(max(1e-6, np.sqrt(np.mean(x[a:b] ** 2)))))


def creux(a, b, pas=0.004, fen=0.012):
    """Instant de plus faible énergie (fenêtre glissante de 12 ms) entre a et b."""
    meilleur, quand = 1e9, a
    t = a
    while t <= b:
        v = rms_db(t - fen / 2, t + fen / 2)
        if v < meilleur:
            meilleur, quand = v, t
        t += pas
    return quand, meilleur


coupes = []
for k, i in enumerate(occ):
    w = mots[i]
    a, b = w["debut"] - dec, w["fin"] - dec  # instants réels dans la piste
    prec_fin = mots[i - 1]["fin"] - dec if i > 0 else 0.0
    # mot suivant = le prochain vrai mot (« ! » et « ? » sont des jetons à part dans le minutage : ils font partie de la coupe)
    j = i + 1
    while j < len(mots) and not nrm(mots[j]["texte"]):
        j += 1
    suiv_deb = mots[j]["debut"] - dec if j < len(mots) else n / SR
    # entrée : creux d'énergie juste avant l'attaque du mot (jamais avant la fin réelle du mot précédent − 20 ms)
    cin, e_in = creux(max(prec_fin - 0.02, a - 0.09), a + 0.03)
    # sortie : mot suivi d'une pause (fin de phrase, chœur) → premier vrai silence après le mot ; sinon creux entre les deux mots
    if suiv_deb - b > 0.2:
        t, cout = b - 0.02, None
        while t < suiv_deb - 0.03:
            # un vrai silence : 90 ms sous −45 dB (les voix de chœur superposées peuvent dépasser le mot aligné)
            if rms_db(t, t + 0.09) < -45:
                cout = t + 0.012
                break
            t += 0.005
        if cout is None:
            cout, _ = creux(b, suiv_deb - 0.02)
        e_out = rms_db(cout - 0.006, cout + 0.006)
    else:
        cout, e_out = creux(b - 0.04, min(b + 0.07, suiv_deb + 0.03))
    coupes.append({"mot": i, "texte": w["texte"], "scene": w["scene"], "debut_mot": a, "fin_mot": b, "cin": cin, "cout": cout, "rms_cin_db": e_in, "rms_cout_db": e_out, "rms_mot_db": rms_db(a, b)})

# reconstruction : [.. cin_k] + silence(creneau) + [cout_k ..]
FONDU = int(0.012 * SR)
morceaux, curseur, t_new = [], 0, 0.0
for c in coupes:
    a, b = int(c["cin"] * SR), int(c["cout"] * SR)
    seg = x[curseur:a].copy()
    if len(seg) >= FONDU:
        seg[-FONDU:] *= np.linspace(1, 0, FONDU)
    if curseur > 0 and len(seg) >= FONDU:
        seg[:FONDU] *= np.linspace(0, 1, FONDU)
    morceaux.append(seg)
    t_new += len(seg) / SR
    # le son démarre sur une image entière (30 i/s) : la composition le place à l'image près, donc à l'échantillon près ici
    cale = (-(t_new - avance) * IPS) % 1 / IPS
    if cale > 1e-6:
        morceaux.append(np.zeros(int(round(cale * SR))))
        t_new += int(round(cale * SR)) / SR
    c["creneau_debut"] = t_new
    c["son_debut"] = max(0.0, t_new - avance)
    morceaux.append(np.zeros(int(round(creneau * SR))))
    t_new += int(round(creneau * SR)) / SR
    c["decalage_cumule"] = t_new - c["cout"]
    curseur = b
seg = x[curseur:].copy()
if curseur > 0 and len(seg) >= FONDU:
    seg[:FONDU] *= np.linspace(0, 1, FONDU)
morceaux.append(seg)
y = np.concatenate(morceaux)


def carte(t):
    """Instant réel de la piste d'origine → instant réel de la piste variante."""
    d = 0.0
    for c in coupes:
        if t >= c["cout"]:
            d = c["decalage_cumule"]
        elif t > c["cin"]:
            return c["creneau_debut"] + (creneau if t - c["cin"] > (c["cout"] - c["cin"]) / 2 else 0.0)
        else:
            break
    return t + d


par_mot = {c["mot"]: c for c in coupes}
nouveaux = []
for i, w in enumerate(mots):
    if i in par_mot:
        c = par_mot[i]
        nouveaux.append({**w, "debut": c["creneau_debut"] + dec, "fin": c["creneau_debut"] + creneau - 0.04 + dec})
    else:
        d = carte(w["debut"] - dec) + dec
        nouveaux.append({**w, "debut": max(0.02, d), "fin": max(d + 0.05, carte(w["fin"] - dec) + dec)})
# aucun chevauchement d'affichage
for i in range(1, len(nouveaux)):
    if nouveaux[i]["debut"] < nouveaux[i - 1]["debut"] + 0.03:
        nouveaux[i]["debut"] = nouveaux[i - 1]["debut"] + 0.03
        nouveaux[i]["fin"] = max(nouveaux[i]["fin"], nouveaux[i]["debut"] + 0.05)
reps = []
for r in m.get("repliques", []):
    reps.append({**r, "debut": nouveaux[r["mot0"]]["debut"], "fin": max(carte(r["fin"]), nouveaux[r["mot1"]]["fin"] - dec)})
scenes = []
for s in range(len(m["scenes"])):
    mm = [w for w in nouveaux if w["scene"] == s]
    scenes.append({"debut": mm[0]["debut"] if mm else 0, "fin": mm[-1]["fin"] if mm else 0})
for s in range(len(scenes)):
    scenes[s]["fin"] = scenes[s + 1]["debut"] if s < len(scenes) - 1 else scenes[s]["fin"] + 0.5
scenes[0]["debut"] = 0
allonge = len(y) / SR - n / SR
sortie = {**m, "duree": m["duree"] + allonge, "mots": nouveaux, "scenes": scenes, "repliques": reps, "voix": f"histoires/{var_d.name}.mp3"}

var_d.mkdir(parents=True, exist_ok=True)
pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(var_d / "voix.mp3")], input=pcm, check=True)
json.dump(sortie, open(var_d / "minutage.json", "w", encoding="utf8"), ensure_ascii=False)
rapport = {"mode": mode, "occurrences": len(coupes), "duree_son": duree_son, "creneau": creneau, "avance": avance, "allongement": allonge, "duree": sortie["duree"], "rms_moyen_mots_db": float(np.mean([c["rms_mot_db"] for c in coupes])), "coupes": coupes}
json.dump(rapport, open(var_d / "coupes.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"{len(coupes)} occurrences remplacées ({mode}) ; piste allongée de {allonge:.2f} s ; durée {sortie['duree']:.2f} s ; niveau moyen des mots retirés {rapport['rms_moyen_mots_db']:.1f} dB")
pire = max(coupes, key=lambda c: max(c["rms_cin_db"], c["rms_cout_db"]))
print(f"coupe la moins propre : mot {pire['mot']} « {pire['texte']} » (entrée {pire['rms_cin_db']:.1f} dB, sortie {pire['rms_cout_db']:.1f} dB)")
