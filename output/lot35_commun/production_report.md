# Rapport de production — lot 35 (23 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 19 → **20** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°20 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_laverie/VIDEO_A_LAVERIE_TREIZE.mp4` | `output/video_B_regle_20/VIDEO_B_REGLE_20.mp4` | `output/video_C_pigeon/VIDEO_C_PIGEON.mp4` |
| Titre | Mon papi a enchaîné une machine à laver… et elle tourne depuis trois ans (72/100) | Dans ma ville, il est interdit de dire « ça va » si c'est faux… Règle n°20 (74/100) | Dans ma ville, tout le monde a un pigeon sur la tête… sauf moi 🐦😂 (65/100) |
| Durée réelle | 83,3 s (2499 images) | 79,7 s (2392 images) | 78,1 s (2344 images) |
| Mots dits | 231 (2 voix) | 239 (2 voix) | 189 (5 voix) |
| Plans | 32 | 32 | 32 |
| Question finale | Et toi, c'est quoi l'objet que t'as jamais pu jeter ? | Et toi, ça va ? Pour de vrai ? | Et toi, frérot, c'est quoi ta pire arnaque ? |
| Hashtags | #Shorts #Storytime #Papi #Mamie #Laverie #Emotion | #Shorts #Regle20 #InThisTown #Storytime #GrandFrere #CaVa | #Shorts #Humour #Pigeon #Arnaque #Frerot #Drole |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,5 LUFS, crête −3,7 dBFS | −16,8 LUFS, crête −2,9 dBFS | −16,6 LUFS, crête −3,1 dBFS |
| Physique 3D | laverie-treize (laverie) : 2499 images, 0 grave(s), 0 moyenne(s), 3 légère(s) | regle-cava (cava) : 2392 images, 0 grave(s), 0 moyenne(s), 0 légère(s) | humour-pigeon (pigeon) : 2344 images, 0 grave(s), 14 moyenne(s), 50 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : l'image de fin tient la question à l'écran sans mordre sur le prénom brodé du pull
- **A, accepté** : trois frôlements légers relevés par le détecteur de physique, invisibles à vitesse normale
- **A, accepté** : à 15,9 s, papi cligne des yeux juste sur la coupe : l'outil le signale comme une image-flash, ce n'en est pas une
- **B, corrigé** : les fissures restent collées aux visages quand les têtes tournent
- **B, accepté** : les coupes repérées en plus à 51,0 s et 59,6 s sont les éclats de l'explosion, voulus
- **C, corrigé** : la planche des 32 plans a été relue : pigeons, visages et mots restent lisibles
- **C, accepté** : quatorze contacts moyens relevés dans la foule de la place et entre pattes et cheveux, courts et sans effet visible
- **C, accepté** : les coupes repérées en plus sont des coups de zoom et l'explosion de plumes, voulus
- Laverie et règle n°20 : MP4 réencodés en deux passes pour passer sous la limite de 100 Mo de GitHub, sans toucher au son
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
