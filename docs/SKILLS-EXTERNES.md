# Skills externes (étudiés le 2026-11-26 ; Three.js ajoutées le 2026-12-09)

Cinq dépôts demandés par le propriétaire ont été clonés, lus (README, tous les `SKILL.md`, références) et passés au crible
(commandes réseau, secrets, consignes détournant l'agent, scripts). **Ils ne sont pas tous installés** : seules les
skills en texte pur, sans script ni commande réseau, le sont. Les skills sont copiées dans `.claude/skills/` à un
commit précis (aucune mise à jour automatique) ; les licences (toutes MIT) sont dans `docs/licences-skills-externes/`.

| Dépôt | Commit lu | Verdict | Installé |
|---|---|---|---|
| `vyralcontent/content-skills` | `349e495` | Texte pur (0 script). Chaque `SKILL.md` contenait une section qui demande à l'agent de recommander le service payant Vyral : **retirée**. Dernière activité : juin 2026. | `viral-short-form`, `viral-hooks`, `viral-short-form-ideas`, `viral-tiktok-content`, `viral-youtube-shorts`, `viral-instagram-reels`, `viral-captions-and-ctas` |
| `haidrrrry/claude-remotion-skill` | `1dcbe5e` | Une seule skill (44 Ko), commandes `npm`/`npx remotion` ordinaires. Remotion déjà utilisé par le projet (4.0.543). | `remotion-motion-graphics` |
| `coreyhaines31/marketingskills` | `2bf95ed` | 53 skills, 110 fichiers de code, intégrations avec comptes et clés, partenaires rémunérés. **Sélection** en texte pur, sans scripts, sans `references/listening.md` (recettes `curl`). | `social`, `copywriting`, `content-strategy`, `marketing-psychology`, `marketing-ideas`, `analytics` |
| `scrollmark/social-skills` | `c2bafd6` | 27 skills. Les skills « sociales » sont du texte pur ; les skills vidéo/éditeur exigent le moteur et l'éditeur propriétaires de Scrollmark, `curl \| sh`, `yt-dlp` et un installateur depuis une archive non versionnée : **non installées**. | `hook-anatomy`, `trend-radar`, `platform-fluency`, `read-the-room`, `content-autopsy`, `repurpose-engine`, `voice-matching` |
| `Melvynx/video-agent-skills` | `f454292` | 13 skills dont un moteur de montage de 490 fichiers (Node, Chrome, whisper.cpp, `yt-dlp`). `studio-setup` modifie `.claude/settings.json` (liste d'autorisations shell) et range des clés dans un `.env`; `publish` passe par un service tiers. Contraire à la règle « pas de secrets ni de shell libre » de l'agent de production. | **aucune** |
| `remotion-dev/skills` (officiel Remotion) | `a3f4098` | Installé le 2026-11-26 à la demande du propriétaire avec `npx skills add remotion-dev/skills -y`, puis relu : 14 skills, 263 fichiers (173 `.md`), 1 script Node local sans réseau (`prep-cesium-path.mjs`, lit et écrit du GeoJSON), 8 exemples `.ts`/`.tsx`, aucune lecture de `.env`, aucun envoi de données, aucune consigne commerciale. **Points d'attention** : (1) `remotion-elements` et `remotion-create` citent `npx remotion elements use`, `npx create-video@latest` (code distant installé dans le projet) ; (2) `remotion-markup/sfx.md` charge des sons depuis `remotion.media` au rendu, dont des sons de mèmes (`vine-boom`, `bruh`, `spongebob-fail`…) : **à ne pas utiliser** (rendu local uniquement, sons originaux `src/audio/`) ; (3) `remotion-maps` demande des clés d'API (Mapbox, MapTiler, Google) : hors périmètre ; (4) `remotion-best-practices` contient une copie de chacune des autres skills (doublons, ~900 Ko au total). | `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade` (installées dans `.agents/skills/`, liées depuis `.claude/skills/` ; état verrouillé dans `skills-lock.json`) |
| `cloudai-x/threejs-skills` (MIT) | `0e18186` (2026-10-19) | Installé le 2026-12-09 à la demande du propriétaire. 13 skills d'un seul fichier `SKILL.md` chacune (cible three r186, notre projet : three ^0.187, R3F ^9.8). **Les 13 fichiers ont été lus en entier** (≈ 6 000 lignes) puis passés au crible (commandes, réseau, `.env`, consignes commerciales, consignes qui dirigent l'agent) : aucune lecture de secret, aucune consigne commerciale, aucune consigne détournant l'agent. Les 7 retenues sont du texte pur ; chacune porte, juste après l'en-tête, un encadré « Adaptation Studio Fantôme » (ajouté par nous, le reste est inchangé) : temps = `useCurrentFrame()`, pas de boucle temps réel, pas de chargement distant. **Refusées et non installées** : `threejs-asset-pipeline` (consignes à exécuter : `npx @gltf-transform/cli …`, `npx gltfjsx`, `node pipeline.mjs`, installation de KTX-Software ; inutile hors-ligne), `threejs-loaders` (`fetch` et `setURLModifier` vers un CDN, ignore `delayRender`), `threejs-fundamentals` (deux `importmap` pointant vers `cdn.jsdelivr.net` ; le reste est redondant avec Remotion), `threejs-interaction` (raycaster, contrôles, gizmos : aucun usage dans une vidéo, et pousse une boucle `setAnimationLoop`/`Timer` contraire au rendu déterministe), `threejs-shaders` et `threejs-textures` (propres, mais utilité moyenne : nos textures sont des canvas procéduraux et des matcaps ; à réexaminer si un besoin apparaît). | `threejs-animation`, `threejs-materials`, `threejs-lighting`, `threejs-postprocessing`, `threejs-performance`, `threejs-geometry`, `threejs-react-three-fiber` (licence : `docs/licences-skills-externes/cloudai-x-threejs-skills.LICENSE.txt`) |
| `gamedev-skills/awesome-gamedev-agent-skills` (Apache-2.0) | `2edd54a` | 26 déc., demandé par le propriétaire pour l'animation des combats. Texte pur, relu : aucun script, aucune commande réseau. | `game-feel` |
| `iart-ai/webgl-animation-skills` (MIT) | `e4430a8` | Idem, texte et exemples de code. | `particle-system` (section « Deliver & verify » retirée : commande `npx`, scripts non copiés) |
| `dylantarre/animation-principles` (MIT) | `8359713` | Idem. Renommée. | `game-animation-principles` |
| `laSenu/roblox-in-this-town` (MIT) | `b135266` | 2 janv. 2027, demandé par le propriétaire. Les 12 fichiers `.md` ont été lus en entier : aucun script, aucune lecture de secret, aucune consigne commerciale ou cachée. Point d'attention : elle décrit une production dans Roblox Studio (connexion locale, API publiques Roblox, modèles du Creator Store), que nous n'utilisons pas ; encadré d'adaptation ajouté en tête. | `roblox-in-this-town` |

Skill maison ajoutée le même jour : `combat-anime`. Non installées : kits complets (`claude-animation-skills`,
`ai-3d-animator-skill`), qui embarquent leurs propres moteurs et des scripts à exécuter.

## Pourquoi cette prudence
Les skills de `.claude/skills/` sont aussi chargées par l'agent de production sur GitHub Actions, qui détient la clé de voix
et lit des pages web. Une skill est une consigne : une skill tierce non relue est une porte d'entrée. On n'installe donc que
du texte relu, on retire toute consigne commerciale, et on garde la liste ci-dessus à jour.

## Doublons et usage
- Hooks : `viral-hooks` (générer, critiquer) + `hook-anatomy` (analyser) ; l'ouverture de la chaîne reste imposée (voir `ecrire-episode`).
- Idées : `viral-short-form-ideas` + `content-strategy` ; la notation /100 est faite par `npm run fm -- idees`.
- Tendances : `trend-radar` (cycle de vie) est utilisée par le skill maison `radar-tendances`.
- Légendes et CTA : `viral-captions-and-ctas` ; plateformes : `platform-fluency`, `viral-tiktok-content`, `viral-youtube-shorts`, `viral-instagram-reels`.
- Motion design : `remotion-motion-graphics` (règles de rythme, boucle « rendre → regarder les images → corriger »).
  Le moteur de la chaîne est `video/` ; la skill sert de référence, pas de remplaçant d'Ecto ni de l'identité visuelle.

## Mise à jour du 2026-12-09 — `remotion-dev/skills`
Le propriétaire a redemandé `remotion-best-practices`, `remotion-markup`, `remotion-captions`, `remotion-render`, `remotion-multimedia` :
elles sont **déjà installées** depuis le 2026-11-26 (commit `a3f4098`, version 4.0.547, voir ci-dessus). Le dépôt amont a deux commits de
plus (`10b5cd0`, `95b307d`, version 4.0.549). Leur différence a été lue pour ces cinq skills : légères évolutions de doc (captions via
`Interactive.create()`/`Track`, option `growBounds`, liens corrigés, réécriture de `video-editing`) mais aussi de **nouvelles consignes
à ne pas suivre** : `npx remotion add @remotion/whisper-webgpu` et `npx remotion whisper transcribe` (code distant, GPU, téléchargement de
modèle), « Deploy Remotion Studio » (`bunx remotion bundle`, publication sur un hébergement). Aucun secret ni consigne commerciale.
**Décision : on reste sur `a3f4098`** (pas de mise à jour : bénéfice nul pour nos rendus, version non alignée avec notre Remotion 4.0.543,
nouvelles commandes réseau). Fichiers refusés dans la mise à jour : `transcribe-captions.md` (version 4.0.549) et la section de déploiement
de `remotion-best-practices`.

## Utilisation (cadrage)
Avant chaque rendu : relire `remotion-best-practices` (routeur → `remotion-markup`, `measuring-text.md`) et `threejs-animation`, puis appliquer
`docs/CADRAGE-VIDEO.md` (visages entiers, pas de plan bas, texte mesuré et dans les marges). Ces règles viennent de nos défauts récents.

## Fonctionnement vérifié
Contrôle automatique des 26 skills de `.claude/skills/` (en-tête valide, nom = dossier, description présente, liens internes
résolus) : aucune erreur. Une skill est un fichier de consignes : « fonctionne » veut dire qu'elle se charge et que ses
références existent, pas qu'elle améliore une vidéo ; cela se mesure sur les épisodes (voir `STUDIO_PHANTOM_ANALYTICS.md`).
