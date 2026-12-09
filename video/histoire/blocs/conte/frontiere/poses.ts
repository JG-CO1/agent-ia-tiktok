/**
 * « Règle n°6 » — poses propres au récit (conventions : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ;
 * jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; tête [lacet, tangage], tangage > 0 = regard baissé). T = temps d'animation (respiration, gestes, tremblements).
 */
import { HANCHE, melPose, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";
import { poseCourse } from "../../ville/anim";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose, poseCourse };

/** Debout, au repos, qui regarde autour de lui. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.14, resp(T, g, 0.02)] };
}
/** Debout, bras croisés sur la poitrine (voisin bleu qui attend), tête qui suit la scène. */
export function poseBrasCroises(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.5 + g) * 0.18, resp(T, g, 0.02)], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(-0.9 * k, -0.6 * k, -1.55 * k), brasD: mb(-0.9 * k, -0.6 * k, -1.55 * k) };
}
/** Debout, qui regarde fixement (le narrateur devant la ligne), les bras ballants. */
export function poseRegarde(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.03, tete: [Math.sin(T * 0.5 + g) * 0.05, 0.05 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.06), brasD: mb(0.03, 0.09, -0.06) };
}
/** Jumelles aux yeux : les deux avant-bras montent devant le visage (`k` : 0 → 1), léger tremblement. */
export function poseJumelle(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 1.9 + g) * 0.012;
  return { y: 0, torse: -0.03 * k, tete: [0, -0.03 * k], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(-2.14 * k + s, -0.82 * k, 0.1 * k), brasD: mb(-2.14 * k - s, -0.82 * k, 0.1 * k) };
}
/** Debout, la main qui salue au-dessus de la tête (le narrateur répond à grand-mère). */
export function poseSaluer(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0, tete: [0.1, -0.08 * k], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.03, 0.08, -0.05), brasD: mb(-2.7 * k, 0.15 + 0.5 * k * Math.sin(T * 7 + g), -0.3 * k) };
}
/** Accuse : un bras tendu vers l'autre camp, l'autre poing levé, buste penché, tête qui hoche. */
export function poseAccuse(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 11 + g);
  return { y: Math.abs(s) * 0.03 * k, torse: 0.1 * k, tete: [0.1 * Math.sin(T * 5 + g), -0.1 * k + 0.05 * s], jambeG: mb(-0.1, 0.12), jambeD: mb(0.1, 0.12), brasD: mb(-1.55 * k + s * 0.08, 0.05, -0.1 * k), brasG: mb(-1.0 * k, 0.25 * k, -1.45 * k + s * 0.1) };
}
/** Hurle : les deux mains en porte-voix, tête rejetée en arrière. */
export function poseHurle(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 14 + g) * 0.04;
  return { y: 0, torse: -0.14 * k, tete: [0, -0.3 * k], jambeG: mb(-0.05, 0.14), jambeD: mb(0.05, 0.14), brasG: mb(-2.0 * k + s, -0.55 * k, 0.1 * k), brasD: mb(-2.0 * k - s, -0.55 * k, 0.1 * k) };
}
/** Fait signe d'avancer : un bras qui balaie, l'autre ouvert. */
export function poseVenez(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 8 + g);
  return { y: 0, torse: -0.05 * k, tete: [0, -0.12 * k], jambeG: mb(-0.06, 0.12), jambeD: mb(0.06, 0.12), brasG: mb(-2.5 * k + s * 0.35, 0.65 * k, -0.2), brasD: mb(-1.5 * k, -0.3 * k, -0.9 * k) };
}
/** Frissonne : bras serrés contre la poitrine, buste qui tremble (`k` : 0 → 1). */
export function poseFrisson(T: number, g = 0, k = 1): Pose {
  const tr = Math.sin(T * 38 + g) * 0.02 * k;
  return { y: -0.02 * k + Math.sin(T * 41 + g) * 0.008 * k, torse: 0.13 * k + tr, tete: [Math.sin(T * 33 + g) * 0.03 * k, 0.2 * k], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-0.95 * k, -0.62 * k, -1.5 * k), brasD: mb(-0.95 * k, -0.62 * k, -1.5 * k) };
}
/** Bras levés vers le ciel, rebonds de joie. */
export function poseJoie(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 7 + g) * 0.12;
  return { y: Math.abs(Math.sin(T * 7 + g)) * 0.07 * k, torse: -0.07 * k, tete: [0, -0.2 * k], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-2.7 * k + s, 0.4 * k, -0.2), brasD: mb(-2.7 * k - s, 0.4 * k, -0.2) };
}
/** Debout, tient deux braises devant lui (paumes ouvertes). */
export function poseBraises(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 2.3 + g) * 0.04;
  return { y: 0, torse: 0.05 * k, tete: [Math.sin(T * 0.6 + g) * 0.1, 0.1 * k], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.05 * k + s, -0.2 * k, -0.75 * k), brasD: mb(-1.05 * k - s, -0.2 * k, -0.75 * k) };
}
/** Bras levés (braises au-dessus de la tête) après la traversée. */
export function poseBraisesHautes(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 4 + g) * 0.1;
  return { y: Math.abs(Math.sin(T * 4 + g)) * 0.04 * k, torse: -0.05 * k, tete: [0, -0.15 * k], jambeG: mb(-0.04, 0.1), jambeD: mb(0.04, 0.1), brasG: mb(-2.2 * k + s, 0.3 * k, -0.3 * k), brasD: mb(-2.2 * k - s, 0.3 * k, -0.3 * k) };
}
/** Fuit : course, bras en l'air (`phase` en radians). */
export function poseFuit(phase: number): Pose {
  const c = poseCourse(phase);
  return { ...c, brasG: mb(-2.3 + Math.sin(phase) * 0.3, 0.45, -0.2), brasD: mb(-2.3 - Math.sin(phase) * 0.3, 0.45, -0.2) };
}

