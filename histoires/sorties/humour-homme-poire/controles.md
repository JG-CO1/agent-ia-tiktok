### Contrôle qualité réel (vidéo E, « Dans cette ville, dire POIRE est obligatoire »)

Contrôles faits sur le MP4 livré :
- avec FFmpeg et ffprobe ;
- à l'œil sur une planche contact de 30 images, une toutes les 2,9 s sur toute la durée ;
- auparavant, sur les planches des 38 plans, en deux passes de cadrage.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC LC 48 kHz stéréo, 80,7 Mo |
| Durée | 86,8 s (dans 60–90 s), 229 mots |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun. Avant le twist (≈ 61,6 s), la musique s'efface ≈ 0,9 s, mais le coussin et l'ambiance de ville restent au-dessus de −45 dB. |
| Sonie (EBU R128) | −16,3 LUFS intégrés, LRA 4,2 LU, crête −3,2 dBFS |
| Accroche 0–1 s | Bandeau rouge et blanc « DANS CETTE VILLE… / INTERDIT DE PARLER SANS DIRE **POIRE** » dès la première image, prononcé dès la première seconde. Le maire est au balcon de la mairie, au-dessus du panneau « RÈGLEMENT : DIRE POIRE DANS CHAQUE PHRASE · Signé, Le maire ». |
| Pastille de lieu | « POIRVILLE · capitale de la poire » en haut à gauche, du début à la fin |
| Calendrier | JOUR 1 → JOUR 4, avec un rebond à chaque changement |
| Sous-titres | 1 à 3 mots, jaunes, contour noir épais, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix. « POIRE », « INFRACTION » et « ALARME » sont en rouge géant. |
| Rythme | 38 plans pour 86,8 s : un nouveau plan toutes les 2,3 s en moyenne |
| Cadrage dézoomé | Voir la section ci-dessous |
| Effets | Alarme-poire récurrente qui monte à chaque oubli (14,5 / 23 / 42,2 / 81,2 s), confettis du 800e client, amende « 47 OUBLIS », explosion du bureau du maire (55,8 s), pluie de poires, pluie de billets (campagne de pub), poires-taxis |
| Fin | Dernier gag : une poire-alarme surgit après « Enfin une ville normale. » Puis la question finale « Et toi, tu tiendrais combien de jours dans cette ville ? », dite par la voix et affichée à l'écran. |
| Règle d'honneur | La blague vise l'obsession du maire et la bureaucratie. Aucun personnage n'est moqué pour son physique, aucune insulte. Les poires sont des mascottes rondes et mignonnes. |

**Cadrage dézoomé (retour de Gabriel du 12/12/2026), vérifié sur la planche contact**
- Le décor de Poirville se lit sur la grande majorité des plans : mairie, boulangerie, restaurant, grande rue, place, magasin « Poires du maire », stand « Anti-Poire Express ».
- Les personnages sont en pied ou en plan moyen, avec de l'air autour.
- Gros plans de gag : 6 plans sur 38, soit environ 1 sur 6. Ce sont :
  - le maire furieux ;
  - l'amende ;
  - le bouton rouge ;
  - l'explosion ;
  - « Enfin une ville normale » ;
  - la dernière alarme.

**Problèmes trouvés et corrigés avant le rendu complet**
1. **Première passe de cadrage : 10 plans hors gag encore trop serrés.**
   - Défauts : passant coupé aux genoux, agent en scooter coupé à la taille, serveur coupé à la taille, course de profil avec la tête collée au bord, comptoir masqué par des têtes au premier plan, maire ruiné coupé à la taille, etc.
   - Correctif : les 10 plans sont recadrés en plan large avec une caméra placée à la main (s1p1, s4p3, s5p2, s6p1, s7p1, s10p3, s12p3, s15p1, s17p3, s17p6). Planche de contrôle relue avant de lancer le rendu.
2. **Pieds sous les sous-titres.**
   - Défaut : des pieds placés à 72–80 % de la hauteur se retrouvaient derrière les sous-titres et donnaient l'impression d'un personnage coupé aux genoux.
   - Correctif : pieds placés à 65 % de la hauteur au plus.

**Défauts mineurs restants (assumés)**
- s1p1 (≈ 6 s) : un habitant entre par le bord droit pendant que le bandeau d'accroche s'efface.
- s12p3 (bouton rouge) : le bouton est en partie caché par le coude, et le héros de profil prend environ 40 % de l'image. C'est un plan de gag.
- s17p3 (stand de bananes) : un client déborde un peu sur le héros, et des têtes de clients restent au premier plan. Le panneau « ANTI-POIRE EXPRESS » reste lisible.
- s10p3 : le héros est petit (environ 25 % de la hauteur), parce que le plan montre toute la rue.
- Quelques plans durent 1,4 à 1,9 s, sous la cible de 2 à 4 s.
