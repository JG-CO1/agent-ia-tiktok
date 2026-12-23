"""Minutage ESTIMÉ d'une longue dont la voix n'existe pas encore (crédits en attente) : python3 scripts/longue/estimer.py <id>
Écrit histoires/sorties/<id>/minutage.json avec "estime": true et "voix": null, mêmes mots et mêmes indices que le vrai minutage : les décors et les
plans, calés sur les indices des mots, se construisent dessus ; la vraie voix remplacera le fichier. Refuse d'écraser un vrai minutage."""
import json, os, re, sys
from pathlib import Path
id_ = sys.argv[1]
r = json.load(open(f"histoires/recits/{id_}.json", encoding="utf8")); out = Path(f"histoires/sorties/{id_}/minutage.json")
if out.exists() and not json.load(open(out)).get("estime"): sys.exit("un vrai minutage existe déjà : rien n'est écrit")
SIGNES = 16.6  # signes par seconde, pauses de ponctuation comprises (mesuré sur les longues déjà enregistrées)
mots, scenes, reps, t = [], [], [], 0.0
for i, s in enumerate(r["scenes"]):
    debut = t
    for q in s["repliques"]:
        t += q["pause_avant"]; d0, w0 = t, len(mots); L = [w for w in q["texte"].split() if w]
        poids = [1.2 + len(re.sub(r"[«»\"“”?!:;.,…]", "", w)) + (5.5 if re.search(r"[.!?…]$", w) else 2.5 if re.search(r"[,;:]$", w) else 0) for w in L]
        k = len(q["texte"]) / SIGNES / sum(poids)
        for w, p in zip(L, poids):
            pause = (5.5 if re.search(r"[.!?…]$", w) else 2.5 if re.search(r"[,;:]$", w) else 0) * k
            mots.append({"texte": w, "debut": round(t, 3), "fin": round(t + p * k - pause, 3), "scene": i}); t += p * k
        reps.append({"qui": q["qui"], "scene": i, "debut": round(d0, 3), "fin": mots[-1]["fin"], "mot0": w0, "mot1": len(mots) - 1})
    scenes.append({"debut": round(debut, 3), "fin": round(t, 3)})
out.parent.mkdir(parents=True, exist_ok=True)
json.dump({"duree": round(mots[-1]["fin"] + r.get("queue", 10), 3), "mots": mots, "scenes": scenes, "repliques": reps, "voix": None, "estime": True}, open(out, "w", encoding="utf8"), ensure_ascii=False)
print(out, f"{mots[-1]['fin'] + r.get('queue', 10):.1f} s estimées, {len(mots)} mots")
