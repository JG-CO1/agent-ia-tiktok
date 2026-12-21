/**
 * Plans du lieu « riyad » (vidéo Ronaldo, agent D ; module SANS React) — palette SABLE + OR + BLEU NUIT.
 * Scène 5, mots 154 → 206 (396,6 → 419,8 s ; le plan précédent, « manchester », finit au mot 153 ; le suivant ouvre la scène 6, « portugal ») :
 *   R01 30 DÉCEMBRE 2022, l'avion au-dessus du désert au couchant · R02 la ville moderne, l'arrivée annoncée · R03 JANVIER 2023, sortie du tunnel
 *   R04 nouveau continent, nouveaux stades (vue aérienne) · R05 il repart de zéro (coup d'envoi) · R06 il continue de marquer (fondu de sortie)
 * Scène 6, mots 91 → 150 (456,6 → 476,3 s ; le mot 151 ouvre le retour à Madère) :
 *   S01 900 BUTS (symbolique) · S02 le brassard de capitaine · S03 16 DÉCEMBRE 2026, premier but · S04 le second, « 4 – 2 » · S05 990 puis 991.
 * Chaque plan a un mouvement de caméra visible ; plans larges et moyens, personnages en pied ; sujets et textes au-dessus des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { lisse, mel, mel3, melCam, orbite, viser, type Cam } from "../../../cam";
import { AV1_A, AV1_B, AV2_A, AV2_B, ECRAN_P, avion, kT, type Ev } from "./pos";

const L = "riyad";
const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
type Amb = "couchant" | "bleue" | "nuit" | "aerien" | "symbole";
const BRUME: Record<Amb, [string, number, number]> = {
  couchant: ["#E89A6A", 380, 1700],
  bleue: ["#2A3A70", 320, 1500],
  nuit: ["#0C1230", 150, 600],
  aerien: ["#0C1434", 300, 1400],
  symbole: ["#05070F", 90, 380],
};
const CIEL: Record<Amb, string> = { couchant: "#F0A060", bleue: "#1C2A62", nuit: "#0A1230", aerien: "#0A1230", symbole: "#04050B" };
const TEINTE: Record<Amb, [string, number]> = {
  couchant: ["#FF9A50", 0.1],
  bleue: ["#7A9AFF", 0.08],
  nuit: ["#FFD8A0", 0.05],
  aerien: ["#FFC880", 0.06],
  symbole: ["#FFD27A", 0.06],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] };
function E(c: CtxGen, a: Amb, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: BRUME[a],
    ciel: CIEL[a],
    fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? TEINTE[a], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const kTT = (c: CtxGen, a: number, b: number) => lisse(kT(c.T, a, b));
const S5 = 5;
const S6 = 6;

export const PLANS: PlanLongue[] = [
  // ======================================================================= SCÈNE 5
  // R01 · « Ronaldo choisit alors un nouveau défi. Le 30 décembre 2022, »
  PL(L, "s05pD01", "Décor : le désert au coucher du soleil, dunes de sable dorées, ciel orangé et violet, un stade doré et une ville de tours au loin | Personnages : aucun (un avion de ligne générique, dérive sable unie, sans inscription) | Action : un nouveau défi : l'avion traverse le ciel au-dessus des dunes, devant le soleil | Caméra : panoramique qui accompagne l'avion en glissant au-dessus des dunes | Lumière : couchant rasant, halo du soleil | Effets : légende « 30 DÉCEMBRE 2022 » | Son : vent du désert, sable, avion qui passe", S5, 154, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const a = avion(c.T, e.riyad_r01 - 0.6, e.riyad_r02 + 0.4, AV1_A, AV1_B);
    return E(c, "couchant", viser(mel3([40, 42, 560], [8, 47, 522], k), mel3(a.p, [-60, 70, 330], 0.45), 38, 0.5, 0.48), { vignette: 0.34 });
  }),
  // R02 · « le club saoudien d'Al-Nassr annonce son arrivée. »
  PL(L, "s05pD02", "Décor : la ville moderne de tours en blocs à l'heure bleue, fenêtres dorées, le stade à façade dorée ajourée au milieu du désert | Personnages : aucun (l'avion générique descend au-dessus du stade) | Action : l'arrivée annoncée : la façade dorée du stade s'illumine | Caméra : grue qui descend du ciel vers le stade pendant que l'avion traverse l'image | Lumière : heure bleue, reflets dorés | Effets : la façade clignote d'or | Son : rumeur de la ville, avion qui descend, whoosh", S5, 164, (c) => {
    const k = lisse(c.p);
    return E(c, "bleue", viser(mel3([-60, 125, 330], [-25, 78, 250], k), mel3([-70, 95, 40], [10, 28, -30], k), 46, 0.5, 0.5), { vignette: 0.32 });
  }),
  // R03 · « Fin janvier 2023, il joue son premier match en Arabie saoudite. »
  PL(L, "s05pD03", "Décor : le stade moderne de nuit, plein, tribunes sable et bleu nuit, foule jaune et bleue, l'entrée du tunnel | Personnages : Ronaldo (maillot jaune, short bleu, uni) sort du tunnel en tête de ses coéquipiers jaune et bleu | Action : son premier match en Arabie saoudite | Caméra : travelling arrière bas devant les joueurs qui avancent | Lumière : projecteurs dorés, flashs dans les tribunes | Effets : légende « JANVIER 2023 », feux d'artifice discrets | Son : clameur, tambours, pas dans le tunnel, feux d'artifice", S5, 171, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([-5.5, 3.6, -37], [-4, 4.3, -27], k), mel3([0, 2.7, -56], [0, 2.6, -43], k), 42, 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.4, 0.15, "#FFE6B0") });
  }),
  // R04 · « Un nouveau continent, un nouveau championnat, et de nouveaux stades. »
  PL(L, "s05pD04", "Décor : vue aérienne nocturne du stade doré illuminé au milieu des dunes, la ville de tours éclairées derrière | Personnages : les joueurs jaune et bleu et blanc et bordeaux, minuscules, en plein match | Action : nouveau continent, nouveaux stades | Caméra : arc de cercle aérien qui descend autour du stade | Lumière : nuit bleue, façade dorée, rampe de projecteurs | Effets : aucun | Son : foule lointaine, vent du désert, tambours", S5, 182, (c) => {
    const k = lisse(c.p);
    return E(c, "aerien", viser(orbite([0, 0, 0], mel(205, 178, k), mel(-0.55, 0.3, k), mel(95, 70, k)), [0, 6, -10], 46, 0.5, 0.5));
  }),
  // R05 · « Une fois encore, il repart de zéro. »
  PL(L, "s05pD05", "Décor : le rond central de nuit, la pelouse rayée, les tribunes jaune et bleu | Personnages : Ronaldo devant le ballon posé au point central ; un coéquipier jaune et bleu ; adversaires blanc et bordeaux génériques en face | Action : il repart de zéro : coup d'envoi, il pousse le ballon | Caméra : poussée basse de trois quarts vers le ballon | Lumière : projecteurs | Effets : aucun | Son : rumeur tendue, sifflet du coup d'envoi, touche de balle", S5, 192, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([8, 3.4, 10], [5, 2.8, 7], k), [-0.6, 1.8, 0.2], 42, 0.5, 0.52));
  }),
  // R06 · « Et une fois encore, il continue de marquer. » (fin de la scène 5)
  PL(L, "s05pD06", "Décor : la surface de réparation, le but, le stade plein | Personnages : Ronaldo (jaune et bleu) court et frappe ; gardien gris générique qui plonge ; défenseurs blanc et bordeaux | Action : il continue de marquer : le filet tremble, bras écartés (sobre) | Caméra : travelling latéral qui suit la course, puis grue de recul au-dessus de la surface | Lumière : projecteurs dorés | Effets : feux d'artifice, confettis or et bleus, fondu au noir de sortie | Son : course, frappe, filet, clameur, feux d'artifice", S5, 203, (c) => {
    const e = ev(c);
    const k1 = kTT(c, c.T - c.t, e.riyad_marquer + 0.1);
    const a = viser(mel3([38, 3.6, 25], [50, 4.2, 25], k1), mel3([44, 1.8, 10], [57, 2.0, 5], k1), 40, 0.5, 0.5);
    const b = viser([30, 22, 52], [60, 4, 2], 46, 0.5, 0.5);
    return E(c, "nuit", melCam(a, b, kTT(c, e.riyad_marquer + 0.5, c.T - c.t + c.d)), { sortie: 1.0, flash: flashA(c, e.riyad_marquer + 0.05, 0.5, 0.22, "#FFE6B0") });
  }),

  // ======================================================================= SCÈNE 6
  // S01 · « Il est aussi devenu le premier joueur à atteindre neuf cents buts en carrière. »
  PL(L, "s06pD09", "Décor : le stade plongé dans la pénombre, un faisceau doré sur le but | Personnages : aucun (scène symbolique) | Action : une pluie de ballons lumineux entre dans le filet, de plus en plus vite ; le compteur géant défile jusqu'à 900 | Caméra : lente poussée vers le but | Lumière : nuit profonde, faisceau doré | Effets : compteur doré « 900 » et « BUTS » | Son : souffle grave, frappes et filets en rafale, compteur qui défile, boum et carillon à 900", S6, 91, (c) => {
    const k = lisse(c.p);
    return E(c, "symbole", viser(mel3([38, 7.2, 15], [48, 6.2, 11], k), [70, 2.4, 0], 42, 0.5, 0.56), { vignette: 0.45 });
  }),
  // S02 · « Avec Al-Nassr, il continue de jouer, et il porte le brassard de capitaine. »
  PL(L, "s06pD10", "Décor : le stade de nuit, plein, tribunes jaune et bleu, près du tunnel | Personnages : Ronaldo (jaune et bleu) entouré de ses coéquipiers ; l'un d'eux lui tend un bandeau blanc de capitaine, qu'il met | Action : il porte le brassard de capitaine | Caméra : lent arc de cercle devant le groupe | Lumière : projecteurs dorés | Effets : aucun | Son : clameur, applaudissements des coéquipiers, tambours", S6, 105, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(orbite([0.4, 0, -26.5], mel(13.5, 12, k), mel(0.55, 0.05, k), mel(4.6, 4.1, k)), [0.4, 2.4, -26.8], 40, 0.5, 0.5));
  }),
  // S03 · « Le 16 décembre 2026, il marque deux fois face à »
  PL(L, "s06pD11", "Décor : la surface de réparation de nuit, le but, le stade plein | Personnages : Ronaldo (bandeau de capitaine) file balle au pied et frappe ; adversaires vert et blanc génériques ; gardien orange générique | Action : premier but de la soirée | Caméra : travelling latéral qui accompagne la course | Lumière : projecteurs | Effets : légende « 16 DÉCEMBRE 2026 », filet qui gonfle | Son : course, frappe, filet, clameur", S6, 118, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(mel3([36, 4.6, 10], [56, 5.0, 13], k), mel3([42, 1.8, -14], [64, 2.0, -1], k), 42, 0.5, 0.5));
  }),
  // S04 · « Al Fayha, dans une victoire quatre à deux. »
  PL(L, "s06pD12", "Décor : la surface, le but, l'écran géant au-dessus du but | Personnages : Ronaldo (bandeau) marque de la tête sur un centre ; gardien orange générique qui plonge ; défenseurs vert et blanc | Action : le second but, puis le score final | Caméra : plan de côté sur la tête, puis grue qui monte vers l'écran géant | Lumière : projecteurs dorés | Effets : filet qui gonfle, « 4 – 2 » sur l'écran géant | Son : centre, tête, filet, explosion de joie, boum sur le score", S6, 126, (c) => {
    const e = ev(c);
    const a = viser(mel3([52, 4.8, 17], [55, 5.2, 15], kTT(c, c.T - c.t, c.T - c.t + 1.4)), [63, 2.6, 0.5], 40, 0.5, 0.5);
    const b = viser([46, 9, 22], ECRAN_P, 38, 0.5, 0.62);
    return E(c, "nuit", melCam(a, b, kTT(c, e.riyad_42 - 1.3, e.riyad_42 - 0.1)), { flash: flashA(c, e.riyad_42 - 0.1, 0.5, 0.18, "#FFE6B0") });
  }),
  // S05 · « Ce sont les buts numéro neuf cent quatre-vingt-dix et neuf cent quatre-vingt-onze de sa carrière. »
  PL(L, "s06pD13", "Décor : le centre de la pelouse de nuit, confettis or, bleus et blancs, feux d'artifice au-dessus du toit doré | Personnages : Ronaldo (bandeau de capitaine) bras écartés, sobre, puis salue la foule ; ses coéquipiers applaudissent autour de lui | Action : les buts 990 et 991 de sa carrière | Caméra : contre-plongée basse qui tourne lentement autour de lui | Lumière : projecteurs dorés | Effets : compteur doré « 990 » puis « 991 », léger fondu de sortie | Son : ovation, compteur, carillon doré, feux d'artifice", S6, 136, (c) => {
    const k = lisse(c.p);
    return E(c, "nuit", viser(orbite([0, 0, 0], mel(12.5, 10.5, k), mel(0.55, -0.2, k), 1.5), [0, 3.4, 0], 46, 0.5, 0.52), { sortie: 0.35, vignette: 0.28 });
  }),
];
