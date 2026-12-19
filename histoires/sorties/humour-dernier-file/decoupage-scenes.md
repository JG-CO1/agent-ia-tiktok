# Découpage scène par scène — « LE DERNIER DE LA FILE » (C, humour)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`), six voix distinctes : Bernard, le héros (« Leo »), l'homme au ticket doré (« Raphael »), la boulangère (voix féminine « Audrey »), l'agente de mairie (voix féminine « Adina »), l'infirmière (voix féminine « Sarah »), la directrice (voix féminine « Grandma Clo »). Durée de la vidéo finale 78,7 s.
- **Structure** : 8 scènes, 42 plans, 203 mots, 27 répliques. Gag récurrent « Ticket doré ! » + « DING » doré + quelqu'un passe devant Bernard (9 fois, de plus en plus absurde : l'homme doré, un chien, une mouette, un bébé et sa tétine, Monsieur Pigeon et ses quarante cousins, un escargot, l'homme doré déguisé en mariée, toute la noce). Craquage « MAIS QUI EST LE DERNIER DANS CETTE VILLE ?! », plainte qui le transforme en guichet « GUICHET HUMAIN — PRIORITÉ ABSOLUE », fuite suivie par toute la ville, ticket « N° 9000 » à la sortie : « Même pour partir, je dois attendre ?! ». Dernière réplique : « Et toi, qui t'a déjà doublé dans une file ? » (question finale). Le compteur de règles n'est pas touché.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma » avec habillage 2D. Monde 3D en blocs, 100 % procédural (Remotion + Three.js, son FFmpeg), sans logo ni élément de jeu existant.

**Décor commun.** TICKETVILLE, ville de comédie inventée, très colorée : la boulangerie, la mairie, l'hôpital (salle d'attente, écran « N° APPELÉ »), le centre administratif et son guichet, les rues et la sortie de la ville (arche, distributeur, file immense). Partout : distributeurs de tickets, cordons de file, numéros lumineux. Le ticket doré (étoile, « ÉDITION LIMITÉE ») scintille à chaque apparition.

**Habillage 2D.** Accroche « DANS CETTE VILLE, TOUT LE MONDE / A UN TICKET COUPE-FILE… SAUF MOI » (SAUF MOI en rouge), pastille de lieu « TICKETVILLE — ici, tout le monde passe avant toi », mots géants (DORÉ, PIGEON, DERNIER, GUICHET).

