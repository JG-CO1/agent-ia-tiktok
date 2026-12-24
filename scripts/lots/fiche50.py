"""Fiche du lot 50 (7 janvier) : dossiers, numéros et trois idées d'accroche par vidéo (la première est gardée) → scripts/lots/lot50.json ; ajoute les n° 124 à 126 à assembler-videos.ts.
Le bandeau ne répète jamais ce que la voix dit au même moment."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
def V(n, dossier, fichier, lettre, debut, rappel, mots, idees, pourquoi, **k):
    for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
    return {"n": n, "dossier": dossier, "fichier": fichier, "lettre": lettre, "debutTitre": debut, "rappel": rappel, "motsMin": mots, **k, "ouvertures": {"gardee": 1, "idees": idees, "pourquoi": pourquoi}}
d = {"lot": 50, "regle": 35, "videos": {
  "fournil-souvenirs": V("124", "video_A_fournil", "VIDEO_A_FOURNIL_SOUVENIRS.mp4", "A", "Cette boulangerie", "Règle n°36 de la ville demain sur la chaîne.", 170, [
    I("un garçon croque dans un croissant : la croûte se fend, de la lumière en jaillit et une fête entière se déplie autour de lui", "ballons, table, cousins sortent du croissant les uns après les autres pendant que la caméra recule", "croûte qui craque à 0,0 s, souffle doré, « joyeux » étouffé", "ÇA SORT DU PAIN ?!"),
    I("une vitrine la nuit : dans chaque pain, une petite scène éclairée bouge", "un vélo traverse une baguette d'un bout à l'autre", "sonnette de vélo, four", "REGARDE DEDANS"),
    I("un petit pain moche posé tout seul sur une grille, qui respire", "il se tourne vers nous", "souffle, grille qui tinte", "CELUI-LÀ EST POUR TOI")],
    "le mot « souvenir » n'est pas dit tout de suite : on voit une fête sortir d'un croissant, et la question est de savoir à qui elle est."),
  "regle-gant": V("125", "video_B_regle_35", "VIDEO_B_REGLE_35.mp4", "B", "Dans ma ville, il est interdit", "Règle n°36 demain : abonne-toi pour devenir habitant de la ville.", 170, [
    I("un petit gant rouge, vide, saute de la grille d'un parc et attrape la main d'une fille", "il la tire d'un coup, elle part en glissant sur la neige, le bonnet s'envole", "laine qui claque à 0,0 s, neige qui crisse, bonnet", "IL M'EMMÈNE OÙ ?!"),
    I("un porte-manteau où des dizaines de gants dorment, doigts croisés", "l'un d'eux se réveille et salue", "petits ronflements de laine", "ILS ATTENDENT QUELQU'UN"),
    I("un gant d'enfant posé dans une énorme main ridée", "la grande main n'ose pas se refermer", "horloge de cuisine", "TROP PETIT POUR LUI")],
    "le gant agit avant qu'on l'explique, et il tire : on part avec la fille sans savoir où.", appel="Abonne-toi, et t'es de la ville. Demain, règle n°36."),
  "humour-avis": V("126", "video_C_avis", "VIDEO_C_AVIS.mp4", "C", "Ma famille me met", "", 140, [
    I("un panneau de cinq étoiles tombe du plafond et s'accroche au-dessus de la tête d'une fille ; trois étoiles s'éteignent une par une", "clac, clac, clac ; derrière elle, sa mère appuie sur son téléphone d'un doigt très sérieux", "panneau qui tombe à 0,0 s, trois « clac » d'ampoules", "AVIS VÉRIFIÉ"),
    I("un grille-pain sur un podium, sous une pluie de confettis", "il salue en éjectant deux tartines", "tartines, applaudissements", "LE PRÉFÉRÉ"),
    I("un chien derrière un bureau, lunettes sur le museau, remplit un formulaire", "il lève la tête, déçu", "stylo, soupir de chien", "TRÈS DÉÇU")],
    "tout le monde connaît les étoiles : les voir s'éteindre au-dessus d'une tête suffit, la voix n'a plus qu'à dire qui a voté."),
}}
p = "scripts/lots/lot50.json"
if os.path.exists(p):  # garde les remarques déjà écrites
    a = json.load(open(p)); d = {**a, **d}
open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p)
p = "scripts/assembler-videos.ts"; s = open(p, encoding="utf8").read()
for i, n, m in (("fournil-souvenirs", 124, "fournil"), ("regle-gant", 125, "gant"), ("humour-avis", 126, "avis")):
    if f'"{i}":' not in s: s = s.replace('  "regle-pull": { n: "89"', f'  "{i}": {{ n: "{n}", slug: "{i}", dossier: "{m}" }},\n  "regle-pull": {{ n: "89"', 1)
open(p + ".tmp", "w", encoding="utf8").write(s); os.replace(p + ".tmp", p); print("lot 50 ok")
