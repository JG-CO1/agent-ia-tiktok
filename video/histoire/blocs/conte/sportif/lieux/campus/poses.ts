/**
 * Lieu « campus » — poses de basket : dribble, tir en suspension (clés d'animation), défense, saut d'entre-deux, célébration, trophée levé, coach, marche avec un sac.
 * Convention de l'avatar : bras `x` négatif = vers l'avant (−π/2 = horizontal, −π = vertical), `pli` = coude (négatif = plié vers l'avant) ;
 * jambe `x` négatif = vers l'avant, `pli` positif = genou fléchi.
 */
import { type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../../../avatar";
import { poseCourse } from "../../../../ville/anim";
import { entre, lisse } from "../../../../maths";

export { poseDebout, poseMarche, poseCourse, melPose };
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const PI = Math.PI;

/** Interpolation de poses clés datées (temps absolus). */
export function animeT(T: number, cles: Array<[number, Pose]>): Pose {
  if (T <= cles[0][0]) return cles[0][1];
  for (let i = 0; i < cles.length - 1; i++) {
    const [t0, p0] = cles[i];
    const [t1, p1] = cles[i + 1];
    if (T < t1) return melPose(p0, p1, lisse((T - t0) / (t1 - t0)));
  }
  return cles[cles.length - 1][1];
}

export const P_GATHER: Pose = { y: -0.12, torse: 0.12, tete: [0, -0.05], jambeG: mb(-0.25, 0.1, 0.5), jambeD: mb(-0.2, 0.1, 0.5), brasG: mb(-1.0, 0.12, -1.45), brasD: mb(-1.0, -0.12, -1.45) };
export const P_DIP: Pose = { y: -0.34, torse: 0.28, tete: [0, -0.1], jambeG: mb(-0.5, 0.12, 1.05), jambeD: mb(-0.4, 0.12, 1.05), brasG: mb(-0.9, 0.1, -1.6), brasD: mb(-0.9, -0.1, -1.6) };
export const P_LAUNCH: Pose = { y: 0, torse: 0.02, tete: [0, -0.2], jambeG: mb(-0.15, 0.05, 0.25), jambeD: mb(-0.1, 0.05, 0.2), brasG: mb(-2.3, 0.12, -1.15), brasD: mb(-2.4, -0.1, -0.95) };
export const P_RELEASE: Pose = { y: 0.02, torse: -0.06, tete: [0, -0.25], jambeG: mb(-0.35, 0.05, 0.55), jambeD: mb(0.12, 0.05, 0.32), brasG: mb(-2.55, 0.2, -0.45), brasD: mb(-3.0, -0.05, -0.04) };
export const P_FOLLOW: Pose = { y: 0.0, torse: 0.0, tete: [0, -0.2], jambeG: mb(-0.3, 0.05, 0.5), jambeD: mb(0.1, 0.05, 0.3), brasG: mb(-1.6, 0.25, -0.5), brasD: mb(-2.75, -0.05, -0.3) };
export const P_LAND: Pose = { y: -0.3, torse: 0.24, tete: [0, -0.05], jambeG: mb(-0.5, 0.1, 1.0), jambeD: mb(-0.4, 0.1, 1.0), brasG: mb(-0.8, 0.25, -0.7), brasD: mb(-1.1, -0.15, -0.6) };

/** Dribble : `ph` de 0 à 1 (0 = ballon en haut de sa course). Main droite qui pousse, main gauche en garde. */
export function poseDribble(T: number, ph: number): Pose {
  const k = Math.abs(Math.cos(PI * ph)); // 1 : ballon en haut
  const sw = Math.sin(T * 2.3) * 0.03;
  return { y: -0.2, torse: 0.28, tete: [0.05, -0.1], jambeG: mb(-0.3 + sw, 0.14, 0.7), jambeD: mb(-0.15 - sw, 0.14, 0.7), brasG: mb(-0.9, 0.55, -0.6), brasD: mb(-0.25 - 0.45 * k, -0.12, -0.15 - 0.7 * k) };
}
/** Défense : genoux fléchis, mains larges levées. */
export function poseDefense(T: number, g = 0, haut = 0): Pose {
  const r = Math.sin(T * 5 + g) * 0.04;
  return { y: -0.3 * (1 - haut), torse: 0.3 * (1 - haut), tete: [0, -0.1], jambeG: mb(-0.35, 0.3, 0.85 * (1 - haut)), jambeD: mb(-0.2, 0.3, 0.85 * (1 - haut)), brasG: mb(-1.4 - haut * 1.2 + r, 0.8, -0.5), brasD: mb(-1.4 - haut * 1.2 - r, 0.8, -0.5) };
}
/** En attente (appel de balle, regard) : légère flexion, bras mobiles. */
export function poseAttend(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.6 + g) * 0.04;
  return { y: -0.14, torse: 0.18, tete: [0, 0], jambeG: mb(-0.2 + r, 0.12, 0.45), jambeD: mb(-0.1 - r, 0.12, 0.45), brasG: mb(-0.5 + r, 0.3, -0.5), brasD: mb(-0.5 - r, 0.3, -0.5) };
}
/** Mains en attente d'une passe : bras tendus devant, paumes ouvertes. */
export const poseAppelPasse = (T: number): Pose => ({ y: -0.16, torse: 0.2, tete: [0, 0], jambeG: mb(-0.25, 0.14, 0.55), jambeD: mb(-0.15, 0.14, 0.55), brasG: mb(-1.5 + Math.sin(T * 6) * 0.04, 0.2, -0.3), brasD: mb(-1.5, -0.2, -0.3) });
/** Saut d'entre-deux : bras en l'air (k de 0 à 1). */
export function poseSautBras(k: number, droit = true): Pose {
  return { y: 0, torse: -0.04, tete: [0, -0.25], jambeG: mb(-0.2 * k, 0.05, 0.4 * k), jambeD: mb(0.12 * k, 0.05, 0.3 * k), brasG: mb(droit ? -2.7 * k : -1.0, 0.1, -0.1), brasD: mb(-3.0 * k, -0.05, -0.04) };
}
/** Joie : bras levés, bondit sur place (la hauteur du bond est donnée par la retouche `dy`). */
export function poseJoie(T: number, g = 0): Pose {
  const r = Math.sin(T * 9 + g) * 0.12;
  return { y: 0, torse: -0.08, tete: [0, -0.2], jambeG: mb(-0.3, 0.2, 0.5), jambeD: mb(0.1, 0.2, 0.4), brasG: mb(-2.8 + r, 0.55, -0.12), brasD: mb(-2.8 - r, 0.55, -0.12) };
}
/** Étreinte : bras refermés autour d'un partenaire. */
export function poseEtreinte(T: number, g = 0): Pose {
  const r = Math.sin(T * 7 + g) * 0.05;
  return { y: -0.06, torse: 0.18, tete: [0.25, -0.1], jambeG: mb(-0.15, 0.15, 0.3), jambeD: mb(-0.05, 0.15, 0.3), brasG: mb(-1.35 + r, -0.1, -0.7), brasD: mb(-1.35 - r, 0.1, -0.7) };
}
/** Trophée levé à deux mains au-dessus de la tête. */
export function poseTrophee(T: number): Pose {
  const r = Math.sin(T * 2.4) * 0.03;
  return { y: 0, torse: -0.1, tete: [0, -0.3], jambeG: mb(-0.12, 0.14, 0.14), jambeD: mb(0.06, 0.14, 0.14), brasG: mb(-2.85 + r, 0.28, -0.14), brasD: mb(-2.85 - r, 0.28, -0.14) };
}
/** Bras croisés (entraîneur, regard attentif). */
export const poseCroise = (T: number, g = 0): Pose => ({ y: 0, torse: 0.06, tete: [Math.sin(T * 0.6 + g) * 0.25, 0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0, -0.3, -2.0), brasD: mb(-1.0, 0.3, -2.0) });
/** Marche, un sac sur l'épaule (la main libre le long du corps). */
export const poseMarcheSac = (phase: number): Pose => ({ ...poseMarche(phase, 0.9), brasD: mb(-0.3, -0.12, -2.0) });
/** Course avec le ballon sous le bras. */
export const poseCourseBalle = (phase: number): Pose => ({ ...poseCourse(phase), brasD: mb(-0.8, -0.3, -1.4) });
/** Salut de la main (adieu). */
export const poseSalut = (T: number): Pose => ({ y: 0, torse: 0, tete: [0, -0.1], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.05, 0.05), brasD: mb(-2.5 + Math.sin(T * 6) * 0.2, 0.5, -0.5) });
/** Immobile, bras ballants, regard au loin. */
export const poseRegarde = (T: number, g = 0): Pose => ({ ...poseDebout(T, g), tete: [Math.sin(T * 0.5 + g) * 0.12, -0.05] });
/** Ballon tenu sous le bras (au repos). */
export const poseBalleSousBras = (T: number): Pose => ({ ...poseDebout(T), brasD: mb(-0.75, -0.2, -1.4) });
