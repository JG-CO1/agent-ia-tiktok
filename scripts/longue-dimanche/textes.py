#!/usr/bin/env python3
"""Écrit script.txt, storyboard.txt et publication.txt de la vidéo longue (à partir de plan.json, du minutage et de la chronologie).
Usage : python3 scripts/longue-dimanche/textes.py <dossier_travail> <dossier_livrables>"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
W = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
plan = json.load(open(RACINE / "scripts/longue-dimanche/plan.json"))
chrono = json.load(open(W / "chronologie.json"))
deb = {s["nom"]: (s["debut"], s["fin"]) for s in chrono["segments"]}


def mmss(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


def titre_court(src):
    s = open(RACINE / "videos" / src / "script.md", encoding="utf8").read().splitlines()[0][2:]
    return s


def narration(src, fin):
    """Narration de l'histoire (première personne), jusqu'à la phrase qui précède la question finale."""
    m = json.load(open(RACINE / "videos" / src / "assets/minutage.json"))
    mots = [w for w in m["mots"] if w["fin"] <= fin + 0.01]
    return " ".join(w["texte"] for w in mots)


# ---------------------------------------------------------------- script.txt
L = [f"SCRIPT — {plan['titre_video'].upper()}", f"Durée totale : {mmss(chrono['duree'])} · YouTube 16:9 · voix locale (Piper) + histoires déjà produites", ""]
L += [f"[{mmss(deb['intro'][0])}] INTRO (narrateur)", plan["intro"]["texte"], ""]
for r in plan["regles"]:
    n = r["n"]
    L += [f"[{mmss(deb[f'lien{n:02d}'][0])}] RÈGLE N°{n} — {r['titre']} (narrateur)", r["lien"], ""]
    L += [f"[{mmss(deb[f'clip{n:02d}'][0])}] HISTOIRE DE LA RÈGLE N°{n} (voix de l'histoire, reprise du Short « {titre_court(r['src'])} »)", narration(r["src"], r["fin_phrase_avant_question"]), ""]
L += [f"[{mmss(deb['outro'][0])}] OUTRO (narrateur)", plan["outro"]["texte"], ""]
(OUT / "script.txt").write_text("\n".join(L), encoding="utf8")

# ---------------------------------------------------------------- storyboard.txt
S = [f"STORYBOARD — {plan['titre_video'].upper()}", "Format 1920×1080 (16:9), 30 i/s. Fabrication 100 % locale : Pillow/numpy (cartes), FFmpeg (montage), Piper (voix de liaison), « Numbers » (musique).",
     "Aucun logo ni élément Roblox, décors et personnages en blocs originaux.", ""]
a, b = deb["intro"]
S += [f"{mmss(a)} → {mmss(b)}  INTRO : ville en blocs de nuit, porte de la chambre 31 qui luit, titre « 10 RÈGLES DE LA VILLE QUI ONT MAL TOURNÉ » (glisse depuis la gauche) ; sous-titres mot à mot ; musique Numbers + nappe de tension.", ""]
for r in plan["regles"]:
    n = r["n"]
    a, b = deb[f"lien{n:02d}"]
    S.append(f"{mmss(a)} → {mmss(b)}  CARTE n°{n} : gros chiffre {n} (apparition avec rebond), titre « {r['titre']} », frise des dix règles (compte à rebours), coup de basse, narrateur : « {r['lien']} »")
    a, b = deb[f"clip{n:02d}"]
    S.append(f"{mmss(a)} → {mmss(b)}  HISTOIRE n°{n} : le rendu vertical du Short ({r['src']}) au centre, fond flouté du même plan, à gauche « RÈGLE N°{n} », à droite la règle (« {r['regle']} »), sous-titres de l'histoire incrustés ; la question finale du Short est retirée.")
    S.append("")
a, b = deb["outro"]
S += [f"{mmss(a)} → {mmss(b)}  OUTRO : « ET TOI ? », escalier des dix règles (10 → 1), bouton « ABONNE-TOI » au moment où le narrateur le dit, question pour les commentaires, fondu vers la nuit.", ""]
(OUT / "storyboard.txt").write_text("\n".join(S), encoding="utf8")

# ---------------------------------------------------------------- publication.txt
TITRE = "10 règles de la ville qui ont mal tourné (de la moins terrible à la pire)"
assert len(TITRE) <= 100
shorts = []
for r in plan["regles"]:
    shorts.append(f"- {titre_court(r['src'])} (règle n°{r['n']} de cette vidéo)")
P = [f"TITRE ({len(TITRE)}/100 caractères) : {TITRE}", "",
     "DESCRIPTION / BIO :",
     "Dans cette ville, chaque règle semble anodine… jusqu'au jour où elle tourne mal. Dix histoires racontées à la première personne, de la moins terrible à la pire, avec la chambre 31 pour finir.",
     "Et toi, laquelle de ces dix règles aurais-tu été incapable de respecter ? Dis-le-moi en commentaire !",
     "",
     "#Shorts #InThisTown #Storytime #TwistFinal #Histoire #Suspense",
     "",
     "SHORTS LIÉS (histoires reprises dans cette vidéo, titres des Shorts de la semaine) :"] + shorts + [
     "",
     "(Liens des Shorts : à ajouter à la main une fois publiés.)"]
(OUT / "publication.txt").write_text("\n".join(P), encoding="utf8")
print("textes écrits :", OUT)
