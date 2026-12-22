# Contrôles réels — VIDEO_C_BRUITAGES_HUMAINS.mp4 (21/12/2026)

Mesures faites sur le MP4 livré (`output/video_C_bruitages_humains/VIDEO_C_BRUITAGES_HUMAINS.mp4`).

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2672 images, 89,07 s ; AAC 48 kHz stéréo, 89,07 s ; 76,6 Mo |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| blackdetect (0,3 s, seuil 0,08) | aucune image noire |
| freezedetect (1,5 s) | aucune image figée |
| silencedetect (−45 dB, 1,2 s) | aucun silence (le « silence » après le cri garde l'ambiance de place, voulu) |
| Loudness (EBU R128) | −16,6 LUFS intégrés, LRA 4,9 LU, crête −3,7 dBFS |
| Synchronisation voix | corrélation piste voix / mixage final à 5 s, 40 s et 80 s : décalage constant de 5 ms (corrélation 0,82–0,88) |
| Voix (STT scribe_v1 sur les répliques, avant rendu) | texte, prononciation et attribution corrects ; Zoé « Adina », Madame Gondole « Audrey », Madame Pulpe « Grandma Clo » : trois voix féminines distinctes ; Gérard voix d'homme « Maxime » |
| Revue visuelle (planche de 24 images, 0,2 → 88,6 s) | accroche lisible dès 0,2 s (bandeau + « VRRRR »), pastille de lieu, gags lisibles, cri à 64 s, chœur, « ESSORAGE » à 84,6 s, question finale à 88,6 s ; plans majoritairement larges/moyens, gros plans rares |
| Humour d'autorité | aucun (police, amende, radar, excuses, auto-école, commissariat, inspectrice, préfecture, permis, administration : absents du texte dit et affiché) |
| Publication | titre 51/100 caractères ; #Shorts + 5 hashtags ; compteur humour inchangé |

Défauts mineurs acceptés : le sous-titre du cri « AAAA… » déborde des bords de l'image à 64–65 s (effet du cri) ; quelques bulles
d'onomatopées coupées au bord du cadre ; figurants qui traversent le premier plan sur quelques plans.

Incidents de fabrication (corrigés avant livraison) : tranches de rendu de 301 images (plage Remotion inclusive) → fin exclusive et
rognage à 300 images ; bases de temps différentes entre tranches réencodées et copiées (durée lue 521 s) → base 90000 imposée ;
nombre de hashtags attendu par l'assembleur (5) → #Shorts + 5 accepté.

## Correction du 22/12/2026

- Huit images parasites (une seule image d'une autre pose ou d'un autre moment, 1/30 s, collée à une coupe) à 9,43 s, 18,10 s, 28,30 s, 29,80 s,
  32,03 s, 41,17 s, 74,87 s et 83,97 s : chacune est remplacée par sa voisine du même plan (`scripts/lots/flashs.py … --reparer`).
  Nouvelle recherche : aucune restante.
- Les 9 dernières secondes n'étaient pas codées comme le reste (plage de couleur différente, petite marche de luminosité à 80 s) : toute la
  vidéo a maintenant un seul format, sans marche.
- Comparaison image par image avec l'ancienne version : seules ces 8 images changent de contenu (écart de luminosité uniforme de moins de 1 %
  avant 80 s, dû à l'uniformisation) ; piste son identique (même somme de contrôle).
- Contrôles refaits sur le nouveau fichier : 2672 images, aucune image noire, aucune image figée, aucun silence.
- Personne n'a encore écouté le son.
