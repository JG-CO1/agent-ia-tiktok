/**
 * « Tout le monde porte un masque » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant,
 * x ≈ -π = levés ; torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 */
import { poseDebout, type Membre, type Pose } from "../../avatar";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Léa salue : bras levé très haut, la main qui ondule, sourire radieux. */
export function poseSalue(T: number): Pose {
  const w = Math.sin(T * 7.5);
  return { y: 0, torse: -0.03, tete: [0.05 * w, -0.04], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.05, 0.06), brasD: mb(-2.75 + 0.1 * w, -0.35 + 0.3 * w, -0.35 + 0.25 * w) };
}
/** Derrière le comptoir : mains posées devant elle, légère inclinaison, tête qui suit le client. */
export function poseServeuse(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.03;
  return { y: 0, torse: 0.05, tete: [0, 0.02], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.85 + r, 0.1, -0.7), brasD: mb(-0.85 - r, -0.1, -0.7) };
}
/** Ajuste son masque : une main au visage. */
export function poseAjuste(T: number, g = 0): Pose {
  const r = Math.sin(T * 5 + g) * 0.04;
  return { y: 0, torse: 0.02, tete: [0, 0.02], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.05, 0.06), brasD: mb(-1.1 + r, -0.05, -1.9) };
}
/** Raide, les bras le long du corps (foule qui fixe Noé) : respiration à peine visible. */
export function poseFixe(T: number, g = 0): Pose {
  const p = poseDebout(T * 0.6, g);
  p.tete = [0, 0];
  return p;
}
/** Noé figé, bras serrés contre lui, le souffle court. */
export function poseRecule(T: number): Pose {
  const r = Math.sin(T * 8);
  return { y: -0.02, torse: -0.12, tete: [0, -0.06], jambeG: mb(-0.3, 0.06, 0.2), jambeD: mb(0.2, 0.06), brasG: mb(-0.8 + r * 0.04, 0.3, -1.1), brasD: mb(-0.8 - r * 0.04, -0.3, -1.1) };
}
/** Noé devant le miroir : épaules basses, tête légèrement penchée, bras pendants. */
export function poseAbattu(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.03;
  return { y: -0.03, torse: 0.1 + r, tete: [0, 0.12], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.05), brasD: mb(0.05, -0.08, -0.05) };
}