// ------------------------------------------------------------------ Assise
/** Assis sur le fauteuil du porche : l'assise est à 0,55 au-dessus du sol du personnage. */
export function assis(T: number, e: number, g: number, seat = 0.55): Pose {
  const b = Math.sin(T * 1.3 + g) * 0.03;
  return { y: seat / e + 0.23 - HANCHE, torse: 0.0, tete: [0, 0.04], jambeG: mb(-1.45, 0.05, 1.35 + b), jambeD: mb(-1.45, -0.05, 1.35 - b), brasG: mb(0.03, 0.08, -0.05), brasD: mb(0.03, 0.08, -0.05) };
}
/** Grand-mère qui tricote : les deux mains devant elle, les aiguilles qui cliquettent, le regard sur l'ouvrage puis levé. */
export function poseTricote(T: number, e: number, g = 0): Pose {
  const a = assis(T, e, g);
  const s = Math.sin(T * 6.5 + g) * 0.06;
  const regard = 0.5 + 0.5 * Math.sin(T * 0.9 + g);
  return { ...a, torse: 0.08, tete: [Math.sin(T * 0.6 + g) * 0.12, 0.34 - 0.3 * Math.max(0, regard - 0.7)], brasG: mb(-0.95 + s, -0.1, -1.0), brasD: mb(-0.95 - s, -0.1, -1.0) };
}
/** Grand-mère qui fait signe : le bras droit levé s'agite, le tricot reste sur ses genoux (`k` : 0 → 1). */
export function poseSigne(T: number, e: number, g = 0, k = 1): Pose {
  const a = assis(T, e, g);
  const t = poseTricote(T, e, g);
  return melPose(t, { ...a, torse: 0.0, tete: [0.0, -0.06], brasG: mb(-0.8, 0.0, -1.0), brasD: mb(-2.75, 0.1 + 0.55 * Math.sin(T * 7.5 + g), -0.3) }, k);
}
/** Assise dans la neige (en tailleur), le buste penché, les mains posées à plat sur la ligne ; `tr` : tremblement (0 → 1). */
export function poseAssiseNeige(T: number, g = 0, tr = 0): Pose {
  const s = Math.sin(T * 34 + g) * 0.012 * tr;
  return { y: -0.63, torse: 0.42 + s, tete: [Math.sin(T * 0.5 + g) * 0.04, 0.12 - 0.2], jambeG: mb(-1.25, 0.6, 2.2), jambeD: mb(-1.25, 0.6, 2.2), brasG: mb(-0.8, 0.12, -0.25), brasD: mb(-0.8, 0.12, -0.25) };
}
/** À genoux, les mains au sol (grand-mère jeune qui gèle la moitié de la ville). */
export function poseAgenouille(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 30 + g) * 0.015 * k;
  return { y: -0.45 * k, torse: 0.9 * k + s, tete: [0, -0.55 * k], jambeG: mb(0.05, 0.12, 1.5 * k), jambeD: mb(0.05, 0.12, 1.5 * k), brasG: mb(-0.35 * k, 0.1, -0.15), brasD: mb(-0.35 * k, 0.1, -0.15) };
}
/** Debout, effaré, qui regarde un incendie (tête tournée, bras ouverts). */
export function poseStupeur(T: number, g = 0): Pose {
  return { y: 0, torse: -0.05, tete: [0.3 * Math.sin(T * 1.2 + g), -0.1], jambeG: mb(-0.05, 0.12), jambeD: mb(0.05, 0.12), brasG: mb(-0.5, 0.6, -0.4), brasD: mb(-0.5, 0.6, -0.4) };
}
