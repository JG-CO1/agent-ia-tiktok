# Rapport de production — lot 34 (22 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts et TikTok, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ;
- montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; dans chaque vidéo, chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation (37 sons pour A, 42 pour B, 35 pour C) ;
- musique de marque originale : version mélancolique pour A et B, version rapide pour C, au gain 0,30, toujours sous les voix.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe. Aucun logo ni élément de Roblox, FiveM ou GTA. Personnages et décors originaux. Rien n'a été publié en ligne.

Compteur de règles : 18 → **19** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion (phare) | B — règle n°19 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_phare/VIDEO_A_PHARE_DIX_SECONDES.mp4` | `output/video_B_regle_19/VIDEO_B_REGLE_19.mp4` | `output/video_C_phrases/VIDEO_C_PHRASES.mp4` |
| Titre | Dans ce phare, la lumière s'éteint dix secondes chaque nuit… interdit de demander pourquoi (90/100) | Règle n°19 de la ville : interdit d'allumer une lampe… ici, seuls les rires éclairent (85/100) | Dans ma ville, personne ne finit jamais ses phrases… sauf moi 😂 (63/100) |
| Durée réelle | 85,5 s (2566 images) | 85,9 s (2577 images) | 88,0 s (2640 images) |
| Mots dits | 233 (narrateur à la 1re personne, 2 voix) | 235 (narratrice à la 1re personne, 2 voix) | 198 (dialogues, 4 voix) |
| Personnages | Malo, 13 ans, et sa tante Rose, gardienne du phare | Nina, 13 ans, et son petit frère Tom, 6 ans | Margot (héroïne), Gontran, Huguette, Steeve |
| Plans | 49 | 47 | 53 |
| Twist / chute | le phare s'éteint pour que Malo voie, de l'autre côté de la baie, les signaux de Yanis | la petite lumière sous le plancher, c'est Tom qui se force à rire chaque nuit | chaque phrase finie fait disparaître un bâtiment : c'est Margot qui a vidé la ville, en finissant les siennes |
| Question finale | Et toi, à qui tu enverrais trois éclairs ? | Et toi, qui rallume la lumière chez toi ? | Et toi, la phrase que tu ne finis jamais, c'est… |
| Hashtags | #Shorts #Storytime #MeilleurAmi #Phare #Amitie #InThisTown | #Shorts #Regle19 #InThisTown #Storytime #PetitFrere #Famille | #Shorts #Humour #Sketch #Absurde #Phrase #SaufMoi |
| Miniature (une seule, 1080×1920) | « ÉTEINS TOUT ! » | « QUI RIT ENCORE ? » | « FINIS TA PHRASE ! » |

Alternance des voix : A narrateur, B narratrice, C héroïne (le lot 33 était inversé).

## Contrôles réels (sur les MP4 livrés)

Détail dans le `controles.md` de chaque dossier : nombre d'images, décodage complet, images noires ou figées, silences, volume, synchronisation des voix, coupes, images-flash, et une image regardée pour chaque plan.
Volume : A −16,4 LUFS, B −16,5 LUFS, C −16,8 LUFS ; crêtes entre −3,2 et −4,3 dBFS.

## Problèmes rencontrés et corrections

- **A, bras isolé** : à « Dix pour lui » (79 s), le bras de Rose dépassait seul au bord de l'image. Passage rendu de nouveau et recollé.
- **C, images-flash** : quatre images isolées montraient la pose du plan voisin (17, 35, 54,2 et 55 s). Chacune est remplacée par sa voisine du même plan ; le reste et le son sont inchangés.
- **B** : aucune retouche après le rendu.

## Limites connues (acceptées)

- A : un reflet doré assez vif sur l'épaule de Malo dans la lanterne (20–23 s).
- B : une tache très claire sur le bas du pyjama de Nina (33–36 s) ; le sous-titre passe sur le mot « BLAGUES » du livre (51–54 s) ; la question écrite de la dernière seconde couvre les pieds de la famille et presque tout le corps de Tom.
- C : la bulle qui tombe passe moins d'une demi-seconde devant le visage de Margot (83 s) ; Huguette et Steeve coupés au bord du cadre sur quelques plans de groupe ; 198 mots, car la limite de 90 s passe avant le minimum de mots en humour.
- Le mixage n'a pas été écouté par une personne : seules des mesures ont été faites.
