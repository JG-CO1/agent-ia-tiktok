/**
 * Plans du lieu « manchester » (vidéo Ronaldo, agent C, module SANS React).
 * Scène 2, mots 146 → 196 (C01 → C05) · scène 3 entière (D01 → D15) · scène 5, mots 113 → 153 (R01 → R03).
 * Un plan toutes les 3 à 7 s, caméra toujours en mouvement, plans larges et moyens (personnages en entier), sujets dans le haut de l'image
 * (les sous-titres occupent le bas). Gros plans rares (D02 : la veste, au début seulement).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, melCam, orbite, secousse, viser, type Cam, type V3 } from "../../../cam";
import {
  AE, ALIGN_X, BANC, C02_A, C02_B, C02_C, C03_A, C03_B, C04_A, C04_B, COUPES_D04, D02_CR, D03_FIN, D05_BALLE, D06_CR, D09_CR, D12_CR, D15_B0, D15_B1,
  ECRAN_C, LIGNE_Z, PORTE, R01_A, R01_B, SA, TR, TR_BUT_X, VE, avion, conduite, kT, trajet, type Ev,
} from "./pos";

const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const t0 = (c: CtxGen) => c.T - c.t;

// ------------------------------------------------------------------ ambiances (ciel, brouillard)
type Amb = { ciel: string; brume: [string, number, number]; teinte: [string, number] };
const PLUIE: Amb = { ciel: "#6E7886", brume: ["#6E7886", 40, 380], teinte: ["#8FA6C8", 0.08] };
const GRIS: Amb = { ciel: "#8C96A4", brume: ["#8C96A4", 120, 700], teinte: ["#A8B4C8", 0.05] };
const NUIT: Amb = { ciel: "#0E121C", brume: ["#121822", 90, 560], teinte: ["#7FA0E0", 0.06] };
const MOSCOU: Amb = { ciel: "#0B0F18", brume: ["#121822", 80, 520], teinte: ["#8098D8", 0.07] };
const ETE: Amb = { ciel: "#8EC2EA", brume: ["#B8D4EA", 200, 900], teinte: ["#FFE2B0", 0.05] };
const CREP: Amb = { ciel: "#4A3E5A", brume: ["#5A4A60", 150, 800], teinte: ["#FFB890", 0.07] };
const VEST: Amb = { ciel: "#101216", brume: ["#101216", 60, 200], teinte: ["#C8D4E8", 0.04] };
const SALLE: Amb = { ciel: "#060608", brume: ["#060608", 40, 120], teinte: ["#FFD890", 0.06] };
const AERO: Amb = { ciel: "#5E4E6E", brume: ["#7A6070", 150, 900], teinte: ["#FFB080", 0.07] };

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function melHex(a: string, b: string, k: number): string {
  const x = hex(a);
  const y = hex(b);
  return "#" + [0, 1, 2].map((i) => Math.round(mel(x[i], y[i], k)).toString(16).padStart(2, "0")).join("");
}
function melAmb(a: Amb, b: Amb, k: number): Amb {
  return {
    ciel: melHex(a.ciel, b.ciel, k),
    brume: [melHex(a.brume[0], b.brume[0], k), mel(a.brume[1], b.brume[1], k), mel(a.brume[2], b.brume[2], k)],
    teinte: [melHex(a.teinte[0], b.teinte[0], k), mel(a.teinte[1], b.teinte[1], k)],
  };
}

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; tremble?: number };
function E(c: CtxGen, amb: Amb, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  return {
    cam: cam2,
    brouillard: amb.brume,
    ciel: amb.ciel,
    fx: { vignette: o.vignette ?? 0.3, teinte: amb.teinte, ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const k2 = (c: CtxGen, a: number, b: number) => lisse(entre(c.p, a, b));
/** caméra qui suit un sujet au sol, de côté (`dx`, `dz` = décalage, `h` = hauteur) */
const suivre = (m: V3, dx: number, h: number, dz: number, fov: number, cy = 1.7, sy = 0.5): Cam => viser([m[0] + dx, h, m[2] + dz], [m[0], cy, m[2]], fov, 0.5, sy);

