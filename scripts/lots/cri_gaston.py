"""Le cri de Gaston (Short « Petit rugissement ? », consigne de Gabriel du 26 décembre, 14 h 22) : une vraie voix humaine créée avec ElevenLabs. Création originale : aucun nom, aucun extrait, aucun modèle à imiter.
`essais` : les demandes (chacune une seule fois, coût relevé dans la réponse ; arrêt avant 500 crédits). `mesure` : attaque, durée, niveau, hauteur. `monte` : les trois forces + la basse courte."""
import base64, json, os, subprocess, sys
P = "/tmp/zid/gaston/cri"; os.makedirs(P, exist_ok=True); G = "5Qfm4RqcAer0xoyWtoHC"; MAX = 500
tts = lambda t, st, sy, v=1.0: ("tts", {"text": t, "model_id": "eleven_v4", "language_code": "fr", "voice_settings": {"stability": st, "similarity_boost": 0.8, "style": sy, "use_speaker_boost": True, "speed": v}})
sfx = lambda t, d, i=0.55: ("sfx", {"text": t, "duration_seconds": d, "prompt_influence": i})
ESSAIS = {
    "v1": tts("[screaming at the top of his lungs] RRRAAAAAAAAAAAH !", 0.2, 0.9, 0.9), "v2": tts("[roars, full throat, voice cracking] RRRRAAAAAAAAAOOOOOH !!!", 0.0, 1.0, 0.85), "v3": tts("[shouting] RAAAAAAAAAAAAAAAAH !", 0.3, 0.8, 0.8),
    "b1": sfx("An ordinary shy man suddenly shouts at full throat, pretending to be a lion: one single explosive human yell 'RRRAAAAH', instant attack, voice cracks at the end. Comedic, sincere. Dry close microphone, human voice only, no animal, no music, no reverb", 2.0),
    "b2": sfx("One man screaming a long ridiculous 'RRRAAAAAAAH' as loud as he can, instant attack, raw human throat, voice breaks at the end, dry recording, human voice only, no animal, no background", 2.6, 0.7),
    "gorge": tts("[clears throat softly] Hum, hum.", 0.4, 0.6, 0.95), "miaou": tts("[whispering, very shy] Miaou.", 0.45, 0.6, 0.9),
}
def cout(k):
    f = f"{P}/{k}.entetes"
    if not os.path.exists(f): return 0
    return sum(int(l.split(":")[1]) for l in open(f) if l.lower().startswith("character-cost:"))
def essais(noms):
    for k in noms:
        if os.path.exists(f"{P}/{k}.mp3"): continue
        if sum(cout(x) for x in ESSAIS) > MAX - 110: print("budget presque atteint, arrêt"); return
        g, c = ESSAIS[k]; json.dump(c, open(f"{P}/{k}-demande.json", "w"), ensure_ascii=False)
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{G}?output_format=mp3_44100_192" if g == "tts" else "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192"
        r = subprocess.run(["curl", "-s", "-m", "80", "-D", f"{P}/{k}.entetes", "-w", "%{http_code}", "-o", f"{P}/{k}.recu", "-H", "xi-api-key: dummy", "-H", "Content-Type: application/json", "--data-binary", f"@{P}/{k}-demande.json", url], capture_output=True, text=True).stdout
        if r == "200": os.rename(f"{P}/{k}.recu", f"{P}/{k}.mp3"); print(k, "reçu, coût", cout(k))
        else: print(k, r, open(f"{P}/{k}.recu", errors="replace").read()[:300])
    print("total du cri", sum(cout(x) for x in ESSAIS))
def mesure(noms):
    import numpy as np
    for k in noms:
        f = f"{P}/{k}.mp3"
        if not os.path.exists(f): continue
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", "44100", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype="<f4").astype(float); w = 882
        e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)]); s = e.max() * .1; on = np.where(e > s)[0]; a = on[0]; pic = np.where(e > e.max() * .7)[0][0]
        h = []
        for i in range(0, len(x) - 2048, 2205):
            y = x[i:i + 2048]; y = y - y.mean(); r = np.correlate(y, y, "full")[2047:]; q = 63 + int(np.argmax(r[63:551])); h.append(int(44100 / q) if r[q] > .35 * r[0] and np.sqrt((y ** 2).mean()) > s else 0)
        print(f"{k}: {len(x) / 44100:.2f} s, son de {a * .02:.2f} à {on[-1] * .02:.2f} ({(on[-1] - a) * .02:.2f} s), montée {(pic - a) * 20} ms, crête {abs(x).max():.2f}, efficace {e.max():.2f}\n   forme {''.join(' .:-=+*#%@'[min(9, int(9.99 * v / e.max()))] for v in e[::3])}\n   hauteur {h}")
if __name__ == "__main__":
    if sys.argv[1] == "essais": essais(sys.argv[2:] or list(ESSAIS))
    mesure(sys.argv[2:] or list(ESSAIS))
