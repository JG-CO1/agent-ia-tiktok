/**
 * LE DERNIER PRÉNOM — ESSAI DE L'ENTRAÎNEMENT (docs/DERNIER-PRENOM-SCENARIO.md, épisodes 2 et 3). PUR, en secondes de l'essai (0 à 22,3).
 *  Trois exercices, chacun raté, presque, puis réussi : porter l'eau, frapper la citerne, écouter les yeux fermés. Entre deux, un trait de craie au bout de son ombre : 9 M, 6 M, 4 M, une assiette.
 *  Les coups tombent sur les temps de la musique (176 à la minute) ; la basse entre au jour 30, quand l'eau saute (E.f30).
 */
import type { ActeurM } from "../atelier/persos";
import { PI, alea, borne, k01, mel, pt, type Pose, type V3 } from "../fleurs/poses";
import { Q, add, arrets, av, bouge, entre, joue, vole, type Air, type Arret, type Cle, type Pieds } from "../niveau99/combat";
import { w } from "./combat1";
import { LUMIERE } from "./ombre";
import { ECH, FACE, perso } from "./persos";
import { CITERNE, RC } from "./toit";

const EM = ECH.mael, EST = PI / 2, OUEST = -PI / 2, B = 60 / 176, S = 12.3, n = (i: number): number => S + i * B;
export const E = { craie: 0.3, p1: 2.9, bute: 3.95, p9: 5.0, assis: 5.75, p20: 6.5, haut: 7.5, m6: 8.1, f21: 8.9, c21: n(-8), f26: 10.35, c26: [n(-5), n(-4), n(-3)], f30: 11.55, c30: S, m4: 13.1, e45: 13.9, t45: n(6), b45: n(7), e70: 15.4, t70: n(10), a70: n(11), b70: n(12), e88: 16.9, t88: n(15), a88: n(16), b88: n(17), c88: n(18), prise: n(20), fin1: 19.75, assiette: 21.35, fin: 22.3 } as const;
const ARR: Arret[] = [[E.bute, 0.05, 0.05], [E.c21, 0.08, 0.1], ...E.c26.map((t): Arret => [t, 0.05, 0.08]), [E.c30, 0.17, 0.16], [E.b45, 0.12, 0.1], [E.b70, 0.1, 0.1], [E.prise, 0.12, 0.08]];
export const U = (T: number): number => arrets(T, ARR);
/** Où il se tient quand on mesure son ombre. */
export const MP: V3 = [3.6, 0, -2.6];
export const bout = (m: number): V3 => add(MP, LUMIERE as V3, m);
export const metre = (T: number): number => (T < E.m6 ? 9 : T < E.m4 ? mel(9, 6, av(T, E.m6 + 0.08, E.m6 + 0.42)) : T < E.e45 ? mel(6, 4, av(T, E.m4 + 0.08, E.m4 + 0.42)) : T < E.e70 ? 3 : T < E.e88 ? 2 : T < E.fin1 ? 1 : 0.35);
/** Les traits de craie : distance, début du trait. */
export const TRAITS: Array<[number, number, string]> = [[9, E.craie, "9 M"], [6, E.m6 + 0.4, "6 M"], [4, E.m4 + 0.4, "4 M"]];
export const jour = (T: number): number => (T < E.p9 ? 1 : T < E.p20 ? 9 : T < E.f21 ? 20 : T < E.f26 ? 21 : T < E.f30 ? 26 : T < E.e45 ? 30 : T < E.e70 ? 45 : T < E.e88 ? 70 : T < E.fin1 ? 88 : 95);
export const etage = (T: number): number => (T < E.p9 ? 3 : T < E.p20 ? 7 : 12);
export const enCage = (T: number): boolean => T >= E.p1 && T < E.m6;

