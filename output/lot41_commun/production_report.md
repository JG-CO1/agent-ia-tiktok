# Rapport de production — lot 41 (24 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts, TikTok et Instagram, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ; montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation ; musique de marque originale (mélancolique pour A et B, rapide pour C), toujours sous les voix ;
- texte oral et familier, comme on parle ; 5 premières phrases écrites pour chaque vidéo (gardées dans le récit), la plus originale retenue.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe, aucun logo, aucun élément de Roblox, FiveM ou GTA. Rien n'a été publié en ligne.

Compteur de règles : 25 → **26** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion | B — règle n°26 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_planetarium/VIDEO_A_PLANETARIUM_MAMIE.mp4` | `output/video_B_regle_26/VIDEO_B_REGLE_26.mp4` | `output/video_C_soustitres/VIDEO_C_SOUSTITRES.mp4` |
| Titre | Ma mamie dévisse les étoiles… et y'en a une qu'elle m'interdit de toucher (73/100) | Dans ma ville, il est interdit de raccrocher le premier… Règle n°26 (67/100) | J'ai des sous-titres sous la tête… et ils disent LA VÉRITÉ 😂 (60/100) |
| Durée réelle | 78,5 s (2356 images) | 82,6 s (2477 images) | 62,9 s (1887 images) |
| Mots dits | 196 (2 voix) | 187 (4 voix) | 115 (7 voix) |
| Plans | 32 | 33 | 38 |
| Question finale | Et toi, c'est qui, ta p'tite lumière dans l'noir ? | Et toi, c'est qui qu'tu devrais rappeler ? | Et toi, y'aurait écrit quoi, sous ta tête ? |
| Hashtags | #Shorts #Storytime #Mamie #Etoiles #Famille #Emotion | #Shorts #Regle26 #InThisTown #Telephone #Frere #Emotion | #Shorts #Humour #Verite #College #Drole #Wesh |
| Miniatures (1080×1920) | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` | `miniature.jpg` et `miniature_b.jpg` |
| Volume | −16,7 LUFS, crête −4,1 dBFS | −16,7 LUFS, crête −3,1 dBFS | −17,2 LUFS, crête −3,7 dBFS |
| Physique 3D | planetarium-mamie (planetarium) : 2356 images, 0 grave(s), 0 moyenne(s), 0 légère(s) | regle-telephone (combine) : 2477 images, 0 grave(s), 0 moyenne(s), 2 légère(s) | humour-soustitres (soustitres) : 1887 images, 0 grave(s), 1 moyenne(s), 0 légère(s) |

Détail des mesures dans le `controles.md` de chaque dossier.

## Corrections et limites

- **A, corrigé** : les 32 plans ont été relus sur cinq planches : l'étoile qu'on dévisse, la panne de ciel, la petite étoile branchée sur sa pile, le téléphone qui s'allume puis les deux cents autres se comprennent sans le son
- **A, corrigé** : les cinq changements brusques signalés ont été regardés image par image : cinq coupes franches voulues, aucun saut
- **A, accepté** : le passage de la panne (31 à 54 s) est volontairement sombre ; les visages restent lisibles
- **A, accepté** : un seul gros plan, d'une seconde, sur le visage de la grand-mère (38,5 s)
- **A, accepté** : la pancarte « ON RÉPARE LE CIEL » est en partie cachée par un sous-titre vers 18 s
- **B, corrigé** : entrée de la maison (58,9 à 63,5 s) : on voyait le dehors par une fente entre le mur et le plafond ; le plafond a été abaissé, et ce seul passage (137 images) a été recalculé puis revu
- **B, corrigé** : tous les plans ont été relus sur cinq planches : les fils de perles, le téléphone jaune et les deux frères se comprennent sans le son
- **B, accepté** : Bilal est vu de dos jusqu'à 38,6 s
- **B, accepté** : la bulle cache la fin d'une enseigne pendant un plan
- **B, accepté** : le sol est assez nu dans les deux derniers plans
- **C, corrigé** : un claquement d'une milliseconde, créé par l'encodeur audio à 26,4 s, a été supprimé : le son est réencodé à un débit plus élevé, et l'assemblage mesure désormais la crête à chaque fois
- **C, corrigé** : les 38 plans ont été relus sur cinq planches ; les changements brusques signalés (2,2, 52,9 et 54,4 s) ont été regardés image par image : ce sont des coupes et un geste voulus
- **C, accepté** : la barre « DANS LONGTEMPS » est en partie cachée par des cheveux à 26 s
- **C, accepté** : à 0,5 s et à 13,2 s, les mains cachent exprès une partie de la barre
- **C, accepté** : deux gros plans sur les yeux coupent le front : c'est voulu
- Le mixage n'a pas été écouté par une personne : mesures et transcription automatique seulement.
