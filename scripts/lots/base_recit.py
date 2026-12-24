"""Fabrique commune des récits de Shorts (lots 36 et suivants) : `recit(...)` écrit histoires/recits/<id>.json, `V(...)` décrit une voix ElevenLabs."""
import os, json
from ecrit import entier

BASE = {"contenu_ia": True, "fabrication": "locale", "duree_min": 0, "decalage_mots": -0.13, "format": "blocs", "sous_titres_y": 1344, "rendu": "cinema", "voix_multi": True}


def question_finale(t):
    """Texte tenu à l'écran à la fin : seulement la question, jamais l'appel à s'abonner ni « demain »."""
    return t[t.index("Et toi"):] if "Abonne-toi" in t and "Et toi" in t else t


def recit(id_, monde, titre, pub, phrases, twist, jaunes, rouges, voix, scenes, acc, abo, pron=None):
    titre, pub = entier(titre), {**pub, "bio": [entier(x) for x in pub["bio"]], "question": entier(pub["question"])}  # publication : mots entiers
    sc = [{"titre": t, "texte": " ".join(q[1] for q in rep), "repliques": [{"qui": q[0], "texte": q[1], "pause_avant": q[2]} for q in rep]} for t, rep in scenes]
    assert len(titre) <= 100, f"{id_} : titre trop long ({len(titre)})"
    assert len(phrases) == 5 and sum(bool(p.get("gardee")) for p in phrases) == 1, f"{id_} : 5 premières phrases, une gardée"
    r = {**BASE, "mise_en_scene": monde, "episode": id_, "id": id_, "titre": titre.upper(), "publication": {"titre": titre, **pub},
         "premieres_phrases": phrases, "twist": twist, "cloture": question_finale(sc[-1]["repliques"][-1]["texte"]), "queue": 1.5, "mots_jaunes": jaunes, "mots_rouges": rouges,
         "voix_persos": voix, "appel_abonne": abo, "acceleration": acc, **({"prononciation": pron} if pron else {}), "scenes": sc}
    m = f"histoires/sorties/{id_}/minutage.json"
    if os.path.exists(m) and '"muet"' in open(m).read(): return print(id_, ": récit gardé (des mots ont été retirés de la voix après coup, voir muet.py)")
    json.dump(r, open(f"histoires/recits/{id_}.json", "w"), ensure_ascii=False, indent=2)
    print(id_, sum(len(s["texte"].split()) for s in sc), "mots", sum(len(s["texte"]) for s in sc), "caractères", len(sc), "scènes")


def V(i, v, st, sy, **k):
    return {"voice_id": i, "vitesse": v, "stabilite": st, "style": sy, **k}
