# Studio « Histoires » — second compte TikTok (@tryhowww)

> **Ouverture : plus de « Dans cette ville… » / « Dans ma ville… ». Hook propre à l'histoire, caméra très large puis de plus en plus près, comme un drone** (consigne de Gabriel, 28 déc. 2026 : `docs/OUVERTURE-HOOK-ET-CAMERA.md`). Elle prime sur ce qui suit.

Statut : conception (20/11/2026). Compte séparé de Studio Fantôme (Ecto / Claude) : autre public, autre pipeline.

## Ce qui marche (exemples fournis par le propriétaire, vérifiés le 20/11/2026)
- Mini-histoires **à concept fort**, en français, ~2 min, voix off + petits personnages simples dans un décor simple.
- Accroche = une règle étrange posée en une phrase : « Et si tout était 10 000x moins cher sauf pour toi », « Dans cette ville, les morts ont droit à un dernier mot à leur enterrement… ».
- **Séries à épisodes** (« Épisode 2 ») : les gens reviennent pour la suite → chaque épisode finit sur une question ouverte.
- Titre en gros cadre blanc en haut, sous-titres courts, image au centre.
- Les exemples utilisent soit des bonshommes 2D plats, soit des personnages type Roblox.

## Règles propres
1. **Scripts 100 % originaux.** On reprend le principe (concept + montée + chute), jamais l'histoire, les répliques ni les personnages d'un autre créateur.
2. **Pas de personnages ni d'éléments d'une marque** (Roblox, jeux, dessins animés…) : personnages inventés par nous, identiques d'une vidéo à l'autre.
3. Chaque vidéo est marquée « contenu généré par IA » (voix et images synthétiques).
4. Une histoire = un concept simple en une phrase, 3 personnages maximum, 1 retournement, 1 fin ouverte.
5. Durée visée : 60 à 90 s (assez longue pour le programme de rémunération, assez courte pour la rétention).
6. Pas de contenu choquant, haineux, sexuel, ni de personne réelle identifiable.

