# Rapport de production — lot 46 (25 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 30 → **31** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°31 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_horlogerie/VIDEO_A_HORLOGERIE.mp4` | `output/video_B_regle_31/VIDEO_B_REGLE_31.mp4` | `output/video_C_cache_cache/VIDEO_C_CACHE_CACHE.mp4` |
| Titre | Dans cette horlogerie, on n'achète pas l'heure… on VEND la sienne ⏰ (67/100) | Dans ma ville, il est interdit d'essayer le masque d'un autre… Règle n°31 (73/100) | Dans ma ville, une partie de CACHE-CACHE dure depuis 12 ans 😂 (61/100) |
| Durée réelle | 83,8 s (2515 images) | 86,5 s (2595 images) | 80,2 s (2405 images) |
| Mots dits | 230 (3 voix) | 225 (2 voix) | 196 (5 voix) |
| Plans | 39 | 50 | 41 |
| Question finale | Et toi, ton heure préférée, tu la donnerais à qui ? | Et toi, tu voudrais essayer le masque de qui ? | Et toi, tu te cacherais où, pendant douze ans ? |
| Hashtags | #Shorts #Storytime #PetitFrere #Horlogerie #Temps #Emotion | #Shorts #Regle31 #InThisTown #Masque #College #Amitie | #Shorts #Humour #CacheCache #Drole #Sketch #Famille |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,6 LUFS, crête −3,6 dBFS | −16,6 LUFS, crête −3,9 dBFS | −16,5 LUFS, crête −3,4 dBFS |
| Physique 3D | horlogerie-heures (horlogerie) : 2515 images, 0 grave(s), 0 moyenne(s), 1 légère(s) | regle-masque (masque31) : 2595 images, 0 grave(s), 3 moyenne(s), 4 légère(s) | humour-cache-cache (cachette) : 2405 images, 0 grave(s), 19 moyenne(s), 1 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : À 52 s, la main du petit frère surgissait et disparaissait en trois images à chaque pièce : elle glisse maintenant doucement d'une pièce à l'autre, puis se repose. Trois secondes d'image et la piste sonore ont été refaites.
- **A, accepté** : Quatre plans où le bras ou la jambe du garçon touche le bord du cadre, moins d'une seconde chacun.
- **B, accepté** : Durée 86,5 s, au-dessus de la cible de 1 min 15 à 1 min 20 (dans la limite de 90 s).
- **B, accepté** : Dans quelques plans de groupe, une personne au bord du cadre est un peu coupée, 1,6 s au plus ; tous les personnages qui parlent restent entiers.
- **C, corrigé** : Dans la cuisine, la salle de bains et la salle de mariage, on voyait le ciel au-dessus des murs et un fil de lampe s'arrêtait dans le vide : murs et lampes montent maintenant au-delà du cadre. Quatre passages (21 secondes d'image) ont été refaits.
- **C, accepté** : Au tout début, Naya touche le bord droit du cadre pendant moins d'une seconde, le temps de bondir en arrière ; dans la baignoire, les choristes des bords sont un peu coupés, 1,4 s au plus.
- **C, accepté** : Le fichier pèse 91 Mo (limite de l'envoi : 100 Mo).
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
