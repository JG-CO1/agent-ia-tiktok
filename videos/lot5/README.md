# Lot 5 — trois shorts « In This Town » en français (100 % local)

Comptes : TikTok **@tryhowww** · YouTube **histoire-roblox** (« In This Town » = style/hashtag). **Rien n'est publié pour ce lot.**

Dans chaque dossier : `video_finale.mp4` (1080×1920, 30 i/s, H.264 + AAC stéréo, sous-titres intégrés, narration synchronisée), `script.txt` (narration, découpage scène par scène avec durées réelles, twist, question finale), `storyboard.txt` (plan par plan : décor, personnages, actions, caméra, lumière, effets, sous-titres, sons, timecodes) et `publication.txt` (titre, description, 5 hashtags).

Voix : ElevenLabs (intégration existante). Images, décors, personnages, animations, lumières, sons, musique et montage : programmés et rendus localement (Three.js + Remotion + FFmpeg) ; aucun générateur vidéo/image externe, aucun asset ni logo Roblox.

## Les trois productions

### `VIDEO_01_MONSTRE/`
- **Titre** : Dans cette ville, une créature frappe chaque année à la porte d'une seule maison… cette année, c'est la nôtre
- **Description** : Trois coups lents, une silhouette immense, une main tremblante sur le bois. Quand j'ai ouvert, j'ai compris qui était vraiment le monstre.
- **Hashtags** : #InThisTown #Horreur #TwistFinal #Fantome #Storytime
- **Twist** : Le « monstre » est l'ancien propriétaire, vivant, qui revient chaque année voir sa maison ; il ne voit pas la famille du narrateur, car ce sont eux, les fantômes de la maison.
- **Question finale** : « Et toi, tu es sûr que ta maison est vraiment à toi ? »

### `VIDEO_02_OBJETS/`
- **Titre** : Dans cette ville, tout ce qu'on trouve dans la rue devient à soi… et j'ai ramassé la mauvaise chose
- **Description** : Une pièce, un vélo, un parapluie… puis une montre arrêtée dans une ruelle. Ce que j'ai découvert ensuite a tout changé.
- **Hashtags** : #InThisTown #Mystere #TwistFinal #HistoireTriste #Storytime
- **Twist** : La photo cachée dans la montre montre un bébé : le narrateur. Le vieil homme l'a perdu dans cette ruelle il y a douze ans, et la règle a donné l'enfant à celui qui l'a ramassé.
- **Question finale** : « Si tu trouvais un enfant perdu, tu le rendrais ? »

### `VIDEO_03_MASQUES/`
- **Titre** : Dans cette ville, tout le monde porte un masque… et ils changent quand ils me regardent
- **Description** : Des masques au sourire peint qui se tordent, pleurent, se fâchent, mais seulement quand on me regarde. Jusqu'au miroir de la place.
- **Hashtags** : #InThisTown #Masques #TwistFinal #Psychologie #Storytime
- **Twist** : Les masques montrent ce que chacun pense vraiment de celui qu'il regarde. Au miroir, le narrateur découvre son propre masque en larmes : ce qu'il pense de lui-même.
- **Question finale** : « Et toi, tu voudrais voir ton masque ? »

## Contrôle qualité (sur les `video_finale.mp4`)

| Dossier | Durée | Mots | Loudness / crête | Images corrompues | Synchro sous-titres ↔ voix | Caméras |
|---|---|---|---|---|---|---|
| `VIDEO_01_MONSTRE` | 52,8 s | 180 | −16,4 LUFS / −0,9 dBFS | 0 (8 signalées : superposition translucide voulue) | médiane 37 ms · max 57 ms | OK · 40 plans |
| `VIDEO_02_OBJETS` | 48,6 s | 169 | −17,1 LUFS / −3,4 dBFS | 0 | médiane 17 ms · max 61 ms | OK · 44 plans |
| `VIDEO_03_MASQUES` | 48,6 s | 165 | −16,3 LUFS / −1,5 dBFS | 0 | médiane 33 ms · max 149 ms | OK · 34 plans |

