"""Fiche du lot 52 (9 janvier) : dossiers, numéros et trois idées d'accroche par vidéo (la première est gardée) → scripts/lots/lot52.json ; ajoute les n° 130 à 132 à assembler-videos.ts.
Le bandeau ne répète jamais ce que la voix dit au même moment."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
def V(n, dossier, fichier, lettre, debut, rappel, mots, idees, pourquoi, **k):
    for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
    return {"n": n, "dossier": dossier, "fichier": fichier, "lettre": lettre, "debutTitre": debut, "rappel": rappel, "motsMin": mots, **k, "ouvertures": {"gardee": 1, "idees": idees, "pourquoi": pourquoi}}
d = {"lot": 52, "regle": 37, "videos": {
  "arcade-souvenir": V("130", "video_A_arcade", "VIDEO_A_ARCADE.mp4", "A", "Dans cette salle", "Règle n°38 de la ville demain sur la chaîne.", 170, [
    I("une borne d'arcade aspire une petite boule de lumière qui sort de la main d'un garçon ; dedans, on voit une scène minuscule", "la boule s'étire comme un chewing-gum, claque, file dans la fente ; le garçon se gratte la tête", "aspiration à 0,0 s, claquement, jingle de borne", "ELLE A MANGÉ QUOI ?!"),
    I("un garçon saute de joie à côté d'un autre qui le regarde comme un inconnu", "confettis de lumière, le sourire du premier tombe d'un coup", "fanfare qui déraille", "C'EST QUI, LUI ?"),
    I("un écran d'arcade montre deux petits dans une cabane ; un pixel après l'autre, l'un des deux s'efface", "les pixels tombent comme du sable dans la fente à souvenirs", "pixels qui dégringolent", "IL S'EFFACE")],
    "on voit un souvenir se faire avaler avant de savoir que c'en est un, et le garçon a déjà oublié ce que c'était : la question est posée des deux côtés de l'écran."),
  "regle-pas": V("131", "video_B_regle_37", "VIDEO_B_REGLE_37.mp4", "B", "Dans ma ville, il est interdit", "Règle n°38 demain : abonne-toi pour devenir habitant de la ville.", 170, [
    I("une vague fonce sur des traces de pas géantes et s'ouvre en deux autour de chacune, comme devant un rocher invisible", "la caméra glisse au ras du sable entre deux petits murs d'eau, jusqu'à deux pieds nus d'enfant arrêtés juste avant la première", "vague à 0,0 s, eau qui se fend, mouette", "ELLE FAIT LE TOUR ?!"),
    I("un facteur en équilibre sur le faîte d'un toit, à quatre pattes, la sacoche au cou", "il se lèche le dos de la main, s'arrête, nous voit", "tuiles, miaulement d'homme", "PLUS JAMAIS LE CHAT"),
    I("un pied d'enfant se pose au milieu d'une empreinte immense", "le sable s'allume sous ses orteils", "sable, souffle grave", "NE FAIS PAS ÇA")],
    "la mer qui contourne une trace est impossible et belle à la fois, et la taille des pas pose tout de suite la question : qui est passé là ?", appel="Abonne-toi, et t'es de la ville. Demain, règle n°38."),
  "humour-pouce": V("132", "video_C_pouce", "VIDEO_C_POUCE.mp4", "C", "Mon POUCE", "", 140, [
    I("un gros pouce à casque de chantier, valise à la main, descend d'un téléphone comme d'un camion et jette son badge", "le badge claque sur l'écran, le téléphone continue de défiler tout seul une seconde, puis s'arrête net", "pas de bottes à 0,0 s, badge, défilement qui freine", "IL VA OÙ ?!"),
    I("une fille essaie de téléphoner avec son nez", "son nez rebondit sur l'écran, un cœur géant apparaît, ses yeux s'ouvrent", "boing, notification", "SURTOUT PAS LUI"),
    I("deux jambes lèvent la main au milieu d'un salon", "elles sautillent sur place comme à l'école", "baskets qui couinent", "ELLES SONT LIBRES")],
    "un pouce qui rend son badge, c'est drôle avant même la première phrase, et on veut savoir comment elle va tenir son téléphone."),
}}
p = "scripts/lots/lot52.json"
if os.path.exists(p):  # garde les remarques déjà écrites
    a = json.load(open(p)); d = {**a, **d}
open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p)
p = "scripts/assembler-videos.ts"; s = open(p, encoding="utf8").read()
for i, n, m in (("arcade-souvenir", 130, "arcade"), ("regle-pas", 131, "pas"), ("humour-pouce", 132, "pouce")):
    if f'"{i}":' not in s: s = s.replace('  "regle-pull": { n: "89"', f'  "{i}": {{ n: "{n}", slug: "{i}", dossier: "{m}" }},\n  "regle-pull": {{ n: "89"', 1)
open(p + ".tmp", "w", encoding="utf8").write(s); os.replace(p + ".tmp", p); print("lot 52 ok")
