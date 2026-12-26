#!/usr/bin/env python3
"""Les quatre Shorts de « Niveau 99 » version 2, coupés dans le film v2 : aucun crédit, aucune voix refaite. Même méthode que extraire_niveau99.py, mais les morceaux sont donnés en plans ou en secondes
(video/histoire/blocs/conte/niveau99/extraits2.json), pour garder les combats entiers, là où personne ne parle.
Écrit, par Short : histoires/recits/<id>.json, histoires/sorties/<id>/minutage.json (table des morceaux + minutage du film), video/public/histoires/<id>.mp3, video/public/musique/<id>.wav (thèmes de combat du film,
aux mêmes images) et, pour tous, extraits2-plans.json (les plans du film dans chaque morceau).
  npx tsx scripts/longue/… plans → /tmp/zid/plans.json ; puis  python3 scripts/serie/extraire_niveau99_v2.py <plans.json> [niveau99-ep1-v2 …]"""
import json, math, os, subprocess, sys
import numpy as np

FILM, EP1, SR = "longue-niveau99-v2", "niveau99-ep1", 44100
J = lambda p: json.load(open(p, encoding="utf8"))
D = "video/histoire/blocs/conte/niveau99"
X, PLANS = J(f"{D}/extraits2.json"), J(sys.argv[1])
rf, mf, r1, m1 = J(f"histoires/recits/{FILM}.json"), J(f"histoires/sorties/{FILM}/minutage.json"), J(f"histoires/recits/{EP1}.json"), J(f"histoires/sorties/{EP1}/minutage.json")
RAPPEL, TAGS = "Le film complet est sur la chaîne. Abonne-toi, t'es ma sauvegarde.", ["#Shorts", "#Niveau99", "#InThisTown", "#Storytime", "#Suspense"]
PUB = {
 "niveau99-ep1-v2": dict(n=1, titre="Mon frère « Tonnerre », niveau 61… celui qui a sonné était niveau 99 (Niveau 99, épisode 1)", question="Toi, tu l'aurais faite, cette promesse ?",
  bio=["On l'appelait Tonnerre : niveau 61, le plus fort du quartier. Hier soir, un niveau 99 a sonné chez nous.", "Ça a duré quatre secondes. Et ses quatre secondes, j'vais lui rendre."],
  phrases=["(l'action seule : la rafale de Tonnerre, vingt coups en deux secondes)", "Mon frère, il était niveau 61. Le plus fort du quartier.", "Ça a duré quatre secondes.", "Une seconde. Mon frère frappe.", "Ses quatre secondes… j'vais lui rendre."],
  jaunes=["61", "99", "Tonnerre", "quatre", "dorée", "promesse", "rendre"],
  twist="Elio « Tonnerre », niveau 61, donne tout ce qu'il a à l'homme au manteau gris : vingt coups en deux secondes, un sillon de cinquante mètres. Le 99 n'a pas bougé. En quatre secondes, il lui prend son dernier souvenir ; puis il pleure devant Nino, sans savoir pourquoi. Nino, niveau zéro, promet à son frère de rendre ces quatre secondes."),
 "niveau99-ep2-v2": dict(n=2, titre="Pour le venger, j'ai donné la voix de ma mère… (Niveau 99, épisode 2)", question="Toi, tu l'aurais rattrapé ?",
  bio=["Premier étage de la tour : Bako Sans-Peur, niveau 20, il a jamais perdu.", "Moi, j'suis niveau 9. Mais mon frère m'avait dit : regarde ce qu'il a perdu."],
  phrases=["(l'action seule : Nino traverse deux piliers et le mur)", "Pour battre un niveau 20, j'ai donné la voix de ma mère.", "9 ? Ils m'envoient un 9 ?", "Le mec, il savait plus qu'on pouvait tomber.", "Personne m'envoie. J'viens chercher Cendre."],
  jaunes=["9", "20", "99", "Cendre", "perdu", "tomber", "chute"],
  twist="Premier étage de la tour. Bako Sans-Peur, niveau 20, envoie Nino à travers deux piliers et un mur ; Nino se relève, tape, vole, revient. Puis il se souvient du conseil de son frère : regarde ce qu'il a perdu. Bako a donné sa première chute : il ne sait plus qu'on peut tomber. Le sol s'ouvre ; et au lieu de le laisser, Nino lui attrape la main."),
 "niveau99-ep3-v2": dict(n=3, titre="Elle m'a mis par terre trois fois… et son téléphone a sonné (Niveau 99, épisode 3)", question="Toi, tu sais qui est le grand sur la photo ?",
  bio=["Madame Silence, niveau 60. Autour du cou, un téléphone qui sonne tout le temps.", "Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand."],
  phrases=["(l'action seule : la troisième chute, le palier entier s'affaisse)", "Ce matin, une femme a pleuré en me voyant.", "Elle m'a mis par terre trois fois.", "Reste par terre, petit.", "Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand."],
  jaunes=["60", "Silence", "trois", "promis", "téléphone", "Maman", "photo"],
  twist="Nino monte et oublie : il ne reconnaît plus sa mère. Au troisième étage, Madame Silence, niveau 60, le met par terre trois fois, sans un bruit. Il se relève : il a promis, il ne sait plus à qui. Alors il décroche le téléphone qu'elle porte au cou. Sa tête avait oublié son enfant, pas le reste : elle tombe à genoux. Puis elle demande à Nino le nom de celui qu'il venge."),
 "niveau99-ep4-v2": dict(n=4, titre="97 contre 99, au-dessus des nuages… et mon poing s'est arrêté (Niveau 99, épisode 4)", question="Toi, tu frapperais ?",
  bio=["Il a tué mon frère en quatre secondes. Moi, j'suis niveau 97, et j'sais plus pour qui j'me bats.", "Une. Deux. Trois."],
  phrases=["(l'action seule : le plus grand trou dans la mer de nuages, puis vingt coups en deux secondes)", "Il a tué mon frère en quatre secondes.", "Niveau 97. Il me restait trois billes, et j'savais même plus pourquoi j'étais là.", "Tu te bats pour qui ?", "J'sais plus. Mais j'ai promis."],
  jaunes=["97", "99", "quatre", "poings", "promis", "trois"],
  twist="Tout en haut, Nino, niveau 97, retrouve Cendre, le 99 qui a éteint son frère. Ils traversent le toit, percent la mer de nuages, et chaque choc y ouvre un trou. Nino compte : une, deux, trois. Il plonge, et son poing s'arrête à un doigt : en face, Cendre ne se protège pas, il lui tend le sien."),
}


