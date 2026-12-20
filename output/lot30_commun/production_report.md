# Rapport de production — lot 30 (samedi 19 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts et TikTok, faits en local :
- images 3D en Remotion + Three.js ;
- montage et contrôles avec FFmpeg ;
- voix ElevenLabs, aucune voix locale ;
- bruitages synthétisés par programmation ;
- musique « Numbers » très discrète sous les voix.

Aucun générateur vidéo externe, aucun extrait téléchargé. Aucun logo ni élément de Roblox, FiveM ou GTA, aucune interface de jeu. Personnages et décors originaux.

Compteur de règles : 14 → **15** (`histoires/compteur-regles.txt`). La vidéo C n'y touche pas : le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion (bateau) | B — règle n°15 | C — humour |
|---|---|---|---|
| Dossier | `output/video_A_bateau/` | `output/video_B_regle_15/` | `output/video_C_dernier_de_la_file/` |
| Titre | Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir… sauf moi (79/100) | Règle n°15 de la ville : quand tu as peur pour quelqu'un, une mèche de tes cheveux devient blanche (98/100) | Dans cette ville, tout le monde a un ticket coupe-file… sauf moi 🎫😤😂 (68/100) |
| Durée | 85,8 s | 85,1 s | 78,7 s |
| Mots dits | 257 (3 voix) | 247 (3 voix) | 203 (dialogues, 6 voix) |
| Plans | 40 | 43 | 42 |
| Taille | 52,7 Mo | 61,5 Mo | 59,8 Mo |
| Question finale (dite en dernier) | Et toi, tu aurais reconnu ton chien après six ans ? | Et toi, qui a déjà eu peur pour toi ? | Et toi, qui t'a déjà doublé dans une file ? |
| Hashtags | #Shorts #Chien #Storytime #Ferry #InThisTown | #Shorts #Regle15 #InThisTown #Storytime #MeilleurAmi | #Shorts #Humour #Sketch #FileDAttente #SaufMoi |
| Miniature (une seule) | « NE PAS TOUCHER » | « MA PREMIÈRE MÈCHE BLANCHE » | « TOUJOURS DERNIER » |
| Rendu | fait et contrôlé | fait, 2 plans refaits, contrôlé | fait, 1 plan refait (20 déc.), contrôlé |
| Voix | ElevenLabs, 3 voix | ElevenLabs, 3 voix | ElevenLabs, 6 voix |
| Mixage | musique à 0,30 (déjà le cas), contrôlé | remixé le 20 déc. (musique 0,30), contrôlé | remixé le 20 déc. (musique 0,30), contrôlé |
| Miniature | faite, vérifiée | faite, vérifiée | faite, vérifiée |

### Fichiers de chaque vidéo

| | A | B | C |
|---|---|---|---|
| MP4 final | `output/video_A_bateau/video_finale.mp4` | `output/video_B_regle_15/video_finale.mp4` | `output/video_C_dernier_de_la_file/video_finale.mp4` |
| Copie de montage | `videos/video-64-ferry-chien/final.mp4` | `videos/video-65-regle-meches/final.mp4` | `videos/video-66-humour-dernier-file/final.mp4` |
| Script | `output/video_A_bateau/script.txt` | `output/video_B_regle_15/script.txt` | `output/video_C_dernier_de_la_file/script.txt` |
| Storyboard / découpage | `output/video_A_bateau/decoupage.md` | `output/video_B_regle_15/decoupage.md` | `output/video_C_dernier_de_la_file/decoupage.md` |
| Miniature | `output/video_A_bateau/miniature.jpg` | `output/video_B_regle_15/miniature.jpg` | `output/video_C_dernier_de_la_file/miniature.jpg` |

Chaque dossier contient aussi :
- `publication.txt` : titre, BIO, question et 5 hashtags ;
- `description.txt` et `hashtags.txt` ;
- `scenes.json` et `sous_titres.srt` ;
- `controles.md` : les contrôles détaillés ;
- `src/` : récit, minutage et sous-titres.

Les voix et les bruitages sont dans `output/lot30_commun/audio/`, les commandes de reproduction dans `output/lot30_commun/rendu.sh`.

## Les histoires

- **A** : Lina, 12 ans, reprend le ferry de nuit six ans après être tombée à l'eau. Un chien noir monte seul à bord chaque soir, et personne n'a le droit de le toucher. À minuit, il aboie vers la mer et le capitaine allume le projecteur. Lina glisse, le chien la retient, elle le touche. Sur la médaille, au feutre, son écriture d'enfant : « Si tu me trouves, ramène-moi à Lina ». C'est Pilote, son chien, qui l'a sauvée.
- **B** : quand tu as peur pour quelqu'un, une mèche de tes cheveux devient blanche. Le narrateur n'a jamais eu peur, alors que son meilleur ami Sacha a les cheveux presque blancs. En lisant le carnet de Sacha, il comprend que ses cheveux ont blanchi à cause de ses propres bêtises.
- **C** : à Ticketville, tout le monde a un ticket doré coupe-file, sauf Bernard. Dans l'histoire :
  - le gag revient tout au long du sketch : chien, bébé, pigeon, escargot, mariée ;
  - Bernard craque : « MAIS QUI EST LE DERNIER DANS CETTE VILLE ?! » ;
  - il devient le « GUICHET HUMAIN — PRIORITÉ ABSOLUE » ;
  - la chute : « Même pour partir, je dois attendre ?! ».

