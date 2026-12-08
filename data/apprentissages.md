# Apprentissages (mis à jour par le skill `bilan-performances`)

> Règle : chaque constat cite ses chiffres (n vidéos, moyenne) et sa date. Pas de conclusion sur moins de 3 vidéos
> (en dessous : « signal », à confirmer). Les vues sont cumulées depuis la mise en ligne : comparer des vidéos du même jour.

Dernier bilan : 22/11/2026, sur les 12 vidéos du 18 au 21/11 (relevé du 21/11 à 23 h 19 UTC).

Bilan du 23/11/2026 : relevé impossible (jeton YouTube absent, 17 vidéos en n/d) ; constats ci-dessous inchangés.

Bilan du 08/12/2026 : relevé impossible (jeton YouTube chiffré non déchiffrable, YOUTUBE_CLIENT_SECRET absent ; 43 vidéos
du 24/11 au 08/12 toutes en n/d). Aucun constat nouveau ; ceux ci-dessous restent ceux du 22/11.

## Ce qui marche
- **TikTok porte la portée** : 3 040 vues TikTok (11 vidéos mesurées) contre 1 257 sur YouTube (12), soit 2,4 fois
  plus pour les mêmes vidéos. (22/11)
- **L'actu datée finit en tête de sa journée** : la vidéo « actu » fait le plus de vues TikTok du jour 4 jours sur 4
  (239, 584, 671, et 20 après quelques heures) et le plus de vues YouTube 3 jours sur 4. Vues TikTok moyennes des
  vidéos d'au moins 1,5 jour : actu 498 (n = 3), business 342 (n = 3), découverte 238 (n = 2). (22/11)
- **Accroche « nom Claude + changement concret »** : « Claude Fable 5.2 coûte moins cher que Fable 5.1. » (584 vues
  TikTok), « Les agents Claude peuvent maintenant tourner sur ta propre infrastructure. » (671), « Quatre modèles
  Claude portent désormais un filigrane… » (1ʳᵉ du 18/11). (22/11, n = 3, signal lié au format actu)
- **Les astuces pratiques font le plus de likes** : taux de likes TikTok découverte 4,1 % (n = 2 ; « mcp add-json »
  5,5 %), business 2,6 % (n = 3), actu 1,5 % (n = 3). L'actu apporte la portée, l'astuce l'engagement. (22/11, signal)
- **Le business retient le mieux sur YouTube** : 64 % et 71 % de la vidéo vus (n = 2), contre 53 % en découverte
  (n = 2) et 50 % en actu (n = 2). (22/11, signal)

## Ce qui ne marche pas
- **Zéro commentaire** sur les 12 vidéos, YouTube comme TikTok : la question écrite dans la description ne suffit pas. (22/11)
- **Accroches « Un … » (définition)** : les 2 plus faibles du 18/11 sur TikTok (220 et 227 vues, contre 239 pour l'actu).
  (22/11, n = 2, signal ; déjà bannies par le skill `ecrire-episode`)
- **Trop de chiffres dans une actu** : « Fable 5.2 » (une dizaine de chiffres en 35 s) a le plus faible % vu (45 %) et
  seulement 36 % du public encore là à mi-vidéo, malgré les meilleures vues de sa journée. (22/11, n = 1, signal)
- **Peu d'abonnés** : 3 gagnés sur YouTube (Fable 5.2 : 2, Linked billing : 1) sur les 6 vidéos mesurées par Analytics. (22/11)

## À appliquer dès maintenant (choix des sujets et écriture)
1. Chaque jour, au moins un sujet d'actualité datée de moins de 7 jours, avec un nom Claude (modèle, fonction,
   Claude Code). En découverte et en business aussi, prendre l'angle « nouveau » quand il est vrai (sortie ou mise à
   jour récente et datée).
