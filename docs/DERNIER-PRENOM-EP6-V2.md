# Épisode 6, « Le dernier prénom » : scénario version 2 (2 janvier 2027)

Demande de Gabriel après le combat seul : « Le combat est bizarre, du coup tu me fais le début de l'épisode. Sois cohérent avec le moment du combat. Une bonne fin d'épisode, un bon scénario. Le mec doit gagner le combat à la fin : à un moment il se relève. »

Cette version remplace le tableau de `DERNIER-PRENOM-EP6-V1.md`. Rien n'est publié sans l'accord de Gabriel.

- **Durée** : 1 min 30 au plus, l'histoire dans l'ordre, une quarantaine de plans.
- **La question** (7 premières secondes, un souvenir de l'épisode 1) : ELMA : « Et si un jour, t'es plus fort du tout ? »
- **La réponse** (à la fin) : Maël n'a plus d'ombre du tout. Il se relève quand même : « Tant que j'suis là, personne te touche. » Et il gagne.
- **Les voix** : il reste 3 caractères de crédit jusqu'au 14 janvier. Toutes les répliques sont donc des prises déjà enregistrées (épisodes 1, 2, 3, 4 et 5). Aucun achat.

| Lieu | On voit | On entend |
|---|---|---|
| La ville, en drone | La lune de sang, la tour, et derrière elle une ombre géante au chapeau qui couvre la ville. Une petite lumière orange monte l'escalier | ELMA (souvenir) : Et si un jour, t'es plus fort du tout ? MAËL (souvenir) : Moi ? T'inquiète. Tant que j'suis là, personne te touche. |
| Le haut de l'escalier | Maël arrive sur le cadran par les dernières marches, l'écharpe en feu | le tic-tac de l'horloge |
| Le cadran | Minuit l'attend, Elma derrière lui. Maël charge, son poing ne fait rien. Minuit disparaît à chaque coup, l'arrête d'un doigt, l'envoie dans une tour | MINUIT : Cent jours. MAËL : Rends-moi ma sœur ! MINUIT : Entraîne-toi. ELMA : Maël ! |
| Le cadran casse | Maël revient et le touche. Minuit se bat vraiment : trois coups, le verre casse | (la funk) |
| La chute | Maël tombe seul, une main vers la lumière | (piano) |
| Les rouages | Le cratère. Minuit descend sans toucher terre. Elma, au bord du trou. Maël se relève | ELMA : Maël ! Lève-toi ! Lève-toi, s'il te plaît ! MAËL : J'te laisse pas ! |
| Les rouages, le combat | Maël lit l'ombre de Minuit et enchaîne cinq coups. L'ombre de Minuit se lève, géante. Il reprend le M, le A, le Ë | MAËL : Ton ombre bouge avant toi ! MINUIT : Une si grande ombre… pour si peu. Reste couché. |
| L'escalier de fer | Elma descend en courant. Maël est par terre entre elle et Minuit. Minuit tend la main vers l'ombre d'Elma | MINUIT : Tiens… Elle bouge toute seule. |
| L'oiseau | Elma lève les mains : son oiseau d'ombre apparaît, immense, sur la grande horloge. Elle baisse les mains, il vole encore. Il plonge dans l'ombre géante de Minuit et la déchire | ELMA : Attends ! L'oiseau ! Juste un ! … J'ai baissé mes mains. Il vole encore. |
| Il se relève | La dernière lettre, le L, s'envole. Maël n'a plus d'ombre. Il se lève, entre Minuit et Elma. Minuit cherche son ombre par terre pour deviner le coup : il n'y en a pas | PLUME (souvenir) : Moi, c'est elle que je regarde. MAËL : Tant que j'suis là, personne te touche. |
| Il gagne | Cinq coups que Minuit ne voit pas venir. Maël l'envoie en l'air, le rabat au sol comme Minuit l'avait fait, puis un dernier coup : Minuit traverse la grande horloge. Le jour entre | (la funk) PLUME (souvenir) : Ben voilà. Ça, c'était un vrai coup. |
| La ville, le matin | Le soleil se lève pour la première fois. Par l'horloge cassée, des milliers d'ombres et de prénoms repartent vers la ville | (musique qui monte) |
| La rue, le matin | Plus de néons ni de nuit : une rue claire qui file vers le soleil. Maël et Elma sortent de la tour. Au bout de la rue, à contre-jour, une femme se retourne. Elma court dans ses bras. Maël les regarde depuis la porte, sans ombre | MAËL : Elma… t'as encore tes bottes. ELMA : C'est pour quand maman, elle rentre. … Maman ? Maman ! Maman, c'est moi ! |
| Dernière image | L'ombre d'Elma fait un oiseau. Il glisse jusqu'à Maël et s'envole, très loin : une autre tour, deux yeux s'y allument | *Ting.* |

## Ce qui change par rapport à la version 1
- Maël gagne en se battant : sept coups, pas un seul. Il rend à Minuit le coup qui l'avait mis par terre.
- Elma ne donne pas son ombre : son oiseau ouvre celle de Minuit. C'est elle qui retourne le combat, et lui qui le finit.
- La première et la dernière réplique de Maël viennent de l'épisode 1 (« Tant que j'suis là, personne te touche », « t'as encore tes bottes ») : la série se referme sur son début.
- Musique : six morceaux au plus (combat, émotion, combat, espoir, combat, sommet). L'ouverture n'a que le tic-tac de l'horloge.

## Fabrication
- Scènes : `video/histoire/blocs/conte/souple/final.ts` (ouv, arrive, toit, air, rouages, trou, descend, victoire, aube, matin, loin) ; lecteur : `EpisodeFinal.tsx`.
- Corps : `scripts/mouvement/combats_final.py` (toit, air, trou, rouages, victoire) et `scripts/mouvement/scenes_final.py` (arrive, descend, matin).
- Décors : `souple/etages.ts` (`panorama6`, `geant`, `cadranToit`, `arene6`, `briseHorloge`, `oiseauPlat`, `autreTour`).
- Son : `scripts/longue/audio_final.py`, puis `scripts/longue/ambiance.py 6` ; répliques : `histoires/voix/longue-prenom-ep6` (prises déjà enregistrées).

## Premier rendu complet (2 janvier 2027), envoyé à Gabriel pour avis
- `output/dernier-prenom-ep6/EPISODE_6_LE_DERNIER_PRENOM.mp4` : 1 min 30 (89,9 s), 42 plans, 61 Mo. L'aperçu du combat seul est retiré (le combat est dans l'épisode).
- Contrôles : scintillement 24,7 % (limite 25), 2 flashs par seconde au plus (limite 3), cadrage 0 plan fautif sur 42 et 19 % de gros plans (limite 25), bouche calée sur la voix, −17,6 LUFS, crête −4,3 dBFS, voix au moins 11 dB au-dessus de la musique, six morceaux de musique.
- Pas encore fait : miniature, description, texte de publication. Rien n'est publié.

## Deuxième rendu (2 janvier 2027) : la fin refaite
Gabriel avait validé, puis : « j'avais validé trop vite. La fin, elle est pas bonne, regarde les plans, ils sont pas bons. » La scène du matin est refaite en entier :
- décor neuf (`rueMatin` dans `souple/etages.ts`) : la porte de la tour, une rue pavée claire, des façades de couleur, des arbres, des passants en couleurs, le soleil au bout ;
- sept plans composés : la porte au soleil ; tous les deux de face ; le visage d'Elma ; par-dessus leurs épaules, la mère à contre-jour qui se retourne ; Elma qui court en larmes ; le câlin de profil ; Maël de dos dans l'encadrement de la porte, et l'oiseau.
- Contrôles : 44 plans, cadrage 0 plan fautif et 20 % de gros plans, scintillement 24,7 % (limite 25), 2 flashs par seconde au plus, bouche calée, −17,6 LUFS, crête −4,3 dBFS, 89,9 s. Validé par Gabriel le 2 janvier 2027 (« Tout est ok »). Rien n'est publié.
