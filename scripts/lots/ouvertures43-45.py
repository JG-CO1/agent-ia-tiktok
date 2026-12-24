"""Idées d'accroche des lots 43 à 45 (3 par vidéo, la première est gardée) : écrit "ouvertures" dans scripts/lots/lotNN.json.
Le décor reprend l'image, le mouvement, le son et le bandeau de l'idée gardée ; si le décor en change, corriger ici puis relancer."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
O = {
 43: {
  "coiffeur-papi": ([I("un papi chauve, très sérieux sous une grande cape blanche, et des ciseaux dorés qui coupent… rien au-dessus de son crâne", "les lames claquent dans le vide, la caméra tourne autour du crâne qui brille", "clac de ciseaux à 0,0 s, puis deux autres", "IL COUPE QUOI ?!"),
    I("un petit tas de rien balayé très sérieusement sur un damier", "le balai passe, la coiffeuse souffle sur sa lame", "balai, souffle", "Y'A RIEN"),
    I("une ado, nez et mains collés à la vitrine, buée en rond", "la buée grandit, elle s'essuie un carreau", "souffle sur la vitre", "ELLE ESPIONNE QUI ?")],
    "la première est drôle et bizarre sans aucun son ; la question (pourquoi il y va ?) porte toute l'histoire."),
  "regle-floue": ([I("une cuisine parfaitement nette, et une mère entièrement floue qui verse le café à côté du bol", "le café coule sur la table, Sacha se retourne, tartine en l'air", "café qui coule à 0,0 s, tartine qui tombe", "T'AS VU SON VISAGE ?"),
    I("un mur de photos où une seule personne est floue partout", "la caméra passe d'un cadre à l'autre, de plus en plus vite", "déclencheurs d'appareil photo", "TOUJOURS LA MÊME"),
    I("deux chaussons à carreaux bien nets qui marchent sous une silhouette effacée", "ils traversent le palier et s'arrêtent", "pas feutrés", "Y'A QUELQU'UN ?")],
    "le contraste entre le décor net et la mère floue se voit en une image ; on cherche d'abord si c'est la vidéo qui bugue."),
  "humour-negocie": ([I("un marchand déjà à l'horizontale qui tombe dans sa pyramide de pommes rouges, un garçon lui tend une pièce", "la pyramide explose, les pommes roulent vers nous, toute la foule porte les mains à sa tête", "avalanche de pommes à 0,0 s, cri de la foule", "POUR UN EURO ?!"),
    I("deux grands-mères négocient un bonjour comme un tapis", "elles se tapent dans la main, la foule applaudit", "claque de mains", "BONJOUR : 2 €"),
    I("un chat repart avec un poisson après avoir levé la patte", "le marchand calcule, soupire et signe", "calculette", "MÊME LE CHAT")],
    "la première commence au milieu de la catastrophe, et la cause est absurde : il a payé le prix."),
 },
 44: {
  "radio-messages": ([I("une vieille radio allumée dans le noir crache une bande de papier lumineuse : « TU M'MANQUES »", "la bande jaillit du haut-parleur et vient flotter sous le nez d'Ilyes", "grésillement coupé net à 0,0 s, papier qui se déroule", "QUI A ÉCOUTÉ ?!"),
    I("une cuisine remplie de bandes de papier qui bougent toutes seules", "une bande se colle sur la bouche du garçon", "froissements", "TOUT CE QU'IL A TU"),
    I("un doigt sur « supprimer », et la radio qui s'allume derrière", "le bouton rouge s'enfonce, l'aiguille tourne seule", "bip, souffle radio", "TROP TARD")],
    "le message effacé sort d'un objet qui ne devrait pas le connaître : l'impossible et l'intime dans la même image."),
  "regle-retourne": ([I("une ado tient par l'épaule sa grande sœur de six ans, et la même sœur, adulte, s'éloigne au portail avec sa valise", "la grande marche, la petite agite la main ; même mèche, même bouton jaune", "roulettes de valise à 0,0 s, portail", "C'EST LA MÊME ?!"),
    I("une rue pleine d'enfants immobiles tournés vers des gens qui partent", "un enfant disparaît quand quelqu'un revient", "pas, souffle", "ILS ATTENDENT QUI ?"),
    I("une valise d'adulte, et une main d'enfant qui sort de la poignée", "la main lâche, la valise repart", "clic de poignée", "ELLE A LÂCHÉ")],
    "la ressemblance se voit sans un mot (mèche, bouton) et pose la question tout de suite."),
  "humour-gps": ([I("une fille en plein élan vers un chien rond comme un ballon, une énorme flèche barrée de rouge sous ses pieds : « BÊTISE : 3 M »", "le compteur descend, trois, deux, un ; le voisin est déjà vexé", "« ding » de guidage à 0,0 s, alarme", "FAIS DEMI-TOUR !"),
    I("un salon traversé de flèches bleues qui évitent toutes une seule tante", "les flèches se redessinent quand elle bouge", "recalcul", "ITINÉRAIRE BIS"),
    I("un garçon devant une fille, la flèche dit « TOUT DROIT », il part à gauche", "il tourne en rond", "recalcul en boucle", "IL EST PERDU")],
    "la flèche au sol se lit comme un vrai GPS, et la chute (elle dit la bêtise quand même) arrive en trois secondes."),
 },
 45: {
  "ascenseur-ages": ([I("un petit garçon perdu dans un immense costume bleu, cravate jusqu'aux genoux, en larmes dans une cabine dorée, bouton 10 allumé", "les manches glissent, la larme tombe, les portes s'ouvrent sur sa fille plus grande que lui", "« ding » d'ascenseur à 0,0 s", "C'EST SON COSTUME ?!"),
    I("un tableau de boutons d'ascenseur qui monte jusqu'à 99", "un doigt ridé hésite devant le 7", "cliquetis", "QUEL ÂGE ?"),
    I("un vieux monsieur entre, un bébé en grenouillère géante ressort", "les portes se referment et se rouvrent", "ding, ding", "IL EST MONTÉ OÙ ?")],
    "on comprend sans un mot que l'enfant est l'adulte ; le bouton 10 donne l'indice, pas la réponse."),
  "regle-dessin": ([I("au bout d'un couloir de nuit, plat et lumineux, un bonhomme en crayon à trois bras fait coucou", "il s'avance en papier qui se plie, Noah recule d'un pas", "craie sur du papier à 0,0 s, pas de papier", "IL A TROIS BRAS"),
    I("une poubelle qui tremble, une main dessinée au feutre en sort", "le couvercle saute", "couvercle", "ÇA BOUGE"),
    I("un mur où les traits de crayon se dessinent tout seuls", "ils écrivent un prénom", "crayon rapide", "QUI DESSINE ?")],
    "la première est à la fois inquiétante et tendre, ce qui est exactement le ton de l'histoire."),
  "humour-passer": ([I("une tante en plein récit, bras en croix, et à côté de sa tête un énorme bouton « PASSER ▸ »", "le bouton clignote et rebondit, le doigt de Rayan s'approche", "« ding » de publicité à 0,0 s, compte à rebours", "J'APPUIE ?!"),
    I("un prof coupé au milieu d'une phrase, la classe déjà dehors", "saut d'image, la salle est vide", "zip", "COURS PASSÉ"),
    I("un tapis rouge de souvenirs qui défile en accéléré sous un garçon affolé", "il court à contresens", "accéléré", "PAS CELUI-LÀ !")],
    "tout le monde connaît ce bouton ; le voir à côté d'une vraie personne suffit à faire sourire et à donner envie d'appuyer."),
 },
}
for lot, V in O.items():
    p = f"scripts/lots/lot{lot}.json"; d = json.load(open(p))
    for i, (idees, pourquoi) in V.items():
        for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
        d["videos"][i]["ouvertures"] = {"gardee": 1, "idees": idees, "pourquoi": pourquoi}
    open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p); print(lot, "ok")
