# Viral Intelligence System — chaîne histoire-roblox (« In This Town »)

But : arrêter de partir d'une page blanche. Observer ce qui marche (YouTube Shorts, TikTok, mèmes, sons), comprendre
pourquoi, garder une bibliothèque datée et sourcée, et transformer les meilleures tendances en concepts adaptés à
NOTRE univers (ville en blocs, règle bizarre, retournement personnel), sans copier personne.

## Vue d'ensemble

```
~07:00 viral.yml (programmé 00:05) (GitHub Actions, sans l'ordinateur de Gabriel)
        ├─ fm viral collecte   API YouTube officielle : Shorts récents par univers, suivi jour après jour, nos Shorts
        ├─ fm viral radar      Radar AUTOMATIQUE (chiffres mesurés seulement)          → data/viral/radar/<date>.md
        └─ lun · mer · ven : Claude Code + skill viral-researcher
              TikTok/sons (tokchart), tendances (Virlo), mèmes (Know Your Meme), analyse 13 points,
              3 adaptations A/B/C, score /100 → fm viral ajout → Radar COMPLET + fiches de production
07:46  Agent chef In This Town : lit le dernier radar et les fiches → directives (vidéos A, B, C)
       Créateur → Claude Code (branche de production) : fiche = référence, mécanisme, accroche, chute, sons, montage
```

## Les données (git = base de données, comme le reste du studio)
| Fichier | Contenu |
|---|---|
| `data/viral/bibliotheque.json` | Éléments repérés : vidéos, tendances, sons, mèmes, expressions, techniques de montage. Clé canonique anti-doublon, relevés datés (12 derniers), statut, score. |
| `data/viral/concepts.json` | Adaptations proposées (A proche, B créative, C détournée), statut propose → selectionne → produit. |
| `data/viral/performances.json` | Compteurs de NOS Shorts (API, chaque matin) + relevés ajoutés par l'agent. |
| `data/viral/nos-mecanismes.json` | Étiquettes de nos vidéos (format, mécanismes) pour savoir ce qui marche chez nous. |
| `data/viral/radar/<date>.md` | Viral Radar du jour. |
| `data/viral/fiches/<concept>.md` | Fiche de production transmise au créateur. |
| `data/viral/lots/<date>.json` | Ce que l'agent a envoyé (traçabilité). |
| `data/viral/archives/<AAAA-MM>.json` | Éléments obsolètes (historique consultable : `fm viral cherche … --archives`). |
| `data/viral/journal.jsonl` | Une ligne par collecte (unités de quota, erreurs). |
| `config/viral.json` | Requêtes YouTube, budget de quota, chaîne, sources web. |

## Règles qui ne bougent pas
- **Faits / hypothèses / indisponible** séparés. Un chiffre = un relevé avec son URL et sa date (`Releve`). Sans relevé, la dynamique est plafonnée à 4/10 par le code.
- **Anti-doublons** : même vidéo ou même son = même clé (youtu.be, /shorts/, paramètres… normalisés) ; un élément proposé dans un radar complet n'est pas reproposé pendant 7 jours, sauf s'il a nettement accéléré ; un concept au titre déjà proposé n'est pas recréé.
- **Cycle de vie** (heuristique, `src/viral/score.ts`) : émergent → croissance → populaire → saturé ; obsolète après 21 jours sans être revu ; archivé 30 jours plus tard.
- **Score /100** : dynamique 25, rétention 20, partage 15, compatibilité 15, production 10, originalité 10, timing 5. Notes et justifications par l'agent, calcul par le code. Estimation éditoriale, pas une prédiction.
- **Sons** : liens vers la source seulement, jamais de téléchargement. Usage : son choisi dans l'appli TikTok au moment de poster, ou bruitage original recréé (`src/audio`) pour YouTube.
- **Inspiration ≠ copie** : chaque concept liste ce qu'on ne reprend pas (dialogues, personnages, noms, musique, plans). Rien de Roblox/FiveM/GTA à l'image, aucune marque, rendu 100 % local, notre direction artistique.

## Commandes
```
npm run fm -- viral collecte [--budget 1600]   # collecte YouTube (aussi chaque matin par viral.yml)
npm run fm -- viral radar [--complet]          # écrit le radar du jour
npm run fm -- viral ajout data/viral/lots/<date>.json
npm run fm -- viral fiche <concept-id>         # fiche pour le créateur
npm run fm -- viral produit <concept-id> --video <dossier|url>
npm run fm -- viral cherche "monster dance" [--univers humour] [--type son] [--archives]
npm run fm -- viral sons [--categorie malaise]  # sonothèque
npm run fm -- viral perf                         # ce qui marche chez nous
npm run fm -- viral etat | entretien
```
Lancer le radar complet à la main : Actions > « Viral Radar (histoire-roblox) » > Run workflow > cocher « analyse IA ».

## Sources et limites (vérifiées le 18/12/2026)
| Source | Ce qu'on obtient | Limite |
|---|---|---|
| API YouTube Data v3 | Shorts publics de n'importe quelle chaîne : titre, date, vues, j'aime, commentaires ; suivi quotidien = vitesse | Quota 10 000 unités/jour du projet Google (recherche = 100) ; budget borné à 1 600/jour |
| tokchart.com/trending/FR et /US | Top 10 public des sons TikTok : utilisations totales et par jour | Classement complet payant |
| virlo.ai/trends/… | Fiches de tendances TikTok : créateurs sur 7 j, vues, 3 exemples | Reste derrière une inscription : non utilisé |
| Know Your Meme | Origine et date des mèmes | — |
| tiktok.com | Peu lisible sans connexion | Aucune API de tendances accessible (Research API réservée aux chercheurs) : on ne contourne rien |
| Nos stats YouTube | Compteurs publics de nos Shorts (API, chaque matin) | Rétention, durée moyenne, taux de clic : seulement avec un jeton YouTube Analytics du compte histoire-roblox (voir ci-dessous) |

## Ce qui demande Gabriel (facultatif, une fois)
1. **Clé API YouTube dédiée** (recommandé, gratuit) : Google Cloud → nouveau projet → activer « YouTube Data API v3 » → Identifiants → Clé API → la coller dans GitHub > Settings > Secrets > Actions sous le nom `YOUTUBE_API_KEY`. Effet : un quota de 10 000 unités rien que pour la veille. Sans elle, la collecte utilise le jeton de Studio Fantôme, avec un budget borné.
2. **Rétention et durée moyenne de nos Shorts** : autoriser l'API YouTube Analytics avec le compte Google de la chaîne histoire-roblox (même procédure que `fm auth youtube`, jeton stocké dans un secret séparé). À faire seulement si on veut automatiser ce que l'analyste lit aujourd'hui dans YouTube Studio.
