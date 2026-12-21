# Rapport de production — lot 31 (dimanche 20 décembre 2026, livré le 21)

Trois Shorts verticaux pour YouTube Shorts et TikTok, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ;
- montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ;
- bruitages synthétisés par programmation ;
- **musique de marque** originale, validée par Gabriel : version mélancolique pour A et B, version rapide pour C, au gain 0,30, toujours sous les voix.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe. Aucun logo ni élément de Roblox, FiveM ou GTA, aucune interface de jeu. Personnages et décors originaux.

Compteur de règles : 15 → **16** (`histoires/compteur-regles.txt`). La vidéo C n'y touche pas : le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion (forêt) | B — règle n°16 | C — humour |
|---|---|---|---|
| Dossier | `output/video_A_foret/` | `output/video_B_regle_16/` | `output/video_C_permis_de_s_asseoir/` |
| Titre | Dans cette forêt, il est interdit de parler à voix haute : les arbres retiennent tout (85/100) | Règle n°16 de la ville : chaque nuit, ta maison marche vers la personne que tu aimes le plus (92/100) | Dans cette ville, tout le monde a le permis de s'asseoir… sauf moi 🪑😤😂 (70/100) |
| Ton | touchant et mystérieux | tendre | sketch absurde |
| Durée | 88,2 s | 86,0 s | 86,7 s |
| Mots dits | 243 (narratrice à la 1re personne, 4 voix) | 248 (narrateur à la 1re personne, 3 voix) | 205 (dialogues, 4 voix) |
| Plans | 49 | 39 | 53 |
| Taille | 73,7 Mo | 63,7 Mo | 76,5 Mo |
| Question finale (dite en dernier) | Et toi, qu'est-ce que tu voudrais qu'un arbre garde pour toi ? | Et toi, vers qui ta maison marcherait cette nuit ? | Et toi, tu l'aurais eu, ton permis de s'asseoir ? |
| Hashtags | #Shorts #Foret #Storytime #GrandMere #InThisTown | #Shorts #Regle16 #InThisTown #Storytime #Famille | #Shorts #Humour #Sketch #Absurde #SaufMoi |
| Miniature (une seule) | « INTERDIT DE PARLER » | « MA MAISON MARCHE » | « NON CONFORME » |
| Rendu | fait, 1 plan refait, contrôlé | fait, 3 plans refaits, contrôlé | fait, contrôlé |
| Voix | ElevenLabs, 4 voix | ElevenLabs, 3 voix | ElevenLabs, 4 voix |
| Musique | marque, mélancolique, 0,30 | marque, mélancolique, 0,30 | marque, rapide, 0,30 |

### Fichiers de chaque vidéo

| | A | B | C |
|---|---|---|---|
| MP4 final | `output/video_A_foret/video_finale.mp4` | `output/video_B_regle_16/video_finale.mp4` | `output/video_C_permis_de_s_asseoir/video_finale.mp4` |
| Copie de montage | `videos/video-67-foret-chene/final.mp4` | `videos/video-68-regle-maisons/final.mp4` | `videos/video-69-humour-permis-assis/final.mp4` |
| Script | `output/video_A_foret/script.txt` | `output/video_B_regle_16/script.txt` | `output/video_C_permis_de_s_asseoir/script.txt` |
| Découpage scène par scène | `output/video_A_foret/decoupage.md` | `output/video_B_regle_16/decoupage.md` | `output/video_C_permis_de_s_asseoir/decoupage.md` |
| Miniature | `output/video_A_foret/miniature.jpg` | `output/video_B_regle_16/miniature.jpg` | `output/video_C_permis_de_s_asseoir/miniature.jpg` |

Chaque dossier contient aussi :
- `publication.txt` : titre, BIO, question et 5 hashtags ;
- `description.txt` et `hashtags.txt` ;
- `scenes.json` et `sous_titres.srt` ;
- `controles.md` : les contrôles détaillés et les limites connues ;
- `src/` : récit, minutage et sous-titres.

Dans `output/lot31_commun/` :
- `scripts_complets.md` : les trois scripts complets ;
- `audio/` : les voix et les bruitages ;
- `rendu.sh` : les commandes de reproduction (rendu par tranches, voir plus bas).

## Les histoires

