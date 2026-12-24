# Rapport de production — lot 40 (24 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 24 → **25** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°25 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_mur/VIDEO_A_MUR_BALLON.mp4` | `output/video_B_regle_25/VIDEO_B_REGLE_25.mp4` | `output/video_C_objets/VIDEO_C_OBJETS.mp4` |
| Titre | Derrière ce mur, y'a personne… et quelqu'un me renvoie mon ballon (65/100) | Dans ma ville, il est interdit de ramasser un coquillage… Règle n°25 (68/100) | Dans ma ville, les objets parlent… et les miens, ils ont la rage 😂 (66/100) |
| Durée réelle | 78,9 s (2367 images) | 77,1 s (2312 images) | 64,1 s (1923 images) |
| Mots dits | 179 (2 voix) | 196 (3 voix) | 145 (7 voix) |
| Plans | 39 | 34 | 35 |
| Question finale | Et toi, tu les connais, tes voisins ? | Et toi, tu lui demanderais d'te ramener qui, à la mer ? | Et toi, il t'dirait quoi, ton frigo ? |
| Hashtags | #Shorts #Storytime #Foot #Voisins #Amitie #Emotion | #Shorts #Regle25 #InThisTown #Mer #Mamie #Emotion | #Shorts #Humour #Frigo #Maison #Drole #Wesh |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −17,1 LUFS, crête −1,8 dBFS | −16,6 LUFS, crête −3,5 dBFS | −16,9 LUFS, crête −3,2 dBFS |
| Physique 3D | mur-ballon (mur) : 2367 images, 0 grave(s), 3 moyenne(s), 1 légère(s) | regle-mer (maree) : 2312 images, 0 grave(s), 0 moyenne(s), 3 légère(s) | humour-objets (objets) : 1923 images, 0 grave(s), 3 moyenne(s), 0 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : la question finale se coupait sur trois lignes, le « ? » tout seul : elle tient maintenant sur deux lignes équilibrées (3,5 dernières secondes recalculées, le reste et le son inchangés)
- **A, corrigé** : les 39 plans ont été relus sur quatre planches : le ballon qui revient de derrière le mur, la rustine, les traces de roues dans l'herbe et le mur qui explose se comprennent sans le son
- **A, corrigé** : les quatre changements brusques signalés ont été regardés image par image : le ballon qui se dégonfle, un réverbère qui baisse, la photo de 1968 qui prend ses couleurs et le mur qui explose
- **A, accepté** : à 67,9 s, au moment de l'impact, la peinture du but et le score disparaissent du mur en une image, juste avant que les briques s'envolent
- **A, accepté** : un seul gros plan, sur le visage d'Adam (62,6 s)
- **A, accepté** : trois contacts moyens et un léger relevés par le détecteur de physique, aucun grave
- **B, corrigé** : la question finale s'affichait trop petite : elle est maintenant en grandes lettres, sur trois lignes équilibrées (4,6 dernières secondes recalculées, le reste et le son inchangés)
- **B, corrigé** : les 34 plans ont été relus sur trois planches : la mer qui sonne à la porte, la goutte qui reste, la bouteille et la lettre, la mer qui s'écarte et la grand-mère dans son fauteuil se comprennent sans le son
- **B, corrigé** : aucun changement brusque signalé ; les 33 coupes prévues sont toutes retrouvées
- **B, accepté** : dans le plan de la lettre (44,6 s), Lila n'est montrée que par ses mains, exprès : la lettre remplit le cadre
- **B, accepté** : trois contacts légers relevés par le détecteur de physique, aucun moyen ni grave
- **C, corrigé** : les 35 plans ont été relus sur quatre planches : le frigo qui claque des dents, la chaussette veuve, le réveil épuisé, la réunion « Sujet : ELLE » et le toboggan de glace se comprennent sans le son
- **C, corrigé** : les trois changements brusques signalés ont été regardés image par image : la lampe qui s'allume sur la réunion (36,0 s) et la porte du frigo qui explose (55,3 s), tous voulus
- **C, accepté** : un plan de 1,2 seconde (59,3 s) coupe un peu l'héroïne à gauche et le frigo à droite, aucun visage caché
- **C, accepté** : un voile blanc de givre couvre l'image pendant trois images au moment de l'explosion, exprès
- **C, accepté** : trois contacts moyens relevés par le détecteur de physique, aucun grave
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
