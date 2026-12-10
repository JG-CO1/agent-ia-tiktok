/**
 * « Règle n°7 » (routes) — attitudes : repos qui respire, poings serrés, main posée sur le mur de craie, regard levé vers les flèches, le vieil homme qui retient un bras (canne),
 * la dame au parapluie, le boulanger et son plateau, la voisine à la perche, la mère qui trace à la craie, qui montre un autre chemin, l'enfant qui rit, penché sur le dessin, en équilibre.
 * Conventions (avatar.tsx) : bras x < 0 = vers l'avant, z > 0 = écarté du corps, pli < 0 = coude plié vers l'avant ; jambe pli > 0 = genou plié ; tête [lacet (+ = sa gauche), tangage (+ = vers le bas)].
 */
import { type Membre, type Pose, melPose } from "../../avatar";
import { poseCourse } from "../../ville/anim";

export { melPose, poseCourse };
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const s = Math.sin;

/** Repos : il respire, le poids passe d'une jambe à l'autre. */
export function poseRepos(T: number, g = 0): Pose {
  const r = s(T * 1.7 + g) * 0.04;
  const b = s(T * 0.8 + g * 2) * 0.03;
  return { y: Math.abs(s(T * 0.85 + g)) * 0.012, torse: 0.02 + b * 0.4, tete: [s(T * 0.6 + g) * 0.05, 0.02], brasG: mb(r, 0.06, -0.1), brasD: mb(-r, 0.06, -0.1), jambeG: mb(b * 0.3), jambeD: mb(-b * 0.3) };
}
/** Poings serrés : avant-bras tendus, épaules hautes, léger tremblement. */
export function posePoings(T: number, g = 0, k = 1): Pose {
  const tr = s(T * 31 + g) * 0.012 * k;
  return melPose(poseRepos(T, g), { y: 0, torse: 0.07, tete: [0, 0.16], brasG: mb(0.12 + tr, 0.2, -0.62), brasD: mb(0.12 - tr, 0.2, -0.62), jambeG: mb(0.04, 0.05), jambeD: mb(-0.04, 0.05) }, k);
}
/** Stupeur : bras qui s'écartent, buste qui recule. */
export function poseEtonne(T: number, g = 0, k = 1): Pose {
  const r = s(T * 2.3 + g) * 0.03;
  return melPose(poseRepos(T, g), { y: 0, torse: -0.07, tete: [0, -0.1], brasG: mb(-0.2 + r, 0.42, -0.5), brasD: mb(-0.2 - r, 0.42, -0.5), jambeG: mb(0.06, 0.06), jambeD: mb(-0.1, 0.06) }, k);
}
/** Main gauche posée à plat sur le mur (à sa gauche), l'autre bras le long du corps. */
export function poseMainMur(T: number, g = 0, k = 1): Pose {
  const r = s(T * 1.2 + g) * 0.03;
  return melPose(poseRepos(T, g), { y: 0, torse: 0.05, tete: [0.5, 0.06], brasG: mb(-0.5 + r, 1.25, -0.22), brasD: mb(0.03, 0.06, -0.12), jambeG: mb(0.03), jambeD: mb(-0.05) }, k);
}
/** Le vieil homme : dos voûté, canne à gauche ; `k` = bras droit tendu pour retenir. */
export function poseVieux(T: number, g = 0, k = 0): Pose {
  const r = s(T * 1.4 + g) * 0.03;
  return {
    y: -0.03,
    torse: 0.2 + 0.05 * k,
    tete: [0, -0.12],
    brasG: mb(-0.34 + r, 0.12, -0.3),
    brasD: mb(0.02 - 1.28 * k, 0.08 + 0.05 * k, -0.25 + 0.1 * k),
    jambeG: mb(-0.08, 0.04, 0.14),
    jambeD: mb(0.06, 0.04, 0.1),
  };
}
/** La dame : parapluie tenu droit (avant-bras droit à l'horizontale), main gauche à la taille. */
export function poseParapluie(T: number, g = 0): Pose {
  const r = s(T * 1.5 + g) * 0.02;
  return { y: 0, torse: 0.03, tete: [0, 0.03], brasG: mb(0.04 + r, 0.1, -0.95), brasD: mb(0.02, 0.05, -1.52 + r), jambeG: mb(0.02), jambeD: mb(-0.02) };
}
/** Le boulanger : avant-bras devant lui, plateau à plat. */
export const BRAS_PLATEAU: Membre = mb(-0.42, 0.1, -1.05);
/** La voisine : elle pousse sur sa perche, le buste accompagne. */
export function poseRame(T: number, g = 0): Pose {
  const u = s(T * 1.9 + g);
  return { y: -0.04 + 0.03 * u, torse: 0.16 + 0.12 * u, tete: [0, -0.1 - 0.08 * u], brasG: mb(-0.95 - 0.25 * u, 0.2, -0.75), brasD: mb(-1.25 - 0.25 * u, 0.24, -0.45), jambeG: mb(-0.22, 0.1, 0.2), jambeD: mb(0.26, 0.1, 0.12) };
}
/** La mère accroupie : elle trace un chemin à la craie sur le sol, la main droite avance. */
export function poseCraie(T: number, g = 0): Pose {
  const u = s(T * 4.2 + g);
  return { y: -0.44, torse: 0.52, tete: [0, 0.2], brasG: mb(-0.85, 0.12, -1.25), brasD: mb(-0.98 + 0.14 * u, 0.16 + 0.1 * s(T * 3.1), -0.22), jambeG: mb(-1.72, 0.04, 2.25), jambeD: mb(-1.78, 0.04, 2.3) };
}
/** L'enfant penché sur le dessin, mains sur les genoux, qui trépigne. */
export function posePenche(T: number, g = 0): Pose {
  const b = Math.abs(s(T * 6.5 + g));
  return { y: -0.1 + 0.07 * b, torse: 0.46, tete: [0, -0.16], brasG: mb(-0.42, 0.1, -0.2), brasD: mb(-0.42, 0.1, -0.2), jambeG: mb(-0.3, 0.05, 0.5), jambeD: mb(-0.3, 0.05, 0.5) };
}
/** Elle montre un autre chemin, à sa droite, d'un grand geste (`k` : 0 → 1). */
export function poseMontre(T: number, g = 0, k = 1): Pose {
  return melPose(poseRepos(T, g), { y: 0, torse: 0.0, tete: [-0.75, -0.02], brasG: mb(0.04, 0.3, -0.05), brasD: mb(-0.25, 1.42, -0.05), jambeG: mb(0.03), jambeD: mb(-0.03) }, k);
}
/** Regard levé (vers les flèches) : tête en arrière, bras un peu ouverts. */
export function poseLeve(T: number, g = 0, lacet = 0, tang = -0.4): Pose {
  const p = poseRepos(T, g);
  return { ...p, torse: -0.04, tete: [lacet + s(T * 0.9 + g) * 0.04, tang], brasG: mb(-0.06, 0.16, -0.25), brasD: mb(-0.06, 0.16, -0.25) };
}
/** Ajoute une tête (lacet, tangage) à une pose. */
export const avecTete = (p: Pose, lacet: number, tang: number): Pose => ({ ...p, tete: [lacet, tang] });
