/**
 * NIVEAU 99 (version 2) — LE GRAND COMBAT, au-dessus des nuages : qui joue, où, comment (docs/NIVEAU-99-COMBATS.md, partie 4, F). PUR.
 * `duel(d, T)` rend Nino (97) et le 99 pendant le combat, ou null : alors le jeu de la version 1 (jeu.ts) reprend. Tout est posé sur les mots (`D(d)`). Ce qui se casse et ce qui brille : `duel-decor.ts` ; caméras : `duel-plans.ts`.
 * LE SECRET : le 99 ne frappe jamais. Il pare de la main droite ; la gauche reste fermée (la bille est dedans). Quand sa main droite part vers Nino, elle s'arrête à dix centimètres, et elle tremble.
 * Trois endroits : la chambre (repère du lieu), « ciel » (la mer de nuages est à y = 0 ; x vers la droite, z vers la caméra ; le 99 à gauche, Nino à droite à chaque face-à-face) et « rue ». À la fin, le ciel
 * est la chambre montée de OFF : même geste, mêmes points (poing contre poing).
 */
import type { ActeurM } from "../../../atelier/persos";
import { HANCHE, PI, alea, borne, fen, k01, mel, pt, tr as depl, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, plante, respire, squelette } from "../../../physique/mouvement";
import { Q as P, add, arrets, av, bouge, depuis, entre, etire, joue, nor, sprint, sub, vole, type Air, type Arret, type Cle } from "../../combat";
import { ECH, F, FACE, perso, r, type Donnees, type Face } from "../../commun";
import { deb } from "./coupe";
import { pose99 } from "./jeu"; // appelée pendant le jeu seulement (jeu.ts importe ce fichier)
import { P99, PN, Q as POINT, RY99, RYN } from "./points";

const E9 = ECH.n99, EN = ECH.nino, EST = PI / 2, OUEST = -PI / 2;
export const OFF: V3 = [0, 14, 0];
/** Le point où les deux poings se font face, dans le ciel. */
export const FACE_A_FACE: V3 = add(POINT, OFF);

