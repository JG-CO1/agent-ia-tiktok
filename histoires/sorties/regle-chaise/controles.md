# Contrôles réels — VIDEO_B_REGLE_18.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_18/VIDEO_B_REGLE_18.mp4`) avec `python3 scripts/lots/controler.py 33 regle-chaise`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2308 images (attendu 2308), 76,93 s ; AAC 48 kHz stéréo ; 73,8 Mo |
| Décodage complet | aucune erreur |
| blackdetect (0,3 s) / freezedetect (1,5 s) | aucune image noire / aucune image figée |
| silencedetect (−45 dB, 1,2 s) | aucun silence total : le creux voulu de 42,4 à 46 s garde le poêle et la musique très basse |
| Loudness (EBU R128) | −16,6 LUFS intégrés, LRA 3,9 LU, crête −3,8 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 38,5 s et 67,9 s : décalage constant de 5 ms (0,93–0,95) |
| Coupes | 46 coupes sur 46 détectées à l'instant prévu, aucune image-flash (0 après réparation, voir plus bas) ; plan le plus long 3,0 s |
| Voix (STT sur les répliques, avant rendu) | texte et attribution corrects : Sacha « Ecto - Leo », Basile « Zion Aquila » |
| Revue visuelle | une image de chacun des 47 plans, plus la chute de la chaise et le plan « Bleue » image par image : chute fluide, bleu lisible d'un coup d'œil à 45,5 s, aucun papillotement |
| Publication | titre 84/100 caractères ; #Shorts + 5 hashtags ; appel d'abonnement juste avant la question finale ; compteur de règles = 18 |

Défauts mineurs acceptés : Basile coupé au bord du cadre vers 27 et 45 s ; tête de Sacha au bord haut à la fin du vol de l'éclat (44 s) ;
les dix Noëls défilent vite (2,4 s). Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.

**Correction après la première livraison (22/12/2026).** Le premier MP4 contenait dix images-flash : juste avant dix coupes, une image isolée
montrait déjà l'état du plan suivant (école de nuit, bloc vert géant, fauteuil sans l'oncle…). Ma première mesure des coupes tolérait 0,1 s d'écart et ne
les voyait pas. Images 478, 647, 881, 1073, 1116, 1365, 1778, 1996, 2036 et 2115 remplacées par l'image précédente du même plan
(`scripts/lots/flashs.py … --reparer`) ; les 2298 autres images sont inchangées à l'œil (PSNR moyen 49 dB) et le son est copié tel quel. La cause
(`T + 0.02`) est corrigée dans le code du monde, et le contrôle des images-flash fait maintenant partie de `controler.py`.
