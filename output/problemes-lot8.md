# Lot 8 — vidéo reggae : points d'attention

- **Voix** : voix d'homme ElevenLabs « Hugo » (voice_id de `config/chaine.json`), débit 1,06 × accélération 1,08. Aucune voix de femme, aucun Piper. La clé et les crédits ont suffi.
- **Durée** : 56,8 s (184 mots), sous les 60 s sans resserrer le texte.
- **Musique** : reggae original composé par programmation (`src/audio/synth-reggae.ts`, ~75 BPM, Am–Dm–G–C, one drop, basse ronde, skank sur les contretemps, orgue bubble) ; aucun morceau existant, aucun téléchargement. 13 boucles de 12,8 s (4 mesures) pilotées par le découpage de la direction musicale : reggae immédiat, one drop, accent sur l'aspirateur, **coupure totale sur « perdu » + pluie**, basse étouffée, retour progressif, mystère à 50 %, demi-seconde de silence avant « C'était mon chien », retour explosif, final festif et arrêt net sur la question.
- **Contrôle de mix (mesuré sur le signal)** : soustraction de la voix de l'audio final → musique et bruitages restent ≥ 10 dB sous la voix partout ; musique coupée à « perdu » (résidu −42 dB contre −20 dB de voix, pluie seule) ; silence de 0,5 s avant « C'était mon chien » (résidu −61 dB). Pic −4,0 dBFS, −17,1 LUFS.
- **Non écouté par une oreille humaine** : les sons sont validés à la mesure uniquement ; à écouter avant publication.
- **Synchronisation** : recalage `decalage_mots` = −0,13 s ; médiane résiduelle sous-titres/voix −0,21 s (écart max `verifier-synchro` 0,076 s), même famille que les lots 4, 5 et 7.
- **Correctif moteur** : `<Audio loop>` de Remotion répétait la courbe de volume à chaque boucle ; `video/histoire/Blocs.tsx` utilise désormais `loopVolumeCurveBehavior="extend"`. Cela change le mixage des vidéos qui bouclent des musiques avec enveloppe (danse-miroir du lot 7, bruits phonk du lot 6…) **si on les re-rend** ; les MP4 déjà livrés ne sont pas modifiés.
- **Fichier** : video.mp4 ≈ 44 Mo.
- **Qualité visuelle** : aucune image noire ni figée détectée, 1704 images sans glitch suspect. Mains/visages en cubes très stylisés, comme dans les autres lots.
- **Publication** : rien n'a été publié. Jeton YouTube d'une autre chaîne (PIlot-IA, refusé par la garde de `src/publish/videos.ts`), TikTok en 401 `scope_not_authorized` : Gabriel doit lancer `npm run fm -- auth youtube` avec le compte histoire-roblox puis `npm run fm -- secrets-github`.
