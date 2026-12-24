"""Fiche du lot 51 (8 janvier) : dossiers, numéros et trois idées d'accroche par vidéo (la première est gardée) → scripts/lots/lot51.json ; ajoute les n° 127 à 129 à assembler-videos.ts.
Le bandeau ne répète jamais ce que la voix dit au même moment."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
def V(n, dossier, fichier, lettre, debut, rappel, mots, idees, pourquoi, **k):
    for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
    return {"n": n, "dossier": dossier, "fichier": fichier, "lettre": lettre, "debutTitre": debut, "rappel": rappel, "motsMin": mots, **k, "ouvertures": {"gardee": 1, "idees": idees, "pourquoi": pourquoi}}
d = {"lot": 51, "regle": 36, "videos": {
  "marche-defauts": V("127", "video_A_defauts", "VIDEO_A_MARCHE_DEFAUTS.mp4", "A", "Sur ce marché", "Règle n°37 de la ville demain sur la chaîne.", 170, [
    I("un marchand arrache une petite créature jaune à deux pieds gauches de la chaussure d'une fille", "elle s'étire comme un élastique, lâche, fait trois pirouettes et tombe dans un panier ; trois pièces atterrissent dans la main de la fille", "élastique qui claque à 0,0 s, plop dans l'osier, pièces", "IL PREND QUOI ?!"),
    I("un étal de marché où des créatures de laine portent chacune une étiquette ; la bleue se cache derrière la sienne", "l'étiquette descend d'un doigt, deux yeux, elle remonte aussitôt", "sifflet de bouilloire, réveil", "ELLE EST TIMIDE"),
    I("une pile d'assiettes tombe et s'arrête à un centimètre du sol", "une main d'adulte arrive toute seule par le bord", "cling suspendu", "RATTRAPÉE ?")],
    "on voit un défaut avant de savoir que c'en est un : la petite chose est drôle, elle fait coucou, et on regrette déjà la vente."),
  "regle-laisse": V("128", "video_B_regle_36", "VIDEO_B_REGLE_36.mp4", "B", "Dans ma ville, il est interdit", "Règle n°37 demain : abonne-toi pour devenir habitant de la ville.", 170, [
    I("une tasse fumante traverse la cuisine, portée par rien : au bout des manches de la grand-mère, des mains de verre dépoli", "la caméra recule de la tasse à la grand-mère, qui boit tranquillement ; la cuillère tourne toute seule", "porcelaine qui tinte à 0,0 s, cuillère, souffle de poussière", "ELLE LA TIENT COMMENT ?!"),
    I("un petit garçon fait coucou avec les deux seuls doigts qui lui restent", "ses lacets se nouent sans lui, trois adultes tirent dessus", "lacets, rires", "PLUS QUE DEUX DOIGTS"),
    I("une rue entière fait la queue avec des objets cassés dans les bras", "un grille-pain perd son ressort, tout le monde regarde ailleurs", "ressort, clochette de garage", "TOUT EST CASSÉ ?!")],
    "l'objet flotte avant qu'on comprenne pourquoi, et la phrase tombe juste après : la question n'est plus « quoi » mais « à cause de qui ».", appel="Abonne-toi, et t'es de la ville. Demain, règle n°37."),
  "humour-demain": V("129", "video_C_demain", "VIDEO_C_DEMAIN.mp4", "C", "Le MOI de demain", "", 140, [
    I("un garçon en ciré rouge enfonce la porte de la cuisine avec une pile d'assiettes sales et tombe nez à nez avec… lui-même, cuillère dans la bouche", "même mèche, même grimace au même instant ; une page du calendrier se colle sur la figure du premier", "porte à 0,0 s, assiettes qui tanguent, papier qui claque", "ILS SONT DEUX ?!"),
    I("sept garçons identiques autour d'une table, une louche en guise de maillet", "sept index se lèvent dans la même direction, sous la table", "louche sur la table, silence", "RÉUNION D'URGENCE"),
    I("un garçon au bras plâtré entre et se regarde passer en skate", "il se suit des yeux, puis nous regarde", "roulettes, choc hors champ", "NE FAIS PAS ÇA")],
    "deux fois le même garçon dans l'image, dont un furieux : on comprend le gag avant le premier mot, et on veut savoir ce qu'il lui reproche."),
}}
p = "scripts/lots/lot51.json"
if os.path.exists(p):  # garde les remarques déjà écrites
    a = json.load(open(p)); d = {**a, **d}
open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p)
p = "scripts/assembler-videos.ts"; s = open(p, encoding="utf8").read()
for i, n, m in (("marche-defauts", 127, "defauts"), ("regle-laisse", 128, "laisse"), ("humour-demain", 129, "demain")):
    if f'"{i}":' not in s: s = s.replace('  "regle-pull": { n: "89"', f'  "{i}": {{ n: "{n}", slug: "{i}", dossier: "{m}" }},\n  "regle-pull": {{ n: "89"', 1)
open(p + ".tmp", "w", encoding="utf8").write(s); os.replace(p + ".tmp", p); print("lot 51 ok")
