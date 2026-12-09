/**
 * « Règle n°6 » (immeuble) — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ;
 * torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; tête [lacet, tangage], lacet > 0 = vers sa gauche, tangage > 0 = regard baissé).
 * T = temps d'animation du personnage (respiration, gestes) ; k = intensité 0 → 1.
 */
import { melPose, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose };

/** Debout, au repos, qui regarde autour de lui. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.14, resp(T, g, 0.02)] };
}
/** Debout, regard fixe, bras le long du corps. */
export function poseRegarde(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.02, tete: [Math.sin(T * 0.5 + g) * 0.04, 0.04 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}
/** Debout, abattu : épaules tombantes, tête basse (`k` : 0 → 1). */
export function poseAbattu(T: number, g = 0, k = 1): Pose {
  return { y: -0.03 * k, torse: 0.1 * k, tete: [0.1 * Math.sin(T * 0.6 + g) * k, 0.22 * k + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.08), brasD: mb(0.03, 0.09, -0.08) };
}
/** Debout, qui rit à gorge déployée : buste renversé, tête levée, une main sur le ventre, secousses. */
export function poseRit(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 17 + g * 3);
  return {
    y: Math.abs(s) * 0.07 * k,
    torse: -0.2 * k + s * 0.05 * k,
    tete: [Math.sin(T * 3 + g) * 0.2, -0.32 * k],
    jambeG: mb(-0.04, 0.12),
    jambeD: mb(0.04, 0.12),
    brasG: mb(-0.85 * k, 0.1, -1.1 * k),
    brasD: mb(-0.3 * k + s * 0.1 * k, 0.5 * k, -0.3 * k),
  };
}
/** Debout, le bras droit tendu vers l'avant (il montre du doigt). */
export function poseMontre(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.05 * k, tete: [0, 0.02], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 1.5 * k + Math.sin(T * 8 + g) * 0.05 * k, 0.12 + 0.2 * k, -0.04) };
}
/** Debout, les deux bras levés vers le ciel, paumes ouvertes (pouvoir qui soulève). */
export function poseLeve(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 5 + g) * 0.06;
  return { y: 0.02 * k, torse: -0.1 * k, tete: [0, -0.3 * k], jambeG: mb(-0.05, 0.14), jambeD: mb(0.05, 0.14), brasG: mb(0.03 - 2.7 * k + s, 0.05 + 0.4 * k, -0.15 * k), brasD: mb(0.03 - 2.7 * k - s, 0.05 + 0.4 * k, -0.15 * k) };
}
/** Debout, les bras écartés vers l'avant comme pour retenir un poids qui lui échappe. */
export function poseRetient(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 24 + g) * 0.05 * k;
  return { y: -0.04 * k, torse: 0.2 * k, tete: [0, 0.1], jambeG: mb(-0.5 * k, 0.15), jambeD: mb(0.3 * k, 0.15), brasG: mb(-1.5 * k + s, 0.3 * k, -0.1), brasD: mb(-1.5 * k - s, 0.3 * k, -0.1) };
}
/** Voltige : à plat vers l'avant (le corps est incliné par `rx`), bras tendus devant, jambes droites. */
export function poseVol(T: number, g = 0): Pose {
  const s = Math.sin(T * 6 + g) * 0.05;
  return { y: 0, torse: 0, tete: [0, -0.5], jambeG: mb(0.25 + s, 0.05), jambeD: mb(0.3 - s, -0.05), brasG: mb(-3.0, 0.18), brasD: mb(-3.0, 0.18) };
}
/** Il tombe : bras et jambes écartés, tête en arrière. */
export function poseChute(T: number, g = 0): Pose {
  const s = Math.sin(T * 14 + g) * 0.2;
  return { y: 0, torse: 0.05, tete: [0.2, -0.4], jambeG: mb(-0.5 + s, 0.7), jambeD: mb(-0.3 - s, 0.7), brasG: mb(-2.2 + s, 0.9, -0.1), brasD: mb(-2.4 - s, 0.9, -0.1) };
}
/** Allongé sur le dos, sonné (le corps est couché par `rx`). */
export function poseSonne(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [0.3, 0.1 + resp(T, g, 0.02)], jambeG: mb(0.05, 0.2), jambeD: mb(0.0, 0.3), brasG: mb(0.1, 0.5), brasD: mb(0.2, 0.6) };
}
/** Accroupi face à un enfant (genou à terre), les bras un peu ouverts vers lui. */
export function poseAccroupi(T: number, g = 0, k = 1): Pose {
  return { y: -0.62 * k, torse: 0.12 * k, tete: [0.05 * Math.sin(T * 0.8 + g), 0.12 * k], jambeG: mb(-1.55 * k, 0.05, 2.2 * k), jambeD: mb(-0.2 * k, -0.05, 1.7 * k), brasG: mb(-0.9 * k, 0.18, -0.35 * k), brasD: mb(-1.0 * k, 0.12, -0.3 * k) };
}
/** Maman ouvre ses bras pour serrer l'enfant contre elle (`k` : 0 → 1). */
export function poseOuvre(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.06 * k, tete: [0, 0.12 * k + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(-0.95 * k, 0.75 * k, -0.2), brasD: mb(-0.95 * k, 0.75 * k, -0.2) };
}
/** Étreinte : les deux bras ramenés autour de l'autre. */
export function poseEtreint(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return { y: -0.02 * k, torse: 0.1 * k, tete: [0.25 * k, 0.15 * k + r], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(-1.1 * k, -0.25 * k, -0.85 * k), brasD: mb(-1.1 * k, -0.25 * k, -0.85 * k) };
}
/** À genoux, la main droite à plat devant lui, posée sur le plateau (`k` : 0 → 1). */
export function poseMainPlateau(T: number, g = 0, k = 1): Pose {
  return { y: -0.5 * k, torse: 0.4 * k, tete: [0.15 * k, 0.28 * k], jambeG: mb(-1.5 * k, 0.05, 2.1 * k), jambeD: mb(-0.3 * k, -0.05, 1.8 * k), brasG: mb(0.0, 0.2, -0.2), brasD: mb(-1.05 * k, 0.05, 0.0) };
}
/** Debout, la main sur le cœur (maman) ou sur la bouche, secoué d'émotion. */
export function poseCoeur(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.05 * k, tete: [0.08 * Math.sin(T * 0.7 + g), 0.14 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 1.45 * k, 0.1 - 0.15 * k, -2.0 * k) };
}
/** Debout, bras écartés vers le sol, haletante (maman qui court). */
export function poseEssouflle(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 9 + g);
  return { y: r * 0.03 * k, torse: 0.2 * k + r * 0.05 * k, tete: [0, 0.12], jambeG: mb(-0.1, 0.07), jambeD: mb(0.1, 0.07), brasG: mb(0.0, 0.12, -0.2), brasD: mb(0.0, 0.12, -0.2) };
}
/** Debout, les bras serrés contre soi, apeuré, qui regarde autour (secousse). */
export function poseApeure(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 30 + g) * 0.025 * k;
  return { y: -0.06 * k, torse: 0.18 * k, tete: [Math.sin(T * 2.2 + g) * 0.4, 0.05], jambeG: mb(-0.2 * k + s, 0.12), jambeD: mb(0.2 * k - s, 0.12), brasG: mb(-0.6 * k, 0.05, -1.3 * k), brasD: mb(-0.6 * k, 0.05, -1.3 * k) };
}
/** Debout, regarde ses mains (pouvoir qui revient) : les deux mains à hauteur de poitrine, paumes ouvertes. */
export function poseMains(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 7 + g) * 0.04;
  return { y: 0, torse: 0.08 * k, tete: [0, 0.28 * k], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.1 * k + s, 0.15, -1.2 * k), brasD: mb(-1.1 * k - s, 0.15, -1.2 * k) };
}
/** Assis à la table : mains posées, qui parle ou écoute (`k` : amplitude du geste). */
export function poseTable(base: Pose, T: number, g = 0, k = 0, cote: 1 | -1 = 1): Pose {
  const s = Math.sin(T * 3.1 + g) * 0.08;
  const geste = mb(-1.15 + s, 0.2, -0.9);
  const pose = mb(-0.75, 0.1, -0.75);
  return { ...base, torse: 0.05 + 0.03 * k, brasG: cote === 1 ? geste : pose, brasD: cote === -1 ? geste : pose };
}
/** Debout, la main tendue (pour retenir quelqu'un, ou arrêter une porte qui se ferme). */
export function poseTend(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.1 * k, tete: [0, 0.05], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 1.7 * k + Math.sin(T * 5 + g) * 0.03, 0.1, -0.12) };
}
/** Debout, un pas de côté, les mains sur les hanches ou croisées, froid (papa). */
export function poseFroid(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: -0.04 * k, tete: [0.15 * k, -0.08 * k], jambeG: mb(-0.03, 0.1), jambeD: mb(0.03, 0.1), brasG: mb(-0.8 * k, -0.1 * k, -1.7 * k), brasD: mb(-0.8 * k, -0.1 * k, -1.7 * k) };
}
/** Debout, la main posée sur la paume de l'autre : rassure (maman pose la main sur l'épaule). */
export function poseRassure(T: number, g = 0, k = 1): Pose {
  return { y: -0.04 * k, torse: 0.08 * k, tete: [0, 0.1 * k + resp(T, g, 0.01)], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 1.0 * k, 0.1, -0.6 * k) };
}
