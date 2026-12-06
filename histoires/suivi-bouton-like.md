# Suivi du test « bouton like animé »

**Fonction** : petit pouce en blocs (or/orange, sans logo ni texte) affiché ~2,5 s, début à 50 % de la durée (fenêtre admise 45–55 %), en haut à gauche (tiers haut, hors zone basse 15 % et hors bords). Apparition en rebond, pulsation, clic simulé (curseur en pixels), disparition douce. **Aucune pause, aucune phrase ajoutée, aucun « abonne-toi »** : la vidéo et la voix continuent normalement.
Garde-fous en code (`video/histoire/BoutonLike.tsx`) : jamais dans la dernière scène ni l'avant-dernière (zone du twist), fin au moins 2 s avant celle-ci ; sinon le bouton n'est pas affiché.

**Activation** (désactivée par défaut) : `"bouton_like": true` dans `histoires/recits/<id>.json` (ou `{ "t": secondes }`), ou au rendu `npx tsx scripts/histoire.ts rendu <id> --bouton-like` sans toucher au JSON. Format « blocs » (Shorts).

**Périmètre du test** : uniquement le prochain **Short A du lendemain**. Interdit sur les vidéos déjà livrées (lots 12 et 13) et sur tous les autres Shorts tant que le test n'est pas jugé.

## Règle de décision
1. Quand les statistiques du Short A sont stables (≥ 48 h après publication), relever : **pourcentage regardé moyen** (durée moyenne visionnée / durée) et **abonnés gagnés** (YouTube Studio, onglet du Short).
2. Comparer à la moyenne des **5 derniers Shorts récents sans bouton** (même chaîne, même format, durées proches).
3. **Garder** si le pourcentage regardé n'est pas inférieur de plus de 2 points à la moyenne ET les abonnés gagnés sont supérieurs ou égaux ; **retirer** si le pourcentage regardé baisse de plus de 2 points, ou si les abonnés gagnés n'augmentent pas. Cas intermédiaire : refaire un second test sur le Short A suivant avant de conclure.
4. Un seul Short = un échantillon faible : noter le résultat et ne pas conclure sur une seule différence minime.

## Journal
| Date | Short | % regardé (avec) | % regardé (moyenne 5 récents) | Abonnés gagnés (avec) | Abonnés (moyenne) | Décision |
|---|---|---|---|---|---|---|
| à remplir | Short A du lendemain | | | | | |