- **A** (touchant, mystérieux) : dans cette forêt, il est interdit de parler à voix haute, parce que les arbres retiennent tout. En collant l'oreille contre une écorce, on entend les voix d'autrefois : un chasseur qui éternue, un enfant qui compte, une demande en mariage.
  - Margot, 12 ans, passe ses vacances chez sa grand-mère, qui oublie son prénom depuis un an.
  - Les bûcherons marquent d'une croix rouge le grand chêne, qui sera abattu le lendemain.
  - **Retournement** : la nuit, Margot entend dans le chêne la voix de sa grand-mère, trois ans plus tôt : « Garde-la pour moi. Elle s'appelle Margot. » Chaque semaine, elle venait confier au chêne tout ce qu'elle savait de sa petite-fille. Le lendemain, devant les bûcherons, la grand-mère pose l'oreille contre l'arbre et dit : « Margot. »
- **B** (tendre) : chaque nuit, ta maison fait un pas vers la personne que tu aimes le plus.
  - Démonstrations : la boulangère collée au facteur, le maire devant la pâtisserie, la maison de monsieur Joseph devant la tombe de sa femme.
  - Le narrateur, 12 ans, dit qu'il n'aime personne : sa maison n'a jamais bougé.
  - Le problème grandit : une nuit, elle traverse la rue, puis va chaque nuit un peu plus loin vers la ligne blanche. Selon l'inspectrice du cadastre, si elle la franchit, la ville l'oublie. Papa cloue les portes ; elle avance quand même.
  - **Retournement** : derrière la ligne se trouve la cabane éclairée de l'oncle Jo, parti il y a quatre ans après une dispute avec papa. Sur sa table, il y a quatre cartes d'anniversaire jamais envoyées. C'est lui qui lui a appris le vélo et la nage. Papa vient à pied, et la cabane fait un pas vers eux.
- **C** (sketch) : à Debout-les-Bains, il faut un permis pour s'asseoir, et tout le monde l'a, même le chien, sauf Lucien.
  - Gag récurrent : « ASSISE NON CONFORME ! » avec un coup de tampon, 6 fois.
  - Épreuves : la chaise invisible, les chaises musicales contre le club des mamies (prise de catch), le tabouret à une patte en récitant l'alphabet à l'envers.
  - Lucien jette toutes les chaises dans la benne et s'assoit par terre : amende pour « stationnement assis non autorisé ».
  - **Retournement** : l'inspectrice n'a pas de permis et ne s'est pas assise depuis onze ans. Lucien lui tend la dernière chaise, elle s'assoit… et se verbalise elle-même : « Madame… vous venez de vous verbaliser vous-même. »
  - L'ambiance est celle d'un jeu de rôle urbain, mais sans aucun personnage, logo ni dialogue de FiveM ou GTA.

**Famille** :
- A : une petite-fille et sa grand-mère.
- B : un neveu, son oncle et son père.
- Aucune maman dans le lot.

## Voix : qui parle, et l'alternance homme / femme

| | Rôle principal | Autres voix |
|---|---|---|
| A | narratrice Margot : « Jeanne » (femme) | grand-mère : « Grandma Clo » (femme âgée) ; vieil homme du chêne : « Raphael » ; bûcheron : « David » |
| B | narrateur : « Jeunot » (homme jeune) | inspectrice du cadastre : « Clara Dupont » (femme) ; oncle Jo : « Raphael » |
| C | héros Lucien : « Leo » (homme) | inspectrice : « Sarah » (femme, froide et autoritaire) ; mamie : « Grandma Clo » (femme âgée) ; passant : « Raphael » |

Chaque personnage féminin a une voix féminine ElevenLabs, et dans une même vidéo deux femmes n'ont jamais la même voix. Aucune voix locale.

**Consigne d'alternance (reçue pendant la production)** :
- **Lot 31** : laissé tel quel, car les voix étaient déjà faites et respectent l'alternance d'une vidéo à l'autre :
  - A : narratrice ;
  - B : narrateur ;
  - C : héros homme, avec un casting mixte (deux femmes, deux hommes).
- **Le ton varie** : touchant et mystérieux pour A, tendre pour B, chacun avec son retournement émotionnel. Aucune des deux histoires n'est seulement triste.
- **Lot 32 prévu** :
  - A avec un narrateur ;
  - B avec une narratrice ;
  - C avec une héroïne principale et un casting mixte ;
  - un ton encore différent.

## Fidélisation

