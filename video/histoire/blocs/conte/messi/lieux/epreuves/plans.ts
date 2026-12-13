/**
 * Plans du lieu « epreuves » (vidéo Messi, module SANS React) — scène 4 entière (mots 0 → 219, 270,1 → 342,6 s), palette grise, pluie, lumière froide.
 * Identifiants s04pD01… (D = agent D). Le plan suivant (scène 5, lieu « reconquete ») démarre au mot 0 de la scène 5.
 * D01 Messi seul sous la pluie (grue) · D02 BRÉSIL 2014, sortie du tunnel, le capitaine en tête (travelling arrière) · D03 prolongation, Messi conduit,
 * puis l'écran « 0 – 1 » · D04 trophée de meilleur joueur, la coupe s'éloigne derrière une vitre · D05 SANTIAGO 2015, le ballon roule, alignement ·
 * D06 « 0 – 0 120' », tir au but réussi, « 1 – 4 » · D07 NEW YORK 2016, alignés bras dessus bras dessous (grue) · D08 le tir passe au-dessus (RALENTI) ·
 * D09 « 2 – 4 », 2E FINALE PERDUE, Messi accroupi (orbite en plongée) · D10 le brassard sur le banc vide, puis repris · D11 2018, HUITIÈME DE FINALE, « 3 – 4 » ·
 * D12 critiques (gros titres illisibles, flashs) · D13 les années passent (horloge, la pluie s'arrête) · D14 un ballon seul sous la pluie (grue, fondu).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, melCam, orbite, secousse, viser, type Cam, type V3 } from "../../../cam";
import { ECRAN_C, HORLOGE, M04, COUPE04, M09, P03_A, P03_B, P11_A, P11_B, B05_A, B05_B, conduite, tunnelZ, kT, type Ev } from "./pos";

const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 4;
const BRUME: [string, number, number] = ["#121820", 60, 290];

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  return {
    cam: cam2,
    brouillard: BRUME,
    ciel: "#0B0F16",
    fx: { vignette: o.vignette ?? 0.34, teinte: o.teinte ?? ["#7FA6FF", 0.08], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const k2 = (c: CtxGen, a: number, b: number) => lisse(entre(c.p, a, b));

export const PLANS: PlanLongue[] = [
  // D01 · « Mais avec l'Argentine, le grand titre se refuse à lui. »
  PL("epreuves", "s04pD01", "Décor : stade générique la nuit sous une pluie battante, tribunes grises, rampe de projecteurs froids sous le toit, pelouse luisante | Personnages : Messi (ciel et blanc, bandeau blanc de capitaine) seul au rond central, ballon au pied | Action : il attend sous la pluie, tête légèrement basse | Caméra : grue qui descend de la tribune vers lui, plan d'ensemble puis plan large | Lumière : froide, bleutée | Effets : pluie en traits, éclaboussures, faisceaux dans la pluie | Son : pluie, rumeur lointaine", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-30, 17, 23], [-12, 5.6, 9.5], k), mel3([0, 3, 0], [0.4, 1.7, 0], k), mel(48, 40, k), 0.5, 0.46), { entree: 0.4, vignette: 0.4 });
  }),
  // D02 · « En 2014, au Brésil, il est le capitaine de la sélection et il la mène jusqu'en finale de la Coupe du monde. »
  PL("epreuves", "s04pD02", "Décor : bouche sombre du tunnel des joueurs sous la tribune, pluie qui tombe devant | Personnages : deux files sortent côte à côte : les ciel et blanc menés par Messi (bandeau de capitaine), les adversaires en blanc | Action : il mène son équipe jusqu'en finale | Caméra : travelling arrière qui accompagne la file, puis se resserre sur le capitaine | Lumière : froide, contre-jour du stade | Effets : légende « BRÉSIL 2014 » | Son : pas sur le béton mouillé, foule qui gronde", S, 10, (c) => {
    const k = lisse(c.p);
    const z = tunnelZ(c.T, c.T - c.t, 0);
    return E(c, viser([mel(7.5, 5.2, k), mel(3.8, 3.3, k), z + mel(9.5, 6.4, k)], [0.9, 2.0, z - 0.6], mel(44, 36, k), 0.5, 0.48), { vignette: 0.4 });
  }),
  // D03 · « Face à l'Allemagne, le match va jusqu'en prolongation. L'Argentine perd un à zéro. »
  PL("epreuves", "s04pD03", "Décor : la pelouse détrempée, tribunes grises, écran géant au-dessus du but | Personnages : Messi conduit le ballon sous la pluie, adversaires en blanc qui convergent, coéquipiers ciel et blanc | Action : la prolongation, puis l'écran affiche « 0 – 1 » | Caméra : travelling latéral au ras de la pelouse qui suit Messi, puis grue qui monte et pivote vers l'écran | Lumière : froide | Effets : pluie, gerbes d'eau, éclat sur le score | Son : crampons dans l'eau, ballon frappé, coup grave sur « 0 – 1 »", S, 32, (c) => {
    const t0 = c.T - c.t;
    const m = conduite(c.T, t0, t0 + c.d, P03_A, P03_B);
    const a = viser([m.p[0] - 7, 3.3, m.p[2] + 14.5], [m.p[0] + 2.5, 1.6, m.p[2]], 40, 0.5, 0.5);
    const b = viser([34, 9.5, 12], ECRAN_C, 34, 0.5, 0.45);
    return E(c, melCam(a, b, k2(c, 0.5, 0.82)), { vignette: 0.38, flash: flashA(c, ev(c).epreuves_01, 0.5, 0.12, "#DCE6FF") });
  }),
  // D04 · « Messi reçoit le trophée de meilleur joueur du tournoi, mais la coupe lui échappe. »
  PL("epreuves", "s04pD04", "Décor : bord du terrain sous la pluie, une vitre ruisselante, derrière elle une coupe dorée GÉNÉRIQUE sur un socle | Personnages : Messi, tête basse, tient une petite sphère dorée générique (trophée de meilleur joueur) | Action : il reçoit le trophée, mais la coupe s'éloigne derrière la vitre | Caméra : plan moyen frontal, puis travelling latéral vers la vitre et la coupe qui recule | Lumière : froide, reflet doré sur la sphère | Effets : légende « MEILLEUR JOUEUR DU TOURNOI », gouttes sur la vitre | Son : pluie, applaudissements épars, souffle grave", S, 45, (c) => {
    const kb = k2(c, 0.55, 1);
    const pos = mel3([M04[0] - 6.5, 4.0, M04[2] + 13], [COUPE04[0] - 4.5, 3.6, COUPE04[2] + 14], kb);
    const cible = mel3([M04[0], 1.9, M04[2]], [COUPE04[0], 2.2, COUPE04[2] - 4], kb);
    return E(c, viser(pos, cible, mel(36, 34, kb), 0.5, 0.47), { vignette: 0.42 });
  }),
  // D05 · « Un an plus tard, en 2015, nouvelle finale : celle de la Copa América, à Santiago, face au Chili. »
  PL("epreuves", "s04pD05", "Décor : pelouse luisante, le rond central, tribune d'honneur | Personnages : le ballon qui roule seul vers la caméra ; derrière, les deux équipes alignées : ciel et blanc (Messi en tête, bandeau) et rouges génériques | Action : un an plus tard, nouvelle finale | Caméra : ras de la pelouse qui suit le ballon, puis grue qui s'élève et révèle l'alignement | Lumière : froide | Effets : légende « SANTIAGO 2015 », gerbes d'eau du ballon | Son : ballon qui roule dans l'eau, foule", S, 59, (c) => {
    const t0 = c.T - c.t;
    const kb = kT(c.T, t0, t0 + 3.0);
    const balle = mel3(B05_A, B05_B, 1 - (1 - kb) ** 2);
    const a = viser([1.8, 1.25, 43], [balle[0], 0.7, balle[2]], 40, 0.5, 0.52);
    const b = viser([0, 7.5, 47], [-1, 2.6, 8], 40, 0.5, 0.46);
    return E(c, melCam(a, b, k2(c, 0.4, 0.95)), { vignette: 0.36 });
  }),
  // D06 · « Zéro à zéro après cent vingt minutes. Aux tirs au but, Messi réussit le sien, mais le Chili gagne quatre à un. »
  PL("epreuves", "s04pD06", "Décor : l'écran géant « 0 – 0 · 120' » au-dessus du but, puis le point de penalty, le but, le gardien | Personnages : Messi (bandeau) face au but, gardien adverse générique | Action : son tir au but est réussi (pastille verte), puis l'écran affiche les tirs au but et « 1 – 4 » | Caméra : descente de l'écran vers le dos de Messi, puis remontée vers l'écran | Lumière : froide | Effets : filet qui gonfle, pastilles vertes et rouges, éclat sur « 1 – 4 » | Son : sifflet, course, frappe, filet, clameur adverse", S, 78, (c) => {
    const a = viser([58, 11.5, -11], ECRAN_C, 38, 0.5, 0.48);
    const b = viser([35.5, 6.2, -9], [63, 2.4, -1.2], 38, 0.5, 0.5);
    const d = viser([57, 11.5, -7], ECRAN_C, 38, 0.5, 0.47);
    return E(c, melCam(melCam(a, b, k2(c, 0.1, 0.34)), d, k2(c, 0.73, 0.9)), { vignette: 0.38 });
  }),
  // D07 · « En 2016, les deux équipes se retrouvent encore en finale, à New York. Encore zéro à zéro. Encore les tirs au but. »
  PL("epreuves", "s04pD07", "Décor : le stade vu du ciel, au-delà du toit une ville de tours en blocs aux fenêtres allumées (stylisée), puis la pelouse | Personnages : les deux équipes alignées au rond central, bras sur les épaules, face au but ; le gardien rouge générique | Action : encore la finale, encore « 0 – 0 », encore les tirs au but | Caméra : grande grue qui plonge depuis le ciel jusque derrière la ligne des joueurs | Lumière : froide, fenêtres chaudes au loin | Effets : légende « NEW YORK 2016 », pluie | Son : vent, pluie, foule tendue", S, 100, (c) => {
    const k = lisse(c.p);
    const kl = lisse(Math.min(1, c.p * 1.15));
    return E(c, viser(mel3([-150, 72, 125], [-27, 7.5, 19], kl), mel3([0, 12, 0], [6, 2.6, -1.5], k), mel(52, 40, k), 0.5, 0.5), { vignette: 0.36 });
  }),
  // D08 · « Cette fois, le tir de Messi passe à côté, » (RALENTI)
  PL("epreuves", "s04pD08", "Décor : le but adverse, la barre transversale, la tribune derrière, pluie suspendue | Personnages : Messi (bandeau) qui frappe ; le gardien rouge qui plonge | Action : au ralenti, le ballon monte et passe au-dessus de la barre | Caméra : de côté, au ras de la pelouse, lente dérive qui suit la trajectoire vers le haut | Lumière : la salle s'assombrit, un faisceau blanc sur le tireur | Effets : RALENTI, traînée du ballon, gouttes ralenties | Son : ralenti, frappe sourde, souffle de la foule", S, 122, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([58.5, 1.9, -21.5], [61.5, 2.6, -19.5], k), mel3([60, 2.6, 0], [66, 5.2, 1], k), 44, 0.5, 0.5), { vignette: 0.55, teinte: ["#6F8FD8", 0.12] });
  }),
  // D09 · « et le Chili s'impose quatre à deux. C'est la deuxième finale de suite perdue face au Chili. »
  PL("epreuves", "s04pD09", "Décor : la surface de réparation sous la pluie, le but, l'écran « 2 – 4 » (pastilles), la ville au loin | Personnages : Messi accroupi, mains sur la tête ; derrière lui, les rouges génériques sautent de joie autour de leur gardien ; deux coéquipiers abattus | Action : la deuxième finale de suite perdue | Caméra : orbite lente en plongée autour de Messi | Lumière : froide, grise | Effets : légende « 2E FINALE PERDUE », pluie | Son : clameur adverse lointaine, pluie, souffle", S, 131, (c) => {
    const k = lisse(c.p);
    const a = viser([60, 11.5, -9], ECRAN_C, 38, 0.5, 0.47);
    const o = viser(orbite([M09[0], 0, M09[2]], mel(12.5, 10.5, k), mel(-1.05, -1.7, k), mel(7.6, 6.2, k)), [M09[0] + 3, 1.2, M09[2] + 0.5], 40, 0.5, 0.56);
    return E(c, melCam(a, o, k2(c, 0.3, 0.52)), { vignette: 0.45 });
  }),
  // D10 · « Après ce match, Messi annonce qu'il quitte la sélection argentine. Puis il revient sur sa décision. »
  PL("epreuves", "s04pD10", "Décor : le banc de touche vide sous son abri, l'eau qui ruisselle, la bouche du tunnel | Personnages : Messi (sans bandeau) s'éloigne vers le tunnel ; plus tard il revient et reprend le brassard | Action : un brassard blanc posé sur le banc vide, puis repris | Caméra : à hauteur du banc, lente poussée vers l'assise | Lumière : froide, une lampe d'abri | Effets : gouttes, flaques | Son : pluie sur l'abri, pas qui s'éloignent puis reviennent", S, 148, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-15.5, 2.7, -38.5], [-14.5, 2.4, -42], k), mel3([-11, 1.4, -53], [-12.6, 1.3, -52.8], k), mel(42, 38, k), 0.5, 0.5), { vignette: 0.45 });
  }),
  // D11 · « En 2018, l'aventure s'arrête en huitième de finale, face à la France, sur le score de quatre à trois. »
  PL("epreuves", "s04pD11", "Décor : la pelouse sous la pluie, écran géant | Personnages : Messi (bandeau) conduit le ballon, adversaires bleu marine génériques qui l'encerclent, coéquipiers ciel et blanc | Action : le huitième de finale, puis l'écran « 3 – 4 » | Caméra : travelling latéral qui suit Messi, puis grue vers l'écran | Lumière : froide | Effets : légende « 2018 · HUITIÈME DE FINALE », éclat sur « 3 – 4 » | Son : crampons, ballon, coup grave", S, 164, (c) => {
    const t0 = c.T - c.t;
    const m = conduite(c.T, t0, t0 + c.d - 1.6, P11_A, P11_B);
    const a = viser([m.p[0] - 6, 3.4, m.p[2] - 15], [m.p[0] + 2.5, 1.6, m.p[2]], 40, 0.5, 0.5);
    const b = viser([38, 10, -10], ECRAN_C, 34, 0.5, 0.45);
    return E(c, melCam(a, b, k2(c, 0.6, 0.86)), { vignette: 0.38 });
  }),
  // D12 · « Il est souvent critiqué : on lui reproche de ne pas réussir à offrir un grand titre à son pays. »
  PL("epreuves", "s04pD12", "Décor : le rond central sous la pluie, stade assombri | Personnages : Messi seul, tête basse, ballon à ses pieds ; derrière lui, des silhouettes sombres génériques de photographes | Action : les critiques : gros titres ILLISIBLES (rectangles gris) qui tournent autour de lui, flashs | Caméra : orbite lente autour de lui, plan large puis moyen | Lumière : froide, flashs blancs en contre-jour | Effets : flashs, papiers qui volent, pluie | Son : déclencheurs, froissements de papier, pluie", S, 183, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(15.5, 12, k), mel(0.15, 1.05, k), mel(6.2, 4.6, k)), [0, 1.9, 0], 42, 0.5, 0.46), { vignette: 0.5 });
  }),
  // D13 · « Les années passent. Et la question revient sans cesse : »
  PL("epreuves", "s04pD13", "Décor : une grande horloge de stade sous le toit, au-dessus du but opposé, le terrain vide | Personnages : aucun | Action : les aiguilles tournent vite, les années passent, la pluie s'arrête peu à peu | Caméra : lente poussée et montée vers l'horloge | Lumière : froide qui s'éclaircit | Effets : pluie qui cesse | Son : tic-tac, pluie qui s'éteint", S, 203, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-42, 6.5, 17], [-60, 11.5, 8], k), mel3([HORLOGE[0], HORLOGE[1] - 2, 0], [HORLOGE[0], HORLOGE[1], 0], k), mel(40, 36, k), 0.5, 0.45), { vignette: 0.42 });
  }),
  // D14 · « ce titre, le gagnera-t-il un jour ? » — plan large silencieux, fondu de sortie
  PL("epreuves", "s04pD14", "Décor : le stade sous une pluie fine, le point central | Personnages : aucun ; un ballon seul au centre de la pelouse | Action : la question reste en suspens | Caméra : grue qui recule et s'élève lentement, le ballon au centre de l'image | Lumière : froide, un halo doré très léger s'allume sur le ballon | Effets : pluie fine, fondu au noir de sortie | Son : pluie fine, silence", S, 213, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0.5, 2.6, 12], [-24, 27, 55], k), [0, 0.5, 0], mel(40, 46, k), 0.5, 0.46), { vignette: 0.45, sortie: 1.1 });
  }),
];
