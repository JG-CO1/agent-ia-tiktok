"""Découpage scène par scène d'un Short (écrit après revue) : en-tête + notes de son/transition par scène (données ci-dessous),
répliques et minutage réels (minutage.json), plans du moteur (`npx tsx scripts/histoire.ts plans <id>`).
Usage (racine du dépôt) : python3 scripts/lots/decoupage.py <id> ; écrit histoires/sorties/<id>/decoupage-scenes.md"""
import glob, json, os, re, subprocess, sys

id_ = sys.argv[1]
r = json.load(open(f"histoires/recits/{id_}.json", encoding="utf-8"))
m = json.load(open(f"histoires/sorties/{id_}/minutage.json", encoding="utf-8"))
txt = subprocess.run(["npx", "tsx", "scripts/histoire.ts", "plans", id_], capture_output=True, text=True).stdout
scene = lambda t: max(i for i, q in enumerate(m["scenes"]) if i == 0 or t >= q["debut"] - 0.15)  # la coupe tombe un peu avant le premier mot
plans = [(g[0], scene(float(g[1])), float(g[1]), float(g[2]), g[3].strip()) for g in re.findall(r"^(\S+)\s+([\d.]+) s\s+([\d.]+) s\s+(.*)$", txt, re.M)]
assert plans, "aucun plan lu"
f = lambda x: f"{x:.2f}".replace(".", ",")
mots = lambda t: len([w for w in re.split(r"\s+", re.sub(r"[«»:;?!]", " ", t)) if re.search(r"\w", w)])
fn = f"scripts/lots/notes-{id_}.json"
if os.path.exists(fn): NOTES = json.load(open(fn, encoding="utf-8"))
else: # depuis le lot 35 : tout vient des données réelles (récit, minutage, bruitages placés par le monde)
    son = json.loads(subprocess.run(["npx", "tsx", "scripts/lots/sons-scenes.ts", id_], capture_output=True, text=True).stdout.strip().splitlines()[-1])
    conf = next(l["videos"][id_] for l in (json.load(open(g)) for g in glob.glob("scripts/lots/lot*.json")) if id_ in l["videos"])
    qui = sorted({q["qui"] for q in m["repliques"]})
    NOTES = {"lettre": conf["lettre"], "entete": [
        f"- **Minutage** : vraies voix ElevenLabs (`minutage.json`), durée {f(m['duree'])} s, {len(qui)} voix distincte(s) : {', '.join(qui)}.",
        f"- **Structure** : {len(r['scenes'])} scènes, {len(plans)} plans, {sum(mots(q['texte']) for q in r['scenes'])} mots prononcés.",
        f"- **Histoire** : {r.get('twist', '')}",
        f"- **Son** : musique de marque originale, version {'rapide' if conf['lettre'] == 'C' else 'mélancolique'}, sous les voix ; {son['fichiers']} bruitages synthétisés en local, placés {son['total']} fois sur les gestes et les mots.",
        "- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma », monde 3D en blocs 100 % procédural (Remotion + Three.js, son FFmpeg). Aucun logo, aucun élément d'un jeu existant."],
        "scenes": [{"son": ", ".join(q) + "." if q else "musique et ambiance de la scène d'avant.", "transition": "coupe franche."} for q in son["scenes"]]}
L = [f"# Découpage scène par scène — « {r['publication']['titre']} » ({NOTES['lettre']})", ""] + NOTES["entete"] + [""]
ouv = next((l["videos"][id_].get("ouvertures") for l in (json.load(open(g)) for g in glob.glob("scripts/lots/lot*.json")) if id_ in l["videos"]), None)
if ouv: # trois idées pour les 3 premières secondes (correction de Gabriel du 23 décembre 2026)
    L += ["## L'ouverture : trois idées pour les 3 premières secondes", "", "| Idée | Image | Mouvement | Son | Bandeau |", "|---|---|---|---|---|"] + [f"| {i + 1}{' (gardée)' if i == ouv['gardee'] - 1 else ''} | {o['image']} | {o['mouvement']} | {o['son']} | {o['bandeau']} |" for i, o in enumerate(ouv["idees"])] + ["", f"**Pourquoi ce choix** : {ouv['pourquoi']}", ""]
k = 0
for i, s in enumerate(r["scenes"]):
    sc = m["scenes"][i]
    L += [f"## Scène {i+1} — {s['titre']} · {f(sc['debut'])} → {f(sc['fin'])} s ({str(round(sc['fin']-sc['debut'],1)).replace('.', ',')} s) · {mots(s['texte'])} mots", ""]
    for rep in s["repliques"]:
        L.append(f"> **{rep['qui']}** ({f(m['repliques'][k]['debut'])} s) : {rep['texte']}  "); k += 1
    L += ["", "| Plan | Début | Durée | Image |", "|---|---|---|---|"]
    L += [f"| {p[0]} | {f(p[2])} s | {f(p[3])} s | {p[4]} |" for p in plans if p[1] == i]
    n = NOTES["scenes"][i]
    L += ["", f"- **Son** : {n['son']}", f"- **Transition** : {n['transition']}"] + ([f"- **{n['cle_titre']}** : {n['cle']}"] if n.get("cle") else []) + [""]
open(f"histoires/sorties/{id_}/decoupage-scenes.md", "w", encoding="utf-8").write("\n".join(L))
print(id_, len(plans), "plans,", len(r["scenes"]), "scènes")
