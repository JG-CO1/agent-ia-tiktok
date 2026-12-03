/**
 * « Bébés de l'horloge » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 */
import { poseAssise, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Odette assise dans son fauteuil à bascule : tricote, mains devant elle, tête un peu penchée (le fauteuil se balance, le corps suit). */
export function poseTricote(T: number): Pose {
  const p = poseAssise(T, 1.5);
  const r = Math.sin(T * 5.2) * 0.05;
  p.torse = -0.02;
  p.tete = [Math.sin(T * 0.5) * 0.08, 0.28];
  p.brasG = mb(-0.95 + r, 0.12, -1.05);
  p.brasD = mb(-0.95 - r, -0.12, -1.05);
  return p;
}
/** Odette surprise, les mains qui se lèvent dans son fauteuil (juste avant de s'effacer). */
export function poseSurprise(T: number, k = 1): Pose {
  const p = poseTricote(T);
  p.tete = [0, mel(0.28, -0.1, k)];
  p.brasG = mb(mel(-0.95, -1.5, k), 0.3 * k + 0.12, mel(-1.05, -0.3, k));
  p.brasD = mb(mel(-0.95, -1.5, k), -0.3 * k - 0.12, mel(-1.05, -0.3, k));
  return p;
}
/** Tom au pied du berceau : le buste penché, le bras droit tendu au-dessus du panneau vers la main du bébé, la main gauche sur la rambarde. */
export function poseAttrape(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.2) * 0.015;
  return {
    y: -0.04 * k,
    torse: mel(0.04, 0.34, k),
    tete: [0, mel(0.02, 0.42, k)],
    jambeG: mb(-0.08, 0.07),
    jambeD: mb(0.06, 0.07),
    brasD: mb(mel(0, -1.2, k) + r, mel(0.05, -0.04, k), mel(-0.08, -0.5, k)),
    brasG: mb(mel(0.05, -0.75, k), 0.18, mel(-0.1, -0.55, k)),
  };
}
/** Tom debout au pied du berceau, la main sur la rambarde (dernier plan) : bras droit posé en avant, tête penchée. */
export function poseRambarde(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.012;
  return { y: 0, torse: 0.2, tete: [0, 0.3], jambeG: mb(-0.06, 0.07), jambeD: mb(0.05, 0.07), brasD: mb(-1.12 + r, -0.02, -0.45), brasG: mb(-0.5, 0.2, -0.5) };
}
/** Habitant qui regarde l'horloge, la tête levée, une main contre la bouche (surprise muette) ou les bras ballants. */
export function poseRegardeHaut(T: number, g = 0, mainBouche = false): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return {
    y: 0,
    torse: -0.05,
    tete: [Math.sin(T * 0.4 + g) * 0.1, -0.58],
    jambeG: mb(-0.04, 0.07),
    jambeD: mb(0.05, 0.07),
    brasG: mb(0.05 + r, 0.1, -0.05),
    brasD: mainBouche ? mb(-1.45, -0.1, -2.05) : mb(-0.1 - r, 0.1, -0.1),
  };
}
/** Même geste, vu en gros plan : le visage de face, le menton un peu relevé. */
export function poseDevantHorloge(T: number, g = 0): Pose {
  const p = poseRegardeHaut(T, g, true);
  p.tete = [0, -0.34];
  return p;
}
/** Clara, infirmière, son dossier tenu devant elle de la main gauche. */
export function poseDossier(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.015;
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 0.6 + g) * 0.12, 0.18], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-1.05 + r, 0.18, -1.45), brasD: mb(-0.1, -0.1, -0.15) };
}
/** Infirmière / médecin les bras croisés devant les berceaux. */
export function poseBrasCroises(T: number): Pose {
  const r = Math.sin(T * 1.0) * 0.01;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.35) * 0.18, 0.1], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.85 + r, 0.55, -1.75), brasD: mb(-0.85 - r, -0.55, -1.75) };
}
/** Odette debout qui verse la soupe à la louche (main gauche vers le bol, main droite à la ceinture). */
export function poseServir(T: number): Pose {
  const r = Math.sin(T * 2.1) * 0.05;
  return { y: 0, torse: 0.18, tete: [0.25, 0.3], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.05 + r, 0.25, -0.85), brasD: mb(-0.2, -0.2, -1.1) };
}
/** Enfant assis à table, la cuillère à la main, qui rit. */
export function poseEnfantTable(T: number): Pose {
  const p = poseAssise(T, 1.25);
  const r = Math.sin(T * 4.2) * 0.12;
  p.tete = [0.1, 0.1];
  p.brasD = mb(-1.15 + r, -0.12, -1.35);
  p.brasG = mb(-0.7, 0.15, -0.8);
  return p;
}
