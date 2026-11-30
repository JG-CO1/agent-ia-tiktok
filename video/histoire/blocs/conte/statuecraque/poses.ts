/**
 * « Statue qui craque » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 */
import { poseAssise, poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Théo debout qui regarde sa main droite levée devant lui (le pouce sur l'index, prêt à faire craquer). */
export function poseMainDevant(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.02;
  return { y: 0, torse: 0.04, tete: [0, mel(0, 0.12, k) + r], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.05, 0.08, -0.1), brasD: mb(mel(0, -1.15, k), 0.6 * k, mel(-0.1, -1.45, k)) };
}
/** Théo surpris par la police : épaules relevées, mains collées devant lui. */
export function poseSursaut(T: number): Pose {
  const r = Math.sin(T * 9) * 0.015;
  return { y: 0.02, torse: -0.04, tete: [0.25, -0.04], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.55 + r, 0.3, -1.3), brasD: mb(-0.55 - r, -0.3, -1.3) };
}
/** Policier qui tend son craquomètre devant lui, l'autre main à la ceinture. */
export function poseDetecte(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.2) * 0.02;
  return { y: 0, torse: 0.03, tete: [0, 0.02], jambeG: mb(-0.06, 0.1), jambeD: mb(0.06, 0.1), brasG: mb(0.15, 0.55, -0.9), brasD: mb(mel(0, -1.3, k) + r, -0.1, mel(-0.1, -0.85, k)) };
}
/** Policier au garde-à-vous, le craquomètre pendu à la main. */
export function poseGarde(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.015;
  return { y: 0, torse: 0, tete: [0, 0], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(0.04 + r, 0.08, -0.05), brasD: mb(-0.25, -0.1, -0.5) };
}
/** Assis dans le lit, adossé : bras le long du corps sur la couverture. */
export function poseLitAssis(T: number, h: number, g = 0): Pose {
  const p = poseAssise(T, h);
  p.torse = -0.04;
  p.jambeG = mb(-1.5, 0.03, 0.2);
  p.jambeD = mb(-1.5, -0.03, 0.2);
  p.tete = [Math.sin(T * 0.35 + g) * 0.05, 0.08];
  p.brasG = mb(-0.5, 0.15, -0.35);
  p.brasD = mb(-0.5, -0.15, -0.35);
  return p;
}
/** Assis dans le lit, la main droite levée devant lui : il tient son poignet de l'autre main (flexion k = 0..1). */
export function poseLitPoignet(T: number, h: number, k = 0): Pose {
  const p = poseLitAssis(T, h);
  p.torse = 0.1;
  p.tete = [0, 0.18];
  p.brasD = mb(-1.15, -0.05, mel(-1.3, -1.5, k));
  p.brasG = mb(-1.0, 0.25, -1.4);
  return p;
}
/** Allongé sur le dos, la main droite levée vers son visage (sous la couverture). */
export function poseTenteMain(T: number, k = 0): Pose {
  const r = Math.sin(T * 1.3) * 0.015;
  return { y: 0, torse: 0, tete: [0, 0.02], jambeG: mb(0), jambeD: mb(0), brasD: mb(-1.5 + r, -0.12, mel(-1.15, -1.4, k)), brasG: mb(0.05, 0.1) };
}
/** Allongé, raide, regard fixe : les mains agrippent la couverture. */
export function poseRaide(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.01;
  return { y: 0, torse: 0, tete: [0, 0.02], jambeG: mb(0), jambeD: mb(0), brasG: mb(-0.55 + r, 0.18, -0.45), brasD: mb(-0.55 - r, -0.18, -0.45) };
}
/** Voisin qui regarde en l'air, bouche entrouverte (la statue), mains serrées contre la poitrine. */
export function poseRegardeHaut(T: number, g = 0, haut = -0.5): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.02;
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.3 + g) * 0.05, haut + r], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.8, 0.2, -1.5), brasD: mb(-0.8, -0.2, -1.5) };
}
/** Voisin qui chuchote : une main devant la bouche, la tête penchée vers l'oreille de l'autre. */
export function poseChuchote(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.3 + g) * 0.02;
  return { y: 0, torse: 0.08, tete: [0.3, 0.02 + r], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(0.04, 0.1, -0.1), brasD: mb(-1.05, -0.1, -2.1) };
}
/** Voisin en larmes : les deux mains sur le visage, les épaules qui tressautent. */
export function posePleure(T: number, g = 0): Pose {
  const s = Math.sin(T * 8 + g) * 0.03;
  return { y: s * 0.5, torse: 0.14 + s, tete: [0, 0.22], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-1.15, 0.12, -2.0), brasD: mb(-1.15, -0.12, -2.0) };
}
/** Voisin qui parle en gesticulant (plan sur la voisine qui prononce l'avertissement). */
export function poseAvertit(T: number, k = 1): Pose {
  const s = Math.sin(T * 5);
  return { y: 0, torse: 0.1 * k, tete: [0, 0.05 + s * 0.02], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(-0.7, 0.3, -1.5), brasD: mb(-1.1 + s * 0.08, -0.25, -1.1) };
}
/** Debout, les bras serrés autour de soi, la tête rentrée (Théo dans la foule). */
export function poseCoupable(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  return { y: -0.02, torse: 0.08, tete: [0, 0.1 + r], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(-0.75, 0.3, -1.45), brasD: mb(-0.75, -0.3, -1.45) };
}
/** Regarde par-dessus l'épaule (se retourne) : tête tournée vers l'arrière. */
export function poseSeRetourne(T: number, k = 0): Pose {
  const p = poseLitAssis(T, 1.2);
  p.torse = 0.05;
  p.tete = [mel(0, 1.0, k), 0.04];
  p.brasG = mb(-0.35, 0.2, -0.4);
  p.brasD = mb(-0.35, -0.2, -0.4);
  return p;
}
export { poseDebout };

/** Théo qui tourne la tête à fond sur le côté (craquer son cou), une main sur la nuque. */
export function poseCou(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return { y: 0, torse: 0.02, tete: [mel(0, 1.15, k), 0.02 + r], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.05, 0.08, -0.1), brasD: mb(mel(0, -0.7, k), 0.2 * k, mel(-0.1, -2.35, k)) };
}
/** Théo qui plie les genoux (craquer ses genoux) : jambes fléchies, mains sur les cuisses. */
export function poseGenoux(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.1) * 0.02;
  return { y: -0.34 * k, torse: 0.2 * k, tete: [0, 0.12 * k + r], jambeG: mb(mel(0, -0.95, k), 0.08, mel(0, 1.5, k)), jambeD: mb(mel(0, -0.95, k), -0.08, mel(0, 1.5, k)), brasG: mb(mel(0.05, -0.55, k), 0.1, mel(-0.1, -0.2, k)), brasD: mb(mel(0, -0.55, k), -0.1, mel(-0.1, -0.2, k)) };
}
