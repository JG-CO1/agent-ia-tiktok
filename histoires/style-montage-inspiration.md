# Style de montage « ville à règle » — recette réutilisable

Source : consigne de Gabriel du 13/12/2026 (lot 24). Il a partagé deux Shorts TikTok qui marchent (148 k et 106 k vues)
et demande : « Fais la même vidéo pour demain » et « inspire-toi de ce style de montage ».

**Ce qu'on reprend :** la RECETTE de montage, c'est-à-dire le rythme, l'habillage et la structure.
**Ce qu'on ne reprend jamais :**
- le concept, les noms, les personnages ou les gags des vidéos de référence (pas de « Villebloc », « Iduna », « Bernard », « waaa dakor ») ;
- les figurines de type LEGO : nos personnages sont nos blocs originaux (`video/histoire/blocs/avatar.tsx`) ;
- un logo, une police ou une musique d'une marque.

Chaque vidéo garde un concept, une ville, des noms et des gags 100 % originaux.

## La recette (observée sur les deux références)

| # | Élément | Ce qu'il faut à l'écran |
|---|---|---|
| a | **Bandeau d'accroche** | Bandeau rouge et blanc en tête : « DANS CETTE VILLE… [règle] », le mot-clé en rouge. Il est dit dès la 1re seconde. |
| b | **Panneau de règle + maire** | Panneau « UNE SEULE RÈGLE : … » signé par le maire. Le maire porte une écharpe tricolore, derrière un pupitre « MAIRIE ». Plan fixe, puis zoom. |
| c | **Pastille de lieu** | En haut à gauche, tout le long : nom de la ville et un sous-titre court. |
| d | **Compteur de jours** | Autocollant calendrier (« JOUR 1 », « JOUR 2 »…) qui rythme l'escalade du gag. |
| e | **Sous-titres** | Énormes, 1 à 3 mots, jaune à contour noir épais. Le mot-clé change de couleur. Ils apparaissent mot par mot, calés sur la voix, centrés vers 70 % de la hauteur. |
| f | **Rythme d'image** | Un nouveau plan toutes les 2 à 4 s, surtout des plans larges et moyens (voir la règle de cadrage ci-dessous), un zoom « punch » léger sur la chute de chaque phrase. Gros plan de visage seulement pour un gag. |
| g | **Effets de gag** | Pluie de billets ou de confettis ; animal mignon qui arrive au pire moment ; foule qui réagit en chœur ; silence juste avant la chute. |
| h | **Image** | Lumière chaude et douce, profondeur de champ, décors lisibles (mairie, boulangerie, librairie, rue pavée), couleurs franches. |
| i | **Narration** | Rapide, ton complice, phrases courtes ; une chute, puis une question finale pour faire commenter. |

## Règle de cadrage : DÉZOOMER (retour de Gabriel, 12/12/2026)

Retour de Gabriel sur nos vidéos : « le plan est trop serré, trop collé. Il faut DÉZOOMER pour de meilleures scènes et images. »
Cette règle s'applique à toutes les vidéos à partir de la VIDEO E du lot 24 : shorts A, B, C, D, E, humour et vidéos longues.

- **Caméra plus reculée.** On voit le décor de la ville en entier : rue, façades, mairie, ciel. Le lieu doit se reconnaître sur chaque plan.
- **Majorité de plans larges et moyens.**
  - Plan large : le décor entier, avec les personnages dedans.
  - Plan moyen : les personnages **en pied**, de la tête aux pieds, avec de l'air autour. Prévoir environ 15 % de marge au-dessus de la tête et sous les pieds.
- **Gros plans ponctuels.** Ils sont réservés à un gag précis (un cri, un bouton, une réaction) et ne dépassent pas environ 1 plan sur 6. Pas de personnage coupé aux genoux ou à la taille, sauf dans ce gros plan de gag.
- **Repères dans le moteur.**
  - Préférer `large()` et les plans moyens, avec un champ de 40 à 50° et une distance 1,5 à 2 fois celle de Bourg-les-Oui.
  - Garder `gros()` pour les gags.
  - Le zoom punch (f) reste léger et ne doit pas finir en gros plan.
