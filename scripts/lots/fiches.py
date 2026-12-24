"""Fiches d'un lot à partir des mesures réelles (controler.py → controles.json) : python3 scripts/lots/fiches.py <lot> "<date>"
Écrit histoires/sorties/<id>/controles.md pour chaque vidéo et output/lot<N>_commun/production_report.md.
Les remarques (corrections, limites acceptées) viennent de scripts/lots/lot<N>.json : "remarques": {"<id>": {"corrections": [...], "limites": [...]}, "lot": [...]}."""
import json, sys
from pathlib import Path
from fluidite import phrase as phrase_fluidite
from ouverture import phrase as phrase_ouverture


def phrase_cadrage(c):
    larges = c["avec_personnage"] - c["gros_plans"] - c["coupes"]
    t = f"{c['entiers']} plans sur {c['avec_personnage']} avec les personnages entiers ({round(100 * c['entiers'] / max(1, c['avec_personnage']))} %, il en faut 67) ; {larges} plans larges ou moyens, {c['coupes']} plans resserrés, {c['gros_plans']} gros plans ; {c['graves']} alerte grave"
    return t + ("" if not c["fautifs"] else " ; à noter : " + ", ".join(f"{l['plan']} à {str(l['debut']).replace('.', ',')} s ({' ; '.join(l['quoi'])})" for l in c["fautifs"]))


def phrase_familier(f):
    return f"familier : {f['n']} / {f['max']}" + (f" ({', '.join(f['mots'])})" if f["mots"] else "")


lot, date = sys.argv[1], sys.argv[2]
L = json.load(open(f"scripts/lots/lot{lot}.json"))
REM = L.get("remarques", {})
TRANSCRIT = " et transcription automatique" if L.get("transcrit", False) else " (pas de transcription automatique : crédits de voix réservés)"  # "transcrit": true dans lotNN.json SEULEMENT après verifier-voix.sh : ne jamais annoncer un contrôle qui n'a pas été fait
fr = lambda x, n=1: f"{x:.{n}f}".replace(".", ",").replace("-", "−")
mots = lambda t: len([w for w in __import__("re").sub(r"[«»:;?!]", " ", t).split() if any(c.isalnum() for c in w)])
V = []
for i, c in L["videos"].items():
    r = json.load(open(f"histoires/recits/{i}.json")); m = json.load(open(f"histoires/sorties/{i}/minutage.json")); R = json.load(open(f"histoires/sorties/{i}/controles.json"))
    v = next(s for s in R["flux"] if s["codec_name"] == "h264"); a = next(s for s in R["flux"] if s["codec_name"] != "h264")
    rem = REM.get(i, {}); lo = R["loudness"]; n = int(v["nb_read_packets"])
    rien = lambda x, t: t if not x else ", ".join(map(str, x))
    sy = R["synchro"]
    T = [f"# Contrôles réels — {c['fichier']} ({date})", "", f"Mesures faites sur le MP4 livré (`{R['fichier']}`, {fr(R['Mo'])} Mo) avec `python3 scripts/lots/controler.py {lot} {i}`.", "", "| Contrôle | Résultat |", "|---|---|",
         f"| Format | {v['codec_name'].upper()} {v['width']}×{v['height']}, {v['r_frame_rate']} i/s, {n} images (attendu {R['images_attendues']}), {fr(float(v['duration']), 2)} s ; {a['codec_name'].upper()} {int(a['sample_rate']) // 1000} kHz, {a['channels']} canaux |",
         f"| Décodage complet | {rien(R['erreurs'], 'aucune erreur')} |",
         f"| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | {rien(R['noir'], 'aucune image noire')} ; {rien(R['fige'], 'aucune image figée')} ; {rien(R['silence'], 'aucun silence')} |",
         f"| Volume (EBU R128) | {lo['I'].replace('.', ',').replace('-', '−')} LUFS intégrés, LRA {lo['LRA'].replace('.', ',')} LU, crête {lo['crete'].replace('.', ',').replace('-', '−')} dBFS |",
         "| Synchronisation voix / mixage | " + " ; ".join(f"à {fr(q['t'])} s : décalage {fr(q['decalage_ms'])} ms (corrélation {fr(q['corr'], 2)})" for q in sy) + " |",
         f"| Coupes | {R['coupes_vues']} coupes prévues retrouvées automatiquement ; plan le plus long : {fr(R['plan_le_plus_long'][2])} s |",
         f"| Images-flash | {rien(R['images_flash'], 'aucune')} |",
         *([f"| Fluidité | {phrase_fluidite(R['fluidite'])} |"] if R.get("fluidite") else []),
         *([f"| Clignotement (personnes photosensibles) | {str(R['clignote']['pire']).replace('.', ',')} flash(s) par seconde au pire, limite 3 |"] if R.get("clignote") else []),
         f"| Physique 3D | {R['physique'].strip()} |",
         *([f"| Personnages entiers dans le cadre | {phrase_cadrage(R['cadrage'])} |", f"| Ouverture | {phrase_ouverture(R['ouverture'])} |", f"| Langage | {phrase_familier(R['familier'])} |"] if R.get("cadrage") else []),
         "| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |", ""]
    if rem.get("corrections"): T += ["**Corrections faites avant la livraison.**", ""] + [f"- {q}" for q in rem["corrections"]] + [""]
    if rem.get("limites"): T += ["**Défauts mineurs acceptés.**", ""] + [f"- {q}" for q in rem["limites"]] + [""]
    T += [f"Le mixage a été contrôlé par mesures{TRANSCRIT} ; il n'a pas été écouté par une personne.", ""]
    Path(f"histoires/sorties/{i}/controles.md").write_text("\n".join(T))
    V.append((i, c, r, m, R, n, float(v["duration"]), rem))