- **B** : juste avant la question finale, la voix dit « Abonne-toi, sinon la ville t'oubliera. Règle n°17, demain. ». À l'image apparaissent l'affiche « RÈGLE N°17 / DEMAIN ? » et le bouton « S'ABONNER » dessiné par programmation, sans logo. La BIO ajoute « Règle n°17 demain : abonne-toi pour devenir habitant de la ville. ».
- **A** : la BIO ajoute « Règle n°17 de la ville demain sur la chaîne. ».
- **BIO des trois** : 2 phrases d'accroche, la question, puis 5 hashtags, #Shorts en premier.
- **Accroche en moins de 3 s** :
  - A : le randonneur qui crie dans la forêt interdite ;
  - B : « RÈGLE N°16 » et la boulangerie qui marche ;
  - C : Lucien aux pieds fumants devant le panneau « INTERDIT DE S'ASSEOIR SANS PERMIS ».

## Contrôle qualité technique (sur les fichiers finaux)

Outils :
- ffprobe, décodage complet et comptage des images une à une ;
- blackdetect, freezedetect, silencedetect, ebur128 (intensité et crête vraie) ;
- détection des changements d'image (scdet), comparée aux débuts de plans ; tout écart est relu image par image ;
- 2 planches contact de 30 images par vidéo, plus des images relues de près aux moments clés ;
- transcription automatique (ElevenLabs Scribe) de la voix, comparée au minutage des sous-titres, et `verifier-synchro`.

| | A | B | C |
|---|---|---|---|
| Format | 1080×1920, 30 i/s | 1080×1920, 30 i/s | 1080×1920, 30 i/s |
| Codecs | H.264 High + AAC LC 48 kHz stéréo | idem | idem |
| Images (comptées) | 2 646 | 2 580 | 2 601 |
| Décodage complet | sans erreur | sans erreur | sans erreur |
| Images noires / figées > 1,5 s | aucune | aucune | aucune |
| Coupes hors début de plan (scdet) | 1, voulue (éclat doré à 62,3 s) | aucune | aucune |
| Silence > 0,3 s sous −45 dB | aucun | aucun | aucun |
| Intensité intégrée | −16,4 LUFS | −16,4 LUFS | −16,6 LUFS |
| Crête vraie | −2,9 dBFS | −3,9 dBFS | −3,7 dBFS |
| Voix (médiane pendant les mots) | −16,0 dB | −15,6 dB | −17,3 dB |
| Fond dans les pauses de la voix | −32,1 dB | −26,2 dB | pas de pause ≥ 0,3 s |
| Transcription = script | oui (240/243 mots appariés) | oui (245/248) | oui (194/205) |
| Avance des sous-titres sur la voix | 0,16 s (95 % < 0,23 s) | 0,16 s (95 % < 0,23 s) | 0,16 s (95 % < 0,24 s) |
| Taille < 100 Mo | 73,7 Mo | 63,7 Mo | 76,5 Mo |

L'avance de 0,16 s est voulue : le mot s'affiche juste avant d'être entendu. En C, les mots non appariés sont des cris et des répliques très courtes (« Aïe ! », « Aaah… », « Z… Y… X… »).

**Le retournement est présent et lisible à l'image dans chaque vidéo :**
- A : « Margot. » dit par la grand-mère, avec un gros plan et une larme (77,2 s) ;
- B : les quatre cartes « BON ANNIVERSAIRE MON GRAND ! » de 9 à 12 ans (57,7 s) ;
- C : la machine de l'inspectrice qui imprime son propre ticket, puis « Madame… vous venez de vous verbaliser vous-même » (77 à 82 s).

