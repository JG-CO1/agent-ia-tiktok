# Rapport de production — lot 37 (25 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 21 → **22** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°22 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_chat/VIDEO_A_CHAT_CRAVATE.mp4` | `output/video_B_regle_22/VIDEO_B_REGLE_22.mp4` | `output/video_C_garantie/VIDEO_C_GARANTIE.mp4` |
| Titre | Tous les soirs, mon chat met une cravate et il sort… alors je l'ai suivi (72/100) | Dans ma ville, il est interdit de regarder dehors le soir de Noël… Règle n°22 (77/100) | Ma mère m'a ramené au magasin… et j'suis plus sous garantie 😂 (61/100) |
| Durée réelle | 71,0 s (2130 images) | 76,2 s (2283 images) | 66,8 s (2005 images) |
| Mots dits | 191 (3 voix) | 211 (2 voix) | 145 (5 voix) |
| Plans | 32 | 32 | 32 |
| Question finale | Et toi, ton animal, il fait quoi quand t'es pas là ? | Et toi, tu connais quelqu'un qui mange tout seul, ce soir ? | Et toi, tes parents, ils t'auraient gardé ? |
| Hashtags | #Shorts #Storytime #Chat #MeilleurAmi #Noel #Emotion | #Shorts #Regle22 #InThisTown #Statue #Mamie #Noel | #Shorts #Humour #Noel #Famille #Magasin #Drole |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,6 LUFS, crête −3,8 dBFS | −16,6 LUFS, crête −3,5 dBFS | −16,6 LUFS, crête −3,8 dBFS |
| Physique 3D | chat-cravate (cravate) : 2130 images, 0 grave(s), 2 moyenne(s), 3 légère(s) | regle-fenetre (fenetre) : 2283 images, 0 grave(s), 3 moyenne(s), 0 légère(s) | humour-garantie (garantie) : 2005 images, 0 grave(s), 1 moyenne(s), 0 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : les planches des 32 plans ont été relues : chat, cravate, visages et mots restent lisibles
- **A, corrigé** : les images qui s'enchaînent vite (il dort, il mange, il s'ennuie ; les quatre saisons des deux amis) ont été relues image par image : ce sont des coupes voulues, sans image parasite
- **A, accepté** : deux contacts moyens relevés par le détecteur de physique, aucun grave
- **A, accepté** : dans quatre plans, une partie d'un corps sort du cadre (Albert à 33,4 s, Marcel à 44,1 s quand la caméra descend vers le chaton caché à ses pieds, ce qui est voulu, Jade à 64,3 s et 66,8 s)
- **B, corrigé** : premier rendu refusé à la relecture : entre 47,7 et 50,9 s, la lumière qui suit la caméra effaçait le visage de Nino ; le moteur a été corrigé et ces plans ont été recalculés, puis revérifiés sur les images finales
- **B, corrigé** : les planches des 32 plans et l'ouverture ont été relues : l'œil de la statue se comprend sans texte dès la première image
- **B, accepté** : trois contacts moyens relevés par le détecteur de physique (7,4 s, 51,7 s et 58,6 s, de une à quatre images chacun), aucun grave
- **B, accepté** : le plan des deux yeux à la fenêtre (27,2 s) dure 2,7 s en cadre serré, et Mamie touche le bord gauche du cadre à 50,9 s
- **B, accepté** : dans la première seconde, le bandeau « ELLE ME REGARDE » et le sous-titre « REGARDÉ » se suivent de près
- **C, corrigé** : les planches des 32 plans, l'ouverture et la fin ont été relues : le faux fils, l'étiquette « HORS GARANTIE » et le bon de réduction se lisent sans explication
- **C, corrigé** : le noir entre 45,8 et 49 s est voulu (il est trois heures du matin, on ne voit que les yeux et le sourire du remplaçant)
- **C, accepté** : un contact moyen relevé par le détecteur de physique (57,1 s, trois images), aucun grave
- **C, accepté** : la vendeuse touche le bord gauche du cadre dans plusieurs plans du début, et la mère et Théo touchent le bord droit pendant les trois premières secondes
- **C, accepté** : dans la vitrine, le sous-titre passe devant l'étiquette « ADO 14 ANS »
- **C, accepté** : 145 mots : le texte est court, les gags muets occupent le reste des 66,8 s
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
