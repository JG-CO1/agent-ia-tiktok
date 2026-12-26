"""Short « Petit rugissement ? » : le héros est devenu Gaston après l'enregistrement. Pour rester sous 250 crédits, on ne refait QUE les mots qui changent (74 caractères),
et on les raccorde dans les répliques déjà enregistrées, aux silences de la voix (fondus de 12 ms, même niveau, même minutage caractère par caractère). Un seul passage : un morceau déjà enregistré n'est jamais redemandé."""
import base64, json, subprocess, sys, urllib.request, os
import numpy as np

D = "histoires/sorties/humour-lionceau/repliques"; P = "/tmp/zid/gaston"; SR = 44100
GASTON = {"voice_id": "5Qfm4RqcAer0xoyWtoHC", "vitesse": 0.92, "stabilite": 0.5, "style": 0.45, "meme_prise": True}
R = json.load(open("histoires/recits/humour-lionceau.json")); VP = R["voix_persos"]
PIECES = [("a", VP["leo"], "quand ce gardien de zoo", "Dans ma ville, ", " te pose une question… dis non."), ("b", VP["facteur"], "il est trop gentil !", "Oh, ", " Vas-y !"),
          ("c", VP["leo"], "ses bottes,", "Alors quand on entend ", " on se cache."), ("d", GASTON, "Petit rugissement ?", None, None)]

def demande(k, v, texte, av, ap):
    f = f"{P}/{k}.json"
    if os.path.exists(f): return
    for contexte in (True, False):
        c = {"text": texte, "model_id": "eleven_v4", "language_code": "fr", "voice_settings": {"stability": v["stabilite"], "similarity_boost": 0.8, "style": v["style"], "use_speaker_boost": True, "speed": v["vitesse"]}}
        if contexte and av: c |= {"previous_text": av, "next_text": ap}
        json.dump(c, open(f"{P}/{k}-demande.json", "w"), ensure_ascii=False)
        r = subprocess.run(["curl", "-s", "-m", "90", "-w", "%{http_code}", "-o", f"{P}/{k}-reponse.json", "-H", "xi-api-key: dummy", "-H", "Content-Type: application/json", "--data-binary", f"@{P}/{k}-demande.json",
                            f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128"], capture_output=True, text=True)
        if r.stdout == "200": os.rename(f"{P}/{k}-reponse.json", f); print(k, "reçu", "avec contexte" if contexte and av else ""); return
        print(k, r.stdout, open(f"{P}/{k}-reponse.json").read()[:260])
        if r.stdout not in ("400", "422") or not av: sys.exit(1)

for x in PIECES: demande(*x)

# ------------------------------------------------------------------ Raccord
def pcm(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype="<f4").astype(float)
def niveau(x): w = int(.02 * SR); e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, max(1, len(x) - w), w)]); return np.sqrt((e[e > e.max() * .15] ** 2).mean())
def creux(x, t, r=.06):
    """Le point le plus calme autour de t (s) : on coupe là."""
    w = int(.008 * SR); a, b = max(w, int((t - r) * SR)), min(len(x) - w, int((t + r * .5) * SR)); return min(range(a, b, 32), key=lambda i: (x[i - w:i + w] ** 2).mean() * (1 + 4 * abs(i / SR - t)))
def f0(x):
    x = x - x.mean(); r = np.correlate(x, x, "full")[len(x) - 1:]; a, b = int(SR / 420), int(SR / 80); k = a + int(np.argmax(r[a:b])); return SR / k if r[k] > .3 * r[0] else 0
