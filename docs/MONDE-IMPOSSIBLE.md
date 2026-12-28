# Vidéos « monde impossible » : mode d'emploi

Première vidéo test : « Dans cette ville, la mer est au-dessus de nos têtes » (demande de Gabriel du 27 déc. 2026). À juger avec lui avant
toute publication.

## Ce que Gabriel a demandé
- La recette est dans la skill `recette-mondes-impossibles`. On reprend une méthode, jamais une histoire, un personnage ou une image.
- Voix du narrateur : Hugo, la voix ElevenLabs de la chaîne (`config/chaine.json`). La voix d'enfant accélérée a été essayée puis refusée par Gabriel. Environ 2 minutes. Pas de « Abonne-toi » appuyé.
- Avec les voix habituelles, 420 à 490 mots tiennent en 2 min 10 à 2 min 30.

- **Plus d'accroche « Dans cette ville… » / « Dans ma ville… »** : un hook puissant propre à chaque histoire, et une caméra qui part de très loin puis se rapproche comme un drone (consigne de Gabriel, 28 déc. 2026 : `docs/OUVERTURE-HOOK-ET-CAMERA.md`).
- Film de la mer, version 6 (la bonne) : ouverture en drone de course, avec l'accord de Gabriel ; tout le reste est celui de la version 4 validée.

## L'ordre de fabrication (consigne de Gabriel, 28 déc. 2026 : dépenser moins, sans perdre en qualité)
1. Faire valider **l'idée, l'accroche, le texte et 3 ou 4 images** (`rendre.ts images`, quelques secondes chacune). Rien d'autre avant son accord.
2. Seulement ensuite : la voix, puis le rendu complet.
3. Ne pas refaire ce qui est validé : la voix est gardée bloc par bloc, l'image plan par plan. Les contrôles restent tous.

## La fabrique
| Étape | Commande |
|---|---|
| Texte | `histoires/monde-mer/texte.json` : `[id, "m" (Marin) ou "p" (papa), phrase]` |
| La prise ElevenLabs, mots datés | `npx tsx scripts/mer/eleven.ts <dossier>` |
| Voix à la bonne vitesse, minutage | `python3 scripts/mer/voix.py <dossier>/prise.wav <dossier>/mots.json 1.12 naturelle <dossier de travail>` |
| Refaire un seul passage : à partir de `<phrase>`, le film garde ses images, décalées d'un nombre entier d'images | la même commande, avec `<minutage d'avant> <phrase>` à la fin |
| Dire chaque phrase (voix locale, essai seulement) | `python scripts/mer/dire.py <modèle> <réf.wav> "<texte de la réf>" <dossier> [graine]` |
| Dater les mots de la prise | `python scripts/mer/ecoute.py date <modèle> <prise.wav> <mots.json>` |
| (essai abandonné) voix aiguë et rapide | `python3 scripts/mer/voix.py <prise.wav> <mots.json> <vitesse> <demi-tons> <dossier de travail>` |
| Caler la bouche sur la voix, puis contrôler | `python3 scripts/bouche.py histoires/sorties/monde-mer/voix.wav histoires/monde-mer/minutage.json`, puis avec `juge` à la fin (pas pour le film de la mer : il est validé tel quel) |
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
- **Version 3 (28 décembre) refusée : « la voix est nulle, prends celle qu'on utilise avant ».** Marin était dit par « Jeunot », peu utilisé, et poussé en vitesse.
- **Version 4 (28 décembre) : Hugo, LA voix de la chaîne** (`config/chaine.json`, 114 histoires), avec ses réglages habituels, sans les changer. Papa = Raphaël, comme dans la longue « Interdit de tourner le dos à la mer ».
  `eleven.ts`, puis `voix.py … 1.12 naturelle` et le même traitement du son que les Shorts. 489 mots, 201 mots par minute, 2 min 29. Une prise complète coûte environ 2 700 crédits.
  Gabriel a confirmé cette voix le 28 décembre (« Oui c'est Hugo ») : elle sert pour les prochains Shorts « monde impossible ».
  **Film version 4 validé par Gabriel le 28 décembre (« Parfait ») : c'est le modèle à suivre** (voix, rythme, image, son), sauf l'ouverture, changée le même jour pour les vidéos suivantes. Pas encore d'accord pour la mise en ligne.
  Quand la voix change, la foule bouge autrement dans chaque plan : relancer le contrôle des sauts (un passant proche disparaissait à 18 s, il contourne maintenant la caméra).
- Musique 11 dB sous la voix ; crêtes sous -3 dBFS.
