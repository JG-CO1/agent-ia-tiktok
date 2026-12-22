"""
Fabrique commune des sources.txt des vidéos longues (à partir de Marie Curie) : chaque extrait est VÉRIFIÉ mot pour mot dans le texte archivé de sa page ;
s'il est introuvable, tout s'arrête (aucune source inventée). L'horodatage vient du minutage réel de la voix.
  ecrire(id_, titre, date, SRC, F, choix, dossier_textes, sortie)
  SRC = {clé: (titre de page, organisme, date de la page, URL, fichier texte)} ; F = [(scène, premiers mots de la phrase, fait, [(clé, extrait)…], remarque)]
"""
import json, re, sys
from pathlib import Path


def norm(s):
    return re.sub(r"\s+", " ", s.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"').replace("\u00a0", " "))


def ecrire(id_, titre, date, SRC, F, choix, dossier, sortie, intro=""):
    MOTS = json.loads(Path(f"histoires/sorties/{id_}/minutage.json").read_text(encoding="utf-8"))["mots"]
    CH = [s["titre"] for s in json.loads(Path(f"histoires/recits/{id_}.json").read_text(encoding="utf-8"))["scenes"]]
    TXT = {k: norm((Path(dossier) / v[4]).read_text(encoding="utf-8")) for k, v in SRC.items()}

    def instant(sc, debut):
        mots, cible = [w for w in MOTS if w["scene"] == sc], debut.split()
        for i in range(len(mots) - len(cible) + 1):
            if [m["texte"] for m in mots[i:i + len(cible)]] == cible:
                t = mots[i]["debut"]
                return f"{int(t // 60):02d}:{int(t % 60):02d}"
        sys.exit(f"PHRASE INTROUVABLE dans la scène {sc} : {debut}")

    L = [titre, "=" * 78, "", f"Pages ouvertes et archivées le {date}. Chaque extrait a été comparé mot pour mot au texte de la page (scripts/sportifs/verif_sources.py).", intro, ""]
    sc0 = -1
    for sc, deb, fait, ex, rem in F:
        if sc != sc0:
            L += [CH[sc].upper(), "-" * 78]
            sc0 = sc
        L.append(f"[{instant(sc, deb)}] {fait}")
        for k, e in ex:
            if norm(e) not in TXT[k]:
                sys.exit(f"EXTRAIT INTROUVABLE dans {k} : {e}")
            t, org, dp, u, _ = SRC[k]
            L += [f"    Source [{k}] : {t} ({org}, {dp})", f"    URL : {u}", f"    Extrait exact : « {e} »"]
        if rem:
            L.append(f"    Remarque : {rem}")
        L.append("")
    L += ["CHOIX ÉDITORIAUX", "-" * 78] + [f"- {c}" for c in choix] + [""]
    Path(sortie).parent.mkdir(parents=True, exist_ok=True)
    Path(sortie).write_text("\n".join(L), encoding="utf-8")
    print(f"{len(F)} faits, {sum(len(f[3]) for f in F)} extraits vérifiés -> {sortie}")
