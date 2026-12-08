---
name: bilan-performances
description: Analyse les statistiques réelles des vidéos publiées (vues, rétention, partages, abonnés) et met à jour data/apprentissages.md pour améliorer les prochains scripts. À utiliser chaque semaine ou pour tout bilan de performance.
---

# Bilan de performances

1. Lire le rapport le plus récent, `data/rapports/<date>.md`.
   - Mode automatique (workflow GitHub) : le relevé vient d'être fait par l'étape précédente, la seule à avoir les
     identifiants. **Ne pas lancer `npm run fm -- stats`** : sans identifiants il ne relève rien (la commande est
     refusée et le relevé précédent conservé). Au besoin, `npm run fm -- rapport --jours 14` régénère le rapport.
   - Session locale du propriétaire (avec `.env`) : `npm run fm -- stats`, puis `npm run fm -- rapport --jours 14`.
   - Un réseau sans chiffres : citer telle quelle sa note dans `data/stats/derniers.json`, sans rien en déduire
     d'autre sur les identifiants (l'agent ne les voit pas).
2. Analyser sans extrapoler : formats, créneaux, types d'accroche, durées, sujets. Ne conclure que sur des
   groupes d'au moins 3 vidéos, en citant les chiffres (n, moyenne). Signaler les données manquantes (n/d).
3. Mettre à jour `data/apprentissages.md` (80 lignes max) : « Ce qui marche », « Ce qui ne marche pas »,
   « Hypothèses à tester », « Expérience en cours » (une ou deux à la fois, par exemple accroche question
   contre affirmation sur 6 vidéos). Chaque point : constat + chiffres + date.
4. Règle solide (au moins 8 vidéos, écart net) : proposer l'ajustement de `config/chaine.json`
   (créneaux, durée cible) dans le bilan, sans le modifier sans validation humaine.
5. Résumé de 10 lignes maximum dans `data/rapports/<date>-bilan.md`.