def son(f, voies=1):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", str(voies), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(b, dtype=np.float32).copy(); return x if voies == 1 else x.reshape(-1, voies)


def bords(x, ms=12, ms2=None):
    n, k = int(SR * ms / 1000), int(SR * (ms2 or ms) / 1000); x = x.copy(); f = (lambda u: u) if x.ndim == 1 else (lambda u: u[:, None])
    x[:n] *= f(np.linspace(0, 1, n)); x[-k:] *= f(np.linspace(1, 0, k)); return x


im = lambda t: math.ceil(t * 30 - 1e-4)  # première image d'un instant (règle du moteur)
DEBUT = {p[0]: im(p[1]) for p in PLANS}; ORDRE = sorted((im(p[1]), p[0]) for p in PLANS)
borne = lambda b: DEBUT[b] if isinstance(b, str) else im(b)
MOTS = sorted(((w, i) for i, w in enumerate(mf["mots"])), key=lambda z: z[0]["debut"])
qui_de = lambda i: next(((q["qui"], k) for k, q in enumerate(mf["repliques"]) if q["mot0"] <= i <= q["mot1"]), ("nino", -1))
VF, V1 = son(f"video/public/histoires/{FILM}.mp3"), son(f"video/public/histoires/{EP1}.mp3")
parle = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))  # niveau de la voix, sans les silences
GAIN = parle(VF) / parle(V1); DEC = 0.13  # le minutage affiche les mots 0,13 s en avance sur le son
fic = f"{D}/extraits2-plans.json"; TOUT = J(fic) if os.path.exists(fic) else {}