- **Sous-titres lisibles.** Les sous-titres sont posés vers y ≈ 1344 sur 1920. Les pieds et le sol peuvent passer derrière, jamais un visage : garder les visages entre y ≈ 450 et 1150.
- **Rythme inchangé.** Un nouveau plan toutes les 2 à 4 s : on dézoome, mais on coupe toujours aussi souvent.
- **Contrôle avant livraison.** Sur la planche contact, vérifier que les personnages se voient en pied et que le décor se lit. Vérifier aussi qu'aucun aplat ou objet ne bouche la caméra. Sinon, recadrer et rendre à nouveau le fragment.

## Structure du sketch (60 à 90 s, 200 à 270 mots)

1. **0–3 s, accroche** : « Dans cette ville, il est interdit de… », avec le bandeau (a), et dans les secondes qui suivent le maire et son panneau (b).
2. **Jour 1 → Jour N, escalade** : le même gag revient à chaque jour (d) dans un décor différent, et il devient de plus en plus absurde. Un effet de gag (g) par jour au moins.
3. **Le héros pète un plomb** : l'animal mignon arrive au pire moment, puis le héros craque.
4. **Silence, puis chute** : la foule réagit en chœur ; le maire révèle le pourquoi de la règle.
5. **Twist final drôle**, jamais triste : personne ne meurt, personne n'est humilié pour de vrai.
6. **Question finale** à l'écran et dans la voix, qui reste la dernière phrase.

## Mise en œuvre dans notre moteur (local : Remotion + Three.js + FFmpeg)

Récit `histoires/recits/<id>.json`, format `blocs`, `rendu: "cinema"` (lumière chaude, profondeur de champ), `voix_multi: true`.
Le bloc `habillage` du récit active tout l'habillage 2D. Il est dessiné par `video/histoire/Habillage.tsx`, par-dessus l'image 3D :

```jsonc
"habillage": {
  "accroche": { "haut": "DANS CETTE VILLE…", "regle": "IL EST INTERDIT DE DIRE NON", "rouge": ["NON"], "jusqua": { "scene": 0, "mot": 99 } }, // (a)
  "lieu": { "nom": "BOURG-LES-OUI", "sous_titre": "ville officielle du oui" },                     // (c)
  "jours": [ { "label": "JOUR 1", "scene": 1, "mot": 0 }, { "label": "JOUR 2", "scene": 2, "mot": 0 } ], // (d)
  "sous_titres": "groupes",                                                                             // (e) 1 à 3 mots, jaunes
  "punch": true,                                                                                        // (f) zoom sur la chute de chaque phrase
  "effets": [ { "type": "billets", "scene": 3, "mot": 6, "duree": 2.5 }, { "type": "confettis", "scene": 4, "mot": 2 } ] // (g)
}
```

- (e) : mots normaux en jaune, `mots_rouges` en rouge, `mots_jaunes` en blanc. Ils restent ainsi pour que le mot-clé tranche toujours sur le jaune.
- (b), (g) et (h) se jouent dans le monde 3D de la mise en scène : panneau signé, pupitre, écharpe, animal, foule, décors.
- Le chœur de la foule passe par des répliques `fond: true` de plusieurs voix superposées (voir `scripts/voix-multi.ts`).
- (f) : le zoom punch est un vrai resserrement de la caméra (champ réduit sur 0,3 s), pas un recadrage 2D.
- Le silence avant la chute est une `pause_avant` longue (0,8 à 1,2 s) dans la réplique ; la musique s'y coupe.

## Garde-fous

- Ne jamais écrire « Studio Fantôme ».
- Aucun générateur vidéo externe, aucune musique commerciale, aucun logo de jeu ou de marque.
- Les compteurs `histoires/compteur-regles.txt` et `histoires/compteur-humour.txt` ne bougent qu'une fois la vidéo livrée, et seulement si la consigne le demande.
- Contrôle avant livraison :
  - planche contact regardée : cadrage dézoomé respecté (personnages en pied, décor lisible, gros plans rares) ;
  - silences mesurés (musique continue sous la voix) ;
  - sous-titres lisibles ;
  - aucune image noire ni figée ;
  - 60–90 s, 1080×1920, 30 i/s, H.264 + AAC.

## Vidéos produites avec cette recette

- Lot 24, VIDEO D : `videos/lot24/VIDEO_D_STYLE_VILLE/` (« Interdit de dire non », ville de Bourg-les-Oui).
- Lot 24, VIDEO E : `videos/lot24/VIDEO_E_HOMME_POIRE/` (« Dire POIRE est obligatoire », ville de Poirville). C'est la première vidéo tournée avec la règle de cadrage dézoomé.
