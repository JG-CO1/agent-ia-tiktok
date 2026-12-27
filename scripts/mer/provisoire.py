"""Minutage provisoire, au débit voulu, tant que la voix n'est pas prête : provisoire.py <mots par minute>"""
import json, re, sys
v = 60 / float(sys.argv[1]); T = json.load(open("histoires/monde-mer/texte.json"))["phrases"]; t = 0.12; O = []
def mots(s):
    L = []
    for w in s.split():
        if re.fullmatch(r"[:!?;]+", w): L[-1] += " " + w
        else: L.append(w)
    return L
for i, q, s in T:
    M = []; t0 = t
    if i in ("P14", "P34"): t += 0.9; t0 = t
    for w in mots(s):
        d = v * (0.45 + 0.11 * len(re.sub(r"\W", "", w))) * 0.86; M.append([w, round(t, 3), round(t + d, 3)]); t += d + (0.16 if w[-1] in ".!?…:" else 0.06 if w[-1] == "," else 0)
    O.append({"id": i, "qui": q, "t0": round(t0, 3), "t1": round(M[-1][2], 3), "mots": M}); t += 0.10
json.dump({"provisoire": True, "duree": round(t + 2.6, 2), "phrases": O}, open("histoires/monde-mer/minutage.json", "w"), ensure_ascii=False); print("durée", round(t + 2.6, 1))
