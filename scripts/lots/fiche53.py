"""Fiche du lot 53 (10 janvier) : dossiers, numéros et trois idées d'accroche par vidéo (la première est gardée) → scripts/lots/lot53.json ; ajoute les n° 133 à 135 à assembler-videos.ts.
Le bandeau ne répète jamais ce que la voix dit au même moment."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
def V(n, dossier, fichier, lettre, debut, rappel, mots, idees, pourquoi, **k):
    for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
    return {"n": n, "dossier": dossier, "fichier": fichier, "lettre": lettre, "debutTitre": debut, "rappel": rappel, "motsMin": mots, **k, "ouvertures": {"gardee": 1, "idees": idees, "pourquoi": pourquoi}}
d = {"lot": 53, "regle": 38, "videos": {
  "parking-voiture": V("133", "video_A_parking", "VIDEO_A_PARKING.mp4", "A", "Dans ce parking", "Règle n°39 de la ville demain sur la chaîne.", 170, [
    I("au fond d'un parking sombre, une vieille voiture verte garée entre deux lignes roule sur place : roues qui tournent, valises qui sautent sur le toit, et aux vitres, un grand soleil et des tournesols qui défilent", "un pétale sort par la fenêtre et vole vers une fille arrêtée net, les cheveux soulevés par le vent de la route", "moteur, vent, coup de klaxon à 0,0 s", "ELLE VA OÙ ?!"),
    I("un volant qui tourne tout seul, un petit chien en plastique qui hoche la tête", "le paysage penche dans le pare-brise, le béton reste immobile autour", "clignotant, pneus", "PERSONNE AU VOLANT"),
    I("une main d'enfant dessine un bonhomme dans la buée d'une vitre, de l'intérieur d'une voiture vide", "le bonhomme sourit, la buée s'efface", "doigt qui couine", "Y'A QUELQU'UN ?")],
    "une voiture qui file à toute allure sans bouger d'un centimètre, c'est impossible et ça se voit tout de suite ; le soleil dans les vitres, sous terre, pose la deuxième question."),
  "regle-cle": V("134", "video_B_regle_38", "VIDEO_B_REGLE_38.mp4", "B", "Dans ma ville, il est interdit", "Règle n°39 demain : abonne-toi pour devenir habitant de la ville.", 170, [
    I("un garçon traverse la rue en regardant derrière lui ; à trois mètres, une porte bleue, toute seule, avec son cadre et sa sonnette, traverse aussi, sur le passage piéton", "il s'arrête, elle s'arrête ; il repart, elle repart, en se dandinant d'un pied sur l'autre", "toc, toc, toc de bois sur le bitume à 0,0 s", "ELLE EST ENCORE LÀ"),
    I("une porte dans la file de la cantine, un plateau posé sur la poignée", "elle avance d'un cran quand la file avance", "plateau, bois", "AU SUIVANT"),
    I("une clé rouillée sort toute seule d'un canal", "elle saute de pavé en pavé comme une grenouille", "plouf à l'envers", "REVIENS PAS !")],
    "une porte qui marche fait rire et inquiète en même temps, et tout le monde se demande ce qu'il y a derrière.", appel="Abonne-toi, on te garde une clé. Demain, règle n°39."),
  "humour-expressions": V("135", "video_C_expressions", "VIDEO_C_EXPRESSIONS.mp4", "C", "Aujourd'hui, les EXPRESSIONS", "", 140, [
    I("un garçon ouvre la bouche en grand devant le miroir : une tête de chat, très digne, en sort et bâille", "le garçon louche vers le bas, le chat louche vers le haut, puis le chat remet son nœud papillon", "miaou étouffé à 0,0 s, brosse à dents qui tombe", "C'EST QUI, LUI ?!"),
    I("un bureau d'écolier posé sur la lune, la Terre derrière", "la trousse s'envole doucement", "silence, respiration", "IL ÉCOUTAIT PAS"),
    I("une grosse averse de cordes sur une rue, un voisin qui grimpe", "il fait signe, tranquille", "cordes qui claquent", "PRENDS TON MANTEAU")],
    "le chat dans la gorge est drôle avant la première phrase, et l'image explique toute l'idée de la vidéo en une seconde."),
}}
p = "scripts/lots/lot53.json"
if os.path.exists(p):  # garde les remarques déjà écrites
    a = json.load(open(p)); d = {**a, **d}
open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p)
p = "scripts/assembler-videos.ts"; s = open(p, encoding="utf8").read()
for i, n, m in (("parking-voiture", 133, "parking"), ("regle-cle", 134, "cle"), ("humour-expressions", 135, "expressions")):
    if f'"{i}":' not in s: s = s.replace('  "regle-pull": { n: "89"', f'  "{i}": {{ n: "{n}", slug: "{i}", dossier: "{m}" }},\n  "regle-pull": {{ n: "89"', 1)
open(p + ".tmp", "w", encoding="utf8").write(s); os.replace(p + ".tmp", p); print("lot 53 ok")