for ID in sys.argv[2:] or [k for k in X if k != "_"]:
    E, P = X[ID], PUB[ID]; n, mots, scenes, reps, table, voix, textes, plans, vus, musique = 0, [], [], [], [], [], [], [], {}, []
    TH = {t: son(f"histoires/sorties/{FILM}/musique-{t}.wav", 2) for t in E["themes"]}
    def theme(a, b):
        z = np.zeros((int(round((b - a) / 30 * SR)), 2), np.float32)
        for x in TH.values(): y = x[int(a / 30 * SR):int(a / 30 * SR) + len(z)]; z[:len(y)] += y
        return z
    for k, (ba, bb) in enumerate(E["morceaux"]):
        f0, f1 = borne(ba), borne(bb); d = (n - f0) / 30; table.append({"t0": round(n / 30, 6), "f0": round(f0 / 30, 6), "v": 1}); avant = len(mots); prec = None
        for w, i in MOTS:
            if not f0 / 30 - 0.05 <= w["debut"] < f1 / 30 - 0.05: continue
            if w["fin"] > f1 / 30 + 0.1: print(f"  attention {ID} morceau {k} : « {w['texte']} » dépasse la coupe")
            q, rep = qui_de(i); w2 = {**w, "debut": round(max(w["debut"] + d, n / 30), 6), "fin": round(w["fin"] + d, 6), "scene": k}
            if rep != prec: reps.append({"qui": q, "scene": k, "debut": w2["debut"], "fin": w2["fin"], "mot0": len(mots), "mot1": len(mots)}); prec = rep
            reps[-1].update(fin=w2["fin"], mot1=len(mots)); mots.append(w2)
        L = [(a, i) for a, i in ORDRE if f0 < a < f1]; tete = [i for a, i in ORDRE if a <= f0][-1]; m0 = mots[avant]["debut"] if len(mots) > avant else n / 30
        for a, i in [(f0, tete)] + L:
            vus[i] = vus.get(i, 0) + 1; plans.append({"id": f"e{P['n']}-{i}" + ("" if vus[i] == 1 else f"-{vus[i]}"), "film": i, "scene": k, "dt": round((n + a - f0) / 30 - (m0 - 0.06) - 0.002, 5)})
        x = VF[int(f0 / 30 * SR):int(f1 / 30 * SR)]; b0, b1 = np.abs(x[:int(.03 * SR)]).max(), np.abs(x[-int(.03 * SR):]).max()
        if max(b0, b1) > 0.03: print(f"  attention {ID} morceau {k} : la coupe n'est pas dans un silence ({b0:.3f}, {b1:.3f})")
        voix.append(bords(x)); musique.append(bords(theme(f0, f1), 8, 60)); scenes.append({"debut": n / 30, "fin": (n + f1 - f0) / 30}); textes.append(" ".join(w["texte"] for w in mots[avant:])); n += f1 - f0; dernier = f1
    # la phrase de fin, prise dans la voix du Short n°1 de la version 1
    L = [w for w in m1["mots"] if w["scene"] == 12]; a = next(i for i, w in enumerate(L) if w["texte"] == "Le"); b = next(i for i, w in enumerate(L) if w["texte"].startswith("chaîne")); assert " ".join(w["texte"] for w in L[a:b + 1]) == "Le film entier est sur ma chaîne."
    s0, s1 = L[a]["debut"] - 0.06 + 0.02, min(L[b]["fin"] + 0.3, L[b + 1]["debut"] + DEC - 0.03) if b + 1 < len(L) else L[b]["fin"] + 0.3
    k, d = len(E["morceaux"]), n / 30 - s0; table.append({"t0": round(n / 30, 6), "f0": round(dernier / 30, 6), "v": E["fin"]["vitesse"]}); m0 = len(mots)
    mots += [{**w, "debut": round(w["debut"] + d, 6), "fin": round(w["fin"] + d, 6), "scene": k} for w in L[a:b + 1]]
    voix.append(bords(V1[int(s0 * SR):int(s1 * SR)] * GAIN)); total = n + math.ceil((s1 - s0 + E["fin"]["queue"]) * 30); duree = total / 30
    reps.append({"qui": "nino", "scene": k, "debut": mots[m0]["debut"], "fin": mots[-1]["fin"], "mot0": m0, "mot1": len(mots) - 1}); scenes.append({"debut": n / 30, "fin": duree}); textes.append("Le film entier est sur ma chaîne.")
    musique[-1] = theme(borne(E["morceaux"][-1][0]), dernier + total - n); musique[-1] = bords(musique[-1], 8, 900)  # la musique du film continue pendant la dernière phrase
    # secondes du Short où un thème de combat joue : la musique de marque s'y tait
    mus = np.concatenate(musique); fen = [bool(np.abs(mus[int(i * SR / 30):int((i + 1) * SR / 30)]).max(initial=0) > 1e-3) for i in range(total)]
    plages, i = [], 0
    while i < total:
        if not fen[i]: i += 1; continue
        j = i
        while j < total and any(fen[j:j + E.get("silence_max", 45)]): j += 1
        plages.append([round(i / 30, 3), round(j / 30, 3)]); i = j
    tc = next(((q["t0"] + E["chute"] - q["f0"]) for q, r in zip(table, table[1:]) if q["f0"] <= E["chute"] < q["f0"] + r["t0"] - q["t0"]), None)
    v = np.concatenate(voix); os.makedirs(f"histoires/sorties/{ID}", exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-b:a", "192k", f"video/public/histoires/{ID}.mp3"], input=v.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_s16le", f"video/public/musique/{ID}.wav"], input=mus.astype(np.float32).tobytes(), check=True)
    sc = [{"titre": f"Morceau {i + 1}" if i < k else "Le film", "texte": t, "repliques": [{"qui": q["qui"], "texte": " ".join(w["texte"] for w in mots[q["mot0"]:q["mot1"] + 1])} for q in reps if q["scene"] == i]} for i, t in enumerate(textes)]
    assert len(P["titre"]) <= 100, len(P["titre"])
    r = {**{c: r1[c] for c in ("contenu_ia", "fabrication", "duree_min", "decalage_mots", "format", "sous_titres_y", "rendu", "voix_multi")}, "mise_en_scene": "niveau99v2", "episode": ID, "id": ID, "titre": P["titre"].upper(),
         "publication": {"titre": P["titre"], "bio": P["bio"], "question": P["question"], "rappel": RAPPEL, "hashtags": TAGS}, "premieres_phrases": [{"texte": t, **({"gardee": True} if i == 0 else {})} for i, t in enumerate(P["phrases"])],
         "twist": P["twist"], "cloture": P["question"], "queue": E["fin"]["queue"], "mots_jaunes": P["jaunes"], "mots_rouges": [], "voix_persos": rf["voix_persos"], "appel_abonne": False, "acceleration": 1.0,
         "extrait_de": FILM, "serie": {"nom": "Niveau 99", "episode": P["n"], "version": 2, "publication": "NE PAS PUBLIER : épreuve pour Gabriel"}, "scenes": sc}
    json.dump(r, open(f"histoires/recits/{ID}.json", "w", encoding="utf8"), ensure_ascii=False, indent=2)
    film = {"recit": {"id": FILM, "episode": FILM, "mise_en_scene": "niveau99v2", "format": "longue", "decalage_mots": rf["decalage_mots"], "scenes": [{"texte": s["texte"]} for s in rf["scenes"]], "cloture": ""}, "minutage": {c: mf[c] for c in ("duree", "mots", "scenes", "repliques", "trous")}}
    json.dump({"duree": round(duree, 6), "mots": mots, "scenes": scenes, "repliques": reps, "voix": f"histoires/{ID}.mp3", "dureeMin": 0, "extrait": {"table": table, "film": film, "themes": plages, "chute": round(tc, 3)}}, open(f"histoires/sorties/{ID}/minutage.json", "w", encoding="utf8"), ensure_ascii=False)
    TOUT[ID] = plans; print(f"{ID} : {duree:.2f} s, {len(mots)} mots, {len(plans)} plans, thèmes {plages}, chute {tc:.2f}, titre {len(P['titre'])} c.")
json.dump(TOUT, open(fic, "w", encoding="utf8"), ensure_ascii=False, indent=0)
