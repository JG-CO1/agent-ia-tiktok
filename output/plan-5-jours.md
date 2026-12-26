# MODE CONTINU, en cours

**PAUSE ANNULÉE par Gabriel le 23 déc. au soir : MODE CONTINU, en cours.** Rien n'avait été supprimé ; les fabrications arrêtées vers 23 h 10 reprennent d'après `docs/REPRISE-APRES-PAUSE.md`.

**Crédits ElevenLabs rechargés le 25 décembre 2026** (55 000 crédits lus sur le compte à 15 h 48 UTC) : la production normale reprend. Voix des lots 46 à 53 dans l'ordre des dates, décors, rendus et livraisons, puis les longues de hits L1 à L6. L'ordre du 24 décembre au soir (« que les vidéos avec voix ») a été exécuté : lots 44 et 45 et vidéo test livrés.

Production lot après lot, une longue entre chaque lot. **Depuis le 24 décembre, les longues sont les versions longues de nos meilleurs Shorts** (`docs/LONGUES-DE-HITS.md`) ; le format sportif et personnalités est arrêté. Un commit poussé dès qu'un lot ou une longue est fini et contrôlé.

| Ordre | Quoi | Statut | Problèmes |
|---|---|---|---|
| 0 | Chantier 3D (physique, décors, matières) | fait | lots 33 et 34 : rapport seulement, rien de refait |
| 1 | Lot 35 (règle n°20 « ça va », laverie, pigeon) | **livré** (23 décembre 2026) : trois vidéos, six miniatures, contrôles réels | deux MP4 dépassaient 100 Mo : réencodés en deux passes (fidélité SSIM 0,99) |
| 2 | Longue Muhammad Ali (8 min 13) | **livrée** (24 décembre 2026) : vidéo, quatre miniatures, sources, contrôles réels, 6 instants de coupe ; aucun crédit | deux plans où la caméra traversait un décor (2:32 et 5:13), vus après le premier envoi : corrigés, **c'est la version poussée le 24 décembre à 3 h 21 (UTC) qui compte** ; contrôle automatique de caméra ajouté |
| 3 | Lot 36 (règle n°21 « promis », machine à pinces, sapin humain) | **livré** (23 décembre 2026, pour le 24) : trois vidéos, six miniatures, contrôles réels | |
| 4 | Longue Marie Curie (8 min 36) | **livrée le 24 décembre** dans `videos/lot36/VIDEO_LONGUE_CURIE/` : 54 faits vérifiés, 0 alerte grave, quatre miniatures, 6 instants de coupe ; aucun crédit | sites nobelprize.org, institut-curie.org et paris-pantheon.fr bloqués par le réseau : sources Biography.com |
| 5 | Lot 37 (règle n°22 « la fenêtre » et retour de la statue, chat à cravate, garantie) | **livré** (23 décembre 2026, pour le 25) : trois vidéos, six miniatures, contrôles réels | règle n°22 : premier rendu refusé (visage effacé par la lumière), moteur corrigé et plans recalculés |
| 6 | Longue Zinédine Zidane (8 min 16) | **livrée le 24 décembre** dans `videos/lot37/VIDEO_LONGUE_ZIDANE/` : 53 faits vérifiés, 0 alerte grave, trois plans repris avant livraison (7:13, 2:02 et 4:21) | nomination de 2026 lue dans des résultats de recherche concordants (sites bloqués ou en erreur) |
| 7 | Lot 38 (règle n°23 « revendre un cadeau », cabine photo, compliments) | **livré** (24 décembre 2026, pour le 26) : trois vidéos, six miniatures, contrôles réels, aucune alerte grave | compliments : un premier recollage figeait l'image, vu avant livraison et refait ; contrôle automatique de cadence ajouté |
| 8 | Longue Albert Einstein (9 min 44) | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | nobelprize.org, ias.edu, britannica.com et wikipedia.org bloqués par le réseau : sources Biography.com |
| 9 | Lot 39 (règle n°24 « se coucher fâché », petit déj dans le métro, hoquet) | **livré le 24 déc.** : `output/video_A_metro`, `output/video_B_regle_24`, `output/video_C_hoquet` ; contrôles sans alerte grave, 6 miniatures | |
| 10 | Longue Léonard de Vinci (8 min 38) | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | sources Biography.com (autres sites bloqués par le réseau) |
| 11 | Lot 40 (règle n°25 « le coquillage » et retour de la mer, le mur qui renvoie le ballon, les objets parlent) | **livré le 24 déc.** : `output/video_A_mur`, `output/video_B_regle_25`, `output/video_C_objets` ; contrôles sans alerte grave, 6 miniatures | |
| 12 | Longue Mozart | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | sources Biography.com |
| 13 | Lot 41 (règle n°26 « raccrocher le premier », mamie qui dévisse les étoiles, sous-titres de vérité) | **livré le 24 déc.** : `output/video_A_planetarium`, `output/video_B_regle_26`, `output/video_C_soustitres` ; contrôles sans alerte grave, 6 miniatures | deux défauts trouvés à la relecture et corrigés avant l'envoi : une fente au plafond (règle n°26), un claquement créé par l'encodeur audio (sous-titres) |
| 14 | Longue Usain Bolt | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | sources Biography.com et Guinness World Records |
| 15 | Lot 42 (règle n°27 « plus tard », le bus de papa, la batterie sur la tête) | **livré le 24 déc.** : `output/video_A_bus`, `output/video_B_regle_27`, `output/video_C_batterie` ; contrôles sans alerte grave, 6 miniatures | une miniature du bus refaite (le texte cachait la bouche) ; batterie allégée de 100 à 91 Mo pour GitHub |
| 16 | Lot 43 (règle n°28 « la photo », papi chez le coiffeur, la ville où tout se négocie) | **livré le 24 déc.** : `output/video_A_coiffeur`, `output/video_B_regle_28`, `output/video_C_negocie` ; contrôles sans alerte grave, 6 miniatures | humour : montage nerveux voulu (43 plans en 76 s) |
| 17 | Longue Serena Williams (9 min 33) | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | retour de 2026 lu dans des extraits de recherche seulement (plusieurs médias concordants) |
| 18 | Lot 44 (règle n°29 « ne te retourne pas quand tu pars », la radio des messages effacés, le GPS de la vie) | **livré** (24 décembre 2026) : trois vidéos, six miniatures, contrôles réels (0 alerte grave) | sur le GPS, le panneau « DEMI-TOUR » est en partie caché deux secondes ; la voix et le sous-titre le disent |
| 19 | Lot 45 (règle n°30 « jeter un dessin », l’ascenseur des âges, le bouton « passer ») | **livré** (24 décembre 2026) : trois vidéos, six miniatures, contrôles réels (0 alerte grave) | sur l'ascenseur, un geste de Maya sautait à 46 s : passage refait avant l'envoi |
| 20 | Lot 46 (règle n°31 « le masque d'un autre », l'horlogerie qui achète les heures, le cache-cache de douze ans) | **livré** (25 décembre 2026, pour le 3 janvier) : trois vidéos, six miniatures, contrôles réels (0 alerte grave) | cache-cache : on voyait le ciel au-dessus des murs, quatre passages refaits avant l'envoi ; horlogerie : la main du petit frère sautait à 52 s, passage refait |
| 21 | Lot 47 (règle n°32 « le message laissé en vu », la cordonnerie et la grande sœur, « quand ta mère cherche, elle trouve ») | **livré** le 25 décembre 2026, pour le 4 janvier 2027 (compteur à 32) | **voix faites et transcrites le 25 décembre 2026** |
| 22 | Lot 48 (règle n°33 « le numéro effacé », la vétérinaire qui prête une voix, « on y va ») | **livré** le 25 décembre 2026, pour le 5 janvier 2027 (compteur à 33) | **voix faites et transcrites le 25 décembre 2026** |
| 23 | Lot 49 (règle n°34 « attendre tout seul » et retour des statues, le camping qui rejoue les ombres, le code wifi de mamie) | **LIVRÉ le 25 décembre 2026** (camping, règle n°34, code wifi ; compteur 34) | **voix faites et transcrites le 25 décembre 2026** |
| 24 | Lot 50 (règle n°35 « un gant tout seul », la boulangerie des souvenirs, la famille qui met des notes) | **LIVRÉ le 26 décembre 2026**, pour le 7 janvier 2027 (compteur à 35) : `output/video_A_fournil`, `output/video_B_regle_35`, `output/video_C_avis`, chacun en deux versions (avec et sans musique), contrôles sans alerte grave, six miniatures | gant : à 49,6 s, les lunettes et le gant de papi sautaient au changement de plan, passage refait avant l'envoi |
| 25 | Lot 51 (règle n°36 « Laisse, je vais le faire », le marché où l'on vend ses défauts, grondé par le moi de demain) | **LIVRÉ le 26 décembre 2026**, pour le 8 janvier 2027 (compteur à 36) : `output/video_A_defauts`, `output/video_B_regle_36`, `output/video_C_demain`, chacun en deux versions (avec et sans musique), contrôles sans alerte grave, six miniatures | marché : le bandeau d'ouverture était trop haut (caché par les boutons de l'application), les trois premières secondes ont été refaites avant l'envoi |
| 26 | Lot 52 (règle n°37 « marcher dans les pas d'un autre » et retour de la mer, la salle d'arcade qui se paie en souvenirs, le pouce qui démissionne) | pour le 9 janvier 2027 : la salle d'arcade est en rendu ; décors des deux autres en cours | **voix faites et transcrites le 25 décembre 2026** |
| 27 | Lot 53 (règle n°38 « jeter une vieille clé », le parking où les voitures vendues refont leur dernier voyage, les expressions qui arrivent en vrai) | textes, accroches et régie faits, décors à faire (consignes écrites : `docs/consignes-mondes/`) | **voix faites et transcrites le 25 décembre 2026** |
| 28 | **Lot 54, scripts du chef du 26 décembre** (la maternité où chaque bébé naît avec une lumière, le cinéma où il est interdit de rire plus de 3 secondes ; pas de script B, le compteur ne bouge pas) | textes reçus, écrits en entier plus bas ; à fabriquer après les lots 51 à 53 et avant tout autre lot ; prévu pour le 11 janvier 2027 | voix de la maternité faite (un seul passage) ; voix du cinéma à faire, crédits suffisants |
| test | Test reel (ordres du 23 déc., `docs/ORDRES-REEL-23-DEC.md`) : le nuage à louer, 26 s, non publiable | **rendu** (24 décembre 2026), contrôles réels sans alerte grave | `output/test-reel/` ; à regarder par Gabriel, pas à publier |
| suite | Pelé (récit et 42 faits vérifiés prêts, voix à faire), Walt Disney, Federer, Kobe Bryant… un lot entre chaque | **abandonnée, basse priorité** (ordre du 24 déc.) ; rien n'est supprimé | voix : quota ElevenLabs |

## Niveau 99 : priorité (demandes de Gabriel, 25 décembre 2026, 23 h 44 et 23 h 49 ; 26 décembre, 0 h 24)

**Ordre du 26 décembre, 0 h 24 : le film complet passe EN PREMIER, avant le Short n°1 et les Shorts 2 à 4.** Gabriel le regarde et le valide avant que les Shorts sortent. Seule la boulangerie (lot 50), déjà en rendu, se termine ; tout le reste attend le film. Accord donné pour couper les Shorts 2 à 4 ensuite. Rien n'est publié avant sa validation.

Script : `docs/NIVEAU-99-FILM.md` ; mise en scène : `docs/niveau99-regie.md`. Passe avant les lots pas encore commencés et avant les longues L1 à L6. **Rien n'est publié : Gabriel regarde d'abord.** Dans aucun lot du jour. Avance de Shorts quotidiens déjà livrée : jusqu'au 6 janvier 2027.

| Ordre | Quoi | Dossier | Statut |
|---|---|---|---|
| 1 | Le film complet, 16:9, 9 min 29, 4 chapitres (et 4 parties coupées) | `output/video_LONGUE_niveau99` | **fini et contrôlé le 26 décembre 2026** (`controles.md`) ; attend l'accord de Gabriel, pas publié |
| 2 | Short n°1 (épisode 1), 88 s | `output/video_S_niveau99_ep1` | **fini, contrôlé et envoyé le 26 décembre 2026**, avec et sans musique ; attend l'accord de Gabriel, pas publié |
| 3 | Short n°2 (chapitre 2), 83 s | `output/video_S_niveau99_ep2` | **fini et contrôlé le 26 décembre 2026**, avec et sans musique ; attend l'accord de Gabriel, pas publié |
| 4 | Short n°3 (chapitre 3), 87 s | `output/video_S_niveau99_ep3` | **fini et contrôlé le 26 décembre 2026**, avec et sans musique ; attend l'accord de Gabriel, pas publié |
| 5 | Short n°4 (chapitre 4, sans la fin du film), 85 s | `output/video_S_niveau99_ep4` | **fini et contrôlé le 26 décembre 2026**, avec et sans musique ; attend l'accord de Gabriel, pas publié |

Crédits ElevenLabs au 25 décembre, après ces voix : 17 908 (réservés au film et à ses Shorts).

## Scripts du chef du 26 décembre 2026 (demandés par Gabriel) : lot 54

**Place dans l'ordre** : après le film « Niveau 99 » et les lots 51 à 53, avant tout lot pas encore commencé. Prévu pour le 11 janvier 2027. **Aucun script B** : le compteur de règles ne bouge pas (il sera à 38 après le lot 53, la prochaine règle sera la n°39).

**Où on en est** : récits, mise en scène (`docs/lot54-regie.md`), fiche et consignes de décor écrits le 26 décembre ; décors, rendus et contrôles après les lots 51 à 53.

**Voix** : maternité faite le 26 décembre en un seul passage (74,4 s, transcription conforme) ; cinéma pas encore faite. Solde lu le 26 décembre à 7 h 13 (UTC) : 17 736 crédits, pour environ 1 100 nécessaires aux deux voix : pas d'attente. Un seul passage chacune. Si le solde manquait au moment de les faire, les deux scripts attendraient la recharge, sans rien dépenser.

**Textes gardés mot pour mot.** Les hashtags sont ceux du chef ; aucun élément de Roblox dans les images. À la livraison : deux versions sonores, musique coupée avant la chute, personnages entiers, comme pour tous les Shorts.

### A — Dans cette maternité, chaque bébé naît avec une lumière… et la mienne ne s’est jamais éteinte

- **Tendance d’origine** : https://www.tiktok.com/@cityofmoussa/video/7722112895709973793 (mécanisme « né avec une chose, la mienne est différente » ; ni le texte, ni la porte, ni le personnage ne sont repris).
- **Accroches** : (1) « À la naissance, on reçoit une lumière dans la main… et la mienne ne s’est jamais éteinte. » (2) « Ici, ta lumière brille quand quelqu’un pense à toi… la mienne brille jour et nuit. » (3) « Toutes les lumières de la ville clignotent. La mienne, jamais. Cette nuit, j’ai compris pourquoi. »
- **Voix (212 mots)** :

> À la naissance, dans cette maternité, chaque bébé reçoit une petite lumière dans la main. Elle brille quand quelqu’un pense à lui. Et la mienne ne s’est jamais éteinte. À l’école, les autres regardent leur main. Leur lumière s’éteint pendant la récré, pendant les cours, dès que tout le monde est occupé. Alors ils me demandent : « T’es trop populaire, ou quoi ? » Moi, je rigole. Je n’ai aucune réponse. La nuit, c’est encore plus bizarre. À trois heures du matin, tout le quartier dort, toutes les lumières sont éteintes… sauf la mienne. Elle éclaire mon plafond, elle me réchauffe la paume, comme si quelqu’un me serrait la main très fort. Je me suis dit : il y a forcément quelqu’un qui pense à moi, là, maintenant. Mais qui ? Alors cette nuit, je l’ai suivie. Ma lumière tirait ma main, comme une laisse. Dans les rues vides, jusqu’à la maternité. Dans le couloir, une infirmière berçait un bébé qui pleurait. C’était ma mère. Elle travaille de nuit depuis ma naissance. Elle m’a vu, elle a souri, et elle m’a dit : « Je pense à toi à chaque bébé que je berce. À chaque minute. » Ma lumière a brillé si fort que tout le couloir est devenu doré. Dis-moi en commentaire : qui pense à toi, même quand tu dors ?

- **Plans** : (1) maternité de nuit, infirmière en blocs qui tend un bébé : la lumière jaillit de sa main, caméra qui recule, larges plans ; (2) cour de récré : enfants en blocs qui fixent leur main, lumières qui s’éteignent une à une, la mienne reste allumée ; (3) couloir de l’école : les copains se moquent, mon bras levé éclaire leurs visages ; (4) chambre à 3 h : la ville dort par la fenêtre, ma lumière sur le plafond, ma main qui se referme ; (5) rues vides : ma main tirée en avant par la lumière, caméra qui suit de loin, personnage entier ; (6) couloir de la maternité : l’infirmière (ma mère) berce un bébé, elle se retourne et sourit ; (7) couloir tout doré, ma mère et moi face à face, la question s’écrit à l’écran ; (8) plan large de la ville vue d’en haut, toutes les lumières allumées.
- **Son** : « son original - Moussa City » (TikTok, lien ci-dessus), son du créateur, type incertain, non écouté : on ne le reprend pas ; bruitage original à la place, un tintement de verre doux à 0:03 (la lumière s’allume) et à 1:08 (couloir doré). Jamais de battements de cœur.
- **Bio** : Une lumière qui ne s’éteint jamais, ça veut dire quoi ? Dis-moi qui pense à toi 👇
- **Hashtags** : #roblox #robloxfr #histoireroblox #inthistown #maman

### C — Dans ce cinéma, il est interdit de rire plus de 3 secondes… et moi, je ris 10 secondes 😂

- **Tendance d’origine** : https://www.instagram.com/reel/DhXrRaDhdvQ/ (mécanisme « règle chronométrée, sanction absurde, mais je suis né avec » ; ni le dragon, ni le style, ni le texte ne sont repris).
- **Accroches** : (1) « Dans ce cinéma, rire plus de trois secondes est interdit : ton fauteuil te catapulte. » (2) « Moi, je suis né avec un rire de dix secondes… et ce soir, je vais voir une comédie. » (3) « Un monsieur a ri trois secondes et demie. Il a fini dans le pop-corn. »
- **Voix (220 mots)** :

> Dans ce cinéma, il est interdit de rire plus de trois secondes. C’est écrit sur la porte, en gros, avec un petit chronomètre. Trois secondes, pas une de plus. Après, ton fauteuil se plie en deux et te catapulte au plafond. Hier, un monsieur a ri trois secondes et demie : pouf, il a atterri dans le pop-corn. Et moi, je suis né avec un rire qui dure dix secondes. Dix ! Ma mère a gardé l’enregistrement de ma naissance : la sage-femme est sortie de la salle en pleurant de rire. Alors ce soir, je me prépare. Casque de vélo, genouillères, trois coussins, ceinture serrée. L’ouvreuse me regarde, elle sort son chronomètre. Le film commence. Une comédie. Évidemment. Première blague : je tiens. Deuxième blague : je me mords la main. Troisième blague : un pigeon tombe dans une soupe. Là, c’est fini. Un, deux, trois… mon fauteuil se plie en deux, et je décolle ! Mais mon rire est tellement fort que je traverse le plafond, je retombe sur l’écran et je reste collé dedans. Toute la salle se tait. Et sur l’écran géant, c’est moi qui continue à rire pendant dix secondes entières. Le directeur a mis mon fou rire dans la bande-annonce. Et toi, tu tiens combien de secondes avant de craquer ? Dis-le en commentaire.

- **Plans** : (1) devant la porte du cinéma, l’affiche « Interdit de rire plus de 3 secondes » avec un chronomètre, la caméra recule vers l’entrée ; (2) salle pleine, un monsieur rit, le fauteuil se plie et l’envoie dans le pop-corn ; (3) moi bébé en blocs, la sage-femme qui sort en se tenant les côtes ; (4) moi qui m’équipe (casque, genouillères, coussins), l’ouvreuse avec son chronomètre ; (5) la salle, l’écran affiche la comédie, mes mains qui se mordent ; (6) le pigeon dans la soupe sur l’écran, mon rire qui démarre, le fauteuil se plie ; (7) je traverse le plafond et je reste collé à l’écran, salle muette en plan large ; (8) l’écran géant : moi en train de rire, le directeur colle l’image dans la bande-annonce.
- **Son** : aucune voix de mème française vérifiée à ce jour (« Audio d’origine » de @koa.lala23 = son du créateur, non repris) ; la chute (plan 7) est dite par le personnage avec sa propre voix ; bruitages originaux : gong de chronomètre à 0:05, ressort du fauteuil à 0:50. Aucun téléchargement.
- **Bio** : Rire plus de 3 secondes ? Interdit. Toi, tu tiens combien ? 😂
- **Hashtags** : #roblox #robloxfr #humour #inthistown #histoireroblox

## Son : consignes permanentes de Gabriel (26 décembre 2026, 0 h 16 et 0 h 22)

Pour toutes les vidéos pas encore livrées (à partir du lot 50 et du film) : musique à 0,40 au lieu de 0,30, toujours baissée sous la voix, coupée 0,8 s juste avant la chute, aucune crête au-dessus de -3 dBFS. Chaque Short est livré en **deux versions** : la normale pour YouTube, et `_SANS_MUSIQUE.mp4` (voix, bruitages, ambiances) pour TikTok et Instagram. Détail : fin de `docs/ORDRES-REEL-23-DEC.md`. Les vidéos déjà livrées ne changent pas.

## Longues de hits (ordre du 24 décembre 2026)

| N° | Version longue de | Statut | Problèmes |
|---|---|---|---|
| L1 | Interdit de tourner le dos à la mer | **LIVRÉE le 26 décembre 2026** : `videos/lot46/VIDEO_LONGUE_MER` (8 min 48, 251 plans, 6 chapitres, contrôles sans alerte grave, quatre miniatures) | à sept coupes, le décor changeait une image avant la caméra : corrigé dans le fichier et dans le moteur ; **voix faite et transcrite le 25 décembre 2026** (8 min 48, 3 782 crédits) |
| L2 | Le cimetière où les morts refusent leur enterrement | texte complet écrit (7 189 signes, 8 min 05, 6 chapitres) ; ouverture et chapitre 1 construits, la maison et l'enterrement en cours | **voix faite et transcrite le 25 décembre 2026** (8 min 05) |
| L3 | Bakoutoubo | texte complet écrit (8 268 signes, environ 9 min 30, 6 chapitres, 5 voix féminines) et mise en scène écrits ; décor à suivre | **voix faite et transcrite le 25 décembre 2026** (9 min 25) |
| L4 | Les masques qui changent | texte complet écrit (environ 7 500 signes, environ 8 min 15, 6 chapitres) et mise en scène écrits ; décor à suivre | **voix faite et transcrite le 25 décembre 2026** (8 min 08) |
| L5 | Tout ce qu'on trouve devient à soi | texte complet écrit (environ 7 550 signes, environ 8 min 25, 6 chapitres) et mise en scène écrits ; décor à suivre | **voix faite et transcrite le 25 décembre 2026** (8 min 14) |
| L6 | On ne parle jamais à la statue (règle n°3, 59 431 vues) | texte complet (8 390 signes, environ 9 min 30, 6 chapitres, 3 voix féminines) et mise en scène écrits ; décor à suivre | **voix faite et transcrite le 25 décembre 2026** (9 min 09) |
| suite | le mur qui cachait maman, les règles les plus vues, puis les hits récents | à écrire | voix : quota ElevenLabs |

## Crédits ElevenLabs et ordre de reprise des voix (24 décembre 2026)

- **Coût réel mesuré** sur l'historique du compte : environ 0,44 crédit par signe avec le modèle des vidéos (et non 1 pour 1). Un lot de trois Shorts coûte environ 1 400 crédits, une longue de 9 minutes environ 3 700.
- **Recharge du 25 décembre 2026** : 55 000 crédits disponibles à 15 h 48 (UTC). Besoin estimé : environ 11 000 pour les lots 46 à 53 et 21 000 pour les longues L1 à L6, soit 32 000 au total.
- **Avant la recharge** : environ 1 174 crédits le 23 décembre à 23 h 15 (UTC), après les trois voix du lot 45 (1 400 crédits, un seul passage). Trop peu pour un lot complet de plus. Recharge automatique du forfait : 14 janvier 2027 à 18 h 08 (UTC).
- D'autres outils du compte utilisent les mêmes crédits (réponses vocales du live d'Ecto, autres vidéos) : le solde peut baisser sans qu'une voix soit faite ici.
- **Voix déjà faites** : tous les lots jusqu'au 45, et les longues Muhammad Ali, Zidane et Marie Curie.
- **Voix faites le 25 décembre 2026, un seul passage chacune** : les lots 46, 47, 48, 49, 50, 51, 52 et 53 (Shorts du 3 au 10 janvier), pour environ 11 300 crédits, transcriptions de contrôle comprises. Puis les six longues de hits L1 à L6, elles aussi en un seul passage, pour environ 21 600 crédits. **Solde lu le 25 décembre à 17 h 10 (UTC) : 22 108 crédits**, de quoi faire les voix d'une quinzaine de lots de plus. Plus aucune voix n'attend : le reste est du décor, du rendu et des contrôles.
- **À savoir** : les Shorts sont prêts en voix jusqu'au 10 janvier (lot 53).
- **Ordre de reprise** quand Gabriel annonce la recharge : 1) les Shorts les plus proches de leur date, un lot complet à la fois, A puis B puis C ; 2) les longues de hits, dans l'ordre L1 à L6.
- Un seul passage par voix, pas d'essai, et jamais de voix locale pour une vidéo publiable.

