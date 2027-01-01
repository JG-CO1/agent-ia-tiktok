# Épisode 5, « Chez Minuit » (1er janvier 2027)

Gabriel a demandé d'enchaîner les épisodes. Scénario prêt, fabrication après l'envoi de l'épisode 4 ; rien n'est publié sans son accord. Durée visée : 1 min 45 à 2 min. Suit la V4 et la recette des épisodes 1 à 4.

- **La question** : « J'ai retrouvé ma sœur. Alors pourquoi elle me crie de partir ? »
- **La réponse** : « C'est moi, le piège. » Minuit ne peut pas prendre l'ombre d'Elma : elle doit la donner. Et elle la donnera le jour où Maël sera à terre.
- **À quoi elle sert** : tout est en place pour le combat de l'épisode 6.

| Moment | On voit | On entend |
|---|---|---|
| Ouverture | Maël frappe de toutes ses forces une vitre géante, qui ne casse pas. Derrière, Elma tape aussi, elle crie. Dans son dos à lui, cent paires d'yeux s'allument | MAËL : J'ai retrouvé ma sœur. Alors pourquoi elle me crie de partir ? |
| Retour en arrière | Le compteur remonte de 1 à 2 | « Une heure plus tôt » |
| La porte | Iris et Maël devant un volet noir, au bout de la rue. Plume reste derrière, il ne peut pas avancer | IRIS : Derrière, y'a plus de lumière. Alors cache ton ombre. MAËL : Et vous, vous venez pas ? PLUME : Il me connaît trop bien. |
| La ville sans lumière | La même rue, à l'envers : néons éteints, des gris partout, debout, tournés vers l'horloge. Ils passent entre eux sans respirer. Le petit frère d'Iris est là, elle ne s'arrête pas | IRIS : Regarde pas leurs yeux. |
| Le retournement | Le petit frère attrape la manche d'Iris. Toutes les têtes se tournent. Les ombres se décollent du sol | IRIS : …Cours. |
| Le combat | Iris seule contre la marée. Ses quatre coups, un à un, chacun en fait éclater dix. Maël perce tout droit, sur les toits, les ombres explosent contre lui | IRIS : Un ! Deux ! Trois ! … Vas-y ! J'les retiens ! |
| La vitre | La tour de l'horloge. Derrière le cadran, Elma. Elle court vers lui, puis elle s'arrête | ELMA : Maël ! … Non. Pars. Pars ! MAËL : J'te laisse pas ! |
| On rejoint l'ouverture | Il frappe, la vitre tient. Les yeux s'allument derrière lui | |
| La réponse | Elma pose son front contre la vitre | ELMA : Mon ombre, il peut pas la prendre. Faut que je la donne. … Et si t'es par terre, Maël… je vais la donner. C'est moi, le piège. |
| L'entrée de Plume | Les ombres bondissent. Un bol se pose au sol, *clac* : elles s'arrêtent net et s'écartent. Plume, avec sa vieille ombre au chapeau derrière lui | PLUME : J'étais son meilleur élève. Mon ombre, je lui ai donnée… pour pouvoir sortir. |
| La promesse | La sortie est ouverte, Maël pourrait fuir. Il pose sa main sur la vitre, Elma pose la sienne | MAËL : Demain, j'viens te chercher. Et là, j'te mens pas. |
| Dernière image | Elma, seule. Elle fait l'oiseau avec ses mains. Ses mains s'arrêtent, l'oiseau continue. Il ouvre les yeux | ELMA : Demain… tu voles ? *Ting.* |

- **Le nouveau mystère** : l'oiseau d'ombre est vivant.
- À fabriquer : la ville sans lumière (la même rue, néons éteints, lumière bleu nuit), la tour de l'horloge et sa vitre, la marée d'ombres (les silhouettes de l'épisode 3, en nombre), l'oiseau d'ombre.
- Voix : aucune nouvelle. Ombres : Maël 10 m, Elma 2 m (toujours plus petite). Ni sang ni armes.

## Version 2 (1er janvier 2027) : la tour
Gabriel : « on sait pas où ils vont », « qu'ils rentrent dans une tour », « il change de lieu, il monte des escaliers », « trop répétitif ».

- On voit le but dès le retour en arrière : la tour entière, le cadran jaune d'Elma tout en haut, puis la caméra tombe jusqu'à eux.
- Un lieu et une couleur par moment, avec l'étage affiché : le hall (vert), l'escalier (rouge, 0 à 40), la galerie des ombres volées (vert d'eau, 40), les rouages (feu, 80), l'escalier du dehors (lune, 80 à 100), la chambre de l'horloge (violet, 100), le toit de Minuit (rouge sang).
- Le toit montre ce qu'Elma raconte : Minuit n'arrive pas à prendre son ombre ; si Maël tombe, elle la donne.
- Mêmes voix. Lieux : `souple/etages.ts` ; monter un escalier : `Marches` dans `acteur.py`.

**À garder pour la suite :** montrer où ils vont avant d'y aller, et changer de lieu au moins toutes les 10 secondes environ.
- **Ouverture (Gabriel) :** le tout premier plan est la tour, en drone. On arrive de très loin, on passe du haut au bas, puis on remonte jusqu'à l'horloge d'Elma pour montrer que c'est immense. La question de Maël est dite par-dessus, puis on coupe sur la vitre frappée (scène `drone`).

## Version 3 (orchestrée)
Gabriel : « c'est trop long », « les musiques sont mal coupées, un peu trop fort parfois », « ça se coupe direct, on ne comprend rien, il faut que ça soit orchestré », et le premier plan « donne pas envie ».

- 1 min 31 au lieu de 2 min, 37 plans au lieu de 74, l'histoire dans l'ordre (plus de retour en arrière ni de carton).
- Premier plan refait : lune géante, tour gothique aux fenêtres d'or, avenues de lumière.
- Chaque lieu mène au suivant : ils passent la porte, courent à l'escalier, arrivent sur le pont ; Iris s'arrête, Maël sort par la porte du fond ; Plume entre par une porte.
- Retirés : la course de huit coups, trois des cinq coups devant la vitre, les répliques 03 et 04.
- Musique : six morceaux fondus, 3 dB plus bas.
