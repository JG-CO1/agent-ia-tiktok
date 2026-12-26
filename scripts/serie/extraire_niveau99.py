#!/usr/bin/env python3
"""Shorts 2, 3 et 4 de « Niveau 99 », tirés du film (docs/NIVEAU-99-FILM.md) : aucun crédit, aucune voix refaite.
Coupe la voix du film aux pauses (video/histoire/blocs/conte/niveau99/extraits.json), ajoute « Le film entier est sur ma chaîne. » prise dans la voix du Short n°1,
écrit histoires/recits/<id>.json, histoires/sorties/<id>/minutage.json (avec la table des morceaux et le minutage du film, pour rejouer les mêmes gestes) et video/public/histoires/<id>.mp3.
  python3 scripts/serie/extraire_niveau99.py [niveau99-ep2 …]"""
import json, math, os, subprocess, sys
import numpy as np

FILM, EP1, SR = "longue-niveau99", "niveau99-ep1", 44100
J = lambda p: json.load(open(p, encoding="utf8"))
X = J("video/histoire/blocs/conte/niveau99/extraits.json")
rf, mf, r1, m1 = J(f"histoires/recits/{FILM}.json"), J(f"histoires/sorties/{FILM}/minutage.json"), J(f"histoires/recits/{EP1}.json"), J(f"histoires/sorties/{EP1}/minutage.json")
RAPPEL, TAGS = "Le film complet est sur la chaîne. Abonne-toi, t'es ma sauvegarde.", ["#Shorts", "#Niveau99", "#InThisTown", "#Storytime", "#Suspense"]
PUB = {
 "niveau99-ep2": dict(n=2, titre="Pour le venger, j'ai donné la voix de ma mère… (Niveau 99, épisode 2)", question="Toi, tu l'aurais rattrapé ?",
  bio=["Premier étage de la tour : Bako, niveau 20, il a jamais perdu, et il a plus peur de rien.", "Moi, j'suis niveau 9. Mais mon frère m'avait dit : regarde ce qu'il a perdu."],
  phrases=["Pour battre un niveau 20, j'ai donné la voix de ma mère.", "Le mec, il savait plus qu'on pouvait tomber.", "9 ? Ils m'envoient un 9 ?", "Il a tapé. J'ai volé contre le mur.", "En trois jours, j'suis monté à 9."],
  jaunes=["9", "20", "99", "souvenir", "perdu", "tomber", "chute"],
  twist="Pour monter les étages de la tour, Nino donne un souvenir par niveau, jusqu'à la voix de sa mère. Au premier étage, Bako, niveau 20, le bat à chaque coup. Nino se souvient du conseil de son frère : regarde ce qu'il a perdu. Bako a donné sa première chute : il ne sait plus qu'on peut tomber. Nino l'attire au bord ; le sol s'ouvre ; et au lieu de le laisser, il lui attrape la main."),
 "niveau99-ep3": dict(n=3, titre="Ce matin, une femme a pleuré en me voyant… (Niveau 99, épisode 3)", question="Toi, tu sais qui est le grand sur la photo ?",
  bio=["J'suis niveau 41, et j'compte plus ce que j'donne.", "Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand."],
  phrases=["Ce matin, une femme a pleuré en me voyant.", "Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand.", "J'suis niveau 41. J'compte plus ce que j'donne.", "Il paraît que c'est ma mère.", "Il s'appelle comment, celui que tu venges ?"],
  jaunes=["41", "40", "60", "97", "Minus", "photo", "visages", "poings"],
  twist="Nino monte et oublie : il ne reconnaît plus sa mère. Au deuxième étage, le 40 a donné tous les visages : un miroir l'arrête. Au troisième, la 60 a oublié l'enfant qui l'appelle, mais son corps s'en souvient. Elle demande à Nino le nom de celui qu'il venge : il ne sait plus. En haut, le 99 au manteau gris lui tend le poing et dit la phrase de son frère : « T'es prêt, Minus ? »"),
 "niveau99-ep4": dict(n=4, titre="J'avais 97 niveaux dans les bras. Et j'ai pas pu frapper… (Niveau 99, épisode 4)", question="Toi, tu aurais frappé ?",
  bio=["97 face à 99. Un seul coup, et c'est fini.", "Mais dans sa main, y'a tout ce qu'il reste de mon frère."],
  phrases=["Une seconde. Mon frère frappe.", "J'avais 97 niveaux dans les bras.", "Le dernier souvenir de mon frère, c'était moi.", "Il savait pas ce que c'était, une larme.", "T'es prêt, Minus ? Et ma bouche, elle a répondu toute seule."],
  jaunes=["97", "99", "Minus", "dorée", "souvenir", "poings", "bille"],
  twist="Le 99 a pris à Elio son dernier souvenir en quatre secondes, puis il a pleuré devant Nino sans savoir pourquoi. Arrivé en haut à 97, Nino voit le 99 lui tendre le poing et dire la phrase de son frère. Dans sa main, la bille dorée d'Elio : son dernier souvenir, celui qui le tenait debout, c'était Nino. S'il frappe, la bille casse, et de son frère il ne reste plus rien nulle part."),
}


