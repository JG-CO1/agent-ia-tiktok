#!/usr/bin/env python3
"""Les répliques de Rinto (combat contre Brik, puis épisode 1 « Le dessin »), par ElevenLabs (la clé est injectée par le proxy). Chaque prise : <dossier>/<ligne>_<voix>_<n>.{mp3,json} ; une prise déjà faite n'est jamais redemandée.
  python3 scripts/rinto/voix_combat.py <dossier> <ligne:voix,…> <nombre de prises>"""
import base64, json, sys, urllib.request
from pathlib import Path
VOIX = {"adrien": "TTtB1x9U8PF0Vgf20IAP", "serieux": "DbbNuBL7lf62XwY7arQb", "kenzy": "xclXfpLYbMIBNgiHTm8S", "maxime": "5Qfm4RqcAer0xoyWtoHC", "leo": "jsScnYkNNda9Q1NES5nn", "raphael": "OKpKhTrwN6S16IfQTHzZ", "hugo": "3Tp5mYhT9wrfnry9pzvV", "adina": "FvmvwvObRqIHojkEGh5N", "jeanne": "txtf1EDouKke753vN8SL"}
# Règle de Gabriel (29 déc.) : Rinto (adrien, l'acteur choisi par Gabriel le 30 déc.) est très calme et SÛR DE LUI (il a de l'aura), phrases nettes, jamais traînantes ; les autres ont une voix très humaine, une émotion précise par réplique (stabilité 0 = jeu le plus libre).
# Les prises de histoires/voix/ datent d'avant cette règle.
# « intro » : le prénom prononcé est faux, il sert à l'intonation et il est remplacé par un bip (scripts/blender/voix_intro.py)
LIGNES = {"intro": "[deep low voice, very calm, self-assured] Salut. Moi, mon nom, c'est Arthur.", "intro2": "[deep low voice, very calm, self-assured] T'as pas entendu ? C'est normal.", "choix": "[deep low voice, very calm, self-assured] Beaucoup trop lent. Deux doigts suffisent.", "rate": "[deep low voice, very calm, self-assured] Raté.", "mange": "[deep low voice, very calm, self-assured] Je mange, là.", "lent": "[deep low voice, very calm, self-assured] Beaucoup trop lent.", "doigts": "[deep low voice, very calm, self-assured] Deux doigts suffisent.", "personne": "[deep low voice, very calm, self-assured] Personne.", "quiestu": "[breathless, voice shaking, scared] T'es qui… ?"}
EP1 = {"n1": "Il arrête ce coup de poing d'une seule main. L'autre tient sa glace.",
 "n2": "Le chiffre, c'est le nombre de gens qui connaissent ton prénom. Moins il y en a, plus tu es fort.",
 "n3": "Brik : trois cent douze. Rinto : un seul.",
 "n4": "Et ce un, c'est elle. Lila. Sa petite sœur.",
 "l1": "[playful, giggling, mouth full] Quoi ? Elle fondait.",
 "n5": "Avant, il avait deux. Leur père les emmenait manger une glace tous les dimanches.",
 "n6": "Et puis un soir, un accident. Le chiffre est descendu tout seul.",
 "l2": "[whispering, voice trembling, tender] [sighs] Moi, je l'oublierai jamais, ton prénom.",
 "n7": "Depuis, il ne l'a plus dit à personne. Et il a toujours une glace à la main.",
 "n8": "Mais ce soir, Lila rentre de l'école sans parler. Et son dessin est déchiré.",
 "r1": "[deep low voice, very calm, self-assured] Qui ?",
 "l3": "[sniffles] [holding back tears, voice breaking] Brik. Et toute sa bande.",
 "r2": "[deep low voice, very calm, self-assured] Bouge pas. J'en ai pour une glace.",
 "l4": "[relieved, teasing, smiling] T'as mis longtemps.",
 "r3": "[deep low voice, very calm, self-assured] Ma glace a même pas fondu.",
 "l5": "[laughing warmly] Ha ha ha !",
 "n9": "Il lui a rendu son dessin. Presque entier. Il manque juste un morceau. Celui où elle avait écrit son prénom."}
# la version « vraie ville » de l'épisode 1 (accord de Gabriel, 29 déc. : 800 crédits au plus pour ces six phrases)
VILLE = {"v1": "Si quelqu'un lit ce papier, il perd toute sa force.",
 "v2": "Lui, il en a un. Un seul.",
 "v3": "Aujourd'hui, à l'école, Lila a dessiné son frère. Et dessous, elle a écrit son prénom.",
 "v4": "À chaque coin de rue, il retrouve un morceau du dessin. Mais pas celui du prénom.",
 "b1": "[snickering, mocking] Oh, c'est mignon. Donne.",
 "l6": "[crying out, desperate, voice cracking] Rends-le-moi !"}
LIGNES.update(EP1); LIGNES.update(VILLE)
if __name__ == "__main__":
    D = Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True); total = 0
    for c in sys.argv[2].split(","):
        l, v = c.split(":")
        for n in ([int(sys.argv[3][1:])] if sys.argv[3][0] == "n" else range(int(sys.argv[3]))):  # « n5 » : la prise 5 seulement
            f = D / f"{l}_{v}_{n}.mp3"
            if f.exists(): continue
            q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOIX[v]}/with-timestamps?output_format=mp3_44100_128", json.dumps({"text": LIGNES[l], "model_id": "eleven_v4" if v in ("hugo", "leo", "adrien", "serieux", "kenzy", "maxime") else "eleven_v3", "language_code": "fr", "seed": 100 + n, "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.3, "speed": 1.06} if v == "hugo" else {"stability": 0.5, "similarity_boost": 0.8, "speed": 0.93} if v in ("leo", "adrien", "serieux", "kenzy", "maxime") else {"stability": 0.0, "similarity_boost": 0.8}}).encode(), {"xi-api-key": "dummy", "content-type": "application/json"})
            with urllib.request.urlopen(q, timeout=120) as r: cout = int(r.headers.get("character-cost") or 0); d = json.load(r)
            f.write_bytes(base64.b64decode(d["audio_base64"])); f.with_suffix(".json").write_text(json.dumps(d["alignment"], ensure_ascii=False)); total += cout; print(f.name, cout)
    print("crédits :", total)
