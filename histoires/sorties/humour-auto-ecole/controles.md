### Contrôle qualité réel (vidéo C, « L'AUTO-ÉCOLE DE L'ENFER »)

Contrôles faits sur le MP4 livré :
- avec FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s sur toute la durée) ;
- sur des planches serrées des répliques fétiches (4 images par seconde) ;
- avant le rendu complet, sur les planches des 49 plans (v3 complète, v4, puis deux planches de recadrage du plan fétiche).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 59,4 Mo |
| Durée | 87,0 s (dans 60–90 s) |
| Texte | 218 mots, 32 répliques |
| Voix | deux voix ElevenLabs : moniteur (Raphael), candidat (Hugo) ; jamais accélérées après coup |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun. Pendant les silences comiques, la nappe et l'ambiance restent présentes. |
| Sonie (EBU R128) | −16,5 LUFS intégrés, LRA 4,5 LU, crête −3,2 dBFS |
| Accroche 0–1 s | Bandeau « L'AUTO-ÉCOLE DE L'ENFER / 90 % DES ÉLÈVES ÉLIMINÉS » sur la façade de l'auto-école, puis le tableau d'honneur aux photos barrées |
| Habillage | Pastille de lieu « AUTO-ÉCOLE DU ROND-POINT · réussite garantie* » du début à la fin. Compteur FAUTE 1 → 5, qui rebondit sur chaque « C'est exactement ce qu'il ne fallait pas faire. » |
| Sous-titres | Groupes de 1 à 3 mots, jaunes à contour noir, à environ 70 % de la hauteur, calés mot à mot. EXACTEMENT et RECALÉ apparaissent en rouge géant. |
| Réplique fétiche | Dite 5 fois (≈ 17,8 / 25,2 / 41,4 / 55,3 / 81,3 s), toujours sur le même plan moyen par la vitre passager, pendant que le moniteur baisse ses lunettes |
| Musique | « Numbers », très discrète sous les voix |
| Rythme | 49 plans pour 87,0 s : un nouveau plan toutes les 1,8 s, et un gag toutes les 5 à 10 s |
| Gags | poubelles fauchées et peau de banane ; créneau en tête-à-queue ; tours du rond-point avec la mamie et sa pancarte « 6 TOURS » ; radar aux yeux en spirale ; cône sur le toit ; frein à main et planchette qui s'envole ; boîte à gants (livre et calendrier) ; tampon « RECALÉ » et confettis ; le moniteur n'a pas le permis |
| Fin | Le moniteur dit une dernière fois « C’est exactement ce qu’il ne fallait pas faire. », puis la question finale « Et toi, tu serais resté combien de temps dans cette voiture ? » est dite et affichée en dernier. |
| Règle d'honneur | Pas d'insulte. Personne n'est moqué pour son physique. La blague porte sur l'absurdité du moniteur. |

**Cadrage dézoomé, vérifié sur la planche contact**
- La ville se lit sur la grande majorité des plans : façade de l'auto-école, parking, avenue, rond-point fleuri, centre d'examen.
- La voiture est filmée entière ou en plan moyen, avec les deux personnages visibles.
- 6 gros plans ou inserts sur 49, soit environ 1 sur 8, tous de gag : tableau d'honneur, candidat « yeux fermés », clignotant, boîte à gants, tampon, candidat final.

**Défauts trouvés et corrigés**
1. **Plan fétiche : sous-titres collés au lettrage de la portière.**
   - Défaut (planche v3) : sur les 5 répliques fétiches, les sous-titres jaunes tombaient sur le lettrage orange « AUTO-ÉCOLE DU ROND-POINT » de la portière, et se lisaient mal.
   - Correction : le plan a été recadré (le moniteur plus bas dans l'image, champ un peu plus large). Le lettrage passe sous les sous-titres, qui s'affichent maintenant sur la vitre et le buste du moniteur.
   - Vérification : planche de contrôle, puis vidéo complète.
2. **Défauts vus sur les planches avant le rendu complet**, corrigés par l'agent du monde :
   - caméras dans les immeubles ou dans une autre voiture ;
   - plans moyens trop serrés ;
   - mamie vue de dos ;
   - arbres et toit qui masquaient la voiture ;
   - texte de la feuille d'examen à l'envers ;
   - feux stop orange ;
   - reflets du pare-brise sur les visages.

**Défauts mineurs restants (assumés)**
- Pendant une partie de la réplique fétiche, le haut des sous-titres touche le menton du moniteur. Les yeux, les lunettes et le sourire restent visibles.
- s6p5 : la pile de feuilles RECALÉ n'est que partiellement visible.
- s4p2 : un arbre entre dans le cadre à droite en fin de plan.
- Certains plans durent moins de 2 s (rythme de sketch).
