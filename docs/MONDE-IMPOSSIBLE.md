# Vidéos « monde impossible » : mode d'emploi

Première vidéo test : « Dans cette ville, la mer est au-dessus de nos têtes » (demande de Gabriel du 27 déc. 2026). À juger avec lui avant
toute publication.

## Ce que Gabriel a demandé
- La recette est dans la skill `recette-mondes-impossibles`. On reprend une méthode, jamais une histoire, un personnage ou une image.
- Voix du narrateur : les voix ElevenLabs habituelles de la chaîne. La voix d'enfant accélérée a été essayée puis refusée par Gabriel. Environ 2 minutes. Pas de « Abonne-toi » appuyé.
- Avec cette voix rapide, il faut environ 500 mots pour tenir 2 minutes.

## La fabrique
| Étape | Commande |
|---|---|
| Texte | `histoires/monde-mer/texte.json` : `[id, "m" (Marin) ou "p" (papa), phrase]` |
| Dater les mots de la prise | `python scripts/mer/ecoute.py date <modèle> <prise.wav> <mots.json>` |
| Dire chaque phrase (voix locale, gratuite) | `python scripts/mer/dire.py <modèle> <réf.wav> "<texte de la réf>" <dossier> [graine]` |
| Dater les mots de la prise | `python scripts/mer/ecoute.py date <modèle> <prise.wav> <mots.json>` |
| Voix aiguë et rapide, minutage | `python3 scripts/mer/voix.py <prise.wav> <mots.json> <vitesse> <demi-tons> <dossier de travail>` |
| Vérifier qu'on comprend tout | `python scripts/mer/ecoute.py juge <modèle> histoires/sorties/monde-mer/voix.wav` |
| Voir des images | `npx tsx scripts/mer/rendre.ts images <dossier> <échelle> <n,n,…>` |
| Dessiner une tranche (la borne `à` est exclue) | `npx tsx scripts/mer/rendre.ts plage <NNNN.mp4> 1 <de> <à>` |
| Recoller, encoder, poser les deux sons, contrôler | `python3 scripts/mer/assembler.py <dossier des tranches> <nombre d'images>` |
| Bande son (avec et sans musique) | `python3 scripts/mer/son.py` |

Le moteur est dans `video/mer/` : `glsl.ts` (matières, mer, lumière), `monde.ts` (la ville), `persos.ts` et `jeu.ts` (personnages, foule, poissons),
`plans.ts` (les plans, accrochés aux mots de la voix : si la voix change, l'image suit).

## Loi du monde
La mer est le plafond, à 95 m. Tout ce qui vient de la mer y remonte : gouttes, poissons, larmes de Marin.

## Réglages du premier test (27 décembre 2026)
- Voix : 37 phrases dites une par une avec la même voix de référence, puis vitesse × 1,75 et un peu moins aigu que la bande accélérée (-1,5 demi-ton).
  Résultat : 533 mots en 2 min 05, hauteur médiane 367 Hz, 92 % des mots reconnus par l'écoute automatique (93 % à vitesse normale).
- **Retour de Gabriel sur ce premier test : vitesse gardée (« ça rajoute un truc »), mais voix « beaucoup trop aiguë, insupportable limite ».**
  Version 2 : même vitesse (× 1,75), hauteur ramenée à celle d'un vrai enfant, 252 Hz de médiane (`voix.py … 1.75 -8.04`). Le minutage ne change pas : seul le son est refait.
- **Retour sur la version 2 : la voix d'enfant accélérée reste « énervante, irritante ». Décision du 28 décembre : on revient aux voix d'avant, les narrateurs ElevenLabs des Shorts.**
  Prévu pour ce film : « Jeunot » (jeune homme, déjà narrateur du phare), sans effet « x2 », avec « j'avais neuf ans » au lieu de « j'ai neuf ans ».
  Le texte fait 2 840 signes, donc environ 2 840 crédits pour une prise ; solde du 28 décembre : 1 crédit, remise à zéro le 14 janvier 2027 à 18 h 08 UTC.
  Avec la vraie voix : `voix.py` (vitesse proche de 1), nouveau minutage, puis tout le rendu à refaire.
- Voix locale pour l'essai seulement : une vidéo publiable passe par ElevenLabs (règle du dépôt), avec le même traitement `voix.py`.
- Musique 11 dB sous la voix ; crêtes sous -3 dBFS.