// ------------------------------------------------------------------ L'escalier : douze marches, de gauche à droite
export const MX = 0.5, MY = 0.26, MARCHES = 12;
export const solEsc = (x: number): number => MY * Math.max(0, Math.min(MARCHES, Math.floor(x / MX + 1e-6)));
const pied = (i: number, z: number): V3 => [MX * i + 0.24, MY * Math.max(0, Math.min(MARCHES, i)), z];
/** Monter `k` marches à partir de la marche i0, une toutes les `dt` secondes : à chaque clé, le pied de devant est posé. */
function monte(t0: number, i0: number, k: number, dt: number, q: Pose, o: { e?: Cle["e"]; tremble?: number } = {}): Cle[] {
  return Array.from({ length: k + 1 }, (_, j): Cle => { const i = i0 + j, G = j % 2 === 0, a = pied(i + 1, G ? -0.21 : 0.21), b = pied(i, G ? 0.21 : -0.21), pieds: Pieds = G ? { g: a, d: b, td: 0.5 } : { g: b, d: a, tg: 0.5 }; return { t: t0 + j * dt, p: [MX * (i + 0.72), MY * (Math.min(MARCHES, i) + 0.3), 0], ry: EST, q: { ...q, y: (q.y ?? 0) - (o.tremble ?? 0) * (j % 2) }, pieds, e: o.e ?? "doux" }; });
}
const PORTE = Q({ y: -0.13, torse: 0.2, tete: [0, -0.12, 0], bg: [-0.1, 0.24, -0.12], bd: [-0.1, 0.24, -0.12] });
const PEINE = Q({ y: -0.24, torse: 0.5, tete: [-0.25, -0.3, 0.1], bg: [-0.42, 0.2, -0.1], bd: [-0.42, 0.2, -0.1] });
const FIER = Q({ y: -0.09, torse: 0.08, tete: [0, -0.1, 0], bg: [0.0, 0.3, -0.12], bd: [0.0, 0.3, -0.12] });
const M1 = monte(E.p1 - 0.15, 0, 7, 0.17, PORTE, { e: "lin" }), M9 = monte(E.p9 - 0.35, 2, 3, 0.4, PEINE, { tremble: 0.05 }), M20 = monte(E.p20 - 0.12, 2, 10, 0.108, FIER, { e: "lin" });
const PENTE: V3 = [0.887, 0.461, 0], VENTRE: V3 = [0.461, -0.887, 0], couche = (x: number, h = 0.36): V3 => [x, MY * (x / MX) + h, 0], xB = MX * 6.1;
const ETALE: Pose = { ...Q(), torse: 0.05, tete: [0.3, -0.35, 0], bg: [-2.5, 0.6, -0.4], bd: [-2.7, 0.5, -0.3], jg: [0.15, 0.2, 0.3], jd: [0.05, 0.15, 0.5] };
const CHUTE: Air[] = [{ t: E.bute, p: [xB + 0.85, 2.72, 0], h: [0.12, 1, 0], f: [1, -0.12, 0], q: Q({ torse: 0.2, bg: [-0.5, 0.3, -0.3], bd: [-0.5, 0.3, -0.3], jg: [-0.7, 0.05, 1.0], jd: [0.35, 0.05, 0.4] }) }, { t: E.bute + 0.1, p: [xB + 0.98, 2.68, 0], h: [0.6, 1, 0], f: [1, -0.6, 0], e: "part", q: { ...ETALE, bg: [-1.6, 0.7, -0.3], bd: [-1.7, 0.7, -0.3], jg: [-0.6, 0.1, 1.0], jd: [0.5, 0.1, 0.4] } }, { t: E.bute + 0.2, p: couche(xB + 0.95, 0.42), h: PENTE, f: VENTRE, q: ETALE, e: "part" }, ...[0, 1, 2, 3, 4].map((i): Air => ({ t: E.bute + 0.36 + 0.13 * i, p: couche(xB + 0.2 - 0.52 * i, i % 2 ? 0.46 : 0.38), h: PENTE, f: VENTRE, q: { ...ETALE, tete: [0.3, i % 2 ? -0.15 : -0.4, 0] }, e: "lin" }))];
const pA9 = M9[M9.length - 1].p, SI: V3 = [MX * 5 + 0.12, MY * 3, 0], ASSIS = Q({ y: -0.24, torse: 0.42, tete: [0.1, -0.12, 0.14], bg: [-0.85, 0.12, -0.35], bd: [-0.85, 0.12, -0.35] }), PA9: Pieds = { g: [MX * 3 + 0.2, MY * 3, 0.42], d: [MX * 3 + 0.22, MY * 3, -0.12], tg: 0, td: 0 };
const K9: Cle[] = [...M9, { t: E.assis + 0.1, p: add(pA9, [-0.1, -0.04, 0]), ry: EST - 0.9, q: PEINE }, { t: E.assis + 0.42, p: SI, ry: OUEST + 0.75 + 2 * PI, q: ASSIS, pieds: PA9, e: "part" }, { t: E.assis + 0.5, p: SI, ry: OUEST + 0.75 + 2 * PI, q: { ...ASSIS, y: -0.28, torse: 0.52 }, pieds: PA9 }, { t: E.p20, p: SI, ry: OUEST + 0.75 + 2 * PI, q: ASSIS, pieds: PA9 }];
const TOP: V3 = [MX * 13.4, MY * MARCHES, 0], pT: Pieds = { g: add(TOP, [0.16, 0, -0.24]), d: add(TOP, [-0.14, 0, 0.24]) };
const K20: Cle[] = [...M20, { t: E.haut + 0.1, p: TOP, ry: EST - 0.35, q: { ...FIER, y: -0.16, torse: 0.02 }, pieds: pT, e: "arrive" }, { t: E.haut + 0.24, p: TOP, ry: EST - 0.75, q: { ...FIER, y: -0.02, torse: -0.04, tete: [0.1, -0.14, 0] }, pieds: pT }, { t: E.m6, p: TOP, ry: EST - 0.8, q: { ...FIER, y: -0.02, torse: -0.06, tete: [0.1, -0.16, 0] }, pieds: pT }];

