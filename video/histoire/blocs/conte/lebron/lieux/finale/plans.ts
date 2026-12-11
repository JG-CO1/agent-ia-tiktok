/**
 * Plans du lieu « finale » (vidéo LeBron, module SANS React) — finale NBA 2016, MOMENT LE PLUS FORT de la vidéo : scène 5 (indice 5), mots 45 → 149.
 * Le plan suivant (lieu « cleveland », mot 150) démarre à la fin de cette plage. Identifiants : s06pD01… (D = agent D).
 * D01 arène adverse « 2016 » (grue) · D02 tableau « 1 – 3 » (contre-plongée) · D03 LeBron, mains sur les genoux · D04 il relève la tête, l'équipe se rassemble (orbite basse) ·
 * D05 tableau « 2 – 3 » → « 3 – 3 » · D06 « MATCH 7 », recul en plongée sur toute la salle · D07 horloge, « 89 – 89 », bascule vers le jeu · D08 contre-attaque (travelling latéral) ·
 * D09 LE CONTRE au ralenti (contre-plongée sous le panier) · D10 « 19 JUIN 2016 » puis « 93 – 89 » · D11 sirène, « 4 – 3 », grue vers le parquet en liesse · D12 LeBron à genoux, l'équipe autour.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, rel, secousse, viser, type Cam, type V3 } from "../../../cam";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 5;
const BRUME_FROID: [string, number, number] = ["#07122A", 70, 230];
const BRUME_CHAUD: [string, number, number] = ["#1A0C12", 70, 230];

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number; amb?: string; chaud?: boolean };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  return {
    cam: cam2,
    brouillard: o.chaud ? BRUME_CHAUD : BRUME_FROID,
    ciel: o.chaud ? "#12080C" : "#050A18",
    ambiance: o.amb ?? "",
    fx: { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? (o.chaud ? ["#FFB070", 0.08] : ["#7FA6FF", 0.09]), ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const FACE: V3 = [0, 25, 6.03]; // face +z du tableau

export const PLANS: PlanLongue[] = [
  // D01 · « L'année suivante, les deux équipes se retrouvent en finale. »
  PL("finale", "s06pD01", "Décor : arène adverse elliptique bleu et or, cuvette pleine, coursive lumineuse, cube de tableau « 2016 », lumière froide bleutée | Personnages : les deux équipes face à face au rond central (bordeaux contre bleu et or) | Action : l'année suivante, les deux mêmes équipes en finale | Caméra : grue qui descend d'un angle haut vers le rond central, plan d'ensemble | Lumière : faisceaux froids, brume bleue | Effets : flashs dans les tribunes | Son : foule adverse électrique", S, 45, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-34, 27, 30], [-21, 12.5, 21], k), mel3([0, 15, 0], [0, 3.2, 0], k), mel(56, 48, k), 0.5, 0.4), { vignette: 0.34, entree: 0.25 });
  }),
  // D02 · « Golden State mène la série trois victoires à une. » : « 1 – 3 » au mot 59
  PL("finale", "s06pD02", "Décor : le cube du tableau vu d'en bas, deux plaques de couleur (bordeaux, bleu-or) et leurs pastilles, anneaux de LED | Personnages : aucun | Action : la série affiche « 1 – 3 » | Caméra : contre-plongée sur le tableau, léger travelling latéral | Lumière : froide | Effets : éclat du chiffre | Son : rumeur, coup grave sur « 1 – 3 »", S, 54, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-7, 12.5, 25], [-2.5, 13.5, 21.5], k), mel3([1, 25.4, 6], [0, 25.2, 6], k), mel(40, 36, k), 0.5, 0.42), { vignette: 0.42 });
  }),
  // D03 · « Cleveland est au bord de l'élimination. » : LeBron, mains sur les genoux
  PL("finale", "s06pD03", "Décor : le parquet, l'arène floue derrière lui, adversaires qui célèbrent au loin | Personnages : LeBron (bordeaux, bandeau blanc), penché, mains sur les genoux, tête basse ; coéquipiers mains sur les hanches | Action : au bord de l'élimination | Caméra : poussée lente vers lui, plan moyen, profondeur de champ simulée | Lumière : bleu froid | Effets : bokeh | Son : cœur, foule adverse", S, 63, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.lbj", [mel(-1.8, -1.0, k), mel(0.75, 0.85, k), mel(5.8, 4.5, k)]), rel(c, "finale.lbj", [0, 1.75, 0]), mel(44, 38, k), 0.5, 0.38), { vignette: 0.5, amb: "bokeh" });
  }),
  // D04 · « Mais l'équipe de LeBron réalise une remontée historique. » : il relève la tête, l'équipe se rassemble
  PL("finale", "s06pD04", "Décor : le parquet, faisceaux au-dessus | Personnages : LeBron qui se redresse, quatre coéquipiers bordeaux qui l'entourent, mains jointes au centre | Action : le début d'une remontée historique | Caméra : orbite basse en contre-plongée autour du groupe | Lumière : le froid se réchauffe légèrement | Effets : bokeh | Son : rumeur qui monte", S, 69, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [-5.0, 0, -1.0];
    return E(c, viser(orbite(centre, mel(7.6, 6.2, k), mel(1.05, 2.0, k), mel(1.4, 1.8, k)), [centre[0], 2.6, centre[2]], mel(46, 42, k), 0.5, 0.46), { vignette: 0.42, amb: "bokeh", teinte: ["#FFC890", 0.05 * k] });
  }),
  // D05 · « Les Cavaliers gagnent le cinquième match. Puis le sixième. » : « 2 – 3 » (mot 79) puis « 3 – 3 » (mot 83)
  PL("finale", "s06pD05", "Décor : le tableau de près, deux plaques de couleur, pastilles bordeaux qui s'allument | Personnages : aucun | Action : « 2 – 3 », puis « 3 – 3 » | Caméra : travelling latéral rapproché devant le tableau | Lumière : LED or et bleues | Effets : éclat à chaque victoire | Son : deux coups clairs", S, 77, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7, 20.5, 19.5], [-5, 21.5, 18.5], k), mel3([2.0, 25.1, 6], [-1.4, 25.1, 6], k), 40, 0.5, 0.42), { vignette: 0.4, flash: flashA(c, evD(c).finale_33, 0.35, 0.12, "#FFE6B0") });
  }),
  // D06 · « Tout se joue sur un septième match, chez les Warriors. » : « MATCH 7 », recul en plongée
  PL("finale", "s06pD06", "Décor : « MATCH 7 » sur le tableau, puis toute l'arène adverse debout, mer de supporters or et bleu | Personnages : les joueurs minuscules au rond central | Action : tout se joue sur un septième match, chez l'adversaire | Caméra : recul et montée depuis le tableau jusqu'à une plongée vertigineuse | Lumière : froide, coursive lumineuse | Effets : flashs | Son : foule adverse qui gronde", S, 86, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.18, 1));
    return E(c, viser(mel3([1, 23, 19], [16, 36, 38], k), mel3(FACE, [0, 2, 0], kl), mel(40, 60, k), 0.5, mel(0.42, 0.5, kl)), { vignette: 0.36 });
  }),
  // D07 · « À moins de deux minutes de la fin, le score est à égalité. » : horloge, « 89 – 89 » (mot 104), puis bascule vers le jeu
  PL("finale", "s06pD07", "Décor : le tableau, horloge rouge sous les deux minutes, plaques de couleur, puis le parquet où Cleveland attaque | Personnages : joueurs en attaque placée, meneur bordeaux qui dribble | Action : « 89 – 89 », égalité dans les deux dernières minutes | Caméra : contre-plongée sur le tableau puis bascule vers le bas, vers le jeu | Lumière : froide, tendue | Effets : éclat sur « 89 – 89 » | Son : tension, cœur, dribbles", S, 96, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.88, 1));
    return E(c, viser(mel3([-4, 13.5, 24], [-6.5, 9.5, 21.5], k), mel3(FACE, [-12, 2.2, 0], kl), mel(40, 50, kl), 0.5, mel(0.42, 0.44, kl)), { vignette: 0.42 });
  }),
  // D08 · « Golden State part en contre-attaque, et LeBron surgit derrière… »
  PL("finale", "s06pD08", "Décor : le parquet qui file, tribunes floues | Personnages : l'attaquant adverse (bleu et or) qui file en dribble vers le panier de droite ; LeBron (bordeaux) qui surgit derrière et accélère | Action : contre-attaque adverse, LeBron lancé à sa poursuite | Caméra : travelling latéral au ras du parquet qui suit l'attaquant, LeBron entre par la gauche au premier plan | Lumière : froide | Effets : légère secousse | Son : dribbles rapides, pas de course, souffle de la foule", S, 109, (c) => {
    const g = rel(c, "finale.g1", [0, 0, 0]);
    const k = lisse(c.p);
    return E(c, viser([g[0] - 3.5, mel(2.3, 2.6, k), 10.0], [g[0] + 2.0, 2.4, -0.5], mel(48, 44, k), 0.5, 0.42), { vignette: 0.42, tremble: 0.03 });
  }),
  // D09 · « …pour contrer son tir. » : LE CONTRE au ralenti, contre-plongée sous le panier
  PL("finale", "s06pD09", "Décor : le panier de droite, planche et cercle orange, la salle assombrie, un faisceau blanc sur l'action | Personnages : l'attaquant (bleu et or) qui monte au lay-up ; LeBron (bordeaux) qui vole derrière lui, bras tendu | Action : au ralenti, la main de LeBron stoppe le ballon, qui repart | Caméra : contre-plongée sous le panier, lente dérive latérale | Lumière : faisceau blanc, salle sombre | Effets : RALENTI, traînée du ballon, éclair blanc au contact | Son : ralenti, coup sec du contre", S, 118, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return E(c, viser(mel3([14.6, 1.3, 13.5], [17.0, 1.7, 12.2], k), mel3([16.8, 5.0, -0.2], [18.0, 5.2, -0.2], k), mel(48, 44, k), 0.5, 0.42), { vignette: 0.55, flash: flashA(c, ev.finale_contact, 0.3, 0.35) });
  }),
  // D10 · « Le 19 juin 2016, Cleveland gagne 93 à 89, »
  PL("finale", "s06pD10", "Décor : le tableau qui affiche « 19 JUIN 2016 », puis le score « 93 – 89 » et l'horloge à zéro | Personnages : aucun | Action : Cleveland gagne 93 à 89 | Caméra : poussée lente en contre-plongée vers le tableau | Lumière : froide qui commence à s'éclaircir | Effets : éclat sur le score | Son : foule adverse qui se tait, coup grave", S, 124, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([6, 14, 26], [2.5, 16, 20.5], k), mel3([0.6, 25.3, 6], [0, 25.1, 6], k), mel(42, 36, k), 0.5, 0.42), { vignette: 0.4 });
  }),
  // D11 · « et remporte la série quatre victoires à trois. » : sirène, « 4 – 3 », grue vers le parquet en liesse
  PL("finale", "s06pD11", "Décor : la sirène, « 4 – 3 » sur le tableau, pluie de confettis bordeaux et or, faisceaux qui balaient la salle | Personnages : les joueurs de Cleveland qui courent et sautent au centre, adversaires abattus | Action : Cleveland remporte la série quatre victoires à trois | Caméra : depuis les tribunes, le tableau « 4 – 3 » au-dessus de la salle en liesse, lente poussée | Lumière : explosion bordeaux et or | Effets : confettis, flashs | Son : sirène, rugissement, confettis", S, 133, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([2.5, 14.5, 27], [0.5, 13.0, 23], k), mel3(FACE, [0, 24.6, 6], k), mel(52, 48, k), 0.5, 0.3), { vignette: 0.3, chaud: true, flash: flashA(c, evD(c).finale_buzzer, 0.4, 0.4, "#FFE6B0"), tremble: 0.02 });
  }),
  // D12 · « C'est le premier titre de l'histoire de la franchise. » : LeBron à genoux, l'équipe autour
  PL("finale", "s06pD12", "Décor : le parquet sous les confettis bordeaux et or, faisceaux chauds | Personnages : LeBron à genoux, visage dans les mains ; ses coéquipiers l'entourent et l'étreignent | Action : le premier titre de l'histoire de la franchise | Caméra : orbite lente en contre-plongée autour du groupe | Lumière : bordeaux et or | Effets : confettis, bokeh chaud | Son : ovation, applaudissements", S, 141, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(6.0, 4.8, k), mel(-0.5, 0.4, k), mel(1.2, 1.6, k)), [0, 1.8, -0.4], mel(48, 44, k), 0.5, 0.44), { vignette: 0.36, chaud: true, amb: "bokeh" });
  }),
];