## Structure d'un épisode
1. 0-3 s : la règle étrange (phrase d'accroche, affichée en titre).
2. Mise en place : qui, où, ce que la règle change.
3. Escalade : la règle crée un problème concret.
4. Retournement.
5. Fin ouverte + « Épisode N+1 ».

## Idées de séries originales (à développer)
- « Dans cette ville, on paie ses dettes avec ses souvenirs. »
- « Dans cette école, ce sont les élèves qui notent les profs — et ils ont tous 20/20 sauf un. »
- « Et si chaque mensonge te rendait un peu plus petit ? »
- « Dans cet immeuble, l'étage 13 apparaît seulement la nuit. »
- « Et si tout le monde entendait tes pensées, sauf toi ? »

## Production (prévu)
Remotion (déjà dans le dépôt) pour les scènes 2D, ElevenLabs pour la voix, sous-titres mot à mot, contrôle qualité, publication en brouillon TikTok jusqu'à l'audit. Higgsfield seulement pour des décors si utile.

## Exemples supplémentaires analysés (20/11/2026, compteurs vus ce jour)
| Vidéo | Durée | Likes | Format |
|---|---|---|---|
| « Et si tout était 10 000x moins cher sauf pour toi » (ép. 2) | 2 min 22 | 24,2 k | bonshommes 2D plats, série, FR |
| « Dans cette ville, les morts ont droit à un dernier mot… » | 2 min 14 | 28,1 k | personnages type Roblox, FR |
| « When you study 7 h and your mom sees 6 s » | 19 s | **456,8 k** (33,3 k enregistrements, 32,3 k partages) | bonhomme blanc, scène unique, compteurs à l'écran, bulles de texte, EN |
| « Dans cette ville, personne n'est à fond, sauf moi » | 1 min 29 | 5,6 k | type Roblox, FR |

Enseignement : le micro-sketch **relatable** de 15-25 s (une situation que tout le monde reconnaît, une chute, des compteurs animés) dépasse de loin les longues histoires — et il est 5 à 10 fois moins cher à produire. Plan : **deux formats**.
- Format A « Sketch » (15-25 s, 2/jour) : situation universelle en français (école, parents, téléphone, argent, sommeil…), compteurs/bulles à l'écran, chute en dernière seconde, scène unique.
- Format B « Série » (60-90 s, 1/jour) : « Dans cette ville… » / « Et si… », épisodes numérotés.

## Styles de référence fournis le 20/11/2026 (à approcher au plus près, scénarios 100 % originaux)
| Réf. | Compteurs vus | Style à retenir |
|---|---|---|
| « Nuit 7 » (horreur, 2 min 44) | 196,2 k likes | bonhomme noir, chambre de nuit très sombre, horloge « NUIT 7 · CHAMBRE 03:00:04 », sous-titres blancs condensés, série par nuits |
| « Discipline » (1 min 05, DE) | 69,3 k | noir et blanc, 3 bonshommes blancs étiquetés (TALENT / MOTIVATION / DISCIPLINE), comparaison jour après jour, un seul accent rouge |
| « La dernière journée » (FR) | 575,6 k, 131 k partages | bonhomme à grosse tête avec casquette, contours épais, décor détaillé, récit à la 1re personne, émotion |
| « Strict Parents / Chill Parents » (15 s, EN) | **1,6 M**, 105 k enregistrements | écran coupé en deux, même scène, deux comportements, horloge au milieu, sans voix |

Formats à faire tourner : (1) récit « Dans cette ville… », (2) comparaison écran coupé A/B 15-20 s, (3) comparaison à 3 personnages étiquetés ~60 s, (4) série horreur « Nuit N », (5) sketch relatable à compteurs.
On reprend : cadrage, rythme, type de décor, typographie, place des compteurs. On ne reprend pas : le personnage précis d'une chaîne, son logo, ses textes, sa voix, ses histoires.

## Formats « Cadre » et « Duel » (ajoutés le 20/11/2026, d'après deux vidéos envoyées par le propriétaire)
- **Cadre** (réf. HORS CADRE, « Pourquoi X, 81 ans… ») : dessin 2D chaleureux, gros contours bruns, grosses têtes ; **un seul mot géant à la fois** (blanc, contour noir) ; mystère « Pourquoi X… ? » puis retournement émotionnel. Fichier : `video/histoire/Cadre.tsx`, récit `"format": "cadre"`.
- **Duel** (réf. LUMEN, « Obsession went blue, Ego saw red ») : fond noir, bonshommes blancs sur socles, une bougie chacune = une force (Motivation, Talent…), compteur « JOUR N » rouge, « flammes allumées », la dernière flamme (bleue) gagne. Fichier : `video/histoire/Duel.tsx`, récit `"format": "duel"`.
- Mêmes règles : scripts 100 % originaux (autre métaphore, autres personnages que les références).

## Format « Ville » — série « In This Town » (ajouté le 26/11/2026)
- Concept repris : dans cette ville tout le monde sort faire la fête sauf le narrateur, qui s'entraîne au basket ; gimmick sonore **HUSS** (jamais traduit, affiché « HUSS! ») calé sur les rebonds du ballon.
- Rendu : fausse capture de jeu en blocs (aplats, aucune lumière réelle) par Remotion + Three.js, **100 % local** (aucun générateur vidéo externe, aucun échantillon sonore externe : bruitages et musique synthétisés par `src/audio/synth-ville.ts`).
- Personnages **inventés** (aucun élément d'une marque de jeu), texte **original**. Mode d'emploi, structure modulaire et fiche de référence : `histoires/huss/`.
- Moteur : `video/histoire/blocs/ville/` (ville, joueur, ballon, foule : réutilisables) ; ce qui change d'une vidéo à l'autre vit dans `ville/episodes/<nom>/`.
- Contrôles : `npx tsx scripts/verifier-ville.ts <id>` (ballon, pieds, caméra, panier, HUSS) puis planches contact à regarder avant tout rendu final.

## Chaînes cibles
- TikTok : @tryhowww. YouTube : **histoire-roblox** (config/chaines-histoires.json).
- Garde-fou : le workflow `publication-videos` lit la chaîne liée au jeton YouTube (API) et refuse de publier si ce n’est pas histoire-roblox. Vérification sans publier : `videos/publication/demande.json` = `{"action": "verifier"}` → résultat dans `videos/statuts/_chaine.json`.
- Le jeton se renouvelle avec `npm run fm -- auth youtube` (compte Google propriétaire de la chaîne histoire-roblox, puis `fm secrets-github` ; aucune clé ne passe par la conversation).
