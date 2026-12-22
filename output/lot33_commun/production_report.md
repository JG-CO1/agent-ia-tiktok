# Rapport de production — lot 33 (22 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts et TikTok, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ;
- montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; dans chaque vidéo, chaque personnage a sa propre voix, et chaque personnage féminin une voix féminine ;
- bruitages synthétisés par programmation (31 sons pour A, 31 pour B, 39 pour C) ;
- musique de marque originale : version mélancolique pour A et B, version rapide pour C, au gain 0,30, toujours sous les voix.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe. Aucun logo ni élément de Roblox, FiveM ou GTA. Personnages et décors originaux. Rien n'a été publié en ligne.

Compteur de règles : 17 → **18** (`histoires/compteur-regles.txt`), par la vidéo B seule. Le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion (patinoire) | B — règle n°18 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_patinoire/VIDEO_A_PATINOIRE_DEUXIEME_TRACE.mp4` | `output/video_B_regle_18/VIDEO_B_REGLE_18.mp4` | `output/video_C_commentateurs/VIDEO_C_COMMENTATEURS.mp4` |
| Titre | Dans cette patinoire, si tu patines seule, une deuxième trace apparaît à côté de la tienne (90/100) | Règle n°18 de la ville : garde une chaise vide… qui s'y assoit devient de ta famille (84/100) | Dans ma ville, deux commentateurs sportifs commentent toute ma vie… (71/100) |
| Durée réelle | 76,4 s (2291 images) | 76,9 s (2308 images) | 83,2 s (2495 images) |
| Mots dits | 220 (narratrice à la 1re personne, 2 voix) | 238 (narrateur à la 1re personne, 2 voix) | 211 (dialogues, 4 voix) |
| Personnages | Jade, 15 ans, et sa petite sœur Lou | Sacha, 13 ans, et son « oncle » Basile | Norbert (héros), Jacky et Brigitte (commentateurs), Clémence |
| Plans | 39 | 47 | 56 |
| Twist / chute | Lou trace la deuxième ligne, assise sur une chaise de cuisine montée sur des lames de patins | la chaise vide, repeinte en marron, est celle de Sacha : c'est lui qui s'est assis, un soir de neige | Clémence, la voisine, est elle aussi commentatrice |
| Question finale | Et toi, tu aurais suivi la deuxième trace ? | Et toi, qui aurait le droit de s'asseoir à ta table ? | Et toi, quel moment de ta vie mérite un ralenti ? |
| Hashtags | #Shorts #Storytime #PetiteSoeur #Patinoire #Famille #InThisTown | #Shorts #Regle18 #InThisTown #Storytime #Oncle #Famille | #Shorts #Humour #Sketch #Absurde #Commentateur #SaufMoi |
| Miniature (une seule, 1080×1920) | « QUI ME SUIT ? » | « ELLE EST PRISE » | « TOUTE MA VIE » |

Alternance des voix : A narratrice, B narrateur, C héros masculin (le lot 32 était inversé).

## Contrôles réels (sur les MP4 livrés)

Détail dans le `controles.md` de chaque dossier : nombre d'images, décodage complet, images noires ou figées, silences, volume, synchronisation des voix, coupes, images-flash, et une image regardée pour chaque plan.
Volume : A −16,5 LUFS, B −16,6 LUFS, C −16,7 LUFS ; crêtes entre −3,8 et −4,3 dBFS.

## Problèmes rencontrés et corrections

- **Images-flash** : B avait été livrée avec dix images isolées montrant déjà le plan suivant. Mon premier contrôle ne les voyait pas. Elles sont réparées, la cause est corrigée dans le code et un contrôle dédié (`scripts/lots/flashs.py`) s'applique maintenant à chaque vidéo. C en avait six, réparées avant livraison ; A aucune.
- **A, visage effacé par la lumière** : à « j'ai désobéi », Jade traversait la lampe d'appoint et son visage disparaissait dans un halo pendant une demi-seconde. Les mesures ne le signalaient pas : vu à la revue des images. La lampe recule maintenant devant elle et le passage a été refait.
- **A, visage de Lou en retard** : quand elle sort de l'ombre, sa tête restait sans visage pendant quelques images. Corrigé et refait.
- **A, luminosité au recollage** : au premier recollage, deux tranches étaient devenues un peu plus ternes que le reste (changement de plage de luminosité). Refait dans le bon format ; `rendu-lot.sh` corrigé.
- **Redémarrage de la machine** pendant les rendus : seule la tranche en cours a été perdue.

## Limites connues (acceptées)

- A : le gros plan des lames montre surtout des jambes sombres en haut du cadre ; le doigt sur les lèvres du gardien ressemble à un poing ; Jade passe une demi-seconde devant Lou.
- B : Basile coupé au bord du cadre vers 27 et 45 s ; les dix Noëls défilent vite (2,4 s).
- C : Jacky passe brièvement derrière le tableau des scores ; un commentateur parfois coupé au bord du cadre dans la cuisine ; 211 mots, car la limite de 90 s passe avant le minimum de mots en humour.
- Le mixage n'a pas été écouté par une personne : seules des mesures ont été faites.
