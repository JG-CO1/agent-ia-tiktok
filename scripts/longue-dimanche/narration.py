#!/usr/bin/env python3
"""Narration de liaison (intro, 10 liens, outro) : voix locale Piper (même voix et même traitement que les histoires).
Usage : .venv-piper/bin/python scripts/longue-dimanche/narration.py <dossier_travail>
Sortie : <dossier>/nar/<nom>.wav (traité, -16 LUFS) + <dossier>/nar/minutage.json (durée, mots)."""
import json, subprocess, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
W = Path(sys.argv[1]); (W / "nar").mkdir(parents=True, exist_ok=True)
plan = json.load(open(RACINE / "scripts/longue-dimanche/plan.json"))
lignes = [("intro", plan["intro"]["texte"])] + [(f"lien{r['n']:02d}", r["lien"]) for r in plan["regles"]] + [("outro", plan["outro"]["texte"])]
PRON = {"trente et un": "trente-et-un"}
out = {}
for nom, texte in lignes:
    dit = texte
    for k, v in PRON.items():
        dit = dit.replace(k, v)
    brut = W / "nar" / f"{nom}-brut.wav"
    entree = json.dumps({"scenes": [{"texte": dit, "rythme": 1}], "sortie": str(brut), "reglages": {}})
    res = json.loads(subprocess.run([sys.executable, str(RACINE / "scripts/tts-piper.py")], input=entree.encode(), capture_output=True, check=True).stdout)
    final = W / "nar" / f"{nom}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(brut), "-af",
                    "highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=140:makeup=2,atempo=1.08,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000",
                    "-ac", "2", str(final)], check=True)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(final)], capture_output=True, text=True).stdout)
    mots = [{"texte": m["texte"], "debut": m["debut"] / 1.08, "fin": m["fin"] / 1.08} for m in res["mots"]]
    out[nom] = {"texte": texte, "duree": d, "mots": mots}
    print(nom, round(d, 2), "s")
json.dump(out, open(W / "nar" / "minutage.json", "w"), ensure_ascii=False, indent=1)
