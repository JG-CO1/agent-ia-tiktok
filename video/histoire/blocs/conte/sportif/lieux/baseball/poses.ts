/**
 * Lieu « baseball » — poses de baseball : position de frappeur, élan, lancer (balancement, foulée, relâché), réceptionneur accroupi, joueur de champ prêt,
 * arbitre penché, course. Convention de l'avatar : bras `x` négatif = vers l'avant (−π/2 = horizontal, −π = vertical), `pli` = coude (négatif = plié vers l'avant) ;
 * jambe `x` négatif = vers l'avant, `pli` positif = genou fléchi.
 */
import { type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../../../avatar";
import { poseCourse } from "../../../../ville/anim";
import { entre, lisse } from "../../../../maths";

export { poseDebout, poseMarche, poseCourse, melPose };
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));

/** Interpolation de poses clés (k de 0 à 1 : lissé entre deux clés voisines). */
export function anime(k: number, cles: Array<[number, Pose]>): Pose {
  if (k <= cles[0][0]) return cles[0][1];
  for (let i = 0; i < cles.length - 1; i++) {
    const [t0, p0] = cles[i];
    const [t1, p1] = cles[i + 1];
    if (k < t1) return melPose(p0, p1, lisse((k - t0) / (t1 - t0)));
  }
  return cles[cles.length - 1][1];
}
/** Même chose pour une valeur scalaire. */
export function scal(k: number, cles: Array<[number, number]>): number {
  if (k <= cles[0][0]) return cles[0][1];
  for (let i = 0; i < cles.length - 1; i++) {
    const [t0, v0] = cles[i];
    const [t1, v1] = cles[i + 1];
    if (k < t1) return v0 + (v1 - v0) * lisse((k - t0) / (t1 - t0));
  }
  return cles[cles.length - 1][1];
}

/** Position de frappeur : jambes écartées et fléchies, mains près de l'épaule arrière, batte levée derrière la tête. */
export function poseFrappeur(T: number): Pose {
  const r = Math.sin(T * 3.1) * 0.02;
  return { y: -0.16, torse: 0.2, tete: [0.0, 0.05], jambeG: mb(-0.2 + r, 0.2, 0.55), jambeD: mb(0.1 - r, 0.22, 0.55), brasG: mb(-1.55, 0.05, -1.5), brasD: mb(-1.7, -0.1, -1.6) };
}
/** Élan : k de 0 à 1 (chargement, rotation du buste, finition). Le lacet du corps est géré à part (`ryElan`). */
export function poseElan(k: number): Pose {
  return anime(k, [
    [0, poseFrappeur(0)],
    [0.28, { y: -0.2, torse: 0.1, tete: [0, 0.05], jambeG: mb(-0.1, 0.25, 0.6), jambeD: mb(0.25, 0.25, 0.6), brasG: mb(-1.35, 0.05, -1.7), brasD: mb(-1.5, -0.1, -1.7) }],
    [0.55, { y: -0.12, torse: 0.2, tete: [0, 0.1], jambeG: mb(-0.35, 0.18, 0.35), jambeD: mb(0.1, 0.2, 0.4), brasG: mb(-1.5, 0.05, -0.08), brasD: mb(-1.55, -0.05, -0.05) }],
    [0.8, { y: -0.08, torse: 0.1, tete: [0.4, 0], jambeG: mb(-0.3, 0.15, 0.2), jambeD: mb(0.2, 0.15, 0.8), brasG: mb(-1.5, 0.15, -0.5), brasD: mb(-1.2, -0.1, -1.6) }],
    [1, { y: -0.04, torse: 0.0, tete: [0.5, 0], jambeG: mb(-0.2, 0.1, 0.2), jambeD: mb(0.1, 0.1, 0.4), brasG: mb(-2.3, 0.2, -1.0), brasD: mb(-2.0, -0.1, -1.6) }],
  ]);
}
/** Lacet relatif du frappeur pendant l'élan (rad) : du buste tourné vers le marbre au buste face au lanceur. */
export const ryElan = (k: number) => scal(k, [[0, 0], [0.28, -0.35], [0.55, 0.3], [0.8, 1.2], [1, 1.7]]);

