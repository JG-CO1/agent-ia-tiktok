"""Longue de hit L4 : « Dans cette ville, tout le monde porte un masque… et ils changent quand ils me regardent », version complète du Short masques
(même narrateur, même retournement : les masques montrent ce que les gens pensent vraiment de lui, et au miroir son propre masque pleure). Fiction.
Indices posés puis payés : la Grande Lanterne cassée et l'allumeur accusé (2 → 5), il évite la place et sa main gauche (2 → 5), la peinture tient un an (1 → 4 → 5),
le miroir de la place taillé dans le verre de la lanterne (3 → 5), Léa qui commence une phrase (2 → 6).   python3 scripts/lots/recit_longue_masques.py"""
import json
from pathlib import Path

M, L, A, B, E, V = "moi", "lea", "achille", "boulangere", "emile", "voisin"
S = [
 ("Ouverture", [
  (M, "Tous les masques de la rue viennent de changer. En même temps. Colère. Mépris. Tristesse. Je détourne les yeux : ils sourient. Je les regarde : ils recommencent. Et c'est moi "
      "qu'ils fixent. Que moi. Dans cette ville, tout le monde porte un masque. Et les masques, ils mentent jamais très longtemps.", .1)]),
 ("Chapitre 1 : La ville qui sourit", [
  (M, "Chez nous, dès que tu passes ta porte, tu mets ton masque. Un masque blanc, tout lisse, avec un sourire peint. Le même pour tout le monde. C'est la règle. Comme ça, personne se "
      "fâche. Jamais. Ça fait cent ans qu'y a pas eu une seule dispute dans cette ville. C'est écrit sur la place : cent ans de sourires.", 4.4),
  (M, "Alors au début, c'est drôle. Deux vélos se rentrent dedans. Les deux messieurs sont par terre. Et ils se sourient.", .5),
  (V, "Quelle belle collision ! Merci à vous !", .3),
  (M, "Chez le dentiste, tout le monde sourit. Pendant. Sur les photos de classe, on est trente, et y'a trente fois la même tête. Ma tante a mis six ans à remarquer qu'elle récupérait "
      "pas le bon enfant. Et quand quelqu'un pleure, ça se voit pas. Ça coule juste un peu, en dessous du menton.", .6),
  (M, "Les masques, c'est monsieur Émile qui les fabrique. Une fois par an, il repeint tous les sourires de la ville. Quand j'étais petit, je lui ai demandé pourquoi il fallait "
      "recommencer.", .6),
  (E, "Parce que la peinture tient un an. Après… ça remonte.", .4),
  (M, "Je lui ai demandé : qu'est-ce qui remonte ? Il a souri. Enfin, son masque a souri. Lui, je sais pas.", .6)]),
 ("Chapitre 2 : La Grande Lanterne", [
  (M, "Moi, j'ai douze ans. Et ma meilleure amie, c'est Léa. Je la reconnaîtrais entre mille masques. Elle marche comme si le trottoir était un trampoline. Avec elle, je rigole tout le "
      "temps. Et des fois, elle s'arrête au milieu d'une phrase.", 1.4),
  (L, "Dis, y'a un truc que je voulais te… Non. Rien. Tout va bien !", .4),
  (M, "Tout va bien, c'est ce qu'on dit, ici. C'est même la seule chose qu'on dit. Et avant, sur la place, y'avait la Grande Lanterne. Elle était en verre, haute comme deux maisons. "
      "Chaque soir, monsieur Achille montait sur son échelle, et il l'allumait. Quarante ans qu'il faisait ça. Et d'en haut, il criait toujours la même chose.", .7),
  (A, "Bonne nuit, les sourires !", .4),
  (M, "Et puis y'a eu la nuit de la fête de l'hiver. Il neigeait. Tout le monde dansait. Et d'un coup, la Grande Lanterne est tombée. Mille morceaux. Plus un bruit. On a dit que monsieur "
      "Achille l'avait mal accrochée. Personne s'est fâché, bien sûr. On lui a souri. Et on lui a repris son échelle.", .7),
  (M, "Depuis, il s'assoit tous les soirs sur le banc de la place, dans le noir. Moi, je passe plus par là. Je fais le grand tour. C'est plus long, mais… voilà. J'aime pas cette place. "
      "Et à la main gauche, j'ai une petite cicatrice. On me demande d'où elle vient. Je dis que je sais plus.", .7)]),
 ("Chapitre 3 : La grimace", [
  (M, "Et ce matin, je vais chercher le pain. Comme tous les matins.", 1.4),
  (B, "Et voilà ta baguette, mon grand !", .4),
  (M, "La voix, elle est gentille. Mais le masque… Le sourire peint se plisse. Il se tord. Il descend. Et ça devient une grimace. De dégoût. Je recule. Je demande : ça va, madame ?", .6),
  (B, "Mais oui ! Tout va bien !", .4),
  (M, "Je sors. Et je me retourne. Dans toute la rue, les masques changent. Le facteur : colère. La fleuriste : mépris. Le vieux monsieur au chien : une tristesse immense. Et dès que je "
      "baisse les yeux, tout redevient lisse. Alors je teste. Je regarde à gauche : ils grimacent. À droite : ils sourient. Je me cache derrière un journal. Je fais deux trous. Ils "
      "grimacent au journal.", .7),
  (M, "Y'a que le bébé de la fleuriste qui me regarde normalement. Il a pas encore de masque. Il me tire la langue. J'ai failli l'embrasser.", .6),
  (M, "Je cours jusqu'à chez Léa. Et là, je respire. Elle, son masque, il est radieux. Elle me dit bonjour, elle saute sur place, elle me tourne autour. On s'arrête devant une vitrine. Et là, dans "
      "la vitre, je vois son reflet, juste derrière moi. Elle croit que je la vois pas. Et son masque… il pleure.", .7),
  (L, "Bah alors ? Tu viens ?", .6)]),
 ("Chapitre 4 : Ce que montrent les masques", [
  (M, "Je fonce chez monsieur Émile. Son atelier, c'est des murs entiers de sourires qui sèchent. Je lui dis : vos masques sont cassés. Il pose son pinceau.", 1.4),
  (E, "Ils sont pas cassés. Ils ont un an. Et au bout d'un an, un masque, ça cache plus rien. Ça montre ce que les gens pensent vraiment. De celui qu'ils regardent.", .5),
  (M, "De celui qu'ils regardent. Donc de moi. Je lui demande : mais qu'est-ce qu'ils pensent ? Et là, son masque à lui, il bouge. Et il me répond pas.", .7),
  (M, "Alors j'essaie de réparer. Je sais pas quoi, mais je répare. Je porte les sacs. Tous les sacs. Je promène le chien du vieux monsieur. Je balaie la rue. J'offre des fleurs à la "
      "fleuriste. Elle me les revend. Et rien change. Plus je suis gentil, plus les masques me font la grimace. Alors je m'arrête au milieu du marché, et je crie : mais qu'est-ce que j'ai "
      "fait ?!", .7),
  (V, "Mais rien du tout ! Tout va bien !", .5),
  (M, "Cent personnes. Cent voix toutes douces. Et cent masques furieux. C'est là que j'ai compris un truc. Dans une ville où personne se dispute, y'a personne pour te dire la vérité.", .7),
  (M, "Je vais voir Léa. Je lui demande, à elle. Elle ouvre la bouche. Elle regarde ma main gauche.", .6),
  (L, "Va voir le miroir. Celui de la place.", .5)]),
 ("Chapitre 5 : Le miroir", [
  (M, "La place. Je dois traverser la place. Ça fait un an. Il neige, comme cette nuit-là. Et au milieu, là où y'avait la Grande Lanterne, ils ont mis un miroir. Immense. Ils l'ont "
      "taillé dans le verre qui restait. J'ai marché jusque-là en regardant mes pieds. Et puis j'ai levé la tête.", 1.4),
  (M, "Mon masque me fixait. Il souriait pas. Il était pas en colère. Il pleurait. Et là, j'ai arrêté de respirer. Parce que ce masque-là, il regardait que moi. Il montrait ce que moi, je "
      "pensais de moi. Et je l'avais jamais su.", 1.2),
  (M, "Alors tout est remonté. La fête de l'hiver. Tout le monde danse. Moi, je fais une boule de neige. Une grosse. Je vise la Grande Lanterne. Juste pour rire. Juste pour voir si je peux. "
      "Et je peux. Un petit bruit. Un grand bruit. Un morceau de verre me coupe la main. Et je cours. J'ai couru toute la nuit. Et le lendemain, quand ils ont repris l'échelle de monsieur "
      "Achille… j'ai rien dit. J'ai souri.", 1.0),
  (M, "Ils avaient tous vu. La boulangère. Le facteur. Léa. Tout le monde savait déjà qui j'étais. Tout le monde. Sauf moi.", .9),
  (M, "Et derrière moi, sur le banc, dans le noir, y'avait quelqu'un. Alors j'ai fait un truc que personne avait fait depuis cent ans. En pleine rue. J'ai enlevé mon masque. J'ai senti la "
      "neige sur mes joues. C'était froid. C'était bien. Et j'ai dit : c'était moi.", 1.0)]),
 ("Chapitre 6 : Cent ans et un jour", [
  (M, "Monsieur Achille a pas bougé. Et puis il a enlevé son masque, lui aussi. Dessous, il avait un vrai sourire. Fatigué. Mais vrai.", 1.6),
  (A, "Je sais, petit. Je t'ai vu courir.", .6),
  (M, "Je lui ai demandé pourquoi il avait rien dit. Pendant un an. Dans le noir.", .6),
  (A, "J'attendais que ce soit toi. Une vérité qu'on t'arrache, elle répare rien.", .6),
  (M, "Léa était là. Elle avait enlevé le sien. Et dessous, elle pleurait pour de bon.", .8),
  (L, "J'étais pas triste à cause de toi. J'étais triste pour toi.", .5),
  (M, "Et là, toute la place a enlevé son masque. Un par un. Et la ville a eu sa première dispute depuis cent ans. Une vraie. Énorme. La boulangère m'a crié dessus pendant dix minutes. "
      "Après, elle m'a donné un croissant. Les deux messieurs aux vélos se sont enfin fâchés. Avec un an de retard ! La fleuriste a avoué qu'elle détestait les fleurs. Et tout le monde "
      "criait, et tout le monde rigolait, et on se reconnaissait. On se voyait. Pour la première fois.", .9),
  (M, "La Grande Lanterne, on l'a reconstruite. Tous ensemble. Ça a pris tout l'hiver. Elle est un peu tordue. Et chaque soir, on est deux sur l'échelle. C'est lui qui allume. Et c'est moi "
      "qui crie : bonne nuit, tout le monde !", .9),
  (M, "Les masques, on les a gardés. Ils sont accrochés aux portes. Le mien aussi. Le matin, avant de sortir, je le regarde. Il sourit pas tous les jours. Mais il pleure plus.", .8),
  (M, "Et toi, tu voudrais voir ton masque ?", 1.0)]),
]
v = lambda i, **k: {"voice_id": i, **k}
r = {
 "mise_en_scene": "longuemasques", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-masques", "id": "longue-masques", "format": "longue",
 "titre": "Dans cette ville, les masques changent quand ils me regardent… l'histoire complète",
 "carton_titre": ["CENT ANS DE SOURIRES", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "masques",
 "premieres_phrases": ["Tous les masques de la rue viennent de changer. En même temps.", "Son masque me sourit. Son reflet, lui, il pleure.", "Dans ma ville, on s'est pas disputés depuis cent ans.",
  "La boulangère m'a souri. Et son sourire est tombé.", "Je me suis caché derrière un journal. Ils ont grimacé au journal."],
 "voix_persos": {"moi": v("3Tp5mYhT9wrfnry9pzvV"), "lea": v("FvmvwvObRqIHojkEGh5N"), "achille": v("t2969wgUwHbBoVCZNHRU"), "boulangere": v("glDtoWIoIgk38YbycCwG"),
  "emile": v("fEtpdogpDkBrq53KdupV"), "voisin": v("xclXfpLYbMIBNgiHTm8S", stabilite=.35, style=.6)},
 "mots_jaunes": ["masque", "masques", "sourire", "sourires", "Lanterne", "miroir", "Achille", "Léa", "vérité", "vrai"], "mots_rouges": ["Colère", "colère", "dégoût", "pleure", "pleurait", "jamais", "grimace"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-masques.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
tot = sum(len(s["texte"]) for s in r["scenes"]); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, [len(s["texte"]) for s in r["scenes"]], "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s | crédits", round(tot * .44), "| répliques", sum(len(rep) for _, rep in S))
