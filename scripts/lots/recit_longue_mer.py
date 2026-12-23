"""Longue de hit L1 : « Interdit de tourner le dos à la mer », version complète du Short plage-dos-mer (même narrateur, même voix, même retournement).
Fiction. Indices posés puis payés : les trois coups de lampe (chap. 2 → 4 → 5), l'écharpe oubliée (2 → 3 → 6), l'œil peint sur le bateau jaune (2 → 5),
« quelque chose de plus important que la mer » (2 → 5), les deux tasses (3 → 6), le facteur et la fontaine (1 → 4 → 6).
  python3 scripts/lots/recit_longue_mer.py"""
import json
from pathlib import Path

M, L, P, F, H = "moi", "lou", "perle", "maman", "papa"
S = [
 ("Ouverture", [
  (M, "Cette vague est arrêtée en l'air. Et c'est ma faute. Tous ces gens qui hurlent, là ? J'ai rien cassé. J'ai rien volé. J'ai juste regardé derrière moi. "
      "Parce que dans ma ville, il est interdit de tourner le dos à la mer. Jamais. Même pas une seconde.", .2)]),
 ("Chapitre 1 : La ville qui regarde la mer", [
  (M, "Chez moi, tout regarde la mer. Les bancs. Les cabanes. Même les chiens dorment le museau vers les vagues. Fais le tour d'une maison : derrière, y'a pas une "
      "fenêtre. Pas une porte. Juste un mur, tout lisse. Le marchand de glaces, il sert à reculons. Tu tends la main, et la glace arrive par-dessus son épaule. "
      "À l'école, le tableau, c'est une vitre. Comme ça, même pendant les maths, on voit les vagues. Et le soir, toute la ville rentre en marchant en arrière. "
      "Deux cents personnes qui reculent en même temps, en se disant bonne nuit.", 4.4),
  (M, "Au poignet, on a tous un petit rétroviseur. C'est pour voir où on met les pieds. Les pieds. Pas plus haut. Plus haut, c'est interdit. Forcément, y'a des "
      "accidents. Le facteur est tombé onze fois dans la fontaine. Toujours la même fontaine. Et quand t'es petit et que tu demandes pourquoi, on t'emmène voir "
      "madame Perle. C'est la plus vieille de la ville. Elle tricote face aux vagues depuis toujours, et son écharpe fait déjà le tour du port. Et à tout le monde, "
      "elle répond la même chose.", .5),
  (P, "La mer oublie ceux qui lui tournent le dos.", .4),
  (M, "Et ceux que la mer oublie, elle les rend pas. Alors à table, on dîne tous du même côté. Épaule contre épaule. Et derrière nous, y'a quoi ? Personne le sait. "
      "Personne a jamais regardé.", .6)]),
 ("Chapitre 2 : Trois coups de lampe", [
  (M, "Avant, moi, je l'aimais, la mer. Parce que la mer, c'était papa. Papa était pêcheur. Il avait un bateau tout petit, tout jaune, et c'est moi qui avais peint "
      "l'œil à l'avant. Un œil plus gros que l'autre. Le matin, il partait avant le soleil. Et maman lui criait, depuis le ponton :", 1.4),
  (F, "T'as oublié ton écharpe !", .3),
  (M, "Il l'oubliait tous les jours. Exprès. Pour avoir un bisou de plus quand elle la lui mettait. Et le soir, on avait notre jeu à nous. Dès que son bateau passait "
      "les rochers noirs, il allumait sa lampe. Un coup. Deux coups. Trois coups. Ça voulait dire : je rentre. Moi, j'étais à ma fenêtre, avec ma lampe de poche. "
      "Trois coups. Ça voulait dire : je t'attends.", .5),
  (H, "Tant que tu vois ma lampe, moussaillon, c'est que je suis pas loin.", .4),
  (M, "Le dimanche, on montait tous les trois dans le bateau jaune. Maman chantait faux. Mais tellement faux que les mouettes s'en allaient. Et papa, il quittait "
      "jamais les vagues des yeux. Un marin qui tourne le dos à la mer, ça existe pas. Une fois, je lui ai demandé s'il avait jamais eu envie de regarder "
      "derrière. Il a souri.", .6),
  (H, "Si un jour je me retourne, c'est qu'il y aura quelque chose de plus important que la mer.", .4),
  (M, "J'avais cinq ans. J'ai pas compris.", .7)]),
 ("Chapitre 3 : Les deux tasses", [
  (M, "Et puis y'a eu la nuit de la tempête. Le ciel est devenu noir en plein après-midi. Les bateaux rentraient, un par un. Moi, je les comptais depuis ma fenêtre. "
      "Il manquait plus que le jaune. J'ai pris ma lampe. Trois coups. Rien. Trois coups. Rien. J'ai fait ça toute la nuit. Jusqu'à ce qu'elle s'éteigne dans "
      "ma main.", 1.4),
  (M, "Au matin, la mer était toute plate. Toute calme. Comme si elle avait rien fait. Et sur le sable, y'avait une rame. Une seule. Toute la ville est descendue. "
      "Personne parlait. Madame Perle a posé ses aiguilles. C'était la première fois de sa vie. Et maman, elle a pris l'écharpe de papa, et elle est montée sur "
      "les rochers noirs. Ce soir-là, elle a regardé l'horizon. Et le lendemain aussi. Et tous les soirs d'après.", .8),
  (M, "Ça fait sept ans. Elle emmène un thermos, et deux tasses. Une pour elle. Une pour lui. Elle verse les deux. Et elle regarde la deuxième refroidir. L'hiver, "
      "elle avait de la neige sur les épaules. Je lui disais : viens, maman, on rentre. Et elle répondait toujours pareil.", .6),
  (F, "Si je me retourne, la mer va l'oublier.", .4),
  (M, "Alors elle se retournait pas. Jamais. Même pas pour moi. Et c'est là que j'ai commencé à la détester, la mer. Elle avait pris papa. Et tout doucement, elle "
      "était en train de prendre maman.", .6)]),
 ("Chapitre 4 : La lumière dans la flaque", [
  (M, "Alors le soir, pendant que maman regardait l'horizon, moi, je regardais l'eau. Juste là, à mes pieds. Et un soir, dans une flaque, j'ai vu une lumière. Toute "
      "petite. Toute jaune. Elle était pas devant nous. C'était un reflet. Elle était derrière. Le lendemain, elle est revenue. À la même heure. Et le jour "
      "d'après aussi.", 1.4),
  (M, "Le problème, c'est que derrière, personne en parle. J'ai demandé au marchand de glaces. Il a fait tomber trois boules d'un coup. J'ai demandé au facteur. Il "
      "est retombé dans la fontaine. La seule qui a pas eu peur, c'est Lou. Ma meilleure amie.", .5),
  (L, "Et si c'était quelqu'un ?", .3),
  (M, "Alors on a enquêté. Première idée : le rétroviseur. J'ai levé mon poignet. Un peu plus haut que mes pieds. Encore un peu. J'ai vu les toits. J'ai vu le début "
      "d'une dune. Et là, la mer a grogné. Pour de vrai. Une vague a traversé toute la plage, et elle est venue casser le miroir, sur mon poignet. Juste le "
      "miroir. Comme un avertissement.", .5),
  (M, "Deuxième idée : madame Perle. Elle a pas répondu tout de suite. Mais ses mains tremblaient.", .5),
  (P, "Il y a des choses, derrière nous, qui attendent depuis très longtemps.", .4),
  (M, "Et la troisième idée, c'est Lou qui l'a eue. Accroupie devant la flaque.", .5),
  (L, "Elle s'allume pas n'importe comment. Regarde. Compte !", .3),
  (M, "Alors j'ai compté. Un coup. Deux coups. Trois coups. Et plus rien. Un coup. Deux coups. Trois coups. J'ai arrêté de respirer. Parce que ce signal-là… je le "
      "connaissais.", .5)]),
 ("Chapitre 5 : Dos à la mer", [
  (M, "Le lendemain, c'était la fête de la mer. Toute la ville était sur la promenade, avec des lampions, face aux vagues. Maman était sur ses rochers. Et moi, au "
      "milieu, je serrais ma vieille lampe de poche. Dans la flaque : trois coups. Lou m'a pris la main.", 1.4),
  (L, "Vas-y.", .4),
  (M, "Et je me suis retourné. Dos à la mer. Les gens ont hurlé. Le marchand de glaces a tout lâché. Et puis d'un coup, plus un bruit. Derrière moi, les vagues "
      "s'étaient arrêtées. Net. Suspendues dans l'air. Et pour la première fois de ma vie, j'ai vu ce qu'il y avait derrière nous. Une dune. Tout en haut, une "
      "vieille cabane. Au-dessus de la porte, une planche jaune, avec un œil peint dessus. Un œil plus gros que l'autre. À la fenêtre, une lampe. Et un homme "
      "qui la tient.", .7),
  (M, "J'ai levé ma lampe de poche. Elle marchait à peine. Un coup. Deux coups. Trois coups. Je t'attends. Là-haut, l'homme a plus bougé. Et puis il est sorti. "
      "Plus vieux. La barbe toute blanche. Papa. J'ai couru. Dans le sable, à fond, jusqu'en haut. Et il m'a attrapé comme quand j'avais cinq ans.", .8),
  (H, "T'as vu ma lampe, moussaillon.", .5),
  (M, "La nuit de la tempête, son bateau s'était cassé de l'autre côté de la dune. Lui, il était vivant. Et pour rentrer chez nous, y'avait qu'un seul chemin : "
      "marcher vers la maison. Et donc tourner le dos à la mer. Il a pas hésité. Y'avait quelque chose de plus important qu'elle. Nous.", .8),
  (M, "Sauf que celui qui lui a tourné le dos, il a plus le droit de redescendre. Il avait essayé. À chaque pas, l'eau montait. Vers nos maisons. Vers nous. Alors "
      "il est resté là-haut. Tout près. Pendant sept ans. Il voyait maman, tous les soirs, avec ses deux tasses. Il criait. Mais avec le bruit des vagues, "
      "personne l'entendait. Alors chaque soir, il allumait sa lampe. En attendant que quelqu'un se retourne.", .6)]),
 ("Chapitre 6 : Retourne-toi", [
  (M, "Et en bas, y'avait encore quelqu'un qui savait pas. Maman. Toute seule sur ses rochers, devant une mer arrêtée. J'ai crié de toutes mes forces : maman, "
      "retourne-toi ! Elle a secoué la tête.", 1.4),
  (F, "Si je me retourne, la mer va l'oublier !", .3),
  (M, "Alors papa a crié, lui aussi. Une seule phrase.", .4),
  (H, "J'ai oublié mon écharpe !", .5),
  (M, "Sa tasse est tombée. Et tout doucement, pour la première fois en sept ans, maman a tourné le dos à la mer. Et elle l'a vu.", 1.0),
  (M, "Papa a fait un pas vers elle. Un seul. Tout le monde regardait les vagues. Deux pas. Trois pas. Et les vagues sont retombées. Toutes douces. Elles sont venues "
      "lui toucher les pieds, et elles sont reparties. Maman a sorti l'écharpe. Elle la lui a mise. Et il a eu son bisou de plus.", .9),
  (M, "Alors madame Perle s'est levée, et elle s'est retournée. Puis le facteur. Puis toute la ville, un par un. Et le lendemain matin, on a découvert un truc que "
      "personne avait jamais vu : chez nous, le soleil se lève derrière. Aujourd'hui, les maisons ont des fenêtres des deux côtés. Le marchand de glaces te "
      "regarde dans les yeux. Le facteur tombe encore dans la fontaine, mais ça, c'est juste lui. Et le soir, on sort trois tasses. Y'en a plus une seule qui "
      "refroidit.", .9),
  (M, "La mer nous a jamais oubliés. Elle attendait juste qu'on regarde ailleurs. Alors peut-être que derrière toi aussi, y'a quelqu'un qui allume sa lampe, tous les "
      "soirs. Et toi, pour qui tu te retournerais ?", .8)]),
]
r = {
 "mise_en_scene": "longuemer", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-mer", "id": "longue-mer", "format": "longue",
 "titre": "Dans ma ville, il est interdit de tourner le dos à la mer… l'histoire complète",
 "carton_titre": ["INTERDIT DE TOURNER LE DOS À LA MER", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "plage-dos-mer",
 "premieres_phrases": [
  "Cette vague est arrêtée en l'air. Et c'est ma faute.",
  "Je me suis retourné. Et derrière moi, la mer s'est arrêtée.",
  "Toute la plage hurle. J'ai juste regardé derrière moi.",
  "Ici, tout le monde rentre chez soi à reculons.",
  "Ce miroir, c'est une vague qui me l'a cassé.",
 ],
 "voix_persos": {  # narrateur : la voix du Short d'origine ; une voix différente par personnage
  "moi": {"voice_id": "3Tp5mYhT9wrfnry9pzvV"}, "lou": {"voice_id": "FvmvwvObRqIHojkEGh5N"}, "perle": {"voice_id": "EMuO6fFLrXKOryHzij6K"},
  "maman": {"voice_id": "McVZB9hVxVSk3Equu8EH"}, "papa": {"voice_id": "OKpKhTrwN6S16IfQTHzZ"},
 },
 "mots_jaunes": ["mer", "dos", "papa", "maman", "lumière", "lampe", "dune", "écharpe", "jaune", "tasses", "coup", "coups", "Lou", "Perle", "sept", "soleil"],
 "mots_rouges": ["interdit", "retourné", "retournée", "retourne", "retourne-toi", "hurlé", "tempête", "oublie", "oublier"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-mer.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
n = [len(s["texte"]) for s in r["scenes"]]; tot = sum(n); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, n, "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s")