/** Lancer : k de 0 à 1 (balancement, jambe levée, foulée, bras armé, relâché vers k = 0,66, finition). */
export function poseLancer(k: number): Pose {
  return anime(k, [
    [0, { y: 0, torse: 0, tete: [0, 0], jambeG: mb(0), jambeD: mb(0), brasG: mb(-0.95, 0.1, -1.3), brasD: mb(-0.95, -0.1, -1.3) }],
    [0.3, { y: -0.02, torse: -0.12, tete: [0, 0], jambeG: mb(-1.5, 0, 1.7), jambeD: mb(0, 0.05, 0.12), brasG: mb(-2.2, 0.1, -0.5), brasD: mb(-2.4, -0.1, -0.5) }],
    [0.5, { y: -0.12, torse: 0.1, tete: [0, 0], jambeG: mb(-0.8, 0.1, 0.12), jambeD: mb(0.55, 0.05, 0.3), brasG: mb(-1.55, 0.35, -0.2), brasD: mb(1.15, 0.5, -0.35) }],
    [0.66, { y: -0.2, torse: 0.55, tete: [0, 0.1], jambeG: mb(-1.0, 0.05, 0.45), jambeD: mb(0.35, 0.05, 0.35), brasG: mb(-0.6, 0.45, -0.2), brasD: mb(-2.05, 0.1, -0.1) }],
    [1, { y: -0.12, torse: 0.7, tete: [0, 0.15], jambeG: mb(-0.8, 0.05, 0.4), jambeD: mb(-0.5, 0, 1.0), brasG: mb(-0.5, 0.3, -0.4), brasD: mb(-0.5, -0.3, -0.5) }],
  ]);
}
/** Lanceur à l'arrêt, regard vers le marbre, balle dans le gant devant la poitrine. */
export const poseLanceurAttente = (T: number): Pose => ({ ...poseDebout(T), torse: 0.1, tete: [0, 0.05], brasG: mb(-0.95, 0.1, -1.3), brasD: mb(-0.95, -0.1, -1.3) });

/** Réceptionneur accroupi, gant tendu devant. */
export function poseReceveur(T: number): Pose {
  const r = Math.sin(T * 2) * 0.02;
  return { y: -0.7, torse: 0.25, tete: [0, -0.2], jambeG: mb(-1.55, 0.3, 2.2), jambeD: mb(-1.55, -0.3, 2.2), brasG: mb(-1.35 + r, 0.12, -0.4), brasD: mb(-0.8, -0.1, -0.6) };
}
/** Réceptionneur qui capte (le gant claque). */
export const poseReceveurPrise = (): Pose => ({ ...poseReceveur(0), brasG: mb(-1.45, 0.1, -0.3) });
/** Joueur de champ, prêt : jambes fléchies, buste penché, bras pendants devant. */
export function posePret(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.4 + g) * 0.02;
  return { y: -0.28, torse: 0.4, tete: [0, -0.3], jambeG: mb(-0.35, 0.2, 0.75), jambeD: mb(-0.2, 0.2, 0.75), brasG: mb(-0.55 + r, 0.2, -0.5), brasD: mb(-0.55 - r, 0.2, -0.5) };
}
/** Joueur de champ qui lance (bras armé puis envoyé), k de 0 à 1. */
export function poseRelance(k: number): Pose {
  return anime(k, [
    [0, posePret(0)],
    [0.4, { y: -0.12, torse: 0.1, tete: [0, 0], jambeG: mb(-0.5, 0.1, 0.3), jambeD: mb(0.3, 0.1, 0.4), brasG: mb(-1.5, 0.3, -0.2), brasD: mb(1.0, 0.5, -0.3) }],
    [0.7, { y: -0.2, torse: 0.5, tete: [0, 0.1], jambeG: mb(-0.9, 0.05, 0.4), jambeD: mb(0.3, 0.05, 0.3), brasG: mb(-0.6, 0.4, -0.2), brasD: mb(-2.0, 0.1, -0.1) }],
    [1, { y: -0.1, torse: 0.6, tete: [0, 0.1], jambeG: mb(-0.7, 0.05, 0.3), jambeD: mb(-0.3, 0, 0.8), brasG: mb(-0.5, 0.3, -0.3), brasD: mb(-0.6, -0.3, -0.4) }],
  ]);
}
/** Arbitre derrière le réceptionneur : penché en avant, mains sur les genoux. */
export function poseArbitre(T: number): Pose {
  const r = Math.sin(T * 1.3) * 0.015;
  return { y: -0.3, torse: 0.55, tete: [0, -0.35], jambeG: mb(-0.6 + r, 0.12, 0.9), jambeD: mb(-0.6 - r, 0.12, 0.9), brasG: mb(-0.5, 0.1, -0.9), brasD: mb(-0.5, 0.1, -0.9) };
}
/** Assis sur le banc d'un abri : coudes sur les genoux, regard vers le terrain. */
export function poseBanc(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.02;
  return { y: 1.05 - 0.95, torse: 0.35, tete: [Math.sin(T * 0.4 + g) * 0.2, -0.1], jambeG: mb(-1.45, 0.05, 1.3), jambeD: mb(-1.45, -0.05, 1.3), brasG: mb(-0.9 + r, 0.05, -1.0), brasD: mb(-0.9 - r, -0.05, -1.0) };
}
/** Marche, batte à la main, d'un pas tranquille. */
export const poseMarcheBatte = (phase: number): Pose => ({ ...poseMarche(phase, 0.85), brasD: mb(-0.35, 0.05, -0.35) });
