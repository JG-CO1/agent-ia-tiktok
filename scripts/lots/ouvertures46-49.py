"""Idées d'accroche des lots 46 à 49 (3 par vidéo, la première est gardée) : écrit "ouvertures" dans scripts/lots/lotNN.json.
Même méthode que ouvertures43-45.py. Le bandeau ne répète jamais ce que la voix dit au même moment."""
import json, os
I = lambda image, mouvement, son, bandeau: {"image": image, "mouvement": mouvement, "son": son, "bandeau": bandeau}
O = {
 46: {
  "horlogerie-heures": ([I("un vieil horloger tire de la poitrine d'un garçon une montre faite de lumière, au bout de sa chaîne", "la chaîne se déroule d'un coup, dix pièces roulent en sens inverse sur le comptoir, le bocal claque", "chaîne qui file et tintement à 0,0 s, pièces", "10 € L'HEURE ?!"),
    I("un mur de bocaux où flottent des petites lumières, chacune avec une date écrite", "une échelle à roulettes passe à toute vitesse devant", "roulettes, verre qui tinte", "CE SONT DES HEURES"),
    I("deux petites mains posent un bocal doré sur un comptoir trop haut", "le bocal glisse, on ne voit pas l'enfant", "verre sur le bois", "QUI ACHÈTE ÇA ?")],
    "on voit le marché entier (la lumière contre les pièces) sans un mot, et on se demande tout de suite ce qu'il vient de perdre."),
  "regle-masque": ([I("un masque peint fonce droit sur nous et se pose sur l'image : on passe de dehors à dedans", "le bord du masque avale l'écran, les papiers de pensées tombent en pluie derrière", "brouhaha de chuchotements qui s'allume à 0,0 s, clac du masque", "QUI PARLE ?!"),
    I("une cour d'école où chacun porte un masque souriant, et une seule fille a le sien à la main", "toutes les têtes se tournent d'un bloc", "bruissement, silence", "REMETS-LE"),
    I("des casiers qui battent comme un cœur", "les portes se gonflent et se creusent de plus en plus vite", "battements sourds", "ELLE A PEUR DE QUOI ?")],
    "la première fait vivre la règle au spectateur : c'est lui qui met le masque d'un autre."),
  "humour-cache-cache": ([I("un frigo s'ouvre et un monsieur, assis entre les yaourts, fait signe de se taire", "la porte claque, la buée roule vers nous, un yaourt tombe", "porte de frigo à 0,0 s, « chut » soufflé", "IL VIT LÀ ?!"),
    I("un homme face à un mur couvert de mille bâtons, une barbe jusqu'aux genoux", "il trace le bâton suivant, sa barbe balaie le sol", "craie sur le mur", "IL COMPTE ENCORE"),
    I("une rue vide où dépassent des pieds de partout : poubelles, arbres, fontaine", "tous les pieds rentrent d'un coup", "frottement collectif", "ILS SONT OÙ ?")],
    "un monsieur dans le frigo se comprend et fait rire en une image ; la cause (la partie) n'arrive qu'après."),
 },
 47: {
  "cordonnerie-soeur": ([I("des baskets bordeaux tirent une fille dans une rue en pente, talons en avant, natte à l'horizontale", "elle descend en glissade, bras en moulinet, une dame et son chien s'écartent", "semelles qui crissent à 0,0 s, feuilles mortes, aboiement", "MES PIEDS ?!"),
    I("un mur de chaussures dépareillées qui battent toutes du pied en rythme", "une seule paire s'arrête et se tourne vers nous", "tapotements, silence", "ELLES T'ATTENDENT"),
    I("deux empreintes d'or au pied d'un arbre, et personne dedans", "elles s'allument une par une jusqu'à la grille", "carillon doux", "QUI ÉTAIT LÀ ?")],
    "l'action la plus folle est la plus simple à lire : ce sont les chaussures qui décident."),
  "regle-vu": ([I("un garçon mange ses céréales, un œil énorme à dix centimètres de son nez", "la cuillère se fige en l'air ; il se décale à gauche, l'œil aussi ; à droite, l'œil aussi", "« plop » d'apparition à 0,0 s, cuillère, lait qui goutte", "IL CLIGNE PAS"),
    I("un bus entier rempli d'yeux flottants, un seul passager debout", "tous les yeux suivent sa main quand il touche son téléphone", "vibration, glissement", "TOUS POUR LUI"),
    I("un message sans réponse gonfle dans le téléphone jusqu'à soulever l'écran", "l'écran se déforme et quelque chose cligne derrière", "vibration grave", "ÇA POUSSE")],
    "le jeu de l'œil qui le suit est drôle et gênant, et il fait bouger toute l'image dès la première demi-seconde."),
  "humour-maman-trouve": ([I("un garçon casqué descend en rappel une falaise… de t-shirts", "la corde file, un pull géant lui tombe dessus, la caméra plonge avec lui", "corde qui file à 0,0 s, avalanche de tissu", "ALLÔ, MAMAN ?"),
    I("un camp de base éclairé à la lampe torche entre deux piles de jeans", "un vieux monsieur sort de derrière une écharpe", "vent, sac à dos", "IL CHERCHE DEPUIS LE CP"),
    I("une mère tend un doigt, et le pull est juste devant", "tout le canyon se range d'un claquement", "« pop »", "ET LÀ ?")],
    "l'expédition de montagne dans une armoire se comprend sans le son, et tout le monde a vécu la chute."),
 },
 48: {
  "veto-une-minute": ([I("un sablier accroché au collier d'un chien se retourne d'un coup et s'allume", "le chien sursaute de sa propre voix, le garçon recule d'un bond et fait tomber une boîte de gants", "sablier qui claque à 0,0 s, jappement coupé net, carton", "IL A DIT QUOI ?!"),
    I("une salle d'attente où tous les animaux ont un sablier autour du cou", "un poisson rouge s'éclaircit la voix", "bulles, toux", "À QUI LE TOUR ?"),
    I("le dernier grain de sable tient au milieu du sablier", "il tremble, une patte se pose sur une main", "silence, un tic", "PLUS QU'UN GRAIN")],
    "la lumière, le sursaut du chien et celui du garçon disent tout ; la vraie question (qu'est-ce qu'il a dit ?) tient jusqu'au bout."),
  "regle-numero": ([I("une grosse tresse de fils lumineux entre deux filles claque et fouette l'air", "les petites images qui y pendaient s'envolent, Zoé cligne des yeux et penche la tête", "claquement d'élastique à 0,0 s, froissement d'images", "T'ES QUI ?"),
    I("une cour où tous les élèves sont reliés par des fils de lumière, et une seule n'en a plus aucun", "un fil neuf part d'elle, traverse la cour, et retombe", "vibration de corde", "PLUS PERSONNE"),
    I("un plateau avec deux crèmes caramel, poussé par une main toute seule", "le deuxième dessert glisse vers nous", "plateau sur la table", "SES MAINS S'EN SOUVIENNENT")],
    "le lien se voit, donc sa rupture aussi ; le visage poli de Zoé juste après fait plus mal qu'une explication."),
  "humour-on-y-va": ([I("une fille emmitouflée glisse le long d'un mur en fondant, un thermomètre éclate au-dessus d'elle", "elle coule jusqu'au sol pendant que papa, la main presque sur la porte, éclate de rire", "thermomètre qui éclate à 0,0 s, rire du père", "IL A MENTI"),
    I("un couloir où quarante manteaux tiennent debout tout seuls", "l'un d'eux bâille", "bâillement, fermeture éclair", "ILS ATTENDENT AUSSI"),
    I("une main sur une poignée de porte pendant que les saisons défilent à la fenêtre", "neige, fleurs, feuilles, neige", "vent accéléré", "TOUJOURS PAS PARTIS")],
    "tout le monde a déjà cuit dans son manteau ; la fonte rend la scène folle sans qu'on ait besoin du son."),
 },
 49: {
  "camping-ombres": ([I("la nuit, dans une tente orange allumée, une ombre immense se redresse d'un coup, bras levés", "la fille dehors sursaute, sa lampe torche roule, la caméra plonge vers la toile ; elle ouvre : vide", "toile qui claque à 0,0 s, lampe qui roule dans les aiguilles de pin", "ELLE EST VIDE"),
    I("une allée de tentes allumées où toutes les ombres rejouent une scène différente", "l'une chante, l'autre triche aux cartes", "guitare lointaine, cartes", "ELLES RÉPÈTENT TOUT"),
    I("trois ombres à genoux, de plus en plus grandes, sur la même toile", "elles recommencent le même geste, ratent, recommencent", "souffle, toile", "IL RÉPÈTE QUOI ?")],
    "l'ombre fait peur une seconde, puis la tente vide pose la vraie question : à qui elle est ?"),
  "regle-attendre": ([I("un garçon lève la main pour appeler quelqu'un et ses doigts deviennent du bronze un par un", "clong, clong, clong ; il tape sa main contre le banc, les pigeons s'envolent", "« clong » de métal à 0,0 s, cloche, envol", "ÇA REMONTE…"),
    I("une place pleine de statues qui regardent toutes leur montre", "l'une d'elles tourne l'œil vers nous", "grincement de métal", "ELLES ATTENDENT QUI ?"),
    I("un banc à deux places, une seule fesse en bronze posée dessus", "un pigeon atterrit sur la tête du garçon et s'installe", "ailes, roucoulement", "IL VIENT PAS")],
    "la transformation est en cours dès la première image et avance pendant tout le début : on veut savoir si elle s'arrête."),
  "humour-wifi": ([I("un parchemin dévale un escalier, traverse le salon et fonce sur un garçon qui saute par-dessus", "la caméra dévale avec lui, le papier emporte un vase, un coussin, un chat", "papier qui claque à 0,0 s, marches, vase", "ÇA CONTINUE…"),
    I("une vieille dame en gants blancs sort une box internet d'un coffre-fort", "elle souffle dessus, la lumière jaillit", "serrure, souffle", "TOUCHE PAS"),
    I("un garçon a de la barbe au milieu d'une dictée", "il tourne la page, elle est encore plus longue", "page tournée", "MAJUSCULE OU PAS ?")],
    "le gag est physique (le papier attaque) et la voix dit « wifi » et « code » : le bandeau n'a plus qu'à annoncer la suite."),
 },
}
for lot, V in O.items():
    p = f"scripts/lots/lot{lot}.json"; d = json.load(open(p))
    for i, (idees, pourquoi) in V.items():
        assert len(idees) == 3, i
        for x in idees: assert 1 <= len(x["bandeau"].replace("?!", "").replace("?", "").replace("!", "").replace(":", "").split()) <= 5, x["bandeau"]
        d["videos"][i]["ouvertures"] = {"gardee": 1, "idees": idees, "pourquoi": pourquoi}
    assert all("ouvertures" in v for v in d["videos"].values()), lot
    open(p + ".tmp", "w").write(json.dumps(d, ensure_ascii=False, indent=1)); os.replace(p + ".tmp", p); print(lot, "ok")
