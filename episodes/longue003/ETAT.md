# Longue 3 : « Le bouton du volume » (du silence au bruit qui fait le tour de la Terre)

Ouverture `liens003`, six crans = six chapitres = six shorts (ep013 à ep018). Durée : 7 min 48. Voix : Adina, prise unique du 31 décembre 2026.

## Avancement au 31 décembre 2026
- [x] Sources lues, scripts corrigés (détail dans chaque data.json)
- [x] Voix, calage
- [x] 3D des sept passages, images regardées en vertical et en large
- [x] Musique et bruitages (`partition.txt` puis `tools/partition.py` et `tools/son.py`), contrôle du son au vert
- [x] Miniatures (`src/minis/bruit.tsx`), titres et bios
- [x] Rendu : `tools/passage.sh v1` sur les 13 vidéos (environ 8 h), puis `tools/longue-assemble.py longue003 v1` et `tools/short.sh epNNN v1`
- [x] Contrôle au vert (longue et six shorts), LIVRÉE le 31 décembre 2026

Pour reprendre dans une session neuve : `voix-importe.py` pour les sept passages (audio dans `voix/`), `partition.py` et `son.py` pour chacun, `longue.py longue003`, puis le rendu. Aucune nouvelle voix à demander.
