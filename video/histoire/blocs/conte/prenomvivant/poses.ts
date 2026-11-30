/**
 * Poses propres à « Prénom vivant » (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés,
 * z > 0 = écarté ; torse > 0 = penché en avant ; tête : [lacet, tangage > 0 = vers le bas]).
 * Les poses génériques (crie, chante, joie, donne, triomphe, transporté…) viennent de « Prénom = argent ».
 */
import { poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

export { poseChante, poseCrie, poseDonne, poseJoie, poseTransporte, poseTriomphe } from "../prenomargent/poses";
export { poseDebout };

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Léo qui saute et agite les bras (« Moi, je criais aussi ») : bonds, bras levés qui font de grands signes. */
export function poseSaute(T: number, g = 0): Pose {
  const s = Math.sin(T * 8.5 + g);
  const w = Math.sin(T * 12 + g);
  return { y: Math.abs(s) * 0.5, torse: -0.1, tete: [0.15 * w, -0.25], jambeG: mb(-0.5 * Math.abs(s), 0.12, 0.7 * Math.abs(s)), jambeD: mb(-0.5 * Math.abs(s), 0.12, 0.7 * Math.abs(s)), brasG: mb(-2.85 + 0.3 * w, 0.55, -0.1), brasD: mb(-2.85 - 0.3 * w, -0.55, -0.1) };
}
/** Léo qui recule, stupéfait : mains ouvertes devant lui, torse en arrière, tête relevée. */
export function poseRecule(T: number): Pose {
  const r = Math.sin(T * 6) * 0.04;
  return { y: -0.03, torse: -0.16, tete: [0, -0.2], jambeG: mb(0.12, 0.12, 0.1), jambeD: mb(-0.2, 0.12, 0.2), brasG: mb(-1.35 + r, 0.5, -0.45), brasD: mb(-1.35 - r, -0.5, -0.45) };
}
/** Léo ravi de voir tomber les billets : poings serrés devant la poitrine, petit bond. */
export function poseRavi(T: number, g = 0): Pose {
  const s = Math.sin(T * 7 + g);
  return { y: Math.abs(s) * 0.1, torse: -0.04, tete: [0, -0.12], jambeG: mb(-0.04, 0.1), jambeD: mb(0.04, 0.1), brasG: mb(-1.0 + 0.1 * s, 0.35, -1.5), brasD: mb(-1.0 - 0.1 * s, -0.35, -1.5) };
}
/** Léo regarde ses mains vides : bras devant, paumes ouvertes, tête baissée. */
export function poseMainsVides(T: number): Pose {
  const r = Math.sin(T * 1.4) * 0.02;
  return { y: -0.04, torse: 0.2, tete: [0, 0.45], jambeG: mb(-0.06, 0.07), jambeD: mb(0.06, 0.07), brasG: mb(-0.9 + r, 0.28, -1.0), brasD: mb(-0.9 - r, -0.28, -1.0) };
}
/** Léo effondré, mains pendantes (fin) : très léger balancement. */
export function poseAbattu(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.012;
  return { y: -0.05, torse: 0.25, tete: [0, 0.5], jambeG: mb(-0.08 + r, 0.06), jambeD: mb(0.08 - r, 0.06), brasG: mb(0.12, 0.05, -0.05), brasD: mb(0.12, -0.05, -0.05) };
}
/** Léo effaré devant la plaque : mains qui montent vers le visage. */
export function poseEffare(T: number, k = 1): Pose {
  const r = Math.sin(T * 9) * 0.015;
  return { y: 0, torse: -0.06 * k, tete: [0, -0.1 * k], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(mel(0, -1.5, k) + r, 0.3 * k, mel(-0.05, -2.2, k)), brasD: mb(mel(0, -1.5, k) - r, -0.3 * k, mel(-0.05, -2.2, k)) };
}
/** Léo qui paie : tend un billet au crieur. */
export function poseTend(k: number): Pose {
  return { y: 0, torse: 0.05, tete: [0, 0], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasD: mb(mel(-0.4, -1.45, k), -0.1, mel(-0.3, -0.1, k)), brasG: mb(-0.1, 0.1, -0.1) };
}
/** Léo qui présente fièrement son prénom : une main sur la poitrine, l'autre ouverte. */
export function poseFier(T: number): Pose {
  const s = Math.sin(T * 2.2) * 0.04;
  return { y: 0, torse: -0.05, tete: [0, -0.1], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasD: mb(-1.1, -0.1, -2.0), brasG: mb(-0.5 + s, 0.55, -0.3) };
}

// ------------------------------------------------------------------ L'homme-lettres : poses de ses bras et de sa tête
/** Il ramasse les dollars : bras grands ouverts devant lui, mains en coupe, torse bombé. */
export function poseAttrape(T: number): Pose {
  const s = Math.sin(T * 5);
  return { y: 0, torse: -0.1, tete: [0.1 * s, -0.12], jambeG: mb(-0.04, 0.16), jambeD: mb(0.04, 0.16), brasG: mb(-1.0 + 0.1 * s, -0.3, -0.6), brasD: mb(-1.0 - 0.1 * s, -0.3, -0.6) };
}
/** Il se tient droit, mains ouvertes (« Merci d'avoir fait de moi quelqu'un ») : bras légèrement écartés, paumes offertes. */
export function poseMerci(T: number): Pose {
  const s = Math.sin(T * 1.8) * 0.03;
  return { y: 0, torse: -0.05, tete: [0, -0.06], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(-0.55 + s, 0.85, -0.5), brasD: mb(-0.55 - s, -0.85, -0.5) };
}
/** Il vient de naître : bras en retrait, il découvre ses mains (léger balancement). */
export function poseNait(T: number): Pose {
  const s = Math.sin(T * 3);
  return { y: 0, torse: 0.02, tete: [0.2 * Math.sin(T * 1.7), 0.08], jambeG: mb(-0.03, 0.1), jambeD: mb(0.03, 0.1), brasG: mb(-0.5 + 0.1 * s, 0.35, -0.9), brasD: mb(-0.5 - 0.1 * s, -0.35, -0.9) };
}
