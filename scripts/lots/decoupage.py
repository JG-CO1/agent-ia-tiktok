"""Découpage scène par scène d'un Short (écrit après revue) : en-tête + notes de son/transition par scène (données ci-dessous),
répliques et minutage réels (minutage.json), plans du moteur (`npx tsx scripts/histoire.ts plans <id>`).
Usage (racine du dépôt) : python3 scripts/lots/decoupage.py <id> ; écrit histoires/sorties/<id>/decoupage-scenes.md"""
import json, re, subprocess, sys

id_ = sys.argv[1]
NOTES = json.load(open(f"scripts/lots/notes-{id_}.json", encoding="utf-8"))
r = json.load(open(f"histoires/recits/{id_}.json", encoding="utf-8"))
m = json.load(open(f"histoires/sorties/{id_}/minutage.json", encoding="utf-8"))
txt = subprocess.run(["npx", "tsx", "scripts/histoire.ts", "plans", id_], capture_output=True, text=True).stdout
plans = [(g[0], int(g[1]), float(g[2]), float(g[3]), g[4].strip()) for g in re.findall(r"^(s(\d+)p\d+)\s+([\d.]+) s\s+([\d.]+) s\s+(.*)$", txt, re.M)]
base = min(p[1] for p in plans)  # selon le monde, les plans sont numérotés à partir de s0 ou de s1
assert {p[1] - base for p in plans} <= set(range(len(r["scenes"]))), "un plan ne correspond à aucune scène"
f = lambda x: f"{x:.2f}".replace(".", ",")
mots = lambda t: len([w for w in re.split(r"\s+", re.sub(r"[«»:;?!]", " ", t)) if re.search(r"\w", w)])
L = [f"# Découpage scène par scène — « {r['publication']['titre']} » ({NOTES['lettre']})", ""] + NOTES["entete"] + [""]
k = 0
for i, s in enumerate(r["scenes"]):
    sc = m["scenes"][i]
    L += [f"## Scène {i+1} — {s['titre']} · {f(sc['debut'])} → {f(sc['fin'])} s ({str(round(sc['fin']-sc['debut'],1)).replace('.', ',')} s) · {mots(s['texte'])} mots", ""]
    for rep in s["repliques"]:
        L.append(f"> **{rep['qui']}** ({f(m['repliques'][k]['debut'])} s) : {rep['texte']}  "); k += 1
    L += ["", "| Plan | Début | Durée | Image |", "|---|---|---|---|"]
    L += [f"| {p[0]} | {f(p[2])} s | {f(p[3])} s | {p[4]} |" for p in plans if p[1] - base == i]
    n = NOTES["scenes"][i]
    L += ["", f"- **Son** : {n['son']}", f"- **Transition** : {n['transition']}"] + ([f"- **{n['cle_titre']}** : {n['cle']}"] if n.get("cle") else []) + [""]
open(f"histoires/sorties/{id_}/decoupage-scenes.md", "w", encoding="utf-8").write("\n".join(L))
print(id_, len(plans), "plans,", len(r["scenes"]), "scènes")
