"""Voix gratuite sur l'ordinateur : une courte voix de référence, puis chaque phrase dite séparément avec CETTE voix (Qwen3-TTS 0.6B Base, Apache 2.0).
   python dire.py <modele> <reference.wav> "<texte de la référence>" <dossier> [graine]
   Une phrase déjà dite n'est pas refaite : on peut couper et reprendre. Voix de test seulement (les vidéos publiées gardent ElevenLabs)."""
import json, os, sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
modele, ref, dit, dossier = sys.argv[1:5]; graine = int(sys.argv[5]) if len(sys.argv) > 5 else 7; ici = os.path.dirname(os.path.abspath(__file__))
P = [(p[0], p[2]) for p in json.load(open(ici + "/../../histoires/monde-mer/texte.json"))["phrases"]]; os.makedirs(dossier, exist_ok=True); torch.set_num_threads(4)
reste = sorted((p for p in P if not os.path.exists(f"{dossier}/{p[0]}.wav")), key=lambda p: len(p[1])); print(len(reste), "phrases à dire", flush=True)
if reste:
    m = Qwen3TTSModel.from_pretrained(modele, device_map="cpu", dtype=torch.float32, attn_implementation="sdpa"); q = m.create_voice_clone_prompt(ref_audio=ref, ref_text=dit)
    for i in range(0, len(reste), 4):
        lot = reste[i:i + 4]; t = time.time(); torch.manual_seed(graine + i); W, sr = m.generate_voice_clone(text=[p[1] for p in lot], language=["French"] * len(lot), voice_clone_prompt=q * len(lot), max_new_tokens=int(60 + 1.6 * max(len(p[1]) for p in lot)))
        for (n, x), w in zip(lot, W):
            sf.write(f"{dossier}/{n}.wav", w, sr); print(n, f"{len(w) / sr:.2f} s, {len(x.split()) / (len(w) / sr) * 60:.0f} mots/min", flush=True)
        print(f"   lot en {time.time() - t:.0f} s", flush=True)
