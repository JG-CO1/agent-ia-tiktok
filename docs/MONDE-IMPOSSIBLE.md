# Vidéos « monde impossible » : mode d'emploi

Première vidéo test : « Dans cette ville, la mer est au-dessus de nos têtes » (demande de Gabriel du 27 déc. 2026). À juger avec lui avant
toute publication.

## Ce que Gabriel a demandé
- La recette est dans la skill `recette-mondes-impossibles`. On reprend une méthode, jamais une histoire, un personnage ou une image.
- Voix du narrateur : très aiguë et accélérée (effet « x2 »), mais tout doit se comprendre. Environ 2 minutes. Pas de « Abonne-toi » appuyé.
- Avec cette voix rapide, il faut environ 500 mots pour tenir 2 minutes.

## La fabrique
| Étape | Commande |
|---|---|
| Texte | `histoires/monde-mer/texte.json` : `[id, "m" (Marin) ou "p" (papa), phrase]` |
| Dater les mots de la prise | `python scripts/mer/ecoute.py date <modèle> <prise.wav> <mots.json>` |
| Voix aiguë et rapide, minutage | `python3 scripts/mer/voix.py <prise.wav> <mots.json> <vitesse> <demi-tons> <dossier de travail>` |
| Vérifier qu'on comprend tout | `python scripts/mer/ecoute.py juge <modèle> histoires/sorties/monde-mer/voix.wav` |
| Voir des images | `npx tsx scripts/mer/rendre.ts images <dossier> <échelle> <n,n,…>` |
| Dessiner une tranche | `npx tsx scripts/mer/rendre.ts plage <sortie.mp4> 1 <de> <à>` |
| Bande son (avec et sans musique) | `python3 scripts/mer/son.py` |

Le moteur est dans `video/mer/` : `glsl.ts` (matières, mer, lumière), `monde.ts` (la ville), `persos.ts` et `jeu.ts` (personnages, foule, poissons),
`plans.ts` (les plans, accrochés aux mots de la voix : si la voix change, l'image suit).

## Loi du monde
La mer est le plafond, à 95 m. Tout ce qui vient de la mer y remonte : gouttes, poissons, larmes de Marin.
