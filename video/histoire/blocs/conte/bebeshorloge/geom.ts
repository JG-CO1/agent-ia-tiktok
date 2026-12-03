/** Géométrie d'une main d'avatar (pour cadrer les gros plans et poser la main du bébé sur le doigt de Tom). */
import type { V3 } from "../../geo";
import { HANCHE, type Pose } from "../../avatar";

const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];

/** Origine (bas de la main, monde) et direction du prolongement d'un avatar (bras droit : cote = -1 ; gauche : +1). */
export function mainFin(p: V3, ry: number, e: number, pose: Pose, cote: 1 | -1 = -1, rx = 0): { o: V3; dir: V3 } {
  const arm = cote === -1 ? pose.brasD : pose.brasG;
  const pli = arm.pli ?? 0;
  const tr = (v: V3, trans: boolean): V3 => {
    let w = rotX(rotZ(v, cote * (arm.z ?? 0)), arm.x);
    if (trans) w = [w[0] + cote * 0.68, w[1] + 0.9, w[2]];
    w = rotX(w, pose.torse ?? 0);
    if (trans) w = [w[0], w[1] + HANCHE + (pose.y ?? 0), w[2]];
    w = rotY(rotX([w[0] * e, w[1] * e, w[2] * e], rx), ry);
    return w;
  };
  const fore = rotX([0, -0.5, 0], pli);
  const local: V3 = [fore[0], -0.4 + fore[1], fore[2]];
  const o = tr(local, true);
  const d = tr(rotX([0, -1, 0], pli), false);
  return { o: [o[0] + p[0], o[1] + p[1], o[2] + p[2]], dir: d };
}
export const sA = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