def son(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()


def bords(x, ms=12):
    n = int(SR * ms / 1000); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x


par = {}
for i, w in enumerate(mf["mots"]): par.setdefault(w["scene"], []).append((i, w))
VF, V1 = son(f"video/public/histoires/{FILM}.mp3"), son(f"video/public/histoires/{EP1}.mp3")
parle = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))  # niveau de la voix, sans les silences
GAIN = parle(VF) / parle(V1); DEC = 0.13  # le minutage affiche les mots 0,13 s en avance sur le son
coupe = lambda w: math.ceil((w["debut"] - 0.06) * 30 - 1e-6)  # première image d'un plan qui démarre sur ce mot (règle du moteur)

for ID in sys.argv[1:] or [k for k in X if k != "_"]:
    E, P = X[ID], PUB[ID]; n, mots, scenes, reps, table, voix, textes = 0, [], [], [], [], [], []
    qui_de = lambda i: next((q["qui"] for q in mf["repliques"] if q["mot0"] <= i <= q["mot1"]), "nino")
    for k, c in enumerate(E["morceaux"]):
        W = par[c["s"]]; f0 = coupe(W[c["a"]][1]); fin = W[c["b"]][1]["fin"]
        suivant = W[c["b"] + 1][1] if c["b"] + 1 < len(W) else par[c["s"] + 1][0][1]
        f1 = coupe(suivant) if c["apres"] == "suite" else min(coupe(suivant), math.ceil((fin + c["apres"]) * 30)); d = (n - f0) / 30
        table.append({"t0": round(n / 30, 6), "f0": round(f0 / 30, 6), "v": 1}); avant = len(mots)
        for i, w in W[c["a"]:c["b"] + 1]:
            q = qui_de(i); w2 = {**w, "debut": round(w["debut"] + d, 6), "fin": round(w["fin"] + d, 6), "scene": k}
            if not reps or reps[-1]["qui"] != q or reps[-1]["scene"] != k or i in {z["mot0"] for z in mf["repliques"]}: reps.append({"qui": q, "scene": k, "debut": w2["debut"], "fin": w2["fin"], "mot0": len(mots), "mot1": len(mots)})
            reps[-1].update(fin=w2["fin"], mot1=len(mots)); mots.append(w2)
        x = VF[int(f0 / 30 * SR):int(f1 / 30 * SR)]; b0, b1 = np.abs(x[:int(.03 * SR)]).max(), np.abs(x[-int(.03 * SR):]).max()
        if max(b0, b1) > 0.03: print(f"  attention {ID} morceau {k} : la coupe n'est pas dans un silence ({b0:.3f}, {b1:.3f})")
        voix.append(bords(x)); scenes.append({"debut": n / 30, "fin": (n + f1 - f0) / 30}); textes.append(" ".join(w["texte"] for w in mots[avant:])); n += f1 - f0; dernier = f1
    # la phrase du Short n°1
    L = [w for w in m1["mots"] if w["scene"] == 12]; a = next(i for i, w in enumerate(L) if w["texte"] == "Le"); b = next(i for i, w in enumerate(L) if w["texte"].startswith("chaîne")); assert " ".join(w["texte"] for w in L[a:b + 1]) == "Le film entier est sur ma chaîne."
    s0, s1 = L[a]["debut"] - 0.06 + 0.02, min(L[b]["fin"] + 0.3, L[b + 1]["debut"] + DEC - 0.03) if b + 1 < len(L) else L[b]["fin"] + 0.3
    k, d = len(E["morceaux"]), n / 30 - s0; table.append({"t0": round(n / 30, 6), "f0": round(dernier / 30, 6), "v": E["fin"]["vitesse"]}); m0 = len(mots)
    mots += [{**w, "debut": round(w["debut"] + d, 6), "fin": round(w["fin"] + d, 6), "scene": k} for w in L[a:b + 1]]
    voix.append(bords(V1[int(s0 * SR):int(s1 * SR)] * GAIN)); duree = (n + math.ceil((s1 - s0 + E["fin"]["queue"]) * 30)) / 30
    reps.append({"qui": "nino", "scene": k, "debut": mots[m0]["debut"], "fin": mots[-1]["fin"], "mot0": m0, "mot1": len(mots) - 1}); scenes.append({"debut": n / 30, "fin": duree}); textes.append("Le film entier est sur ma chaîne.")
    v = np.concatenate(voix); os.makedirs(f"histoires/sorties/{ID}", exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-b:a", "192k", f"video/public/histoires/{ID}.mp3"], input=v.astype(np.float32).tobytes(), check=True)
    sc = [{"titre": f"Morceau {i + 1}" if i < k else "Le film", "texte": t, "repliques": [{"qui": q["qui"], "texte": " ".join(w["texte"] for w in mots[q["mot0"]:q["mot1"] + 1])} for q in reps if q["scene"] == i]} for i, t in enumerate(textes)]
    assert len(P["titre"]) <= 100
    r = {**{c: r1[c] for c in ("contenu_ia", "fabrication", "duree_min", "decalage_mots", "format", "sous_titres_y", "rendu", "voix_multi", "mise_en_scene")}, "episode": ID, "id": ID, "titre": P["titre"].upper(),
         "publication": {"titre": P["titre"], "bio": P["bio"], "question": P["question"], "rappel": RAPPEL, "hashtags": TAGS}, "premieres_phrases": [{"texte": t, **({"gardee": True} if i == 0 else {})} for i, t in enumerate(P["phrases"])],
         "twist": P["twist"], "cloture": P["question"], "queue": E["fin"]["queue"], "mots_jaunes": P["jaunes"], "mots_rouges": [], "voix_persos": rf["voix_persos"], "appel_abonne": False, "acceleration": 1.0,
         "extrait_de": FILM, "serie": {"nom": "Niveau 99", "episode": P["n"], "publication": "NE PAS PUBLIER : épreuve pour Gabriel"}, "scenes": sc}
    json.dump(r, open(f"histoires/recits/{ID}.json", "w", encoding="utf8"), ensure_ascii=False, indent=2)
    film = {"recit": {"id": FILM, "episode": FILM, "mise_en_scene": "niveau99", "format": "longue", "decalage_mots": rf["decalage_mots"], "scenes": [{"texte": s["texte"]} for s in rf["scenes"]], "cloture": ""}, "minutage": {c: mf[c] for c in ("duree", "mots", "scenes", "repliques")}}
    json.dump({"duree": round(duree, 6), "mots": mots, "scenes": scenes, "repliques": reps, "voix": f"histoires/{ID}.mp3", "dureeMin": 0, "extrait": {"table": table, "film": film}}, open(f"histoires/sorties/{ID}/minutage.json", "w", encoding="utf8"), ensure_ascii=False)
    print(f"{ID} : {duree:.2f} s, {len(mots)} mots, {len(sc)} scènes, voix {len(v) / SR:.2f} s, gain de la dernière phrase {GAIN:.2f}")
