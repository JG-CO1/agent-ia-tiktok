/**
 * NIVEAU 99 (version 2) — « QUATRE SECONDES » : le combat d'Elio « Tonnerre », 61, contre Cendre, 99. Qui joue, où, comment (docs/NIVEAU-99-COMBATS.md, partie 4, B). PUR.
 * Quatre secondes pour eux, quarante pour nous : une goutte d'eau reste en l'air, le chronomètre avance au centième. Tout est compté depuis « Une seconde » (`D(d)`, x secondes après le mot).
 * LE SECRET : Cendre ne fait rien. Ses pieds ne bougent pas d'un doigt, son visage non plus. Tout ce que frappe Elio passe à travers lui et casse ce qu'il y a dans son dos (vers −z : la porte, le mur, la rue).
 * Elio est du côté de la pièce (+z), à gauche de l'image ; Cendre à droite, dos à la porte. À « Trois », le jeu de la version 1 reprend, à la même place, au même geste. Ce qui casse : `duel-decor.ts` ; caméras : `duel-plans.ts`.
 */
import type { ActeurM } from "../../../atelier/persos";
import { bx, type ListeO } from "../../../atelier/dessin";
import { HANCHE, PI, alea, fen, k01, mel, pt, tr as depl, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, plante, saisir, squelette } from "../../../physique/mouvement";
import { Q as P, add, arrets, av, bouge, depuis, entre, etire, joue, nor, sub, vole, type Air, type Arret, type Cle } from "../../combat";
import { F, FACE, cut, perso, r, type Donnees, type Face } from "../../commun";
import { v2 } from "../../temps";
import { DEDANS, ELIO_0, ELIO_1, HAUT, TABLE } from "./geo";
import { garde, raide, vise } from "./poses";

const E = 1.02, G = 1.75, Y: V3 = [0, 1, 0], NORD = PI; // NORD : tourné vers la porte (−z)
/** Cendre pendant la première seconde : presque face à la pièce, un rien tourné vers nous. */
export const RY9 = 0.16;
const RY9_1 = Math.atan2(ELIO_1[0] - DEDANS[0], ELIO_1[2] - DEDANS[2]);

