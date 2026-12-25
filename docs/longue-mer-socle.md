# Socle de la longue « la mer » : ce que chaque lieu doit savoir

Écrit par l'agent qui a construit le socle et le lieu `promenade` (25 décembre 2026).

SOCLE LONGUEMER PRÊT (toute la vidéo se dessine, types 0 erreur, vu au croquis et sur une planche réelle de 7 images). Dossier : video/histoire/blocs/conte/longuemer/
1. Chaque agent ne touche qu'à SON dossier lieux/<lieu>/ : remplacer lieu.ts (export LIEU: LieuLM), plans.ts (export PLANS: PlanLong[], via PL(...) et vise(...) de ../atelier/longue), sons.ts (une fonction sons(recit, minutage, plans, data)). Les temps : histoire.ts (TEMPS), passage(d,T) et bornes(d,"papa") de temps.ts, t/f/dit/cut idem. Déjà inscrit partout : ne pas toucher aux fichiers partagés.
2. Tout s'importe de ../../commun (l'en-tête de commun.ts dit comment). Personnages : perso("garcon"|"petit"|"mere"|"pere"|"pere7"|"glacier"|"perle"|"lou"|"facteur", p, ry, pose, FACE.doux, {plus, ouv, etat, figurant}) ; ECH[nom] ; ou(acteur,"tete"|"mainD"…).
3. Foule : habitant(id, i, p, ry, pose, face) = vrai figurant (14 tenues) ; passants(L, [{p,ry,i,phase,bras}], T, {visage}) = centaines de silhouettes, dans effets(). Reculer pieds posés : aReculons(pts, t0, v) puis recule(j, T, ech, sol).
4. Mer : const M = mer(T, {gels:[[t0,t1]], amp, tempete, geant, zg, cx}) (M.fige 0..1) ; dans LIEU : eaux: (d,T,ou) => [eau("mer", surface(M)), eau("lame", lame({x,z,l,h,T:M.tm}), {ordre:14})] ; gouttes arrêtées : suspendues(L, M, {c,s}, {cam, chute}) ; toute Grille faite main marche aussi (flaque, vitre d'eau). Sable : plage(L) dans fixe() + champs: () => ({sable:true}). Dune : dune() + champs {dune:true}, chapitres 5 et 6 seulement.
5. Lampe : troisCoups(T, t0) = 0..1 (D_COUPS = 1,86 s, LE rythme unique), LAMPE = #FFC24A, lampePoche(L, paume(sq,"d"), on), lampeTempete(L, M, on), halo(L, p, cam.pos, r, k).
6. Objets : echarpeCou(L, sq, T), echarpeTenue(L, a, b, T), echarpePliee(L, p, ry), tasse3(L, p, 0|1|2, T, cam.pos, fume), oeil(L, p, 0.62 puis 0.4, r, M), retroviseur(L, sq) ; texRegle() / texOeil() / texGlaces() dans toile.ts.
7. Décor : ville(cle, garde) (ville du Short sans la dune, `garde` ôte des façades derrière la caméra), villeSoir(), maisonDos(L, p, {l,h,p,c,toit,volets}) (dos aveugle), géographie de monde.ts (mer −z, promenade y = 2,4 z 21→30, sable y = 0,05z, port conseillé x = −26, rochers x = −44).
8. Lumières : HEURE.laiteux | or | gris | nuitNoire | bleue | lampions | aube, à étaler. T est arrondi à l'image dans def.ts. fixe(ou) doit renvoyer une liste mise en mémoire (un objet par variante).
9. Règle : FACE_MER (ry = π) pour tous jusqu'à scène 5 mot 53 ; jamais la dune ni la cabane avant. L'ouverture (scène 0) est l'éclair de la fête du chapitre 5 : même décor de lampions, garçon en PROM [0, 2.4, 24.2], vague lame({x:0, z:11.5, l:120, h:14}) ; le lieu dune reprend decorFete("mer"|"ville") de lieux/promenade/decor.ts, VAGUE de lieux/promenade/lieu.ts, foule(T, cri) et fouleLoin(cri) de lieux/promenade/jeu.ts (couloir libre devant le garçon).
10. Contrôle : npx tsx scripts/croquis.ts longue-mer <s,s> <image.jpg> 4 480 ; bash scripts/types.sh longuemer.
11. L'eau (eaux) se dessine avant toutes les plaques transparentes : vapeur, craie, reflets, halos passent devant elle sans réglage. Une plaque transparente placée DERRIÈRE une lame ne se verra pas à travers. Les textures transparentes ne se voient pas au croquis (damier) : les juger en planche.

Régie contradictoire au chapitre 1 (promenade 140 à 231, place 123 à 195) : retenu place 123 à 195, promenade reprend à 196.

## À reprendre avant le rendu (relecture du 25 décembre 2026)

- VIL-4 (484,6 à 486,7 s) : mesuré le 25 décembre au soir, la mer ne change pas plus que les pavés d'une image à l'autre ; rien à corriger, à revoir en pleine taille sur le rendu.
- Sons des lieux : collectés par `npx tsx scripts/longue/sons.ts longue-mer` (rien d'autre à brancher).
- **Ponton (chapitre 2 et tempête), retouché après la dernière planche en vraie lumière** : au premier rendu, regarder PAP-2 (94,4 s), BIS-1/2/3 (112,1, 113,2 et 114,3 s : maman embrasse la joue), SOI-6 (130,6 s : les deux lampes allumées ensemble), LAM-2 (133,4 s : visage de papa), TEM-4 et TEM-9 (pluie allégée), TEM-7 (173,1 s), TEM-10 (178,8 s).
- Gestes à réutiliser dans `dune` : `bisou(T, t0, { p })` avec `camBisou(p, k)` et `porteHaut(T, t0, { p, pere, enfant })`, dans `lieux/ponton/gestes.ts`.
- Rochers, à regarder d'abord dans le rendu : 196,6-198,2 s, 209-210,3 s, 215-216,5 s, 433,5 s, 451,4 s (planche à un seul œil et halo de la lanterne, vus au croquis seulement), 455,3-461,2 s (demi-tour de maman), 467,7-468,8 s, 478-480 s.
- Vus en vraie lumière le 25 décembre au soir, bons : toute la liste du ponton (sauf TEM-4 et TEM-9) et des rochers jusqu'à 228 s, et 451,4 s.
- Rendu d'avance : chapitres 0 à 3 (0 à 235 s), lieux finis. Le reste (4, 5, 6) après la flaque et la dune, avec un autre dossier `TMP_RENDU`.
- Flaque (chapitre 4) : relue en vraie lumière le 25 décembre au soir, petite vague refaite en langue de mer (`objets.ts`, `doigt`) ; chapitre 4 prêt à rendre.
