# Longue 2 : « Sept vies » (combien de temps vit chaque être)

**Principe :** sept vies, de cinq minutes à l'infini. Une vie = un chapitre = un short (ep006 à ep012). `liens002` = ouverture, passages et fin.
**Hook de la longue :** « Sept vies. La première dure cinq minutes. La dernière, elle finit jamais. »

| Chapitre | Sujet | Monde 3D prévu | Script | Données | 3D |
|---|---|---|---|---|---|
| ep006 | L'éphémère, 5 minutes | mare géante, de l'aube à la nuit | fait | à confirmer | **faite**, images vues en vertical et en large |
| ep007 | La souris et l'éléphant, un milliard de battements | usine de cœurs géants, rouge et acier | fait | presque : reste 600 et 30 coups/min | **faite** le 27 déc., images vues en vertical et en large |
| ep008 | Le chien, un an = 31 ans | quartier au soleil, jardin, niche, marches de l'âge | fait | **confirmées** | **faite** le 28 déc., 29 plans, images vues en vertical et en large |
| ep009 | Le viager de la mamie, 122 ans | petite ville du Sud, saisons qui filent | fait | presque : reste la tour Eiffel | à faire |
| ep010 | Le requin du Groenland, 272 ans au moins | banquise vue par-dessous, frise du temps au-dessus | fait | à moitié : voir data.json | à faire |
| ep011 | L'arbre de 4 900 ans | montagne sèche sous les étoiles | fait | à moitié : voir data.json | à faire |
| ep012 | La méduse qui recommence | lagon rose lumineux | fait | presque : reste « pas de cerveau » | à faire |
| liens002 | Passages | sept portes ou sept bougies | fait | rien | à faire |

Durée estimée : 8 min 15. Voix : 8 895 lettres, soit environ 9 800 crédits ElevenLabs.

## À faire, dans l'ordre
1. Voix : attendre la réponse de Gabriel (retours.md). NE RIEN fabriquer avant.
2. Confirmer les faits marqués « À VÉRIFIER » ou « 2e source » dans chaque `data.json` (15 appels web par passage). Corriger le script si un fait tombe.
3. 3D : un chapitre par passage, dans l'ordre. **Prochain : ep009.** Modèles : `src/ep008` + `src/lib/quartier.tsx`, `src/ep006` + `src/lib/mare.tsx`, `src/ep007` + `src/lib/usine.tsx`. Se caler sur le minutage estimé (`python3 tools/voix-estime.py ep007`).
4. Ensuite `son.json`, miniatures, bios. Après la vraie voix : `voix-importe.py` remplace le minutage, revoir une image par plan.

## Pages déjà trouvées, à ouvrir au prochain passage (chercher d'abord, voir « Pièges » dans CLAUDE.md)
- ep006 : dc.statelibrary.sc.gov (Dolania), bugswithmike.com (Dolania americana), entnemdept.ufl.edu chapitre 37.
- ep009 : chercher la date d'ouverture de la tour Eiffel (1889).
- ep010 : ox.ac.uk/node/510994, scientificamerican.com, pbs.org/nova ; vitesse : livescience.com/21987, scholar.uwindsor.ca/glierpub/385.
- ep011 : adresse secrète : theweek.com/speedreads/620314 ; mammouths : nationalgeographic.com, earthsky.org.
- ep012 : pas de cerveau : discovermagazine.com, utmsi.utexas.edu.

## Les 10 hooks du chapitre 1
1. **Dans cinq minutes, elle est morte.** (gardé : danger, délai, on veut voir la suite)
2. Elle est née ce matin. Elle a déjà tout fait.
3. Toute sa vie tient dans cette vidéo.
4. Elle a même pas de bouche.
5. Son premier vol, c'est aussi le dernier.
6. Des mois à attendre, pour cinq minutes.
7. T'as cinq minutes pour tout vivre. Go.
8. Ta pause café, c'est toute sa vie.
9. Elle va se marier et mourir avant ton prochain café.
10. Huit millions de fois ta vie, à l'envers.

## Remarques
- L'idée « À quel étage ta vie s'arrête ? » est écartée : trop proche de longue001 (ascenseur) et d'ep002 (million et milliard de secondes).
- ep009 : aucun nom dit, aucun visage réel, ton respectueux.
- ep007 : la fin dit « depuis le début de cette histoire » (et pas « de la vidéo ») pour rester vraie dans la longue ET dans le short. Le compteur « TON CŒUR » repart à 1 au début du chapitre.
- ep007 et ep008 : rester sur « en gros », « une moyenne », « la courbe des labradors ».
