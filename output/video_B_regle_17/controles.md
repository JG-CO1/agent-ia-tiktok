# Contrôles réels — VIDEO_B_REGLE_17.mp4 (21/12/2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_17/VIDEO_B_REGLE_17.mp4`).

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2548 images, 84,93 s ; AAC 48 kHz stéréo, 84,95 s ; 91,0 Mo |
| Décodage complet + blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect (−45 dB, 1,2 s) | aucune erreur, aucune image noire, aucune image figée, aucun silence (le silence de S6 garde la pluie et le cœur, voulu) |
| Loudness (EBU R128) | −16,5 LUFS intégrés, LRA 2,4 LU, crête −3,7 dBFS |
| Synchronisation voix | corrélation piste voix / mixage final à 5 s, 40 s et 78 s : décalage constant de 5 ms |
| Voix (STT scribe_v1 sur les répliques, avant rendu) | texte, prononciation (« n°17 », « n°18 ») et attribution corrects ; narratrice Lila : voix féminine « Jeanne » ; Noé : voix d'homme jeune « Hugo » |
| Revue visuelle (planche de 24 images, 0,2 → 78,6 s, + image à 84,2 s) | accroche « RÈGLE N°17 — NE TIENS JAMAIS TON PARAPLUIE » dès 0,2 s ; duos sous les parapluies ; gros plan du pansement au cœur (24,3 s) ; école ; tempête ; Lila en larmes pendant le silence |
| Twist visible (S7) | Noé de trois-quarts face, cheveux collés, sous le parapluie jaune (51,2 s ; plan recadré avant le rendu, il était masqué par la tête de Lila) ; sa main sur le manche (55 s) ; le parapluie jaune s'envole (60,5 s) ; Lila tient le parapluie noir au-dessus de son frère (70 s) |
| Appel d'abonnement | « Deviens habitant de la ville : abonne-toi. Règle n°18, demain. » dit à 77,3–79,9 s, juste avant la question finale ; affiche « RÈGLE N°18 DEMAIN » + animation abonné / j'aime (78,6 s) ; question finale affichée en clair (84,2 s) |
| Publication | titre 76/100 caractères ; BIO avec « Règle n°18 demain : abonne-toi pour devenir habitant de la ville. » ; #Shorts + 5 hashtags ; compteur de règles 16 → 17 |

Défauts mineurs acceptés : plans de tempête sombres avec fenêtres très lumineuses ; en S7 le gros plan du poing reste sombre (la
toile jaune et le manche se lisent) ; en S8 Lila légèrement coupée à gauche sur deux plans.

## Correction du 22/12/2026

- Quatre images parasites (une seule image d'un autre moment, 1/30 s, collée à une coupe) à 19,37 s, 36,07 s, 66,27 s et 68,37 s : chacune
  est remplacée par sa voisine du même plan (`scripts/lots/flashs.py … --reparer`). Nouvelle recherche : aucune restante.
- Comparaison image par image avec l'ancienne version : seules ces 4 images changent ; piste son identique (même somme de contrôle).
- Contrôles refaits sur le nouveau fichier : 2548 images, un seul format de couleur, aucune image noire, aucune image figée, aucun silence.
- Personne n'a encore écouté le son.