**Famille** :
- A n'a ni mère, ni père, ni grand-père : le lien affectif passe par le chien.
- B n'en a pas non plus : il passe par le meilleur ami.
- Aucune maman dans le lot.

## Fidélisation

- **B** : la phrase « Pas abonné ? La ville t'efface. Règle n°16, demain. » est dite à 76,7 s, juste avant la question finale, qui reste la dernière phrase. À l'image :
  - l'affiche « RÈGLE N°16 / DEMAIN » ;
  - le bouton « S'ABONNER → ABONNÉ », dessiné par programmation, sans logo.

  La BIO ajoute « Règle n°16 demain : abonne-toi pour devenir habitant de la ville. »
- **A** : la BIO ajoute « Règle n°16 de la ville demain sur la chaîne. »
- **BIO des trois** : 2 phrases d'accroche, la question, puis 5 hashtags, #Shorts en premier.
- **Questions finales** : une question différente et naturelle pour chaque vidéo.

## Contrôle qualité technique (sur les fichiers finaux)

Outils :
- ffprobe ;
- décodage complet ;
- blackdetect, freezedetect, silencedetect ;
- ebur128 et volumedetect ;
- 2 planches contact de 30 images par vidéo ;
- images clés en pleine résolution ;
- transcription automatique (ElevenLabs Scribe) de la piste finale, comparée au minutage des sous-titres.

| | A | B | C |
|---|---|---|---|
| Format | 1080×1920, 30 i/s | 1080×1920, 30 i/s | 1080×1920, 30 i/s |
| Codecs | H.264 High + AAC LC 48 kHz stéréo | idem | idem |
| Décodage complet | sans erreur | sans erreur | sans erreur |
| Images noires / figées > 1,5 s | aucune | aucune | aucune |
| Silence > 0,3 s sous −45 dB | aucun | aucun | aucun |
| Intensité intégrée | −16,4 LUFS | −16,4 LUFS | −16,6 LUFS |
| Crête | −3,1 dBFS | −3,9 dBFS | −4,0 dBFS |
| Voix (médiane pendant les mots) | −16,5 dB | −16,3 dB | −17,9 dB |
| Fond entre les répliques (≥ 0,3 s) | −31,8 dB | −37,6 dB | −24,8 dB (surtout bruitages) |
| Transcription = script | oui (253/257 mots appariés) | oui (238/247) | oui (194/203) |
| Avance des sous-titres sur la voix | 0,16 s (95 % < 0,21 s) | 0,16 s (95 % < 0,23 s) | 0,16 s (95 % < 0,24 s) |

L'avance de 0,16 s est voulue : le mot s'affiche juste avant d'être entendu (réglage du lot 29).

