"""Fiche du lot 54 (11 janvier, scripts du chef du 26 décembre) : dossiers, numéros et trois idées d'accroche par vidéo (la première est gardée) → scripts/lots/lot54.json ; ajoute les n° 140 et 141 à assembler-videos.ts.
Le bandeau ne répète jamais ce que la voix dit au même moment. Pas de vidéo B : `regle` reste à 38, dernière règle livrée."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
def V(n, dossier, fichier, lettre, debut, rappel, mots, idees, pourquoi, **k):
    for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
    return {"n": n, "dossier": dossier, "fichier": fichier, "lettre": lettre, "debutTitre": debut, "rappel": rappel, "motsMin": mots, **k, "ouvertures": {"gardee": 1, "idees": idees, "pourquoi": pourquoi}}
d = {"lot": 54, "regle": 38, "videos": {
  "maternite-lumiere": V("140", "video_A_maternite", "VIDEO_A_MATERNITE.mp4", "A", "Dans cette maternité", "", 200, [
    I("une salle de naissance bleue de nuit ; une infirmière, de dos, tend un bébé ; il ouvre la main et une lumière d'or en jaillit", "la pièce entière passe du bleu à l'or en une demi-seconde, les ombres tournent, la caméra recule", "tintement de verre doux, souffle", "REGARDE SA MAIN"),
    I("un garçon endormi dans le noir, une main ouverte qui éclaire tout le plafond", "la main se soulève toute seule et le tire hors du lit", "draps, tintement", "QUI L'APPELLE ?"),
    I("une ville entière la nuit, des milliers de petites lumières", "elles s'éteignent par quartiers, une seule reste", "souffle, silence", "IL EN RESTE UNE")],
    "la lumière qui sort de la main d'un bébé est impossible, douce, et se comprend sans aucun mot ; on veut savoir d'où elle vient."),
  "humour-cinema-rire": V("141", "video_C_cinema_rire", "VIDEO_C_CINEMA_RIRE.mp4", "C", "Dans ce cinéma", "", 200, [
    I("une rangée de spectateurs tout rouges, joues gonflées, écharpe dans la bouche ; au milieu, un monsieur éclate de rire et son fauteuil se plie", "il part comme un bouchon vers le plafond, ses voisins le suivent des yeux sans bouger la tête", "ressort, dzoing à 0,0 s", "NE RIS SURTOUT PAS"),
    I("un plafond de cinéma troué de silhouettes de spectateurs", "une nouvelle silhouette s'ajoute, pouf, de la poussière", "choc mou, plâtre", "ENCORE UN"),
    I("deux chaussures qui dépassent d'une montagne de pop-corn", "une main sort, prend un grain, disparaît", "croustillement", "IL A RI")],
    "un spectateur catapulté par son fauteuil fait rire avant la première phrase, et pose tout de suite la question : pourquoi ?"),
}}
p = "scripts/lots/lot54.json"
if os.path.exists(p):  # garde les remarques déjà écrites
    a = json.load(open(p)); d = {**a, **d}
open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p)
p = "scripts/assembler-videos.ts"; s = open(p, encoding="utf8").read()
for i, n, m in (("maternite-lumiere", 140, "maternite"), ("humour-cinema-rire", 141, "cinerire")):
    if f'"{i}":' not in s: s = s.replace('  "regle-pull": { n: "89"', f'  "{i}": {{ n: "{n}", slug: "{i}", dossier: "{m}" }},\n  "regle-pull": {{ n: "89"', 1)
open(p + ".tmp", "w", encoding="utf8").write(s); os.replace(p + ".tmp", p); print("lot 54 ok")
