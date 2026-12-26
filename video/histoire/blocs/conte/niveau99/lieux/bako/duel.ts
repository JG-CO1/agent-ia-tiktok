/**
 * NIVEAU 99 (version 2) — LE COMBAT CONTRE BAKO : qui joue, où, comment (docs/NIVEAU-99-COMBATS.md, partie 4, C). PUR.
 * `duel(d, T)` rend Nino et Bako pendant les coups, ou null : alors le jeu de la version 1 (jeu.ts) reprend. Tout est posé sur les mots (`D(d)`), le décor cassé est dans `duel-decor.ts`, les caméras dans `duel-plans.ts`.
 * Repère : x vers la droite (le vide), z vers la caméra. Nino recule vers −x (le mur de gauche), puis vers +z (le bord de devant).
 */
import * as THREE from "three";
import type { ActeurM } from "../../../atelier/persos";
import { PI, borne, fen, k01, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { corpsDe } from "../../../physique/corps";
import { mainDe, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { Q, add, arrets, av, bouge, cro, entre, etire, joue, nor, sprint, sub, tourne, type Arret, type Cle, type Pieds } from "../../combat";
import { ECH, F, FACE, dit, perso, r, type Donnees, type Face } from "../../commun";
import { K, deb, parle } from "./coupe";

export const EB2 = ECH.bako, EN2 = ECH.nino;
const EST = PI / 2, OUEST = -PI / 2;
type XZ = [number, number];
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Les lieux du combat
export const N0: V3 = [-1.2, 0, 0.5], B0: V3 = [2.6, 0, -0.2];
/** Les deux piliers traversés, et le mur de gauche où il s'enfonce. */
export const P1: V3 = [-4.4, 0, 0.84], P2: V3 = [-7.4, 0, 1.17], RP = 0.46, MUR: V3 = [-10.5, 2.0, 1.5];
/** Le poing dans le mur du fond ; l'étai et sa poutre ; la corde ; le bord. */
export const TROU: V3 = [0.6, 4.35, -6.5], ETAI = { bas: [-2.4, 0, -1.9] as V3, haut: [-2.6, 10.0, 0.4] as V3 }, POUTRE = { y: 10.32, z: 0.4, x0: -9, x1: 6.4 };
export const PIVOT: V3 = [5.2, 10.1, 0.4], CORDE = 6.1, BORD_N: V3 = [-1.9, 0, 5.02], FANTOME: V3 = [-3.15, 0, 4.55];
const B1: V3 = [1.25, 0, 0.1], B2: V3 = [0.5, 0, -3.6], B3: V3 = [-0.9, 0, 0.35], B4: V3 = [-1.75, 0, -0.55], B5: V3 = [-6.2, 0, -0.9], N5: V3 = [-0.05, 0, -0.1];

// ------------------------------------------------------------------ Les instants
function instants(d: Donnees) {
  const k = K(d), a = r(d, "bcoup1"), b = r(d, "breleve"), c = r(d, "bcoup2"), v = r(d, "bvasy"), t = r(d, "btape2");
  return {
    linteau: k.linteau, clash: k.linteau + 1.15, reprise: k.linteau + 2.13, neuf: k.neuf, cendre: r(d, "bneuf") + 3.15,
    rire: k.neuf + 4.55, elan: a - 1.5, coup1: a + 0.6, p1: a + 1.16, p2: a + 1.44, mur: a + 1.74,
    tombe: b - 1.42, genoux: b - 1.05, tousse: b - 0.7, leve: b - 0.05, court: b + 0.68, surmur: b + 1.4, poing: b + 2.3, glisse0: b + 2.52, glisse1: b + 2.98, ventre: b + 3.7, rit: b + 4.6,
    saisi: b + 5.52, tourne: b + 5.8, jette: b + 6.55, corde: b + 6.98, haut: b + 7.62, pieds: b + 8.6, etai: b + 9.22, pose: b + 9.45, tete: b + 9.75, rafale0: b + 10.3, rafale1: b + 11.85,
    coup2: c + 0.72, bord: c + 1.95, frere: k.frere, regarde: k.regarde,
    vasy: v, crie: r(d, "bfort") + 0.55, charge: v + 2.15, court2: v + 3.95, saute: v + 5.05, plane: v + 5.45, tombe2: t + 0.5, etoile: t + 0.7, /** le pan de tour part */ tour: t + 1.45,
  };
}
export type Duel = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Duel>();
export function D(d: Donnees): Duel { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
/** Les arrêts sur l'impact. Tout ce qui bouge pendant les coups lit `U(d, T)`, pas T. */
export const ARRETS = (d: Donnees): Arret[] => { const t = D(d); return [[t.coup1, 0.17, 0.2], [t.p1, 0.05, 0.12], [t.p2, 0.05, 0.12], [t.mur, 0.07, 0.2], [t.ventre, 0.12, 0.3], [t.pieds, 0.13, 0.24], [t.coup2, 0.15, 0.24]]; };
export const U = (d: Donnees, T: number): number => arrets(T, ARRETS(d));
/** Deux images de silhouettes, aux quatre plus gros chocs seulement. */
export function flash(d: Donnees, T: number): number { const t = D(d); for (const [i, x] of [t.coup1, t.pieds, t.coup2, t.etoile].entries()) if (T > x - 0.001 && T < x + 0.066) return i + 1; return 0; }
/** Pendant la voix du frère, tout est presque arrêté. */
export function lent2(d: Donnees, T: number): number { const t = D(d), a = t.bord + 0.25, b = t.regarde + 0.1; return T < a ? T : T < b ? a + 0.3 * (1 - Math.exp(-(T - a) / 0.25)) + 0.06 * (T - a) : a + 0.3 + 0.06 * (b - a) + (T - b); }
/** Le combat est à l'image : de l'entrée sous l'arche à « Regarde ce qu'il a perdu », puis de la charge à l'étoile. */
export const enDuel = (d: Donnees, T: number): boolean => { const t = D(d); return (T > t.linteau - 2.2 && T < deb(d, "COM-1")) || (T > t.vasy - 0.215 && T < t.etoile + 1.27); };

// ------------------------------------------------------------------ Aides
export type Corps2 = { p: V3; ry: number; pose: Pose; face: Face; rx?: number; tour?: V3; vent?: V3; charge?: number; ouv?: 0 | 1 | 2; posture?: ActeurM["posture"]; etat?: ActeurM["etat"]; /** pose tout le corps d'un bloc */ M?: M4; /** étirement : direction, force */ et?: [V3, number] };
const w = (p: V3, ry: number, e: number, x: number, z: number, h = 0): V3 => [p[0] + (Math.cos(ry) * x + Math.sin(ry) * z) * e, p[1] + h * e, p[2] + (-Math.sin(ry) * x + Math.cos(ry) * z) * e];
type A2 = [number, number, number?];
/** Pieds plantés dans le repère du corps : gauche [x, z, hauteur], droit. */
const pds = (p: V3, ry: number, e: number, g: A2, dr: A2, tg = 0, td = 0): Pieds => ({ g: w(p, ry, e, ...g), d: w(p, ry, e, ...dr), tg, td });
/** Le point le plus bas du corps est posé à `sol`. */
export function posé(p: V3, ry: number, e: number, pose: Pose, sol = 0, rx = 0): Pose { const c = corpsDe(squelette(p, ry, pose, e, rx)); let m = 1e9; for (const b of Object.values(c)) { let y = b.c[1]; for (let i = 0; i < 3; i++) y -= Math.abs(b.ax[i][1]) * b.h[i]; m = Math.min(m, y); } return { ...pose, y: (pose.y ?? 0) + (sol - m) / e }; }
/** Le corps suspendu par un point : `quoi` = « capuche » ou « mains » ; `haut` = de ses pieds vers sa tête ; `devant` = là où il regarde. */
function suspendu(point: V3, haut: V3, devant: V3, pose: Pose, quoi: "capuche" | "mains"): M4 {
  const s = squelette([0, 0, 0], 0, pose, EN2), h = quoi === "capuche" ? pt(s.torse, [0, 0.98, -0.3]) : entre(pt(mainDe(s, "g"), [0, 0, 0]), pt(mainDe(s, "d"), [0, 0, 0]), 0.5);
  const Y = nor(haut), X = nor(cro(Y, devant)), Z = cro(X, Y); return new THREE.Matrix4().set(X[0], Y[0], Z[0], point[0], X[1], Y[1], Z[1], point[1], X[2], Y[2], Z[2], point[2], 0, 0, 0, 1).multiply(tr(null, [-h[0], -h[1], -h[2]]));
}
/** L'axe du corps de Nino pendant qu'il court sur le mur du fond : ses pieds sur la pierre, sa tête vers la salle. */
const surLeMur = (p: V3): M4 => tr(tr(null, p, [PI / 2, 0, 0]), [-p[0], -p[1], -p[2]]);
const oeil = (p: V3, ry: number, e: number, c: V3, f = 1) => regarde(p, ry, e, c, f);

// ------------------------------------------------------------------ Les poses de Nino
const GARDE: Pose = Q({ y: -0.17, torse: 0.2, tete: [-0.05, -0.18, 0], bg: [-1.35, 0.1, -0.8], bd: [-0.55, 0.34, -1.75] });
/** Plié en deux autour du poing. */
const PLIE: Pose = Q({ y: 0, torse: 0.95, tete: [0, 0.42, 0], bg: [-2.0, 0.42, -0.12], bd: [-1.85, 0.5, -0.2], jg: [-1.15, 0.14, 0.12], jd: [-0.95, 0.2, 0.25], pg: undefined, pd: undefined });
/** Écartelé dans la pierre. */
const DANS_MUR: Pose = Q({ torse: 0.02, tete: [0.1, -0.12, 0.08], bg: [0.1, 1.35, -0.5], bd: [0.05, 1.5, -0.9], jg: [-0.18, 0.42, 0.3], jd: [-0.3, 0.5, 0.62] });
const A_GENOUX: Pose = Q({ torse: 0.72, tete: [0, 0.35, 0], bg: [-1.35, 0.14, -0.1], bd: [-1.2, 0.2, -0.3], jg: [-0.18, 0.14, 1.72], jd: [-0.06, 0.14, 1.66], pg: undefined, pd: undefined });
const ACCROUPI: Pose = Q({ y: -0.46, torse: 0.62, tete: [0, -0.5, 0], bg: [-0.95, 0.2, -0.2], bd: [0.7, 0.55, -0.5] });
const PEND: Pose = Q({ torse: -0.05, tete: [0, 0.2, 0], bg: [-0.7, 0.5, -0.6], bd: [-0.5, 0.55, -0.8], jg: [-0.35, 0.1, 0.5], jd: [0.15, 0.1, 0.4] });
const A_LA_CORDE: Pose = Q({ torse: -0.05, tete: [0, -0.1, 0], bg: [-3.0, -0.12, -0.12], bd: [-2.95, -0.12, -0.2], jg: [-0.5, 0.05, 0.6], jd: [-0.15, 0.05, 0.75] });
/** Les deux pieds devant, les jambes tendues. */
const DEUX_PIEDS: Pose = Q({ torse: -0.12, tete: [0, 0.3, 0], bg: [0.9, 0.7, -0.5], bd: [0.9, 0.7, -0.5], jg: [-0.12, 0.05, 0.02], jd: [-0.12, 0.05, 0.02], pg: undefined, pd: undefined });
const GRIF: Face = F("plisse", "colere", "force"), CRI: Face = F("normal", "colere", "o"), MAL: Face = F("ferme", "inquiet", "o"), SONNE: Face = F("plisse", "inquiet", "pince");

/** Où est la corde (angle autour de son clou, 0 = droite, + vers le vide) et sa poignée. */
export function corde(d: Donnees, T: number): { a: number; p: V3 } {
  const t = D(d), u = U(d, T), a = u < t.corde ? 0.05 * Math.sin(T * 1.4) - 0.05 : u < t.haut ? -0.05 + 1.1 * Math.sin((PI / 2) * borne((u - t.corde) / (t.haut - t.corde))) : u < t.pieds - 0.16 ? 1.05 * Math.cos(2.42 * (u - t.haut)) : (() => { const v = u - t.pieds + 0.16, a0 = 1.05 * Math.cos(2.42 * (t.pieds - 0.16 - t.haut)); return a0 * Math.exp(-v / 2.2) * Math.cos(1.9 * v); })();
  return { a, p: [PIVOT[0] + CORDE * Math.sin(a), PIVOT[1] - CORDE * Math.cos(a), PIVOT[2]] };
}
/** Le chemin sur le mur du fond : [x, y] à l'avance `k`. */
export function murA(k: number): [number, number] { const P: XZ[] = [[-6.9, 2.0], [-4.7, 5.6], [-2.4, 6.95], [-0.6, 6.5], [0.55, 5.3]], s = borne(k) * 4, i = Math.min(3, Math.floor(s)), f = s - i, c = (j: number): XZ => P[Math.max(0, Math.min(4, j))], h = (a: number, b: number, e: number, g: number) => 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f ** 3); return [h(c(i - 1)[0], c(i)[0], c(i + 1)[0], c(i + 2)[0]), h(c(i - 1)[1], c(i)[1], c(i + 1)[1], c(i + 2)[1])]; }
const SORTIE: V3 = [-9.2, 0, 1.5], APPEL: V3 = [-8.35, 0, -2.9];
/** La main de Bako qui le tient par la capuche : elle descend, elle lève, elle tourne, elle lâche. */
export function poigne(d: Donnees, T: number): { p: V3; a: number } { const t = D(d), a = 2 * PI * av(T, t.tourne, t.jette, "part"), l = av(T, t.saisi, t.tourne), R = mel(1.45, 2.55, l), y = mel(1.62, 3.3, l); return { p: [B2[0] + R * Math.sin(a), y, B2[2] + 0.08 + R * Math.cos(a)], a }; }

function nino(d: Donnees, T0: number): Corps2 {
  const t = D(d), T = U(d, T0), e = EN2;
  if (T < t.coup1 - 0.001) { // il tient tête
    const b = bakoP(d, T0), h: V3 = [b[0], 4.3 - 1.0 * fen(T, t.neuf - 0.4, t.neuf + 0.1, t.neuf + 1.9, t.neuf + 2.4), b[2]], ry = melAngle(PI + 0.25, EST - 0.1, k01(T, t.linteau - 0.1, t.linteau + 0.5) * 0.35 + 0.65 * k01(T, t.reprise, t.neuf - 0.3)), sur = fen(T, t.linteau, t.linteau + 0.08, t.linteau + 0.2, t.linteau + 0.6) + fen(T, t.clash, t.clash + 0.06, t.clash + 0.12, t.clash + 0.5) * 0.7;
    const g = 0.55 * k01(T, t.reprise + 0.2, t.reprise + 0.7) * (1 - k01(T, t.neuf + 1.3, t.neuf + 1.9)), fier = k01(T, t.neuf + 1.9, t.neuf + 2.3) * (1 - k01(T, t.elan + 0.3, t.elan + 0.7)), bloc = k01(T, t.coup1 - 0.62, t.coup1 - 0.2), l = oeil(N0, ry, e, h);
    let q = mixP(respire(Q({ y: -0.03, torse: 0.02, tete: l, bg: [0.05, 0.2, -0.3], bd: [0.05, 0.2, -0.3] }), T, 2), { ...GARDE, tete: l }, Math.max(g, 0.7 * k01(T, t.elan + 0.2, t.elan + 0.8)));
    q = mixP(q, Q({ y: -0.02, torse: 0.06, tete: [l[0], l[1] - 0.06, 0], bg: [0.22, 0.42, -0.95], bd: [0.22, 0.42, -0.95] }), fier); q = mixP(q, Q({ y: -0.3, torse: 0.12, tete: [l[0], 0.1, 0], bg: [-1.45, -0.32, -1.7], bd: [-1.5, -0.3, -1.6] }), bloc); q = { ...q, y: (q.y ?? 0) - 0.14 * sur, torse: (q.torse ?? 0) - 0.18 * sur };
    return { p: N0, ry, pose: plante(N0, ry, e, q, 0.27), face: bloc > 0.4 ? F("grand", "inquiet", "pince") : sur > 0.3 ? FACE.etonne : fier > 0.4 ? FACE.decide : T > t.neuf - 0.5 && T < t.neuf + 1.8 ? F("normal", "haut", "ferme") : FACE.decide, ouv: dit(d, T0, 5, 60, 64), vent: [-0.25 - 0.5 * bloc, 0.05, 0.05] };
  }
  if (T < t.tombe) { // le coup, les deux piliers, le mur
    const C: Cle[] = [
      { t: t.coup1, p: [N0[0] + 0.02, 0.22, N0[2]], ry: EST, q: PLIE }, { t: t.p1, p: [P1[0] + 0.1, 0.7, P1[2]], ry: EST, q: { ...PLIE, torse: 0.8 }, tour: [0.15, 0, 0.75], e: "lin" }, { t: t.p2, p: [P2[0] + 0.1, 0.95, P2[2]], ry: EST, q: { ...PLIE, torse: 0.55, jg: [-0.8, 0.3, 0.3] }, tour: [0.5, 0.3, 1.15], e: "lin" },
      { t: t.mur, p: [MUR[0] + 0.34, 1.02, MUR[2]], ry: EST, q: { ...DANS_MUR, torse: 0.3, bg: [-1.2, 0.8, -0.2], bd: [-1.1, 0.9, -0.3], jg: [-1.0, 0.3, 0.2], jd: [-0.8, 0.4, 0.3] }, e: "lin" }, { t: t.mur + 0.1, p: [MUR[0] + 0.2, 1.02, MUR[2]], ry: EST, q: DANS_MUR, e: "sec" },
      { t: t.mur + 1.6, p: [MUR[0] + 0.21, 0.99, MUR[2]], ry: EST, q: { ...DANS_MUR, tete: [0.05, 0.32, 0.14], bg: [0.1, 1.1, -0.45] } }, { t: t.tombe, p: [MUR[0] + 0.26, 0.95, MUR[2]], ry: EST, q: { ...DANS_MUR, torse: 0.3, tete: [0, 0.45, 0.1], bg: [-0.2, 0.7, -0.3], bd: [-0.2, 0.7, -0.4], jg: [-0.1, 0.2, 0.3], jd: [-0.2, 0.2, 0.5] } },
    ], s = joue(T, C, e), vole = T < t.mur; return { ...s, face: T < t.mur + 0.3 ? MAL : T < t.mur + 1.5 ? F("ferme", "inquiet", "pince") : SONNE, vent: vole ? [1.5, 0.3, 0] : [0, -0.1, 0], et: vole && T > t.coup1 + 0.012 ? [[-1, 0.1, 0.08], 1 + 0.55 * fen(T, t.coup1 + 0.01, t.coup1 + 0.05, t.mur - 0.08, t.mur - 0.02)] : undefined, etat: { enLair: true, glisse: true, saisit: ["mur", "pilier"] } };
  }
  if (T < t.court) { // il se décolle, tombe à genoux, crache sa poussière, se relève
    const S = SORTIE, k0 = posé(S, EST, e, A_GENOUX), to = Math.sin(PI * borne((T - t.tousse) / 0.22)) + 0.7 * Math.sin(PI * borne((T - t.tousse - 0.3) / 0.2)), C: Cle[] = [
      { t: t.tombe, p: [MUR[0] + 0.26, 0.95, MUR[2]], ry: EST, q: { ...DANS_MUR, torse: 0.3, tete: [0, 0.45, 0.1], bg: [-0.2, 0.7, -0.3], bd: [-0.2, 0.7, -0.4], jg: [-0.1, 0.2, 0.3], jd: [-0.2, 0.2, 0.5] } }, { t: t.genoux, p: S, ry: EST, q: k0, e: "part" }, { t: t.genoux + 0.09, p: S, ry: EST, q: { ...k0, torse: 0.95, y: (k0.y ?? 0) }, e: "sec" }, { t: t.tousse, p: S, ry: EST, q: k0 }, { t: t.leve, p: S, ry: EST, q: { ...k0, tete: [0, 0.1, 0] } },
      { t: t.leve + 0.28, p: S, ry: EST, q: Q({ y: -0.42, torse: 0.6, tete: [0, -0.1, 0], bg: [-0.7, 0.2, -0.9], bd: [-0.5, 0.3, -0.7] }), pieds: pds(S, EST, e, [0.2, 0.42], [-0.22, -0.3], 0, 0.7) }, { t: t.leve + 0.6, p: S, ry: EST, q: { ...GARDE, tete: [0, -0.24, 0] }, pieds: pds(S, EST, e, [0.26, 0.42], [-0.28, -0.4], 0, 0.35) }, { t: t.court, p: S, ry: EST + 0.35, q: { ...GARDE, y: -0.34, torse: 0.55, tete: [0, -0.45, 0], bg: [0.7, 0.3, -1.0], bd: [-1.0, 0.2, -1.2] }, pieds: pds(S, EST, e, [0.26, 0.42], [-0.28, -0.4], 0, 0.6) },
    ], s = joue(T, C, e), g = k01(T, t.leve + 0.1, t.leve + 0.4); s.pose = { ...s.pose, torse: (s.pose.torse ?? 0) + 0.2 * to * (1 - g), tete: [0, (s.pose.tete?.[1] ?? 0) + 0.16 * to, 0] };
    return { ...s, face: to > 0.25 ? F("ferme", "colere", "o") : T > t.leve + 0.25 ? FACE.decide : T > t.leve - 0.3 ? F("normal", "colere", "force") : SONNE, posture: g < 0.5 ? "genoux" : "debout", vent: [0.1, 0, 0], etat: { glisse: true, saisit: ["sol", "mur", "gravat"] } };
  }
  if (T < t.surmur) { // il court, il saute, ses pieds sont sur le mur
    const ts = t.surmur - 0.24, l1 = Math.hypot(...sub(APPEL, SORTIE)), v = l1 / (ts - t.court), k = av(T, t.court, ts, "lin") ** 1.25, [mx, my] = murA(0), ry0 = vers(SORTIE, APPEL);
    if (T < ts) return { p: entre(SORTIE, APPEL, k), ry: ry0, pose: mixP(Q({ ...GARDE, y: -0.3 }), sprint(k * l1, e), k01(T, t.court, t.court + 0.12)), face: GRIF, vent: [-1.1, 0.35, 1.2], etat: { enLair: true, glisse: true } };
    const j = av(T, ts, t.surmur, "lin"), p: V3 = [mel(APPEL[0], mx, j), mel(0, my, j) + 0.5 * Math.sin(PI * j), mel(APPEL[2], -6.46, j)], q = mixP(sprint(l1, e), Q({ y: -0.3, torse: 0.4, tete: [0, -0.3, 0], bg: [-1.6, 0.6, -0.4], bd: [0.6, 0.7, -0.6], jg: [-1.2, 0.1, 1.3], jd: [-0.6, 0.1, 1.0] }), lisse(j)); void v;
    return { p, ry: melAngle(ry0, EST, lisse(j)), pose: q, face: GRIF, vent: [-0.5, 0.2, 1.0], M: tr(tr(null, p, [(PI / 2) * lisse(j), 0, 0]), [-p[0], -p[1], -p[2]]), etat: { enLair: true, saisit: ["mur"] } };
  }
  if (T < t.poing - 0.07) { // sur le mur du fond
    const D1 = t.poing - 0.07 - t.surmur, k = (T - t.surmur) / D1, [x, y] = murA(k), [x1, y1] = murA(Math.min(1, k + 0.03)), p: V3 = [x, y, -6.46], a = Math.atan2(y1 - y, Math.max(1e-3, x1 - x)); // il est debout sur le mur, il court vers la droite : on tourne autour de la normale (z)
    const M = tr(tr(null, p, [0, 0, a]), [-p[0], -p[1], -p[2]]).multiply(surLeMur(p)); return { p, ry: EST, pose: sprint(k * 10.6, e, { torse: 0.5 }), face: GRIF, vent: [-1.3, 0.1, 0.2], M, etat: { enLair: true, saisit: ["mur"], glisse: true } };
  }
  if (T < t.glisse0) { // le poing arrive : il plonge dessous
    const [x, y] = murA(1), j = av(T, t.poing - 0.07, t.glisse0, "lin"), p: V3 = [mel(x, B2[0] + 0.1, j), mel(y, 0, j ** 1.7), mel(-6.3, -5.55, j)];
    return { p, ry: melAngle(EST, 0, lisse(j)), pose: mixP(sprint(10.6, e, { torse: 0.5 }), Q({ y: -0.2, torse: 0.5, tete: [0, -0.3, 0], bg: [-2.4, 0.5, -0.2], bd: [-2.4, 0.5, -0.2], jg: [-1.0, 0.1, 1.2], jd: [-0.5, 0.1, 0.9] }), lisse(j * 1.6)), face: GRIF, vent: [0, 1.3, -0.2], M: tr(tr(null, p, [(PI / 2) * (1 - lisse(j * 1.4)), 0, 0]), [-p[0], -p[1], -p[2]]), etat: { enLair: true, saisit: ["mur"] } };
  }
  if (T < t.glisse1 + 0.001) { // entre les jambes, sur le dos
    const j = av(T, t.glisse0, t.glisse1, "lin"), p: V3 = [B2[0] + 0.1 * (1 - j), 0, mel(-5.55, -1.6, j ** 0.92)], q = posé(p, 0, e, Q({ torse: -0.95, tete: [0, 0.85, 0], bg: [0.6, 0.5, -0.3], bd: [-0.5, 0.4, -0.5], jg: [-1.55, 0.1, 0.05], jd: [-1.35, 0.12, 0.85], pg: undefined, pd: undefined }));
    return { p, ry: 0, pose: q, face: GRIF, vent: [0, 0.5, -1.2], posture: "assis", etat: { glisse: true, saisit: ["sol"], recule: true } };
  }
  if (T < t.saisi) { // il freine, il se retourne, il met toute sa force
    const A: V3 = [B2[0], 0, -1.5], H: V3 = [B2[0], 0.5, B2[2] + 1.42], cible: V3 = [B2[0] + 0.02, 2.12, B2[2] + 0.78], R: V3 = [B2[0], 0, B2[2] + 1.62], c0 = posé(A, 0, e, Q({ torse: -0.4, tete: [0, 0.4, 0], bg: [0.6, 0.6, -0.3], bd: [-0.5, 0.6, -0.5], jg: [-1.5, 0.1, 0.6], jd: [-1.4, 0.12, 1.2] }));
    const C: Cle[] = [
      { t: t.glisse1, p: A, ry: 0, q: c0 }, { t: t.glisse1 + 0.2, p: A, ry: PI * 0.85, q: ACCROUPI, pieds: pds(A, PI, e, [0.34, 0.4], [-0.34, -0.45], 0, 0.7) }, { t: t.ventre - 0.22, p: [A[0], 0, A[2] + 0.12], ry: PI - 0.5, q: { ...ACCROUPI, torse: 0.5, bg: [-1.2, 0.2, -0.5], bd: [1.25, 0.5, -1.5] }, pieds: pds(A, PI, e, [0.34, 0.4], [-0.34, -0.45], 0.2, 0.9) },
      { t: t.ventre, p: H, ry: PI + 0.35, q: Q({ torse: 0.42, tete: [0, -0.35, 0], bg: [0.9, 0.5, -0.9], bd: [-1.7, 0, 0], jg: [-0.5, 0.1, 1.0], jd: [0.55, 0.1, 0.55] }), mains: { d: cible }, e: "part" }, { t: t.ventre + 0.03, p: H, ry: PI + 0.35, q: Q({ torse: 0.42, tete: [0, -0.35, 0], bg: [0.9, 0.5, -0.9], bd: [-1.7, 0, 0], jg: [-0.5, 0.1, 1.0], jd: [0.55, 0.1, 0.55] }), mains: { d: cible } },
      { t: t.ventre + 0.34, p: R, ry: PI, q: { ...GARDE, y: -0.3, bd: [-1.5, 0.05, -0.1] }, mains: { d: [cible[0], 1.75, cible[2] + 0.05] }, pieds: pds(R, PI, e, [0.28, 0.3], [-0.28, -0.35], 0, 0.3), e: "part" }, { t: t.ventre + 0.8, p: R, ry: PI, q: Q({ y: -0.08, torse: 0.02, tete: [0, -0.5, 0], bd: [-1.15, 0.05, -0.5] }), pieds: pds(R, PI, e, [0.25, 0.12], [-0.25, -0.1]) },
      { t: t.rit + 0.25, p: R, ry: PI, q: Q({ y: -0.04, torse: -0.05, tete: [0, -0.55, 0], bg: [-0.95, -0.2, -1.5], bd: [-1.0, -0.15, -1.3] }), pieds: pds(R, PI, e, [0.25, 0.12], [-0.25, -0.1]) }, { t: t.saisi, p: R, ry: PI, q: Q({ y: -0.05, torse: -0.05, tete: [0, -0.5, 0], bg: [-0.9, -0.2, -1.5], bd: [-0.9, -0.15, -1.3] }), pieds: pds(R, PI, e, [0.25, 0.12], [-0.25, -0.1]) },
    ], s = joue(T, C, e), sec = fen(T, t.rit - 0.1, t.rit + 0.1, t.saisi - 0.5, t.saisi - 0.2); s.pose = { ...s.pose, bd: [(s.pose.bd[0] ?? 0) + 0.12 * Math.sin(T * 44) * sec, s.pose.bd[1] ?? 0, s.pose.bd[2] ?? 0] };
    return { ...s, face: T < t.ventre + 0.05 ? CRI : T < t.ventre + 0.55 ? GRIF : T < t.rit + 0.1 ? F("grand", "haut", "ferme") : F("plisse", "inquiet", "pince"), charge: fen(T, t.glisse1 + 0.2, t.ventre - 0.1, t.ventre + 0.05, t.ventre + 0.5), vent: T < t.ventre ? [0, 0.3, 1.0 * k01(T, t.ventre - 0.2, t.ventre)] : [0, -0.1, 0.4 * (1 - k01(T, t.ventre, t.ventre + 0.5))], etat: { glisse: true, touche: ["bako"], enLair: Math.abs(T - t.ventre) < 0.4 } };
  }
  if (T < t.jette) { // par la capuche
    const g = poigne(d, T), s = k01(T, t.tourne + 0.1, t.jette - 0.12), dir: V3 = [Math.sin(g.a), 0, Math.cos(g.a)], hautv: V3 = [-dir[0] * 1.6 * s, 1 - 0.55 * s, -dir[2] * 1.6 * s], dev: V3 = [mel(0, -dir[2], s), 0, mel(-1, dir[0], s)], gig = 0.35 * Math.sin(T * 22), q: Pose = { ...PEND, jg: [mel(-0.35 + gig, 0.15, s), 0.12, mel(0.5, 0.15, s)], jd: [mel(0.15 - gig, -0.1, s), 0.12, mel(0.4, 0.2, s)], bg: [mel(-1.9, -2.6, s), 0.5, -0.4], bd: [mel(-1.7, -2.5, s), 0.55, -0.5] };
    return { p: [0, 0, 0], ry: 0, pose: q, face: s > 0.5 ? F("ferme", "inquiet", "o") : F("grand", "inquiet", "o"), M: suspendu(g.p, hautv, dev, q, "capuche"), vent: [dir[0] * 0.8 * s - 1.4 * s * dir[2], 0.1, dir[2] * 0.8 * s + 1.4 * s * dir[0]], et: s > 0.4 ? [[dir[2], 0, -dir[0]], 1 + 0.25 * s] : undefined, etat: { enLair: true, touche: ["bako"] } };
  }
  if (T < t.pieds - 0.16) { // il vole, il attrape la corde, il passe au-dessus du vide, il revient
    const c = corde(d, T0), g0 = poigne(d, t.jette).p;
    if (T < t.corde) { const j = av(T, t.jette, t.corde, "lin"), p = entre(g0, c.p, j); p[1] += 0.55 * Math.sin(PI * j); const q = mixP(PEND, A_LA_CORDE, lisse(j * 1.3)); return { p: [0, 0, 0], ry: 0, pose: q, face: j < 0.5 ? F("grand", "inquiet", "o") : GRIF, M: suspendu(p, [mel(-1, 0.5, lisse(j)), mel(0.4, 1, lisse(j)), 0], [1, 0.2, 0], q, j < 0.4 ? "capuche" : "mains"), vent: [-1.5, 0.2, 0], et: [[1, 0.1, 0.2], 1 + 0.4 * (1 - j)], etat: { enLair: true } }; }
    const ret = k01(T, t.haut - 0.1, t.haut + 0.35), l: V3 = nor(sub(PIVOT, c.p)), dv = Math.sign(t.haut - T) || 1, q: Pose = { ...A_LA_CORDE, jg: [mel(0.35, -1.5, ret), 0.06, mel(0.7, 0.9 - 0.7 * k01(T, t.pieds - 0.5, t.pieds - 0.2), ret)], jd: [mel(0.1, -1.4, ret), 0.06, mel(0.9, 1.0 - 0.8 * k01(T, t.pieds - 0.5, t.pieds - 0.2), ret)], torse: mel(-0.1, -0.2, ret) };
    return { p: [0, 0, 0], ry: 0, pose: q, face: ret > 0.4 ? GRIF : F("grand", "haut", "force"), M: suspendu(c.p, l, ret < 0.5 ? [1, 0, 0] : [-1, 0, 0.01], q, "mains"), vent: [-0.9 * dv * Math.abs(Math.sin(2.4 * (T - t.haut)) + 0.1), 0.15, 0], etat: { enLair: true } };
  }
  if (T < t.rafale0 - 0.25) { // les deux pieds dans la mâchoire, salto, la main au sol
    const g = corde(d, t.pieds - 0.161 - 0).p, H: V3 = [B3[0] + 0.62, 4.18, B3[2]], S: V3 = [1.5, 0, 0.5];
    if (T < t.pieds + 0.02) { const j = av(T, t.pieds - 0.16, t.pieds, "lin"), l = 1.9 * e / 0.72, dirh: V3 = nor([mel(0.75, 1, j), mel(0.75, 0.28, j), 0]), pied: V3 = entre(add(g, dirh, -l - 0.4), H, j); const M = new THREE.Matrix4(), Y = dirh, Z: V3 = nor([Y[1] > 0 ? -Y[1] : 0, Y[0], 0]), X = cro(Y, Z); M.set(X[0], Y[0], Z[0], pied[0], X[1], Y[1], Z[1], pied[1], X[2], Y[2], Z[2], pied[2], 0, 0, 0, 1); return { p: [0, 0, 0], ry: 0, pose: DEUX_PIEDS, face: CRI, M, vent: [1.6, 0.4, 0], et: j < 1 ? [[-1, -0.3, 0], 1.35] : undefined, etat: { enLair: true, touche: ["bako"] } }; }
    const a = t.pieds + 0.02, b = t.pieds + 0.5, acc = Q({ y: -0.5, torse: 0.75, tete: [0, -0.62, 0], bg: [-1.05, 0.15, -0.05], bd: [0.8, 0.8, -0.2] }), C: Cle[] = [
      { t: a, p: [H[0] + 0.5, 3.5, H[2]], ry: OUEST, q: { ...DEUX_PIEDS, jg: [-0.9, 0.1, 1.3], jd: [-0.9, 0.1, 1.3] }, tour: [0, 0, -1.25] }, { t: a + 0.26, p: [0.75, 3.1, 0.42], ry: OUEST, q: Q({ torse: 0.7, tete: [0, 0.4, 0], bg: [-1.2, 0.2, -1.2], bd: [-1.2, 0.2, -1.2], jg: [-1.7, 0.1, 1.9], jd: [-1.7, 0.1, 1.9] }), tour: [0, 0, -4.1], e: "lin" }, { t: b, p: S, ry: OUEST, q: acc, tour: [0, 0, -2 * PI], pieds: pds(S, OUEST, e, [0.4, 0.42], [-0.4, -0.4], 0, 0.6), e: "part" },
      { t: b + 0.1, p: S, ry: OUEST, q: { ...acc, y: -0.6, torse: 0.95 }, tour: [0, 0, -2 * PI], pieds: pds(S, OUEST, e, [0.4, 0.42], [-0.4, -0.4], 0, 0.6), e: "sec" }, { t: t.tete, p: S, ry: OUEST, q: { ...acc, torse: 0.55 }, tour: [0, 0, -2 * PI], pieds: pds(S, OUEST, e, [0.4, 0.42], [-0.4, -0.4], 0, 0.6) }, { t: t.rafale0 - 0.25, p: S, ry: OUEST, q: { ...ACCROUPI, torse: 0.7 }, tour: [0, 0, -2 * PI], pieds: pds(S, OUEST, e, [0.34, 0.45], [-0.36, -0.5], 0, 0.8) },
    ]; const s = joue(T, C, e); if (T > b - 0.001) s.tour = [0, 0, 0]; return { ...s, face: T < b + 0.3 ? GRIF : T < t.tete + 0.25 ? F("grand", "haut", "ferme") : GRIF, vent: T < b ? [0.4, 0.9, 0] : [0.3 * (1 - k01(T, b, b + 0.5)), 0.05, 0.1], etat: { enLair: T < b, glisse: true, saisit: ["sol"] } };
  }
  if (T < t.coup2 - 0.001) { // la rafale, puis il lève la tête
    const S: V3 = [1.5, 0, 0.5], j = av(T, t.rafale0 - 0.25, t.rafale0, "part"), p = entre(S, N5, j), ry = vers(N5, B4), h = (T - t.rafale0) * 9.3, i = Math.floor(h), f = h - i, tape = T > t.rafale0 && T < t.rafale1, fin2 = k01(T, t.rafale1, t.rafale1 + 0.18);
    if (j < 1) return { p, ry, pose: mixP({ ...ACCROUPI, torse: 0.7 }, sprint(j * 1.7 + 0.4, e), lisse(j * 3)), face: CRI, vent: [1.4, 0.3, 0.3], et: [[-1, 0, -0.3], 1.25], etat: { enLair: true, glisse: true } };
    const C = coups(T, t.rafale0), x = tape ? lisse(f < 0.42 ? f / 0.42 : 1 - (f - 0.42) / 0.58) : 0; let q: Pose = Q({ y: -0.16 + 0.05 * Math.sin(h * PI), torse: 0.34, tete: [0, -0.4, 0], bg: [-0.6, 0.3, -1.7], bd: [-0.6, 0.3, -1.7] }); q = plante(p, ry + (i % 2 ? 0.28 : -0.28) * x, e, q, 0.3);
    if (tape) q = saisir(p, ry, e, q, i % 2 ? { d: C[0].p } : { g: C[0].p }, x); const hal = 0.05 * Math.sin((T - t.rafale1) * 12) * fin2; q = mixP(q, plante(p, ry, e, Q({ y: -0.12 + hal * 0.4, torse: 0.22 + hal, tete: [0, -0.55 + 0.9 * 0, 0], bg: [-0.3, 0.2, -0.7], bd: [-0.3, 0.2, -0.7] }), 0.27), fin2);
    const bl = k01(T, t.coup2 - 0.4, t.coup2 - 0.12); q = mixP(q, plante(p, ry, e, Q({ y: -0.24, torse: 0.1, tete: [0.5, -0.2, 0], bg: [-1.2, -0.3, -1.8], bd: [-0.9, 0.5, -1.7] }), 0.3), bl);
    return { p, ry, pose: q, face: tape ? CRI : bl > 0.3 ? F("grand", "inquiet", "pince") : fin2 > 0.5 ? F("normal", "inquiet", "o") : GRIF, vent: [0.35 * Math.sin(T * 9) * (tape ? 1 : 0) + 0.15, 0.1, 0.2], charge: tape ? 0.55 : 0, etat: { glisse: true, touche: ["bako"] } };
  }
  if (T < t.regarde + 6) { // « Il a retapé » : jusqu'au bord ; puis la voix
    const L = lent2(d, T), E = BORD_N, ryE = vers(E, B4), A: V3 = [-0.85, 0, 2.7], bas: Pose = Q({ y: -0.42, torse: 0.78, tete: [0, -0.25, 0], bg: [-1.15, 0.35, -0.05], bd: [0.55, 0.95, -0.3] }), q2 = { ...PLIE, torse: 0.4, roulis: 0.5, tete: [0.3, 0.3, 0.3] as [number, number, number] }, P = (p: V3, ry: number) => pds(p, ry, e, [0.42, 0.5], [-0.42, -0.38], 0, 0.5);
    const C: Cle[] = [{ t: t.coup2, p: add(N5, [0, 0.2, 0.06]), ry: vers(N5, B4) - 0.2, q: q2 }, { t: t.coup2 + 0.2, p: [-0.5, 0.95, 1.4], ry: -2.4, q: { ...q2, torse: 0.2, bg: [-0.6, 1.2, -0.3], bd: [0.2, 1.3, -0.3] }, tour: [-0.9, 0.6, 0.3], e: "lin" }, { t: t.coup2 + 0.42, p: A, ry: ryE, q: bas, tour: [0, 0, 0], pieds: P(A, ryE), e: "lin" }];
    if (T < t.coup2 + 0.42) { const s = joue(T, C, e); return { ...s, face: MAL, vent: [0.2, 0.3, -1.5], et: T > t.coup2 + 0.012 ? [[-0.25, 0.1, 1], 1 + 0.5 * (1 - av(T, t.coup2 + 0.2, t.coup2 + 0.42))] : undefined, etat: { enLair: true, glisse: true, touche: ["bako"] } }; }
    const g = 1 - (1 - av(T, t.coup2 + 0.42, t.bord, "lin")) ** 1.7, p = entre(A, E, g), re = k01(T, t.bord + 0.05, t.bord + 0.9), ec = k01(T, t.frere + 0.7, t.frere + 1.3), so = k01(T, t.regarde - 0.3, t.regarde + 0.3), res = 0.03 * Math.sin(L * 5);
    let q = joue(0, [{ t: 0, p, ry: ryE, q: bas, pieds: P(p, ryE) }], e).pose; const gen: Pose = joue(0, [{ t: 0, p, ry: ryE, q: Q({ y: -0.5, torse: 0.6 + res, tete: [0, 0.55 - 0.95 * ec, 0], bg: [-1.05, 0.3, -0.1], bd: [-0.35, 0.3, -0.9] }), pieds: P(p, ryE) }], e).pose, lev: Pose = joue(0, [{ t: 0, p, ry: ryE, q: Q({ y: -0.26, torse: 0.34, tete: [0, -0.3, 0], bg: [-0.7, 0.2, -0.9], bd: [0.2, 0.3, -0.9] }), pieds: P(p, ryE) }], e).pose;
    q = mixP(q, gen, re); q = mixP(q, lev, so); if (ec > 0 && so < 1) q = { ...q, tete: [-0.95 * ec * (1 - so), q.tete?.[1] ?? 0, 0] };
    return { p, ry: ryE, pose: q, face: g < 0.98 ? F("plisse", "colere", "force") : so > 0.4 ? F("normal", "haut", "ferme") : ec > 0.4 ? FACE.etonne : F("ferme", "inquiet", "force"), vent: g < 1 ? [0.1, 0.2, -1.3 * (1 - g) - 0.2] : [0.25, 0.1, 0.35 + 0.15 * Math.sin(L * 3)], etat: { glisse: true, recule: true, saisit: ["sol"] } };
  }
  return ninoEtoile(d, T0);
}
/** Les poings de la rafale : où tape le poing n° i (le ventre et les jambes d'un géant), et le dernier d'abord. */
export function coups(T: number, t0: number): Array<{ p: V3; t: number; i: number }> { const h = (T - t0) * 9.3, i0 = Math.floor(h), out: Array<{ p: V3; t: number; i: number }> = []; for (let i = i0; i >= 0 && i > i0 - 4; i--) out.push({ i, t: t0 + (i + 0.42) / 9.3, p: [B4[0] + 0.78, 1.5 + 0.75 * ((i * 0.618) % 1), B4[2] + 0.1 + 0.95 * (((i * 0.382) % 1) - 0.5)] }); return out; }
const ATT: V3 = [5.0, 0, 1.15], REF: V3 = [-0.55, 0, 1.55];
function ninoEtoile(d: Donnees, T: number): Corps2 {
  const t = D(d), e = EN2, tr1 = k01(T, t.charge, t.charge + 0.6), se = 0.035 * tr1 * Math.sin(T * 37), pr = k01(T, t.charge + 0.3, t.charge + 1.0), ry = OUEST - 0.12, b = bakoP(d, T), h = oeil(ATT, ry, e, [b[0], b[1] + 4, b[2]], 1);
  if (T < t.crie) { const cri = k01(T, t.vasy - 0.12, t.vasy + 0.1), so = Math.abs(Math.sin((T - t.vasy - 0.7) * 7)) * k01(T, t.vasy + 0.7, t.vasy + 0.9); return { p: ATT, ry, pose: plante(ATT, ry, e, Q({ y: -0.06 - 0.06 * so, torse: 0.18 * cri, tete: [0, -0.22 * cri, 0], bg: [mel(0.1, -0.6, cri) - 0.2 * so, mel(0.3, 1.0, cri), -0.5], bd: [mel(0.1, -0.6, cri) - 0.2 * so, mel(0.3, 1.0, cri), -0.5] }), 0.32), face: F("normal", "colere", "o"), ouv: parle(d, T, "bvasy", "bfort"), vent: [0.5, 0.1, 0.2] }; }
  const ta = t.etoile - 0.12, tb = t.etoile + 0.5;
  if (T < ta) { const q = mixP(Q({ y: -0.08, torse: 0.1, tete: h, bg: [-0.5, 0.6, -0.8], bd: [-0.5, 0.6, -0.8] }), Q({ y: -0.36 - 0.1 * k01(T, t.tombe2 - 0.3, ta), torse: 0.42, tete: [h[0], h[1] - 0.25, 0], bg: [0.5, 0.6, -0.7], bd: [-0.9, 0.4, -1.1] }), pr); return { p: [ATT[0], 0, ATT[2]], ry, pose: plante(ATT, ry, e, { ...q, y: (q.y ?? 0) + se }, 0.34), face: T > t.saute ? F("grand", "colere", "force") : FACE.decide, vent: [0.4 + 0.8 * k01(T, t.saute, t.etoile), 0.2 * tr1, 0.2], etat: { glisse: true } }; }
  const C: Cle[] = [{ t: ta, p: ATT, ry, q: ACCROUPI }, { t: ta + 0.14, p: [3.9, 1.7, 1.75], ry, q: Q({ torse: 0.3, tete: [0, -0.2, 0], bg: [-2.5, 0.5, -0.2], bd: [-2.4, 0.6, -0.2], jg: [0.4, 0.1, 0.7], jd: [0.1, 0.1, 1.1] }), tour: [0, 0, 0.5], e: "arrive" }, { t: ta + 0.38, p: [1.6, 3.0, 2.0], ry, q: Q({ torse: 0.75, tete: [0, 0.4, 0], bg: [-1.2, 0.2, -1.4], bd: [-1.2, 0.2, -1.4], jg: [-1.8, 0.1, 1.9], jd: [-1.7, 0.1, 1.9] }), tour: [0, 0, 3.6], e: "lin" }, { t: tb, p: REF, ry, q: { ...ACCROUPI, torse: 0.8, bg: [-1.1, 0.2, -0.1] }, tour: [0, 0, 2 * PI], pieds: pds(REF, ry, e, [0.4, 0.42], [-0.4, -0.4], 0, 0.6), e: "part" }, { t: tb + 0.3, p: REF, ry, q: { ...ACCROUPI, y: -0.55, torse: 0.7 }, tour: [0, 0, 2 * PI], pieds: pds(REF, ry, e, [0.4, 0.42], [-0.4, -0.4], 0, 0.6) }];
  const s = joue(T, C, e); if (T >= tb) s.tour = [0, 0, 0]; return { ...s, face: GRIF, vent: T < tb ? [1.2, 0.4, 0] : [0.5, 0.1, 0.3], et: T < ta + 0.2 ? [[-1, 0.7, 0.1], 1.25] : undefined, etat: { enLair: T < tb, glisse: true, saisit: ["sol"] } };
}

// ------------------------------------------------------------------ Bako
const RIRE = F("joie", "haut", "rire"), SOURIRE = F("joie", "doux", "sourire"), BEAT = F("normal", "haut", "sourire"), FORCE_B = F("plisse", "colere", "sourire");
const j1 = (d: Donnees) => trajet([[-2.4, -10.4], [-2.4, -6.2], [-2.2, -4.6]], D(d).linteau - 0.94, 3.2, { ry0: 0, ryFin: 0.2, arrivee: D(d).clash - 0.05 });
const j2 = (d: Donnees) => trajet([[-2.2, -4.6], [0.6, -2.2], [B0[0], B0[2]]], D(d).reprise, 3.7, { ry0: 0.2, ryFin: vers(B0, N0) });
const j3 = (d: Donnees) => trajet([[B1[0], B1[2]], [1.3, -1.8], [B2[0], B2[2] - 0.1]], D(d).leve - 0.5, 2.5, { ry0: OUEST, ryFin: PI });
const j4 = (d: Donnees) => trajet([[B2[0], B2[2]], [0.2, -1.6], [B3[0], B3[2]]], D(d).jette + 0.45, 2.7, { ry0: EST, ryFin: EST });
/** Ses pieds, pour que Nino le suive des yeux. */
export function bakoP(d: Donnees, T: number): V3 { const t = D(d); if (T < t.clash) return suit(j1(d), T, EB2).p; if (T < t.elan) return suit(j2(d), T, EB2).p; if (T < t.vasy - 1) return B1; return bakoEtoile(d, T).p; }
function bako(d: Donnees, T0: number): Corps2 | null {
  const t = D(d), T = U(d, T0), e = EB2, b0 = respire(Q({ bg: [0.04, 0.22, -0.3], bd: [0.04, 0.22, -0.3] }), T, 1);
  if (T < t.reprise) { // il entre sous l'arche, le linteau n'y résiste pas ; il cogne ses gantelets
    const q = suit(j1(d), T, e, () => 0, { amp: 0.95, haut: { bg: [0.15 + 0.4 * Math.sin(T * 4.6), 0.25, -0.4], bd: [0.15 - 0.4 * Math.sin(T * 4.6), 0.25, -0.4] } }), c = T - t.linteau, tape = c > 0 ? Math.exp(-c / 0.16) * Math.sin(Math.min(PI, c * 22)) : 0, ouvre = k01(T, t.clash - 0.42, t.clash - 0.14), ferme = av(T, t.clash - 0.13, t.clash, "part"), u = Math.min(T, t.clash + 0.04);
    let pose: Pose = { ...q.pose, torse: (q.pose.torse ?? 0) - 0.14 * tape, tete: [0, -0.5 * tape, 0] }; const p = q.p, ry = q.ry;
    if (ouvre > 0) { const large = plante(p, ry, e, Q({ y: -0.12, torse: -0.12, tete: [0, 0.05, 0], bg: [-0.75, 1.25, -0.75], bd: [-0.75, 1.25, -0.75] }), 0.42), cogne = plante(p, ry, e, Q({ y: -0.24, torse: 0.2, tete: [0, -0.12, 0], bg: [-0.92, -0.36, -0.92], bd: [-0.92, -0.36, -0.92] }), 0.46); pose = mixP(mixP(pose, large, ouvre), cogne, ferme); } void u;
    return { p, ry, pose, face: c > -0.02 && c < 0.22 ? F("ferme", "haut", "ferme") : ferme > 0.5 ? FORCE_B : BEAT, vent: [0, 0.1, 0.3 + 0.5 * ferme], etat: c > -0.1 && c < 0.5 ? { saisit: ["linteau", "mur"] } : undefined };
  }
  if (T < t.elan) { // il s'approche, il se penche : « 9 ? »
    const q = suit(j2(d), T, e, () => 0, { amp: 1.05, haut: { bg: [0.15 + 0.4 * Math.sin(T * 4.6), 0.3, -0.5], bd: [0.15 - 0.4 * Math.sin(T * 4.6), 0.3, -0.5] } }), pe = fen(T, t.neuf - 0.35, t.neuf + 0.1, t.neuf + 1.95, t.neuf + 2.45), ri = fen(T, t.rire, t.rire + 0.2, t.elan - 0.25, t.elan), ha = k01(T, t.neuf + 2.3, t.neuf + 2.7) * (1 - ri), l = oeil(q.p, q.ry, e, [N0[0], 1.4, N0[2]]);
    let pose: Pose = q.pose; if (pe > 0) pose = plante(q.p, q.ry, e, { ...pose, y: -0.32 * pe, torse: 0.66 * pe, tete: [l[0] * pe, mel(pose.tete?.[1] ?? 0, -0.2, pe) + 0.05 * Math.sin(T * 7) * pe, 0.12 * k01(T, t.neuf + 0.9, t.neuf + 1.2)], bg: mbk(pose.bg, [-0.55, 0.3, -0.55], pe), bd: mbk(pose.bd, [-2.12, 0.12, -1.72], pe) }, mel(0.23, 0.38, pe));
    if (ha > 0 || ri > 0) pose = mixP(pose, plante(q.p, q.ry, e, Q({ y: -0.05 * ri, torse: mel(0.12, -0.16 + 0.07 * Math.sin(T * 19), ri), tete: [l[0] * (1 - ri), mel(0.22, -0.34, ri), 0.08 * ri * Math.sin(T * 9)], bg: [-0.62, 0.4, -1.45], bd: [mel(0.25, -0.62, ri), 0.55, -1.5] }), 0.36), Math.max(ha, ri));
    return { p: q.p, ry: q.ry, pose, face: ri > 0.3 ? RIRE : T > t.cendre + 0.05 && T < t.rire ? F("grand", "haut", "o") : ha > 0.4 ? F("normal", "haut", "ferme") : T > t.neuf - 0.4 ? F("grand", "haut", "sourire", [0, 0.2]) : RIRE, ouv: parle(d, T0, "bneuf", "bfinenvoient") || (ri > 0.5 ? 1 : 0), vent: [0, 0.05, 0.25] };
  }
  if (T < t.leve - 0.5) { // l'élan, le coup, et il attend
    const r0 = vers(B0, N0), C: Cle[] = [
      { t: t.elan, p: B0, ry: r0, q: Q({ torse: 0.05 }), pieds: pds(B0, r0, e, [0.36, 0], [-0.36, 0]) }, { t: t.elan + 0.6, p: [2.75, 0, -0.2], ry: r0 - 0.75, q: Q({ y: -0.22, torse: -0.02, tete: [0.62, 0.12, 0], bg: [1.25, 0.6, -1.25], bd: [-1.35, 0.1, -0.5] }), pieds: pds(B0, r0, e, [0.44, -0.5], [-0.42, 0.42]) }, { t: t.coup1 - 0.26, p: [2.95, 0, -0.2], ry: r0 - 1.0, q: Q({ y: -0.36, torse: -0.14, tete: [0.85, 0.2, 0], bg: [1.75, 0.55, -1.5], bd: [-1.5, 0.05, -0.35] }), pieds: { ...pds(B0, r0, e, [0.44, -0.5], [-0.42, 0.55, 0.42]), td: -0.3 } },
      { t: t.coup1 - 0.09, p: [2.1, 0, -0.05], ry: r0 - 0.25, q: Q({ y: -0.3, torse: 0.3, tete: [0.2, 0.1, 0], bg: [0.9, 0.5, -1.2], bd: [-0.8, 0.4, -0.9] }), pieds: pds(B1, r0, e, [0.5, -0.95], [-0.44, 0.5], 0.5, 0), e: "part" }, { t: t.coup1, p: B1, ry: r0 + 0.5, q: Q({ y: -0.36, torse: 0.62, tete: [-0.4, -0.35, 0], bg: [-1.5, 0, 0], bd: [1.35, 0.45, -0.7] }), mains: { g: [-0.62, 1.42, 0.52] }, pieds: pds(B1, r0, e, [0.5, -0.95], [-0.44, 0.5], 0.8, 0), e: "lin" },
      { t: t.coup1 + 0.34, p: [1.05, 0, 0.12], ry: r0 + 0.95, q: Q({ y: -0.4, torse: 0.72, tete: [-0.6, -0.4, 0], bg: [-1.5, 0.2, 0], bd: [1.0, 0.6, -1.0] }), mains: { g: [-1.05, 1.75, 1.5] }, pieds: pds(B1, r0, e, [0.5, -0.95], [-0.44, 0.5], 0.8, 0), e: "sec" }, { t: t.mur + 0.55, p: B1, ry: r0 + 0.1, q: Q({ torse: 0.05, tete: [-0.1, 0, 0], bg: [-0.9, 0.2, -1.4], bd: [0.1, 0.3, -0.4] }), pieds: pds(B1, r0, e, [0.36, -0.2], [-0.36, 0.3]) }, { t: t.mur + 1.1, p: B1, ry: r0, q: Q({ torse: -0.04, tete: [0, 0.02, 0], bg: [0.2, 0.62, -1.55], bd: [0.2, 0.62, -1.55] }), pieds: pds(B1, r0, e, [0.38, 0], [-0.38, 0]) }, { t: t.leve - 0.5, p: B1, ry: r0, q: Q({ torse: -0.04, tete: [0, 0.02, 0], bg: [0.2, 0.62, -1.55], bd: [0.2, 0.62, -1.55] }), pieds: pds(B1, r0, e, [0.38, 0], [-0.38, 0]) },
    ], s = joue(T, C, e); return { ...s, face: T < t.coup1 - 0.5 ? BEAT : T < t.coup1 + 0.5 ? FORCE_B : SOURIRE, vent: T < t.coup1 ? [0.5, 0.1, 0.1] : [-1.1 * (1 - k01(T, t.coup1 + 0.1, t.mur + 0.4)), 0.1, 0.2], charge: fen(T, t.elan + 0.5, t.coup1 - 0.25, t.coup1 + 0.1, t.mur), etat: { touche: ["nino"], glisse: true } };
  }
  if (T < t.glisse1) { // il s'en va, il entend courir ; son poing part dans le mur
    const q = suit(j3(d), T, e, () => 0, { amp: 1 }), S = (a: number): V3 => { const [x, y] = murA(a); return [x, y, -6.4]; }, kr = (T - t.surmur) / (t.poing - 0.07 - t.surmur), vu = k01(T, t.court + 0.2, t.court + 0.5), cib = S(borne(kr)), ry = melAngle(q.ry, kr > 0 ? vers(q.p, cib) : -2.5, vu);
    if (T < t.poing - 0.5) return { p: q.p, ry, pose: { ...q.pose, tete: oeil(q.p, ry, e, cib, vu), bg: mbk(q.pose.bg, [-0.7, 0.3, -1.3], vu), bd: mbk(q.pose.bd, [0.4, 0.4, -1.4], vu) }, face: vu > 0.5 ? F("grand", "haut", "sourire") : SOURIRE, vent: [0, 0, 0.3] };
    const P = pds(B2, PI, e, [0.62, -0.1], [-0.62, 0.15]), A: V3 = [B2[0], 0, B2[2] - 0.1], C: Cle[] = [{ t: t.poing - 0.5, p: A, ry: -2.3, q: Q({ torse: 0, tete: [0.2, -0.4, 0], bg: [-0.7, 0.3, -1.3], bd: [0.4, 0.4, -1.4] }), pieds: P }, { t: t.poing - 0.16, p: [A[0], 0, A[2] + 0.2], ry: PI - 0.75, q: Q({ y: -0.2, torse: -0.1, tete: [0.5, -0.45, 0], bg: [-1.6, 0.1, -0.6], bd: [1.2, 0.6, -1.7] }), pieds: P }, { t: t.poing, p: [A[0], 0, A[2] - 0.45], ry: PI + 0.45, q: Q({ y: -0.12, torse: 0.36, tete: [-0.3, -0.5, 0], bg: [1.25, 0.25, -0.45], bd: [-2.2, 0, 0] }), mains: { d: [TROU[0], TROU[1], TROU[2] + 0.12] }, pieds: P, e: "part" }, { t: t.poing + 0.3, p: [A[0], 0, A[2] - 0.45], ry: PI + 0.45, q: Q({ y: -0.12, torse: 0.36, tete: [-0.3, -0.5, 0], bg: [1.25, 0.25, -0.45], bd: [-2.2, 0, 0] }), mains: { d: [TROU[0], TROU[1], TROU[2] + 0.12] }, pieds: P }, { t: t.glisse1, p: A, ry: PI, q: Q({ y: -0.2, torse: 1.0, tete: [0, 0.65, 0], bg: [0.2, 0.7, -0.9], bd: [-0.4, 0.7, -0.6] }), pieds: P }];
    const s = joue(T, C, e); return { ...s, face: T < t.poing - 0.1 ? BEAT : T < t.poing + 0.25 ? FORCE_B : F("grand", "haut", "ferme"), vent: [0, 0.1, 0.8 * fen(T, t.poing - 0.1, t.poing, t.poing + 0.1, t.poing + 0.4)], etat: { saisit: ["mur"], glisse: true } };
  }
  if (T < t.jette + 0.45) { // il se retourne ; le coup dans le ventre ; il rit ; il le prend par la capuche
    const P0 = pds(B2, PI, e, [0.62, -0.1], [-0.62, 0.15]), rec = 0.09 * av(T, t.ventre, t.ventre + 0.16, "sec"), B: V3 = [B2[0], 0, B2[2] - rec], P = pds(B, 0, e, [0.5, 0.12], [-0.5, -0.1]), g = poigne(d, T), ra = 0.05 * Math.sin(T * 21) * fen(T, t.rit, t.rit + 0.15, t.saisi - 0.35, t.saisi - 0.15);
    if (T >= t.tourne) { const s0 = B2, ry = g.a + 0.12, pk = k01(T, t.jette, t.jette + 0.1), q = plante(s0, ry, e, Q({ y: -0.2, torse: mel(0.02, 0.3, pk), tete: [0, 0, 0], bg: [0.4, 0.9, -0.5], bd: [-1.6, 0.1, -0.1] }), 0.42); return { p: s0, ry: T < t.jette ? ry : ry + EST * lisse((T - t.jette) / 0.3), pose: T < t.jette + 0.02 ? saisir(s0, ry, e, q, { d: g.p }) : mixP(saisir(s0, ry, e, q, { d: g.p }), plante(s0, ry + EST * lisse((T - t.jette) / 0.3), e, Q({ y: -0.1, torse: 0.2, bd: [-1.9, 0.4, -0.1], bg: [0.6, 0.5, -0.6] }), 0.4), k01(T, t.jette, t.jette + 0.18)), face: RIRE, vent: [Math.sin(g.a + EST), 0.2, Math.cos(g.a + EST)], etat: { glisse: true, touche: ["nino"] } }; }
    const C: Cle[] = [{ t: t.glisse1, p: B2, ry: PI, q: Q({ y: -0.2, torse: 1.0, tete: [0, 0.65, 0], bg: [0.2, 0.7, -0.9], bd: [-0.4, 0.7, -0.6] }), pieds: P0 }, { t: t.ventre - 0.18, p: B, ry: 2 * PI, q: Q({ torse: 0.06, tete: [0, 0.3, 0], bg: [0.95, 0.5, -0.5], bd: [0.95, 0.5, -0.5] }), pieds: P }, { t: t.ventre, p: B, ry: 2 * PI, q: Q({ torse: 0.02, tete: [0, 0.3, 0], bg: [0.95, 0.5, -0.5], bd: [0.95, 0.5, -0.5] }), pieds: P }, { t: t.ventre + 0.1, p: B, ry: 2 * PI, q: Q({ torse: 0.12, tete: [0, 0.34, 0], bg: [0.8, 0.6, -0.5], bd: [0.8, 0.6, -0.5] }), pieds: P, e: "sec" }, { t: t.ventre + 0.7, p: B, ry: 2 * PI, q: Q({ torse: 0.1, tete: [0, 0.62, 0], bg: [0.6, 0.55, -0.5], bd: [0.6, 0.55, -0.5] }), pieds: P }, { t: t.rit, p: B, ry: 2 * PI, q: Q({ torse: 0.1, tete: [0.08, 0.62, 0.05], bg: [0.1, 0.5, -0.6], bd: [0.1, 0.5, -0.6] }), pieds: P },
      { t: t.rit + 0.2, p: B, ry: 2 * PI, q: Q({ y: -0.04, torse: -0.2, tete: [0, -0.35, 0], bg: [-0.62, 0.4, -1.45], bd: [-0.62, 0.4, -1.45] }), pieds: P }, { t: t.saisi - 0.36, p: B, ry: 2 * PI, q: Q({ y: -0.04, torse: -0.14, tete: [0, -0.2, 0], bg: [-0.62, 0.4, -1.45], bd: [-0.62, 0.4, -1.45] }), pieds: P }, { t: t.saisi, p: B, ry: 2 * PI, q: Q({ y: -0.3, torse: 0.62, tete: [0, 0.1, 0], bg: [0.4, 0.6, -0.8], bd: [-1.3, 0, 0] }), mains: { d: g.p }, pieds: P }, { t: t.tourne, p: B2, ry: 2 * PI + 0.12, q: Q({ y: -0.1, torse: 0.02, tete: [0, 0.05, 0], bg: [0.4, 0.8, -0.6], bd: [-1.7, 0, 0] }), mains: { d: g.p }, pieds: P },
    ], s = joue(T, C, e); if (T > t.saisi) s.pose = saisir(s.p, s.ry, e, s.pose, { d: g.p }); s.pose = { ...s.pose, torse: (s.pose.torse ?? 0) + ra };
    return { ...s, face: T < t.ventre - 0.05 ? F("grand", "haut", "ferme") : T < t.ventre + 0.14 ? F("ferme", "haut", "o") : T < t.rit ? F("normal", "haut", "ferme", [0, 0.5]) : T < t.saisi - 0.3 ? RIRE : SOURIRE, ouv: T > t.rit + 0.1 && T < t.saisi - 0.3 ? 1 : 0, vent: [0, 0, T > t.ventre ? -0.6 * (1 - k01(T, t.ventre, t.ventre + 0.5)) : 0.2], etat: { touche: ["nino"], glisse: true } };
  }
  if (T < t.pieds - 0.001) { // il fait au revoir de la main
    const q = suit(j4(d), T, e, () => 0, { amp: 1 }), sa = fen(T, t.corde + 0.1, t.corde + 0.4, t.pieds - 0.4, t.pieds - 0.15), n = corde(d, T).p, l = oeil(q.p, q.ry, e, [n[0], n[1] - 1, n[2]], 0.9); return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: l, bd: mbk(q.pose.bd, [-2.7, 0.5 + 0.35 * Math.sin(T * 13), -0.5], sa) }, face: T > t.pieds - 0.3 ? F("grand", "haut", "sourire") : RIRE, vent: [-0.2, 0.05, 0.2] };
  }
  if (T < t.rafale1 + 0.35) { // la mâchoire, l'étai, la poutre sur la tête, la rafale : il ne sent rien
    const h = (T - t.rafale0) * 9.3, tape = T > t.rafale0 && T < t.rafale1, tr1 = tape ? 0.02 * Math.exp(-((h + 0.58) % 1) * 3) : 0, B: V3 = [B4[0] - tr1, 0, B4[2]], P = pds(B4, EST, e, [0.42, 0.06], [-0.42, -0.06]), ho = { bg: [0.25, 0.62, -1.55] as [number, number, number], bd: [0.25, 0.62, -1.55] as [number, number, number] }, to = T - t.tete;
    const C: Cle[] = [{ t: t.pieds, p: B3, ry: EST, q: Q({ torse: -0.12, tete: [0.1, -0.42, 0.12], bg: [0.75, 0.7, -0.4], bd: [0.85, 0.7, -0.4] }), pieds: pds(B3, EST, e, [0.36, 0.1], [-0.36, -0.1]) }, { t: t.pieds + 0.12, p: add(B3, [-0.15, 0, -0.1]), ry: EST + 0.1, q: Q({ torse: -0.42, tete: [0.15, -0.6, 0.2], bg: [0.55, 1.1, -0.35], bd: [0.6, 1.15, -0.35] }), pieds: pds(B3, EST, e, [0.36, 0.1], [-0.36, -0.1]), e: "sec" }, { t: t.etai - 0.28, p: entre(B3, B4, 0.55), ry: EST, q: Q({ torse: -0.2, tete: [0, -0.2, 0], bg: [-0.7, 0.9, -0.3], bd: [-0.7, 0.9, -0.3] }), pieds: pds(entre(B3, B4, 0.55), EST, e, [0.36, -0.2], [-0.36, 0.25]) }, { t: t.etai, p: B4, ry: EST, q: Q({ torse: -0.06, roulis: -0.16, tete: [0.1, 0, -0.1], bg: [-0.3, 0.7, -0.5], bd: [-0.3, 0.7, -0.5] }), pieds: P }, { t: t.tete - 0.03, p: B4, ry: EST, q: Q({ torse: 0.02, tete: [0.2, -0.2, 0], ...ho }), pieds: P }, { t: t.tete + 0.05, p: B4, ry: EST, q: Q({ y: -0.13, torse: 0.1, tete: [0, 0.28, 0], ...ho }), pieds: P, e: "sec" }, { t: t.tete + 0.35, p: B4, ry: EST, q: Q({ torse: 0, tete: [0, 0.02, 0], ...ho }), pieds: P }, { t: t.rafale1 + 0.35, p: B4, ry: EST, q: Q({ torse: -0.05, tete: [0, 0.05, 0], ...ho }), pieds: P }];
    const s = joue(T, C, e), chien = fen(T, t.tete + 0.12, t.tete + 0.18, t.tete + 0.4, t.tete + 0.5), ba = fen(T, t.rafale0 + 0.55, t.rafale0 + 0.85, t.rafale1 - 0.15, t.rafale1 + 0.15), re = k01(T, t.rafale1, t.rafale1 + 0.25); s.p = [s.p[0] - tr1, 0, s.p[2]]; void B; void to;
    s.pose = { ...s.pose, torse: (s.pose.torse ?? 0) - 0.12 * ba, tete: [(s.pose.tete?.[0] ?? 0) + 0.5 * Math.sin(T * 42) * chien, (s.pose.tete?.[1] ?? 0) - 0.34 * ba + 0.45 * re, 0] }; if (ba > 0) s.pose = { ...s.pose, bd: mbk(s.pose.bd, [-2.05, 0.2, -2.1], ba) };
    return { ...s, face: T < t.pieds + 0.3 ? F("ferme", "haut", "o") : T < t.etai ? F("grand", "haut", "ferme") : T > t.tete - 0.02 && T < t.tete + 0.3 ? F("ferme", "haut", "ferme") : ba > 0.3 ? F("ferme", "haut", "o") : re > 0.4 ? F("normal", "haut", "sourire", [0, 0.5]) : BEAT, ouv: ba > 0.4 ? 2 : 0, vent: T < t.pieds + 0.4 ? [-1.0, 0.3, 0] : [0.1, 0, 0.2], etat: { saisit: ["étai"], touche: ["nino"], glisse: true } };
  }
  if (T < t.regarde - 0.1) { // « Il a retapé »
    const a0 = t.rafale1 + 0.35, P = pds(B4, EST, e, [0.46, -0.4], [-0.44, 0.34]), C: Cle[] = [{ t: a0, p: B4, ry: EST, q: Q({ torse: -0.05, tete: [0, 0.5, 0], bg: [0.25, 0.62, -1.55], bd: [0.25, 0.62, -1.55] }), pieds: pds(B4, EST, e, [0.42, 0.06], [-0.42, -0.06]) }, { t: t.coup2 - 0.72, p: add(B4, [-0.1, 0, 0]), ry: EST + 0.75, q: Q({ y: -0.24, torse: 0.08, tete: [-0.6, 0.3, 0], bg: [1.1, 0.9, -1.1], bd: [-1.2, 0.2, -0.6] }), pieds: P }, { t: t.coup2 - 0.16, p: add(B4, [-0.16, 0, 0]), ry: EST + 1.0, q: Q({ y: -0.42, torse: 0.2, tete: [-0.85, 0.3, 0], bg: [1.55, 0.95, -0.9], bd: [-1.3, 0.2, -0.5] }), pieds: P },
      { t: t.coup2, p: add(B4, [0.2, 0, 0]), ry: EST + 0.1, q: Q({ y: -0.36, torse: 0.5, tete: [0, 0.1, 0], bg: [-1.4, 0.2, 0], bd: [0.8, 0.5, -1.1] }), mains: { g: [N5[0] + 0.02, 1.35, N5[2] - 0.55] }, pieds: P, e: "part" }, { t: t.coup2 + 0.3, p: add(B4, [0.25, 0, 0.05]), ry: EST - 0.95, q: Q({ y: -0.22, torse: 0.3, tete: [0.2, -0.1, 0], bg: [-1.7, -0.2, 0], bd: [0.9, 0.5, -1.0] }), mains: { g: [N5[0] + 0.3, 2.9, 2.0] }, pieds: P, e: "sec" }, { t: t.coup2 + 1.0, p: B4, ry: 0.25, q: Q({ torse: 0.05, tete: [0, 0.1, 0], bg: [-0.4, 0.3, -0.6], bd: [0.1, 0.3, -0.4] }), pieds: pds(B4, 0.25, e, [0.38, 0.05], [-0.38, -0.05]) }, { t: t.bord + 1, p: B4, ry: 0.05, q: Q({ torse: 0.02, tete: [0, 0.12, 0], bg: [0.2, 0.62, -1.5], bd: [0.2, 0.62, -1.5] }), pieds: pds(B4, 0.25, e, [0.38, 0.05], [-0.38, -0.05]) }], s = joue(T, C, e);
    return { ...s, face: T < t.coup2 - 0.3 ? SOURIRE : T < t.coup2 + 0.5 ? FORCE_B : SOURIRE, vent: T < t.coup2 ? [0.2, 0.1, -0.5] : [0.4, 0.2, 1.0 * (1 - k01(T, t.coup2 + 0.1, t.bord))], etat: { touche: ["nino"], glisse: true } };
  }
  if (T < t.regarde + 6) { // il se gratte la tête, il sourit : on voit ses bosses
    const u = T - t.regarde, g = k01(T, t.regarde - 0.1, t.regarde + 0.45), p = B4, ry = 0.05; return { p, ry, pose: { ...plante(p, ry, e, { ...b0, torse: 0.1 }, 0.32), tete: [0.35 * Math.sin(u * 1.3), 0.2, 0.1], bd: mbk([0.2, 0.62, -1.5], [-2.5, 0.35, -2.15 + 0.14 * Math.sin(T * 13)], g), bg: [0.2, 0.5, -1.2] }, face: SOURIRE, vent: [0, 0, 0.2] };
  }
  return bakoEtoile(d, T0);
}
function mbk(a: Pose["bg"], b: Pose["bg"], k: number): [number, number, number] { const c = borne(k); return [mel(a[0], b[0], c), mel(a[1] ?? 0, b[1] ?? 0, c), mel(a[2] ?? 0, b[2] ?? 0, c)]; }
/** La charge, la course, le saut, l'étoile. */
export function bakoEtoile(d: Donnees, T: number): Corps2 {
  const t = D(d), e = EB2, A: V3 = [-0.9, 0, -0.2], S: V3 = [3.0, 0, 0], P = pds(B5, EST, e, [0.46, 0.38], [-0.46, -0.34]);
  if (T < t.charge + 0.001) { const q = k01(T, t.crie - 0.35, t.charge), cl = fen(T, t.crie - 0.1, t.crie + 0.05, t.crie + 0.1, t.crie + 0.25); return { p: B5, ry: EST, pose: mixP(joue(0, [{ t: 0, p: B5, ry: EST, q: Q({ torse: 0.04, tete: [0, 0.12, 0.08 * Math.sin(T * 5)], bg: [0.2, 0.62, -1.5], bd: [0.2, 0.62, -1.5] }), pieds: P }], e).pose, joue(0, [{ t: 0, p: B5, ry: EST, q: Q({ y: -0.2, torse: 0.2, tete: [0, -0.1, 0], bg: [-1.28, mel(0.6, -0.36, cl), -0.95], bd: [-1.28, mel(0.6, -0.36, cl), -0.95] }), pieds: P }], e).pose, q), face: q > 0.4 ? FORCE_B : RIRE, vent: [0.1, 0.05, 0.2] }; }
  if (T < t.court2) { const k = k01(T, t.charge, t.charge + 0.5), tm = (0.02 + 0.03 * k01(T, t.charge + 0.6, t.court2)) * k, q = joue(T, [{ t: t.charge, p: B5, ry: EST, q: Q({ y: -0.2, torse: 0.2, tete: [0, -0.1, 0], bg: [-1.28, 0.2, -0.95], bd: [-1.28, 0.2, -0.95] }), pieds: P }, { t: t.charge + 0.45, p: B5, ry: EST, q: Q({ y: -0.42, torse: 0.34, tete: [0, -0.34, 0], bg: [0.35, 0.75, -1.35], bd: [0.35, 0.75, -1.35] }), pieds: P }, { t: t.court2 - 0.25, p: B5, ry: EST, q: Q({ y: -0.46, torse: 0.28, tete: [0, -0.4, 0], bg: [0.55, 0.85, -1.6], bd: [0.55, 0.85, -1.6] }), pieds: P }, { t: t.court2, p: B5, ry: EST, q: Q({ y: -0.5, torse: 0.7, tete: [0, -0.6, 0], bg: [0.9, 0.5, -1.2], bd: [-0.6, 0.4, -1.2] }), pieds: P }], e); q.pose = { ...q.pose, y: (q.pose.y ?? 0) + tm * Math.sin(T * 71), roulis: tm * 0.7 * Math.sin(T * 53) }; return { ...q, face: F("plisse", "colere", "force"), charge: k, vent: [0.1, 0.9 * k, 0.15 * Math.sin(T * 11)], etat: { glisse: true } }; }
  if (T < t.saute) { const k = av(T, t.court2, t.saute, "lin") ** 1.2, l = Math.hypot(...sub(A, B5)); return { p: entre(B5, A, k), ry: vers(B5, A), pose: mixP(Q({ y: -0.4, torse: 0.7, tete: [0, -0.5, 0] }), sprint(k * l * 1.25, e, { torse: 0.55, bras: 0.35 }), k01(T, t.court2, t.court2 + 0.15)), face: CRI, charge: 1, vent: [-1.2, 0.3, 0.1], etat: { glisse: true } }; }
  const AIR: Pose = Q({ torse: -0.42, tete: [0, 0.3, 0], bg: [-2.95, 0.12, -0.75], bd: [-2.95, 0.12, -0.75], jg: [0.5, 0.18, 1.5], jd: [0.15, 0.18, 1.7] }), POING: Pose = Q({ y: -0.34, torse: 0.98, tete: [0, -0.35, 0], bg: [-1.42, -0.18, -0.1], bd: [-1.42, -0.18, -0.1] });
  const C: Cle[] = [{ t: t.saute, p: A, ry: EST, q: Q({ y: -0.45, torse: 0.75, tete: [0, -0.5, 0], bg: [0.9, 0.4, -0.6], bd: [0.9, 0.4, -0.6] }) }, { t: t.plane, p: [1.7, 3.0, -0.02], ry: EST, q: AIR, e: "arrive" }, { t: t.tombe2, p: [2.55, 3.45, 0], ry: EST, q: { ...AIR, torse: -0.55 }, e: "arrive" }, { t: t.etoile, p: S, ry: EST, q: POING, pieds: pds(S, EST, e, [0.42, 0], [-0.42, 0]), e: "part" }, { t: t.etoile + 1, p: S, ry: EST, q: POING, pieds: pds(S, EST, e, [0.42, 0], [-0.42, 0]) }];
  const s = joue(T, C, e); return { ...s, face: T < t.etoile ? CRI : FORCE_B, charge: T < t.etoile ? 1 : 1 - k01(T, t.etoile, t.etoile + 0.5), vent: T < t.plane ? [-0.8, -0.3, 0] : T < t.tombe2 ? [-0.1, 0.2, 0.1] : [-0.2, 1.2, 0], et: T > t.tombe2 + 0.05 && T < t.etoile ? [[0.1, -1, 0], 1.3] : undefined, etat: { enLair: T < t.etoile, glisse: true, saisit: ["sol"] } };
}