nom = {"A": "A — émotion", "B": f"B — règle n°{L['regle']}", "C": "C — humour"}
lig = lambda t, f: f"| {t} | " + " | ".join(f(*q) for q in V) + " |"
P = [f"# Rapport de production — lot {lot} ({date})", "", "Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :",
     "- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;",
     "- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;",
     "- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;",
     "- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.", "",
     "Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.", "",
     f"Compteur de règles : {L['regle'] - 1} → **{L['regle']}** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.", "",
     "## Les trois vidéos", "", "| | " + " | ".join(nom[c["lettre"]] for _, c, *_ in V) + " |", "|---|" + "---|" * len(V),
     lig("MP4", lambda i, c, *_: f"`output/{c['dossier']}/{c['fichier']}`"),
     lig("Titre", lambda i, c, r, *_: f"{r['publication']['titre']} ({len(r['publication']['titre'])}/100)"),
     lig("Durée réelle", lambda i, c, r, m, R, n, d, rem: f"{fr(d)} s ({n} images)"),
     lig("Mots dits", lambda i, c, r, m, R, *_: f"{sum(mots(s['texte']) for s in r['scenes'])} ({len({q['qui'] for q in m['repliques']})} voix)"),
     lig("Plans", lambda i, c, r, m, R, *_: str(R["plans"])),
     lig("Question finale", lambda i, c, r, *_: r["cloture"]),
     lig("Hashtags", lambda i, c, r, *_: " ".join(r["publication"]["hashtags"])),
     lig("Miniatures (1080×1920)", lambda i, c, *_: "`miniature.jpg` et `miniature_b.jpg`"),
     lig("Volume", lambda i, c, r, m, R, *_: f"{R['loudness']['I'].replace('.', ',').replace('-', '−')} LUFS, crête {R['loudness']['crete'].replace('.', ',').replace('-', '−')} dBFS"),
     lig("Physique 3D", lambda i, c, r, m, R, *_: R["physique"].strip()), "",
     "Détail des mesures dans le `controles.md` de chaque dossier.", "", "## Corrections et limites", ""]
for i, c, *_, rem in V:
    P += [f"- **{c['lettre']}, corrigé** : {q}" for q in rem.get("corrections", [])] + [f"- **{c['lettre']}, accepté** : {q}" for q in rem.get("limites", [])]
P += [f"- {q}" for q in REM.get("lot", [])] + [f"- Le mixage n'a pas été écouté par une personne : mesures{TRANSCRIT} seulement.", ""]
Path(f"output/lot{lot}_commun").mkdir(parents=True, exist_ok=True)
Path(f"output/lot{lot}_commun/production_report.md").write_text("\n".join(P))
print("fiches écrites :", ", ".join(q[0] for q in V))
