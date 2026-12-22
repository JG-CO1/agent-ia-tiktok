# Contrôles réels — VIDEO_C_PHRASES.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_C_phrases/VIDEO_C_PHRASES.mp4`) avec `python3 scripts/lots/controler.py 34 humour-phrases`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2640 images (attendu 2640), 88,00 s ; AAC 48 kHz stéréo ; 75,3 Mo |
| Décodage complet | aucune erreur ; même format de couleur du début à la fin |
| blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect | aucune image noire, aucune image figée, aucun silence |
| Loudness (EBU R128) | −16,8 LUFS intégrés, LRA 4,5 LU, crête −4,3 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 44 s et 79 s : décalage constant de 5 ms (0,97–0,98) |
| Coupes | 45 coupes sur 52 détectées automatiquement ; 15 sauts à l'intérieur des plans, regardés : bâtiments qui disparaissent, explosion du four, changements d'expression, fondus du flash-back (voulus) |
| Images-flash | 4 trouvées puis réparées (voir plus bas), 0 restante |
| Revue visuelle | une image de chacun des 53 plans et deux images et demie par seconde sur toute la durée |
| Humour d'autorité | aucun (le « roman policier » est un livre) |
| Publication | titre 63/100 caractères ; #Shorts + 5 hashtags ; compteur humour inchangé |

**Réparé avant livraison.** Quatre images (17,00 s, 35,00 s, 54,20 s, 55,00 s) montraient la pose du plan d'avant ou d'après pendant 1/30 s : chacune est
remplacée par sa voisine du même plan (`scripts/lots/flashs.py … --reparer`). Comparaison image par image : rien d'autre ne change, son identique.

Défauts mineurs acceptés : en tombant (c'est le gag), la bulle « Moi aussi, je… » passe devant le visage de Margot pendant moins d'une demi-seconde vers 83 s ;
Huguette et Steeve sont coupés par les bords de l'image sur quelques plans de groupe. Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.
