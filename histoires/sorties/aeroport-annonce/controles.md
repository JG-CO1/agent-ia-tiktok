### Contrôle qualité réel (vidéo A, « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom »)

Contrôles faits sur le MP4 livré :
- FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s sur toute la durée) ;
- planches serrées autour des défauts trouvés ;
- avant le rendu complet, sur les planches des 37 plans (planches v3, v4 et v5).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 42,9 Mo |
| Durée | 80,7 s (dans 60–90 s), 254 mots, voix jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −17,2 LUFS intégrés, LRA 3,1 LU, crête −3,9 dBFS |
| Accroche 0–1 s | Hall de nuit, Léo et son manteau bleu sous le panneau « NE RÉPONDEZ JAMAIS À UNE ANNONCE QUI PRONONCE VOTRE PRÉNOM ». La première phrase est dite dès la première seconde. |
| Annonces | Elles sont rapportées par le narrateur (aucune voix féminine artificielle). Elles s'affichent sur les écrans : « PASSAGER LÉO / PRÉSENTEZ-VOUS PORTE 7 », puis « PORTE 7 / 13/12/2002 ». Carillons et grésillements des haut-parleurs. |
| Sous-titres | 1 mot à la fois, blanc à contour noir, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix. Mots clés en jaune (PRÉNOM, SEPT, MANTEAU, MAMAN) ou en rouge (JAMAIS, RÉPONDS, DISPARU). Lisibles sur toutes les images de la planche. |
| Fin | Le message « Maman : L'homme au manteau bleu avait tes yeux, tu sais. » est lisible à l'écran (≈ 69,4–73,1 s). Puis le décollage, et la question finale « Et toi, tu aurais répondu ? », dite et affichée. |
| Rythme | 37 plans pour 80,7 s : un nouveau plan toutes les 2,2 s en moyenne |
| Son | La musique « Numbers » reste discrète sous la voix. 13 sons : carillons, grésillements, arrêt net, extinction rangée par rangée, retour des lumières, vibration du téléphone, décollage. |

**Cadrage dézoomé, vérifié sur la planche contact**
- Le terminal se lit sur la grande majorité des plans : comptoirs d'enregistrement, tableau des départs, portique, salle d'embarquement porte 7 avec les avions derrière les baies, cabine des annonces.
- Léo est filmé en pied ou en plan moyen.
- 4 gros plans sur 37, soit environ 1 sur 9, réservés aux moments clés :
  - la reconnaissance de la voix ;
  - l'enfant sous les sièges ;
  - le petit avion en plastique ;
  - le message de Maman.

**Défauts trouvés et corrigés**
1. **Passant qui traversait l'image (vidéo complète, ≈ 68,1–68,5 s).** Au début du plan s9p3 (« Mon téléphone vibre »), un passant en violet passait devant la caméra, restée à hauteur d'homme. L'image était entièrement violette pendant environ 12 images. La caméra a été montée (3,6 au lieu de 1,7) et rapprochée. Le plan a été rendu à nouveau seul (images 2040 à 2079), puis raccordé à l'image près sans toucher au son, et contrôlé image par image.
2. **Défauts vus sur les planches avant le rendu complet** (corrigés par l'agent du monde) :
   - pieds sous les sous-titres ;
   - bandeau et reflets sur le tableau ;
   - agent de sûreté qui bouchait un plan ;
   - rambarde qui cachait Léo ;
   - caméra placée à l'intérieur d'un pilier ;
   - plans trop sombres ;
   - feux d'avions trop forts.

**Défauts mineurs restants (assumés)**
- s2p1 : aucun avion n'est visible par les baies.
- s7p4 : la tête de l'enfant est coupée en haut (gros plan).
- s8p4 : la mère n'est pas visible derrière la vitre. Elle apparaît au plan suivant.
- Le retour des lumières (≈ 67 s) se lit comme un passage du noir au plein jour, sans vague nette.
- s10p3 : le décollage est petit dans le cadre.