2. Accroche du sujet (juste après l'ouverture « Hop hop hop ») : le nom Claude et le changement concret dans les
   6 premiers mots.
3. Un seul chiffre fort par scène, et pas plus de 3 chiffres dans toute la vidéo.
4. Appel à l'action : poser une question courte **à l'oral** dans la dernière scène (« Dis-moi en commentaire : … ? »),
   en plus de la question de la description.
5. Rester entre 30 et 40 s : toutes les vidéos mesurées font de 31 à 43 s, pas encore de comparaison possible.

## Hypothèses à tester
- 2 actus par jour (matin et soir) au lieu d'une : proposé au propriétaire le 22/11 (n encore trop petit pour changer
  `config/chaine.json` sans son accord).
- Durée 30–35 s contre 40–45 s.
- Créneau horaire : impossible à isoler pour l'instant (chaque créneau a son format ; sur TikTok, l'heure dépend de
  l'envoi manuel des brouillons).

## Expériences en cours
- **Ouverture « Hop hop hop, arrête de scroller ! … »** (choix du propriétaire, vidéos à partir du 22/11) contre les
  12 vidéos précédentes : rétention à 3 s et % vu (YouTube), vues TikTok à 48 h. Bilan après 6 à 9 vidéos.
- **Question à l'oral en fin de vidéo** (à partir du 23/11) : nombre de commentaires, contre 0 sur les 12 premières.

