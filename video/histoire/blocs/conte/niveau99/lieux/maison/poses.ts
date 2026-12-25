/** Lieu « maison » : les poses propres au lieu. PUR. */
import { PI, borne, debout, lisse, mel, mixM, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { mixP, plante, respire, squelette } from "../../../physique/mouvement";

export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Tête tournée vers un point du monde, quel que soit le buste (penché, à quatre pattes). `max` = [lacet, tangage] ; `pen` = tête penchée sur le côté. */
export function vise(p: V3, ry: number, ech: number, pose: Pose, cible: V3, k = 1, pen = 0, max: [number, number] = [1.15, 1.5]): [number, number, number] {
  const sq = squelette(p, ry, pose, ech), T = sq.torse as M4, c = [sq.tete.elements[12], sq.tete.elements[13] + 0.4 * ech, sq.tete.elements[14]], e = T.elements, v = [cible[0] - c[0], cible[1] - c[1], cible[2] - c[2]], n = Math.hypot(v[0], v[1], v[2]) * ech || 1;
  const x = (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / n, y = (v[0] * e[4] + v[1] * e[5] + v[2] * e[6]) / n, z = (v[0] * e[8] + v[1] * e[9] + v[2] * e[10]) / n;
  const t = pose.tete ?? [0, 0, 0]; return [mel(t[0], borne(Math.atan2(x, z), -max[0], max[0]), k), mel(t[1], borne(-Math.asin(borne(y, -1, 1)), -max[1], 0.9), k), mel(t[2] ?? 0, pen, k)];
}
/** Le 99 debout : bras raides, presque immobile. */
export const raide = (T: number): Pose => respire({ ...debout(T, 3), bg: [0.04, 0.1, -0.12], bd: [0.04, 0.1, -0.12] }, T, 1);
/** Plié pour passer la porte (`k` 0..1) : le buste tombe, la tête reste levée, les bras pendent. */
export const plie = (q: Pose, k: number): Pose => ({ ...q, torse: (q.torse ?? 0) + 1.0 * k, tete: [q.tete?.[0] ?? 0, (q.tete?.[1] ?? 0) - 0.72 * k, 0], bg: mixM(q.bg, [-0.98, 0.1, -0.16], k), bd: mixM(q.bd, [-0.98, 0.1, -0.16], k) });
/** Assis sur les talons, buste couché vers l'avant (`k` : 0 = droit, 1 = au ras du sol), tête relevée. */
export const accroupi = (T: number, k = 1): Pose => ({ y: -0.5, torse: mel(0.25, 1.65, k) + 0.012 * Math.sin(T * 1.7), tete: [0, mel(-0.1, -1.3, k), 0], jg: [-1.02, 0.12, 2.5], jd: [-1.02, 0.12, 2.5], pg: 2.75, pd: 2.75, bg: mixM([-0.5, 0.1, -0.7], [-2.2, 0.2, -0.5], k), bd: mixM([-0.5, 0.1, -0.7], [-2.2, 0.2, -0.5], k) });
/** Garde d'Elio : pieds écartés, poings devant, jamais agressif. */
export const garde = (T: number): Pose => respire({ ...debout(T, 1), y: -0.07, torse: 0.12, bg: [-0.95, 0.12, -1.35], bd: [-0.7, 0.16, -1.55] }, T, 2);
/** De la pose assise à la pose debout, pieds posés. */
export const lever = (p: V3, ry: number, ech: number, assis: Pose, T: number, k: number): Pose => mixP(assis, plante(p, ry, ech, { ...debout(T), torse: 0.35 * Math.sin(PI * borne(k)) }), lisse(k));
