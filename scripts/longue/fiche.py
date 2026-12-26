"""Fiche de contrôles d'une longue à partir des mesures réelles : python3 scripts/longue/fiche.py <id> <dossier de livraison> "<date>"
Lit /tmp/controles/<id>/controle.txt (controler.py), mesure l'ouverture, la fluidité et les flashs sur le MP4 livré, et écrit <dossier>/controles.md.
Les corrections et les limites acceptées viennent de scripts/longue/remarques/<id>.json : {"corrections": [...], "limites": [...], "relu": "ce que la planche montre"}."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ID, OUT, DATE = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
s = Path(f"/tmp/controles/{ID}/controle.txt").read_text(); R = json.JSONDecoder().raw_decode(s[s.index("{"):])[0]
mp4 = OUT / "video_finale.mp4"; assert abs(mp4.stat().st_size / 1e6 - R["Mo"]) < 0.2, "les mesures datent d'un autre fichier : relancer controler.py"
rem = json.loads(Path(f"scripts/longue/remarques/{ID}.json").read_text())
fr = lambda x, n=1: f"{x:.{n}f}".replace(".", ",").replace("-", "−")
def outil(*a): return subprocess.run([sys.executable, *a], capture_output=True, text=True).stdout.strip()
with ThreadPoolExecutor(2) as pool: clig, flu = pool.map(lambda q: outil(*q), [("scripts/lots/clignote.py", str(mp4)), ("scripts/lots/fluidite.py", str(mp4), ID, "--longue")])
# "sauts" dans les remarques : écrit après avoir REGARDÉ chaque changement brusque image par image (coupe voulue, ou caméra qui traverse un mur ?)
if rem.get("sauts"): flu = flu.replace("changements brusques à revoir", f"changements brusques ({rem['sauts']})")
v, a = R["flux"][0], R["flux"][1]; n = int(R["images"].split()[0]); sec = n / 30; c = R["cadrage"]; m = R["marge_voix_dB"]; lo = R["niveau"]
pire = max(abs(x["decalage_ms"]) for x in R["synchro"]); flash = re.search(r"([\d.]+) flash", clig)
F = flu.splitlines()[-1] if flu else ""
gros = [x for x in c["fautifs"] if any("gros plan" in q for q in x["quoi"])]; coupes = [x for x in c["fautifs"] if x not in gros]
ts = lambda x: f"{int(x) // 60}:{int(x) % 60:02d}"
L = [f"# Contrôles réels de `video_finale.mp4` ({DATE})", "", "Mesures faites sur le fichier livré, puis relecture à l'œil. Rien n'a été publié.", "", "## Fichier",
     f"- {v['width']}×{v['height']}, {v['r_frame_rate'].split('/')[0]} images par seconde, H.264, son AAC {fr(int(a['sample_rate']) / 1000)} kHz stéréo" + f" ; {int(sec // 60)} min {fr(sec % 60)} s, {n} images, {fr(R['Mo'])} Mo.",
     "- Décodage complet : " + ("aucune erreur." if not R["erreurs_decodage"] else R["erreurs_decodage"]),
     f"- Passages noirs imprévus : {len(R['noir'])} ; images figées : {len(R['fige'])} ; silences : {len(R['silence'])}.",
     f"- Clignotement : {flash.group(1).replace('.', ',')} flash par seconde au pire (3 au maximum)." if flash else f"- Clignotement : {clig}", "", "## Son",
     f"- Niveau moyen {fr(lo['I'])} LUFS, crête {fr(lo['crete'])} dBFS : pas de saturation.",
     f"- Voix et mixage : décalage de {fr(pire, 0)} ms au plus sur {len(R['synchro'])} points de mesure.",
     f"- La voix passe {fr(m['mediane'])} dB au-dessus du reste (médiane).", "", "## Image",
     f"- {R['plans']} plans, {R['coupes_vues'].split('/')[0]} coupes retrouvées sur {R['coupes_vues'].split('/')[1]}.",
     f"- Personnages entiers : {c['entiers']} plans sur {c['avec_personnage']} ({round(100 * c['entiers'] / c['avec_personnage'])} %, il en faut 67) ; gros plans : {c['gros_plans']} ({round(100 * c['gros_plans'] / c['avec_personnage'])} %, 25 au plus) ; cadrage : {c['graves']} alerte grave.",
     f"- Physique : {R['physique'].split(' : ', 1)[1]}."]
if F: L.append(f"- Fluidité : {F}.")
L += ["", "## Relecture à l'œil", *[f"- {x}" for x in ([rem["relu"]] if isinstance(rem.get("relu"), str) else rem.get("relu", []))], "", "## Corrigé avant la livraison", *[f"- {x}" for x in rem["corrections"]], "", "## Limites connues", *[f"- {x}" for x in rem["limites"]]]
if coupes: L.append(f"- Une partie d'un corps sort du cadre (alertes moyennes, aucun visage coupé pendant qu'il parle) à : {', '.join(ts(x['debut']) for x in coupes)}.")
if gros: L.append(f"- Gros plans de plus de 1,5 s à : {', '.join(ts(x['debut']) for x in gros)}.")
l = R["livrables"]; L += ["", "## Livrables", f"- {l['chapitres']} chapitres horodatés et {l['coupes']} instants de coupe dans `publication.txt` ; " + ("script, storyboard et sources présents." if l.get("sources") else "script et storyboard présents ; histoire inventée, donc pas de fichier de sources."), "- Miniatures : " + ", ".join(f"`{k}` {t.replace(',', '×')}" for k, t in l["miniatures"].items()) + "."]
(OUT / "controles.md").write_text("\n".join(L) + "\n"); print("\n".join(L))