**Rythme réel** : le rendu est le point lent (environ 45 min par Short, 3 à 5 h par longue depuis que cinq à six tranches se calculent en même temps) ; tout le reste avance en parallèle.

## Priorités du 26 décembre 2026 (ordres de Gabriel, 12 h 20, 12 h 50 et 12 h 57)

1. Le Short « T'as mangé ? » (`docs/SHORT-MAMIE-TAS-MANGE.md`) : livré dans `output/video_C_tas_mange`, deux versions sonores. Le Short « Petit rugissement ? » (`docs/SHORT-LIONCEAU.md`, 26 décembre) : `output/video_C_lionceau`, deux versions sonores, deux miniatures. Aucun des deux n'est publié avant l'accord de Gabriel.
2. « Niveau 99 » version 2 (`docs/NIVEAU-99-COMBATS.md`) : le film, les quatre parties et les cinq essais de combat sont livrés dans `output/video_LONGUE_niveau99_v2` ; les Shorts 1, 2 et 3 dans `output/video_S_niveau99_ep1_v2` à `ep3_v2`, deux versions sonores chacun. **Short 4 à refaire** : il était fini et contrôlé, mais la machine de travail a été remplacée le 26 décembre au soir avant l'envoi sur GitHub. Voix, récit et minutage sont dans le dépôt : seules l'image et la piste son sont à rendre de nouveau, 0 crédit. Penser à garder `silence_max` (silence total quand le poing s'arrête) et à remplacer les images 914 et 1752. Rien n'est publié avant l'accord de Gabriel. Depuis le 26 décembre au soir, la funk « Impacto Mandalão » choisie par Gabriel accompagne tous les combats (film, parties, Shorts) ; le MP3 n'est pas dans le dépôt, qui est public.
3. « Le Dernier Prénom » (`docs/MINI-SERIE-LE-DERNIER-PRENOM.md` et `docs/REGLES-SCENARIO-COMBATS.md` sur main) : scénario écrit dans `docs/DERNIER-PRENOM-SCENARIO.md` (751 signes de voix sur 1 000). À faire : planche des tenues, essai du premier combat, voix, film, quatre Shorts. **Ne pas démarrer sans l'accord de Gabriel** (limite hebdomadaire à 70 % le 26 décembre).
4. **En pause** : les lots 52 à 54 et tout autre lot de Shorts jusqu'après le 3 janvier 2027 (Gabriel, 26 décembre au soir), même si l'agent de publication en transmet ; les longues L1 à L6 aussi.
