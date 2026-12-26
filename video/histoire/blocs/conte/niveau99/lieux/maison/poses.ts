/** Lieu « maison » : les poses propres au lieu. PUR. */
import { PI, borne, debout, k01, lisse, mel, mixM, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { CHEVILLE, jambeVers, mixP, plante, respire, squelette } from "../../../physique/mouvement";

export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Tête tournée vers un point du monde, quel que soit le buste (penché, à quatre pattes). `max` = [lacet, tangage] ; `pen` = tête penchée sur le côté. */
export function vise(p: V3, ry: number, ech: number, pose: Pose, cible: V3, k = 1, pen = 0, max: [number, number] = [1.15, 1.5]): [number, number, number] {
  const sq = squelette(p, ry, pose, ech), T = sq.torse as M4, c = [sq.tete.elements[12], sq.tete.elements[13] + 0.4 * ech, sq.tete.elements[14]], e = T.elements, v = [cible[0] - c[0], cible[1] - c[1], cible[2] - c[2]], n = Math.hypot(v[0], v[1], v[2]) * ech || 1;
  const x = (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / n, y = (v[0] * e[4] + v[1] * e[5] + v[2] * e[6]) / n, z = (v[0] * e[8] + v[1] * e[9] + v[2] * e[10]) / n;
  const t = pose.tete ?? [0, 0, 0], la = mel(t[0], borne(Math.atan2(x, z), -max[0], max[0]), k), ta = mel(t[1], borne(-Math.asin(borne(y, -1, 1)), -max[1], 0.9), k);
  // le front reste en haut, même quand le buste est couché : on redresse la tête autour du regard
  const M = tr(T, [0, 0, 0], [ta, la, 0], undefined, "YXZ").elements; return [la, ta, mel(t[2] ?? 0, 0.92 * Math.atan2(-M[1], M[5]) + pen, k)];
}
/** Le 99 debout : bras raides, presque immobile. */
export const raide = (T: number): Pose => respire({ ...debout(T, 3), bg: [0.04, 0.1, -0.12], bd: [0.04, 0.1, -0.12] }, T, 1);
/** Plié pour passer la porte (`k` 0..1) : le buste tombe, la tête reste levée, les bras pendent. */
export const plie = (q: Pose, k: number): Pose => ({ ...q, torse: (q.torse ?? 0) + 1.06 * k, tete: [q.tete?.[0] ?? 0, (q.tete?.[1] ?? 0) - 0.72 * k, 0], bg: mixM(q.bg, [-0.98, 0.1, -0.16], k), bd: mixM(q.bd, [-0.98, 0.1, -0.16], k) });
/** Assis sur les talons, buste couché vers l'avant (`k` : 0 = droit, 1 = au ras du sol), tête relevée. */
export const accroupi = (T: number, k = 1): Pose => ({ y: -0.5, torse: mel(0.25, 1.65, k) + 0.012 * Math.sin(T * 1.7), tete: [0, mel(-0.1, -1.3, k), 0], jg: [-1.02, 0.12, 2.5], jd: [-1.02, 0.12, 2.5], pg: 2.75, pd: 2.75, bg: mixM([-0.5, 0.1, -0.7], [-2.2, 0.2, -0.5], k), bd: mixM([-0.5, 0.1, -0.7], [-2.2, 0.2, -0.5], k) });
/** Garde d'Elio : pieds écartés, poings devant, jamais agressif. */
export const garde = (T: number): Pose => respire({ ...debout(T, 1), y: -0.07, torse: 0.12, bg: [-0.95, 0.12, -1.35], bd: [-0.7, 0.16, -1.55] }, T, 2);
/** Remonte le bassin tant qu'un pied ou un genou passe sous le sol. */
export function auSol(p: V3, ry: number, ech: number, pose: Pose): Pose {
  let q = pose; for (let i = 0; i < 2; i++) { const sq = squelette(p, ry, q, ech); let b = 0; for (const M of [sq.piedG, sq.piedD]) for (const z of [-0.17, 0.33]) b = Math.min(b, pt(M, [0, -CHEVILLE, z])[1] - p[1]); for (const M of [sq.genouG, sq.genouD]) b = Math.min(b, pt(M, [0, 0, 0])[1] - p[1] - 0.17 * ech); if (b > -0.004) break; q = { ...q, y: (q.y ?? 0) - b / ech }; } return q;
}
/** Se lever d'une chaise : les pieds restent posés en `P` (monde) pendant que le bassin vient au-dessus d'eux. */
export function leverSur(p: V3, P: V3, ry: number, ech: number, assis: Pose, T: number, k: number, ecart = 0.23): Pose {
  const e = lisse(k), q = mixP(assis, { ...plante(P, ry, ech, debout(T)), torse: 0 }, e); q.torse = mel(assis.torse ?? 0, 0.02, e) + 0.42 * Math.sin(PI * borne(k)); const sq = squelette(p, ry, q, ech), c = (s: number): V3 => [P[0] + Math.cos(ry) * ecart * ech * s, P[1], P[2] - Math.sin(ry) * ecart * ech * s], a = k01(k, 0, 0.12);
  return { ...q, jg: mixM(q.jg, jambeVers(sq, "g", c(1)), a), jd: mixM(q.jd, jambeVers(sq, "d", c(-1)), a), pg: 0, pd: 0 };
}
/** De la pose assise à la pose debout, pieds posés. */
export const lever = (p: V3, ry: number, ech: number, assis: Pose, T: number, k: number): Pose => mixP(assis, plante(p, ry, ech, { ...debout(T), torse: 0.35 * Math.sin(PI * borne(k)) }), lisse(k));