**Bruitages** :
- A : 29 bruitages (moteur, mer, corne de brume, griffes, aboiement unique, projecteur, vague, glissade, plongeons, sting, queue qui remue…).
- B : 30 bruitages (« tchiing » des mèches, glace qui craque, vélo, peigne d'argent, cadran, bus…).
- C : 31 fichiers de bruitages, dont le « DING » doré calé sur chacun des 9 tickets.

**Miniatures** : une seule par vidéo (`miniature.jpg`, sans variante b). Chacune :
- fait 1080×1920 et moins de 2 Mo (0,63 à 0,69 Mo) ;
- a été ouverte et vérifiée :
  - gros plan expressif, couleurs saturées ;
  - 2 à 4 mots énormes en jaune avec contour noir ;
  - aucun texte dans les 12 % du haut ni dans les 20 % du bas ;
  - rien de coupé ;
  - retournement non révélé.

## Musique : gain 0,30 (consigne permanente du 20 décembre)

- Toute la musique « Numbers » des trois vidéos passe par un seul gain linéaire de 0,30 : `NIVEAU_MUSIQUE` dans `video/histoire/blocs/conte/numbers.ts`, réutilisé par les prochains lots.
- **A** était déjà à 0,30 partout : la piste son re-rendue est identique bit à bit, rien n'a changé.
- **B** : deux nappes (`pad`, `pad-majeur`) échappaient au gain ; elles y passent maintenant. La musique est donc un peu plus basse.
- **C** : la musique était à 0,16 et sa nappe `pad-majeur` échappait au gain ; tout passe maintenant par 0,30.
- Pour B et C, seule la piste son a été re-rendue puis remontée sous les mêmes images (flux vidéo identique, vérifié par empreinte MD5). Contrôles refaits : intensité, crête, silences, voix au-dessus du fond, transcription = script, synchro des sous-titres (valeurs dans le tableau ci-dessus et dans les `controles.md`).
- **À savoir** : la musique de ces vidéos est « Numbers », une composition originale synthétisée en local par ce projet (`src/audio/synth-numbers.ts`). Ce n'est pas l'enregistrement de TEMPOREX : aucun fichier de ce morceau n'existe dans le dépôt, et aucun n'a été téléchargé.

## Voix ElevenLabs (une voix distincte par personnage)

- **A** :
  - Lina, la narratrice : « Jeanne » (féminine) ;
  - la matelote : « Clara Dupont » (féminine, différente) ;
  - le capitaine : « David ».
- **B** :
  - le narrateur : « Jeunot » ;
  - Sacha : « Maxime » ;
  - la mesureuse : « Sarah » (féminine).
- **C** :
  - Bernard : « Leo » ;
  - l'homme au ticket doré : « Raphael » ;
  - la boulangère : « Audrey » ;
  - l'agente de mairie : « Adina » ;
  - l'infirmière : « Sarah » ;
  - la directrice : « Grandma Clo ».

  Les quatre femmes ont chacune une voix féminine différente.

## Problèmes trouvés et corrigés

1. **B, deux plans brouillons au premier rendu** (`video/histoire/blocs/conte/meches/plans.ts`) :
   - **s5p4** (37,7 → 40,4 s) : le bras levé de la mesureuse, son peigne et le narrateur se chevauchaient devant Sacha. Le nouveau plan est large, en contre-plongée, de trois quarts : on voit le visage inquiet de Sacha et la mesureuse penchée sur lui.
   - **s8p4** (71,3 → 73,2 s) : un bras masquait le visage de Sacha. La caméra est passée côté narrateur, plus bas : la mèche qui redevient brune est visible.

   Seules les images de ces deux plans ont été re-rendues, puis remises à leur place. Aux raccords, le PSNR est d'environ 44 dB : les images sont identiques, à la compression près. Le contrôle complet a ensuite été refait.
2. **Miniature C** : le premier cadrage coupait le chapeau de Bernard en haut. Un second rendu brut a été fait. Le texte est posé sur le corps, parce qu'il n'y a pas de place libre en haut.
3. **Miniature A** : l'image brute de la scène 6 était trop sombre telle quelle. Elle a été recadrée sur le visage de Lina et éclaircie, avec plus de saturation. Le texte reprend le panneau de l'accroche, sans montrer la médaille.
4. **C, plan s4p4 (39,9 → 42,0 s), corrigé le 20 décembre** : Bernard était coupé à moitié au bord gauche pendant « Ticket doré, édition limitée ! ». La caméra est décalée vers lui et le champ un peu élargi (`video/histoire/blocs/conte/file/plans.ts`) : Bernard et la mariée sont entiers. Seules les images de ce plan ont été re-rendues puis remises à leur place (PSNR 43 à 48 dB aux raccords, piste son identique bit à bit). Le contrôle complet de C a été refait sur le fichier final (planches, pleine résolution à 40,2 / 41,0 / 41,9 s, son, synchro, transcription).
5. **A, en-tête du découpage** : il annonçait 265 mots ; le compte réel des mots dits est 257. C'est corrigé.

## Limites connues (non bloquantes)

- Aucune voix ni aucun mixage n'a été écouté par un humain. Les contrôles du son sont des mesures : niveaux, silences, crêtes, transcription.
- **A** :
  - la nuit est très sombre par endroits (s5p2, s7p1), et le chien noir se lit surtout à sa silhouette ;
  - à 23,3 et 24,4 s, un point lumineux près du museau : c'est la lanterne de la cabine derrière ;
  - dans le flash-back (51,9 s), deux hublots de la coque passent près du mot sous-titré.
- **B** :
  - à 34,5 s, le soleil fait un fort halo derrière la mesureuse ;
  - l'affiche « RÈGLE N°16 / DEMAIN » est visible dans le décor dès la place, en teaser.
- **C** :
  - à 64,5 s, il est petit dans son guichet, en partie caché par la mariée ;
  - à 71,3 s, un passant traverse le premier plan.
- **C ressemble au sketch du lot 23** (`humour-commissariat`), qui avait aussi des tickets. C'est le concept imposé par la consigne du jour (tickets coupe-file, « GUICHET HUMAIN — PRIORITÉ ABSOLUE »). Le décor, les personnages et les gags sont nouveaux.

## Non fait, volontairement

- Aucune publication en ligne.
- Aucune vidéo longue lancée (samedi).
