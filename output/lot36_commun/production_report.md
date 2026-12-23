# Rapport de production — lot 36 (24 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 20 → **21** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°21 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_pinces/VIDEO_A_PINCES_GASTON.mp4` | `output/video_B_regle_21/VIDEO_B_REGLE_21.mp4` | `output/video_C_sapin/VIDEO_C_SAPIN.mp4` |
| Titre | Mon petit frère est coincé dans une machine à pinces… et il veut PAS sortir (75/100) | Dans ma ville, il est interdit de dire « promis » pour rien… Règle n°21 (71/100) | Cette année, le sapin de Noël… c'est MOI 🎄😂 (43/100) |
| Durée réelle | 73,9 s (2216 images) | 79,3 s (2380 images) | 75,3 s (2260 images) |
| Mots dits | 207 (3 voix) | 215 (4 voix) | 167 (5 voix) |
| Plans | 32 | 32 | 32 |
| Question finale | Et toi, il s'appelait comment, ton doudou ? | Et toi, c'est quoi la promesse que t'attends encore ? | Et chez toi, c'est qui l'sapin, cette année ? |
| Hashtags | #Shorts #Storytime #PetitFrere #Doudou #Noel #Emotion | #Shorts #Regle21 #InThisTown #Storytime #Papa #Noel | #Shorts #Humour #Noel #Sapin #Famille #Drole |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −17,0 LUFS, crête −3,3 dBFS | −16,5 LUFS, crête −3,7 dBFS | −16,6 LUFS, crête −3,6 dBFS |
| Physique 3D | pinces-gaston (pinces) : 2216 images, 0 grave(s), 5 moyenne(s), 75 légère(s) | regle-promis (promis) : 2380 images, 0 grave(s), 19 moyenne(s), 2 légère(s) | humour-sapin (sapin) : 2260 images, 0 grave(s), 1 moyenne(s), 4 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : la planche des 32 plans a été relue : machine à pinces, visages et mots restent lisibles
- **A, accepté** : sur « UNE », la pièce passe une fraction de seconde devant la bouche de Gaston
- **A, accepté** : cinq contacts moyens relevés par le détecteur de physique, aucun grave
- **B, corrigé** : les planches des 32 plans ont été relues : fil rouge, visages et mots restent lisibles
- **B, accepté** : dix-neuf contacts moyens relevés par le détecteur dans la foule de la place (43 à 48 s), courts et sans effet visible ; aucun grave
- **B, accepté** : les coupes repérées en plus sont le changement de saisons (printemps, automne, hiver), voulu
- **C, corrigé** : les planches des 32 plans et les passages rapides ont été relus image par image : guirlande, visages et mots restent lisibles
- **C, accepté** : un contact moyen relevé par le détecteur, aucun grave
- **C, accepté** : les éclairs blancs de 18,4 s (la prise) et de 55,5 s (l'éternuement) sont voulus et très courts
- **C, accepté** : à 52,6 s, l'outil signale la coupe elle-même : ce n'est pas une image-flash
- **C, accepté** : texte plus court que d'habitude (167 mots) : les gags visuels ont besoin de place
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
