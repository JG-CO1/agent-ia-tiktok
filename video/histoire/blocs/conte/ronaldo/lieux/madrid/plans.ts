/**
 * Plans du lieu « madrid » (vidéo Ronaldo, module SANS React) — scène 4 (indice 4), mots 0 → 165 (245,5 → 303,4 s). Identifiants s04pB01…
 * Le plan suivant (agent D) démarre au mot 166 de la scène 4.
 * B01 Madrid vue du ciel, la fontaine, l'immense stade blanc « 6 JUILLET 2009 » · B02 l'estrade, deux silhouettes âgées génériques ·
 * B03 la nuit, il sort du tunnel · B04 frappe de loin au ralenti puis les ballons s'enchaînent, « 451 BUTS · 438 MATCHS » ·
 * B05 seul au rond central, « MEILLEUR BUTEUR DE L'HISTOIRE DU CLUB » · B06 les 61 ballons s'allument · B07 les 17 buts, vus depuis le filet ·
 * B08 sphères dorées « 2013 · 2014 · 2016 · 2017 » · B09 cinq sphères « 5 » et la rangée dans l'ombre · B10 deux coupes « 2 » ·
 * B11 il soulève la coupe, quatre coupes « 4 » · B12 cinq coupes « 5 », grue jusqu'au plan très large du stade illuminé.
 * Chaque plan a un mouvement de caméra visible ; sujets et textes au-dessus de la zone des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { DonneesConte, EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { ESTRADE_H, frappeLoin, tps } from "./histoire";

const L = "madrid";
const S = 4;
const D = (c: CtxGen) => c.data as DonneesConte;
const T = (c: CtxGen) => tps(D(c).mot);
const pos = (c: CtxGen, id: string, dt = 0): V3 => {
  const a = D(c).acteur(`madrid.${id}`, c.T + dt);
  return a ? a.p : [0, 0, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const BRUME: Record<string, [string, number, number]> = {
  jour: ["#CFE2F2", 360, 1800],
  nuit: ["#0A1330", 200, 900],
  gala: ["#06080F", 140, 520],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; flash?: [string, number] };
function E(c: CtxGen, cam: Cam, brume: [string, number, number], o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: brume,
    ciel: brume[0],
    fx: { vignette: o.vignette ?? 0.3, ...(o.teinte ? { teinte: o.teinte } : {}), ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];

export const PLANS: PlanLongue[] = [
  // B01 · « Le 6 juillet 2009, Cristiano Ronaldo est présenté au public… »
  PL(L, "s04pB01", "Décor : Madrid low-poly en plein soleil (avenues bordées d'arbres, immeubles clairs aux toits ocre, rond-point et sa fontaine), puis l'immense stade BLANC générique (façade à ailettes, toit en anneau, liseré doré, AUCUN lettrage) plein à craquer | Personnages : Ronaldo minuscule en blanc sur une estrade au centre de la pelouse | Action : la présentation | Caméra : grue qui part de la fontaine, s'élève au-dessus de l'avenue et plonge dans le stade | Lumière : plein jour | Effets : jets de la fontaine, confettis blancs et dorés, carton « 6 JUILLET 2009 » | Son : ville, fontaine, puis ovation", S, 0, (c) => {
    const k = lisse(c.p);
    const kc = lisse(entre(c.p, 0.05, 0.7));
    return E(c, viser(mel3([70, 26, 300], [34, 72, 178], k), mel3([0, 9, 190], [0, 4, 0], kc), mel(50, 46, k), 0.5, 0.56), BRUME.jour, { vignette: 0.22 });
  }),
  // B02 · « Ce jour-là, deux légendes l'accompagnent… »
  PL(L, "s04pB02", "Décor : l'estrade blanche à liseré doré au centre de la pelouse, les tribunes blanches pleines | Personnages : Ronaldo (maillot blanc uni) salue ; à ses côtés deux silhouettes âgées GÉNÉRIQUES (costumes sombres, cheveux gris, JAMAIS ressemblantes) applaudissent ; des photographes au pied de l'estrade | Action : il est présenté au public | Caméra : orbite lente autour de l'estrade, plan d'ensemble en pied | Lumière : plein jour | Effets : confettis, flashs | Son : ovation, applaudissements, déclencheurs", S, 15, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(18, 14.5, k), mel(0.55, -0.3, k), mel(5.6, 4.6, k)), [0, ESTRADE_H + 1.9, 0], 42, 0.5, 0.48), BRUME.jour, { vignette: 0.24 });
  }),
  // B03 · « Au Real Madrid, il entre dans une autre dimension. »
  PL(L, "s04pB03", "Décor : le stade blanc de nuit, la bouche du tunnel éclatante | Personnages : Ronaldo (blanc) sort du tunnel en courant et s'élance sur la pelouse illuminée | Action : il entre dans une autre dimension | Caméra : travelling arrière bas devant lui | Lumière : nuit bleue, projecteurs, porte lumineuse | Effets : flash blanc à l'entrée | Son : rugissement de la foule, crampons", S, 26, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "n.cr");
    return E(c, viser(mel3([4, 2.8, -15], [7, 3.4, -2], k), add(m, [0, 1.6, 0]), mel(46, 42, k), 0.5, 0.5), BRUME.nuit, { flash: flashA(c, T(c).real - 0.05, 0.4, 0.45) });
  }),
  // B04 · « Il marque, encore et encore : 451 buts en 438 matchs officiels… »
  PL(L, "s04pB04", "Décor : la pelouse de nuit, le but blanc et son filet, la foule | Personnages : Ronaldo arme une frappe de loin ; le ballon file au RALENTI ; le gardien générique plonge trop tard ; puis d'autres ballons rentrent de tous les angles | Action : il marque, encore et encore | Caméra : travelling latéral qui suit le ballon jusqu'au filet, puis lente avancée sur le filet qui se gonfle | Lumière : projecteurs, teinte froide pendant le ralenti | Effets : filet qui ondule, flashs, compteur doré qui monte jusqu'à « 451 BUTS · 438 MATCHS » | Son : souffle du ralenti, frappe, filets en rafale, rugissements", S, 35, (c) => {
    const { k: kF, arr } = frappeLoin(T(c));
    const k1 = lisse(entre(c.T, kF - 0.1, arr + 0.2));
    const k2 = lisse(entre(c.T, arr + 0.2, arr + 5));
    const r = lisse(entre(c.T, kF - 0.2, kF + 0.1)) * (1 - lisse(entre(c.T, arr, arr + 0.4)));
    return E(c, viser(add(mel3([8.5, 3.4, 12], [36, 4.6, 15], k1), [mel(0, -6, k2), mel(0, 2.4, k2), mel(0, 3, k2)]), mel3([18, 1.5, 2.6], [48, 2.0, 0.5], k1), mel(44, 50, k2), 0.5, 0.62), BRUME.nuit, { vignette: mel(0.3, 0.45, r), teinte: ["#8FB8FF", 0.1 * r] });
  }),
  // B05 · « … plus d'un but par match. Personne, dans toute l'histoire du club, n'a marqué autant. »
  PL(L, "s04pB05", "Décor : le rond central, l'immense stade blanc illuminé, foule debout | Personnages : Ronaldo seul au rond central, bras écartés | Action : le meilleur buteur de l'histoire du club | Caméra : grande orbite qui s'élève | Lumière : projecteurs | Effets : carton « MEILLEUR BUTEUR DE L'HISTOIRE DU CLUB » | Son : ovation", S, 51, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 1.2], mel(16, 40, k), mel(0.15, 1.1, k), mel(4.5, 26, k)), [0, mel(2, 1, k), 1.2], mel(42, 50, k), 0.5, 0.62), BRUME.nuit);
  }),
  // B06 · « Il inscrit soixante-et-un buts en une seule saison… »
  PL(L, "s04pB06", "Décor : la pelouse de nuit couverte de 61 ballons alignés en grille | Personnages : Ronaldo, mains sur les hanches, devant la grille | Action : les ballons s'allument un à un, dorés | Caméra : travelling latéral surélevé au-dessus des rangées | Lumière : projecteurs, halos dorés | Effets : compteur doré jusqu'à « 61 BUTS EN UNE SAISON » | Son : petits tintements en rafale, rumeur", S, 67, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-20, 9, 34], [15, 11, 30], k), [mel(-6, 4, k), 0, -3], 48, 0.5, 0.6), BRUME.nuit);
  }),
  // B07 · « Et en une seule édition de la Ligue des champions, il en marque dix-sept… »
  PL(L, "s04pB07", "Décor : vu depuis l'intérieur du but blanc, le filet au premier plan, la pelouse et la foule au fond | Personnages : Ronaldo au point de penalty ; les ballons arrivent l'un après l'autre au fond des filets ; il lève le poing | Action : dix-sept buts dans une seule édition | Caméra : caméra fixe derrière le filet qui s'élève lentement | Lumière : projecteurs | Effets : le filet se gonfle à chaque but, compteur doré de 1 à 17, carton « 17 BUTS EN UNE ÉDITION DE LIGUE DES CHAMPIONS » | Son : filets en rafale, frappes, rugissement final", S, 83, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([40, 3.0, -15], [42.5, 5.2, -12.5], k), mel3([42, 1.8, 0.5], [43, 1.8, 1], k), mel(54, 50, k), 0.5, 0.62), BRUME.nuit);
  }),
  // B08 · « Il remporte le Ballon d'Or en 2013, puis en 2014, en 2016, et en 2017. »
  PL(L, "s04pB08", "Décor : la pelouse plongée dans la pénombre, un grand faisceau doré | Personnages : Ronaldo en costume bleu nuit, debout à gauche, applaudit | Action : quatre sphères dorées génériques surgissent l'une après l'autre sur leurs socles, chacune avec sa petite plaque d'année | Caméra : travelling latéral devant les sphères | Lumière : nuit, faisceau doré | Effets : éclats dorés, cartons « 2013 · 2014 · 2016 · 2017 » | Son : tintements, nappe douce", S, 102, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-14, 3.8, 15], [11, 4.4, 14], k), [mel(-8, 7, k), 2.3, 0], 46, 0.5, 0.56), BRUME.gala, { vignette: 0.42, teinte: ["#FFC870", 0.05] });
  }),
  // B09 · « Ce cinquième Ballon d'Or lui permet d'égaler le record de Lionel Messi. »
  PL(L, "s04pB09", "Décor : la pénombre, le faisceau doré | Personnages : Ronaldo en costume salue | Action : une cinquième sphère s'allume : cinq sphères alignées « 5 » ; à côté apparaît une seconde rangée de cinq sphères dans l'ombre (le record égalé ; aucun personnage) | Caméra : long recul latéral qui découvre les deux rangées | Lumière : faisceau doré, rangée de droite bleutée et sombre | Effets : éclat de la cinquième sphère | Son : tintement grave, boum sourd", S, 117, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-2, 4.6, 17], [18, 13, 50], k), mel3([1, 2.4, 0], [16, 2.0, 0], k), mel(44, 48, k), 0.5, 0.56), BRUME.gala, { vignette: 0.42 });
  }),
  // B10 · « Avec le Real Madrid, il gagne deux championnats d'Espagne, »
  PL(L, "s04pB10", "Décor : la pelouse dans la pénombre, deux socles sous un faisceau doré | Personnages : aucun | Action : deux coupes de championnat génériques surgissent (« 2 ») | Caméra : orbite lente autour des deux coupes | Lumière : faisceau doré | Effets : éclats | Son : deux tintements", S, 129, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(13, 10.5, k), mel(-0.45, 0.35, k), mel(4.6, 4.0, k)), [0, 2.6, 0], 42, 0.5, 0.56), BRUME.gala, { vignette: 0.4 });
  }),
  // B11 · « … et il soulève quatre Ligues des champions, dont trois d'affilée juste avant son départ. »
  PL(L, "s04pB11", "Décor : la pelouse, quatre grandes coupes génériques aux grandes anses sur leurs socles derrière lui | Personnages : Ronaldo (blanc) soulève une grande coupe à bout de bras | Action : quatre Ligues des champions (« 4 ») ; les trois dernières coupes s'allument d'affilée | Caméra : plan moyen sur lui puis long recul qui découvre les quatre coupes | Lumière : faisceau doré, projecteurs qui remontent | Effets : confettis blancs et dorés | Son : clameur, confettis, trois tintements rapprochés", S, 140, (c) => {
    const k = lisse(entre(c.p, 0.1, 0.75));
    return E(c, viser(mel3([3.5, 3.4, 13], [8, 8.5, 31], k), mel3([0, 3.4, 3.2], [0, 2.6, -2.5], k), mel(42, 46, k), 0.5, 0.56), BRUME.nuit, { vignette: 0.34 });
  }),
  // B12 · « Il devient ainsi le premier homme à remporter la Ligue des champions cinq fois. »
  PL(L, "s04pB12", "Décor : cinq grandes coupes alignées sur leurs socles (le premier ROUGE, les quatre autres BLANCS), puis l'immense stade blanc illuminé dans la nuit de Madrid | Personnages : Ronaldo devant les coupes, bras levés | Action : le premier à gagner cinq fois la Ligue des champions (« 5 ») | Caméra : grue qui s'élève et recule jusqu'au plan très large du stade et de la ville | Lumière : projecteurs qui s'allument en grand | Effets : confettis, feux d'artifice au-dessus du toit, flashs | Son : ovation, feux d'artifice", S, 152, (c) => {
    const k = lisse(entre(c.p, 0.12, 1));
    return E(c, viser(mel3([0, 4.4, 24], [170, 125, 230], k), mel3([0, 3.4, -3], [0, 6, 0], k), mel(46, 52, k), 0.5, mel(0.55, 0.6, k)), BRUME.nuit, { vignette: 0.3 });
  }),
];