Tous : aucune image noire ni figée hors fondu final ; chaque plan est un sujet reconnaissable ; les trois vidéos ont des décors, personnages et palettes différents (nuit bleue et fantômes / automne ocre sépia / ville pastel de masques).

Honnêteté :
- L'audio n'a pas été écouté : mixage contrôlé par mesures. « Objets trouvés » est un peu plus faible (−17,1 LUFS).
- Les horodatages d'ElevenLabs sont moins précis qu'une voix locale (le contrôle hors ligne sur quelques attaques donne jusqu'à ≈ 0,15 s ici).
- « Monstre à la porte » : le visage de la visiteuse reste sombre sous le chapeau jusqu'à « Elle entre » ; les fantômes sont peu contrastés sur fond clair. « Objets trouvés » : les yeux de Sacha sont noirs (texture de visage du moteur) ; la ressemblance passe par la mèche et la photo. « Masques » : le reflet de Noé dans le miroir est une copie symétrique, petit dans le dernier plan.
- Les liens de référence n'ont pas été consultés (non joignables) : histoires écrites à partir des concepts du brief, avec des twists différents de ceux décrits.
- Contenu généré par IA (à déclarer sur les plateformes).

## Régénérer
```bash
# pour <id> ∈ monstre-porte, objets-trouves, masques  (récits : histoires/recits/<id>.json)
NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=… npx tsx scripts/histoire.ts voix <id>   # clé jamais affichée ; ou voix locale Piper : "tts": "piper" dans le récit
npx tsx scripts/verifier-conte.ts <id>                 # caméras et durée
RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts rendu <id>   # UN rendu à la fois (sinon images corrompues)
npx tsx scripts/assembler-videos.ts <id>              # videos/video-NN-<id>/ (limiteur audio, storyboard, script)
npx tsx scripts/sortie-lot5.ts <id>                   # videos/lot5/VIDEO_0N_…/
```
Prévoir ≥ 5 Go libres : chaque rendu laisse un bundle de ~240 Mo dans `/tmp` (le supprimer ensuite).

## Miniatures YouTube Shorts (1080×1920 JPG, ≤ 2 Mo, `miniature.jpg` dans chaque dossier)

| Dossier | Texte | Poids | Composition |
|---|---|---|---|
| `VIDEO_01_MONSTRE/` | IL EST DEVANT NOUS | 0,90 Mo | Inès terrifiée en très gros plan, créature immense en contre-jour dans la porte (yeux jaunes), lueur rouge/orange incandescente contre extérieur froid |
| `VIDEO_02_OBJETS/` | CE N'ÉTAIT PAS À MOI | 0,75 Mo | Sacha stupéfait, montre dorée ouverte sur la photo du bébé éclairée par un faisceau, ruelle bleu nuit/cyan floutée |
| `VIDEO_03_MASQUES/` | ILS SOURIAIENT TOUS | 0,78 Mo | Masque nacré au sourire étiré et fissuré avec une larme, masques furieux/en larmes tournés vers la caméra, violet/magenta |

Fabrication 100 % locale : images 3D propres rendues par le moteur de la vidéo (`npx tsx scripts/histoire.ts miniature <id> <config.json>`, sans sous-titres, caméra libre) puis composition Pillow (`scripts/miniature_lib.py` : étalonnage, halos, profondeur de champ, particules, texte massif) ; scripts régénérables dans `scripts/miniatures/lot5_*.py` (+ JSON de caméra). Contrôle : dimensions 1080×1920, JPG valide, < 2 Mo, texte lisible en 270×480, marges latérales ≥ 8 %, rien d'essentiel dans les 15 % du bas (texte vérifié par `verifier_zone`), relecture visuelle des trois fichiers.
Réserves : le visage d'Inès est coupé par le bord gauche (yeux et bouche dans les marges) ; la créature reste une masse sombre ; la montre couvre en partie la bouche de Sacha (yeux entièrement visibles) ; le miroir au masque qui pleure n'est pas dans la miniature « masques » (remplacé par la larme et la déformation).