## Données manquantes
- lot-map (20/11) : pas encore publiée sur TikTok (brouillon en attente dans l'app).
- % vu, rétention et abonnés : YouTube Analytics a 24 à 72 h de retard (mesurés pour les 6 vidéos des 18 et 19/11).
- La rétention TikTok n'est pas disponible par l'API publique.

---

# Studio Histoires (TikTok @tryhowww, YouTube « histoire-roblox »)

> Relevé du 23/11/2026 (YouTube Studio > Shorts et TikTok Studio > Publications). Vues cumulées ; on compare à ancienneté égale.
> Conclusion seulement si n ≥ 3. Rétention / abonnés YouTube : la page Insights ne charge pas (« Petit problème… »), donc non mesurée.

## YouTube — moyennes par style (vues)
| Style | Mis en ligne | Âge | Vues par vidéo | Moyenne | n |
|---|---|---|---|---|---|
| (a) « Dans cette ville… » à compteur de vie (moteur du dépôt) | 20/11 | 3 j | 1 176 (parents), 934 (téléphone), 1 306 (années à la banque) | **1 139** | 3 |
| (b) Histoires en blocs 3D Higgsfield (voix Étienne) | 21–22/11 | 1–2 j | 1 058 (métro), 66 (marché), 5 (phare), 3 (neige), 2 (horloge) | 227 (médiane 5 ; 19 sans le métro) | 5 |
| (c) Cadre « Pourquoi Simone / le voisin… » | 20/11 | 3 j | 23, 2, 1, 1 | 7 | 4 |
| (c) Duel « Cinq bougies… » | 20/11 | 3 j | 11, 1, 0 | 4 | 3 |
Pas encore comparables (moins de 24 h) : « plus tard » (13 vues, 1re vidéo du style a depuis le 23/11), « La fenêtre de minuit » en blocs (0).
Commentaires : 0 sur toutes les vidéos YouTube.

## TikTok (vidéos publiques seulement)
- Blocs Higgsfield, 21–22/11 : brouillard 16, neige 11, phare 10, horloge 9, marché 9, métro 3 → moyenne 9,7 (n = 6) ; « #inthistown » (blocs, 23/11) : 3 ; 2 likes en tout, 0 commentaire.
- Les vidéos du 20/11 (style a, cadre, duel) sont restées en « Moi uniquement » avec 0 à 4 vues : aucune comparaison de style possible sur TikTok pour l'instant. Les premières « Dans cette ville… » publiques arrivent à partir du 23/11.
- TikTok reste ~100 fois en dessous de YouTube pour les mêmes sujets (compte récent).

## Constats (23/11)
- **Le style (a) « Dans cette ville… » à compteur de vie est nettement le meilleur sur YouTube** : 1 139 vues en moyenne (n = 3) contre 7 et 4 pour cadre et duel (n = 4 et 3) à même âge. Écart d'un facteur ~200.
- **Les histoires en blocs sont très irrégulières** (n = 5) : un seul succès (métro, 1 058) ; les 4 autres font 2 à 66 vues. Pas de conclusion tant que le métro n'est pas expliqué (un seul cas).
- Les formats cadre et duel ne décollent pas : on arrête d'en produire.
- Les 3 gagnants (a) parlent tous d'un **compteur de temps de vie qui diminue** (parents, téléphone, banque) avec une question finale très personnelle.

## Décision de production (23/11)
- YouTube : 2 vidéos « Dans cette ville… » à compteur de vie par jour + 1 histoire en blocs si les crédits Higgsfield le permettent (Ultra le 01/12/2026 ; avant, ~29 crédits seulement : pas de blocs Higgsfield).
- TikTok : uniquement des histoires. Arrêt de cadre/duel.
- À mesurer à n ≥ 3 : style (a) version « autre thème que compteur de vie » (histoire-009 à 011) contre version compteur de vie (001 à 008).

## Programmation au 23/11/2026 (11 h 50)
- YouTube (limite de 3 envois/jour atteinte) : 24/11 = 4 vidéos déjà en place ; 25/11 = histoire-012 « merci » (10 h), histoire-013 « vieillir » (15 h), stick-002 ; 26/11 = histoire-014 « reflet » (10 h).
- TikTok (étiquette IA activée) : 25/11 = histoire-012 (10 h), histoire-013 (15 h) ; 26/11 = histoire-014 (10 h), histoire-015 « marches » (15 h) ; les récits stick restent à 20 h.
- Reste à envoyer sur YouTube au prochain passage (25/11) : histoire-015 (déjà rendue), puis histoire-009 et 010 (rendues) ou de nouveaux récits ; idée « Les trois coups » dans histoires/idees-chatgpt/2026-11-23.md.
- Pas d'histoire en blocs Higgsfield produite (crédits ~29 avant le 01/12).

---

## Relevé YouTube du 29/11/2026 (10 h UTC) — chaîne « try-thecrack » / histoire-roblox, 39 Shorts
> Source : YouTube Studio > Contenu > Shorts (vues et commentaires ; les « J'aime » ne s'affichent pas dans cette liste, non relevés).
> Vues cumulées. Seules les vidéos de 24 h ou plus entrent dans une moyenne (publiées le 27/11 ou avant) ; celles du 28/11 sont notées à part.
> TikTok : projet arrêté, plus rien relevé ici.

| Style | Vidéos (vues) | Moyenne | Médiane | n |
|---|---|---|---|---|
| (a1) « Dans cette ville… » à compteur de vie, moteur du dépôt (histoire-002 à 008) | 1 185, 936, 1 306, 1 051, 623, 1 313, 386 | **971** | 1 051 | 7 |
| (a2) « Dans cette ville… » autre thème, moteur du dépôt (histoire-011 à 016) | 1 059, 87, 1 023, 276, 226, 757 | **571** | 516 | 6 |
| (b) Blocs 3D (Higgsfield / rendus locaux du 21–23/11) | 1 221, 70, 15, 9, 3, 2, 2, 6 | 166 | 7,5 | 8 |
| (c) Bonhomme 2D (« valises », « fenêtre version bonhomme », « ville qui parlait ») | 1, 65, 126 | 64 | 65 | 3 |
| (c) Cadre « Simone / voisin » | 2, 24, 2, 1 | 7 | 2 | 4 |
| (c) Duel « Cinq bougies » | 11, 0, 0 | 4 | 0 | 3 |

- Moins de 24 h (28/11, pas de moyenne) : « lettre sans destinataire » (histoire-017, moteur du dépôt) 930 ; blocs « fausse capture » du moteur local, postés à la main : « un mur grandit… » 2 012, « les géants » 1 429, « prénom = un euro » 7, et 3 vidéos à 0 vue (« prenom unique », « interdit sortir », « hamburger-interdit »).
- Commentaires : 2 sur 39 vidéos (« vieillir » 1, « je t'aime » 1), tous deux sur le style (a).

## Constats (29/11)
- **Le style (a) « Dans cette ville… » du moteur du dépôt reste le plus régulier** : 13 vidéos de 24 h ou plus, 9 sur 13 au-dessus de 600 vues ; moyenne 971 avec compteur de vie (n = 7) et 571 avec un autre thème (n = 6). L'écart (971 contre 571) est à prendre avec prudence : les vidéos à compteur sont plus anciennes (20–24/11) donc ont eu plus de jours pour cumuler. À ancienneté égale (24/11) : compteur 505 (n = 2) contre 1 059 (n = 1, « personne ne rentre après 18 h ») : trop petit, **pas de conclusion** sur « compteur de vie contre autre thème ».
- **Très irrégulier dans (a2)** : « merci » 87, « marches » 226, « reflet » 276, mais « 18 h » 1 059 et « vieillir » 1 023. Les thèmes « mystère / règle étrange qui inquiète » (18 h) et « on ne vieillit que si personne ne pense à nous » font mieux que « merci » ou « marches » (signal, n = 6).
- **Les blocs 3D (b) ne marchent pas** : 7 vidéos sur 8 sous 70 vues, une seule (métro, 1 221) a décollé. Confirmé avec n = 8 (médiane 7,5).
- **Cadre, duel et bonhomme 2D ne décollent pas** (moyennes 7, 4 et 64 ; n = 4, 3, 3) : on n'en produit plus.
- **Signal à confirmer (n = 2 sur 6 vidéos du 28/11)** : les blocs « fausse capture » du moteur local, avec règle forte (« un mur grandit quand on cesse de se parler », « personne n'a le droit de sortir depuis l'arrivée des géants ») font 2 012 et 1 429 vues en moins de 36 h, plus que toute autre vidéo de la chaîne à cet âge. Mais 4 autres vidéos du même jour sont à 0–7 vues : refaire le relevé à 48 h avant de conclure.
- **Titres** : les 3 vidéos « prenom unique », « interdit sortir », « hamburger-interdit » ont été mises en ligne avec le nom du fichier comme titre et « Titre : … Description : … » collé dans la description ; la 4e (« prenom argent ») est restée en brouillon. À corriger par Gabriel (titres prêts dans videos/video-0N/script.md de la branche du studio local).

## Décision de production (29/11)
- Continuer le style (a) du moteur du dépôt (récits ≥ 61 s, sujets tous différents), en privilégiant les règles « mystère inquiétant » ou « on ne vieillit que si… » plutôt que « merci / marches ».
- Pas de blocs Higgsfield tant que l'abonnement n'est pas repris (1er décembre) ; les blocs du moteur local sont postés à la main par Gabriel : ne pas les programmer pour éviter les doublons.

## Programmation au 29/11/2026 (12 h UTC)
- Produits et vérifiés : histoire-018 « porte au prénom » (70,6 s) et histoire-019 « lumière allumée » (66,7 s), voir histoires/PRET-A-PUBLIER.md (titres, descriptions, créneaux 30/11 10 h et 15 h).
- Chrome injoignable en fin de session, puis publiées à la main de l'agent à la demande de Gabriel le 29/11 (publication immédiate, pas de programmation). À relever à 24 h et 48 h.
- Pas d'histoire en blocs Higgsfield (crédits insuffisants avant le 01/12).

- 29/11/2026 : à la demande de Gabriel, histoire-018 et 019 supprimées de YouTube et tâche programmée tous les 2 jours désactivée. Rien à relever pour ces deux vidéos.
