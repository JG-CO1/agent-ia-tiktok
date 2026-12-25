# Musique de marque — note de création (20 décembre 2026)

**Statut : proposition, en attente de validation par Gabriel.** Tant qu'elle n'est pas validée, les vidéos gardent la musique
locale « Numbers » au gain 0,30. Une fois validée, cette musique devient la musique par défaut de tous les Shorts et vidéos longues.

## Ce qui est livré

| Fichier | Contenu |
|---|---|
| `video/public/musique/marque-melancolique.wav` | Version 1, mélancolique (WAV 44,1 kHz, 16 bits, stéréo, 106,667 s, fondus d'entrée 3 s et de sortie 5 s) |
| `video/public/musique/marque-rapide.wav` | Version 2, rapide (WAV 44,1 kHz, 16 bits, stéréo, 108,387 s, fondus d'entrée 1,5 s et de sortie 4 s) |
| `output/musique_marque/marque-melancolique.mp3` | Version 1 en MP3 192 kb/s |
| `output/musique_marque/marque-rapide.mp3` | Version 2 en MP3 192 kb/s |
| `output/musique_marque/essai-voix-melancolique.mp3` | Essai d'écoute (35 s) : voix de la vidéo A du lot 31 + version 1 au gain 0,30, sans ducking |
| `output/musique_marque/essai-voix-rapide.mp3` | Essai d'écoute (35 s) : voix de la vidéo C du lot 31 + version 2 au gain 0,30, sans ducking |

Les deux morceaux sont générés par programme, en local, par `npx tsx scripts/gen-musique-marque.ts` à partir de
`src/audio/synth-marque.ts`. La même commande avec `--boucle <dossier>` écrit aussi les boucles parfaites sans fondu, prévues pour
enchaîner le morceau dans les vidéos longues. Le calcul est déterministe : la même commande redonne exactement les mêmes fichiers.

## Comment c'est fait

- **Synthèse pure.** Tous les instruments sont calculés par des formules mathématiques :
  - le piano par synthèse additive : partiels légèrement inharmoniques, deux cordes désaccordées, marteau feutré ;
  - la cloche douce et le lead façon marimba par des partiels qui décroissent ;
  - la nappe par des tables d'onde en dents de scie filtrées ;
  - la basse et les accords staccato par des oscillateurs filtrés ;
  - la batterie à partir de sinus et de bruit filtré ;
  - la réverbération par un algorithme simple de type Freeverb.
- **Rien d'extérieur.** Aucun échantillon, aucun extrait, aucun fichier audio extérieur, aucun générateur de musique par IA.
- **Aucune reprise.** Aucune mélodie, aucun rythme et aucun arrangement ne sont repris de TEMPOREX (« Numbers ») ni d'un autre morceau. Le motif, les phrases et l'arrangement ont été écrits pour ce projet, note par note, dans le code (`MOTIF`, `REPONSES`, `REP`, `CYCLE`).
- **Limite honnête.** Les enchaînements d'accords utilisés sont des grilles courantes, qui n'appartiennent à personne. Un motif de 4 notes ne peut pas être garanti absent de tout le répertoire mondial. Il a été composé ici sans partir d'aucune œuvre existante, et on peut le changer facilement si Gabriel y entend une ressemblance.

## Le motif signature (commun aux deux versions)

    La4 – Ré5 – Do5 – Fa5
    rythme : brève – brève – longue – très longue   (« ta-ta TAA TAAAA »)
    intervalles : quarte montante, seconde descendante, tierce mineure montante

- **Version mélancolique** : croche, croche, noire, blanche. Le motif monte d'une quarte, se pose et finit plus haut, comme une
  question qui reste en l'air.
- **Version rapide** : croche, croche, noire, noire pointée, avec une attaque boisée.

Les quatre notes appartiennent à la fois à **Ré mineur** (degrés 5 – 1 – ♭7 – ♭3) et à **Fa majeur**, sa tonalité relative (degrés
3 – 6 – 5 – 1). Ce sont donc exactement les mêmes notes dans les deux versions ; seule l'harmonie autour change, triste dans l'une,
joyeuse dans l'autre.

Le motif revient **toutes les 4 mesures** dans les deux versions :
- environ toutes les 13 s dans la version mélancolique ;
- environ toutes les 8 s dans la version rapide.

## Version 1 — MÉLANCOLIQUE (vidéos émotion : A et B)

**Caractéristiques**
- Tonalité : **Ré mineur**.
- Tempo : **72 BPM**, mesure à 4/4.
- Longueur : 32 mesures, soit **106,667 s**.

**Accords** : une grille de 8 mesures, jouée 4 fois.

    Rém | Sib maj7 | Solm7 | La7sus4 → La7 | Fa | Do | Sib | La sus4 → La   (puis retour à Rém)

**Mélodie** : le motif tombe sur les mesures 1 et 5 de la grille. Les réponses du piano sont les suivantes :
- Ré–Do–La sur Sib maj7 ;
- Mi–Ré–Do♯ sur La7 ;
- Mi–Ré–Do sur Do ;
- Ré–Fa sur Sib ;
- La sur La.

**Structure**

| Mesures | Durée | Ce qu'on entend |
|---|---|---|
| 1 à 8 | 0–27 s | Nappe seule et motif à la cloche douce, quelques accords de piano |
| 9 à 16 | 27–53 s | Arpèges de piano en croches, motif et réponses au piano |
| 17 à 24 | 53–80 s | La basse ronde entre, la nappe s'éclaircit, le motif est doublé à la cloche une octave au-dessus, contre-chant très doux |
| 25 à 32 | 80–107 s | Retour au dépouillement, puis le motif au piano et à la cloche. Les dernières mesures (La sus4 → La) ramènent naturellement au Rém du début |

**Instruments** : nappe chaude, piano doux, cloche douce, basse ronde dont les harmoniques restent audibles sur un téléphone,
réverbération ample.

## Version 2 — RAPIDE (humour : C)

**Caractéristiques**
- Tonalité : **Fa majeur**.
- Tempo : **124 BPM**, mesure à 4/4.
- Longueur : 56 mesures, soit **108,387 s**.

**Accords** : une grille de 8 mesures, jouée 7 fois.

    Fa | Rém | Sib | Do | Fa | Lam | Sib | Do7   (puis retour à Fa)

**Mélodie** : le motif tombe sur les mesures 1 et 5 de la grille, joué par le lead façon marimba. Les réponses sont des phrases
courtes et sautillantes : Fa–Mi–Ré–La, Ré–Fa–Ré–Sib, Do–Mi–Sol, etc.

**Structure**

| Mesures | Durée | Ce qu'on entend |
|---|---|---|
| 1 à 8 | 0–15,5 s | Intro : lead, accords légers, charleston, puis basse et grosse caisse |
| 9 à 16 | 15,5–31 s | Partie A complète : grosse caisse, claquements de mains, charleston, basse rebondissante, accords à contretemps |
| 17 à 24 | 31–46 s | Partie B : motif une octave plus haut, doublé à la cloche, shaker, contre-chant pizzicato |
| 25 à 32 | 46–62 s | Pause : claquements de mains, nappe, motif ralenti à la cloche, roulement avant la reprise |
| 33 à 48 | 62–93 s | Parties A et B à nouveau |
| 49 à 56 | 93–108 s | Fin, qui reprend la texture de l'intro et enchaîne sur le début (Do7 → Fa) |

**Instruments** : grosse caisse, claquements de mains, charleston, shaker, basse synthétique « pluck », lead façon marimba,
accords staccato, cloche, nappe pendant la pause.

## Contrôles réalisés

**Longueur et boucle**
- Les deux versions durent plus de 95 s : 106,7 s et 108,4 s.
- Les boucles sont parfaites. Les notes sont écrites sur un tampon circulaire et la réverbération est calculée sur deux tours.
- Au point de bouclage, l'écart entre le dernier et le premier échantillon est de 0,006 à 0,007. C'est du même ordre que l'écart
  habituel entre deux échantillons voisins, donc la jonction ne fait pas de saut.

**Absence de clic**
- Chaque note a une attaque d'au moins 1,5 ms, et les fondus d'entrée et de sortie sont en cosinus.
- Une analyse des sauts d'échantillons, fenêtre par fenêtre, ne relève aucun pic isolé en dehors des attaques de percussion.

**Niveaux mesurés**

| Mesure | Mélancolique | Rapide |
|---|---|---|
| Crête | −1,0 dBFS | −1,0 dBFS |
| Intensité intégrée | −13,6 LUFS | −13,1 LUFS |
| Intensité au gain 0,30 | −24,0 LUFS | −23,7 LUFS |
| Voix du lot 31 | −16,4 LUFS (A) | −16,5 LUFS (C) |
| Écart voix / musique | ≈ 7,5 LU | ≈ 7,5 LU |

- Ces écarts sont mesurés **avant** le ducking que le moteur applique sous la voix, qui augmente encore l'écart.

**Intelligibilité**
- L'essai avec la version rapide, la plus chargée, a été transcrit automatiquement (ElevenLabs Scribe). La transcription reprend le
  texte du sketch mot pour mot.

## Validation et intégration (20/12/2026)

Gabriel a validé les deux versions. Elles sont la musique **par défaut** de tous les Shorts et vidéos longues à partir du lot 31 :
- version mélancolique : récits émotion (A), règles de la ville (B), vidéos longues ;
- version rapide : humour (C) ;
- toujours au gain `NIVEAU_MUSIQUE` = 0,40 depuis le 26 décembre 2026 (0,30 avant), avec ducking sous la voix : la voix reste nettement au-dessus ; coupée 0,8 s juste avant la chute.

**Branchement dans le moteur**
- `video/histoire/blocs/conte/marque.ts` : `musiqueMarque(c, "melancolique" | "rapide", courbe, { duck })` pose UNE piste au gain 0,40 ;
  la `courbe` (0 à 1) dessine entrées, creux et fondu final, avec un coussin qui ne descend jamais à zéro.
- Boucles du moteur, sans fondu, en nombre entier d'images à 30 i/s, pour un raccord exact quand la vidéo dépasse la boucle :
  - `video/public/musique/marque-melancolique-boucle.wav` : 3 200 images (106,667 s), 72 BPM ;
  - `video/public/musique/marque-rapide-boucle.wav` : 3 250 images (108,333 s), tempo ajusté à 403 200 / 3 250 ≈ 124,06 BPM
    (au lieu de 124) pour tomber sur un nombre entier d'images ; l'écart (0,05 %) est inaudible.
- Les fichiers validés (`marque-melancolique.wav`, `marque-rapide.wav` et leurs MP3) sont inchangés : le générateur les réécrit à
  l'identique (empreintes md5 vérifiées).
