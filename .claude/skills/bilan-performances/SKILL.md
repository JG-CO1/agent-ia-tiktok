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
   groupes d'au moins 3 vidéos, en citant les chiffres (n, médiane, moyenne). Signaler les données manquantes (n/d).
   - Pour comparer des groupes, prendre la **médiane** du rapport : une seule vidéo hors norme (12 000 vues, 258 % vu)
     fausse la moyenne.
   - Ne citer que des chiffres recopiés du rapport ou de `data/stats/derniers.json`. Pas de médiane, de moyenne
     « sans tel cas » ni de total calculés de tête (sans calculatrice, ils sortent faux : le 08/12, un écart
     d'accroche « 72 % contre 51 % » qui n'existait pas). Si le chiffre manque au rapport, le dire.
3. Mettre à jour la partie Studio Fantôme de `data/apprentissages.md`, du début jusqu'au premier séparateur `---`
   (80 lignes max pour cette partie) : « Ce qui marche », « Ce qui ne marche pas », « Hypothèses à tester »,
   « Expérience en cours » (une ou deux à la fois). Chaque point : constat + chiffres + date.
   Ne pas modifier ce qui suit le séparateur : ce sont les notes d'autres projets (par exemple « Studio Histoires »).
4. Règle solide (au moins 8 vidéos, écart net) : proposer l'ajustement de `config/chaine.json`
   (créneaux, durée cible) dans le bilan, sans le modifier sans validation humaine. De même pour ce que le
   propriétaire a décidé lui-même (la ligne éditoriale de `docs/LIGNE-EDITORIALE.md`, dont celle du 2026-12-08 : le
   résultat d'abord, plus de « Arrête de scroller », 25–30 s, sujets grand public ; la personnalité d'Ecto) : ses
   décisions restent telles quelles dans « À appliquer » ; le bilan peut proposer un essai contraire, jamais les
   retirer ni les remplacer.
5. Résumé de 10 lignes maximum dans `data/rapports/<date>-bilan.md`.