// ------------------------------------------------------------------ La citerne
const CX = CITERNE[0] - RC, CZ = CITERNE[2]; export const POING: V3 = [CX - 0.02, 1.78, CZ];
const PC: V3 = [CX - 1.4, 0, CZ + 0.02], FC: Pieds = { g: w(PC, EST, EM, 0.26, 0.42), d: w(PC, EST, EM, -0.28, -0.5), td: 0.5 };
const GARDE = Q({ y: -0.16, torse: 0.2, tete: [0, -0.1, 0], bg: [-1.35, 0.15, -1.25], bd: [-0.8, 0.35, -1.75] });
const ARME = Q({ y: -0.26, torse: 0.12, tete: [-0.35, -0.08, 0], bg: [-1.4, 0.1, -0.6], bd: [0.75, 0.45, -1.5] });
const DROIT = Q({ y: -0.22, torse: 0.36, tete: [0, -0.24, 0], bg: [0.55, 0.3, -1.5], bd: [-1.55, 0.02, -0.05] });
const GAUCHE = Q({ y: -0.22, torse: 0.36, tete: [0, -0.24, 0], bd: [0.55, 0.3, -1.5], bg: [-1.55, 0.02, -0.05] });
const AIE = Q({ y: -0.1, torse: 0.55, tete: [0, 0.25, 0.1], bg: [-1.1, -0.3, -1.3], bd: [-1.0, -0.15, -1.5] });
const frappe = (t: number, d: boolean, pre: number, p = PC, F = FC): Cle[] => [{ t: t - pre, p: add(p, [-0.12, 0, 0]), ry: EST + (d ? 0.5 : -0.4), q: d ? ARME : { ...ARME, bg: ARME.bd, bd: ARME.bg }, pieds: F }, { t, p: add(p, [0.14, 0, 0]), ry: EST + (d ? -0.35 : 0.35), q: d ? DROIT : GAUCHE, pieds: F, mains: d ? { d: POING } : { g: POING }, e: "part" }];
const KF: Cle[] = [
  { t: E.f21 - 0.2, p: PC, ry: EST, q: GARDE, pieds: FC }, ...frappe(E.c21, true, 0.24), { t: E.c21 + 0.1, p: PC, ry: EST, q: AIE, pieds: FC, e: "sec" }, { t: E.c21 + 0.3, p: add(PC, [-0.3, 0, 0.1]), ry: EST - 0.7, q: { ...AIE, y: 0, tete: [0, -0.3, 0], torse: 0.0 }, arc: 0.22 }, { t: E.c21 + 0.46, p: add(PC, [-0.5, 0, 0.2]), ry: EST - 1.0, q: { ...AIE, y: -0.2 } }, { t: E.c21 + 0.62, p: add(PC, [-0.66, 0, 0.26]), ry: EST - 1.2, q: { ...AIE, y: 0, tete: [0, -0.3, 0], torse: 0.05 }, arc: 0.18 }, { t: E.f26 - 0.02, p: add(PC, [-0.7, 0, 0.3]), ry: EST - 1.2, q: { ...AIE, y: -0.2 } },
];
const K26: Cle[] = [{ t: E.f26, p: PC, ry: EST, q: GARDE, pieds: FC }, ...frappe(E.c26[0], false, 0.16), ...frappe(E.c26[1], true, 0.15), ...frappe(E.c26[2], false, 0.15), { t: E.c26[2] + 0.16, p: PC, ry: EST, q: GARDE, pieds: FC }];
const LEVEZ = Q({ y: 0, torse: -0.12, tete: [0, -0.32, 0], bg: [-2.9, 0.35, -0.2], bd: [-2.9, 0.35, -0.2] });
const K30: Cle[] = [{ t: E.f30, p: PC, ry: EST, q: GARDE, pieds: FC }, { t: E.c30 - 0.26, p: add(PC, [-0.2, 0, 0]), ry: EST + 0.75, q: { ...ARME, y: -0.34 }, pieds: FC }, { t: E.c30 - 0.1, p: add(PC, [-0.22, 0, 0]), ry: EST + 0.85, q: { ...ARME, y: -0.37 }, pieds: FC }, { t: E.c30, p: add(PC, [0.16, 0, 0]), ry: EST - 0.4, q: { ...DROIT, torse: 0.42 }, pieds: FC, mains: { d: POING }, e: "part" }, { t: E.c30 + 0.12, p: add(PC, [0.16, 0, 0]), ry: EST - 0.4, q: DROIT, pieds: FC, mains: { d: POING } }, { t: E.c30 + 0.34, p: add(PC, [-0.5, 0, 0.3]), ry: EST - 1.0, q: { ...LEVEZ, y: -0.25, bg: [-1.6, 0.5, -1.4], bd: [-1.6, 0.5, -1.4] } }, { t: E.c30 + 0.52, p: add(PC, [-0.6, 0, 0.4]), ry: EST - 1.25, q: LEVEZ, arc: 0.3 }, { t: E.m4, p: add(PC, [-0.6, 0, 0.4]), ry: EST - 1.25, q: LEVEZ }];

