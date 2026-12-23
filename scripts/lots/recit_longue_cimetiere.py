"""Longue de hit L2 : « Dans ce cimetière, les morts peuvent refuser leur enterrement », version complète du Short cimetiere-cloches
(même narrateur, même voix, même retournement). Fiction. Cercueil toujours fermé, aucun corps.
Indices posés puis payés : la part de gâteau en trop (chap. 2 → 6), les deux paires de moufles (2 → 4), le deuxième couplet de la berceuse (2 → 4 → 5),
la terre sous les chaussures du dimanche (2 → 5), la dame du banc (1 → 6).   python3 scripts/lots/recit_longue_cimetiere.py"""
import json
from pathlib import Path

M, A, F, D = "moi", "armand", "maman", "dame"
S = [
 ("Ouverture", [
  (M, "La terre vient de recracher les fleurs de maman. Pour la troisième fois. Personne y touche. La cloche sonne toute seule. Et le fossoyeur enlève sa casquette, "
      "et il me dit : ta mère refuse. Parce que dans ce cimetière, les morts peuvent refuser leur enterrement.", .2)]),
 ("Chapitre 1 : Le cimetière des cloches", [
  (M, "Chez nous, le cimetière, il est en haut de la colline. Et sur chaque tombe, y'a une petite cloche. Quand quelqu'un meurt, on l'enterre comme partout. Si la "
      "cloche se tait, c'est qu'il est parti tranquille. Mais si elle sonne, la terre remonte. Toute seule. Et faut attendre. Celui qui s'occupe de tout ça, "
      "c'est monsieur Armand. Le vieux fossoyeur.", 4.4),
  (A, "Un mort qui refuse, c'est un mort qui a encore quelque chose à dire.", .4),
  (M, "Alors on cherche quoi. Le boulanger, par exemple. Sa cloche a sonné trois jours. Trois jours ! Jusqu'à ce que sa femme retrouve la recette de sa brioche, "
      "cachée dans un sabot. Et puis plus rien. Madame Rose, elle, c'était pour une cocotte. Elle l'avait prêtée à sa voisine. La voisine a rendu la cocotte, "
      "et la cloche s'est arrêtée dans la seconde. Et y'a eu le vieux Lucien. Lui, c'était plus dur. Il fallait que son frère lui dise pardon. Son frère a mis "
      "deux semaines à monter la colline.", .5),
  (M, "Et puis y'a la dame du banc. Elle, ça fait un an. Tous les jours, elle vient s'asseoir devant la tombe de son mari, et tous les jours, la cloche sonne. Elle a "
      "tout essayé. Elle sait toujours pas ce qu'il veut lui dire.", .7),
  (M, "Y'a qu'une seule règle, dans ce cimetière. On arrête jamais une cloche avec la main. Jamais. Une cloche, ça s'écoute.", .6)]),
 ("Chapitre 2 : Une part de trop", [
  (M, "Ma mère, elle connaissait la colline par cœur. On vivait tous les deux, dans la petite maison juste en dessous. Elle riait fort. Elle chantait tout le temps. "
      "Et elle faisait tout en trop.", 1.4),
  (M, "Quand elle me tricotait des moufles, elle en faisait deux paires. Pareilles. Je lui disais : mais maman, j'ai que deux mains ! Et elle répondait :", .5),
  (F, "C'est au cas où.", .3),
  (M, "À mon anniversaire, le douze mars, elle faisait un gâteau au citron. On était deux. Elle coupait trois parts. Toujours. Et la troisième, elle restait sur la "
      "table, avec une petite cuillère à côté. Je demandais : c'est pour qui ? Elle disait que c'était pour la faim de demain. Et le lendemain, la part était "
      "plus là.", .5),
  (M, "Le soir, elle me chantait une berceuse. Quatre notes qui montent. Et puis elle s'arrêtait. Tout le temps au même endroit. Je lui disais : y'a pas une suite ?", .5),
  (F, "Si. Mais la suite, elle est pas pour toi.", .4),
  (M, "Et tous les dimanches, elle sortait prendre l'air. Toute seule. Elle revenait avec de la terre sous ses chaussures, et les yeux un peu rouges. C'est le vent, "
      "elle disait. Moi, j'ai jamais posé de question. Franchement… on les pose jamais, les questions.", .5)]),
 ("Chapitre 3 : Elle refuse", [
  (M, "Et puis maman est tombée malade. Et un mardi, on est montés sur la colline. Tout le village était là. Il faisait beau. Le cercueil est descendu, tout doucement. "
      "Monsieur Armand a remis la terre. J'ai posé les fleurs. Et là… sa cloche a sonné.", 1.6),
  (M, "Un coup. Et la terre est remontée d'un coup, jusqu'à recracher les fleurs. Personne a crié. Ici, on a l'habitude. Monsieur Armand a repris sa pelle. Il a creusé. "
      "La terre s'est refermée. Il a creusé encore. Elle s'est refermée encore. Trois fois.", .9),
  (A, "Elle a quelque chose à te dire, mon garçon. Cherche.", .5),
  (M, "Alors j'ai cherché. J'ai rapporté son livre à la bibliothèque. Il avait onze ans de retard. La cloche a sonné. J'ai avoué, pour le vase bleu. C'était pas le "
      "chat. C'était moi. La cloche a sonné. J'ai retourné toute la maison. J'ai lu ses lettres, ses listes de courses, même les étiquettes de ses confitures. "
      "J'ai dit pardon pour tout. J'ai dit merci pour tout. Je lui ai dit que je l'aimais. Et la cloche, elle sonnait toujours.", .7),
  (M, "Le soir, tout le monde est redescendu. Pas moi. Je me suis assis par terre, à côté d'elle. Et je lui ai dit : maman, je comprends pas.", .8)]),
 ("Chapitre 4 : La deuxième cloche", [
  (M, "Il était minuit. Y'avait du brouillard partout, au ras des tombes. Et la cloche de maman s'est remise à sonner. Mais doucement, cette fois. Quatre notes. Quatre "
      "notes qui montent. Je les connaissais, ces notes. C'était la berceuse.", 1.6),
  (M, "Et là… une autre cloche a répondu.", 1.4),
  (M, "Tout au fond. Contre le mur, là où personne va jamais. Et elle jouait pas la même chose. Elle jouait la suite.", 1.0),
  (M, "J'ai pris ma lampe, et je l'ai suivie. J'ai passé la grande allée. J'ai passé la dame du banc, elle dormait. J'ai passé la chapelle. Et derrière la chapelle, "
      "y'a un endroit que j'avais jamais vu. Un petit carré d'herbe. Bien coupée. Et au milieu, une tombe. Minuscule. Sans nom.", .8),
  (M, "Quelqu'un s'en occupait. Y'avait des fleurs fraîches. Les mêmes que dans notre cuisine. Y'avait une petite cuillère. Et posées sur la pierre, bien rangées, y'avait "
      "des moufles. Des toutes petites. Des moyennes. Des plus grandes. Une paire par hiver. Exactement les miennes.", .9),
  (M, "J'ai enlevé la mousse avec mon doigt. Pas de nom. Juste une date. Le douze mars. Et l'année, c'était la mienne.", .9)]),
 ("Chapitre 5 : Le douze mars", [
  (M, "J'ai entendu des pas derrière moi. C'était monsieur Armand, avec sa lanterne. Il a vu la tombe. Il a vu ma lampe sur la date. Et il a baissé les yeux.", 1.4),
  (A, "Ce jour-là, ta mère a eu deux enfants. Un seul a respiré.", .9),
  (M, "Un frère. J'avais un frère. On était arrivés ensemble, le même jour. Et moi, je l'avais jamais su. J'étais pas en colère. J'étais juste… à moitié. Comme si on "
      "venait de me dire où était l'autre moitié. J'ai demandé : pourquoi elle m'a rien dit ?", 1.6),
  (A, "Elle a essayé. Chaque année, à ton anniversaire. Mais t'étais si content, avec ton gâteau. Elle osait pas.", .7),
  (M, "La part de trop. Les moufles. La suite de la chanson. Elle me l'avait dit cent fois, en fait. C'est moi qui avais pas entendu.", .8),
  (A, "Tous les dimanches, elle venait ici. Elle lui racontait ta semaine. Tes notes, tes bêtises, ta dent cassée. Lui, il te connaît, tu sais. Y'a que toi qui le "
      "connais pas.", .7),
  (M, "Les deux cloches sonnaient de plus en plus fort. Une devant la chapelle. Une derrière. Comme deux personnes qui s'appellent dans le noir. Alors je me suis mis "
      "entre les deux. J'ai pris ma respiration. Et j'ai dit, à voix haute, pour la première fois de ma vie :", .9),
  (M, "J'ai un frère.", .9),
  (M, "Et les deux cloches se sont tues. En même temps.", 1.6)]),
 ("Chapitre 6 : Présentés", [
  (M, "Au matin, tout le village est remonté. Le soleil arrivait à peine. Et la terre s'est refermée sur maman. Toute seule. Tout doucement. Comme une couverture. Elle "
      "avait pas refusé son enterrement. Elle avait refusé de partir sans nous présenter.", 1.6),
  (M, "La dame du banc avait tout vu. Elle m'a pris la main. Et puis elle s'est tournée vers la tombe de son mari. Et elle a posé la seule question qu'elle avait "
      "jamais osé poser.", .8),
  (D, "Qui tu voulais me présenter ?", .5),
  (M, "Sa cloche s'est arrêtée. Un an. Un an qu'elle cherchait ce qu'il voulait dire. Et il fallait juste demander qui.", .8),
  (M, "Aujourd'hui, mon frère a un nom. C'est moi qui l'ai choisi. Il est gravé sur la pierre, juste au-dessus de la date. Je vais le voir tous les dimanches. Je lui "
      "raconte ma semaine. Je reviens avec de la terre sous mes chaussures. Et quand on me demande, je dis pas que c'est le vent.", .8),
  (M, "Le douze mars, je fais un gâteau au citron. Je suis tout seul à table, et je coupe trois parts. Y'en a pas une de trop. Et l'hiver, quand la neige tombe sur la "
      "colline, des fois, je chante la berceuse. En entier. La suite aussi.", .7),
  (M, "Y'a peut-être quelque chose qu'on a jamais osé te dire, chez toi. Et ça fait peut-être des années qu'on te le dit autrement. Et toi, tu aurais voulu savoir ?", .8)]),
]
r = {
 "mise_en_scene": "longuecimetiere", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-cimetiere", "id": "longue-cimetiere", "format": "longue",
 "titre": "Dans ce cimetière, les morts peuvent refuser leur enterrement… l'histoire complète",
 "carton_titre": ["LE CIMETIÈRE DES CLOCHES", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "cimetiere-cloches",
 "premieres_phrases": [
  "La terre vient de recracher les fleurs de maman.",
  "La cloche sonne. Et personne y touche.",
  "Ma mère a refusé son propre enterrement. Trois fois.",
  "Cette tombe est minuscule. Et elle a ma date de naissance.",
  "Il a creusé trois fois. La terre s'est refermée trois fois.",
 ],
 "voix_persos": {
  "moi": {"voice_id": "3Tp5mYhT9wrfnry9pzvV"}, "armand": {"voice_id": "t2969wgUwHbBoVCZNHRU"}, "maman": {"voice_id": "McVZB9hVxVSk3Equu8EH"},
  "dame": {"voice_id": "EMuO6fFLrXKOryHzij6K"},
 },
 "mots_jaunes": ["cloche", "cloches", "terre", "maman", "mère", "frère", "tombe", "berceuse", "douze", "mars", "moufles", "gâteau", "part", "parts", "suite", "nom", "notes"],
 "mots_rouges": ["refuse", "refuser", "refusé", "recracher", "jamais"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-cimetiere.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
n = [len(s["texte"]) for s in r["scenes"]]; tot = sum(n); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, n, "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s | crédits", round(tot * .44))
