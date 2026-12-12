### Contrôle qualité réel (vidéo A — plage)

Contrôles faits sur le MP4 livré, avec FFmpeg et ffprobe et à l'œil sur des planches contact.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC 48 kHz stéréo |
| Durée | 73,24 s : dans 60–90 s |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | un seul, 41,81–42,13 s (0,32 s), voulu (voir plus bas) |
| Sonie (EBU R128) | −17,2 LUFS intégrés, LRA 4,6 LU, crête −3,4 dBFS |
| Accroche 0–3 s | « INTERDIT DE TOURNER LE DOS À LA MER » en sous-titre dès 0,4 s, panneau sur la plage |
| Décors demandés | mer, vagues, sable, cabines de plage, rochers, promenade, coucher de soleil (planche de 24 images) |
| Sous-titres | gros, lisibles, 2 lignes max, mots-clés en jaune et rouge, calés mot à mot sur la vraie voix |
| Personnages | narratrice, mère, père âgé à la lampe : identiques d'un plan à l'autre |
| Fin | question finale « Et toi, pour qui tu te retournerais ? » à l'écran (73,1 s) et dans la voix |

**Problème trouvé et corrigé après le premier rendu :**
1. **Plan s3p3 (« Elle a pris le bateau », 18,3–18,7 s).**
   - Une vague éclairée par l'éclair passait devant l'objectif, placé à 2,6 m : l'image devenait presque blanche et cachait le bateau.
   - Correctif : la caméra monte à 6,2 m et regarde vers le bas.
   - Les images 545 à 590 ont été rendues à nouveau (`RENDER_RANGE`), recollées, puis vérifiées autour des deux raccords.

**Silence voulu :** à 41,8 s, juste après « derrière nous. », les vagues se figent et la musique est coupée net. Il reste 0,32 s de silence avant « La dune. ». C'est un effet de tension, pas un trou.

**Défauts mineurs restants (assumés) :**
- Contre-jour fort sur la mère (19,8–21 s).
- Plan du reflet dans la flaque (26,4–28,9 s) : vu à l'envers, assez abstrait, avec la chaussure de la narratrice en haut.
- Plan de foule (36,4 s) chargé.
