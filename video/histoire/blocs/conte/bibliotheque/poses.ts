/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ;
 * torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; tête [lacet, tangage], lacet > 0 = vers sa gauche, tangage > 0 = regard baissé).
 * T = temps d'animation (respiration, gestes) ; g = graine ; k = intensité 0 → 1.
 */
import { melPose, poseDebout, type Membre, type Pose } from "../../avatar";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose };

/** Debout, calme, bras le long du corps. */
export function poseRegarde(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.02, tete: [Math.sin(T * 0.5 + g) * 0.04, 0.02 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}
/** Debout, les mains dans les poches, les épaules rentrées (les lecteurs). */
export function posePoches(T: number, g = 0): Pose {
  return { y: -0.02, torse: 0.1, tete: [Math.sin(T * 0.7 + g) * 0.25, 0.06], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(0.2, 0.1, -0.5), brasD: mb(0.2, 0.1, -0.5) };
}
/** Tient un livre ouvert à deux mains devant la poitrine, le regard baissé dessus (`k` : 0 = regard droit). */
export function poseLivre(T: number, g = 0, k = 1): Pose {
  const r = resp(T, g, 0.015);
  return { y: -0.01, torse: 0.06 * k, tete: [0, 0.3 * k + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.75 + r, -0.12, -1.15), brasD: mb(-0.75 - r, -0.12, -1.15) };
}
/** Cherche du doigt sur une étagère : le bras droit levé vers les dos des livres. */
export function poseCherche(T: number, g = 0): Pose {
  const s = Math.sin(T * 2.2 + g) * 0.12;
  return { y: 0, torse: 0.03, tete: [-0.6 + s * 0.8, -0.1], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(-1.75 + s * 0.4, 0.1 + s, -0.2) };
}
/** Tend le bras droit pour saisir un livre sur le rayon. */
export function posePrend(T: number, g = 0): Pose {
  return { y: 0, torse: 0.1, tete: [0, -0.05], jambeG: mb(-0.1, 0.07), jambeD: mb(0.06, 0.07), brasG: mb(-0.3, 0.09, -0.4), brasD: mb(-1.85 + resp(T, g, 0.02), 0.04, -0.06) };
}
/** Une main portée à la tempe (il cherche un mot qui n'est plus là), l'autre garde le livre baissé. */
export function poseTempe(T: number, g = 0, k = 1): Pose {
  return { y: -0.02 * k, torse: 0.1 * k, tete: [0.12 * Math.sin(T * 0.9 + g), 0.2 * k], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.55, -0.1, -0.95), brasD: mb(-2.05 * k - 0.4 * (1 - k), 0.32 * k, -2.25 * k - 0.6 * (1 - k)) };
}
/** Recule, le livre serré contre lui, apeuré (tremblement). */
export function poseRecul(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 31 + g) * 0.025 * k;
  return { y: -0.05 * k, torse: -0.1 * k, tete: [Math.sin(T * 2.6 + g) * 0.45 * k, -0.05], jambeG: mb(0.25 * k + s, 0.12), jambeD: mb(-0.2 * k - s, 0.12, 0.25 * k), brasG: mb(-0.9, -0.32, -1.85), brasD: mb(-0.9, -0.32, -1.85) };
}
/** Serre le livre contre son cœur, la tête penchée dessus, apaisé. */
export function poseSerreLivre(T: number, g = 0, k = 1): Pose {
  const r = resp(T, g, 0.012);
  return { y: 0, torse: 0.04 * k, tete: [0.1 * k, 0.1 * k + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.62, -0.3 * k, -1.5), brasD: mb(-0.62, -0.3 * k, -1.5) };
}
/** Devant le lutrin : les deux mains posées sur les bords du grand livre, penché dessus. `tremble` : 0 → 1. */
export function poseLutrin(T: number, g = 0, tremble = 0): Pose {
  const s = Math.sin(T * 37 + g) * 0.03 * tremble;
  const r = resp(T, g, 0.012);
  return { y: -0.02, torse: 0.14, tete: [0, 0.28 + r], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(-1.05 + s, 0.16, -0.2), brasD: mb(-1.05 - s, 0.16, -0.2 + s) };
}
/** Tourne les pages du grand livre (la main droite balaie de droite à gauche, `ph` : phase 0 → 1 d'une page). */
export function poseTourne(T: number, g = 0, ph = 0): Pose {
  const a = Math.sin(ph * Math.PI);
  return { y: -0.02, torse: 0.16, tete: [0.08 - 0.16 * ph, 0.38], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(-0.92, 0.16, -0.3), brasD: mb(-1.0 - 0.25 * a, 0.2 - 0.55 * ph, -0.3 - 0.3 * a) };
}
/** Lève les yeux, les bras qui s'ouvrent un peu (émerveillé). */
export function poseEmerveille(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: -0.06 * k, tete: [Math.sin(T * 0.6 + g) * 0.35 * k, -0.34 * k], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(-0.75, -0.12 + 0.2 * k, -1.15 + 0.2 * k), brasD: mb(-0.75, -0.12 + 0.2 * k, -1.15 + 0.2 * k) };
}
/** Assise au chevet : le livre ouvert sur les genoux, tenu à deux mains (surcharge d'une pose assise). */
export function poseLitMere(base: Pose, T: number, g = 0, versEnfant = 0): Pose {
  const r = resp(T, g, 0.015);
  return { ...base, torse: 0.08, tete: [-0.45 * versEnfant + Math.sin(T * 0.5 + g) * 0.04, 0.26 * (1 - versEnfant) + 0.06 + r], brasG: mb(-0.8 + r, -0.1, -1.0), brasD: mb(-0.8 - r, -0.1, -1.0) };
}
/** Assise à son bureau, elle écrit (la main droite court sur la page) ; `leve` : elle relève la tête et se tourne vers le lit (0 → 1). */
export function poseEcrit(base: Pose, T: number, g = 0, leve = 0): Pose {
  const s = Math.sin(T * 11 + g) * 0.035 * (1 - leve);
  const a = Math.sin(T * 1.7 + g) * 0.12 * (1 - leve);
  return { ...base, torse: 0.2 * (1 - leve) + 0.04, tete: [1.15 * leve, 0.34 * (1 - leve) + 0.02], brasG: mb(-0.85, 0.12, -0.6), brasD: mb(-1.02 + s, -0.14 + a, -0.5 + s) };
}
/** La bibliothécaire parle : la main gauche se lève doucement, la lanterne dans la droite. */
export function poseParle(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 2.6 + g) * 0.1 * k;
  return { y: 0, torse: 0.08, tete: [-0.6, 0.08], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.7 * k + s - 0.05, 0.14, -0.95 * k - 0.05), brasD: mb(-0.5, -0.15, -0.85) };
}
/** Enfant calé sur ses oreillers (le corps est incliné par `rx`) : bras posés sur la couverture. */
export function poseCale(T: number, g = 0, dort = 0): Pose {
  return { y: 0, torse: 0, tete: [-0.6 * (1 - dort) + 0.2 * dort, 0.12 * (1 - dort) + 0.1 * dort + resp(T, g, 0.02)], jambeG: mb(0.0, 0.05), jambeD: mb(0.0, 0.05), brasG: mb(-0.4, 0.06, -0.35), brasD: mb(-0.4, 0.06, -0.35) };
}
void [poseDebout];