// ------------------------------------------------------------------ Les instants
function instants(d: Donnees) {
  const a = r(d, "un"), t = (x: number) => a + x, tb = (i: number) => t(8.72 + 0.19 * i);
  return {
    a, deb: cut(d, 1, 314) - 1e-4, pousse: t(0.46), appel: t(1.32), carton: t(2.14), reprise: t(3.06), h1: t(3.45), porte: t(3.98), a0: t(4.2), a1: t(6.1), coude: t(6.55), mur: t(6.86), b0: t(7.62), b1: t(9.95), lampe: tb, genou: t(10.4), c0: t(10.85), c1: t(12.3),
    pied: t(13.2), rue: t(13.62), colle: t(14.78), charge: t(14.95), saute: t(17.86), grand: t(18.15), sillon: t(18.6), leve: t(19.72), pose: t(20.62), poussiere: t(21.3),
    deux: r(d, "deux"), bouge: r(d, "bouge"), rueB: t(26.2), nomme: t(26.92), pieds: t(28.5), meche: t(29.6), regarde: t(30.75), encore: t(32.0), r1: t(32.75), r2: t(33.6), r3: t(34.4), prend: t(35.05), tient: t(35.95), fin: cut(d, 1, 325) - 1e-4, referme: r(d, "referme"),
  };
}
export type DuelM = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, DuelM>();
export function D(d: Donnees): DuelM { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
export const enDuel = (d: Donnees, T: number): boolean => v2(d) && T >= D(d).deb - 1e-3 && T < D(d).fin;
/** Les arrêts sur l'impact. */
export const ARRETS = (d: Donnees): Arret[] => { const t = D(d); return [[t.carton, 0.92, 0.12], [t.h1, 0.17, 0.2], [t.coude, 0.1, 0.16], [t.genou, 0.1, 0.16], [t.pied, 0.16, 0.22], [t.grand, 0.24, 0.2]]; };
export const U = (d: Donnees, T: number): number => arrets(T, ARRETS(d));
/** Deux images de silhouettes, aux trois plus gros coups seulement. */
export const CHOCS = (d: Donnees): number[] => { const t = D(d); return [t.h1, t.pied, t.grand]; };
export function flash(d: Donnees, T: number): number { for (const [i, x] of CHOCS(d).entries()) if (T > x - 0.001 && T < x + 0.066) return i + 1; return 0; }
/** La goutte d'eau partie du verre à la première seconde. */
export const GOUTTE_P: V3 = [2.72, 1.62, -1.42];
/** Où l'on est : « q1 » la pièce, mur debout ; « q2 » la pièce, mur ouvert ; « leve » la maison vue de la rue, d'un bloc ; « choc » une image d'impact. */
export const ouDuel = (d: Donnees, T: number): "q1" | "q2" | "leve" | "choc" => { const t = D(d); return flash(d, T) ? "choc" : T >= t.leve - 0.14 && T < t.poussiere - 0.02 ? "leve" : T < t.mur ? "q1" : "q2"; };
/** Le temps d'eux (s) : 1,00 au premier coup, 2,00 à « Deux », 3,00 à « Trois », 4,00 à « Quatre ». */
export function chrono(d: Donnees, T: number, trois: number, quatre: number): number { const t = D(d), C: Array<[number, number]> = [[t.a - 0.1, 0], [t.carton, 0.82], [t.reprise, 0.84], [t.h1, 1], [t.pied, 1.6], [t.colle, 1.7], [t.grand, 1.88], [t.deux, 2], [t.bouge, 2.18], [t.prend, 2.9], [trois, 3], [quatre, 4]]; let i = 0; while (i < C.length - 2 && T >= C[i + 1][0]) i++; const [x, a] = C[i], [y, b] = C[i + 1]; return mel(a, b, Math.min(1, Math.max(0, (T - x) / (y - x)))); }
/** La table et Nino : au début ils sont plus près ; Elio les pousse d'un geste, l'air fait le reste. */
export const POUSSE: V3 = [-1.5, 0, -1.05];
export const glisse = (d: Donnees, T: number): V3 => { if (!v2(d)) return [0, 0, 0]; const t = D(d), k = T < t.deb - 1e-3 ? 0 : 1 - av(T, t.pousse, t.pousse + 0.5, "arrive"); return [POUSSE[0] * k, 0, POUSSE[2] * k]; };

// ------------------------------------------------------------------ Cendre
type Corps = { p?: V3; ry?: number; M?: ReturnType<typeof vole>["M"]; pose: Pose; face: Face; vent?: V3; etat?: ActeurM["etat"]; et?: [V3, number]; charge?: number; meche?: number; sol?: number };
/** Sa main droite : deux doigts autour du poignet, à partir du dernier coup. */
export const IMPACT1: V3 = [mel(ELIO_1[0], DEDANS[0], 0.62), 2.2, mel(ELIO_1[2], DEDANS[2], 0.62)];
export const POIGNET: V3 = add(IMPACT1, nor(sub(ELIO_1, DEDANS)), 0.3);
/** Le poing arrêté, il lève doucement le poignet entre eux deux, sans force ; puis il le repose contre lui. */
const monte = (d: Donnees, T: number): V3 => { const t = D(d), k = av(T, t.prend + 0.16, t.prend + 0.62, "doux") * (1 - k01(T, t.tient + 0.05, t.fin - 0.04)); return add([0.16 * k, 0.5 * k, 0.14 * k], recul(d, T)); };
/** Le temps du plan sur le poignet, un demi-pas de plus entre eux : le geste se lit. */
const recul = (d: Donnees, T: number): V3 => { const t = D(d); return T >= t.a + 34.6 && T < t.tient ? add([0, 0, 0], nor(sub(ELIO_1, DEDANS)), 0.85) : [0, 0, 0]; };
function cendre(d: Donnees, T0: number): Corps {
  const t = D(d), T = U(d, T0), ry = T0 < t.meche ? RY9 : RY9_1, w = T > t.h1 && T < t.poussiere ? 1 : 0; let pose = plante(DEDANS, ry, G, { ...raide(T0), torse: 0.05, tete: [0, 0.1, 0] });
  const bas = k01(T, t.regarde + 0.25, t.regarde + 1.1), but = T0 < t.meche ? add(DEDANS, [0.6, 3.7, 4]) : [ELIO_1[0], mel(3.9, 2.35, bas), ELIO_1[2]] as V3; pose.tete = vise(DEDANS, ry, G, pose, but, T0 < t.meche ? 0.8 : mel(0.45, 0.95, bas), 0);
  const pr = av(T, t.prend - 0.22, t.prend, "part"); if (pr > 0) pose = { ...saisir(DEDANS, ry, G, pose, { d: add(add(POIGNET, [0.02, -0.1, 0]), monte(d, T)) }, pr), tete: pose.tete };
  const coup = [t.h1, t.coude, t.genou, t.pied, t.grand, t.r1, t.r2, t.r3].reduce((m, x) => (T > x ? Math.max(m, Math.exp(-(T - x) / 0.5)) : m), 0), serie = (T > t.a0 && T < t.a1) || (T > t.b0 && T < t.b1) || (T > t.c0 && T < t.c1) ? 0.6 : 0, v = Math.max(coup * w, serie);
  const mu = T - t.meche - 0.35, meche = T < t.deux ? 0.9 * v * Math.sin(T * 38) : mu > 0 ? 0.62 * Math.exp(-mu / 0.7) * Math.cos(mu * 9) - 0.62 * (mu < 0 ? 1 : 0) : 0.62;
  return { p: DEDANS, ry, pose, face: T > t.regarde + 0.3 ? F("bas", "triste", "ferme", [0.25, 0.35]) : FACE.vide, vent: [0.35 * v * Math.sin(T0 * 31), 0.4 * v, -2.6 * v - 0.05], meche, etat: { touche: ["elio"] } };
}

// ------------------------------------------------------------------ Elio
const APPEL = P({ y: -0.42, torse: 0.6, tete: [0, -0.62, 0], bg: [-0.9, 0.45, -1.1], bd: [1.0, 0.5, -1.4] });
const VOL = P({ torse: 0.02, tete: [0.1, 0.12, 0], bg: [-1.3, 0.35, -0.55], bd: [0.95, 0.7, -1.75], jg: [-0.95, 0.14, 1.55], jd: [0.55, 0.12, 0.95] });
const DROIT = P({ torse: 0.34, tete: [0, -0.28, 0], bg: [0.75, 0.4, -1.3], bd: [-1.7, 0.02, 0], jg: [0.6, 0.1, 0.6], jd: [-0.35, 0.12, 1.3] });
const BOXE = P({ torse: 0.3, tete: [0, -0.24, 0], bg: [-1.05, 0.25, -1.7], bd: [-1.05, 0.25, -1.7], jg: [-0.4, 0.12, 1.1], jd: [0.45, 0.12, 0.9] });
const COUDE = P({ torse: 0.3, tete: [-0.35, -0.2, 0], bg: [0.6, 0.35, -1.5], bd: [-1.62, 0.62, -2.45], jg: [0.5, 0.12, 0.8], jd: [-0.55, 0.12, 1.2] });
const GENOU = P({ torse: -0.12, tete: [0, 0.2, 0], bg: [-1.5, 0.6, -0.6], bd: [-1.5, 0.6, -0.6], jg: [0.45, 0.08, 0.7], jd: [-1.85, 0.06, 2.35] });
const TALON = P({ torse: -0.1, tete: [0, 0.35, 0], bg: [0.5, 1.0, -0.4], bd: [0.6, 1.0, -0.4], jg: [0.25, 0.1, 1.5], jd: [-1.5, 0.02, 0.03] });
const COLLE = P({ y: -0.4, torse: 0.62, tete: [0, -0.55, 0], bg: [-0.8, 0.55, -0.9], bd: [0.95, 0.6, -1.7], jg: [-1.1, 0.16, 1.85], jd: [-1.1, 0.16, 1.85] });
const PIQUE = P({ torse: 0.05, tete: [0.05, -0.85, 0], bg: [0.7, 0.45, -1.4], bd: [-2.75, 0, 0], jg: [0.3, 0.06, 0.4], jd: [0.05, 0.06, 0.85] });
/** Le devant du manteau : là où tombent les coups. */
export const COEUR: V3 = [0.1, 3.0, -2.78], VENTRE: V3 = [0.12, 2.2, -2.82], HAUT_T: V3 = [0.1, 3.45, -2.74];
const fE = (x = 0): V3 => nor([x, -0.08, -1]), hE = (k = 0.35, x = 0): V3 => nor([x, 1, -k]);
export type Coup = { i: number; t: number; p: V3; s: 0 | 1 };
/** Les trois séries : (début, fin, coups par seconde, graine). Un poing, puis l'autre. */
const SERIES = (t: DuelM): Array<[number, number, number, number]> => [[t.a0, t.a1, 9.6, 0], [t.b0, t.b1, 10, 40], [t.c0, t.c1, 12, 90]];
export function coups(d: Donnees, T: number, n?: number): Coup[] { const t = D(d), R: Coup[] = []; SERIES(t).forEach(([a, b, c, g], s) => { if (n !== undefined && s !== n) return; const m = Math.floor((Math.min(T, b) - a) * c); for (let i = 0; i <= m; i++) R.push({ i: g + i, t: a + i / c, p: [0.1 + 0.8 * (alea(g + i * 5) - 0.5), 2.35 + 1.35 * alea(g + i * 3), -2.76 - 0.1 * Math.abs(alea(g + i * 5) - 0.5)], s: (i % 2) as 0 | 1 }); }); return R; }
/** Ses places autour de lui pendant la troisième série : il est partout à la fois. */
export const PLACES: Array<[V3, V3]> = [[[-1.35, 2.35, -1.95], [0.75, -0.05, -0.66]], [[1.5, 2.5, -2.0], [-0.78, -0.05, -0.62]], [[-0.1, 3.3, -1.45], [0.05, -0.35, -1]], [[-1.15, 1.75, -1.75], [0.66, 0.15, -0.75]], [[1.25, 1.95, -1.75], [-0.66, 0.1, -0.75]], [[0.1, 2.3, -1.6], [0, 0, -1]]];
const PLAF: V3 = [0.1, HAUT - 0.02 - (HANCHE - 0.4) * E, -1.35], SOL1: V3 = [0.14, 0, -1.62], fPl: V3 = nor([0, 0, -1]);
/** Ses poings suivent la série : l'un frappe, l'autre revient. */
function rafale(d: Donnees, T: number, s: { M: ReturnType<typeof vole>["M"]; pose: Pose }): void {
  const I = s.M.clone().invert(); for (const [n, [a, b, c]] of SERIES(D(d)).entries()) { if (T < a - 0.06 || T > b + 0.1) continue; for (const q of coups(d, b, n)) { const u = (T - q.t) * c, w = u < -0.55 || u > 1 ? 0 : u < 0 ? (u + 0.55) / 0.55 : 1 - u; if (w <= 0.02) continue; const g = q.s ? "bg" : "bd", m = brasVers(squelette([0, 0, 0], 0, s.pose, E), q.s ? "g" : "d", pt(I, q.p)).m, o = s.pose[g] as number[]; s.pose = { ...s.pose, [g]: [mel(o[0], m[0], w), mel(o[1] ?? 0, m[1] ?? 0, w), mel(o[2] ?? 0, m[2] ?? 0, w)] }; } }
}
function elioC(d: Donnees, T0: number): Corps {
  const t = D(d), T = U(d, T0), crie = F("plisse", "colere", "force"), dur = F("normal", "colere", "force"), S0: V3 = [ELIO_0[0] + 0.22, 0, ELIO_0[2] - 0.3];
  if (T < t.appel) { // « Une seconde. » : d'un revers, il pousse la table et le petit ; puis il se ramasse
    const ryT = Math.atan2(TABLE.c[0] - S0[0], TABLE.c[2] - S0[2]), ry0 = Math.atan2(DEDANS[0] - S0[0], DEDANS[2] - S0[2]), pi = (o: number) => ({ g: add(S0, [0.42, 0, 0.2 + o]), d: add(S0, [-0.4, 0, -0.1 - o]) });
    const C: Cle[] = [{ t: t.a - 1, p: S0, ry: ry0, q: P({ ...garde(T0), y: -0.1 }), pieds: pi(0) }, { t: t.pousse - 0.28, p: S0, ry: ry0 - 0.3, q: P({ y: -0.16, torse: 0.2, tete: [-0.5, -0.05, 0], bg: [-1.0, 0.2, -1.6], bd: [-0.9, -0.5, -1.7] }), pieds: pi(0) }, { t: t.pousse, p: S0, ry: ryT - 0.35, q: P({ y: -0.24, torse: 0.26, tete: [0.2, -0.12, 0], bg: [0.4, 0.4, -1.4], bd: [-1.45, 0.75, -0.08] }), pieds: pi(0.06), e: "sec" }, { t: t.pousse + 0.34, p: S0, ry: ryT - 0.45, q: P({ y: -0.22, torse: 0.22, tete: [0, -0.1, 0], bg: [0.35, 0.4, -1.3], bd: [-1.4, 0.95, -0.05] }), pieds: pi(0.06) }, { t: t.appel - 0.1, p: S0, ry: ry0, q: APPEL, pieds: pi(0.1), e: "arrive" }, { t: t.appel, p: S0, ry: ry0, q: { ...APPEL, y: -0.5 }, pieds: pi(0.1) }];
    const s = joue(T, C, E); return { p: s.p, ry: s.ry, pose: s.pose, face: T < t.pousse - 0.2 ? FACE.decide : crie, vent: T > t.pousse - 0.05 && T < t.pousse + 0.5 ? [1.6, 0.4, 0.3] : [0.05, 0, 0.12], etat: { touche: ["nino"], glisse: true } };
  }
  if (T < t.deux - 1.2) {
    const V1: V3 = [-0.62, 3.0, -1.02], H1 = depuis(COEUR, hE(0.45), fE(0.05), DROIT, E, "mainD"), A: V3 = [0.12, 2.35, -1.62], hC: V3 = [0.1, 1, -0.25], CC: V3 = add(HAUT_T, [-0.28, -0.52, 0.72]), B: V3 = [0.02, 2.55, -1.58], KG: V3 = add(VENTRE, [-0.14, -0.05, 0.86]), hT = nor([0.05, 0.62, 0.78]), fT = nor([0, 0.78, -0.62]), KT = depuis(COEUR, hT, fT, TALON, E, "piedD"), hQ = nor([0, -0.84, -0.5]), fQ = nor([0, 0.5, -0.84]), KQ = depuis(HAUT_T, hQ, fQ, PIQUE, E, "mainD");
    const pl = (n: number): Pick<Air, "p" | "h" | "f"> => ({ p: PLACES[n][0], h: nor([PLACES[n][1][0] * 0.3, 1, PLACES[n][1][2] * 0.3]), f: PLACES[n][1] }), dc = (t.c1 - t.c0) / PLACES.length;
    const C: Air[] = [{ t: t.appel, p: add(S0, Y, (HANCHE - 0.5) * E), h: [0.1, 1, -0.2], f: [0.55, 0, -0.75], q: { ...APPEL, y: 0 } }, { t: t.carton - 0.02, p: V1, h: [-0.12, 1, 0.16], f: [0.42, -0.02, -0.9], q: VOL, e: "arrive", arc: [0, 0.55, 0] }, { t: t.reprise, p: add(V1, [0.03, 0.03, -0.03]), h: [-0.1, 1, 0.12], f: [0.4, -0.02, -0.9], q: VOL }, { t: t.h1, p: H1, h: hE(0.45), f: fE(0.05), q: DROIT, e: "part" }, { t: t.h1 + 0.22, p: add(H1, [0, 0.03, -0.04]), h: hE(0.45), f: fE(0.05), q: DROIT },
      { t: t.a0 - 0.05, p: A, h: hC, f: fE(0.05), q: BOXE, e: "arrive" }, { t: t.a1, p: add(A, [-0.05, 0.25, 0.02]), h: hC, f: fE(0.03), q: BOXE }, { t: t.coude - 0.2, p: add(CC, [-0.35, -0.1, 0.5]), h: hE(0.0, -0.1), f: nor([-0.7, 0, -0.7]), q: { ...COUDE, bd: [0.4, 0.7, -2.3] }, e: "arrive" }, { t: t.coude, p: CC, h: hE(0.3), f: fE(0.1), q: COUDE, e: "part" }, { t: t.coude + 0.4, p: add(CC, [0, 0.05, 0.05]), h: hE(0.3), f: fE(0.1), q: COUDE },
      { t: t.b0 - 0.05, p: B, h: hC, f: fE(0.02), q: BOXE, e: "arrive" }, { t: t.b1, p: add(B, [0.05, 0.15, 0]), h: hC, f: fE(0.02), q: BOXE }, { t: t.genou - 0.22, p: add(KG, [-0.1, -0.7, 0.75]), h: hE(0.4), f: fE(), q: { ...GENOU, torse: 0.4, jd: [0.35, 0.06, 1.6] }, e: "arrive" }, { t: t.genou, p: KG, h: hE(-0.12), f: fE(), q: GENOU, e: "part" }, { t: t.genou + 0.28, p: add(KG, [0, 0.1, 0.06]), h: hE(-0.12), f: fE(), q: GENOU },
      ...PLACES.flatMap((_, n): Air[] => [{ t: t.c0 + n * dc + (n ? 0.055 : -0.03), ...pl(n), q: BOXE, e: "lin" }, { t: t.c0 + (n + 1) * dc - 0.02, ...pl(n), q: BOXE }]),
      { t: t.pied - 0.5, p: [0.2, 2.2, -0.75], h: Y, f: fE(), q: P({ torse: 0.25, bg: [-0.6, 0.9, -0.8], bd: [-0.6, 0.9, -0.8], jg: [-0.6, 0.1, 1.5], jd: [-0.9, 0.1, 1.9] }), e: "arrive" }, { t: t.pied, p: KT, h: hT, f: fT, q: TALON, e: "part" }, { t: t.pied + 0.28, p: KT, h: hT, f: fT, q: TALON }, { t: t.pied + 0.72, p: [0.12, 4.4, -0.9], h: nor([0, 0.1, 1]), f: nor([0, 1, -0.1]), q: P({ torse: 0.7, tete: [0, -0.2, 0], bg: [-0.8, 0.3, -1.6], bd: [-0.8, 0.3, -1.6], jg: [-1.7, 0.1, 2.1], jd: [-1.7, 0.1, 2.1] }), e: "arrive" },
      { t: t.colle, p: PLAF, h: [0, -1, 0], f: fPl, q: COLLE, e: "part" }, { t: t.colle + 0.12, p: add(PLAF, Y, 0.12), h: [0, -1, 0], f: fPl, q: { ...COLLE, y: -0.5 }, e: "sec" }, { t: t.saute - 0.5, p: add(PLAF, Y, 0.1), h: [0, -1, 0.02], f: fPl, q: { ...COLLE, y: -0.48, torse: 0.72, bd: [1.2, 0.7, -1.85] } }, { t: t.saute, p: add(PLAF, Y, 0.14), h: [0, -1, 0], f: fPl, q: { ...COLLE, y: -0.52, torse: 0.78, bd: [1.35, 0.72, -1.9] } }, { t: t.grand, p: KQ, h: hQ, f: fQ, q: PIQUE, e: "part" }, { t: t.poussiere + 3, p: KQ, h: hQ, f: fQ, q: PIQUE }];
    const s = vole(T, C, E); const bo = (T > t.a0 && T < t.a1) || (T > t.b0 && T < t.b1) || (T > t.c0 && T < t.c1); if (bo) rafale(d, T, s);
    const sp = T > t.pied - 0.46 && T < t.pied ? -2 * PI * (1 - av(T, t.pied - 0.46, t.pied, "part")) : 0; if (sp) s.M.premultiply(depl(depl(null, s.p, [0, sp, 0]), [-s.p[0], -s.p[1], -s.p[2]]));
    const tb = T > t.charge ? 0.008 + 0.03 * k01(T, t.charge, t.saute) : 0; if (tb && T < t.saute) s.M.premultiply(depl(null, [tb * Math.sin(T0 * 71), 0.4 * tb * Math.sin(T0 * 57), tb * Math.sin(T0 * 63)]));
    const vite = (T > t.reprise + 0.05 && T < t.h1 - 0.02) || (T > t.saute + 0.03 && T < t.grand - 0.02), ch = k01(T, t.charge, t.saute);
    return { ...s, face: T > t.pied + 0.3 && T < t.colle ? dur : T > t.charge && T < t.saute ? F(ch > 0.85 ? "plisse" : "normal", "colere", "force") : crie, vent: T < t.carton ? [-1.2, -0.8, 1.2] : T < t.h1 ? [-0.8, 0.2, 1.8] : bo ? [0.3 * Math.sin(T0 * 23), 0.5, 1.4] : T > t.colle && T < t.saute ? [0.2 * Math.sin(T0 * 9), -1.4 - 0.9 * ch, 0.1] : [0.2, 0.7, 1.2], charge: T > t.charge ? 0.4 + 0.6 * ch : 0.35, et: vite ? [T > t.saute ? [0, -0.85, -0.5] : [0.4, 0, -1], 1.35] : undefined, sol: T > t.colle - 0.1 && T < t.saute ? -400 : undefined, etat: { enLair: true, touche: ["n99"], saisit: ["plafond", "poutre"] } };
  }
  if (T0 < t.meche) { // « Le mec a pas bougé. » : debout, le poing encore contre le manteau, il ne comprend pas
    const so = 0.02 * Math.sin(T0 * 7), leve = k01(T0, t.bouge - 0.25, t.bouge + 0.35); let q = plante(SOL1, NORD + 0.05, E, P({ y: -0.16, torse: 0.34 - 0.12 * leve + so, tete: [0, -0.3, 0], bg: [0.15, 0.3, -0.6] }), 0.36); q = saisir(SOL1, NORD + 0.05, E, q, { d: VENTRE }, 1); q.tete = vise(SOL1, NORD + 0.05, E, q, [0.05, mel(2.6, 4.3, leve), -3.2], 0.95);
    return { p: SOL1, ry: NORD + 0.05, pose: q, face: leve > 0.4 ? F("grand", "inquiet", "o") : F("plisse", "colere", "force"), vent: [0.05, 0, 0.2], etat: { touche: ["n99"], glisse: true } };
  }
  // il recommence, plus lent, plus désespéré ; le quatrième coup n'arrive pas
  const ry = Math.atan2(DEDANS[0] - ELIO_1[0], DEDANS[2] - ELIO_1[2]), dv = nor(sub(DEDANS, ELIO_1)), lat: V3 = [dv[2], 0, -dv[0]], but = add(add(ELIO_1, dv, 1.36), Y, 2.45), vis = T < t.encore + 0.2 ? 4.2 : 3.6;
  const f = [[t.r1, 0], [t.r2, 1], [t.r3, 0]] as const, av1 = (x: number, m: number) => fen(T, x - 0.2, x, x + 0.1, x + m), pD = Math.max(av1(t.r1, 0.42), av1(t.r3, 0.4)), pG = av1(t.r2, 0.44), arme = fen(T, t.r3 + 0.2, t.prend - 0.24, t.prend - 0.2, t.prend - 0.02), der = av(T, t.prend - 0.18, t.prend, "part"), las = k01(T, t.encore, t.r3); void f;
  const El = add(ELIO_1, recul(d, T0));
  let q: Pose = plante(El, ry, E, P({ y: -0.12 - 0.05 * las, torse: 0.2 + 0.14 * las + 0.16 * Math.max(pD, pG, der) - 0.12 * arme, bg: [-0.85 + 0.2 * las, 0.22, -1.5], bd: [mel(-0.8 + 0.2 * las, 0.85, arme), mel(0.22, 0.45, arme), -1.5] }), 0.34);
  if (pD > 0) q = saisir(El, ry, E, q, { d: add(but, lat, 0.12) }, pD); if (pG > 0) q = saisir(El, ry, E, q, { g: add(add(but, lat, -0.14), Y, -0.2) }, pG); if (der > 0) q = saisir(El, ry, E, q, { d: add(IMPACT1, monte(d, T)) }, der);
  q.tete = vise(El, ry, E, q, T > t.tient ? [DEDANS[0], 4.0, DEDANS[2]] : [DEDANS[0], vis, DEDANS[2]], 0.92); const tr = T > t.prend ? 0.012 : 0, p: V3 = [El[0] + tr * Math.sin(T0 * 43), 0, El[2] + tr * Math.sin(T0 * 37)];
  return { p, ry, pose: q, face: T > t.prend + 0.12 ? F("grand", "inquiet", "o") : T > t.encore + 0.3 ? F("plisse", "triste", "force", [0, 0], [], 1) : F("grand", "inquiet", "ferme"), vent: [0.1, 0, 0.1], etat: { touche: ["n99"], glisse: true } };
}
/** Le gros plan d'Elio pendant la deuxième série : on ne voit que lui, le monde file derrière. */
export const seul = (d: Donnees, T: number): boolean => { const t = D(d); return T >= t.b0 - 0.02 && T < t.a + 8.55; };

// ------------------------------------------------------------------ Les deux acteurs
/** Les trois mèches de Cendre : une seule bouge (`m`), celle du milieu. */
export const meches = (m: number) => (L: ListeO, sq: ActeurM["sq"]): void => { for (let i = 0; i < 3; i++) { const k = i === 1 ? m : 0; bx(L, [-0.16 + 0.12 * i + 0.1 * k, 0.84 - 0.03 * i, 0.47], [0.1, 0.3, 0.05], i % 2 ? "#D8D6D2" : "#C4C2BE", "mat", [0.1 + 0.3 * Math.abs(k), 0, -0.25 + 0.8 * k], sq.tete, undefined, false); } };
function acteurDe(nom: "elio" | "n99", c: Corps): ActeurM {
  let a = perso(nom, c.M ? [0, 0, 0] : c.p!, c.M ? 0 : c.ry!, c.pose, c.face, { etat: c.etat, habit: { vent: c.vent ?? [0.05, 0, 0.15], charge: c.charge ?? 0, sol: c.M ? -400 : 0 }, ...(nom === "n99" ? { plus: meches(c.meche ?? 0) } : {}) });
  if (c.M) a = bouge(a, c.M); if (c.et) a = etire(a, c.et[0], c.et[1]); return a;
}
export const elioD = (d: Donnees, T: number): ActeurM => acteurDe("elio", elioC(d, T));
export const cendreD = (d: Donnees, T: number): ActeurM => acteurDe("n99", cendre(d, T));
export function duel(d: Donnees, T: number): { elio: ActeurM; n99: ActeurM | undefined } | null { return enDuel(d, T) ? { elio: elioD(d, T), n99: seul(d, T) ? undefined : cendreD(d, T) } : null; }
/** Après « Trois » : deux doigts tiennent encore le poignet, jusqu'à ce que la main se referme sur la bille. */
export const tientPoignet = (d: Donnees, T: number): number => { const t = D(d); return v2(d) && T >= t.fin - 0.01 ? 1 - k01(T, t.referme + 0.1, t.referme + 0.9) : 0; };
export { entre };
