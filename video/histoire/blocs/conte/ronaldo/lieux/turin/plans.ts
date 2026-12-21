/**
 * Plans du lieu « turin » (vidéo Ronaldo, agent C, module SANS React) — scène 5, mots 0 → 112 (343,6 → 382,8 s).
 * T01 le casier vide (vestiaire blanc) · T02 vue aérienne de Turin, « 10 JUILLET 2018 », « TURIN » · T03 les arcades, le tram ·
 * T04 la défense à battre · T05 trois coupes · T06 frappe de loin, « 81 BUTS » · T07 « MEILLEUR BUTEUR DE SERIE A » ·
 * T08 trois drapeaux, trois souliers dorés · T09 « 133 MATCHS · 101 BUTS · 5 TROPHÉES ».
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, melCam, orbite, viser, type Cam } from "../../../cam";
import { CASIER, PZ, T03_A, T03_B, T04_A, T04_B, T06_CR, T07_CR, T09_A, T09_B, VT, conduite, trajet, type Ev } from "./pos";

const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const t0 = (c: CtxGen) => c.T - c.t;

type Amb = { ciel: string; brume: [string, number, number]; teinte: [string, number] };
const ETE: Amb = { ciel: "#8EC2EA", brume: ["#BCD6EA", 220, 1000], teinte: ["#FFE6B8", 0.05] };
const SOIR: Amb = { ciel: "#C89A8E", brume: ["#C8A49A", 200, 950], teinte: ["#FFB890", 0.07] };
const NUIT: Amb = { ciel: "#0E1220", brume: ["#141A26", 120, 700], teinte: ["#8FA6D8", 0.05] };
const VEST: Amb = { ciel: "#EEF0F2", brume: ["#EEF0F2", 80, 260], teinte: ["#E8EEF8", 0.03] };

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number] };
function E(c: CtxGen, amb: Amb, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: amb.brume,
    ciel: amb.ciel,
    fx: { vignette: o.vignette ?? 0.28, teinte: amb.teinte, ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const k2 = (c: CtxGen, a: number, b: number) => lisse(entre(c.p, a, b));

export const PLANS: PlanLongue[] = [
  // T01 · « Après neuf saisons à Madrid, Ronaldo choisit de repartir de zéro. »
  PL("turin", "s05pT01", "Décor : un vestiaire blanc et lumineux, carrelage blanc, rangée de casiers blancs fermés, un seul casier ouvert et vide, banc de bois clair | Personnages : Ronaldo en civil (costume bleu nuit), un sac de sport sur l'épaule | Action : il referme ce chapitre, prend son sac et s'en va vers la porte lumineuse | Caméra : travelling latéral lent qui l'accompagne | Lumière : blanche, douce | Effets : aucun texte | Son : vestiaire vide, casier, pas sur le carrelage", 5, 0, (c) => {
    const k = lisse(c.p);
    return E(c, VEST, viser(mel3([VT[0] - 9, 9, VT[2] + 12], [VT[0] + 1, 8.6, VT[2] + 11], k), mel3([CASIER[0] + 1.5, 1.4, VT[2] - 3], [VT[0] + 8, 1.4, VT[2] - 3], k), 44, 0.5, 0.5), { entree: 0.35, vignette: 0.24 });
  }),
  // T02 · « Le 10 juillet 2018, il signe à la Juventus, en Italie. »
  PL("turin", "s05pT02", "Décor : vue aérienne d'une ville italienne en blocs : immeubles crème et ocre, toits de tuiles, une grande place à arcades, une coupole, un stade moderne gris et blanc, des montagnes enneigées à l'horizon | Personnages : passants minuscules, un tram orange générique qui traverse | Action : il signe en Italie | Caméra : grande grue qui plonge vers la place | Lumière : été, soleil franc | Effets : légendes « 10 JUILLET 2018 », « TURIN » | Son : vent en altitude, cloches lointaines, tram, ville", 5, 11, (c) => {
    const k = lisse(c.p);
    return E(c, ETE, viser(mel3([-250, 175, 640], [-118, 66, 468], k), mel3([0, 0, 300], [PZ[0], 4, PZ[2] - 6], k), mel(50, 46, k), 0.5, 0.5), { vignette: 0.22 });
  }),
  // T03 · « À trente-trois ans, il découvre un nouveau pays, un nouveau championnat, »
  PL("turin", "s05pT03", "Décor : la place à arcades : portiques à colonnes, façades crème et ocre aux volets verts, pavage clair, lampadaires, rails de tram | Personnages : Ronaldo (tenue gris anthracite unie, short blanc) longe les arcades et regarde autour de lui ; passants en tenue d'été | Action : il découvre la ville ; un tram passe devant la caméra puis le révèle | Caméra : travelling latéral qui l'accompagne, le tram fait un volet | Lumière : soleil d'été, ombres des colonnes | Effets : aucun texte | Son : tram et sa cloche, pas sur les pavés, ville, cloches lointaines", 5, 22, (c) => {
    const m = trajet(c.T, t0(c), c.T - c.t + c.d + 0.4, T03_A, T03_B).p;
    return E(c, ETE, viser([m[0] + 15, 4.0, m[2] - 3], [m[0], 2.0, m[2] + 1.5], 40, 0.5, 0.5), { vignette: 0.22 });
  }),
  // T04 · « une nouvelle défense à battre. À Turin, il remporte la »
  PL("turin", "s05pT04", "Décor : un stade moderne gris et blanc en plein jour, tribunes claires, toit blanc | Personnages : Ronaldo (anthracite uni) conduit le ballon à travers une ligne de cinq défenseurs bleus génériques qui se jettent trop tard | Action : une nouvelle défense à battre | Caméra : travelling latéral rapide au ras de la pelouse | Lumière : jour, soleil | Effets : aucun texte | Son : crampons, touches de balle, souffle des défenseurs, foule", 5, 33, (c) => {
    const T0 = t0(c);
    const m = conduite(c.T, T0 + 0.1, T0 + c.d + 0.35, T04_A, T04_B, 1.1).p;
    return E(c, ETE, viser([m[0] - 5, 4.2, m[2] - 15.5], [m[0] + 3.5, 1.5, m[2]], 42, 0.5, 0.5));
  }),
  // T05 · « Supercoupe, le championnat d'Italie, puis la Coupe d'Italie. »
  PL("turin", "s05pT05", "Décor : le bord de la pelouse au soir, tribunes claires debout | Personnages : aucun au premier plan ; trois coupes dorées GÉNÉRIQUES sur socles sombres | Action : les trois coupes s'allument une à une | Caméra : travelling latéral lent le long des trois coupes | Lumière : soir chaud, projecteurs qui s'allument | Effets : éclat doré, légendes « SUPERCOUPE », « CHAMPIONNAT D'ITALIE », « COUPE D'ITALIE » | Son : trois tintements, applaudissements, foule", 5, 42, (c) => {
    const k = lisse(c.p);
    return E(c, SOIR, viser(mel3([-15, 3.6, -26.5], [13, 3.8, -26], k), mel3([-7, 2.0, -38], [7, 2.0, -38], k), 42, 0.5, 0.5), { vignette: 0.3 });
  }),
  // T06 · « Lors de ses trois premières saisons en Serie A, il marque quatre-vingt-un buts, »
  PL("turin", "s05pT06", "Décor : le stade gris et blanc, le but adverse | Personnages : Ronaldo (anthracite uni) frappe de loin ; le gardien vert générique plonge trop tard | Action : le ballon file en pleine lucarne | Caméra : derrière le tireur, lente poussée qui suit la trajectoire | Lumière : jour | Effets : traînée du ballon, filet qui gonfle, légende « 81 BUTS » | Son : course, frappe sèche, filet, clameur", 5, 51, (c) => {
    const k = lisse(c.p);
    return E(c, ETE, viser(mel3([T06_CR[0] - 15, 5.4, T06_CR[2] - 3], [T06_CR[0] - 11, 5.6, T06_CR[2] - 3.5], k), mel3([50, 2.2, -4], [62, 3, -1.5], k), 42, 0.5, 0.5), { flash: flashA(c, ev(c).tur_81, 0.5, 0.1) });
  }),
  // T07 · « plus que n'importe quel autre joueur du championnat. Il termine meilleur buteur de Serie A. »
  PL("turin", "s05pT07", "Décor : le coin du terrain, tribunes debout | Personnages : Ronaldo court, puis bras écartés, sourire ; quatre coéquipiers anthracite le rejoignent | Action : célébration sobre | Caméra : orbite lente autour de lui | Lumière : jour, fin d'après-midi | Effets : légende « MEILLEUR BUTEUR DE SERIE A » | Son : clameur, applaudissements, coup sourd", 5, 64, (c) => {
    const k = lisse(c.p);
    return E(c, ETE, viser(orbite(T07_CR, mel(15, 12.5, k), mel(-3.05, -2.2, k), mel(5.4, 4.6, k)), [T07_CR[0], 1.9, T07_CR[2]], 42, 0.5, 0.5));
  }),
  // T08 · « Il devient ainsi le premier joueur à avoir été meilleur buteur en Angleterre, en Espagne et en Italie. »
  PL("turin", "s05pT08", "Décor : le rond central la nuit, projecteurs, tribunes sombres | Personnages : aucun ; trois drapeaux unis stylisés qui flottent (blanc à bande rouge ; rouge, jaune, rouge ; vert, blanc, rouge), sans emblème ; devant chacun, un soulier doré générique sur socle | Action : les souliers s'allument un à un | Caméra : travelling latéral lent le long des drapeaux | Lumière : nuit, faisceaux | Effets : poussière dorée, légende « ANGLETERRE · ESPAGNE · ITALIE » qui se construit | Son : drapeaux qui claquent, trois tintements, foule lointaine", 5, 79, (c) => {
    const k = lisse(c.p);
    return E(c, NUIT, viser(mel3([-17, 3.8, 13], [14, 4.0, 12.5], k), mel3([-7, 3.6, -5], [6, 3.6, -5], k), 46, 0.5, 0.5), { vignette: 0.38 });
  }),
  // T09 · « En trois ans, il dispute cent trente-trois matchs, marque cent un buts et gagne cinq trophées. »
  PL("turin", "s05pT09", "Décor : le stade gris et blanc au crépuscule, la ville et les montagnes enneigées au loin | Personnages : Ronaldo trottine seul avec le ballon sur la pelouse | Action : trois années résumées | Caméra : grue qui s'élève et recule jusqu'au plan d'ensemble | Lumière : crépuscule chaud, projecteurs | Effets : compteurs « 133 MATCHS · 101 BUTS · 5 TROPHÉES » | Son : foule, compteurs qui cliquettent, coup sourd", 5, 97, (c) => {
    const T0 = t0(c);
    const m = conduite(c.T, T0, T0 + c.d + 0.6, T09_A, T09_B, 0.4).p;
    const a = viser([m[0] - 6, 3.8, m[2] + 12], [m[0] + 1, 1.8, m[2]], 40, 0.5, 0.5);
    const b = viser([-55, 42, 48], [0, 2, 0], 52, 0.5, 0.5);
    return E(c, SOIR, melCam(a, b, k2(c, 0.25, 1)), { vignette: 0.28 });
  }),
];