// ------------------------------------------------------------------ Les instants (secondes après « J'ai serré les poings. »)
function instants(d: Donnees) {
  const a = r(d, "sserre") + 1.47, t = (x: number) => a + x;
  return {
    f0: a, carton: t(0.12), reprise: t(1.12), elan: t(1.25), coup1: t(2.6), arret1: t(3.6), regarde: t(3.8), court: t(4.0), uc: t(4.65), toit: t(5.12), bond: t(5.35), coupM: t(6.35), nuage: t(6.9),
    perce: t(7.05), place: t(8.0), c1: t(9.5), c2: t(10.35), c3: t(10.95), c4: t(11.45), c5: t(12.2), lache: t(12.75), main: t(13.25), c6: t(14.85),
    rue: t(15.2), eclair: [t(15.55), t(16.15), t(16.75), t(17.45)], retour: t(18.1), pied: t(18.55), brise: t(19.25), pose: t(20.55), saut: t(22.4), c8: t(23.0), plouf: t(23.35), raf0: t(24.1), raf1: t(26.2), mou: t(26.75), main2: t(27.35), voit: t(28.3), part: t(28.6), haut: t(30.15),
    un: t(30.7), deux: t(31.74), trois: t(32.62), finTrois: t(33.26), plonge: t(33.35), tend: t(34.15), stop: t(35.6), onde: t(36.6), droit: t(37.2), fin: t(40),
  };
}
export type DuelF = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, DuelF>();
export function D(d: Donnees): DuelF { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
/** Les arrêts sur l'impact. */
export const ARRETS = (d: Donnees): Arret[] => { const t = D(d); return [[t.carton, 0.92, 0.12], [t.coup1, 0.17, 0.2], [t.uc, 0.14, 0.2], [t.c1, 0.1, 0.16], [t.c2, 0.06, 0.1], [t.c3, 0.06, 0.1], [t.c4, 0.06, 0.1], [t.c5, 0.12, 0.12], [t.c6, 0.1, 0.16], [t.pied, 0.13, 0.18], [t.brise, 0.06, 0.12], [t.c8, 0.17, 0.24]]; };
export const U = (d: Donnees, T: number): number => arrets(T, ARRETS(d));
/** Deux images de silhouettes, aux plus gros chocs seulement (jamais trois par seconde). */
export const CHOCS = (d: Donnees): number[] => { const t = D(d); return [t.coup1, t.uc, t.c1, t.pied, t.c8]; };
export function flash(d: Donnees, T: number): number { for (const [i, x] of CHOCS(d).entries()) if (T > x - 0.001 && T < x + 0.066) return i + 1; return 0; }
export const enDuel = (d: Donnees, T: number): boolean => T >= D(d).f0 - 0.001 && T < deb(d, "POR-8");
export type Ou = "chambre" | "ciel" | "rue";
export const ouDuel = (d: Donnees, T: number): Ou => { const t = D(d); return T < t.nuage + 0.02 ? "chambre" : T >= t.rue && T < t.retour ? "rue" : "ciel"; };

// ------------------------------------------------------------------ La flèche de la tour qui tombe : sa base casse, elle bascule vers la gauche, Nino court dessus
export const PIED_FL: V3 = [30, 10, -10], L_FL = 26, W_FL = 5.2;
export function fleche(d: Donnees, T: number): { base: V3; a: number; axe: V3; haut: V3; u: number } {
  const u = U(d, T) - D(d).brise, a = u <= 0 ? 0 : Math.min(1.5, 0.44 * u * u), y = u > 0.9 ? 1.35 * (u - 0.9) ** 2 : 0;
  return { base: [PIED_FL[0] - (u > 0 ? 0.5 * u : 0), PIED_FL[1] - y, PIED_FL[2]], a, axe: [-Math.sin(a), Math.cos(a), 0], haut: [Math.cos(a), Math.sin(a), 0], u };
}
/** Un point de la face où il court : `s` = distance depuis la base cassée. */
export const surFleche = (d: Donnees, T: number, s: number): V3 => { const f = fleche(d, T); return add(add(f.base, f.axe, s), f.haut, W_FL / 2); };

// ------------------------------------------------------------------ Les gestes
export type Corps3 = { p?: V3; ry?: number; M?: ReturnType<typeof vole>["M"]; pose: Pose; face: Face; rx?: number; vent?: V3; charge?: number; ouv?: 0 | 1 | 2; etat?: ActeurM["etat"]; et?: [V3, number]; ouverte?: number };
const HAUT: V3 = [0, 1, 0];
// Nino
const GARDE = P({ torse: 0.28, tete: [0, -0.18, 0], bg: [-1.15, 0.22, -1.5], bd: [-0.75, 0.3, -1.75], jg: [-0.55, 0.12, 1.0], jd: [0.3, 0.12, 0.95] });
const ARME = P({ torse: 0.12, tete: [0, -0.1, 0], bg: [-1.35, 0.15, -0.5], bd: [1.0, 0.55, -1.6], jg: [-0.8, 0.12, 1.3], jd: [0.45, 0.12, 0.7] });
const FRAPPE = P({ torse: 0.42, tete: [0, -0.35, 0], bg: [0.75, 0.4, -1.2], bd: [-1.72, 0.02, 0], jg: [0.55, 0.1, 0.5], jd: [-0.2, 0.12, 1.2] });
const FILE = P({ torse: 0.15, tete: [0, -0.75, 0], bg: [0.55, 0.22, -0.1], bd: [0.55, 0.22, -0.1], jg: [0.15, 0.05, 0.25], jd: [0.3, 0.05, 0.5] });
const TALON = P({ torse: -0.1, tete: [0, 0.35, 0], bg: [0.5, 1.0, -0.4], bd: [0.6, 1.0, -0.4], jg: [0.25, 0.1, 1.5], jd: [-1.5, 0.02, 0.03] });
export const PLONGE = P({ torse: -0.12, tete: [0.1, -0.95, 0], bg: [0.95, 0.5, -1.5], bd: [-2.75, 0.0, 0], jg: [0.15, 0.05, 0.2], jd: [0.35, 0.06, 0.75] });
const VIDE = P({ torse: 0.3, tete: [0, 0.35, 0], bg: [0.05, 0.12, -0.15], bd: [-1.45, 0.02, -0.12], jg: [0.05, 0.07, 0.3], jd: [0.12, 0.07, 0.45] });
// Le 99 : la main gauche, fermée sur la bille, ne sert jamais
const G9: Pose["bg"] = [-0.55, 0.2, -1.5];
const DROIT = P({ torse: 0.04, tete: [0, 0.18, 0], bg: G9, bd: [0.12, 0.3, -0.2], jg: [0.04, 0.07, 0.12], jd: [0.14, 0.07, 0.3] });
const PARE = P({ torse: 0.02, tete: [0, 0.1, 0], bg: G9, bd: [-1.7, 0.1, -1.0], jg: [-0.25, 0.1, 0.5], jd: [0.3, 0.1, 0.6] });
const LANCE = P({ torse: -0.2, tete: [0, -0.7, 0], bg: [-0.9, 0.35, -1.2], bd: [-0.5, 0.95, -0.4], jg: [-0.75, 0.16, 0.7], jd: [-0.35, 0.16, 0.9] });
const PLIE = P({ y: -0.3, torse: 0.66, tete: [0, -0.72, 0], bg: [-0.8, 0.35, -1.1], bd: [0.35, 0.75, -0.35] });

/** Un choc en plein ciel : le contact, et de quel côté est le 99 (-1 = à gauche). */
type Clash = { t: number; x: V3; s: 1 | -1 };
const croix = (t: DuelF): Clash[] => [{ t: t.c1, x: [0.6, 18, 0], s: -1 }, { t: t.c2, x: [-3, 14.5, -16], s: 1 }, { t: t.c3, x: [9, 19.5, -24], s: -1 }, { t: t.c4, x: [1, 14.5, -8], s: 1 }];
const n99De = (c: Clash): V3 => add(c.x, [c.s * 1.45, -1.55, -0.55]), hN = (s: number, k = 0.75): V3 => nor([s * k, 1, 0]);
const ninoDe = (c: Clash): V3 => depuis(c.x, hN(c.s), [c.s, -0.25, 0], FRAPPE, EN, "mainD");

/** Les points de contact des autres coups ; et l'endroit où sa main s'arrête, au-dessus des cheveux de Nino. */
const X7: V3 = [8.3, 22.3, -3.7], X8: V3 = [-2.95, 16.1, -9.75], MAIN2: V3 = [-2.3, 15.2, -9.75], PAUME: V3 = [-3.05, 14.0, -9.7], MAIN1: V3 = [0.72, 16.55, 0.12];
const X6: V3 = [0.5, 16.15, 0.1], P5: V3 = depuis([-0.05, 17.0, 0.42], hN(-1), [-1, -0.25, 0], FRAPPE, EN, "mainD");

// ------------------------------------------------------------------ Le 99
const S1: V3 = [-6.3, 0, 1.05];
function le99(d: Donnees, T0: number): Corps3 | null {
  const t = D(d), T = U(d, T0), tr = (a: number) => a * Math.sin(T0 * 41) + 0.6 * a * Math.sin(T0 * 67);
  if (T < t.uc) { // dans la chambre : il encaisse, il recule, et il regarde son ventre (personne ne l'avait jamais fait reculer)
    const st = P({ torse: 0.1, tete: [0.05, 0.42, 0], bg: [0.02, 0.12, -0.25], bd: [0.05, 0.12, -0.2] }), C: Cle[] = [{ t: t.f0 - 1, p: P99, ry: RY99, q: st }, { t: t.coup1 - 0.03, p: P99, ry: RY99, q: st }, { t: t.coup1 + 0.05, p: add(P99, [-0.35, 0, 0.1]), ry: EST - 0.5, q: PLIE, e: "sec" }, { t: t.arret1, p: S1, ry: EST - 0.6, q: { ...PLIE, y: -0.24, torse: 0.56 }, e: "arrive" }, { t: t.regarde + 0.1, p: S1, ry: EST - 0.45, q: P({ y: -0.04, torse: 0.2, tete: [0, 0.62, 0], bg: [-0.35, 0.15, -1.1], bd: [-0.75, -0.3, -1.75] }) }, { t: t.court + 0.2, p: S1, ry: EST - 0.35, q: P({ y: -0.03, torse: 0.14, tete: [0, 0.45, 0], bg: [-0.3, 0.15, -1.0], bd: [-0.55, -0.1, -1.4] }) }, { t: t.uc, p: S1, ry: EST - 0.25, q: P({ y: -0.03, torse: 0.18, tete: [0, 0.6, 0], bg: [-0.3, 0.15, -1.0], bd: [-0.3, 0.2, -0.9] }) }];
    const s = joue(T, C, E9), g = T > t.coup1 && T < t.arret1; return { p: s.p, ry: s.ry, pose: plante(s.p, s.ry, E9, T < t.coup1 ? respire(s.pose, T, 1) : s.pose, g ? 0.36 : 0.28), face: T < t.coup1 ? FACE.vide : T < t.arret1 ? F("grand", "haut", "o") : F(T < t.court + 0.1 ? "bas" : "normal", "haut", "ferme"), vent: g ? [2.2, 0.3, 0] : [0.12, 0, 0.1], et: T > t.coup1 + 0.03 && T < t.coup1 + 0.2 ? [[-1, 0, 0], 1.16] : undefined, etat: { glisse: true, recule: true, touche: ["nino"] } };
  }
  const L = croix(t), b1: V3 = [S1[0], (HANCHE - 0.03) * E9, S1[2]];
  if (T < t.nuage + 0.02) { const C: Air[] = [{ t: t.uc, p: b1, h: HAUT, f: [1, 0, 0], q: P({ torse: 0.1, tete: [0, 0.1, 0], bg: [-0.3, 0.15, -1.0], bd: [-0.3, 0.2, -0.9] }) }, { t: t.uc + 0.1, p: add(b1, [-0.2, 1.1, 0]), h: [-0.42, 0.9, 0], f: [0.9, 0.42, 0], q: LANCE, e: "sec" }, { t: t.toit, p: [-7.3, 10.2, 0.9], h: [-0.5, 0.86, 0], f: [0.86, 0.5, 0], q: LANCE, e: "lin" }, { t: t.coupM, p: [-6.6, 30, 0.6], h: [-0.3, 0.95, 0], f: [0.95, 0.3, 0], q: { ...LANCE, bd: [-1.2, 0.4, -0.9] }, e: "lin", mains: { d: [-5.2, 31.0, 1.3] } }, { t: t.nuage + 0.1, p: [-5.8, 47, 0.2], h: [-0.45, 0.9, 0], f: [0.9, 0.45, 0], q: LANCE, e: "lin" }]; const s = vole(T, C, E9); return { ...s, face: F("grand", "haut", "ferme"), vent: [0.2, -2.6, 0.1], et: [[0, 1, 0], T < t.uc + 0.12 ? 1 : 1.12], etat: { enLair: true } }; }
  if (T < t.c5 + 0.001) { // il sort des nuages, il s'arrête ; puis quatre croisements
    const C: Air[] = [{ t: t.nuage, p: [-3.4, -14, 0], h: [-0.25, 1, 0], f: [1, 0.2, 0], q: LANCE }, { t: t.perce, p: [-3.6, -4, 0], h: [-0.25, 1, 0], f: [1, 0.2, 0], q: LANCE, e: "lin" }, { t: t.place - 0.3, p: [-5.6, 19.6, 0], h: [-0.12, 1, 0], f: [1, 0.05, 0.1], q: { ...LANCE, tete: [0, 0, 0], bd: [0.1, 0.8, -0.3] }, e: "arrive" }, { t: t.place + 0.45, p: [-5.3, 18.4, 0], h: HAUT, f: [1, 0, 0.12], q: DROIT }, { t: t.c1 - 0.22, p: [-5.3, 18.3, 0], h: HAUT, f: [1, 0, 0.12], q: DROIT }];
    L.forEach((c, i) => { C.push({ t: c.t, p: n99De(c), h: [c.s * 0.12, 1, 0], f: [-c.s, 0, 0.1], q: PARE, e: i ? "part" : "sec", mains: { d: add(c.x, [c.s * 0.12, 0.42, 0.1]) } }); const n = L[i + 1], dt = n ? n.t - c.t : 0.62; C.push({ t: c.t + 0.5 * dt, p: n ? add(n99De(n), [n.s * 7.5, 0.6, 1.2]) : [-4.5, 15.2, -0.3], h: n ? [n.s * 0.2, 1, 0] : HAUT, f: [n ? -n.s : 1, 0, 0.25], q: { ...DROIT, torse: 0.2 }, e: "arrive" }); });
    C.push({ t: t.c5 - 0.12, p: [-1.55, 15.35, -0.4], h: HAUT, f: [1, 0, 0.1], q: PARE, mains: { d: [-0.3, 17.55, 0.4] } }, { t: t.c5, p: [-1.55, 15.35, -0.4], h: HAUT, f: [1, 0, 0.1], q: PARE, mains: { d: [-0.3, 17.55, 0.4] } });
    const s = vole(T, C, E9), v = T > t.c1 + 0.1 && T < t.c5 - 0.2 ? 1 : 0; return { ...s, face: T < t.place ? F("grand", "haut", "ferme") : FACE.vide, vent: T < t.place - 0.2 ? [0.2, -2.2, 0.1] : v ? [1.6, 0.4, 0.4] : [0.5, 0.3, 0.2], etat: { enLair: true } };
  }
  if (T < t.rue + 0.02) { // il pare ; sa main part, elle s'arrête à dix centimètres ; il encaisse
    const A: V3 = [-1.55, 15.35, -0.4], C: Air[] = [{ t: t.c5, p: A, h: HAUT, f: [1, 0, 0.1], q: PARE, mains: { d: [-0.3, 17.55, 0.4] } }, { t: t.c5 + 0.14, p: add(A, [-0.28, -0.05, 0]), h: [-0.1, 1, 0], f: [1, 0, 0.1], q: PARE, e: "sec", mains: { d: [-0.55, 17.5, 0.4] } }, { t: t.lache, p: add(A, [-0.15, 0, 0]), h: [-0.04, 1, 0], f: [1, 0, 0.1], q: PARE, mains: { d: [-0.45, 17.5, 0.4] } }, { t: t.main - 0.2, p: add(A, [0.1, 0, 0.05]), h: HAUT, f: [1, 0, 0.35], q: { ...PARE, bd: [0.5, 0.5, -1.5] }, mains: { d: [-1.9, 16.7, 1.25] } }, { t: t.main, p: [-0.12, 15.35, -0.4], h: [0.1, 1, 0], f: [1, 0, -0.1], q: { ...PARE, torse: 0.12 }, e: "part", mains: { d: MAIN1 } }, { t: t.c6 - 0.03, p: [-0.12, 15.35, -0.4], h: [0.1, 1, 0], f: [1, 0, -0.1], q: { ...PARE, torse: 0.12 }, mains: { d: MAIN1 } }, { t: t.c6 + 0.05, p: [-0.7, 15.2, -0.4], h: [0.35, 0.95, 0], f: [0.95, -0.35, 0], q: { ...PLIE, y: 0, bg: G9, jg: [-0.9, 0.12, 0.5], jd: [-0.7, 0.12, 0.6] }, e: "sec" }, { t: t.rue, p: [-13, 14.4, -3], h: [0.4, 0.92, 0], f: [0.92, -0.4, 0], q: { ...PLIE, y: 0, bg: G9, jg: [-0.9, 0.12, 0.5], jd: [-0.7, 0.12, 0.6] }, e: "lin" }];
    const w = fen(T, t.main - 0.02, t.main + 0.04, t.c6 - 0.1, t.c6), s = vole(T, C.map((c) => (c.mains?.d && w > 0 ? { ...c, mains: { d: add(c.mains.d, [tr(0.022) * w, tr(0.03) * w, tr(0.02) * w]) } } : c)), E9);
    return { ...s, face: w > 0.5 ? F("grand", "inquiet", "ferme", [0.3, 0.1]) : T > t.c6 ? F("plisse", "inquiet", "o") : FACE.vide, vent: T > t.c6 ? [2.4, 0.3, 0] : [-0.5, 0.3, 0.2], ouverte: k01(T, t.main - 0.2, t.main - 0.08) * (1 - k01(T, t.c6, t.c6 + 0.05)), et: T > t.c6 + 0.05 ? [[-1, 0, 0], 1.3] : undefined, etat: { enLair: true, touche: ["nino"] } };
  }
  if (T < t.retour - 0.02) return null; // dans la rue, on ne voit que leurs chocs
  if (T < t.brise + 0.75) { const X = X7, C: Air[] = [{ t: t.retour - 0.1, p: [9.4, 20.0, -4.2], h: [0.12, 1, 0], f: [-1, 0.3, 0.1], q: PARE, mains: { d: add(X, [0.1, -0.25, 0.1]) } }, { t: t.pied, p: [9.2, 20.1, -4.2], h: [0.12, 1, 0], f: [-1, 0.3, 0.1], q: PARE, mains: { d: add(X, [0.05, -0.2, 0.1]) } }, { t: t.pied + 0.06, p: [9.9, 19.4, -4.3], h: [-0.45, 0.9, 0], f: [-0.9, -0.45, 0], q: { ...PLIE, y: 0, bg: G9, jg: [-0.9, 0.12, 0.5], jd: [-0.7, 0.12, 0.6] }, e: "sec" }, { t: t.brise, p: [29.2, 13.0, -10], h: [-0.55, 0.83, 0], f: [-0.83, -0.55, 0], q: { ...PLIE, y: 0, bg: G9, jg: [-0.9, 0.12, 0.5], jd: [-0.7, 0.12, 0.6] }, e: "lin" }, { t: t.brise + 0.7, p: [56, 7, -26], h: [-0.55, 0.83, 0], f: [-0.83, -0.55, 0], q: LANCE, e: "lin" }], s = vole(T, C, E9); return { ...s, face: T < t.pied ? FACE.vide : F("plisse", "inquiet", "o"), vent: T < t.pied ? [0.5, 0.4, 0.2] : [-2.4, 0.7, 0.6], et: T > t.pied + 0.08 ? [[0.95, -0.3, -0.3], 1.35] : undefined, etat: { enLair: true, touche: ["nino"] } }; }
  if (T < t.saut - 0.75) return null; // il a traversé la tour ; il revient par derrière
  const H8: V3 = [-4.3, 14.1, -10.4], H9: V3 = [-4.0, 12.9, -10.3], fin: V3 = [P99[0], OFF[1] + HANCHE * E9, P99[2]], fD: V3 = [Math.sin(RY99), 0, Math.cos(RY99)], q9 = pose99(d), y9 = (HANCHE + (q9.y ?? 0)) * E9;
  const C: Air[] = [{ t: t.saut - 0.8, p: [-6.5, 9, -14], h: [0.1, 1, 0], f: [1, 0, 0], q: DROIT }, { t: t.saut - 0.2, p: add(H8, [0, -0.2, 0]), h: HAUT, f: [1, 0, 0.05], q: DROIT, e: "arrive" }, { t: t.c8 - 0.25, p: H8, h: HAUT, f: [1, 0, 0.05], q: DROIT }, { t: t.c8, p: H8, h: [-0.08, 1, 0], f: [1, 0.2, 0.05], q: PARE, e: "part", mains: { d: add(X8, [-0.12, -0.05, 0.05]) } }, { t: t.c8 + 0.16, p: add(H8, [-0.5, -1.1, 0]), h: [-0.2, 1, 0], f: [1, 0.2, 0.05], q: { ...PARE, y: -0.1, jg: [-0.7, 0.14, 1.2], jd: [-0.2, 0.14, 1.2] }, e: "sec", mains: { d: add(X8, [-0.75, -1.1, 0.05]) } }, { t: t.raf0 - 0.1, p: H9, h: HAUT, f: [1, 0, 0.42], q: PARE, mains: { d: PAUME } },
    { t: t.raf0 + 0.9, p: add(H9, [-0.1, 0, 0]), h: HAUT, f: [1, 0, 0.42], q: PARE, mains: { d: PAUME } }, { t: t.raf0 + 1.3, p: add(H9, [-0.15, 0, 0]), h: HAUT, f: [1, 0, 0.42], q: { ...DROIT, tete: [0, 0.4, 0] } }, { t: t.mou, p: add(H9, [-0.1, 0, 0]), h: HAUT, f: [1, 0, 0.42], q: { ...DROIT, tete: [0, 0.5, 0] } }, { t: t.main2 - 0.35, p: H9, h: HAUT, f: [1, 0, 0.42], q: { ...DROIT, tete: [0, 0.55, 0] } }, { t: t.main2, p: add(H9, [0.05, 0, 0]), h: [0.08, 1, 0], f: [1, 0, 0.35], q: { ...PARE, torse: 0.03, tete: [0, 0.4, 0] }, mains: { d: MAIN2 } }, { t: t.part + 0.1, p: add(H9, [0.05, 0, 0]), h: [0.08, 1, 0], f: [1, 0, 0.35], q: { ...PARE, torse: 0.03, tete: [0, 0.36, 0] }, mains: { d: MAIN2 } }, { t: t.part + 0.7, p: add(H9, [0.1, 0.1, 0]), h: HAUT, f: [1, 0, 0.1], q: { ...DROIT, tete: [0, -0.4, 0] } }, { t: t.haut + 0.6, p: fin, h: HAUT, f: fD, q: { ...DROIT, tete: [0.35, -0.6, 0] } },
    { t: t.tend, p: fin, h: HAUT, f: fD, q: { ...DROIT, tete: [0.35, -0.62, 0] } }, { t: t.stop - 0.25, p: [fin[0], OFF[1] + y9, fin[2]], h: HAUT, f: fD, q: q9 }, { t: t.fin + 9, p: [fin[0], OFF[1] + y9, fin[2]], h: HAUT, f: fD, q: q9 }];
  const w = fen(T, t.main2 - 0.06, t.main2 + 0.1, t.part, t.part + 0.1), fl = T > t.raf0 && T < t.raf1 ? 1 : 0, s = vole(T, C.map((c) => (w > 0 && c.mains?.d ? { ...c, mains: { d: add(c.mains.d, [tr(0.02) * w, tr(0.026) * w, tr(0.02) * w]) } } : c)), E9); if (fl) { const n = Math.floor(T0 * 30); s.pose = { ...s.pose, tete: [0.22 * (alea(n) - 0.5), (s.pose.tete?.[1] ?? 0) + 0.12 * (alea(n + 5) - 0.5), 0.12 * (alea(n + 9) - 0.5)] }; }
  const o = T - t.onde; return { ...s, face: T < t.c8 ? FACE.vide : T < t.raf0 ? F("grand", "haut", "ferme") : T < t.mou ? F("bas", "inquiet", "ferme") : T < t.part + 0.2 ? F("normal", "triste", "ferme", [0.2, 0.3]) : T < t.tend ? F("normal", "inquiet", "ferme", [0.3, -0.3]) : F("bas", "doux", "ferme", [0.4, 0.2]), vent: o > 0 && o < 1.4 ? [-3.2 * (1 - o / 1.4), 0.6 * (1 - o / 1.4), 0.1] : T > t.stop - 0.05 && o < 0 ? [-0.05, 0.05, 0.03] : fl ? [-1.3, 0.4, 0.2] : [-0.4, 0.25, 0.2], ouverte: k01(T, t.main2 - 0.4, t.main2 - 0.1) * (1 - k01(T, t.part + 0.2, t.part + 0.5)), etat: { enLair: true, touche: ["nino"] } };
}

// ------------------------------------------------------------------ Nino
/** Ses vingt coups : un poing, puis l'autre. */
const CAD = 9.3;
export function coupsF(d: Donnees, T: number): Array<{ i: number; t: number; p: V3 }> { const t = D(d), n = Math.floor((Math.min(T, t.raf1) - t.raf0) * CAD), R = []; for (let i = 0; i <= n; i++) R.push({ i, t: t.raf0 + i / CAD, p: [-3.28, 13.55 + 0.9 * alea(i * 3), -10.3 + 1.1 * (alea(i * 5) - 0.5)] as V3 }); return R; }
export const ZENITH: V3 = [22, 44, -4];
/** Le plongeon : la place du bassin et la direction du corps. */
const FIN_PL = { h: nor([-0.9, 0.24, 0.02]), f: nor([-0.24, -0.9, 0.12]) };
const DOIGT: V3 = add(FACE_A_FACE, [0.44, 0.06, 0.08]);
function plongeon(d: Donnees, T: number): { p: V3; h: V3; f: V3 } {
  const t = D(d), u = borne((T - t.plonge) / (t.stop - t.plonge)), k = u ** 1.35, B = depuis(DOIGT, FIN_PL.h, FIN_PL.f, PLONGE, EN, "mainD"), arc: V3 = [0, -5.2, 0], p = add(entre(ZENITH, B, k), arc, 4 * k * (1 - k)), v = add(sub(B, ZENITH), arc, 4 * (1 - 2 * k)), g = nor(v), a = k01(T, t.plonge - 0.05, t.plonge + 0.35), h = nor(entre(entre(nor([-0.5, 0.86, 0]), g, a), FIN_PL.h, k01(u, 0.6, 0.98)));
  return { p, h, f: nor([h[1] * -1, h[0], 0.12 * k01(u, 0.6, 1)]) };
}
function nino(d: Donnees, T0: number): Corps3 | null {
  const t = D(d), T = U(d, T0), DEC = FACE.decide, crie = F("plisse", "colere", "force"), dur = F("normal", "colere", "force");
  if (T < t.bond) {
    const P0: V3 = [PN[0] + 0.2, 0, 0], q0 = P({ y: -0.12, torse: 0.14, tete: [0, -0.32, 0], bg: [0.34, 0.5, -0.95], bd: [0.34, 0.5, -0.95] }), A1: V3 = [1.3, 0, 0.12], S0: V3 = [-0.55, 0, -0.1], S2: V3 = [-5.05, 0, 1.0];
    if (T > t.court && T < t.uc - 0.13) { const k = av(T, t.court, t.uc - 0.13, "lin") ** 1.15, l = Math.hypot(...sub(S2, S0)); return { p: entre(S0, S2, k), ry: Math.atan2(S2[0] - S0[0], S2[2] - S0[2]), pose: sprint(k * l * 1.2, EN, { torse: 0.7 }), face: dur, vent: [1.6, 0.3, 0], etat: { glisse: true } }; }
    const C: Cle[] = [{ t: t.f0 - 1, p: P0, ry: RYN, q: q0 }, { t: t.elan, p: P0, ry: RYN, q: q0 }, { t: t.elan + 0.55, p: A1, ry: OUEST + 0.75, q: P({ y: -0.36, torse: 0.34, tete: [-0.6, -0.5, 0], bg: [-1.25, 0.55, -0.9], bd: [1.1, 0.6, -1.55] }) }, { t: t.coup1 - 0.13, p: add(A1, [0.1, 0, 0]), ry: OUEST + 0.95, q: P({ y: -0.46, torse: 0.46, tete: [-0.75, -0.6, 0], bg: [-1.35, 0.55, -0.8], bd: [1.35, 0.6, -1.5] }) }, { t: t.coup1, p: [0.05, 0.5, -0.25], ry: OUEST, q: { ...FRAPPE, torse: 0.45 }, e: "part", mains: { d: [-0.92, 2.0, -0.35] } }, { t: t.coup1 + 0.16, p: [-0.2, 0.55, -0.25], ry: OUEST - 0.25, q: { ...FRAPPE, torse: 0.55 }, e: "sec", mains: { d: [-1.3, 2.05, -0.35] } }, { t: t.coup1 + 0.5, p: S0, ry: OUEST, q: P({ y: -0.42, torse: 0.5, tete: [0, -0.55, 0], bg: [0.6, 0.5, -0.6], bd: [-0.6, 0.2, -0.5] }), e: "part" }, { t: t.court, p: S0, ry: OUEST, q: P({ y: -0.4, torse: 0.6, tete: [0, -0.6, 0], bg: [0.9, 0.4, -0.4], bd: [0.7, 0.4, -0.6] }) },
      { t: t.uc - 0.12, p: S2, ry: OUEST - 0.1, q: P({ y: -0.42, torse: 0.4, tete: [0, -0.7, 0], bg: [-0.9, 0.4, -1.0], bd: [0.7, 0.4, -1.6] }) }, { t: t.uc, p: [-5.2, 1.25, 1.0], ry: OUEST, q: P({ torse: -0.08, tete: [0, -0.7, 0], bg: [0.6, 0.5, -0.8], bd: [-2.85, 0.02, 0], jg: [0.4, 0.1, 0.8], jd: [-0.7, 0.1, 1.4] }), e: "part", mains: { d: [-5.5, 3.42, 1.0] } }, { t: t.uc + 0.16, p: [-5.25, 1.75, 1.0], ry: OUEST + 0.3, q: P({ torse: -0.16, tete: [0, -0.9, 0], bg: [0.7, 0.6, -0.8], bd: [-3.05, 0.05, 0], jg: [0.4, 0.1, 0.8], jd: [-0.7, 0.1, 1.4] }), e: "sec" }, { t: t.bond - 0.16, p: [-5.35, 0, 1.0], ry: OUEST, q: P({ y: -0.5, torse: 0.6, tete: [0, -1.0, 0], bg: [0.9, 0.4, -0.4], bd: [0.9, 0.4, -0.4] }), e: "part" }, { t: t.bond, p: [-5.35, 0, 1.0], ry: OUEST, q: P({ y: -0.52, torse: 0.62, tete: [0, -1.0, 0], bg: [1.0, 0.4, -0.4], bd: [1.0, 0.4, -0.4] }) }];
    const s = joue(T, C, EN), sol = T < t.coup1 - 0.12 || (T > t.coup1 + 0.42 && T < t.uc - 0.1) || T > t.bond - 0.18, tb = T > t.elan && T < t.coup1 - 0.1 ? 0.018 * k01(T, t.elan + 0.3, t.coup1 - 0.1) : 0; s.p = [s.p[0], s.p[1] + tb * Math.sin(T * 73), s.p[2]];
    const ch = T < t.coup1 ? mel(0.35, 1, k01(T, t.elan, t.coup1 - 0.2)) : 0.4; return { p: s.p, ry: s.ry, pose: sol ? plante(s.p, s.ry, EN, s.pose, T < t.elan ? 0.32 : 0.4) : s.pose, face: T < t.elan ? DEC : T < t.coup1 - 0.2 ? dur : crie, vent: T < t.coup1 - 0.1 ? [0.35, 0.9 * ch, 0.25 * Math.sin(T * 9)] : T < t.coup1 + 0.3 ? [1.8, 0.4, 0] : T > t.uc - 0.05 ? [0.3, -1.2, 0] : [0.5, 0.2, 0.1], charge: ch, etat: { glisse: true, enLair: !sol, touche: ["n99"] } };
  }
  const hv: V3 = [-0.1, 1, 0], L = croix(t);
  if (T < t.nuage + 0.02) { const X: V3 = [-5.05, 30.9, 1.2], C: Air[] = [{ t: t.bond, p: [-5.35, 0.45 * EN, 1.0], h: HAUT, f: [-1, 0, 0], q: { ...ARME, y: 0 } }, { t: t.bond + 0.08, p: [-5.4, 2.4, 1.0], h: hv, f: [-1, 0, 0], q: PLONGE, e: "part" }, { t: t.coupM - 0.14, p: [-5.2, 26.2, 1.4], h: hv, f: [-1, 0, 0], q: { ...ARME, tete: [0, -0.7, 0] }, e: "lin" }, { t: t.coupM, p: depuis(X, [-0.35, 1, 0], [-1, 0.2, -0.1], { ...FRAPPE, bd: [-2.3, 0, 0] }, EN, "mainD"), h: [-0.35, 1, 0], f: [-1, 0.2, -0.1], q: { ...FRAPPE, bd: [-2.3, 0, 0] }, e: "part" }, { t: t.nuage + 0.1, p: [-3.6, 43, 0.9], h: hv, f: [-1, 0, 0], q: PLONGE, e: "lin" }], s = vole(T, C, EN); return { ...s, face: crie, vent: [0.1, -2.6, 0.1], charge: 0.5, et: [[0, 1, 0], T < t.coupM - 0.1 ? 1.35 : 1.05], etat: { enLair: true, touche: ["n99"] } }; }
  if (T < t.c5 + 0.001) {
    const C: Air[] = [{ t: t.nuage, p: [4, -22, 1], h: hv, f: [-1, 0, 0], q: PLONGE }, { t: t.perce + 0.25, p: [4.4, -4, 0.8], h: hv, f: [-1, 0, 0], q: PLONGE, e: "lin" }, { t: t.place + 0.15, p: [8.6, 20.2, 0.3], h: [0.15, 1, 0], f: [-1, -0.05, 0.1], q: { ...GARDE, bg: [-0.4, 0.8, -0.7], bd: [0.3, 0.9, -0.7] }, e: "arrive" }, { t: t.place + 0.7, p: [8.4, 19.3, 0.3], h: HAUT, f: [-1, 0, 0.12], q: GARDE }, { t: t.c1 - 0.3, p: [8.8, 19.4, 0.3], h: [0.2, 1, 0], f: [-1, -0.1, 0.12], q: ARME }];
    L.forEach((c, i) => { C.push({ t: c.t, p: ninoDe(c), h: hN(c.s), f: [c.s, -0.25, 0], q: FRAPPE, e: "part" }); const n = L[i + 1], dt = n ? n.t - c.t : 0.62; C.push({ t: c.t + 0.5 * dt, p: n ? add(ninoDe(n), [-n.s * 8.5, 1.4, -1]) : [5.8, 17.2, 0.4], h: n ? [n.s * 0.35, 1, 0] : [-0.1, 1, 0], f: [n ? n.s : -1, -0.1, 0.1], q: ARME, e: "arrive" }); });
    C.push({ t: t.c5, p: P5, h: hN(-1), f: [-1, -0.25, 0], q: FRAPPE, e: "part" }); const s = vole(T, C, EN), v = T > t.c1 - 0.12 && T < t.c5; let et: Corps3["et"]; if (v) { const a = vole(T - 0.03, C, EN).p, dl = sub(s.p, a), m = Math.hypot(...dl); if (m > 0.35) et = [dl, 1 + Math.min(0.7, m * 0.5)]; }
    return { ...s, face: T < t.place + 0.3 ? crie : v ? crie : dur, vent: T < t.place - 0.1 ? [0.1, -2.4, 0.1] : v ? [2.0, 0.6, 0.3] : [0.9, 0.5, 0.2], charge: 0.45, et, etat: { enLair: true, touche: ["n99"] } };
  }
  if (T < t.rue + 0.02) {
    const h1 = hN(-1), R: V3 = [1.78, 15.95, 0.12], K6 = depuis(X6, [0.75, 0.66, 0], [-0.66, 0.75, 0], TALON, EN, "piedD"), C: Air[] = [{ t: t.c5, p: P5, h: h1, f: [-1, -0.25, 0], q: FRAPPE }, { t: t.c5 + 0.14, p: add(P5, [-0.28, -0.02, 0]), h: h1, f: [-1, -0.25, 0], q: FRAPPE, e: "sec" }, { t: t.lache, p: add(P5, [-0.2, 0, 0]), h: h1, f: [-1, -0.25, 0], q: FRAPPE }, { t: t.main - 0.25, p: add(R, [0.15, 0.25, 0]), h: HAUT, f: [-1, 0, 0], q: ARME, e: "arrive" }, { t: t.main, p: R, h: [0.1, 1, 0], f: [-1, 0, 0.05], q: { ...ARME, tete: [0, -0.05, 0] } }, { t: t.main + 0.25, p: add(R, [0.02, 0, 0]), h: [0.12, 1, 0], f: [-1, 0, 0.05], q: P({ torse: -0.06, tete: [0, -0.02, 0], bg: [0.1, 0.5, -0.9], bd: [0.4, 0.55, -1.2], jg: [-0.3, 0.1, 0.7], jd: [0.25, 0.1, 0.8] }) }, { t: t.c6 - 0.32, p: add(R, [0.04, 0.02, 0]), h: [0.12, 1, 0], f: [-1, 0, 0.05], q: P({ torse: -0.04, tete: [0, 0.02, 0], bg: [0.1, 0.5, -0.9], bd: [0.4, 0.55, -1.2], jg: [-0.3, 0.1, 0.7], jd: [0.25, 0.1, 0.8] }) }, { t: t.c6 - 0.12, p: add(K6, [0.55, 0.3, 0]), h: [0.35, 0.9, 0], f: [-0.9, 0.35, 0], q: P({ torse: 0.4, tete: [0, 0, 0], bg: [0.5, 0.8, -0.8], bd: [0.6, 0.8, -0.8], jg: [-0.8, 0.1, 1.8], jd: [-1.9, 0.05, 2.0] }) }, { t: t.c6, p: K6, h: [0.75, 0.66, 0], f: [-0.66, 0.75, 0], q: TALON, e: "part" }, { t: t.rue, p: add(K6, [0.5, 0.4, 0]), h: [0.5, 0.85, 0], f: [-0.85, 0.5, 0], q: TALON, e: "sec" }];
    const s = vole(T, C, EN), tb = T < t.lache ? 0.025 : 0; s.M.premultiply(depl(null, [tb * Math.sin(T0 * 71), tb * Math.sin(T0 * 57), 0])); const g = T > t.main - 0.03 && T < t.c6 - 0.3;
    return { ...s, face: T < t.lache ? crie : g ? F("grand", "haut", "o") : T > t.c6 - 0.3 ? crie : dur, vent: g ? [2.8 * Math.exp(-(T - t.main) / 0.5) + 0.4, 0.4, 0.2] : [0.8, 0.4, 0.2], charge: g ? 0.1 : 0.4, etat: { enLair: true, touche: ["n99"] } };
  }
  if (T < t.retour - 0.02) return null;
  if (T < t.pose) { // le talon ; puis il suit, et il se pose sur la flèche qui tombe
    const h7: V3 = [-0.55, 0.84, 0], f7: V3 = [0.84, -0.55, 0], K7 = depuis(X7, h7, f7, TALON, EN, "piedD"), S0 = add(surFleche(d, T0, 2.2), HAUT, HANCHE * EN), C: Air[] = [{ t: t.retour - 0.1, p: add(K7, [-2.4, 3.6, 0]), h: [0.4, -0.9, 0], f: [0.9, 0.4, 0], q: P({ torse: 0.7, tete: [0, 0.3, 0], bg: [-0.9, 0.3, -1.4], bd: [-0.9, 0.3, -1.4], jg: [-1.7, 0.1, 2.0], jd: [-1.7, 0.1, 2.0] }) }, { t: t.pied - 0.2, p: add(K7, [-0.9, 1.5, 0]), h: [-0.95, 0.3, 0], f: [0.3, 0.95, 0], q: P({ torse: 0.3, tete: [0, 0.3, 0], bg: [0.3, 1.0, -0.5], bd: [0.3, 1.0, -0.5], jg: [-0.8, 0.1, 1.8], jd: [-1.6, 0.05, 0.7] }) }, { t: t.pied, p: K7, h: h7, f: f7, q: TALON, e: "part" }, { t: t.pied + 0.3, p: add(K7, [0.4, -0.4, 0]), h: [-0.35, 0.94, 0], f: [0.94, -0.35, 0], q: TALON, e: "sec" }, { t: t.brise, p: [14, 24, -7], h: [0.8, 0.5, 0], f: [0.5, -0.8, 0], q: FILE }, { t: t.pose - 0.3, p: add(S0, [-3.0, 5.6, 0]), h: [0.35, 0.94, 0], f: [0.94, -0.35, 0], q: P({ torse: 0.3, tete: [0, 0.4, 0], bg: [-0.3, 1.2, -0.3], bd: [-0.3, 1.2, -0.3], jg: [-1.0, 0.1, 1.4], jd: [-0.6, 0.1, 1.3] }) }, { t: t.pose, p: S0, h: HAUT, f: [-0.6, 0, 0.8], q: P({ y: -0.42, torse: 0.55, tete: [0, -0.3, 0], bg: [-0.2, 0.9, -0.4], bd: [0.5, 0.9, -0.4], jg: [-1.2, 0.12, 1.7], jd: [-0.7, 0.12, 1.9] }), e: "part" }], s = vole(T, C, EN);
    return { ...s, face: crie, vent: T < t.pied ? [0.2, 1.2, 0.2] : [-1.4, 0.8, 0.3], charge: 0.4, et: T > t.pied + 0.4 && T < t.pose - 0.4 ? [[0.9, -0.4, -0.2], 1.25] : undefined, etat: { enLair: true, touche: ["n99"] } };
  }
  if (T < t.saut) { // il court sur la pierre qui tombe
    const k = av(T, t.pose + 0.12, t.saut, "lin"), s1 = mel(2.2, L_FL - 1.4, k ** 1.12), f = fleche(d, T0), p = surFleche(d, T0, s1), ds = s1 - 2.2, run = sprint(ds * 0.95, EN, { torse: 0.62, bras: 0.8 }), q: Pose = T < t.pose + 0.12 ? P({ y: -0.4, torse: 0.6, tete: [0, -0.4, 0], bg: [0.5, 0.6, -0.4], bd: [0.7, 0.6, -0.4], jg: [-1.1, 0.12, 1.7], jd: [-0.6, 0.12, 1.8] }) : run;
    const M = vole(0, [{ t: 0, p: add(p, f.haut, (HANCHE + (q.y ?? 0)) * EN), h: f.haut, f: f.axe, q }], EN); return { M: M.M, pose: M.pose, face: dur, vent: [1.5, 0.9, 0.2], charge: 0.4, etat: { saisit: ["flèche"], glisse: true, enLair: true } };
  }
  if (T < t.part) {
    const h8: V3 = [-0.75, 0.7, 0], f8: V3 = [-0.7, -0.75, 0], K8 = depuis(X8, h8, f8, { ...FRAPPE, bd: [-1.95, 0, 0] }, EN, "mainD"), J = add(surFleche(d, t.saut, L_FL - 1.4), HAUT, HANCHE * EN), R: V3 = [-2.12, 13.35, -10.0], C: Air[] = [{ t: t.saut, p: J, h: [0.1, 1, 0], f: [-1, 0, 0], q: P({ y: -0.2, torse: 0.5, tete: [0, -0.4, 0], bg: [0.9, 0.4, -0.4], bd: [0.9, 0.4, -0.4], jg: [-0.9, 0.1, 1.4], jd: [0.4, 0.1, 0.6] }) }, { t: t.saut + 0.34, p: [0.9, 19.6, -10], h: [0.35, 0.94, 0], f: [-0.94, 0.1, 0], q: { ...ARME, torse: -0.2, bd: [0.6, 0.9, -1.7] }, e: "arrive" }, { t: t.c8, p: K8, h: h8, f: f8, q: { ...FRAPPE, bd: [-1.95, 0, 0] }, e: "part" }, { t: t.c8 + 0.16, p: add(K8, [-0.65, -1.05, 0]), h: h8, f: f8, q: { ...FRAPPE, bd: [-1.95, 0, 0] }, e: "sec" }, { t: t.raf0 - 0.45, p: [-0.2, 14.4, -9.9], h: [0.2, 1, 0], f: [-1, -0.1, 0], q: ARME, e: "arrive" }, { t: t.raf0 - 0.08, p: R, h: [-0.18, 1, 0], f: [-1, 0, 0], q: { ...GARDE, torse: 0.3 }, e: "part" }, { t: t.raf1, p: add(R, [-0.06, 0, 0]), h: [-0.18, 1, 0], f: [-1, 0, 0], q: { ...GARDE, torse: 0.3 } }, { t: t.mou - 0.2, p: add(R, [0.14, 0.03, 0]), h: [-0.02, 1, 0], f: [-1, 0, 0], q: { ...VIDE, bd: [0.4, 0.4, -1.4], tete: [0, 0.1, 0] } }, { t: t.mou, p: add(R, [0.06, 0, 0]), h: [-0.05, 1, 0], f: [-1, 0, 0], q: VIDE, mains: { d: [-3.18, 13.95, -9.95] } }, { t: t.voit - 0.1, p: add(R, [0.06, -0.03, 0]), h: [-0.05, 1, 0], f: [-1, 0, 0], q: { ...VIDE, tete: [0, 0.5, 0] }, mains: { d: [-3.18, 13.8, -9.95] } }, { t: t.voit + 0.12, p: add(R, [0.12, 0, 0]), h: [0.02, 1, 0], f: [-1, 0, 0], q: { ...VIDE, torse: 0.02, tete: [0, -0.5, 0], bd: [-0.4, 0.3, -1.2] }, e: "sec" }, { t: t.part, p: add(R, [0.4, -0.12, 0]), h: [0.1, 1, 0], f: [-1, 0, 0], q: P({ y: 0, torse: 0.3, tete: [0, -0.5, 0], bg: [0.6, 0.5, -0.6], bd: [0.6, 0.5, -0.6], jg: [-1.0, 0.1, 1.7], jd: [-0.8, 0.1, 1.7] }) }];
    const s = vole(T, C, EN); let q = s.pose;
    if (T > t.raf0 - 0.06 && T < t.raf1 + 0.1) { const ph = (T - t.raf0) * CAD, I = s.M.clone().invert(), nb = Math.floor((t.raf1 - t.raf0) * CAD), P2 = coupsF(d, t.raf1); void nb; for (const c of P2) { const u = ph - c.i, w = u < -0.55 || u > 1 ? 0 : u < 0 ? (u + 0.55) / 0.55 : 1 - u; if (w <= 0.02) continue; const loc = pt(I, c.p), g = c.i % 2 ? "bg" : "bd", vers = squeletteVers(q, loc, c.i % 2 ? "g" : "d"); q = { ...q, [g]: [mel(q[g][0], vers[0], w), mel(q[g][1] ?? 0, vers[1], w), mel(q[g][2] ?? 0, vers[2], w)] as Pose["bg"] }; } q = { ...q, torse: (q.torse ?? 0) + 0.08 * Math.sin(ph * PI), roulis: 0.1 * Math.sin(ph * PI), tete: [0.1 * Math.sin(ph * PI), -0.2, 0] }; }
    const las = k01(T, t.raf1 - 0.5, t.mou); return { ...s, pose: q, face: T < t.raf1 - 0.35 ? crie : T < t.mou - 0.15 ? F("ferme", "inquiet", "force") : T < t.voit ? F("bas", "triste", "ferme") : T < t.voit + 0.2 ? F("grand", "haut", "o") : dur, vent: T < t.raf0 - 0.3 ? [1.6, 0.9, 0.2] : [mel(1.2, 0.35, las), 0.3, 0.2], charge: 0.4 * (1 - las), et: T > t.saut + 0.4 && T < t.c8 - 0.02 ? [[-0.7, -0.7, 0], 1.3] : undefined, etat: { enLair: true, touche: ["n99"] } };
  }
  if (T < t.plonge) { // très haut : tout le ciel vient dans son poing
    const k = k01(T, t.un - 0.5, t.trois), tb = 0.02 + 0.05 * k01(T, t.un, t.plonge), CH: Pose = { ...ARME, torse: mel(-0.02, 0.16, k), tete: [0, 0.32, 0], bg: [-1.2, 0.3, -0.6], bd: [0.85, 0.85, -1.75] }, C: Air[] = [{ t: t.part, p: [-1.98, 13.23, -10], h: [0.1, 1, 0], f: [-1, 0, 0], q: P({ torse: 0.3, tete: [0, -0.5, 0], bg: [0.6, 0.5, -0.6], bd: [0.6, 0.5, -0.6], jg: [-1.0, 0.1, 1.7], jd: [-0.8, 0.1, 1.7] }) }, { t: t.part + 0.14, p: [0.2, 15.4, -9.8], h: [0.5, 0.86, 0], f: [-0.86, 0.5, 0], q: FILE, e: "part" }, { t: t.haut - 0.35, p: [20.4, 42, -4.6], h: [0.5, 0.86, 0], f: [-0.86, 0.5, 0], q: FILE, e: "lin" }, { t: t.haut + 0.2, p: ZENITH, h: [0.18, 0.98, 0], f: [-0.9, -0.3, 0.45], q: CH, e: "arrive" }, { t: t.trois + 0.2, p: ZENITH, h: [0.1, 0.99, 0], f: [-0.9, -0.35, 0.4], q: CH }, { t: t.plonge, p: ZENITH, h: [-0.5, 0.86, 0], f: [-0.86, -0.5, 0.01], q: { ...CH, torse: 0.3 } }], s = vole(T, C, EN), on = T > t.haut + 0.1 ? 1 : 0; s.M.premultiply(depl(null, [on * tb * Math.sin(T0 * 71), on * tb * Math.sin(T0 * 83), 0]));
    return { ...s, face: T < t.haut ? dur : F("plisse", "colere", "ferme"), vent: T < t.haut - 0.2 ? [-1.6, -2.0, 0] : [0.2, 1.4 * k + 0.4, 0.4 * Math.sin(T * 8)], charge: mel(0.4, 1, k), et: T > t.part + 0.1 && T < t.haut - 0.4 ? [[0.5, 0.86, 0.1], 1.5] : undefined, ouv: comptes(T, t), etat: { enLair: true } };
  }
  if (T < t.stop + 0.001) { const q = plongeon(d, T), k = k01(T, t.plonge, t.plonge + 0.35), s = vole(0, [{ t: 0, p: q.p, h: q.h, f: q.f, q: { ...PLONGE, bd: [mel(0.85, -2.75, k), mel(0.85, 0, k), mel(-1.75, 0, k)] } }], EN); return { ...s, face: crie, vent: [-q.h[0] * 2.8, -q.h[1] * 2.8, 0.2 * Math.sin(T * 13)], charge: 1, et: T < t.stop - 0.12 ? [q.h, 1 + 0.45 * k] : undefined, etat: { enLair: true, touche: ["n99"] } }; }
  // à un doigt : tout s'arrête ; puis il se redresse, sans quitter ce poing des yeux
  const q = plongeon(d, t.stop), dr: V3 = [PN[0] + 0.42, OFF[1] + (HANCHE - 0.02) * EN, PN[2]], fN: V3 = [Math.sin(RYN), 0, Math.cos(RYN)], DB = P({ torse: 0.02, tete: [-0.1, -0.1, 0], bg: [0.2, 0.3, -0.7], bd: [0.12, 0.26, -0.7], jg: [0.03, 0.08, 0.15], jd: [0.12, 0.08, 0.3] }), C: Air[] = [{ t: t.stop, p: q.p, h: q.h, f: q.f, q: PLONGE, mains: { d: DOIGT } }, { t: t.onde + 0.1, p: q.p, h: q.h, f: q.f, q: { ...PLONGE, tete: [0, -0.8, 0] }, mains: { d: DOIGT } }, { t: t.droit + 0.9, p: [1.0, 15.0, 0.0], h: [-0.35, 0.93, 0], f: [-0.93, -0.35, 0.1], q: P({ torse: 0.2, tete: [0, -0.2, 0], bg: [0.4, 0.35, -0.6], bd: [-1.5, 0.05, -0.2], jg: [0.1, 0.07, 0.4], jd: [0.4, 0.07, 0.8] }), mains: { d: add(DOIGT, [0.05, 0, 0]) } }, { t: t.fin - 0.2, p: dr, h: HAUT, f: fN, q: { ...DB, bd: [-1.0, 0.1, -0.7] }, mains: { d: add(DOIGT, [0.18, -0.06, 0.02]) } }, { t: t.fin + 1.3, p: dr, h: HAUT, f: fN, q: DB }], s = vole(T, C, EN), o = T - t.onde;
  return { ...s, face: T < t.stop + 0.25 ? crie : T < t.onde ? F("grand", "colere", "ferme") : F("grand", "haut", T < t.fin ? "o" : "ferme", [-0.4, -0.2]), vent: o > 0 && o < 1.6 ? [2.6 * (1 - o / 1.6), 0.5 * (1 - o / 1.6), 0.2] : T < t.onde ? [0.06, 0.05, 0.02] : [0.3, 0.2, 0.2], charge: 1 - k01(T, t.stop, t.onde + 0.4), etat: { enLair: true, touche: ["n99"] } };
}
/** Bras vers un point, dans le repère du corps. */
const squeletteVers = (q: Pose, loc: V3, c: "g" | "d"): [number, number, number] => { const m = brasVers(squelette([0, 0, 0], 0, q, EN), c, loc).m; return [m[0], m[1] ?? 0, m[2] ?? 0]; };
/** « Une. Deux. Trois. » : la bouche. */
const comptes = (T: number, t: DuelF): 0 | 1 | 2 => { for (const [a, b] of [[t.un, t.un + 0.6], [t.deux, t.deux + 0.55], [t.trois, t.trois + 0.6]]) if (T > a && T < b) return T - a < 0.12 || b - T < 0.14 ? 1 : 2; return 0; };

// ------------------------------------------------------------------ Les deux acteurs
function acteurDe(nom: "nino" | "n99", c: Corps3): ActeurM {
  const sol = c.M ? -400 : (c.p?.[1] ?? 0) > 0.3 ? -30 : 0; let a = perso(nom, c.M ? [0, 0, 0] : c.p!, c.M ? 0 : c.ry!, c.pose, c.face, { n: nom === "nino" ? 97 : 99, rx: c.rx, ouv: c.ouv ?? 0, etat: c.etat, habit: { vent: c.vent ?? [0.05, 0, 0.15], charge: c.charge ?? 0, sol } });
  if (c.M) a = bouge(a, c.M); if (c.et) a = etire(a, c.et[0], c.et[1]); return a;
}
export const ninoF = (d: Donnees, T: number): ActeurM | null => { const c = nino(d, T); return c && acteurDe("nino", c); };
export const n99F = (d: Donnees, T: number): ActeurM | null => { const c = le99(d, T); return c && acteurDe("n99", c); };
export const main99 = (d: Donnees, T: number): number => le99(d, T)?.ouverte ?? 0;
/** Le gros plan de Nino pendant ses vingt coups : le monde file derrière lui, on ne voit que lui. */
export const seul = (d: Donnees, T: number): boolean => { const t = D(d); return T > t.raf0 + 1.118 && T < t.raf0 + 1.738; };
export function duel(d: Donnees, T: number): { nino: ActeurM | null; grand: ActeurM | null } | null { return enDuel(d, T) ? { nino: ninoF(d, T), grand: seul(d, T) ? null : n99F(d, T) } : null; }