**Bruitages** (tous synthétisés dans ce dépôt, calés sur l'action) :
- A : 30 (26 propres à la forêt + 4 communs) : vent, oiseaux, ruisseau, chuchotements, ondes des voix d'autrefois, tronçonneuse, bombe de peinture, pluie, cœur, sting.
- B : 24 : maison qui se lève, pas de maison, maison qui se pose, marteau de papa, mètre ruban, porte de la cabane, feu de bois, cartes, cœur, sting.
- C : 28 : tampon « kachonk », contravention, sifflet, boing, chute, avalanche de chaises dans la benne, tabouret qui grince, morse des genoux, roulement de tambour, fanfare, sting.

**Miniatures** : une seule par vidéo (`miniature.jpg`). Chacune :
- fait 1080×1920 et moins de 2 Mo (0,68 / 0,69 / 0,77 Mo) ;
- a été ouverte et vérifiée :
  - gros plan expressif, couleurs saturées ;
  - 2 à 4 mots énormes ;
  - rien dans les 12 % du haut ni dans les 20 % du bas ;
  - retournement non révélé.

## Musique de marque (consigne permanente)

- **Musique de marque originale**, composée en local par ce projet (`src/audio/synth-marque.ts`) puis validée par Gabriel. Aucun morceau externe.
- **Versions utilisées** :
  - mélancolique (`video/public/musique/marque-melancolique-boucle.wav`) pour A et B ;
  - rapide (`marque-rapide-boucle.wav`) pour C.
- **Un seul gain linéaire de 0,30** (`NIVEAU_MUSIQUE`), appliqué par l'aide commune `musiqueMarque()` (`video/histoire/blocs/conte/marque.ts`). Les trois `sons.ts` du lot l'utilisent. La musique baisse un peu sous les répliques et pendant la révélation, sans jamais couper.
- **Pour les prochains lots** : elle reste la musique par défaut (mélancolique pour les histoires et les vidéos longues, rapide pour l'humour).

## Méthode de rendu : par tranches

- **Pourquoi** : un rendu complet d'environ 2 600 images prend plus de 2 h (2,4 à 3,1 s par image) et dépassait la limite d'une tâche.
- **Comment** : chaque vidéo a été rendue par tranches de 300 images, une seule à la fois (concurrence 1). La piste son a été rendue à part. Les tranches ont ensuite été recollées sans leurs pistes son vides, et la piste son a été ajoutée par-dessus.
- **Piège corrigé** : un premier recollage, qui gardait les pistes son vides des tranches, perdait 5 images. Il a été refait ainsi. Le nombre d'images est recompté sur chaque fichier final.
- **Reproduction** : `output/lot31_commun/rendu.sh` reproduit cette méthode. `scripts/sortie-lot31.ts` ne l'écrase plus par une version simplifiée.

## Problèmes trouvés et corrigés

1. **A, plan final s7p11** : la caméra reculait hors de la clairière, et un bloc de feuillage passait devant l'objectif pendant 0,4 s sur la question finale.
   - Correctif : le plan est devenu une montée verticale qui reste dans la clairière.
   - Vérification : ses 61 images ont été relues une à une.
2. **B, trois défauts d'image** trouvés au premier rendu par la détection des changements d'image puis la lecture image par image (`video/histoire/blocs/conte/maisons/`). Les tranches concernées ont été rendues à nouveau ; la piste son est inchangée.
   - **30,2–30,5 s (s5p1)** : six images presque noires. La caméra était dans la rangée de maisons d'en face, et son suivi lissé tenait compte de la place de la maison avant la coupe.
     - Correctif : caméra de l'autre côté de la chaussée, suivi limité au début du plan.
   - **47,8 s (s6p3)** : l'oncle Jo apparaissait d'un coup sur le perron.
     - Correctif : il sort maintenant de la cabane pendant que la porte s'ouvre.
   - **62,0 s (s7p1)** : un réverbère noir balayait l'image, et le petit sortait du cadre quelques images.
     - Correctif : caméra rapprochée, suivi limité au début du plan.
   - Vérification : les trois passages ont été relus image par image sur le fichier final, et toutes les coupes tombent sur un début de plan.
3. **Miniature C** : le texte du premier essai était trop grand. Il est devenu « NON CONFORME », sur la façade jaune.

## Limites connues (non bloquantes)

- Aucune voix ni aucun mixage n'a été écouté par un humain. Les contrôles du son sont des mesures : niveaux, silences, crêtes, transcription.
- **A** :
  - Margot de dos dans quelques plans (38,6 s, 79,8 s) ;
  - un bûcheron coupé au bord droit à 71 s ;
  - piquets de barrière très clairs à 35,7 s ;
  - croix rouge un peu floue sur la miniature.
- **B** :
  - le gros plan de la patte (2,3 s) est sombre ;
  - l'inspectrice est de dos ou de profil dans deux plans ;
  - le visage de papa est caché dans un plan ;
  - une roue de vélo touche le bord bas dans un souvenir ;
  - une moufle blanche très claire ;
  - un reflet sur un chapeau ;
  - sur la miniature, la maison est peu visible et le narrateur est coupé à gauche.
- **C** :
  - un halo près du cadran (32,9 s) ;
  - les 2 ou 3 dernières images du plan s5p3 (vers 54,1 s) montrent la rue sans Lucien ;
  - sur la miniature, la marque du tampon sur le front est en partie cachée, et l'inspectrice paraît assez neutre.

## Non fait, volontairement

- Aucune publication en ligne.
- Aucun extrait audio de TEMPOREX : la musique de marque le remplace.
- Les voix du lot 31 n'ont pas été refaites pour l'alternance : elle était déjà respectée d'une vidéo à l'autre. Elle s'applique dès le lot 32.