// ------------------------------------------------------------------ Le bandeau
export const PE: V3 = [-0.1, 0, 0.25]; const FE = (p: V3): Pieds => ({ g: w(p, EST, EM, 0.26, 0.24), d: w(p, EST, EM, -0.26, -0.26), td: 0.3 });
const ECOUTE = Q({ y: -0.14, torse: 0.1, tete: [0.25, -0.05, 0.12], bg: [-0.75, 0.5, -1.0], bd: [-0.75, 0.5, -1.0] }), BAISSE = Q({ y: -0.46, torse: 0.5, tete: [0, 0.05, 0], bg: [-0.5, 0.6, -1.0], bd: [-0.5, 0.6, -1.0] }), TAPE = Q({ y: -0.3, torse: 0.42, tete: [0, 0.5, 0], bg: [0.3, 0.7, -0.8], bd: [0.3, 0.7, -0.8] }), FROTTE = Q({ y: -0.12, torse: 0.2, tete: [-0.2, 0.2, 0.2], bg: [-0.5, 0.4, -1.0], bd: [-2.2, 0.35, -2.0] });
const garde = (t: number): Cle => ({ t, p: PE, ry: EST, q: ECOUTE, pieds: FE(PE) });
const recule = add(PE, [-0.24, 0, 0]);
const pris = (t: number): Cle[] => [{ t, p: PE, ry: EST, q: ECOUTE, pieds: FE(PE) }, { t: t + 0.05, p: PE, ry: EST, q: TAPE, pieds: FE(PE), e: "sec" }, { t: t + 0.24, p: recule, ry: EST - 0.3, q: { ...FROTTE, y: -0.2 }, pieds: FE(recule) }, { t: t + 0.6, p: recule, ry: EST - 0.5, q: FROTTE, pieds: FE(recule) }];
const cote = add(PE, [-0.1, 0, 0.62]);
const K45: Cle[] = [garde(E.e45), garde(E.b45 - 0.02), ...pris(E.b45).slice(0), { t: E.e70, p: recule, ry: EST - 0.5, q: { ...FROTTE, tete: [0.2, 0.2, -0.2] }, pieds: FE(recule) }];
const K70: Cle[] = [garde(E.e70), garde(E.a70 - 0.16), { t: E.a70 - 0.02, p: PE, ry: EST, q: BAISSE, pieds: FE(PE), e: "sec" }, { t: E.a70 + 0.1, p: PE, ry: EST, q: BAISSE, pieds: FE(PE) }, ...pris(E.b70 - 0.0)];
const SAUT = Q({ y: -0.1, torse: 0.35, tete: [0, -0.1, 0], bg: [-1.2, 0.7, -0.6], bd: [-1.2, 0.7, -0.6], jg: [-1.5, 0.15, 1.9], jd: [-1.35, 0.15, 2.0] });
const TIENT: Pose = Q({ y: -0.12, torse: 0.02, tete: [0.1, -0.22, 0], bg: [0.2, 0.35, -0.7], bd: [-2.7, 0.1, -0.2] });
export const SAISIE: V3 = [0.24, 2.32, 0.36];
const K88: Cle[] = [garde(E.e88), garde(E.a88 - 0.16), { t: E.a88 - 0.02, p: PE, ry: EST, q: BAISSE, pieds: FE(PE), e: "sec" }, { t: E.a88 + 0.08, p: PE, ry: EST, q: BAISSE, pieds: FE(PE) }, { t: E.b88, p: add(PE, [0, 0.62, 0]), ry: EST, q: SAUT, e: "arrive" }, { t: E.b88 + 0.2, p: PE, ry: EST, q: { ...ECOUTE, y: -0.24 }, pieds: FE(PE), e: "part" }, { t: E.c88 - 0.02, p: cote, ry: EST + 0.35, q: { ...ECOUTE, roulis: 0.1 }, pieds: FE(cote), e: "sec" }, { t: E.c88 + 0.2, p: cote, ry: EST + 0.3, q: ECOUTE, pieds: FE(cote) }, { t: E.prise - 0.2, p: PE, ry: EST, q: ECOUTE, pieds: FE(PE) }, { t: E.prise, p: PE, ry: EST, q: TIENT, pieds: FE(PE), mains: { d: SAISIE }, e: "sec" }, { t: E.prise + 0.12, p: PE, ry: EST - 0.1, q: { ...TIENT, y: -0.18 }, pieds: FE(PE), mains: { d: add(SAISIE, [0, -0.06, 0]) } }, { t: E.fin1, p: PE, ry: EST - 0.35, q: { ...TIENT, y: -0.06 }, pieds: FE(PE), mains: { d: SAISIE } }];

