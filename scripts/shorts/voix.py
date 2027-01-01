#!/usr/bin/env python3
"""Voix d'un Short (ElevenLabs, clé injectée par le proxy) : python3 scripts/shorts/voix.py <dossier avec lignes.json> <numéro de prise> [ligne,ligne…]
Écrit <ligne>_<prise>.{mp3,json} ; une prise déjà faite n'est jamais redemandée ; s'arrête avant le plafond de crédits accordé (compte tenu dans credits.txt)."""
import base64, json, sys, urllib.request
from pathlib import Path
D, n = Path(sys.argv[1]), int(sys.argv[2]); J = json.loads((D / "lignes.json").read_text()); C = D / "credits.txt"; veut = sys.argv[3].split(",") if len(sys.argv) > 3 else None
for l, v, texte in J["lignes"]:
    f = D / f"{l}_{n}.mp3"; deja = int(C.read_text()) if C.exists() else 0
    if f.exists() or (veut and l not in veut): continue
    if deja + len(texte) > J["plafond"]: sys.exit(f"plafond de {J['plafond']} crédits : {deja} déjà dépensés, je m'arrête avant « {l} »")
    corps = {"text": texte, "model_id": "eleven_v4" if v in ("hugo", "adrien") else "eleven_v3", "language_code": "fr", "seed": 100 + n, "voice_settings": {"stability": .42, "similarity_boost": .8, "style": .3, "speed": 1.06} if v == "hugo" else {"stability": .5, "similarity_boost": .8, "speed": .93} if v == "adrien" else {"stability": 0.0, "similarity_boost": .8}}
    q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{J['voix'][v]}/with-timestamps?output_format=mp3_44100_128", json.dumps(corps).encode(), {"xi-api-key": "dummy", "content-type": "application/json"})
    with urllib.request.urlopen(q, timeout=120) as r: cout = int(r.headers.get("character-cost") or len(texte)); d = json.load(r)
    f.write_bytes(base64.b64decode(d["audio_base64"])); f.with_suffix(".json").write_text(json.dumps(d["alignment"], ensure_ascii=False)); C.write_text(str(deja + cout)); print(f.name, cout, flush=True)
print("crédits dépensés :", C.read_text())
