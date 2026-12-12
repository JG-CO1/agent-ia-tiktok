### Contrôle qualité réel (vidéo B — règle n°9)

Contrôles faits sur le MP4 livré, avec FFmpeg et ffprobe et à l'œil sur des planches contact.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC 48 kHz stéréo, 84,1 Mo |
| Durée | 76,33 s : dans 60–90 s |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun (après correction, voir plus bas) |
| Sonie (EBU R128) | −17,4 LUFS intégrés, LRA 3,7 LU, crête −4,4 dBFS |
| Accroche 0–3 s | titre « RÈGLE N°9 — CHAQUE MENSONGE FAIT POUSSER UNE FLEUR » dès 0,3 s, fleur qui éclot sur la tête du monsieur à 3 s |
| Sous-titres | gros, lisibles, mot à mot, mots-clés en jaune et rouge (« ARRACHE », « JARDIN », « CISEAUX », « VASE »), calés sur la vraie voix |
| Personnages | narrateur, mère (chapeau de paille puis jardin de fleurs-étiquettes), habitants : identiques d'un plan à l'autre (planches de 40 images) |
| Scène des ciseaux (52–56 s) | trois fleurs coupées, une par « clac », sur « Une fleur. Deux. Trois. » ; clics des ciseaux dans le son |
| Appel à s'abonner | « Abonne-toi, sinon la ville t'oubliera. Règle n°10, demain. » à 68,6 s, animation S'ABONNER → ABONNÉ → cloche → J'AIME, panneau « RÈGLE N°10 DEMAIN » |
| Fin | question finale « Et toi, combien de fleurs pousseraient sur ta tête ? » dans la voix (dernière phrase) et à l'écran jusqu'à la fin |

**Problème trouvé et corrigé après le premier rendu :**
1. **Musique « Numbers » qui disparaissait entre deux phrases.**
   - 4 trous de silence d'environ 0,3 s (18,8 s, 43,6 s, 55,0 s, 59,9 s), mesurés à −56 à −69 dB.
   - Correctif : un coussin musical continu, à niveau propre, a été ajouté dans `fleurs/sons.ts`. Il est majeur au jour, mineur de l'école à la nuit, puis majeur pour le vase, avec des fondus croisés.
   - Seule la piste son a été rendue à nouveau (`RENDER_AUDIO_SEUL`), puis remontée sur l'image sans réencodage.
   - Les pauses sont maintenant entre −41 et −44 dB, environ 20 dB sous la voix, et il n'y a plus aucun silence.

**Défauts mineurs restants (assumés) :**
- Pendant les « clacs », les ciseaux ne se voient qu'en partie (une pointe sombre) ; on les voit nettement en gros plan à 50 s.
- La question finale à l'écran est écrite plus petit que les sous-titres. C'est le carton de fin habituel.
