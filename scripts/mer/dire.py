"""Voix gratuite sur l'ordinateur : une courte voix de référence, puis chaque phrase dite séparément avec CETTE voix (Qwen3-TTS 0.6B Base, Apache 2.0).
   python dire.py <modele> <reference.wav> "<texte de la référence>" <dossier> [graine]
   Une phrase déjà dite n'est pas refaite : on peut couper et reprendre. Voix de test seulement (les vidéos publiées gardent ElevenLabs)."""
import json, os, sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
modele, ref, dit, dossier = sys.argv[1:5]; graine = int(sys.argv[5]) if len(sys.argv) > 5 else 7; ici = os.path.dirname(os.path.abspath(__file__))
P = [(p[0], p[2]) for p in json.load(open(ici + "/../../histoires/monde-mer/texte.json"))["phrases"]]; os.makedirs(dossier, exist_ok=True); torch.set_num_threads(4)
manque = lambda: sorted((p for p in P if not os.path.exists(f"{dossier}/{p[0]}.wav")), key=lambda p: len(p[1])); print(len(manque()), "phrases à dire", flush=True)
def bonne(x, w, sr):  # trop court pour le texte = la voix s'est arrêtée toute seule ; trop long = elle divague
    y = np.abs(np.asarray(w)); v = np.where(y > 0.02)[0]; n = len(x); d = (v[-1] - v[0]) / sr if len(v) else 0; return n / 24 < d < n / 7 + 1.6
if manque():
    m = Qwen3TTSModel.from_pretrained(modele, device_map="cpu", dtype=torch.float32, attn_implementation="sdpa"); q = m.create_voice_clone_prompt(ref_audio=ref, ref_text=dit)
    for tour in range(6):
        reste = manque()
        for i in range(0, len(reste), 4):
            lot = reste[i:i + 4]; t = time.time(); torch.manual_seed(graine + 100 * tour + i); W, sr = m.generate_voice_clone(text=[p[1] for p in lot], language=["French"] * len(lot), voice_clone_prompt=q * len(lot), non_streaming_mode=True, max_new_tokens=int(40 + 1.6 * max(len(p[1]) for p in lot)))
            for (n, x), w in zip(lot, W):
                ok = bonne(x, w, sr); print(n, f"{len(w) / sr:.2f} s, {len(x.split()) / (len(w) / sr) * 60:.0f} mots/min", "" if ok else "À REFAIRE", flush=True)
                if ok: sf.write(f"{dossier}/{n}.wav", w, sr)
            print(f"   tour {tour}, lot en {time.time() - t:.0f} s", flush=True)
    print("reste", [p[0] for p in manque()], flush=True)
