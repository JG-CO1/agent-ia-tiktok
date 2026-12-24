"""Longue de hit L6 : « Règle n°3 : on ne parle jamais à la statue de la place », version complète du Short regle-statue (même narrateur, ici Milo ;
même retournement : la mère, malade, a appris à la statue une année entière de mots pour son fils, et c'est elle qui a fait voter la règle n°3). Fiction.
Indices posés puis payés : le vote est bien plus récent que les bêtises de la statue (1 → 4), le lacet et les bottines sans lacets (2 → 4), la lavande (2 → 4 → 5),
papa qui fait la vaisselle quand il n'y en a pas (2 → 5 → 6), le doigt qui se referme sur « mon grand » (3 → 5), la corde de madame Roussel (3 → 6).   python3 scripts/lots/recit_longue_statue.py"""
import json
from pathlib import Path

M, H, C, P, Z, R, B = "moi", "heros", "maman", "papa", "zelie", "roussel", "boulanger"
S = [
 ("Ouverture", [
  (M, "La statue de la place vient de dire mon prénom. Elle est en pierre. Elle a cent ans. Elle s'est mise à genoux, et toute la place a tremblé. Elle a posé sa main sur ma tête. "
      "Et elle m'a parlé… avec la voix de ma mère. Sauf que ma mère, ça fait un an qu'elle est partie.", .1)]),
 ("Chapitre 1 : La statue apprend", [
  (M, "Dans ma ville, il y a des règles. Elles sont gravées sur des plaques bleues, au coin des rues. Et la règle numéro trois, tout le monde la connaît par cœur. On ne parle jamais à la "
      "statue de la place.", 4.4),
  (M, "C'est une femme en pierre, avec les bras ouverts. On sait plus qui l'a sculptée. Les pigeons l'adorent. Mais elle a un défaut. Elle apprend. Tout ce qu'on lui dit, elle le retient. "
      "Et un jour ou l'autre, elle le répète.", .6),
  (M, "Il y a vingt ans, monsieur Bastien lui a confié qu'il portait une perruque. Le lendemain matin, au marché, elle l'a dit. Devant tout le monde. Très fort. Et puis il y a eu le "
      "boulanger. Un soir, il lui a avoué qu'il était amoureux de Monique.", .6),
  (B, "J'étais tranquille, moi ! C'était une statue !", .4),
  (M, "Le lendemain, toute la ville le savait. Monique aussi. Ils ont trois enfants, maintenant. Alors ici, quand on traverse la place, on se tait. On baisse la tête, et on marche sur la "
      "pointe des pieds. Même les chiens. Il y a juste un truc bizarre. La perruque, Monique, tout ça, c'était il y a vingt ans. Et la règle numéro trois, elle a été votée il y a deux ans. "
      "À l'époque, ça m'a pas étonné. J'aurais dû.", .6)]),
 ("Chapitre 2 : Dix minutes pour un lacet", [
  (M, "Je m'appelle Milo. J'ai dix ans. Avant, on était trois à la maison. Papa, maman et moi. Maman, elle sentait la lavande. Elle en mettait partout, dans des petits sachets en tissu. "
      "Dans les tiroirs. Dans les manteaux. Dans mes chaussures. Et elle faisait de la soupe. Tous les soirs. Moi, la soupe, j'aime pas.", 1.4),
  (C, "Mange ta soupe, mon grand.", .5),
  (M, "Elle m'appelait toujours comme ça. Mon grand. Même quand j'étais tout petit. Et tous les soirs, en rentrant de l'école, on passait par la place. Et tous les soirs, au même endroit, "
      "devant la statue, elle s'arrêtait.", .5),
  (C, "Attends-moi au coin, mon grand. J'ai mon lacet.", .5),
  (M, "Alors je l'attendais au coin, devant la boulangerie. Dix minutes. Pour un lacet. Je mangeais mon pain au chocolat, et je me disais : elle est vraiment pas douée. Et quand elle "
      "revenait, elle avait les joues rouges. Et elle me serrait la main un peu plus fort.", .6),
  (M, "Et puis elle a marché moins vite. Et puis, c'est papa qui a fait la soupe. Et au printemps, maman est partie. Elle était malade depuis longtemps. Elle l'avait dit à papa. Elle me "
      "l'avait pas dit, à moi.", 1.0),
  (M, "Après, à la maison, on a plus parlé d'elle. C'était pas une règle. C'était pire. Dès que je disais maman, papa se levait, et il faisait la vaisselle. Même quand y'avait pas de "
      "vaisselle. Il lavait des assiettes propres.", 1.0)]),
 ("Chapitre 3 : J'ai désobéi", [
  (M, "Un soir, j'avais tellement de choses à dire que ça me faisait mal au ventre. Je suis passé par la place. Il pleuvait. Y'avait personne. Je me suis assis sur le banc, juste devant "
      "elle. Et j'ai dit un mot. Un seul.", 1.4),
  (H, "Bonsoir.", .6),
  (M, "Rien. Évidemment. Alors le lendemain, je suis revenu. Et je lui ai raconté. L'école. La soupe de papa, qui a le goût d'éponge. Les assiettes propres. Le bruit que fait la maison, "
      "maintenant. Et tous les soirs, comme ça, pendant des semaines. Et un soir, un de ses doigts s'est refermé. Un seul. Tout doucement. Comme pour attraper quelque chose.", .9),
  (Z, "Milo ! Elle a bougé !", .5),
  (M, "C'était Zélie. Elle est dans ma classe. Elle me suivait depuis trois jours, parce que je ratais tous les goûters. Et la statue a penché la tête. Vers moi. Avec un bruit de caillou. "
      "Comme quelqu'un qui est un peu sourd, et qui veut mieux entendre. Et là, ses lèvres se sont ouvertes.", .5),
  (H, "Maman me manque.", 1.1),
  (M, "C'était ma phrase. C'était ma voix. Dans sa bouche à elle. Et toutes les fenêtres de la place se sont allumées en même temps.", .8),
  (R, "Malheureux ! Tu l'entraînes ! Tais-toi !", .3),
  (M, "Madame Roussel. C'est elle qui garde la place. Le lendemain matin, y'avait une corde tout autour de la statue. Et un grand drap dessus. Et toute la ville me regardait de travers. Le "
      "soir, papa m'attendait dans la cuisine. Avec une éponge à la main.", .6),
  (P, "On ne parle pas à une pierre, Milo.", .7),
  (H, "Alors je parle à qui ?", .7),
  (M, "Il a ouvert le robinet.", 1.2)]),
 ("Chapitre 4 : La page quarante-deux", [
  (M, "J'ai tenu quatre jours. Le cinquième, je suis passé sous la corde. Le drap bougeait un peu, avec le vent. J'avais rien dit. Même pas bonsoir. Et sous le drap, quelqu'un a parlé.", 1.4),
  (C, "Mange ta soupe, mon grand.", 1.2),
  (M, "J'ai plus bougé. Cette phrase, je l'avais jamais dite à la statue. Jamais. Et c'était pas ma voix.", 1.2),
  (M, "J'ai couru chez Zélie, en chaussettes. Elle a réfléchi. Elle réfléchit très vite. Et elle a dit une chose toute simple.", .7),
  (Z, "Si la statue répète ce qu'on lui dit… alors quelqu'un lui a dit ça.", .5),
  (M, "Le samedi, on est allés voir le grand cahier des règles. Il est posé dans la petite salle, à côté de la fontaine. Tout le monde a le droit de le lire. Personne le fait. On a tourné "
      "les pages. Règle numéro trois. Page quarante-deux. Et entre les deux pages, y'avait une fleur séchée. Violette. De la lavande.", .7),
  (Z, "Règle proposée par… Milo. C'est ta mère.", 1.0),
  (M, "La date, c'était l'automne d'avant. L'automne où elle a commencé à marcher moins vite. Je suis rentré. J'ai ouvert le placard de l'entrée. Ses bottines étaient encore là, bien "
      "rangées. Et je les ai regardées pour la première fois de ma vie. C'était des bottines à fermeture éclair.", .9),
  (M, "Y'avait pas de lacets.", 1.0),
  (M, "Alors je suis allé voir le boulanger. Sa vitrine, elle donne sur la place.", .9),
  (B, "Ta maman ? Bien sûr. Tous les soirs. Dix minutes. Même sous la neige. Elle lui parlait tout bas. On n'a rien dit à personne. Tu sais, moi, je lui dois Monique.", .5),
  (H, "Mais pourquoi elle a fait interdire qu'on lui parle ?", .6),
  (Z, "Parce que la statue retient tout. Si tout le monde lui parle, elle mélange. Mais si une seule personne lui parle…", .6),
  (M, "Elle garde que ses mots à elle.", .9)]),
 ("Chapitre 5 : Un an de soirs", [
  (M, "J'y suis allé la nuit. Tout seul. J'ai tiré sur le drap. Il est tombé sans faire de bruit. Je me suis mis devant elle, bien droit. Et j'ai posé la seule question qui comptait.", 1.4),
  (H, "Maman ?", .8),
  (M, "Alors la pierre a craqué. Les pigeons sont partis d'un coup. Et la statue s'est mise à genoux. Elle a posé sa main sur ma tête. Elle était lourde. Elle faisait attention.", 1.0),
  (C, "Milo. Si tu m'entends, mon grand, c'est que tu as désobéi. Je savais que tu viendrais.", 1.2),
  (M, "Je pouvais plus parler. De toute façon, c'était pas à moi de parler.", .9),
  (C, "Je n'aurai pas le temps de tout te dire. Alors je vais le dire à quelqu'un qui n'oublie rien. Ça, c'est pour tes dix ans. Bon anniversaire. Tu dois m'arriver à l'épaule, maintenant.", .8),
  (C, "Ça, c'est pour le jour où tu auras peur. Compte jusqu'à trois. À trois, je suis là.", .9),
  (C, "Ça, c'est pour le jour où tu seras amoureux. Commence par bonjour. C'est ce que ton père a fait. Il a mis six mois.", .8),
  (C, "Ça, c'est pour le jour où tu seras fâché contre moi. Tu as le droit.", 1.0),
  (C, "Et ça, c'est pour ce soir. Quand papa lave des assiettes propres… va t'asseoir à côté de lui. Il pleure. Il ne sait pas comment te le dire.", 1.2),
  (M, "Elle avait appris une année entière à la statue. Une année de moi. Soir après soir. Dix minutes à la fois. Et moi, j'étais au coin, avec mon pain au chocolat.", 1.4),
  (M, "Et puis la statue a ouvert les bras. En grand. C'était froid. C'était dur. Et dans sa main, dans ses doigts fermés, y'avait un petit sachet en tissu. Ça sentait la lavande.", 1.2)]),
 ("Chapitre 6 : La règle numéro trois", [
  (M, "J'ai entendu courir derrière moi. C'était papa. En pyjama, avec son manteau par-dessus. Il me cherchait dans toute la ville. Il a vu la statue à genoux. Et il s'est arrêté net.", 1.6),
  (C, "Et toi, tu as encore oublié ton écharpe.", 1.2),
  (M, "Papa s'est assis par terre. D'un coup. Comme si on lui avait enlevé les os. Alors j'ai fait ce qu'elle m'avait dit. Je suis allé m'asseoir à côté de lui. Et cette nuit-là, on a parlé "
      "d'elle. De tout. De la soupe. De ses six mois pour dire bonjour. On a ri tellement fort que les fenêtres se sont rallumées.", 1.0),
  (R, "Qu'est-ce que c'est que ce… oh.", .4),
  (M, "Madame Roussel est restée sur les marches, en robe de chambre. Elle a écouté. Longtemps. Et puis elle est venue, et elle a défait la corde. Elle-même. Elle m'a juste dit une phrase, tout "
      "bas.", .6),
  (R, "Mon mari, lui, il chantait. J'aurais tellement voulu le faire chanter devant elle.", .7),
  (M, "La règle numéro trois, elle existe toujours. On a rien effacé. Zélie a juste ajouté une ligne, en dessous, avec une craie. On ne parle jamais à la statue. On l'écoute.", 1.0),
  (M, "Maintenant, à la maison, papa fait la vaisselle quand elle est sale. Et la soupe a presque du goût. Et tous les soirs, on passe par la place. Tous les deux. Je lui raconte ma journée, à "
      "voix haute. Et des fois, elle me répond.", 1.0),
  (C, "Mange ta soupe, mon grand.", 1.0),
  (H, "Oui, maman.", .8),
  (M, "Et toi, quelle phrase de ta mère tu voudrais réentendre ?", 1.4)]),
]
v = lambda i, **k: {"voice_id": i, **k}
r = {
 "mise_en_scene": "longuestatue", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-statue", "id": "longue-statue", "format": "longue",
 "titre": "Dans ma ville, il est interdit de parler à la statue… l'histoire complète",
 "carton_titre": ["NE LUI PARLE JAMAIS", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "regle-statue",
 "premieres_phrases": ["La statue de la place vient de dire mon prénom.", "Dans ma ville, une statue connaît la voix de ma mère.", "Ma mère mettait dix minutes à faire son lacet.",
  "Cette statue a répété mon plus grand secret.", "Papa lave des assiettes propres. Et je sais pourquoi."],
 "voix_persos": {"moi": v("3Tp5mYhT9wrfnry9pzvV"), "heros": v("R89ZQJowZAEgiPNyC3dQ"), "maman": v("glDtoWIoIgk38YbycCwG", stabilite=.42, style=.55), "papa": v("OKpKhTrwN6S16IfQTHzZ"),
  "zelie": v("txtf1EDouKke753vN8SL"), "roussel": v("EMuO6fFLrXKOryHzij6K"), "boulanger": v("5Qfm4RqcAer0xoyWtoHC")},
 "mots_jaunes": ["statue", "règle", "lavande", "maman", "Maman", "lacet", "lacets", "soupe", "Milo", "grand", "bras", "lui"], "mots_rouges": ["jamais", "Jamais", "partie", "Malheureux", "malade", "désobéi", "peur"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-statue.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
tot = sum(len(s["texte"]) for s in r["scenes"]); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, [len(s["texte"]) for s in r["scenes"]], "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s | crédits", round(tot * .44), "| répliques", sum(len(rep) for _, rep in S))
