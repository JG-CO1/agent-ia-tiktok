/**
 * « Dans ce train de nuit… » — poses propres au récit, en plus de celles de l'hôpital (mêmes conventions : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 */
import { melPose, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";
import { allongeDort, allongeEveille, assiseLit, coeur, croise, etreint, fige, mainsBouche, marche, marchePlateau, ouvre, pose, repos, sm, yawVers } from "../hopital/poses";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;

/** Les deux avant-bras tendus devant lui, mains ouvertes à hauteur d'épaule (il montre ce qu'il tient : moufle, ticket). */
export function tend(T: number, g = 0, k = 1, yaw = 0, tang = 0.12): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return pose({ torse: 0.04 * k, tete: [yaw, mel(0, tang, k) + resp(T, g, 0.015)], brasG: mb(mel(0.05, -1.35, k) + r, mel(0.08, 0.1, k), mel(-0.08, -0.2, k)), brasD: mb(mel(0.05, -1.35, k) - r, mel(0.08, 0.1, k), mel(-0.08, -0.2, k)) });
}
/** Une main devant (la gauche, côté +x, tient la moufle), l'autre (droite) tient le ticket contre la poitrine. */
export function montre(T: number, g = 0, k = 1, yaw = 0): Pose {
  const r = Math.sin(T * 1.7 + g) * 0.02;
  return pose({ torse: 0.03 * k, tete: [yaw, mel(0, 0.1, k) + resp(T, g, 0.015)], brasG: mb(mel(0.05, -1.4, k) + r, mel(0.08, 0.25, k), mel(-0.08, -0.15, k)), brasD: mb(mel(0.05, -1.4, k) - r, mel(0.08, -0.25, k), mel(-0.08, -0.15, k)) });
}
/** Le contrôleur : la main droite sur son sifflet (poitrine), les doigts qui tremblent ; `bar` : l'autre bras tendu vers l'autre, paume ouverte. */
export function sifflet(T: number, g = 0, tremble = 0, bar = 0, yaw = 0): Pose {
  const tr = Math.sin(T * 24 + g) * 0.035 * tremble;
  const tr2 = Math.sin(T * 19 + g * 2) * 0.03 * tremble;
  return pose({ torse: 0.02, tete: [yaw, 0.04 + resp(T, g, 0.015)], brasD: mb(-0.78 + tr, -0.1 + tr2, -2.35), brasG: mb(mel(0.05, -1.45, bar) + tr2, mel(0.08, 0.2, bar), mel(-0.08, -0.12, bar)) });
}
/** Penché en avant pour poser quelque chose sur la couchette : bras tendus vers le bas devant lui (`k` = avancement du geste). */
export function depose(T: number, g = 0, k = 1, yaw = 0): Pose {
  return pose({ y: -0.1 * k, torse: 0.5 * k, tete: [yaw, mel(0, 0.4, k) + resp(T, g, 0.015)], jambeG: mb(-0.1 * k, 0.07, 0.15 * k), jambeD: mb(-0.1 * k, 0.07, 0.15 * k), brasG: mb(mel(0.05, -1.5, k), 0.1, mel(-0.08, -0.15, k)), brasD: mb(mel(0.05, -1.5, k), -0.1, mel(-0.08, -0.15, k)) });
}
/** Assis au bord de la couchette (jambes pendantes), regard orienté (`yaw`, `tang` < 0 = il lève la tête) : mains sur les genoux ou sur la moufle. */
export function assisRegarde(T: number, g = 0, h = 1.5, yaw = 0, tang = 0, mains = 0): Pose {
  const p = assiseLit(T, g, h, yaw);
  p.tete = [yaw + Math.sin(T * 0.4 + g) * 0.04, tang + resp(T, g, 0.02)];
  p.brasG = mb(mel(-0.4, -0.95, mains), 0.15, mel(-0.4, -1.2, mains));
  p.brasD = mb(mel(-0.4, -0.95, mains), -0.15, mel(-0.4, -1.2, mains));
  return p;
}
/** Assis, qui serre l'autre dans ses bras (étreinte côte à côte). */
export function assisEtreint(T: number, g = 0, h = 1.5, cote = 1, k = 1): Pose {
  const p = etreint(T, g, k, cote, 0);
  const a = assiseLit(T, g, h, 0);
  p.y = a.y;
  p.jambeG = a.jambeG;
  p.jambeD = a.jambeD;
  return p;
}
/** Marche d'un homme qui porte une couverture pliée et un pain contre lui (avant-bras horizontaux). */
export const marchePortant = (phase: number): Pose => marchePlateau(phase);

export { allongeDort, allongeEveille, assiseLit, coeur, croise, etreint, fige, mainsBouche, marche, melPose, ouvre, pose, repos, sm, yawVers };
