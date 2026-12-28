# Ouverture des vidéos : hook et caméra (consigne de Gabriel, 28 décembre 2026)

**Valable pour absolument toutes les prochaines vidéos, sans exception : Shorts, reels, longues, séries, combats, humour, comparaisons** (Gabriel, 28 déc. : « Cette recette de plan qui se rapproche pour absolument tout. Les reels et les shorts, enfin toutes les vidéos que tu vas faire. »). Elle remplace toute consigne plus ancienne qui demande d'ouvrir par « Dans cette ville… ».

## 1. Plus jamais « Dans cette ville… » ni « Dans ma ville… »
- Interdit dans le titre, la première phrase et le texte à l'écran (sous-titres, cartons, miniatures).
- Le même moule avec un autre lieu (« Dans ce cinéma… », « Dans cette école… ») est à éviter aussi : il donne la même ouverture à toutes les histoires.
- La règle du monde reste utile, mais elle arrive après le hook, et dite autrement : « Chez nous, … », « Ici, … », « Depuis ce jour-là, … ».

## 2. À la place : un hook très puissant, propre à l'histoire
- 12 mots au plus. La chose impossible est en train d'arriver à quelqu'un, et on sent ce qu'il risque.
- Écrire 5 premières phrases, garder la meilleure. Test : si la phrase pouvait ouvrir une autre histoire, elle est à refaire.
- Elle ne dévoile pas le retournement.
- L'image est impressionnante dès la 1re image, et se comprend sans le son.
- Exemples déjà écrits pour nos histoires : « Mes chaussures marchent toutes seules. Et moi, je suis dedans. », « Cette vague est arrêtée en l'air. Et c'est ma faute. »
- Dans une série, le rappel de l'objectif reste, mais il passe par une action ou une phrase à lui.

## 3. Caméra : le drone de course (essai validé par Gabriel le 28 décembre : « Excellent »)
Une première version, lente et droite, a été refusée (« Plus dynamique, le zoom »). La recette validée, en 8 à 9 secondes :

| Temps | Plan | Ce que fait la caméra |
|---|---|---|
| 0 à 2 s | tout le décor, vu de très haut, et la chose géante | elle fonce dès la 1re image, penchée, et plonge en courbe |
| 2 à 4 s | l'avenue, la vallée, le couloir… | elle file au ras des murs, tremble un peu, monte vers le danger |
| 4 à 6 s | la chose géante, de près | elle remonte d'un coup en s'inclinant dans le virage |
| 6 à 8,6 s | le héros | elle fond sur lui en 1,2 s, puis continue d'avancer doucement |

1. Chaque plan est plus près que le précédent ; on ne freine jamais aux coupes, chaque plan reprend la vitesse et la direction du précédent.
2. Trajets en courbe (jamais une ligne droite), roulis de 10 à 25° dans les virages, objectif de 58 à 88° qui s'ouvre avec la vitesse et se resserre à l'arrivée.
3. Flou de vitesse : 6 sous-images par image, un peu plus d'un demi-temps de pose.
4. Son : un souffle d'air par virage et par façade frôlée, un grave à l'arrivée. Sous chaque mot, bruits et musique baissent (la moyenne sur tout le film ne montre pas une voix couverte : mesurer mot par mot).
5. La caméra ne traverse rien. À l'arrivée, les personnages sont entiers et l'image ne se fige pas.
6. Sans ville : même recette avec le lieu de l'histoire (le stade, l'école, la forêt, la maison vue du ciel, puis la fenêtre, puis la pièce). Dans un combat : du ciel vers l'arène, puis droit sur le premier coup. Dans une comparaison : de très loin vers le premier personnage ou objet.
7. Ensuite, la règle de cadrage habituelle reprend : personnages entiers, plans moyens par défaut, gros plans 1 sur 4 au plus. À chaque nouveau lieu important, on peut refaire une approche courte (1 à 2 s).

Modèle : les quatre premiers plans de `video/mer/plans.ts` (`bez`, `roulis`, `flou: 6`), la rubrique « le drone » de `scripts/mer/son.py`.

## Contrôle avant de livrer
- Chercher « dans cette ville » et « dans ma ville » dans le titre, la première phrase, les sous-titres, les miniatures et le texte de publication.
- Sortir une planche des 10 premières secondes, une image par demi-seconde : on doit voir la caméra se rapprocher vite. Repère : écart moyen d'une image à la suivante de 11 à 16 sur 255 (image réduite en 54 × 96, gris) ; la version refusée était à 3 à 6.

## Ce qui est concerné dans les vidéos à venir (relevé du 28 décembre 2026)
| Vidéo | Premières phrases | Reste à changer à la reprise |
|---|---|---|
| Lot 52 | déjà de vrais hooks | titre de la règle n°37 et une réplique (140 caractères) ; ouverture en drone |
| Lot 53 | déjà de vrais hooks | titre de la règle n°38 et une réplique (99 caractères) ; ouverture en drone |
| Lot 54 | « … dans cette maternité… », « Dans ce cinéma… » : même moule | deux hooks à écrire |
| Longues L2 à L6 | déjà de vrais hooks | titres de Bakoutoubo, masques, objets trouvés et statue ; ouverture en drone |
| Le Dernier Prénom | les 4 épisodes ouvrent par « Dans cette ville… » | 4 répliques à redire (292 caractères) ; ouverture en drone |

Premier exemple : l'ouverture du film de la mer, version 6.
