# Rapport de production — lot 38 (26 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 22 → **23** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°23 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_cabine/VIDEO_A_CABINE_JUMEAU.mp4` | `output/video_B_regle_23/VIDEO_B_REGLE_23.mp4` | `output/video_C_compliments/VIDEO_C_COMPLIMENTS.mp4` |
| Titre | J'étais tout seul dans la cabine photo… et sur la photo, on était deux (70/100) | Dans ma ville, il est interdit de revendre un cadeau… Règle n°23 (64/100) | Dans ma ville, on paye tout en compliments… et j'suis trop nulle 😂 (66/100) |
| Durée réelle | 75,0 s (2251 images) | 75,3 s (2260 images) | 74,0 s (2219 images) |
| Mots dits | 190 (2 voix) | 204 (2 voix) | 166 (5 voix) |
| Plans | 32 | 32 | 32 |
| Question finale | Et toi, il habite où, celui qui t'manque le plus ? | Et toi, c'est quoi l'cadeau moche que t'as gardé ? | Et toi, c'est quoi l'plus beau compliment qu'on t'a fait ? |
| Hashtags | #Shorts #Storytime #Jumeaux #Frere #Famille #Emotion | #Shorts #Regle23 #InThisTown #Cadeau #Papa #Noel | #Shorts #Humour #Compliment #Boulangerie #Absurde #Drole |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,5 LUFS, crête −3,9 dBFS | −16,6 LUFS, crête −3,2 dBFS | −16,8 LUFS, crête −3,8 dBFS |
| Physique 3D | cabine-jumeau (cabine) : 2251 images, 0 grave(s), 1 moyenne(s), 0 légère(s) | regle-pull (pull) : 2260 images, 0 grave(s), 0 moyenne(s), 2 légère(s) | humour-compliments (compliments) : 2219 images, 0 grave(s), 1 moyenne(s), 2 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : les planches des 32 plans ont été relues : les deux frères, la bande de photos, les papiers « RE-TOUR-NE-TOI » et les parents restent lisibles
- **A, corrigé** : les changements brusques signalés ont été regardés image par image (15 instants) : ce sont des coupes franches ou les éclairs de l'appareil photo, sans image parasite
- **A, accepté** : ouverture : 49 % de l'image change entre 0,0 et 0,5 s, sous l'objectif de 55 % ; la bande de photos descend et Léo sursaute dès la première image, avec deux coupes avant 4 s
- **A, accepté** : un contact moyen relevé par le détecteur de physique, aucun grave
- **A, accepté** : sur cinq plans, une partie d'un corps sort du cadre (Léo à 1,6 s et 9,0 s, les jumeaux à 47,3 s pour les chaussures sous le rideau, la famille à 63,8 s et 66,5 s serrée dans la cabine)
- **A, accepté** : sur la photo de famille, les pompons des bonnets passent devant la bouche des parents pendant une seconde
- **B, corrigé** : ouverture refaite après le premier contrôle : 17 % de l'image seulement bougeait entre 0,0 et 0,5 s ; la caméra plonge maintenant vers Lou et le pull dès l'image 0, avec un souffle de vent à 0,0 s (les 57 premières images et le son ont été recalculés, le reste est inchangé)
- **B, corrigé** : les 32 plans ont été relus sur planche : le pull, le ticket de bus, le panneau de la règle et l'appel de papa sont lisibles
- **B, corrigé** : les trois changements brusques signalés ont été regardés image par image : un éclair de l'orage derrière papa à 23,4 s, deux coupes franches qui resserrent la même action à 40,4 s et 55,1 s
- **B, accepté** : quatre plans coupent une partie d'un corps (17,4 s devant la glace, 40,4 s le ticket, 41,8 s et 55,1 s les gros plans de Lou), aucun visage coupé
- **B, accepté** : deux contacts légers relevés par le détecteur de physique, aucun grave
- **C, corrigé** : ouverture refaite après le premier contrôle : 16 % seulement de l'image bougeait entre 0,0 et 0,5 s ; la caméra fonce maintenant vers le crâne-miroir dès l'image 0 (les 103 premières images ont été recalculées)
- **C, corrigé** : bandeau d'ouverture changé en « ELLE MENT ?! » : l'ancien répétait à l'écran les mots que la voix disait au même moment
- **C, corrigé** : six plans recadrés après lecture de la planche (25,7 s, 37,3 s, 46,5 s, 59,9 s, 62,6 s et 69,7 s) : la caméra reculait derrière la vitrine ou le mur, un montant passait devant les visages ; elle reste maintenant dans la pièce, et la question finale montre les trois personnages en clair
- **C, corrigé** : dans l'avalanche, le plan de la machine (61,2 à 61,8 s) a été élargi : le visage de Dédé n'est plus coupé pendant qu'il parle
- **C, corrigé** : cinq passages recalculés puis recollés (24,3 à 27,2 s, 37,3 à 41,8 s, 46,5 à 48,1 s, 59,9 à 65,4 s et 69,7 s à la fin) : un premier recollage figeait l'image après 24 s, il a été vu à la relecture et refait ; la cadence de toute la vidéo est maintenant vérifiée par un contrôle automatique
- **C, accepté** : sur quatre plans, une partie d'un corps sort du cadre (Lina à 19,9 s, 37,3 s et 51,4 s, Dédé et Rose à 25,7 s, la propriétaire derrière sa porte à 37,3 s), aucun visage coupé
- **C, accepté** : un contact moyen relevé par le détecteur de physique (la main de la propriétaire dans l'épaisseur de la porte, une image à 40,1 s), aucun grave
- **C, accepté** : à 58,5 s, une coupe franche resserre la même action (l'aveu de Dédé) sans changer d'axe : c'est voulu, l'image n'a aucun défaut
- Le mixage n'a pas été écouté par une personne : mesures (pas de transcription automatique : crédits de voix réservés) seulement.
