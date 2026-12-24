# Rapport de production — lot 42 (24 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 26 → **27** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°27 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_bus/VIDEO_A_BUS_FENETRE.mp4` | `output/video_B_regle_27/VIDEO_B_REGLE_27.mp4` | `output/video_C_batterie/VIDEO_C_BATTERIE.mp4` |
| Titre | Tous les soirs, un bus s'arrête devant ma fenêtre… et y'a pas d'arrêt (69/100) | Dans ma ville, il est interdit de dire « plus tard »… Règle n°27 (64/100) | Dans ma ville, tout le monde a une batterie sur la tête… moi, je suis à 3 % 😂 (77/100) |
| Durée réelle | 71,3 s (2140 images) | 85,2 s (2557 images) | 80,8 s (2425 images) |
| Mots dits | 196 (4 voix) | 199 (3 voix) | 174 (5 voix) |
| Plans | 32 | 38 | 35 |
| Question finale | Et toi, qui c'est qui parle de toi, quand t'es pas là ? | Et toi, à qui t'as dit « plus tard » ? | Et toi, frérot, là, t'es à combien d'batterie ? |
| Hashtags | #Shorts #Storytime #Papa #Bus #Famille #Emotion | #Shorts #Regle27 #InThisTown #PetiteSoeur #Famille #Emotion | #Shorts #Humour #Reveillon #Batterie #Drole #Wesh |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,7 LUFS, crête −3,5 dBFS | −16,8 LUFS, crête −3,7 dBFS | −16,7 LUFS, crête −2,6 dBFS |
| Physique 3D | bus-fenetre (bus) : 2140 images, 0 grave(s), 3 moyenne(s), 2 légère(s) | regle-plustard (carton) : 2557 images, 0 grave(s), 0 moyenne(s), 3 légère(s) | humour-batterie (batterie) : 2425 images, 0 grave(s), 9 moyenne(s), 0 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, accepté** : À 13,2 s, un pied glisse très légèrement pendant qu'Ilyan se retourne.
- **A, accepté** : De 24 à 25,7 s, ses jambes sont cachées par le rebord de la fenêtre : on le voit depuis l'intérieur du bus, c'est voulu.
- **A, accepté** : De 62 à 67 s, l'enseigne « COUCOU ILYAN » est en partie cachée par la fenêtre, puis lisible en entier.
- **A, accepté** : De 63,6 à 63,8 s, les mains levées des copains passent tout près des têtes.
- **B, accepté** : Vers 61,6 s, quand le carton s'ouvre, la lumière pâlit un instant le visage de Lou et une bulle de souvenir passe devant elle : c'est l'effet du carton ouvert.
- **B, accepté** : De 42,5 à 44,6 s, Lou sort du cadre pendant que l'image monte le long des piles jusqu'au plafond : c'est voulu, pour montrer leur hauteur.
- **C, corrigé** : Fichier ramené de 100 à 91 Mo pour GitHub (fidélité mesurée : 0,987 sur 1), puis entièrement recontrôlé.
- **C, accepté** : À 3,4 s, le haut du panneau « ICI, DORMIR = CHARGER » sort du cadre pendant une demi-seconde, puis il se lit en entier.
- **C, accepté** : De 11,5 à 19 s, l'ardoise du café (« SIESTE + 40 % ») est rognée à droite dans une partie des plans.
- **C, accepté** : À 47,4 s, Tata passe derrière la tête de Jade pendant sa danse : c'est voulu, elle traverse tout le salon.
- **C, accepté** : 9 alertes moyennes de physique : des invités serrés qui se frôlent et une main au bord de la table à 65,1 s, juste avant l'écran noir.
- **C, accepté** : De 65,3 à 66,2 s, l'écran noir à la batterie rouge est l'extinction de Jade, pas un défaut.
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