def raccorde(num, qui, k, i0, i1, nouveau, reste0, reste1):
    """Remplace les caractères i0..i1 de la réplique par le morceau `k`."""
    A = json.load(open(f"{D}/{num}-{qui}.json")); al = A["al"]; x = pcm(f"{D}/{num}-{qui}.mp3"); m = json.load(open(f"{P}/{k}.json")); open(f"{P}/{k}.mp3", "wb").write(base64.b64decode(m["audio_base64"])); y = pcm(f"{P}/{k}.mp3"); b = m["alignment"]
    cs, cd, cf = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]; ta, tb = cd[i0], cd[i1] if i1 < len(cs) else len(x) / SR
    ia, ib = creux(x, ta), creux(x, tb); ma, mb = max(0, creux(y, b["character_start_times_seconds"][0] + .03, .03)) if b["character_start_times_seconds"][0] > .03 else 0, min(len(y), int((b["character_end_times_seconds"][-1] + .02) * SR))
    y = y[ma:mb] * (niveau(x) / niveau(y)); n = int(.012 * SR); r = np.linspace(0, 1, n)
    def colle(u, v): u, v = u.copy(), v.copy(); u[-n:] = u[-n:] * (1 - r) + v[:n] * r; return np.concatenate([u, v[n:]])
    w = int(.05 * SR); print(num, "coupes", round(ia / SR, 2), round(ib / SR, 2), "hauteurs avant|nouveau", round(f0(x[ia - 2 * w:ia - w // 2])), round(f0(y[w // 2:2 * w])), "nouveau|après", round(f0(y[-2 * w:-w // 2])), round(f0(x[ib + w // 2:ib + 2 * w])), "moyenne", round(np.median([f0(x[i:i + w]) for i in range(0, len(x) - w, w)])), round(np.median([f0(y[i:i + w]) for i in range(0, len(y) - w, w)])))
    z = colle(colle(x[:ia], y), x[ib:]); d1 = (ia - n) / SR - ma / SR; d2 = (ia - n + len(y) - n - ib) / SR
    C = cs[:i0] + b["characters"] + cs[i1:]; S = cd[:i0] + [t + d1 for t in b["character_start_times_seconds"]] + [t + d2 for t in cd[i1:]]; E = cf[:i0] + [t + d1 for t in b["character_end_times_seconds"]] + [t + d2 for t in cf[i1:]]
    texte = "".join(C); assert texte == nouveau, (texte, nouveau); return z, {"characters": C, "character_start_times_seconds": S, "character_end_times_seconds": E}
def pose(nom, z, al, perso, texte):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", f"{D}/{nom}.mp3"], input=z.astype("<f4").tobytes(), check=True); json.dump({"cle": json.dumps([texte, perso, "eleven_v4"], ensure_ascii=False, separators=(",", ":")), "al": al}, open(f"{D}/{nom}.json", "w"), ensure_ascii=False)

if __name__ == "__main__" and "raccord" in sys.argv:
    vieux = f"{P}/avant"
    if not os.path.exists(vieux): subprocess.run(["cp", "-r", D, vieux], check=True)
    globals()["D"], sortie = vieux, D
    T1, T3, T7 = "Dans ma ville, quand ce gardien de zoo te pose une question… dis non.", "Oh, il est trop gentil ! Vas-y !", "Alors quand on entend ses bottes, on se cache."
    a = raccorde("01", "leo", "a", 15, 32, T1, 0, 0); b = raccorde("03", "facteur", "b", 4, 24, T3, 0, 0); c = raccorde("07", "leo", "c", 22, 41, T7, 0, 0)
    globals()["D"] = sortie
    pose("01-leo", *a, VP["leo"], T1); pose("03-facteur", *b, VP["facteur"], T3); pose("07-leo", *c, VP["leo"], T7)
    g = json.load(open(f"{P}/d.json")); open(f"{P}/d.mp3", "wb").write(base64.b64decode(g["audio_base64"]))
    for n in ("02", "08", "11", "17"): subprocess.run(["cp", f"{P}/d.mp3", f"{D}/{n}-gaston.mp3"], check=True); json.dump({"cle": json.dumps(["Petit rugissement ?", GASTON, "eleven_v4"], ensure_ascii=False, separators=(",", ":")), "al": g["alignment"]}, open(f"{D}/{n}-gaston.json", "w"), ensure_ascii=False)