export const PLANS: PlanLongue[] = [
  // ================================================================ SCÈNE 2 (fin) — Manchester
  // C01 · « Le 16 août 2003, Cristiano Ronaldo joue son premier match avec Manchester United, face à Bolton. »
  PL("manchester", "s02pC01", "Décor : vue aérienne d'une ville de briques rouges (maisons mitoyennes, usines, cheminées), ciel gris, puis le stade de briques et sa pelouse | Personnages : les deux équipes en place (rouges génériques, adversaires blanc et bleu marine), Ronaldo (rouge uni, short blanc) prêt à entrer au bord du terrain | Action : premier match | Caméra : grande grue qui plonge du ciel vers le stade | Lumière : grise, diffuse | Effets : légende « 16 AOÛT 2003 » | Son : vent en altitude, rumeur de la foule qui monte, sifflet", 2, 146, (c) => {
    const k = lisse(c.p);
    const kl = lisse(Math.min(1, c.p * 1.1));
    return E(c, GRIS, viser(mel3([-230, 150, 330], [-118, 58, 165], kl), mel3([0, 0, 40], [0, 6, 0], k), mel(52, 46, k), 0.5, 0.5), { vignette: 0.28 });
  }),
  // C02 · « Victoire quatre à zéro. »
  PL("manchester", "s02pC02", "Décor : la pelouse du stade de briques, tribunes rouges pleines, écran géant au-dessus du but | Personnages : Ronaldo entre en jeu, reçoit le ballon et dribble ; deux défenseurs blancs génériques | Action : il accélère, crochets ; l'écran affiche « 4 – 0 » | Caméra : travelling latéral qui suit Ronaldo, puis grue qui monte vers l'écran | Lumière : grise de fin d'été | Effets : éclat sur « 4 – 0 » | Son : course, touches de balle, clameur, coup sourd du score", 2, 155, (c) => {
    const T0 = t0(c);
    const tA = T0 + 1.1;
    const m = c.T < tA ? trajet(c.T, T0, tA, C02_A, C02_B).p : conduite(c.T, tA, T0 + 3.6, C02_B, C02_C).p;
    const a = viser([m[0] - 4, 4.5, m[2] + 14], [m[0] + 2, 1.6, m[2]], 40, 0.5, 0.5);
    const b = viser([34, 9.5, 12], ECRAN_C, 34, 0.5, 0.45);
    return E(c, GRIS, melCam(a, b, k2(c, 0.6, 0.8)), { flash: flashA(c, ev(c).man_40, 0.5, 0.12) });
  }),
  // C03 · « Son entraîneur, Sir Alex Ferguson, parle de débuts merveilleux. »
  PL("manchester", "s02pC03", "Décor : bord du terrain, banc de touche, tribune rouge | Personnages : l'entraîneur (silhouette générique en long manteau sombre et écharpe, de trois quarts dos, jamais ressemblant) applaudit ; trois remplaçants applaudissent ; Ronaldo trottine, ballon au pied | Action : des débuts merveilleux | Caméra : par-dessus l'épaule de l'entraîneur, lente avancée qui accompagne Ronaldo | Lumière : grise | Effets : aucun texte | Son : applaudissements, foule, crampons", 2, 166, (c) => {
    const k = lisse(c.p);
    return E(c, GRIS, viser(mel3([-1.5, 5.4, -54], [-2.5, 4.8, -52.5], k), mel3([-7, 2, -38], [-2, 1.8, -32], k), mel(44, 42, k), 0.5, 0.46));
  }),
  // C04 · « Le garçon de Madère arrive en Angleterre. Une nouvelle langue, un nouveau pays, »
  PL("manchester", "s02pC04", "Décor : une rue de maisons de briques rouges sous la pluie, trottoirs luisants, lampadaires, au bout le stade ; cheminées d'usines sous un ciel gris | Personnages : Ronaldo en tenue rouge, sac de sport sur l'épaule, de dos ; passants génériques sous des parapluies | Action : il arrive en Angleterre ; un bus à impériale (sans inscription) le dépasse | Caméra : grue qui descend du haut de la rue jusque derrière lui | Lumière : grise, froide, vitrines chaudes | Effets : pluie en traits, éclaboussures | Son : pluie sur les toits, pas sur les pavés, bus qui passe, ville", 2, 175, (c) => {
    const k = lisse(c.p);
    return E(c, PLUIE, viser(mel3([-2, 24, 300], [-4.5, 4.6, C04_B[2] + 13], k), mel3([-6, 4, 200], [C04_B[0] + 0.5, 1.9, C04_B[2] - 4], k), mel(46, 40, k), 0.5, 0.48), { vignette: 0.36 });
  }),
  // C05 · « un football plus rude, et souvent, de la pluie. »
  PL("manchester", "s02pC05", "Décor : terrain d'entraînement détrempé, flaques, grillage, pavillon de briques, cheminées au loin | Personnages : Ronaldo seul, tenue rouge, un tas de ballons | Action : il frappe des ballons au but, encore et encore, le filet se gonfle | Caméra : travelling latéral au ras de la pelouse, puis grue qui s'élève | Lumière : grise et froide | Effets : pluie battante, gerbes d'eau à chaque frappe | Son : pluie battante, frappes mouillées, filet, souffle", 2, 188, (c) => {
    const k = lisse(c.p);
    const a = viser(mel3([TR[0] + 2, 4.6, 21], [TR[0] + 7, 5, 19.5], k), [TR[0] + 16, 1.4, 1.5], 42, 0.5, 0.5);
    const b = viser([TR[0] + 2, 11, 26], [TR[0] + 14, 1.5, 0], 46, 0.5, 0.48);
    return E(c, PLUIE, melCam(a, b, k2(c, 0.68, 1)), { vignette: 0.38 });
  }),

  // ================================================================ SCÈNE 3 — l'ascension
  // D01 · « En Angleterre, tout est nouveau pour lui. »
  PL("manchester", "s03pD01", "Décor : vestiaire de briques peintes, casiers avec des tenues rouges suspendues, banc de bois, fenêtres hautes où ruisselle la pluie, néons | Personnages : Ronaldo assis, lace ses crampons ; un coéquipier enfile son maillot, un autre assis | Action : tout est nouveau | Caméra : travelling latéral lent le long du banc | Lumière : néons froids | Effets : pluie sur les vitres | Son : pluie dehors, casiers, lacets, porte lointaine", 3, 0, (c) => {
    const k = lisse(c.p);
    return E(c, VEST, viser(mel3([VE[0] - 7.5, 5.2, VE[2] + 12.5], [VE[0] + 2, 5.0, VE[2] + 13], k), [VE[0] - 1, 1.6, VE[2] - 2], 46, 0.5, 0.48), { entree: 0.35, vignette: 0.38 });
  }),
  // D02 · « En 2005, un drame le frappe : son père meurt. Ronaldo n'a que vingt ans, et il était proche de lui. »
  PL("manchester", "s03pD02", "Décor : un banc au bord du terrain d'entraînement, le soir, sous la pluie ; une veste verte pliée posée sur le banc | Personnages : Ronaldo assis à l'autre bout du banc, tête baissée, immobile | Action : le père meurt ; aucun pleur, aucun cri : le silence | Caméra : la veste et Ronaldo aux deux bouts du banc, puis lent recul qui l'isole | Lumière : froide, bleutée, projecteurs éteints | Effets : légende « 2005 », pluie fine | Son : pluie, vent, une seule note grave, puis silence", 3, 9, (c) => {
    const kb = k2(c, 0.08, 0.95);
    const pos = mel3([BANC[0] + 4.2, 2.9, BANC[2] - 6.8], [BANC[0] + 0.2, 4.2, BANC[2] - 13.5], kb);
    const cible = mel3([BANC[0] + 0.6, 1.2, BANC[2] - 0.1], [BANC[0] - 0.4, 1.5, BANC[2]], kb);
    return E(c, PLUIE, viser(pos, cible, mel(40, 42, kb), 0.5, 0.48), { vignette: 0.48 });
  }),
  // D03 · « Mais il continue d'avancer. Saison après saison, il »
  PL("manchester", "s03pD03", "Décor : le même banc sous la pluie qui faiblit, la veste reste posée ; au loin, les projecteurs du terrain s'allument | Personnages : Ronaldo se relève et s'éloigne, déterminé | Action : il continue d'avancer | Caméra : côté terrain, face au banc, grue qui s'élève en le regardant s'éloigner | Lumière : froide, puis grise plus claire | Effets : pluie qui diminue | Son : pluie qui s'éloigne, pas dans l'herbe mouillée", 3, 28, (c) => {
    const k = lisse(c.p);
    return E(c, melAmb(PLUIE, GRIS, k), viser(mel3([BANC[0] - 3, 3.6, BANC[2] - 10], [BANC[0] - 3, 9, BANC[2] - 17], k), mel3([D02_CR[0] - 2, 1.8, D02_CR[2] - 2], [D03_FIN[0] + 2, 1.5, D03_FIN[2]], k), mel(44, 46, k), 0.5, 0.48), { vignette: 0.4 });
  }),
  // D04 · « marque de plus en plus. Avec Manchester United, il remporte trois titres de champion d'Angleterre. »
  PL("manchester", "s03pD04", "Décor : le stade de briques, le but vu de derrière le filet ; au bord de la pelouse, trois coupes dorées génériques sur socles | Personnages : Ronaldo marque deux fois (le gardien blanc générique plonge) ; défenseurs blancs | Action : saison après saison, il marque ; puis les trois coupes s'allument une à une (« 3 ») | Caméra : derrière le filet, puis grue qui passe au-dessus de la barre vers les coupes | Lumière : grise, éclats dorés | Effets : filet qui se gonfle, éclat doré sur chaque coupe, légende « 3 » | Son : frappes, filet, clameur, trois tintements", 3, 36, (c) => {
    const kb = k2(c, 0.5, 0.82);
    const a = viser([80, 3.4, 5], [55, 1.8, 1], 40, 0.5, 0.5);
    const b = viser([50, 5, -6], [COUPES_D04[1][0], 2.2, COUPES_D04[1][2]], 42, 0.5, 0.5);
    const m = melCam(a, b, kb);
    m.pos = [m.pos[0], m.pos[1] + 5.5 * Math.sin(Math.PI * kb), m.pos[2]];
    return E(c, GRIS, m);
  }),
  // D05 · « Lors de la saison 2007-2008, il marque »
  PL("manchester", "s03pD05", "Décor : le stade de briques la nuit, projecteurs allumés, tribunes rouges | Personnages : Ronaldo face au ballon, mur de quatre défenseurs blancs génériques, gardien | Action : coup franc enroulé au-dessus du mur, en pleine lucarne | Caméra : derrière le tireur, lente poussée, la trajectoire traverse l'image | Lumière : nuit, faisceaux blancs | Effets : traînée du ballon, filet qui gonfle, légende « 2007-2008 » | Son : silence tendu, frappe sèche, filet, explosion de la foule", 3, 51, (c) => {
    const k = lisse(c.p);
    return E(c, NUIT, viser(mel3([D05_BALLE[0] - 13, 5.0, D05_BALLE[2] - 9.5], [D05_BALLE[0] - 10, 5.4, D05_BALLE[2] - 9.8], k), mel3([62, 2.6, -2], [64, 3.4, 0], k), 42, 0.5, 0.5), { vignette: 0.36 });
  }),
  // D06 · « trente-et-un buts en trente-quatre matchs de championnat et termine meilleur buteur. »
  PL("manchester", "s03pD06", "Décor : le stade de nuit, tribunes debout | Personnages : Ronaldo bras écartés, sourire ; trois coéquipiers rouges le rejoignent | Action : célébration sobre ; les compteurs défilent | Caméra : orbite lente autour de lui | Lumière : nuit, projecteurs | Effets : compteur « 31 BUTS · 34 MATCHS », « MEILLEUR BUTEUR » | Son : clameur, compteur qui cliquette, coup sourd", 3, 60, (c) => {
    const k = lisse(c.p);
    return E(c, NUIT, viser(orbite(D06_CR, mel(15.5, 13.5, k), mel(-2.95, -2.05, k), mel(5.4, 4.8, k)), [D06_CR[0], 1.8, D06_CR[2]], 42, 0.5, 0.5), { vignette: 0.34 });
  }),
  // D07 · « Puis arrive la finale de la Ligue des champions 2008, »
  PL("manchester", "s03pD07", "Décor : un grand stade ovale la nuit, sous une pluie fine, tribunes bleu-gris, ville de tours aux fenêtres allumées | Personnages : les deux équipes alignées au centre (rouges et bleu roi génériques) | Action : la finale | Caméra : grande grue qui plonge du ciel vers la pelouse | Lumière : nuit, projecteurs puissants | Effets : pluie fine dans les faisceaux, légende « FINALE » | Son : vent, foule immense, pluie fine", 3, 69, (c) => {
    const k = lisse(c.p);
    return E(c, MOSCOU, viser(mel3([-200, 95, 170], [-105, 42, 96], k), mel3([0, 6, 0], [0, 3, 6], k), mel(50, 44, k), 0.5, 0.5), { vignette: 0.34 });
  }),
  // D08 · « à Moscou, dans le stade Luzhniki, face à Chelsea. »
  PL("manchester", "s03pD08", "Décor : la pelouse de la finale, tribunes bleu-gris, pluie fine | Personnages : alignement des deux équipes, Ronaldo (rouge) en tête de file, adversaires bleu roi génériques | Action : avant le coup d'envoi, ils attendent | Caméra : travelling latéral le long de la file | Lumière : nuit, projecteurs | Effets : légende « MOSCOU — 2008 », pluie | Son : foule, pluie fine, sifflet", 3, 79, (c) => {
    const k = lisse(c.p);
    return E(c, MOSCOU, viser(mel3([-15, 3.8, LIGNE_Z + 15], [6, 3.6, LIGNE_Z + 14], k), mel3([-8, 2, LIGNE_Z], [6, 2, LIGNE_Z], k), 40, 0.5, 0.5), { vignette: 0.34 });
  }),
  // D09 · « Ronaldo ouvre le score d'une tête. Mais Chelsea égalise, un partout. »
  PL("manchester", "s03pD09", "Décor : la surface de réparation sous la pluie fine, le but, l'écran géant | Personnages : Ronaldo s'élève plus haut que le défenseur bleu roi et place une tête ; le gardien plonge | Action : au RALENTI, le ballon file au fond ; « 1 – 0 », puis « 1 – 1 » | Caméra : de côté, lente dérive au ralenti, puis grue vers l'écran | Lumière : nuit | Effets : RALENTI, traînée du ballon, gouttes ralenties, éclat sur le score | Son : ralenti, choc de la tête, filet, clameur, puis coup sourd du « 1 – 1 »", 3, 88, (c) => {
    const k = lisse(c.p);
    const a = viser(mel3([D09_CR[0] - 4, 3.4, 13], [D09_CR[0] - 1.5, 3.9, 12], k), [D09_CR[0] + 3, 3, -1], 42, 0.5, 0.5);
    const b = viser([56, 9, 14], ECRAN_C, 36, 0.5, 0.45);
    return E(c, MOSCOU, melCam(a, b, k2(c, 0.72, 0.86)), { vignette: 0.42, flash: flashA(c, ev(c).man_11 - 0.05, 0.5, 0.1, "#DCE6FF") });
  }),
  // D10 · « Il faut aller jusqu'aux tirs au but. »
  PL("manchester", "s03pD10", "Décor : le rond central, au loin le but et le point de penalty, écran « TIRS AU BUT » | Personnages : les deux équipes alignées, bras sur les épaules, Ronaldo parmi les rouges, inquiet | Action : la tension monte | Caméra : derrière la file, lente poussée vers le but | Lumière : nuit | Effets : légende « TIRS AU BUT », pluie fine | Son : battements de cœur, foule tendue", 3, 99, (c) => {
    const k = lisse(c.p);
    return E(c, MOSCOU, viser(mel3([ALIGN_X - 22, 7, 18], [ALIGN_X - 9.5, 3.4, 8], k), [6, 2.6, -1], 42, 0.5, 0.5), { vignette: 0.44 });
  }),
  // D11 · « Au bout du suspense, Manchester United s'impose six tirs au but à cinq. »
  PL("manchester", "s03pD11", "Décor : le but, le point de penalty, l'écran géant et ses pastilles | Personnages : un tireur bleu roi générique, le gardien rouge générique qui plonge et repousse | Action : le dernier tir est arrêté ; l'écran affiche « 6 – 5 » | Caméra : de côté sur le tir, puis grue vers l'écran | Lumière : nuit | Effets : pastilles vertes et rouges, éclat sur « 6 – 5 », légende « 6 – 5 TAB » | Son : silence tendu, frappe, arrêt, explosion de joie", 3, 110, (c) => {
    const a = viser(mel3([41, 4.4, -11], [42.5, 4.6, -11.5], lisse(c.p)), [68, 2, 0.5], 40, 0.5, 0.5);
    const b = viser([52, 9.5, -10], ECRAN_C, 36, 0.5, 0.45);
    return E(c, MOSCOU, melCam(a, b, k2(c, 0.4, 0.6)), { vignette: 0.38, flash: flashA(c, ev(c).man_65 - 0.05, 0.5, 0.12) });
  }),
  // D12 · « Ronaldo est champion d'Europe. »
  PL("manchester", "s03pD12", "Décor : la pelouse de la finale, pluie de confettis rouges | Personnages : Ronaldo soulève une grande coupe générique à anses, entouré de ses coéquipiers rouges qui sautent | Action : champion d'Europe | Caméra : orbite autour du groupe, légère contre-plongée | Lumière : nuit, projecteurs, éclat doré | Effets : confettis, reflets | Son : explosion de joie, confettis, foule", 3, 119, (c) => {
    const k = lisse(c.p);
    return E(c, MOSCOU, viser(orbite(D12_CR, mel(14.5, 12.5, k), mel(-0.2, 0.5, k), mel(6.2, 5.4, k)), [D12_CR[0], 2.6, D12_CR[2]], 44, 0.5, 0.5), { vignette: 0.3 });
  }),
  // D13 · « La même année, il reçoit son premier Ballon d'Or, en tant que joueur de Manchester United. »
  PL("manchester", "s03pD13", "Décor : une salle de gala sombre, estrade circulaire, colonnes rouge sombre à filets lumineux | Personnages : Ronaldo en costume bleu nuit, à côté d'une sphère dorée générique sur socle | Action : la sphère s'allume, il applaudit sobrement | Caméra : orbite lente autour de l'estrade | Lumière : faisceaux chauds | Effets : éclat doré, légende « 2008 » | Son : applaudissements, flashs, tintement", 3, 130, (c) => {
    const k = lisse(c.p);
    return E(c, SALLE, viser(orbite([SA[0], 0, SA[2]], mel(12.5, 10.5, k), mel(-0.45, 0.35, k), mel(4.8, 4.4, k)), [SA[0], 1.7, SA[2]], 42, 0.5, 0.5), { vignette: 0.42 });
  }),
  // D14 · « Après six saisons en Angleterre, le jeune garçon de Madère est devenu l'un des meilleurs joueurs du monde. »
  PL("manchester", "s03pD14", "Décor : le stade de briques illuminé au crépuscule, la ville de briques et ses cheminées tout autour | Personnages : Ronaldo seul au rond central, salue les tribunes (minuscule) | Action : six saisons ont passé | Caméra : orbite très large et lente qui s'élève | Lumière : crépuscule mauve et orange, fenêtres chaudes | Effets : aucun texte | Son : foule lointaine, vent du soir", 3, 139, (c) => {
    const k = lisse(c.p);
    return E(c, CREP, viser(orbite([0, 0, 0], mel(70, 150, k), mel(2.3, 2.75, k), mel(14, 70, k)), mel3([0, 2, 0], [0, 6, 0], k), mel(46, 50, k), 0.5, 0.5), { vignette: 0.3 });
  }),
  // D15 · « Et un nouveau défi l'attend déjà, en Espagne. »
  PL("manchester", "s03pD15", "Décor : tarmac d'aéroport au crépuscule, balisage lumineux, hangars | Personnages : aucun ; un ballon qui roule seul vers un avion de ligne blanc (sans inscription) | Action : l'avion décolle vers l'Espagne | Caméra : au ras du sol derrière le ballon, puis grue qui s'élève avec l'avion | Lumière : crépuscule chaud | Effets : feux de piste, traînée chaude des réacteurs | Son : ballon qui roule, réacteurs qui montent, avion qui décolle, vent", 3, 157, (c) => {
    const T0 = t0(c);
    const kb = 1 - (1 - kT(c.T, T0, T0 + 2.8)) ** 2;
    const b = mel3(D15_B0, D15_B1, kb);
    const av = avion(c.T - (T0 + 1.4)).p;
    const a = viser([b[0] - 7, 1.4, b[2] + 6], [b[0] + 6, 2.2, b[2] - 4], 44, 0.5, 0.5);
    const z = viser([AE[0] - 26, 12, AE[2] + 42], [av[0] - 4, av[1] + 5, av[2]], 46, 0.5, 0.5);
    return E(c, AERO, melCam(a, z, k2(c, 0.35, 0.85)), { vignette: 0.3 });
  }),

  // ================================================================ SCÈNE 5 — le retour (2021-2022)
  // R01 · « Le 31 août 2021, il fait son retour à Manchester United, le club qui l'avait révélé. »
  PL("manchester", "s05pR01", "Décor : le stade de briques en plein été, ciel bleu, tribunes rouges debout | Personnages : Ronaldo (rouge uni) sort du tunnel et marche vers la pelouse, deux coéquipiers ; un ballon roule vers lui | Action : le retour ; il salue les tribunes | Caméra : travelling arrière devant lui, puis grue qui s'élève sur le stade | Lumière : soleil d'été, ombres franches | Effets : légende « 31 AOÛT 2021 » | Son : ovation, applaudissements", 5, 113, (c) => {
    const T0 = t0(c);
    const fin = c.T - c.t + c.d - 1.8;
    const m = trajet(c.T, T0, fin, R01_A, R01_B).p;
    const a = suivre(m, 2.5, 4.4, 12.5, 40, 1.7);
    const b = viser([15, 9.5, -8], [R01_B[0], 2.2, R01_B[2]], 44, 0.5, 0.5);
    return E(c, ETE, melCam(a, b, k2(c, 0.62, 0.98)), { vignette: 0.24 });
  }),
  // R02 · « Mais cette deuxième aventure s'arrête vite. En »
  PL("manchester", "s05pR02", "Décor : la rue de briques qui mène au stade ; le ciel bleu se couvre, la pluie revient | Personnages : passants génériques qui ouvrent leurs parapluies ; un bus à impériale | Action : l'aventure s'arrête vite | Caméra : grue qui monte lentement au-dessus de la rue vers le stade | Lumière : du soleil au gris froid | Effets : pluie qui commence, légende « NOVEMBRE 2022 » | Son : tonnerre lointain, pluie qui commence, ville", 5, 129, (c) => {
    const k = lisse(c.p);
    const kc = k2(c, 0.05, 0.6);
    return E(c, melAmb(ETE, PLUIE, kc), viser(mel3([4, 5, 200], [2, 9.5, 236], k), mel3([0, 8, 90], [0, 10, 95], k), 46, 0.5, 0.5), { vignette: 0.32 });
  }),
  // R03 · « novembre 2022, le club annonce qu'il a trouvé un accord avec lui pour mettre fin à son contrat. »
  PL("manchester", "s05pR03", "Décor : le vestiaire qui se vide, casiers, un maillot rouge plié sur le banc | Personnages : Ronaldo en civil (costume bleu nuit) traverse le vestiaire et sort | Action : départ d'un commun accord, sans conflit : la porte se referme doucement | Caméra : travelling lent vers le maillot plié et la porte | Lumière : néons calmes | Effets : pluie sur les fenêtres hautes | Son : pas, porte qui se referme, pluie dehors", 5, 140, (c) => {
    const k = lisse(c.p);
    return E(c, VEST, viser(mel3([VE[0] - 8, 4.6, VE[2] + 10], [VE[0] - 5, 4.0, VE[2] + 7.5], k), mel3([VE[0] + 7, 1.9, VE[2] - 0.5], [VE[0] + 4, 1.6, VE[2] - 1], k), 44, 0.5, 0.5), { vignette: 0.4 });
  }),
];
void TR_BUT_X;
void PORTE;
void C03_A;
void C03_B;
