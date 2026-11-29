/**
 * Poses propres à « Tout ce que tu trouves devient à toi » (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés,
 * z > 0 = écarté, pli < 0 = avant-bras replié vers le haut ; torse > 0 = penché ; tête : [lacet, tangage > 0 = vers le bas]).
 */
import { poseAccroupi, poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Accroupi, la main droite qui plonge vers l'objet au sol (k : 0 = au repos, 1 = main sur l'objet). */
export function poseCueille(k: number): Pose {
  const p = poseAccroupi();
  p.y = -0.55;
  p.torse = 0.85;
  p.tete = [0, 0.5];
  p.brasG = mb(-0.6, 0.05, -0.3);
  p.brasD = mb(mel(-0.4, -1.0, k), -0.05, mel(-0.5, -0.25, k));
  return p;
}
/** Il brandit sa trouvaille à hauteur de visage, côté caméra. */
export function poseBrandit(T: number): Pose {
  const s = Math.sin(T * 6) * 0.03;
  return { y: 0, torse: -0.04, tete: [0, -0.05], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-0.1, 0.15, -0.1), brasD: mb(-2.05 + s, -0.12, -0.55) };
}
/** Bras droit levé à la verticale (parapluie ouvert d'un coup). */
export function poseParapluie(T: number): Pose {
  const s = Math.sin(T * 4) * 0.03;
  return { y: 0, torse: -0.05, tete: [0, -0.08], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-0.2, 0.2, -0.1), brasD: mb(-2.9 + s, -0.1, -0.1) };
}
/** Il tend le bras vers le muret (la main arrive sur la montre). */
export function poseAtteint(k: number): Pose {
  return { y: 0, torse: mel(0.02, 0.14, k), tete: [0, mel(0, 0.14, k)], jambeG: mb(-0.1, 0.07), jambeD: mb(0.12, 0.07), brasG: mb(-0.1, 0.07, -0.05), brasD: mb(mel(-0.2, -1.2, k), -0.04, mel(-0.1, -0.05, k)) };
}
/** Il serre la montre contre lui : main droite devant la poitrine, l'autre par-dessus (visage dégagé). */
export function poseTientMontre(T: number): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return { y: -0.02, torse: 0.08, tete: [0, 0.06], jambeG: mb(-0.05 + r, 0.07), jambeD: mb(0.05 - r, 0.07), brasG: mb(-0.75, -0.2, -1.0), brasD: mb(-0.7, 0.12, -0.9) };
}
/** Il tient la montre ouverte contre sa joue pour comparer avec son visage (main droite levée, côté caméra). */
export function poseCompare(T: number): Pose {
  const r = Math.sin(T * 1.5) * 0.015;
  return { y: 0, torse: 0.0, tete: [0.12, 0.02], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.05, 0.1, -0.1), brasD: mb(-1.5 + r, -0.4, -1.3) };
}
/** Il tend les deux mains, paumes ouvertes : « rends-la-moi ». */
export function poseSupplie(T: number): Pose {
  const s = Math.sin(T * 3) * 0.03;
  return { y: -0.02, torse: 0.14, tete: [0, 0.14], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-1.45 + s, 0.12, -0.2), brasD: mb(-1.45 - s, -0.12, -0.2) };
}
/** Debout, accablé : bras ballants, épaules basses, tête inclinée. */
export function poseAffaisse(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return { y: -0.04, torse: 0.16, tete: [0.05, 0.3], jambeG: mb(-0.08 + r, 0.06), jambeD: mb(0.08 - r, 0.06), brasG: mb(0.12, 0.05, -0.05), brasD: mb(0.12, -0.05, -0.05) };
}
/** Voisine furieuse : poing qui secoue, main sur la hanche. */
export function poseGronde(T: number, g = 0): Pose {
  const s = Math.sin(T * 13 + g);
  return { y: 0, torse: 0.06, tete: [0.1 * s, -0.04], jambeG: mb(-0.05, 0.12), jambeD: mb(0.05, 0.12), brasD: mb(-2.0 + 0.28 * s, -0.12, -0.95), brasG: mb(-0.25, 0.5, -1.9) };
}
/** Bras croisés, secoue la tête. */
export function poseCroise(T: number, g = 0): Pose {
  const s = Math.sin(T * 6 + g);
  return { y: 0, torse: 0.02, tete: [0.28 * s, 0.05], jambeG: mb(-0.05, 0.12), jambeD: mb(0.05, 0.12), brasG: mb(-1.0, -0.55, -2.0), brasD: mb(-1.0, 0.55, -2.0) };
}
/** Doigt pointé (accusateur), l'autre main sur la hanche. */
export function posePointe(T: number, g = 0): Pose {
  const s = Math.sin(T * 9 + g);
  return { y: 0, torse: 0.08, tete: [0, -0.02], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasD: mb(-1.55 + 0.1 * s, -0.12, -0.1), brasG: mb(-0.25, 0.5, -1.9) };
}
/** Il lève un bras et hausse les épaules : « la règle est la règle ». */
export function poseHausse(T: number): Pose {
  const s = Math.sin(T * 5) * 0.04;
  return { y: 0, torse: -0.02, tete: [0.1, -0.04], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-0.7 + s, 0.9, -1.1), brasD: mb(-0.7 - s, -0.9, -1.1) };
}
/** Bras ouverts, triomphant sur son tas de trésors. */
export function poseTriomphe(T: number): Pose {
  const s = Math.sin(T * 3);
  return { y: 0, torse: -0.1, tete: [0, -0.12], jambeG: mb(-0.05, 0.22), jambeD: mb(0.05, 0.22), brasG: mb(-0.3 + 0.08 * s, 2.3, -0.1), brasD: mb(-0.3 - 0.08 * s, -2.3, -0.1) };
}
/** Bras repliés qui portent un paquet (le bébé), tête penchée dessus. */
export function poseBerce(T: number): Pose {
  const s = Math.sin(T * 1.4) * 0.03;
  return { y: -0.02, torse: 0.1, tete: [0, 0.35], jambeG: mb(-0.05), jambeD: mb(0.05), brasG: mb(-1.1 + s, -0.35, -1.25), brasD: mb(-1.1 - s, 0.35, -1.25) };
}
export { poseDebout };
