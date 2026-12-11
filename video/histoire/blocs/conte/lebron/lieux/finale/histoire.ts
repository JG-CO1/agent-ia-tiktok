/**
 * Lieu « finale » (vidéo LeBron) — personnages et instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-lebron`) :
 *   scène 5 (indice 5), mots 45 à 149 : finale NBA 2016. Série « 1 – 3 » (mot 59), « 2 – 3 » (79), « 3 – 3 » (83), septième match chez l'adversaire (86),
 *   « 89 – 89 » (104), contre-attaque adverse (109), LeBron surgit (114-117), CONTRE décisif au ralenti (120-123, symbolique), « 19 JUIN 2016 » (125),
 *   « 93 – 89 » (130), série « 4 – 3 » (137), explosion de joie bordeaux/or, LeBron à genoux (141).
 * Identifiants `finale.*`. Maillots génériques SANS inscription ni numéro : Cleveland = bordeaux (cast.ts), adversaires = bleu / or (génériques,
 * aucune ressemblance avec de vrais joueurs : silhouettes interchangeables).
 * Repère : voir monde.ts (le contre a lieu sous le panier de droite, x = +20,2).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant } from "../../../../ville/foule";
import { T_LBJ_CLEVELAND, E_LBJ } from "../../cast";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S5 = 5;

// ------------------------------------------------------------------ tenues (génériques, aucune inscription)
const cav = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#6E1F2E", bas: "#6E1F2E", chaussures: "#F2F2F2", cheveux });
const adv = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#1E4FA0", bas: "#F2C230", chaussures: "#F2F2F2", cheveux });
export const T_ARBITRE: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#C8CCD4", bas: "#1B1B1F", chaussures: "#1B1B1F", cheveux: "#3A2A20" };

/** Durées du saut (ralenti) : l'attaquant et LeBron restent longtemps en l'air (lecture symbolique, pas une reconstitution). */
export const SAUT_ATT = 1.2;
export const SAUT_LBJ = 1.2;
export const H_SAUT_ATT = 2.0;
export const H_SAUT_LBJ = 2.7;
/** Points du contre : appel de l'attaquant, appel de LeBron, réceptions. */
export const APPEL_ATT: V3 = [15.2, 0, -0.6];
export const RECEP_ATT: V3 = [18.6, 0, -0.3];
export const APPEL_LBJ: V3 = [15.4, 0, 0.9];
export const RECEP_LBJ: V3 = [19.8, 0, 0.3];

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(S5, k);
  const contact = m(122) - 0.1;
  return {
    finale_debut: m(45) - 0.06,
    finale_13: m(59),
    finale_bord: m(63) - 0.06,
    finale_reunion: m(69) - 0.06,
    finale_releve: m(72),
    finale_tableau: m(77) - 0.06,
    finale_23: m(79),
    finale_33: m(83),
    finale_m7: m(86) - 0.06,
    finale_jeu: m(96) - 0.06,
    finale_egal: m(104),
    finale_ca: m(109) - 0.06,
    finale_surgit: m(116),
    finale_contre0: m(118) - 0.06,
    // ralenti : saut de l'attaquant, lâcher, saut de LeBron, contact (main contre ballon), retombée
    finale_att_saut: contact - 0.9,
    finale_lache: contact - 0.35,
    finale_lbj_saut: contact - 0.5,
    finale_contact: contact,
    finale_date: m(125),
    finale_9389: m(130),
    finale_buzzer: m(133) - 0.06,
    finale_43: m(137),
    finale_genoux: m(141) - 0.06,
    finale_fin: m(150),
  };
}