// ------------------------------------------------------------------ Le balai et le bol de Mamie
export const PY: V3 = [1.95, 0, 0.12];
type Ba = [number, V3, V3]; // instant, main droite, direction du balai (vers les poils)
const HAUTE: V3 = [1.42, 1.25, -0.22], DEB: V3 = [0.12, 1, 0.05], tap = (t: number): Ba[] => [[t - 0.12, [1.42, 1.42, -0.1], [0.3, 1, -0.35]], [t, [1.36, 1.5, 0.12], [0.5, 1, -0.75]], [t + 0.1, HAUTE, DEB]];
const abat = (t: number, H: V3 = [1.25, 2.02, -0.05], D: V3 = [-1, 0.42, 0.2]): Ba[] => [[t - 0.17, [1.5, 1.75, -0.2], [0.35, 1, 0]], [t, H, D], [t + 0.14, H, D]], fauchage = (t: number, y: number): Ba[] => [[t - 0.16, [1.35, mel(1.1, y, 0.6), -0.4], [-0.45, (y - 1.2) * 0.25, -1]], [t, [1.25, mel(1.2, y, 0.7), -0.1], [-1, (y - 1.2) * 0.36, 0.1]], [t + 0.12, [1.35, mel(1.2, y, 0.6), 0.1], [-0.35, (y - 1.2) * 0.25, 1]], [t + 0.22, HAUTE, DEB]];
const BAL: Ba[] = [[E.e45, HAUTE, DEB], ...tap(E.t45), ...abat(E.b45), [E.b45 + 0.4, HAUTE, DEB], [E.e70, HAUTE, DEB], ...tap(E.t70), ...fauchage(E.a70, 2.2).slice(0, 3), ...abat(E.b70).slice(1), [E.b70 + 0.35, HAUTE, DEB], [E.e88, HAUTE, DEB], ...tap(E.t88), ...fauchage(E.a88, 2.25).slice(0, 3), ...fauchage(E.b88, 0.45).slice(1, 3), [E.c88 - 0.12, [1.5, 1.75, -0.2], [0.35, 1, 0]], [E.c88, [1.1, 1.3, -0.05], [-1, -0.35, 0.16]], [E.c88 + 0.16, [1.1, 1.3, -0.05], [-1, -0.35, 0.16]], [E.prise - 0.2, [1.5, 1.8, -0.2], [0.35, 1, 0]], [E.prise, [1.25, 1.98, -0.05], [-1, 0.32, 0.36]], [E.fin1, [1.25, 1.98, -0.05], [-1, 0.32, 0.36]]];
export function balai(T: number): { h: V3; d: V3 } { let i = 0; while (i < BAL.length - 1 && T >= BAL[i + 1][0]) i++; const a = BAL[i], b = BAL[Math.min(i + 1, BAL.length - 1)], k = av(T, a[0], b[0], "arrive"), d = entre(a[2], b[2], a === b ? 0 : k), l = Math.hypot(...d) || 1; const tr = T > E.prise + 0.1 ? 0.03 * Math.sin(T * 60) * Math.exp(-(T - E.prise - 0.1) * 5) : 0; return { h: entre(a[1], b[1], a === b ? 0 : k), d: [d[0] / l, d[1] / l + tr, d[2] / l] }; }

