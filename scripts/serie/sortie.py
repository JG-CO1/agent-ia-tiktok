#!/usr/bin/env python3
"""Livraison d'un Short de la mini-série « Niveau 99 » dans output/ (hors lot du jour, jamais publié avant l'accord de Gabriel).
À lancer APRÈS `scripts/rendu-lot.sh S99 <id>` (qui rend et assemble), la revue des planches et `scripts/lots/decoupage.py <id>`.
Usage : python3 scripts/serie/sortie.py <id>
Écrit : le MP4, sous_titres.srt, script.txt, publication.txt, decoupage.md, controles.md. Les miniatures sont posées à part."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ID = sys.argv[1]
LOT = "S99v2" if ID.endswith("-v2") else "S99"
FICHE = json.load(open(f"scripts/lots/lot{LOT}.json"))
V = FICHE["videos"][ID]
R = json.load(open(f"histoires/recits/{ID}.json"))
S = Path(f"histoires/sorties/{ID}")
M = json.load(open(S / "minutage.json"))
P = R["publication"]
OUT = Path("output") / V["dossier"]
SRC = Path(f"videos/video-{V['n']}-{ID}/final.mp4")


def sonde(f, champs):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", champs, "-of", "json", str(f)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def tc(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


# ---- garde-fous : on refuse plutôt que de livrer une fiche fausse
assert SRC.exists(), f"rendre et assembler d'abord : {SRC}"
i = sonde(SRC, "stream=codec_name,width,height,r_frame_rate:format=duration")
v = next(s for s in i["streams"] if "width" in s)
a = next(s for s in i["streams"] if "width" not in s)
d = float(i["format"]["duration"])
assert (v["width"], v["height"], v["r_frame_rate"], v["codec_name"], a["codec_name"]) == (1080, 1920, "30/1", "h264", "aac"), i
assert (60 if LOT == "S99v2" else 75) <= d <= 90, f"durée hors limites : {d:.1f}"
assert abs(d - M["duree"]) < 0.2, f"durée {d:.2f} s, minutage {M['duree']:.2f} s"
assert len(P["titre"]) <= 100, len(P["titre"])
assert len(P["bio"]) == 2 and len(P["hashtags"]) == 5 and P["hashtags"][0] == "#Shorts"
assert "Le film complet est sur la chaîne" in P["rappel"]
CTL = S / "controles.json"
assert CTL.exists() and CTL.stat().st_mtime > SRC.stat().st_mtime, f"mesures absentes ou plus anciennes que la vidéo : python3 scripts/lots/controler.py {LOT} {ID}"
bio = "\n".join([" ".join(P["bio"]), P["question"], P["rappel"], " ".join(P["hashtags"])])

OUT.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC, OUT / V["fichier"])
# deux versions sonores (consigne permanente du 26 décembre 2026) : l'image est copiée, seul le son change
subprocess.run(["python3", "scripts/lots/version-sans-musique.py", str(OUT / V["fichier"]), str(S / "audio-sans-musique.m4a")], check=True)
SANS = V["fichier"].replace(".mp4", "_SANS_MUSIQUE.mp4")
shutil.copyfile(S / "sous-titres.srt", OUT / "sous_titres.srt")

# ---- script.txt : le texte exact, réplique par réplique, au minutage réel
L = [P["titre"], "", "NE PAS PUBLIER : épreuve pour Gabriel.", "",
     f"Durée : {d:.1f} s · {sum(len(s['texte'].split()) for s in R['scenes'])} mots · 1080×1920, 30 i/s", ""]
if R.get("premieres_phrases"):
    L += ["# PREMIÈRES PHRASES ESSAYÉES (la première est gardée)"] + [f"#  {k + 1}. {p["texte"]}" for k, p in enumerate(R["premieres_phrases"])] + [""]
NOMS = {"nino": "NINO (il raconte)", "ninod": "NINO", "elio": "ELIO", "n99": "LE 99", "n99z": "LE 99", "voisine": "LA VOISINE", "bako": "BAKO",
        "g40": "LE 40", "g60": "LA 60", "enfant": "L'ENFANT AU TÉLÉPHONE", "elioe": "ELIO ENFANT"}
k = 0
for n, s in enumerate(R["scenes"]):
    L += ["", f"Scène {n + 1} — {s.get('titre', '')} ({tc(M['scenes'][n]['debut'])} → {tc(M['scenes'][n]['fin'])})"]
    for q in s["repliques"]:
        L.append(f"  [{tc(M['repliques'][k]['debut'])}] {NOMS.get(q['qui'], q['qui'].upper())} : {q['texte']}")
        k += 1
L += ["", "RETOURNEMENT", "", R.get("twist", ""), "", "TEXTE FINAL À L'ÉCRAN", "", R["cloture"], ""]
(OUT / "script.txt").write_text("\n".join(L))

(OUT / "publication.txt").write_text("\n".join([
    "NE PAS PUBLIER : Gabriel regarde d'abord.", "",
    f"TITRE ({len(P['titre'])}/100 caractères) : {P['titre']}", "", "BIO (à placer sous la vidéo) :", bio, "",
    "FICHIERS :", f"- YouTube : {V['fichier']} (avec notre musique)",
    f"- TikTok et Instagram : {SANS} (voix, bruitages et ambiances ; la musique s'ajoute depuis la bibliothèque de l'application)", "",
    "MINIATURES : miniature.jpg, miniature_b.jpg", ""]))

# ---- decoupage.md : trois idées d'ouverture, puis scène par scène
o = V.get("ouvertures", {})
D = [f"# Découpage de « {P['titre']} »", ""]
if o:
    D += ["## Trois idées d'ouverture", ""]
    for n, q in enumerate(o["idees"], 1):
        D += [f"{n}. {'(gardée) ' if n == o['gardee'] else ''}{q['image']}", f"   - mouvement : {q['mouvement']}", f"   - son : {q['son']}", f"   - bandeau : {q['bandeau']}"]
    D += ["", f"Pourquoi : {o['pourquoi']}", ""]
sc = S / "decoupage-scenes.md"
if sc.exists():
    D += [sc.read_text().strip(), ""]
(OUT / "decoupage.md").write_text("\n".join(D))

# ---- controles.md : uniquement ce que controler.py a mesuré, plus les remarques écrites après la revue des images
c = S / "controles.json"
assert c.exists(), "lancer d'abord : python3 scripts/lots/controler.py " + LOT + " " + ID
C = json.load(open(c))
rem = FICHE.get("remarques", {}).get(ID, {})
K = [f"# Contrôles de « {P['titre']} »", "", "Mesures faites sur le MP4 livré.", "",
     f"- Format : {v['codec_name'].upper()} {v['width']}×{v['height']}, {v['r_frame_rate']} i/s ; son {a['codec_name'].upper()} ; {d:.2f} s ; {OUT.joinpath(V['fichier']).stat().st_size / 1e6:.1f} Mo",
     f"- Décodage complet : {len(C['erreurs'])} erreur",
     f"- Images noires : {len(C['noir'])} ; images figées : {len(C['fige'])} ; silences de plus de 1,2 s : {', '.join(C['silence']) or 'aucun'}",
     f"- Niveau sonore : {C['loudness']['I']} LUFS, crête {C['loudness']['crete']} dBFS",
     f"- Voix et mixage : décalages mesurés {', '.join(str(q['decalage_ms']) + ' ms' if q['corr'] > 0.1 else f"pas de voix à {q['t']} s" for q in C['synchro'])}",
     f"- Plans : {C['plans']} ; coupes retrouvées dans l'image : {C['coupes_vues']}",
     f"- Physique 3D : {C['physique'].strip()}",
     f"- Cadrage : {json.dumps({k: C['cadrage'][k] for k in ('entiers', 'coupes', 'gros_plans', 'graves', 'moyennes')}, ensure_ascii=False)}",
     f"- Clignotement : {C['clignote']['pire']} flash par seconde au pire",
     f"- Langage familier : {json.dumps(C['familier'], ensure_ascii=False)} (texte de Gabriel, repris mot pour mot)", ""]
if rem.get("corrections"):
    K += ["## Corrigé après la revue", ""] + [f"- {q}" for q in rem["corrections"]] + [""]
K += ["## Limites connues", ""] + ([f"- {q}" for q in rem.get("limites", [])] or ["- (à compléter après la revue des planches)"]) + [""]
(OUT / "controles.md").write_text("\n".join(K))
print(f"livré dans {OUT} : {d:.1f} s, titre {len(P['titre'])} caractères ; {', '.join(sorted(f.name for f in OUT.iterdir()))}")
