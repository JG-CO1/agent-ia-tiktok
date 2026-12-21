/**
 * Plans du lieu « portugal » (vidéo Ronaldo, agent D ; module SANS React) — palette ROUGE SOMBRE + VERT SOMBRE + OR.
 * Scène 4, mots 166 → 275 (303,4 → 343,6 s ; le plan précédent, « madrid », finit au mot 165 ; le suivant est la scène 5, « turin ») :
 *   P01 le chemin plus difficile · P02 2014, le vestiaire · P03 glace au genou gauche, bandage à la cuisse gauche · P04 EURO 2016 — FINALE, SAINT-DENIS
 *   P05 il est touché · P06 le brancard, ses coéquipiers continuent, PROLONGATIONS · P07 109', la frappe de loin (RALENTI)
 *   P08 1 – 0, la coupe générique · P09 2019, au couchant · P10 LIGUE DES NATIONS (fondu de sortie)
 * Scène 6, mots 0 → 90 (419,9 → 456,5 s ; le plan suivant est « riyad », mot 91) :
 *   Q01 2026, 6E COUPE DU MONDE (fondu d'entrée) · Q02 le 144e but · Q03 145e et 146e buts · Q04 six phases finales · Q05 six globes et six années
 *   Q06 5 NOVEMBRE 2026, il retire le bandeau · Q07 234 SÉLECTIONS · 146 BUTS · Q08 deux records, le stade debout.
 * Chaque plan a un mouvement de caméra visible ; plans larges et moyens, personnages en pied ; sujets et textes au-dessus des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, melCam, orbite, viser, type Cam, type V3 } from "../../../cam";
import { BRANC_A, BRANC_B, ECRAN_P, kT, trajet, type Ev } from "./pos";

const L = "portugal";
const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
type Amb = "nuit" | "vest" | "couchant" | "ete" | "crepuscule" | "vide";
const BRUME: Record<Amb, [string, number, number]> = {
  nuit: ["#120C10", 150, 560],
  vest: ["#0B0D12", 40, 140],
  couchant: ["#C8786A", 160, 640],
  ete: ["#A9CBE6", 200, 780],
  crepuscule: ["#2A2448", 150, 560],
  vide: ["#050608", 110, 420],
};
const CIEL: Record<Amb, string> = { nuit: "#0E0A10", vest: "#0B0D12", couchant: "#E08A6A", ete: "#8EC2EC", crepuscule: "#352C5A", vide: "#050608" };
const TEINTE: Record<Amb, [string, number]> = {
  nuit: ["#FFC8A0", 0.06],
  vest: ["#A8C8FF", 0.08],
  couchant: ["#FF9A60", 0.08],
  ete: ["#FFF0C0", 0.05],
  crepuscule: ["#9A8CFF", 0.06],
  vide: ["#C8D0FF", 0.05],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] };
function E(c: CtxGen, a: Amb, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: BRUME[a],
    ciel: CIEL[a],
    fx: { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? TEINTE[a], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const kTT = (c: CtxGen, a: number, b: number) => lisse(kT(c.T, a, b));
const S4 = 4;
const S6 = 6;

export const PLANS: PlanLongue[] = [
  // ======================================================================= SCÈNE 4
  // P01 · « Mais avec le Portugal, le chemin est plus difficile. »
  PL(L, "s04pD01", "Décor : grand stade générique de nuit, tribunes rouge sombre et vert sombre, rampe de projecteurs dorée, brume | Personnages : Ronaldo (maillot rouge sombre, short vert sombre, bandeau blanc de capitaine) seul au rond central, le ballon au pied | Action : il avance lentement, le ballon devant lui ; le chemin est plus difficile | Caméra : grue qui descend des tribunes vers lui | Lumière : nuit, faisceaux dorés | Effets : léger fondu d'entrée | Son : rumeur de stade grave, pas sur la pelouse, ballon poussé", S4, 166, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([-46, 36, 66], [-13, 6.2, 21], k), mel3([-2, 3, 2], [0, 2.4, 2], k), mel(46, 38, k), 0.5, 0.48), { entree: 0.25 });
  }),
  // P02 · « En 2014, à l'approche de la Coupe du monde, »
  PL(L, "s04pD02", "Décor : vestiaire carrelé, murs vert sombre et rouge sombre, casiers en bois, long banc, néons | Personnages : Ronaldo (tenue du Portugal, bandeau) assis seul sur le banc, tête baissée ; un kiné-silhouette (survêtement vert sombre) entre avec une poche de glace | Action : la blessure avant la Coupe du monde | Caméra : travelling latéral lent dans le vestiaire | Lumière : froide, néons | Effets : légende « 2014 » | Son : néon qui bourdonne, pas du kiné sur le carrelage, porte", S4, 175, (c) => {
    const k = lisse(c.p);
    return E(c, "vest", viser(mel3([7.0, 4.6, 11.5], [3.0, 4.2, 10.6], k), mel3([-0.8, 2.0, 0.2], [0, 1.9, -0.2], k), 42, 0.5, 0.5), { vignette: 0.4 });
  }),
  // P03 · « il souffre d'une tendinite au genou gauche, et d'une blessure à la cuisse gauche. »
  PL(L, "s04pD03", "Décor : le vestiaire, table de soins, seau de glace | Personnages : Ronaldo assis, tête basse ; le kiné à genou devant lui | Action : une poche de glace se pose sur son GENOU GAUCHE, puis un bandage blanc entoure sa CUISSE GAUCHE (sobre) | Caméra : lent arc de cercle du côté gauche de Ronaldo, plan moyen | Lumière : froide | Effets : aucun | Son : glaçons, bande Velcro, souffle du néon", S4, 184, (c) => {
    const k = lisse(c.p);
    return E(c, "vest", viser(orbite([0.1, 0, 0], mel(10.6, 9.4, k), mel(1.15, 0.85, k), mel(4.6, 4.0, k)), [0.1, 1.9, 0], 40, 0.5, 0.5), { vignette: 0.42 });
  }),
  // P04 · « Deux ans plus tard, à l'Euro 2016, le Portugal atteint la finale, contre la France, au Stade de France. »
  PL(L, "s04pD04", "Décor : le grand stade générique de nuit, plein, tribunes rouge sombre et vert sombre, écran géant « 0 – 0 » | Personnages : les deux équipes alignées face à la tribune : rouge sombre et vert sombre (Ronaldo en tête, bandeau) et bleu marine génériques | Action : la finale | Caméra : grue aérienne qui plonge du ciel jusqu'à l'alignement | Lumière : projecteurs dorés | Effets : légendes « EURO 2016 — FINALE » puis « SAINT-DENIS », feux d'artifice discrets | Son : clameur immense, tambours sourds, feux d'artifice", S4, 198, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([-34, 62, 44], [-8, 6.4, 34], k), mel3([0, 4, 0], [-1, 3.0, 8], k), mel(50, 40, k), 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.4, 0.15, "#FFE6B0") });
  }),
  // P05 · « Mais en première période, son capitaine est touché, et doit quitter le terrain. »
  PL(L, "s04pD05", "Décor : la pelouse de la finale, de nuit | Personnages : Ronaldo (bandeau) file avec le ballon ; un défenseur bleu marine générique le percute ; il tombe et reste assis, les mains sur le genou gauche ; deux soigneurs-silhouettes accourent, un coéquipier s'agenouille | Action : il est touché et doit quitter le terrain | Caméra : travelling latéral bas qui suit la course, puis s'approche doucement | Lumière : projecteurs, la foule s'assombrit | Effets : bandeau de score « 0 – 0 » | Son : course, crampons, choc, sifflet, foule qui retient son souffle", S4, 217, (c) => {
    const e = ev(c);
    const tC = e.portugal_touche;
    const k = kTT(c, c.T - c.t, tC + 0.3);
    const a = viser([mel(-31, -15, k), 3.4, 22], [mel(-24, -8.5, k), 1.8, 4], 40, 0.5, 0.5);
    const b = viser([-13, 4.2, 16.5], [-8.4, 1.4, 3.6], 36, 0.5, 0.5);
    return E(c, "nuit", melCam(a, b, kTT(c, tC + 0.6, c.T - c.t + c.d)), { vignette: 0.38 });
  }),
  // P06 · « Ses coéquipiers doivent continuer sans lui. Le match va jusqu'aux prolongations. »
  PL(L, "s04pD06", "Décor : la pelouse, la ligne de touche, le tunnel au loin ; l'écran géant | Personnages : Ronaldo allongé sur un brancard générique porté par quatre brancardiers-silhouettes ; un coéquipier porte désormais le bandeau blanc ; plus loin, ses coéquipiers rouge sombre et les bleu marine continuent de jouer | Action : ils continuent sans lui ; le match va jusqu'aux prolongations | Caméra : suit le brancard, puis pivote et s'élève vers le jeu et l'écran géant | Lumière : nuit, plan silencieux et large | Effets : écran et légende « PROLONGATIONS » | Son : applaudissements respectueux, pas des brancardiers, la partie qui reprend, sifflet", S4, 230, (c) => {
    const e = ev(c);
    const t0 = c.T - c.t;
    const tr = trajet(c.T, t0 + 0.2, t0 + 5.2, BRANC_A, BRANC_B);
    const a = viser([-21, 5.2, 15], [tr.p[0], 1.6, tr.p[2]], 40, 0.5, 0.5);
    const b = viser([-12, 9.5, 17], ECRAN_P, 32, 0.5, 0.42);
    return E(c, "nuit", melCam(a, b, kTT(c, e.portugal_prolong - 1.6, e.portugal_prolong - 0.1)), { vignette: 0.4 });
  }),
  // P07 · « À la cent-neuvième minute, Éder marque. » (RALENTI)
  PL(L, "s04pD07", "Décor : la surface adverse, le but, l'écran « 109' » | Personnages : un coéquipier rouge sombre GÉNÉRIQUE (silhouette, jamais ressemblant) frappe de loin ; le gardien bleu marine générique plonge trop tard ; défenseurs bleu marine | Action : la frappe de la 109e minute, au RALENTI, le filet tremble | Caméra : de côté au ras de la pelouse, lente dérive qui suit le ballon jusqu'au filet | Lumière : s'assombrit pendant le ralenti, un faisceau doré sur le tireur | Effets : RALENTI, traînée du ballon, légende « 109' », « 1 – 0 » sur l'écran | Son : cœur qui bat, frappe sourde, filet, explosion de la foule", S4, 241, (c) => {
    const k = lisse(c.p);
    const e = ev(c);
    const rall = c.T > c.T - c.t + 0.55 && c.T < e.portugal_marque + 0.15;
    return E(c, "nuit", viser(mel3([33, 2.4, -24], [53, 2.9, -20], k), mel3([42, 1.8, -4], [67, 2.2, 2], k), 42, 0.5, 0.5), {
      vignette: rall ? 0.52 : 0.34, teinte: rall ? ["#C89A50", 0.12] : undefined, flash: flashA(c, e.portugal_marque, 0.6, 0.3, "#FFD27A"),
    });
  }),
  // P08 · « Le Portugal gagne un à zéro et remporte le premier grand trophée de son histoire. »
  PL(L, "s04pD08", "Décor : le centre de la pelouse sous une pluie de confettis rouge sombre, vert et or, feux d'artifice au-dessus du toit | Personnages : Ronaldo (bandeau, genouillère blanche au genou gauche) bras écartés puis soulève une coupe dorée GÉNÉRIQUE ; coéquipiers qui sautent autour | Action : 1 – 0, premier grand trophée | Caméra : contre-plongée basse qui tourne lentement autour de lui | Lumière : explosion dorée | Effets : grand « 1 – 0 » doré, confettis, feux d'artifice | Son : sifflet final, explosion de joie, feux d'artifice, confettis", S4, 247, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(orbite([0, 0, 0], mel(12, 10, k), mel(-0.35, 0.3, k), 1.3), [0, 3.4, 0], 46, 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.5, 0.25, "#FFE6B0"), vignette: 0.28 });
  }),
  // P09 · « Trois ans plus tard, Ronaldo soulève aussi »
  PL(L, "s04pD09", "Décor : le même stade générique au coucher du soleil, ciel orangé, foule rouge sombre et verte | Personnages : Ronaldo (bandeau) au centre au milieu de ses coéquipiers qui applaudissent ; il commence à lever une coupe argent et or GÉNÉRIQUE | Action : trois ans plus tard | Caméra : grue aérienne qui s'approche du stade au couchant | Lumière : dorée, rasante | Effets : légende « 2019 », feux d'artifice | Son : whoosh, clameur, applaudissements", S4, 262, (c) => {
    const k = lisse(c.p);
    return E(c, "couchant", viser(mel3([-150, 74, 150], [-46, 22, 58], k), [0, 4, 0], mel(46, 40, k), 0.5, 0.5));
  }),
  // P10 · « la Ligue des nations, toujours comme capitaine. » (fin de la scène 4)
  PL(L, "s04pD10", "Décor : le centre de la pelouse au couchant, confettis rouge sombre, vert, or et blanc | Personnages : Ronaldo (bandeau de capitaine) soulève la coupe générique argent et or ; coéquipiers qui sautent | Action : la Ligue des nations, comme capitaine | Caméra : arc de cercle bas, puis grue qui s'élève au-dessus du stade | Lumière : coucher de soleil, halo doré sur la coupe | Effets : légende « LIGUE DES NATIONS », confettis, feux d'artifice, fondu au noir de sortie | Son : explosion de joie, confettis, feux d'artifice, clameur qui s'éloigne", S4, 270, (c) => {
    const k1 = kTT(c, c.T - c.t, c.T - c.t + 3.2);
    const a = viser(orbite([0, 0, 0], 11, mel(-0.3, 0.2, k1), 1.5), [0, 3.6, 0], 44, 0.5, 0.5);
    const b = viser([-34, 32, 56], [0, 5, 0], 46, 0.5, 0.5);
    return E(c, "couchant", melCam(a, b, kTT(c, c.T - c.t + 3.0, c.T - c.t + c.d)), { sortie: 0.9, vignette: 0.3 });
  }),

  // ======================================================================= SCÈNE 6
  // Q01 · « En 2026, Cristiano Ronaldo dispute sa sixième Coupe du monde. »
  PL(L, "s06pD01", "Décor : grand stade générique en plein été, ciel bleu, soleil, tribunes rouge sombre et vertes pleines | Personnages : Ronaldo (bandeau de capitaine) sort du tunnel en tête de ses coéquipiers rouge sombre et vert sombre | Action : sa sixième Coupe du monde | Caméra : grue qui descend de la pelouse vers la sortie du tunnel, face aux joueurs | Lumière : soleil d'été | Effets : fondu d'entrée, légendes « 2026 » puis « 6E COUPE DU MONDE » (sous la plaque de chapitre) | Son : clameur d'été, pas dans le tunnel, applaudissements", S6, 0, (c) => {
    const k = lisse(c.p);
    return E(c, "ete", viser(mel3([13, 10, -8], [7, 5.2, -15], k), mel3([0, 3, -50], [0, 2.8, -40], k), 44, 0.5, 0.46), { entree: 0.4, vignette: 0.24 });
  }),
  // Q02 · « Pendant l'été, il marque les cent quarante-quatrième, »
  PL(L, "s06pD02", "Décor : la surface de réparation au soleil, le but | Personnages : Ronaldo (bandeau) file balle au pied et frappe ; gardien générique (maillot jaune uni) ; défenseurs gris-bleu génériques | Action : le 144e but | Caméra : travelling latéral qui accompagne la course jusqu'au but | Lumière : plein soleil | Effets : filet qui gonfle, compteur doré « 144 » | Son : course, frappe, filet, clameur", S6, 10, (c) => {
    const k = lisse(c.p);
    return E(c, "ete", viser(mel3([28, 4.6, 36], [50, 5.0, 31], k), mel3([36, 1.8, 14], [62, 2.0, 2], k), 42, 0.5, 0.5), { vignette: 0.24 });
  }),
  // Q03 · « cent quarante-cinquième et cent quarante-sixième buts de sa carrière internationale. »
  PL(L, "s06pD03", "Décor : la surface, le but, les tribunes en fête | Personnages : Ronaldo (bandeau) marque de la tête sur un centre, puis d'une frappe en course ; gardien générique qui plonge | Action : les 145e et 146e buts | Caméra : plan large en diagonale qui pousse vers le but puis s'élève | Lumière : soleil d'été | Effets : filet qui gonfle deux fois, compteur doré « 144 · 145 · 146 » | Son : centre, tête, filet, clameur ; frappe, filet, explosion de joie", S6, 17, (c) => {
    const k = lisse(c.p);
    const a = viser(mel3([45, 8, 31], [49, 7.5, 27], k), [62, 2.2, 0.5], 44, 0.5, 0.52);
    const b = viser([40, 15, 36], [64, 5, 0], 46, 0.5, 0.5);
    return E(c, "ete", melCam(a, b, kTT(c, c.T - c.t + 2.9, c.T - c.t + c.d)), { vignette: 0.24 });
  }),
  // Q04 · « Il devient le premier joueur à marquer dans six phases finales de Coupe du monde : »
  PL(L, "s06pD04", "Décor : la pelouse au crépuscule, ciel violet, six socles sombres alignés portant six globes dorés encore éteints | Personnages : Ronaldo (bandeau) marche le long des globes | Action : six phases finales | Caméra : travelling latéral le long de la rangée | Lumière : crépuscule froid, rampe de projecteurs pâle | Effets : grand « 6 » doré | Son : rumeur du stade, pas, souffle grave", S6, 27, (c) => {
    const k = lisse(c.p);
    return E(c, "crepuscule", viser(mel3([-31, 4.8, 14], [-15, 5.4, 16], k), mel3([-21, 2.2, -3], [-7, 2.4, -2], k), 44, 0.5, 0.5));
  }),
  // Q05 · « en 2006, 2010, 2014, 2018, 2022 et 2026. »
  PL(L, "s06pD05", "Décor : les six globes au crépuscule | Personnages : Ronaldo (bandeau) passe derrière la rangée | Action : à chaque année prononcée, un globe s'allume et un faisceau de lumière descend du ciel | Caméra : long travelling latéral qui suit l'allumage de gauche à droite | Lumière : chaque globe s'illumine d'or | Effets : années « 2006 · 2010 · 2014 · 2018 · 2022 · 2026 » qui s'ajoutent une à une | Son : six tintements dorés montants, rumeur qui monte", S6, 43, (c) => {
    const k = c.p;
    return E(c, "crepuscule", viser(mel3([-22, 5, 15], [14, 6, 18], k), mel3([-14, 2.4, -2], [13, 3, -2], k), 46, 0.5, 0.5));
  }),
  // Q06 · « Le 5 novembre 2026, il annonce sa retraite internationale. »
  PL(L, "s06pD06", "Décor : le stade générique vide et sombre, un seul projecteur éclaire le centre | Personnages : Ronaldo seul au rond central ; il retire lentement son bandeau blanc de capitaine et le garde dans la main | Action : il annonce sa retraite internationale | Caméra : lente poussée frontale | Lumière : faisceau unique, nuit profonde | Effets : légende « 5 NOVEMBRE 2026 » | Son : vent dans le stade vide, souffle grave, un pas", S6, 51, (c) => {
    const k = lisse(c.p);
    return E(c, "vide", viser(mel3([0, 5.6, 25], [0, 4.2, 14], k), [0, 3.0, 0], mel(40, 36, k), 0.5, 0.5), { vignette: 0.45 });
  }),
  // Q07 · « Il quitte la sélection du Portugal avec deux cent trente-quatre sélections et cent quarante-six buts. »
  PL(L, "s06pD07", "Décor : le stade vide, un socle sombre à liseré doré près du rond central | Personnages : Ronaldo pose le bandeau blanc sur le socle, se redresse et le regarde | Action : il quitte la sélection | Caméra : lent arc de cercle autour de lui et du socle | Lumière : faisceau unique | Effets : compteurs dorés qui défilent « 234 SÉLECTIONS » et « 146 BUTS » | Son : bandeau posé (doux), compteurs qui défilent, souffle grave", S6, 60, (c) => {
    const k = lisse(c.p);
    return E(c, "vide", viser(orbite([0.8, 0, 0.7], mel(13, 10.5, k), mel(0.6, -0.1, k), mel(4.8, 4.0, k)), [0.8, 2.3, 0.7], 40, 0.5, 0.52), { vignette: 0.45 });
  }),
  // Q08 · « Deux records du football international masculin : le plus de matchs, et le plus de buts. »
  PL(L, "s06pD08", "Décor : le stade se rallume, plein, la foule debout | Personnages : Ronaldo (sans bandeau) salue les tribunes, entre deux trophées dorés GÉNÉRIQUES posés sur des socles | Action : deux records ; le stade applaudit debout | Caméra : grue de recul qui s'élève au-dessus de la pelouse | Lumière : projecteurs dorés | Effets : « 234 » et « 146 » dorés, « RECORD » sous chacun, confettis légers | Son : ovation, applaudissements debout, carillon doré", S6, 75, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([0, 4.2, 15.5], [-30, 24, 70], k), mel3([0, 3, 1], [0, 6, 0], k), mel(42, 48, k), 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.5, 0.2, "#FFE6B0") });
  }),
];
void entre;
