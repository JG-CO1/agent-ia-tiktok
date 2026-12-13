### Contrôle qualité réel (vidéo B, « Règle n°10 de la ville »)

J'ai contrôlé le MP4 livré de trois façons :
- avec FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s, sur toute la durée) ;
- avant le rendu complet, sur les planches des 37 plans (3 images par plan, plus deux planches de reprise pour les 6 plans recadrés).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 57,2 Mo |
| Durée | 85,1 s (dans la plage 60–90 s), 256 mots, voix jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect`, d = 0,1) | aucune |
| Images figées (`freezedetect`, d = 1,5) | aucune |
| Silences (`silencedetect`, −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,8 LUFS intégrés, LRA 3,4 LU, crête −3,0 dBFS |
| Accroche 0–3 s | Le texte « RÈGLE N°10 / APRÈS LE COUCHER DU SOLEIL, NE PRONONCE JAMAIS LE PRÉNOM DE TA MÈRE » s'affiche sur la ville au coucher du soleil. Le panneau « RÈGLEMENT DE LA VILLE · RÈGLE N°10 » apparaît ensuite sur le quai. |
| Sous-titres | 1 mot à la fois, blanc à contour noir, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix. Les mots clés sont en jaune (MÈRE, PRÉNOM, ROSE, SACHA, CHOISI), et DISPARU est en rouge. Ils restent lisibles sur toutes les images de la planche. |
| Fidélisation | La phrase « Deviens habitant de la ville : abonne-toi. Règle n°11, demain. » est dite juste avant la question finale. Les boutons S'ABONNER → ABONNÉ, la cloche et J'AIME s'animent (≈ 76,8–81,5 s). Le panneau « RÈGLE N°11 / DEMAIN » est lisible dans la rue. |
| Fin | La question finale « Et toi, tu aurais prononcé son prénom ? » est la dernière phrase. Elle est dite sur un plan large de la ville de nuit. |
| Rythme | 37 plans pour 85,1 s, soit un nouveau plan toutes les 2,3 s en moyenne |
| Son | La musique « Numbers » reste discrète sous la voix. 20 sons sont calés sur les événements : cloche du couchant, lampadaires, tapotements sur le cœur, tiroirs, cascade des fenêtres, porte et berceau du souvenir. |

**Cadrage dézoomé, vérifié sur la planche contact**
- La ville se lit sur la grande majorité des plans : la rue en pente et son beffroi, le quai et son panneau, le café et sa guirlande, le pont, la maison et la bibliothèque.
- Les personnages sont en pied ou en plan moyen.
- Il y a 4 gros plans sur 37, soit environ 1 sur 9, tous réservés aux moments clés :
  - Sacha sur « Rose » ;
  - les yeux brillants de Rose ;
  - l'insert de la carte « SACHA » ;
  - les larmes de Sacha.

**Défauts trouvés et corrigés avant le rendu complet**
1. **Le panneau « RÈGLE N°10 », un banc et les poteaux de la guirlande bouchaient des plans.** Le panneau a été déplacé sur le quai, le banc retiré et les poteaux déplacés.
2. **Les caméras étaient trop proches.** Elles ont été reculées.
3. **Les personnages flottaient dans la maison.** Leurs trajets suivaient la pente de la ville : les pieds sont maintenant posés au sol.
4. **La pièce était trop petite pour filmer en pied.** Elle a été agrandie.
5. **Sur le pont, la rambarde et les lanternes masquaient les personnages.** La rambarde a été abaissée, les lanternes déplacées et les caméras montées.
6. **La lumière de la porte saturait l'image en S5 et S7.** Elle a été baissée.

**Défauts mineurs restants (assumés)**
- Sur les plans du pont, la moitié basse de l'image est le flanc sombre du pont.
- s2p4 (café) : la guirlande est très lumineuse, et l'enfant est vu de dos.
- s6p2 : la main de Rose entre par le bord gauche à la fin du plan (≈ 49,1 s).
- Quelques halos de lanternes sont forts près des visages.
