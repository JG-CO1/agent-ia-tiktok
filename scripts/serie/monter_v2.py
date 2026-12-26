"""NIVEAU 99, version 2 : la piste voix du film, rouverte. Aucune phrase du film n'est réenregistrée : on coupe la voix de la version 1 entre deux phrases, on écarte, on pose dans
le trou les phrases ajoutées (scripts/serie/voix_ajouts_v2.ts) ou rien (un combat sans parole). 0 crédit, relançable autant qu'on veut :  python3 -I scripts/serie/monter_v2.py [--minutage : sans refaire le son]
Écrit histoires/recits/longue-niveau99-v2.json, histoires/sorties/longue-niveau99-v2/{voix.mp3, minutage.json}, video/public/histoires/longue-niveau99-v2.mp3.
Minutage : les mots du film gardent leur scène ET leur rang (tous les repères de histoire.ts restent bons, seuls les instants bougent) ; les mots ajoutés sont dans la scène 5, à leur place dans le temps ;
`trous` = {nom: [début, fin]} (secondes), `ajouts` = {nom: [premier, dernier mot dans la scène 5]}. Un trou dure toujours un nombre entier d'images."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR, V1, V2 = 48000, Path("histoires/sorties/longue-niveau99"), Path("histoires/sorties/longue-niveau99-v2")
R = json.load(open("histoires/recits/longue-niveau99.json")); M = json.load(open(V1 / "minutage.json")); DEC = R.get("decalage_mots", 0)
# (nom du trou, scène, « derniers mots avant le trou »[, n-ième fois], durée en secondes, [(phrase ajoutée, instant dans le trou)])
TROUS = [
 ("tonnerre", 0, "Le plus fort du quartier.", 1, 2.2, [("tonnerre", 0.1)]),
 # l'ouverture : quatre vrais morceaux du combat du frère, puis le carton de Nino
 ("quatre", 0, "Ça a duré quatre secondes.", 1, 3.6, []),
 ("zero", 0, "j'suis niveau zéro.", 1, 1.2, []),
 ("promesse", 1, "il a pas pu me toucher.", 1, 9.0, [("promesse", 0.35)]),
 ("cendre", 1, "Ils ont regardé leurs pieds.", 1, 4.6, [("cendre", 0.35)]),
 ("non", 1, "Oublie, petit.", 1, 1.5, [("non", 0.45)]),
 # « quatre secondes » : le combat du frère. Le premier trou, c'est la première seconde (tout ce qu'il a) ; le second, la poussière qui tombe, puis il recommence
 ("qt-frappe", 1, "Mon frère frappe.", 1, 21.5, []),
 ("qt-bouge", 1, "Le mec a pas bougé.", 1, 10.5, []),
 ("entrainement", 2, "j'en ai pas besoin.", 1, 16.0, [("entrainement", 1.6)]),
 # le combat contre Bako
 ("bk-carton", 2, "Bako, niveau 20.", 1, 1.1, []),
 ("bk-reponse", 2, "Ils m'envoient un 9 ?", 1, 4.1, [("personne", 0.1)]),
 ("bk-coup1", 2, "Il a tapé.", 1, 2.4, []),
 ("bk-mur", 2, "J'ai volé contre le mur.", 1, 1.3, []),
 ("bk-combat", 2, "J'me suis relevé.", 1, 11.6, []),
 ("bk-coup2", 2, "Il a retapé.", 1, 1.7, []),
 ("bk-charge", 2, "Tape plus fort !", 1, 3.0, []),
 ("bk-etoile", 2, "Il a tapé.", 2, 2.4, []),
 ("rafale", 3, "Niveau 40.", 1, 1.6, [("rafale", 0.25)]),
 # le combat contre le 40 : dix croisements, puis Nino s'immobilise
 ("r40-duel", 3, "Il frappe tout ce qui bouge.", 1, 14.5, []),
 ("silence", 3, "Niveau 60.", 1, 2.1, [("silence", 0.25)]),
 # le combat contre la 60 : les trois phrases sont entre la deuxième et la troisième chute
 ("s60-chutes", 3, "Elle m'a mis par terre trois fois.", 1, 20.0, [("reste", 9.6), ("promis", 11.6), ("aqui", 13.7)]),
 # le grand combat, au-dessus des nuages
 ("cd-qui", 3, "Il s'est approché.", 1, 5.8, [("tubats", 1.1), ("saisplus", 3.05)]),
 ("cd-ciel", 3, "J'ai serré les poings.", 1, 40.0, [("compte", 30.7)]),
 ("donnee", 4, "C'était moi, dans dix ans.", 1, 4.2, [("donnee", 0.45)]),
]
MOTS = M["mots"]
def bout(sc, phrase, n):
    p = phrase.split(); rang = [i for i, w in enumerate(MOTS) if w["scene"] == sc]
    for a in range(len(rang) - len(p) + 1):
        if [MOTS[rang[a + j]]["texte"] for j in range(len(p))] == p:
            n -= 1
            if n == 0: return rang[a + len(p) - 1]
    raise SystemExit(f"introuvable, scène {sc} : {phrase}")
def lire(f, filtre="anull"):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-af", filtre, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
voix = lire(V1 / "voix-assemblee.wav"); dehors, mots, trous, ajouts, reps, t1 = [], [], {}, {}, [], 0.0
def calme(a, b):
    """L'instant le plus silencieux entre deux phrases (fenêtre de 12 ms)."""
    n = int(0.012 * SR); i0, i1 = int(a * SR), max(int(a * SR) + n + 1, int(b * SR)); e = np.convolve(voix[i0:i1] ** 2, np.ones(n), "valid"); return (i0 + int(np.argmin(e)) + n // 2) / SR
decal, prec, k0, reste, liste = 0.0, 0, 0, 0.0, []
for nom, sc, phrase, n, D, poses in TROUS:
    i = bout(sc, phrase, n); c = calme(MOTS[i]["fin"] - DEC - 0.02, MOTS[i + 1]["debut"] - DEC + 0.03); liste.append((c, i, nom, round(D * 30) / 30, poses))
liste.sort()
def morceau(a, b):
    x = voix[int(a * SR):int(b * SR)].copy(); f = int(0.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
rang5 = 0
for c, i, nom, D, poses in liste:
    dehors.append(morceau(prec, c)); mots += [{**w, "debut": w["debut"] + decal, "fin": w["fin"] + decal} for w in MOTS[k0:i + 1]]; k0, prec = i + 1, c
    trou = np.zeros(int(round(D * SR)), np.float32); a0 = c + decal; trous[nom] = [round(a0, 4), round(a0 + D, 4)]
    for aj, dt in poses:
        q = json.load(open(V2 / "ajouts" / f"{aj}.json")); al = q["al"]; P = R["voix_persos"][q["qui"]]; h = P.get("hauteur", 1); fin = al["character_end_times_seconds"][-1] + 0.12
        x = lire(V2 / "ajouts" / f"{aj}.mp3", ",".join([f"atrim=0:{fin:.3f}", "asetpts=PTS-STARTPTS"] + ([f"aresample={SR}", f"asetrate={round(SR * h)}", f"aresample={SR}", f"atempo={1 / h:.4f}"] if h != 1 else [])))
        o = int(dt * SR); m = min(len(x), len(trou) - o); trou[o:o + m] += x[:m]
        if m < len(x) - int(0.12 * SR): raise SystemExit(f"« {aj} » dépasse du trou « {nom} » ({len(x) / SR + dt:.2f} s dans {D:.2f} s)")
        mm, cur, st = [], "", 0.0
        for j, ch in enumerate(al["characters"] + [" "]):
            if ch.isspace():
                if cur: mm.append((cur, st, al["character_end_times_seconds"][j - 1]))
                cur = ""
            else:
                if not cur: st = al["character_start_times_seconds"][j]
                cur += ch
        ecrits = q["texte"].split(); assert len(ecrits) == len(mm), aj
        ajouts[aj] = [rang5, rang5 + len(mm) - 1]; rang5 += len(mm); mots += [{"texte": e, "debut": a0 + dt + a + DEC, "fin": a0 + dt + b + DEC, "scene": 5, "qui": q["qui"]} for e, (_, a, b) in zip(ecrits, mm)]
    dehors.append(trou); decal += D
dehors.append(voix[int(prec * SR):]); mots += [{**w, "debut": w["debut"] + decal, "fin": w["fin"] + decal} for w in MOTS[k0:]]; y = np.concatenate(dehors)
mots.sort(key=lambda w: w["debut"])
def ou(t): return t + sum(D for c, _, _, D, _ in liste if t - DEC > c - 0.02)
for q in M["repliques"]:  # une réplique coupée par un trou devient plusieurs morceaux
    ks = MOTS[q["mot0"]:q["mot1"] + 1]; cur = []
    for w in ks:
        d = ou(w["debut"]); f = d + w["fin"] - w["debut"]
        if cur and d - cur[-1][1] > 0.9: reps.append((q["qui"], q["scene"], cur)); cur = []
        cur.append((d, f))
    reps.append((q["qui"], q["scene"], cur))
reps = [{"qui": a, "scene": s, "debut": c[0][0], "fin": c[-1][1] + 0.12} for a, s, c in reps] + [{"qui": json.load(open(V2 / "ajouts" / f"{n}.json"))["qui"], "scene": 5, "debut": [w for w in mots if w["scene"] == 5][a]["debut"], "fin": [w for w in mots if w["scene"] == 5][b]["fin"] + 0.12} for n, (a, b) in ajouts.items()]
reps.sort(key=lambda q: q["debut"])
for q in reps:
    ks = [k for k, w in enumerate(mots) if w["scene"] == q["scene"] and q["debut"] - 1e-6 <= w["debut"] <= q["fin"]]; q["mot0"], q["mot1"] = ks[0], ks[-1]
scenes = [{"debut": ou(s["debut"] + 0.001) - 0.001 if i else 0, "fin": 0} for i, s in enumerate(M["scenes"])]
for i, s in enumerate(scenes): s["fin"] = scenes[i + 1]["debut"] if i + 1 < len(scenes) else M["scenes"][i]["fin"] + decal
V2.mkdir(parents=True, exist_ok=True); brut = V2 / "voix-assemblee.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(brut)], input=y.astype("<f4").tobytes(), check=True)
json.dump({"duree": M["duree"] + decal, "mots": mots, "scenes": scenes, "repliques": reps, "trous": trous, "ajouts": ajouts, "voix": "histoires/longue-niveau99-v2.mp3"}, open(V2 / "minutage.json", "w"), ensure_ascii=False, indent=1)
R2 = {**R, "id": "longue-niveau99-v2", "episode": "longue-niveau99-v2", "mise_en_scene": "niveau99v2", "version": 2}
json.dump(R2, open("histoires/recits/longue-niveau99-v2.json", "w"), ensure_ascii=False, indent=2)
print(f"film : {M['duree']:.1f} s -> {M['duree'] + decal:.1f} s, {len(liste)} trous, {rang5} mots ajoutés")
for n, (a, b) in trous.items(): print(f"  {n:13s} {a:7.2f} -> {b:7.2f}")
if "--minutage" in sys.argv: raise SystemExit  # l'encodage de la voix (deux minutes quand la machine est chargée) se fait à part
L = json.load(open(V1 / "loudnorm.json"))  # le même réglage de niveau que la version 1, au centième près
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(brut), "-af", f"highpass=f=75,acompressor=threshold=-20dB:ratio=2.2:attack=4:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={L['input_i']}:measured_TP={L['input_tp']}:measured_LRA={L['input_lra']}:measured_thresh={L['input_thresh']}:offset={L['target_offset']}:linear=true", "-ar", str(SR), "-ac", "1", "-b:a", "128k", str(V2 / "voix.mp3")], check=True)
pub = Path("video/public/histoires/longue-niveau99-v2.mp3"); pub.write_bytes((V2 / "voix.mp3").read_bytes())
