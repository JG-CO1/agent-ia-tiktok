#!/usr/bin/env python3
"""Les répliques de Rinto contre Brik, par ElevenLabs (la clé est injectée par le proxy). Chaque prise : <dossier>/<ligne>_<voix>_<n>.{mp3,json} ; une prise déjà faite n'est jamais redemandée.
  python3 scripts/rinto/voix_combat.py <dossier> <ligne:voix,…> <nombre de prises>"""
import base64, json, sys, urllib.request
from pathlib import Path
VOIX = {"maxime": "5Qfm4RqcAer0xoyWtoHC", "leo": "jsScnYkNNda9Q1NES5nn", "raphael": "OKpKhTrwN6S16IfQTHzZ"}
LIGNES = {"rate": "[calm, bored] Raté.", "mange": "[calm, bored] Je mange, là.", "lent": "[calm, cold] Beaucoup trop lent.", "doigts": "[calm, low voice] Deux doigts suffisent.", "personne": "[calm, quiet] Personne.", "quiestu": "[breathless, scared] T'es qui… ?"}
if __name__ == "__main__":
    D = Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True); total = 0
    for c in sys.argv[2].split(","):
        l, v = c.split(":")
        for n in range(int(sys.argv[3])):
            f = D / f"{l}_{v}_{n}.mp3"
            if f.exists(): continue
            q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOIX[v]}/with-timestamps?output_format=mp3_44100_128", json.dumps({"text": LIGNES[l], "model_id": "eleven_v3", "language_code": "fr", "seed": 100 + n, "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode(), {"xi-api-key": "dummy", "content-type": "application/json"})
            with urllib.request.urlopen(q, timeout=120) as r: cout = int(r.headers.get("character-cost") or 0); d = json.load(r)
            f.write_bytes(base64.b64decode(d["audio_base64"])); f.with_suffix(".json").write_text(json.dumps(d["alignment"], ensure_ascii=False)); total += cout; print(f.name, cout)
    print("crédits :", total)
