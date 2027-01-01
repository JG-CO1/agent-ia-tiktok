# Ordres de Gabriel sur les images (1er janvier 2027, soir)

Après avoir vu les films 59 à 68 : les personnages sont bien, mais les plans sont nuls, les décors lisses, pâles et vides, sans animation.

1. **Refaire toutes les vidéos**, en gardant tous les dialogues et toutes les voix (budget voix épuisé : aucun crédit).
2. **Premier plan** : vue drone qui fonce vers une chose **immense**, qui intrigue (« pourquoi il y a ça ici ? »).
3. **Décors refaits** : matières, lumières, objets, foule, mouvement partout.
4. **Miniatures** : « !! », « ?! », flèches rouges, ronds rouges, image qui choque.

Référence de qualité : « La mer descendue du ciel » et « Le géant qui porte le ciel » (`output/video_S_mer`, `output/video_S_geant`).

## Ce que le moteur fait maintenant
- `moteur/grand.ts` : `megaville`, `vie` (voitures, foule), `enseigne`, `porteGeante`, `halo`, `rayon`, ambiances `NUITV` et `SOIRV`.
- Ambiance : `mouille` (sol qui reflète), `nuit` (fenêtres allumées), `cine` (contraste). Matières `m` : 7 façade, 8 papier peint, 9 pavés, 10 plafond.
- `zoom` et `groupe` filment de biais, tournent et floutent le fond. `{ droit: true }` garde la caméra exactement où on la pose (pour `zoom`).
- Modèle : `s060/plans.ts` (ouverture en trois plans, miniature).

À faire valider par Gabriel sur le film témoin n° 60 avant de refaire les autres.

## Retour de Gabriel sur le premier film témoin (n° 60, 1er janvier, 18 h 40)
Couleurs et vivacité : « beaucoup mieux ». **Pas assez immersif** : « on voit que des plans un peu de près de un personnage à chaque fois. Il faut qu'il y ait une mise en scène à chaque fois. »

Donc, pour chaque plan :
- **Une mise en scène**, pas un portrait : le lieu, l'action et les autres réagissent ensemble. Qui fait quoi, où, et qu'est-ce qui change pendant le plan ?
- **Trois profondeurs** : quelque chose au premier plan (épaule, rideau, clés, barreaux, passants), le sujet, et une vie derrière.
- **Le personnage seul de près, au plus 1 plan sur 5**, réservé aux émotions fortes. Le reste : plans larges, à deux, par-dessus l'épaule, à travers une fenêtre, vus du dessus, en coupe de maison, ombres géantes.
- **La caméra raconte** : elle suit, traverse, découvre, s'envole. Elle part d'un endroit et arrive ailleurs.
- **Une image folle par scène** : les clés qui s'envolent, le labyrinthe de portes, l'ombre immense.

## Soir, après le film 60 remis en scène
Gabriel : « Oui, fais les autres », puis : « Attends… plus Roblox que ça. Là, on n'est plus trop dans le Roblox. » Essai envoyé : style A (actuel), B (décor en blocs à tenons), C (décor et personnages en blocs). Réglage : variable `BLOC=0, 1 ou 2` au lancement de `rendre.mjs`. Aucun film à calculer avant son choix.

## Style D (relevé chez les autres, à la demande de Gabriel : « prends les mêmes styles de décor »)
Regardés le 1er janvier 2027, images fixes de YouTube : Tyler, Qubik, Story en blocs, Miko, Noxxy, Flupzzy. Ce qu'ils ont en commun : personnages en six blocs droits (torse large, bras et jambes aussi épais que la moitié du torse), visage dessiné à plat, décors de jouet en matières propres (planches, pavés, briques, herbe), lumière douce, couleurs claires ; pas de tenons visibles. On reprend la méthode, jamais leurs histoires, personnages ou images. Réglage : `BLOC=3`, par défaut dans `rendre.mjs`. Les bras sont épais : vérifier qu'ils ne cachent pas les visages (mains au visage : épaule à -1,15 au plus).

**Réponse de Gabriel (1er janvier, soir) : « Oui, style D partout ».** Tous les films 59 à 100 sont donc calculés avec `BLOC=3`, le 60 compris.
