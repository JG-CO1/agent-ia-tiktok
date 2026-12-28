# Relève (28 décembre 2026)

À lire en premier dans une session neuve. Branche de travail : `claude/gifted-mendel-tvisys` (elle n'a pas d'ancêtre commun avec `main` : lire les fichiers de `main` avec `git show origin/main:<chemin>`, ne pas fusionner). Répondre en français. **Ne rien publier sans l'accord de Gabriel.**

## Où on en est
| Travail | État |
|---|---|
| Film « la mer » (Short 3D, 2 min 32) | Version 4 validée (« Parfait »). Version 5 : seule l'ouverture change (nouveau hook, caméra en drone). Jugée trop molle (« plus dynamique, le zoom »). Un extrait de 13 s de la nouvelle ouverture, en drone de course, est envoyé : **avis attendu**. S'il dit oui : redessiner les images 0 à 257 (déjà faites si le conteneur est encore là), recoller en `_V6`. Pas publiée |
| Style des combats | Essai v3 validé (« Parfait le combat ! ») : aura, rapide, jambes vivantes, drops sur les coups, décor qui casse, rien au-dessus des têtes. Modèle pour toutes les vidéos longues de combat |
| « Le Dernier Prénom » | Arrêté depuis le 27 décembre, **attendre son feu vert**. Scénario et 75 fichiers de voix prêts |
| Shorts | Livrés jusqu'au 8 janvier (lot 51). Lots 52 à 54 en pause jusqu'après le 3 janvier |
| « Niveau 99 » | Fini, ne plus y toucher |

## Nouvelle vidéo : l'ordre à suivre
1. Proposer l'idée, 5 accroches, le texte et 3 ou 4 images. **S'arrêter et attendre son accord.**
2. Ensuite seulement : la voix, puis le rendu complet, les contrôles, l'envoi.
3. Ne pas refaire ce qui est validé. Garder tous les contrôles.

## Consignes en vigueur
- **Ouverture** (`docs/OUVERTURE-HOOK-ET-CAMERA.md`), pour absolument toutes les vidéos : plus de « Dans cette ville… » ni « Dans ma ville… » ; un hook propre à l'histoire ; caméra « drone de course » (validée : « Excellent »).
- **Voix** : Hugo, la voix par défaut de `config/chaine.json`. Jamais aiguë. Aucun achat de crédits.
- **Son** : deux versions de chaque Short, avec musique et `_SANS_MUSIQUE` ; la voix 10 dB au-dessus de la musique ; crêtes à -3 dBFS au plus.
- **Images** : personnages entiers, gros plans 1 sur 4 au plus ; fichiers sous 100 Mo ; 3 éclairs par seconde au plus.
- **Histoires et combats** : `git show origin/main:docs/REGLES-SCENARIO-COMBATS.md`, `docs/ORDRES-REEL-23-DEC.md`, skill `combat-anime`.
- La funk des combats ne va jamais seule dans le dépôt (il est public). Si elle manque, la redemander à Gabriel.

## Fichiers utiles
- Format « monde impossible » : `docs/MONDE-IMPOSSIBLE.md` (commandes comprises), skill `recette-mondes-impossibles` (mise à jour envoyée à Gabriel, à enregistrer sur son compte ; sinon elle dit encore « Dans cette ville… » : suivre les guides du dépôt), moteur `video/mer/`, scripts `scripts/mer/`.
- Film de la mer : `histoires/monde-mer/` (texte, minutage), `histoires/voix/monde-mer/` (voix : à recopier dans le dossier donné à `eleven.ts`, rien n'est alors refacturé).
- « Le Dernier Prénom » : `docs/DERNIER-PRENOM-SCENARIO.md`, `histoires/recits/longue-prenom.json`, `histoires/voix/longue-prenom/`.
- Plan des lots : `output/plan-5-jours.md`.
- **Pas dans le dépôt** : les vidéos du film de la mer (envoyées dans la conversation) et leurs images. Tout redessiner prend environ 45 minutes.

## Ce qui reste, dans l'ordre
1. L'avis de Gabriel sur l'extrait « drone de course », puis le film complet (version 6). S'il veut la publier : 2 miniatures, titre, description, puis son accord.
2. « Le Dernier Prénom », s'il donne son feu vert : épisode 1 d'abord, combat contre Minuit dans le style v3, et les 4 premières phrases à récrire (plus de « Dans cette ville… »).
3. Après le 3 janvier : lots 52, 53 et 54, avec la nouvelle ouverture.
4. À lui demander : 9 titres des Shorts déjà livrés pour le 3 au 8 janvier contiennent encore « Dans ma ville… ».