// ------------------------------------------------------------------ Les deux acteurs
function acteurDe(nom: "nino" | "bako", c: Corps2): ActeurM {
  let a = perso(nom, c.p, c.ry, c.pose, c.face, { n: nom === "nino" ? 9 : 20, rx: c.rx, ouv: c.ouv ?? 0, etat: c.etat, posture: c.posture, habit: { vent: c.vent ?? [0.05, 0, 0.15], charge: c.charge ?? 0, sol: c.p[1] > 0.3 || c.M ? -30 : 0 } });
  if (c.tour) a = tourne(a, c.tour); if (c.M) a = bouge(a, c.M); if (c.et) a = etire(a, c.et[0], c.et[1]); return a;
}
export const ninoA = (d: Donnees, T: number): ActeurM => acteurDe("nino", nino(d, T));
/** Le poids de Bako : son pied le plus bas ne passe jamais sous la dalle (sauf en vol, ou tombé). */
const ausol = (c: Corps2): Corps2 => { if (c.M || c.tour || c.et || c.etat?.enLair || c.p[1] > 0.02 || Math.abs(c.rx ?? 0) > 0.3) return c; const y = posé(c.p, c.ry, EB2, c.pose, 0, c.rx ?? 0).y ?? 0, m = y - (c.pose.y ?? 0); return m > 0.02 && m < 0.5 ? { ...c, pose: { ...c.pose, y } } : c; };
export const bakoA = (d: Donnees, T: number): ActeurM | null => { const b = bako(d, T); return b && acteurDe("bako", ausol(b)); };
export function duel(d: Donnees, T: number): { nino: ActeurM; bako: ActeurM | null } | null { return enDuel(d, T) ? { nino: ninoA(d, T), bako: bakoA(d, T) } : null; }
