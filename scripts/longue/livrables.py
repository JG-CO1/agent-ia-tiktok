"""
script.txt et publication.txt d'une vidéo longue (moteur atelier, à partir de Muhammad Ali), calculés sur le récit, le minutage réel et la vidéo finale.
  python3 scripts/longue/livrables.py <id> <dossier de livraison>
Textes propres à chaque vidéo : scripts/sportifs/livrables/<id>.json (voix, accroche, etapes, question, sources, hashtags, miniatures, notes).
Chapitres = débuts réels des scènes. Coupes = fins de chapitre : 6 parties (l'ouverture va avec le chapitre 1), calées sur l'image exacte de la vidéo.
"""
import json, subprocess, sys
from pathlib import Path

ID, OUT = sys.argv[1], Path(sys.argv[2])
VID = OUT / "video_finale.mp4"
D = json.loads(Path(f"scripts/sportifs/livrables/{ID}.json").read_text(encoding="utf-8"))
R = json.loads(Path(f"histoires/recits/{ID}.json").read_text(encoding="utf-8"))
M = json.loads(Path(f"histoires/sorties/{ID}/minutage.json").read_text(encoding="utf-8"))
LOTS = json.loads(Path(f"scripts/lots/lot{D['lot']}.json").read_text(encoding="utf-8"))["videos"]
duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(VID)]))
mm = lambda t: f"{int(t // 60):02d}:{int(t % 60):02d}"
debuts = [round(s["debut"] * 30) / 30 for s in M["scenes"]]   # la coupe d'image réelle (30 i/s)
debuts[0] = 0.0
fins = debuts[1:] + [duree]
titres = [s["titre"] for s in R["scenes"]]
nets = [t.split(" : ", 1)[-1] for t in titres]
assert len(debuts) == 7, "7 scènes attendues (ouverture + 6 chapitres)"
nmots = sum(len(s["texte"].split()) for s in R["scenes"])
NOM = D["nom"]
HIT = D.get("hit")   # longue tirée d'un de nos Shorts : une fiction, donc sans sources, avec un renvoi vers le Short d'origine

L = [f"{NOM.upper()}, {'L’HISTOIRE COMPLÈTE' if HIT else 'SA VIE RACONTÉE EN BLOCS'} : texte intégral de la narration", D["voix"], ""]
for i, s in enumerate(R["scenes"]):
    L += [f"[{mm(debuts[i])} : {titres[i]}] ({fins[i] - debuts[i]:.1f} s, {len(s['texte'].split())} mots)", s["texte"], ""]
L += ["CINQ PREMIÈRES PHRASES ESSAYÉES (la première est celle de la vidéo)"] + [f"{k + 1}. {p}" for k, p in enumerate(R["premieres_phrases"])]
L += ["", f"{nmots} mots · durée totale {duree:.1f} s ({mm(duree)}).", "", "À SAVOIR"] + [f"- {n}" for n in D["notes"]]
(OUT / "script.txt").write_text("\n".join(L) + "\n", encoding="utf-8")

titre = R["titre"]
assert len(titre) <= 100
parts = [(0.0, fins[1], f"{nets[1]}")] + [(debuts[i], fins[i], nets[i]) for i in range(2, 7)]
tc = lambda t: f"{int(t // 60):02d}:{t % 60:06.3f}"
tags = " ".join(D["hashtags"])
assert len(D["hashtags"]) == 5
shorts = [json.loads(Path(f"histoires/recits/{k}.json").read_text(encoding="utf-8"))["titre"] for k in (LOTS if isinstance(LOTS, dict) else [v["id"] for v in LOTS])]
P = [f"PUBLICATION YOUTUBE : {NOM} ({'histoire complète' if HIT else 'vidéo longue'} n°{D['numero']} de la série)",
     f"Format : 16:9, 1920×1080, 30 i/s, durée réelle {int(duree // 60)} min {int(duree % 60):02d} s.", "",
     f"TITRE ({len(titre)} caractères, 100 au maximum)", titre, "", "DESCRIPTION", *D["accroche"], "", D["etapes"], "", "⏱️ CHAPITRES :",
     *[f"{mm(debuts[i])} {nets[i]}" for i in range(7)], "",
     *(["📱 Le Short d'origine :", f"• {json.loads(Path('histoires/recits/' + R['short_origine'] + '.json').read_text(encoding='utf-8'))['titre']}", ""] if HIT else []),
     "À voir aussi sur la chaîne :", *[f"• {t}" for t in shorts], "",
     "🔔 Abonne-toi, la prochaine histoire arrive très vite !", "", D["question"], "",
     *(["Histoire inventée, personnages en blocs. Voix de synthèse et animation générées par ordinateur.", ""] if HIT else [D["sources"],
     f"Vidéo non officielle : aucun lien avec {D['independance']}. Personnages en blocs, scènes reconstituées, aucune photo ni image réelle, aucun logo. Voix de synthèse et animation générées par ordinateur.", ""]),
     tags, "", "HASHTAGS (5)", tags, "",
     "6 INSTANTS DE COUPE (fins de chapitre) pour Instagram et TikTok",
     *[f"Coupe {k + 1} : {tc(b)}   → partie {k + 1}/6 « {n} » : de {tc(a)} à {tc(b)} ({b - a:.0f} s)" for k, (a, b, n) in enumerate(parts)],
     "(L'ouverture est rattachée à la partie 1. Les coupes tombent sur un changement de plan, entre deux phrases.)", "",
     "MINIATURES", *D["miniatures"], "",
     "Rien n'a été publié : la mise en ligne reste à faire."]
(OUT / "publication.txt").write_text("\n".join(P) + "\n", encoding="utf-8")
print(f"script.txt + publication.txt : {nmots} mots, {duree:.1f} s, coupes {' '.join(mm(b) for _, b, _ in parts)}")