// ------------------------------------------------------------------ Les deux acteurs
const DEBOUT = (T: number): Pose => Q({ y: -0.02, torse: 0.02, tete: [0.35, 0.12, 0], bg: [0.05, 0.16 + 0.02 * Math.sin(T * 2), -0.15], bd: [0.05, 0.16, -0.15] });
export function mael(T: number): ActeurM {
  const u = U(T), pose = (K: Cle[], face: (typeof FACE)[keyof typeof FACE], x: V3 = [0.1, 0, 0]): ActeurM => { const e = joue(u, K, EM); return perso("mael", e.p, e.ry, e.pose, face, { rx: e.rx, habit: { vent: x } }); };
  if (T < E.p1) { const k = av(T, 1.7, 2.3); return perso("mael", MP, -0.95, { ...DEBOUT(T), tete: [mel(0, 0.1, k), mel(0.42, 0.05, k), 0], bg: [mel(0.05, -0.2, k), 0.3, mel(-0.2, -1.7, k)], bd: [mel(0.05, -0.2, k), 0.3, mel(-0.2, -1.7, k)] }, T < 1.7 ? FACE.etonne : FACE.decide, { habit: { vent: [0.35 + 0.1 * Math.sin(T * 6), 0, 0.2] } }); }
  if (T < E.p9) { if (u < E.bute - 0.005) return pose(M1, FACE.ruse, [-0.4, 0, 0]); const e = vole(u, CHUTE, EM); return bouge(perso("mael", [0, 0, 0], 0, e.pose, T < E.bute + 0.4 ? FACE.etonne : FACE.sonne, { habit: { vent: [0, -0.4, 0] } }), e.M); }
  if (T < E.p20) { const a = joue(u, K9, EM), t = T < E.assis ? 0.012 * Math.sin(T * 47) : 0; return perso("mael", add(a.p, [t, 0, 0]), a.ry, a.pose, FACE.mal, {}); }
  if (T < E.m6) return pose(K20, T < E.haut ? FACE.force : FACE.sourit, T < E.haut ? [-0.8, 0.1, 0] : [0, 0, 0]);
  const mesure = (t0: number): ActeurM => perso("mael", MP, -0.95, { ...DEBOUT(T), tete: [0, mel(0.4, -0.05, av(T, t0 + 0.4, t0 + 0.6)), 0] }, T < t0 + 0.4 ? FACE.calme : FACE.sourit, { habit: { vent: [0.35, 0, 0.2] } });
  if (T < E.f21) return mesure(E.m6); if (T < E.f26) return pose(KF, T < E.c21 ? FACE.decide : FACE.mal); if (T < E.f30) return pose(K26, FACE.force, [-0.2, 0, 0.1]); if (T < E.m4) return pose(K30, T < E.c30 + 0.3 ? FACE.force : FACE.rit, T < E.c30 ? [0, 0, 0] : [-0.8, 0.5, 0.2]);
  if (T < E.e45) return mesure(E.m4); if (T < E.e70) return pose(K45, T < E.b45 ? FACE.calme : FACE.mal); if (T < E.e88) return pose(K70, T < E.b70 ? FACE.calme : FACE.mal); if (T < E.fin1) return pose(K88, T < E.prise ? FACE.calme : FACE.ruse, [0.3 * Math.sin(T * 5), 0.1, 0.2]);
  const k = av(T, E.assiette + 0.15, E.assiette + 0.4, "arrive"); return perso("mael", MP, mel(-0.95, -0.55, k), { ...DEBOUT(T), y: mel(-0.02, -0.14, k), torse: mel(0.02, 0.12, k), tete: [0, mel(0.35, -0.04, k), 0], bg: [mel(0.05, -1.35, k), 0.18, mel(-0.15, -1.25, k)], bd: [mel(0.05, -0.8, k), 0.35, mel(-0.15, -1.75, k)] }, T < E.assiette ? FACE.calme : FACE.decide, { habit: { vent: [0.45 + 0.1 * Math.sin(T * 6), 0.1, 0.2] } });
}
/** Le long du trait de craie, en travers de l'ombre, vers le fond du toit : Mamie est là, jamais devant la caméra. */
const NN: V3 = [-LUMIERE[2], 0, LUMIERE[0]], RY = Math.atan2(-NN[0], -NN[2]);
const MAM = ECH.mamie, pm = (p: V3): Pieds => ({ g: w(p, RY, MAM, 0.32, 0.1), d: w(p, RY, MAM, -0.32, -0.12) });
/** Mamie penchée sur son trait de craie : la main suit le trait (k 0..1). */
const courbe = (m: number, k: number, T: number): ActeurM => { const q = bout(m), p = add(q, NN, 1.5), h = av(k, 0.85, 1), main = add(add(q, NN, mel(-0.35, 0.6, k)), [0, 0.14, 0]), e = joue(0, [{ t: 0, p, ry: RY, q: Q({ y: mel(-0.5, -0.3, h), torse: mel(1.05, 0.7, h), tete: [0, mel(-0.35, -0.5, h), 0], bg: [-0.5, 0.35, -1.5], bd: [-1.6, 0.1, -0.2] }), pieds: pm(p), mains: { d: main } }], MAM); return perso("mamie", e.p, e.ry, e.pose, FACE.calme, { bol: false, habit: { vent: [0, 0, 0.1 * Math.sin(T * 5)] } }); };
export const PLATP: V3 = add(MP, LUMIERE as V3, 1.28);
export function mamie(T: number): ActeurM | null {
  if (enCage(T)) return null; if (T < E.p1) return courbe(9, k01(T, E.craie, E.craie + 0.6), T); if (T >= E.m6 && T < E.f21) return courbe(6, k01(T, E.m6 + 0.4, E.m6 + 0.65), T); if (T >= E.m4 && T < E.e45) return courbe(4, k01(T, E.m4 + 0.4, E.m4 + 0.65), T);
  if (T < E.e45) { const b = Math.sin(T * 2.2); return perso("mamie", [-7.6, 0, -3.35], 0.95, Q({ y: -0.03, torse: 0.06, tete: [0.15, 0.04 * b, 0], bg: [-0.62, 0.3, -1.5], bd: [0.06, 0.2, -0.5] }), T > E.c30 + 0.2 && T < E.m4 ? FACE.etonne : FACE.calme, { bol: true }); }
  if (T < E.fin1) { const b = balai(T), e = joue(0, [{ t: 0, p: PY, ry: OUEST, q: Q({ y: -0.12, torse: 0.14, tete: [0, 0.02, 0], bg: [-0.7, 0.35, -1.45], bd: [-1.2, 0.2, -0.6] }), pieds: { g: w(PY, OUEST, ECH.mamie, 0.28, 0.2), d: w(PY, OUEST, ECH.mamie, -0.28, -0.25) }, mains: { d: b.h } }], ECH.mamie); return perso("mamie", e.p, e.ry, e.pose, T > E.prise ? FACE.etonne : (T > E.b45 && T < E.e70) || (T > E.b70 && T < E.e88) ? FACE.ruse : FACE.calme, { bol: true }); }
  const p = add(PLATP, NN, 1.45), k = av(T, E.assiette - 0.45, E.assiette, "part"), r = av(T, E.assiette + 0.12, E.assiette + 0.5), h = k * (1 - r), main = entre(add(add(p, NN, -0.6), [0.2, 1.3, 0]), add(PLATP, [0, 0.16, 0]), k), e = joue(0, [{ t: 0, p, ry: RY, q: Q({ y: mel(-0.03, -0.5, h), torse: mel(0.06, 1.0, h), tete: [mel(-0.35, 0, h), mel(0.05, -0.2, h), 0], bg: [-0.62, 0.3, -1.3], bd: [-0.7, 0.25, -1.2] }), pieds: pm(p), ...(r < 0.05 ? { mains: { d: main } } : {}) }], MAM); return perso("mamie", e.p, e.ry, e.pose, T > E.assiette + 0.4 ? FACE.sourit : FACE.calme, { bol: false });
}
export function presents(T: number): ActeurM[] { const m = mamie(T); return m ? [mael(T), m] : [mael(T)]; }
void alea; void borne; void pt;