type Pt = [t: number, x: number, z: number, mode?: Etape["mode"], ry?: number];
const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });
function chemin(pts: Pt[]): Etape[] {
  return pts.map(([t, x, z, mode, ry]) => st([x, 0, z], ry, t, { mode: mode ?? "debout" }));
}
const C = "course" as const;
const M = "marche" as const;
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** téléportation invisible à une coupe (deux étapes très proches) */
const saut = (t: number, de: [number, number, number], a: [number, number, number]): Pt[] => [[t - 0.003, de[0], de[1], "debout", de[2]], [t + 0.003, a[0], a[1], "debout", a[2]]];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.finale_debut - 3;
  const tB = ev.finale_bord;
  const tC = ev.finale_reunion;
  const tD = ev.finale_m7;
  const tE = ev.finale_jeu;
  const tF = ev.finale_ca;
  const tH = ev.finale_buzzer;
  const tI = ev.finale_genoux;
  const tFin = ev.finale_fin + 4;
  const c = ev.finale_contact;
  const L: Habitant[] = [];
  const add = (h: Habitant) => L.push(h);
  const E = PI / 2; // regarde vers +x
  const O = -PI / 2; // regarde vers −x

  // ---------------------------------------------------------------- LeBron (tenue Cleveland, bordeaux)
  const lbB: [number, number, number] = [-5.0, -1.0, E];
  const lbE: [number, number, number] = [-19.0, 6.0, O];
  add({
    id: "finale.lbj",
    tenue: T_LBJ_CLEVELAND,
    graine: 0.31,
    echelle: E_LBJ,
    etapes: chemin([
      [t0, -2.4, 0.0, "debout", E],
      ...saut(tB, [-2.4, 0.0, E], lbB),
      [tC + 1.6, lbB[0], lbB[1], "debout", E],
      ...saut(tD, lbB, [-2.4, 0.0, E]),
      ...saut(tE, [-2.4, 0.0, E], [-13.0, 5.0, O]),
      [tF - 0.003, -13.0, 5.0, "debout", O],
      [tF + 0.003, lbE[0], lbE[1], "debout", 0.6],
      [ev.finale_ca + 0.55, lbE[0], lbE[1], "debout", 1.2],
      [ev.finale_lbj_saut, APPEL_LBJ[0], APPEL_LBJ[2], C],
      [ev.finale_lbj_saut + 0.003, APPEL_LBJ[0], APPEL_LBJ[2], "debout", E],
      [ev.finale_lbj_saut + SAUT_LBJ, RECEP_LBJ[0], RECEP_LBJ[2], M],
      [ev.finale_lbj_saut + SAUT_LBJ + 0.003, RECEP_LBJ[0], RECEP_LBJ[2], "debout", -2.2],
      ...saut(tH, [RECEP_LBJ[0], RECEP_LBJ[2], -2.2], [6.0, 1.0, O]),
      [tH + 1.4, 1.2, 0.6, C],
      [tH + 1.45, 1.2, 0.6, "debout", -0.4],
      ...saut(tI, [1.2, 0.6, -0.4], [0, 0, 0]),
      [tFin, 0, 0, "debout", 0],
    ]),
  });

  // ---------------------------------------------------------------- coéquipiers (bordeaux, génériques)
  type Pos = [number, number, number];
  const coeq = (id: string, tenue: Tenue, graine: number, echelle: number, pA: Pos, pB: Pos, pC: Pos, pE: Pos, fF: Pt[], pH: Pos, pI: Pos) =>
    add({
      id,
      tenue,
      graine,
      echelle,
      etapes: chemin([
        [t0, pA[0], pA[1], "debout", pA[2]],
        ...saut(tB, pA, pB),
        [tC + 0.2, pB[0], pB[1], "debout", pB[2]],
        [tC + 1.4, pC[0], pC[1], M],
        [tC + 1.45, pC[0], pC[1], "debout", vers([pC[0], 0, pC[1]], [lbB[0], 0, lbB[1]])],
        ...saut(tD, [pC[0], pC[1], vers([pC[0], 0, pC[1]], [lbB[0], 0, lbB[1]])], pA),
        ...saut(tE, pA, pE),
        [tF - 0.003, pE[0], pE[1], "debout", pE[2]],
        ...fF,
        ...saut(tH, [fF[fF.length - 1][1], fF[fF.length - 1][2], 0], [pH[0] + 4, pH[1], O]),
        [tH + 1.3, pH[0], pH[1], C],
        [tH + 1.35, pH[0], pH[1], "debout", pH[2]],
        ...saut(tI, pH, pI),
        [tFin, pI[0], pI[1], "debout", pI[2]],
      ]),
    });
  const vlb = (x: number, z: number) => vers([x, 0, z], [0, 0, 0]);
  coeq("finale.c1", cav("#6B4630", "#0C0A09"), 0.21, 1.08, [-2.6, 3.2, E], [-8.6, -4.2, 0.4], [-5.9, -2.8, 0], [-17.0, -4.0, E],
    [[tF + 0.003, 2.0, 2.0, "debout", E], [tF + 0.4, 2.0, 2.0, "debout", E], [ev.finale_contre0 + 0.1, 14.0, 4.0, C], [ev.finale_contre0 + 0.15, 14.0, 4.0, "debout", -2.4], [tH - 0.2, 14.0, 4.0, "debout", -2.4]],
    [2.6, 0.8, -1.3], [1.4, -0.5, vlb(1.4, -0.5)]);
  coeq("finale.c2", cav("#EDBE98", "#7A5A38"), 0.55, 1.0, [-2.6, -3.2, E], [-7.4, 2.4, 1.9], [-6.2, 0.8, 0], [-12.0, -8.0, E],
    [[tF + 0.003, -11.0, -8.0, "debout", E], [tF + 0.5, -11.0, -8.0, "debout", E], [c + 0.55, 12.8, 3.4, C], [c + 0.6, 12.8, 3.4, "debout", E], [tH - 0.2, 12.8, 3.4, "debout", E]],
    [0.4, 2.4, 0.4], [-1.4, -0.5, vlb(-1.4, -0.5)]);
  coeq("finale.c3", cav("#A8714A", "#17120F"), 0.29, 0.94, [-6.0, 1.6, E], [-9.0, 4.2, -2.4], [-7.0, -1.2, 0], [-9.0, -2.0, O],
    [[tF + 0.003, -9.0, -2.0, "debout", E], [tF + 0.6, -9.0, -2.0, "debout", E], [c + 0.6, 6.0, -2.4, C], [c + 0.65, 6.0, -2.4, "debout", E], [tH - 0.2, 6.0, -2.4, "debout", E]],
    [1.8, -1.6, -0.6], [0.7, -1.4, vlb(0.7, -1.4)]);
  coeq("finale.c4", cav("#8A5A3C", "#17120F"), 0.71, 1.04, [-6.0, -1.8, E], [-9.6, 0.6, 1.2], [-4.6, -2.9, 0], [-16.0, 3.0, E],
    [[tF + 0.003, -16.0, 3.0, "debout", E], [tF + 0.6, -16.0, 3.0, "debout", E], [c + 0.6, 4.0, 5.0, C], [c + 0.65, 4.0, 5.0, "debout", E], [tH - 0.2, 4.0, 5.0, "debout", E]],
    [-0.8, -1.2, 0.9], [-0.7, -1.5, vlb(-0.7, -1.5)]);

  // ---------------------------------------------------------------- adversaires (bleu / or, génériques)
  const adversaire = (id: string, tenue: Tenue, graine: number, echelle: number, pA: Pos, pB: Pos, pE: Pos, fF: Pt[], pH: Pos) =>
    add({
      id,
      tenue,
      graine,
      echelle,
      etapes: chemin([
        [t0, pA[0], pA[1], "debout", pA[2]],
        ...saut(tB, pA, pB),
        ...saut(tD, pB, pA),
        ...saut(tE, pA, pE),
        [tF - 0.003, pE[0], pE[1], "debout", pE[2]],
        ...fF,
        ...saut(tH, [fF[fF.length - 1][1], fF[fF.length - 1][2], fF[fF.length - 1][4] ?? E], pH),
        [tH + 2.4, pH[0] + 5.5, pH[1] + 1.5, M],
        [tFin, pH[0] + 9, pH[1] + 2.5, M],
      ]),
    });
  // g1 : l'attaquant de la contre-attaque (balle en main)
  adversaire("finale.g1", adv("#8A5A3C", "#0C0A09"), 0.62, 1.03, [2.4, 0.4, O], [-13.0, -4.0, 2.2], [-11.0, -1.5, O],
    [
      [tF + 0.003, -15.0, -1.0, "debout", E],
      [tF + 0.36, -15.0, -1.0, "debout", E],
      [ev.finale_att_saut - 0.2, 13.4, -0.9, C],
      [ev.finale_att_saut, APPEL_ATT[0], APPEL_ATT[2], C],
      [ev.finale_att_saut + 0.003, APPEL_ATT[0], APPEL_ATT[2], "debout", E],
      [ev.finale_att_saut + SAUT_ATT, RECEP_ATT[0], RECEP_ATT[2], M],
      [ev.finale_att_saut + SAUT_ATT + 0.003, RECEP_ATT[0], RECEP_ATT[2], "debout", O],
      [tH - 0.2, RECEP_ATT[0], RECEP_ATT[2], "debout", O],
    ],
    [9.0, 3.0, O]);
  adversaire("finale.g2", adv("#EDBE98", "#7A5A38"), 0.15, 0.95, [2.6, 3.0, O], [-15.0, 1.0, -0.6], [-14.0, 4.5, E],
    [[tF + 0.003, -12.0, -7.0, "debout", E], [tF + 0.5, -12.0, -7.0, "debout", E], [c - 0.6, 11.5, -7.5, C], [c - 0.55, 11.5, -7.5, "debout", 0.9], [tH - 0.2, 11.5, -7.5, "debout", 0.9]],
    [11.0, -3.0, O]);
  adversaire("finale.g3", adv("#A8714A", "#17120F"), 0.77, 1.1, [2.6, -3.0, O], [-12.0, 3.0, PI], [-16.0, -3.0, O],
    [[tF + 0.003, -16.0, -3.0, "debout", E], [tF + 0.8, -16.0, -3.0, "debout", E], [c + 0.6, 2.0, -4.0, C], [c + 0.65, 2.0, -4.0, "debout", E], [tH - 0.2, 2.0, -4.0, "debout", E]],
    [12.0, 2.0, O]);
  adversaire("finale.g4", adv("#6B4630", "#0C0A09"), 0.44, 1.0, [6.0, 1.8, O], [-16.0, -1.0, 0.8], [-12.0, -7.0, O],
    [[tF + 0.003, -12.0, -7.5, "debout", E], [tF + 0.7, -12.0, -7.5, "debout", E], [c + 0.6, 0.0, -8.0, C], [c + 0.65, 0.0, -8.0, "debout", E], [tH - 0.2, 0.0, -8.0, "debout", E]],
    [8.0, -5.0, O]);
  adversaire("finale.g5", adv("#F0C4A0", "#3A2A20"), 0.9, 0.97, [6.0, -1.6, O], [-14.0, 5.0, -1.4], [-17.0, 2.0, O],
    [[tF + 0.003, -17.0, 2.0, "debout", E], [tF + 0.9, -17.0, 2.0, "debout", E], [c + 0.6, -1.0, 6.0, C], [c + 0.65, -1.0, 6.0, "debout", E], [tH - 0.2, -1.0, 6.0, "debout", E]],
    [13.0, 6.0, O]);
  add({
    id: "finale.arb",
    tenue: T_ARBITRE,
    graine: 0.5,
    etapes: chemin([
      [t0, 0, -6.5, "debout", 0],
      ...saut(tE, [0, -6.5, 0], [-10.0, -9.5, 0]),
      [tF + 0.5, -10.0, -9.5, "debout", 0],
      [c + 0.5, 10.0, -9.8, C],
      [c + 0.55, 10.0, -9.8, "debout", 0],
      ...saut(tH, [10.0, -9.8, 0], [16.0, 9.6, -2.2]),
      [tFin, 16.0, 9.6, "debout", -2.2],
    ]),
  });
  return L;
}