**Personnages.** Bernard (chemise jaune, cravate bleue, pantalon marron ; casserole coincée sur la tête à partir de l'hôpital), l'homme au ticket doré (costume violet, moustache en guidon, haut-de-forme ; puis déguisé en mariée), la boulangère, l'agente de mairie, l'infirmière, la directrice ; figurants-gags : chien, mouette, bébé en poussette, Monsieur Pigeon et ses cousins, escargot, la noce, les habitants.

**Son commun.** Musique originale « Numbers », très discrète sous les voix. 31 fichiers de bruitages synthétisés (`video/public/sfx/file/`) : ambiances de rue, d'hôpital et de hall, pas, carillon de porte, « DING » doré (9 fois), whoosh à chaque doublement, ouaf, ailes et roucoulements, mouette, bébé et rire, tampon, plop de tétine, pop, casserole, ding-dong d'appel, bip-bop, boing, ronflement de l'escargot, cloches et marche nuptiale originale, roulement de tambour, fanfare, sirène, distributeur de tickets, trombone triste (original), conclusion.

**Sous-titres.** Énormes, par groupes de mots, mots-clés en jaune (doré, ticket, guichet, pigeon, bébé, escargot) ou en rouge (dernier, attendre, plainte), centrés en bas (y ≈ 1344), les 20 % du bas restent libres pour l'interface.

---

## Scène 1 — La boulangerie · 0,00 → 8,28 s (8,2 s) · 21 mots

> **bernard** : Bonjour ! Une baguette, s'il vous plaît.  
> **dore** : Pardon ! Ticket doré !  
> **boulangere** : Ticket doré, priorité absolue ! Monsieur Bernard, vous attendez.

| Plan | Début | Durée | Image |
|---|---|---|---|
| s0p1 | 0,00 s | 1,93 s | « Bonjour ! Une baguette… » La grand-rue de Ticketville, la boulangerie jaune : Bernard, premier au comptoir, tout content |
| s0p2 | 1,93 s | 1,95 s | « Pardon ! Ticket doré ! » L'homme doré déboule (whoosh), se glisse devant Bernard et brandit son ticket : DING |
| s0p3 | 3,88 s | 2,38 s | « Ticket doré, priorité absolue ! » La boulangère tend la baguette à l'homme doré, devant Bernard |
| s0p4 | 6,26 s | 1,95 s | « Monsieur Bernard, vous attendez. » Bernard, dépité ; la boulangère le montre du doigt |

## Scène 2 — Le chien · 8,28 → 15,71 s (7,4 s) · 26 mots

> **bernard** : Bon. À moi ?  
> **boulangere** : Non. Le chien a un ticket doré. Et la mouette aussi.  
> **bernard** : Le chien aussi ?! Il ne sait même pas lire !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s1p1 | 8,22 s | 2,09 s | « Bon. À moi ? » Bernard s'avance, plein d'espoir ; contrechamp depuis le comptoir, la rue derrière lui |
| s1p2 | 10,31 s | 2,61 s | « Non. Le chien a un ticket doré. » Le gros chien roux se glisse devant lui, le ticket dans la gueule (DING)… la mouette se pose sur sa tête (DING) |
| s1p3 | 12,92 s | 2,73 s | « Le chien aussi ?! Il ne sait même pas lire ! » Bernard explose, montre le chien du doigt |

## Scène 3 — La mairie · 15,71 → 24,70 s (8,9 s) · 32 mots

> **bernard** : Bonjour, je viens pour ma carte d'identité.  
> **agente** : Ticket ? Non ? Alors le bébé passe avant vous. Et sa tétine aussi.  
> **bernard** : Il n'a même pas de prénom ! Ni de dents !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s2p1 | 15,65 s | 2,44 s | « Bonjour, je viens pour ma carte d'identité. » La mairie : damier, colonnes, horloge, le guichet ÉTAT CIVIL |
| s2p2 | 18,09 s | 1,63 s | « Ticket ? Non ? » L'agente aux grosses lunettes, tampon à la main |
| s2p3 | 19,72 s | 2,33 s | « Alors le bébé passe avant vous. Et sa tétine aussi. » La poussette roule toute seule et passe devant ; la tétine saute sur le comptoir (DING) |
| s2p4 | 22,05 s | 1,70 s | « Il n'a même pas de prénom ! » Bernard furieux, le doigt sur le bébé |
| s2p5 | 23,75 s | 0,89 s | GROS PLAN (gag) « Ni de dents ! » Le bébé éclate de rire : gencives |

## Scène 4 — L'hôpital · 24,70 → 33,92 s (9,2 s) · 32 mots

> **bernard** : Au secours ! J'ai une casserole coincée sur la tête ! C'est urgent !  
> **infirmiere** : Monsieur Pigeon ? Ticket doré ? Cabinet numéro un ! Et ses quarante cousins !  
> **bernard** : UN PIGEON ?!

| Plan | Début | Durée | Image |
|---|---|---|---|
| s3p1 | 24,64 s | 1,20 s | « Au secours ! » Bernard déboule dans la salle d'attente, casserole coincée sur la tête |
| s3p2 | 25,85 s | 2,35 s | « J'ai une casserole coincée sur la tête ! » Il tape dessus : BONG ; « C'est urgent ! » |
| s3p3 | 28,19 s | 0,92 s | « Monsieur Pigeon ? » L'infirmière appelle ; l'écran affiche PIGEON |
| s3p4 | 29,11 s | 0,78 s | GROS PLAN (gag) « Ticket doré ? » Monsieur Pigeon, sur sa chaise, montre son ticket (DING) |
| s3p5 | 29,89 s | 1,32 s | « Cabinet numéro un ! » Monsieur Pigeon saute de sa chaise et file au cabinet, en passant devant Bernard |
| s3p6 | 31,21 s | 1,36 s | « Et ses quarante cousins ! » La nuée entre par la fenêtre et passe au-dessus de Bernard, plié en deux |
| s3p7 | 32,57 s | 1,29 s | « UN PIGEON ?! » Bernard, plumes sur la casserole, bras au ciel (coup de zoom) |

## Scène 5 — L'escargot · 33,92 → 46,35 s (12,4 s) · 29 mots

> **bernard** : Allez, allez, allez…  
> **infirmiere** : Patience. Monsieur Escargot est prioritaire.  
> **dore** : Re-pardon ! Ticket doré, édition limitée !  
> **bernard** : Encore vous ?! Déguisé en mariée ?!  
> **dore** : Et j'ai invité toute la noce !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s4p1 | 33,86 s | 1,88 s | « Allez, allez, allez… » Bernard trépigne ; devant lui, un gros escargot avance (ticket doré planté sur la coquille) |
| s4p2 | 35,74 s | 3,04 s | « Patience. Monsieur Escargot est prioritaire. » L'infirmière ; l'escargot s'endort en plein milieu (Zzz, DING) |
| s4p3 | 38,78 s | 1,11 s | « Re-pardon ! » L'homme doré revient… déguisé en MARIÉE, en courant |
| s4p4 | 39,89 s | 2,07 s | « Ticket doré, édition limitée ! » Le GRAND ticket brandi (gros DING) |
| s4p5 | 41,96 s | 2,30 s | « Encore vous ?! Déguisé en mariée ?! » Bernard face à la mariée |
| s4p6 | 44,26 s | 2,03 s | « Et j'ai invité toute la noce ! » La noce entre en file indienne (cloches, confettis) et repousse Bernard au bout |

## Scène 6 — Il craque · 46,35 → 52,06 s (5,7 s) · 20 mots

> **bernard** : Trois heures ! J'attends depuis trois heures pour une baguette !  
> **bernard** : MAIS QUI EST LE DERNIER DANS CETTE VILLE ?!

| Plan | Début | Durée | Image |
|---|---|---|---|
| s5p1 | 46,29 s | 1,04 s | « Trois heures ! » Retour à la boulangerie : une file immense (la mariée, le chien et la mouette, le bébé, les pigeons, l'escargot, la noce)… Bernard tout au bout ; l'horloge s'emballe |
| s5p2 | 47,33 s | 2,37 s | « J'attends depuis trois heures pour une baguette ! » Bernard, le dernier |
| s5p3 | 49,69 s | 0,71 s | « MAIS… » Il bondit : la casserole saute au-dessus de sa tête (coup de zoom) |
| s5p4 | 50,40 s | 1,59 s | « … QUI EST LE DERNIER DANS CETTE VILLE ?! » Toute la file se retourne et le montre du doigt (coup de zoom sur « ville ») |

## Scène 7 — La plainte · 52,06 → 65,75 s (13,6 s) · 41 mots

> **bernard** : Je viens porter plainte ! Tout le monde passe devant moi !  
> **directrice** : Ah, monsieur Bernard ! On vous attendait. Félicitations : vous êtes notre nouveau guichet officiel. Priorité absolue !  
> **bernard** : Le quoi ?  
> **dore** : Bonjour, guichet ! Une baguette, s'il vous plaît.

| Plan | Début | Durée | Image |
|---|---|---|---|
| s6p1 | 52,00 s | 2,70 s | « Je viens porter plainte ! » Le hall du CENTRE ADMINISTRATIF ; Bernard entre à grands pas |
| s6p2 | 54,69 s | 2,62 s | « Ah, monsieur Bernard ! On vous attendait. » La directrice, bras ouverts |
| s6p3 | 57,31 s | 2,19 s | « Félicitations ! » Roulement de tambour, confettis ; la directrice applaudit |
| s6p4 | 59,51 s | 1,13 s | « … notre nouveau guichet officiel. » Le guichet se referme autour de lui ; le panneau s'allume : GUICHET HUMAIN — PRIORITÉ ABSOLUE (fanfare) |
| s6p5 | 60,64 s | 1,66 s | « Priorité absolue ! » Le gros tampon officiel : BAM sur le comptoir |
| s6p6 | 62,31 s | 1,02 s | « Le quoi ? » Toute la ville entre en courant et fait la queue devant LUI |
| s6p7 | 63,32 s | 2,36 s | « Bonjour, guichet ! Une baguette, s'il vous plaît. » La mariée, première de la file (DING) |

## Scène 8 — La fuite · 65,75 → 77,89 s (12,1 s) · 44 mots

> **bernard** : Non, non, non ! Je m'en vais ! Adieu, Ticketville !  
> **agente** : Sortie de la ville ? Prenez un ticket ! Vous êtes le numéro neuf mille !  
> **bernard** : Même pour partir, je dois attendre ?!  
> **bernard** : Et toi, qui t'a déjà doublé dans une file ?

| Plan | Début | Durée | Image |
|---|---|---|---|
| s7p1 | 65,69 s | 2,34 s | « Non, non, non ! Je m'en vais ! » Il s'enfuit dans la grand-rue (sirène) ; toute la ville lui court après |
| s7p2 | 68,02 s | 1,26 s | « Adieu, Ticketville ! » Le panneau SORTIE DE TICKETVILLE, l'arche… et une file immense |
| s7p3 | 69,28 s | 2,48 s | « Sortie de la ville ? Prenez un ticket ! » L'agente de la sortie ; le distributeur crache le ticket N° 9000 (crrr) |
| s7p4 | 71,76 s | 1,38 s | « Vous êtes le numéro neuf mille ! » La file à perte de vue ; l'écran passe au numéro suivant (ding) ; la ville le double et passe l'arche |
| s7p5 | 73,14 s | 2,07 s | « Même pour partir, je dois attendre ?! » À genoux, le ticket N° 9000 à la main (trombone triste) |
| s7p6 | 75,21 s | 3,48 s | « Et toi, qui t'a déjà doublé dans une file ? » Bernard se tourne vers nous (plan moyen) |
