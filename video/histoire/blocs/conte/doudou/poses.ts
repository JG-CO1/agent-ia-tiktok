/**
 * « Allo doudou » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ;
 * torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; tête [lacet, tangage], tangage > 0 = regard baissé).
 * Les valeurs des bras (croisés, main à la bouche / à l'œil / sur le cœur, tenir un objet, lire) viennent d'une recherche de cinématique directe sur le squelette de l'avatar.
 * T = temps d'animation du personnage (respiration, gestes).
 */
import { HANCHE, melPose, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";
import { H_BANC } from "./monde";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose };

/** Décalage vertical du bassin d'un personnage d'échelle `e` assis sur le banc (les jambes pendent un peu : c'est un enfant). */
export const yAssis = (e: number) => H_BANC / e + 0.23 - HANCHE;

export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.1, resp(T, g, 0.02)] };
}
/** Debout, les bras le long du corps, qui regarde (la ville regarde Théo). */
export function poseRegarde(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.02, tete: [Math.sin(T * 0.5 + g) * 0.06, 0.04 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}
/** Assis sur le banc, les jambes qui pendent et balancent un peu ; les bras sont donnés par l'appelant. */
function assis(T: number, e: number, g: number): Pose {
  const b = Math.sin(T * 2.1 + g) * 0.1;
  return { y: yAssis(e), torse: 0.0, tete: [0, 0.04], jambeG: mb(-1.45, 0.04, 1.3 + b), jambeD: mb(-1.45, -0.04, 1.3 - b), brasG: mb(0.03, 0.08, -0.05), brasD: mb(0.03, 0.08, -0.05) };
}
/** Assis, bras croisés, la tête de côté (« je reste sur mon banc, les bras croisés »). `k` : 0 → 1 pour le geste de croiser. */
export function poseBoude(T: number, e: number, g = 0, k = 1): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.05 * k, tete: [0.42 * k, 0.08 * k + resp(T, g, 0.01)], brasG: mb(0.03 + (-1.05 - 0.03) * k, 0.08 + (-1.1 - 0.08) * k, -0.05 * (1 - k)), brasD: mb(0.03 + (-0.9 - 0.03) * k, 0.08 + (-0.9 - 0.08) * k, -0.05 * (1 - k)) };
}
/** Assis, bras croisés, qui lève les yeux vers Madame Lopez puis les rebaisse (variante : tête tournée vers elle). */
export function poseBoudeVers(T: number, e: number, g = 0, lacet = 0.7, haut = 0) {
  const p = poseBoude(T, e, g, 1);
  return { ...p, tete: [lacet, 0.04 - haut] as [number, number] };
}
/** Assis, la tête dans les mains (le chagrin, « maman est morte ») : la main droite tombe sur le cœur. */
export function poseCoeurAssis(T: number, e: number, g = 0, k = 1): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.1 * k, tete: [0.1 * k, 0.32 * k], brasG: mb(0.03, 0.08, -0.05), brasD: mb(0.03 + (-1.2 - 0.03) * k, 0.08 + (-1.1 - 0.08) * k, -0.05 * (1 - k)) };
}
/** Debout, les deux mains au chaud devant le torse, qui tiennent le téléphone jouet (k : 0 → 1). */
export function poseTientTel(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.1 * k, tete: [0, 0.4 * k + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03 - 1.13 * k, 0.08 - 0.78 * k, -0.05 * (1 - k)), brasD: mb(0.03 - 1.13 * k, 0.08 - 0.78 * k, -0.05 * (1 - k)) };
}
/** Penché sur le bureau : il ouvre le tiroir du bas (la main droite en avant, la tête baissée). k : 0 → 1. */
export function poseTiroir(T: number, k = 1, g = 0): Pose {
  return { y: -0.1 * k, torse: 0.55 * k, tete: [0.1, 0.5 * k], jambeG: mb(-0.35 * k, 0.07, 0.5 * k), jambeD: mb(-0.2 * k, 0.07, 0.3 * k), brasG: mb(0.03 - 0.9 * k, 0.08, -0.25 * k), brasD: mb(0.03 - 1.1 * k, 0.1, -0.15 * k + Math.sin(T * 5 + g) * 0.04 * k) };
}
/** Penché sur le bureau, les mains de chaque côté de la lettre, qui lit (k : 0 → 1). */
export function poseLit(T: number, k = 1, g = 0): Pose {
  return { y: -0.02 * k, torse: 0.5 * k, tete: [Math.sin(T * 0.8 + g) * 0.1, 0.55 * k], jambeG: mb(-0.06, 0.07, 0.1 * k), jambeD: mb(0.06, 0.07, 0.1 * k), brasG: mb(0.03 - 1.0 * k, 0.08 + 0.25 * k, -0.55 * k), brasD: mb(0.03 - 1.0 * k, 0.08 + 0.25 * k, -0.55 * k) };
}
/** Debout, la main sur la bouche (stupeur). */
export function poseBouche(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.04 * k, tete: [0, 0.1 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 2.18 * k, 0.08 - 0.93 * k, -0.05 * (1 - k) + 0.1 * k + Math.sin(T * 3 + g) * 0.01) };
}
/** Debout, la main à l'œil (il essuie une larme). */
export function poseOeil(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.05 * k, tete: [0.1 * k, 0.28 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 2.38 * k, 0.08 - 0.68 * k, 0.05 * k + Math.sin(T * 6 + g) * 0.04 * k) };
}
/** Debout, la main sur le cœur. */
export function poseCoeur(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.05 * k, tete: [0, 0.3 * k + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 1.23 * k, 0.08 - 1.18 * k, 0.05 * k) };
}
/** Debout, bras croisés (Théo debout, dans le hall). */
export function poseCroises(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: 0.03 * k, tete: [Math.sin(T * 0.5 + g) * 0.06, 0.05 + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03 - 1.08 * k, 0.08 - 1.18 * k, -0.05 * (1 - k)), brasD: mb(0.03 - 0.93 * k, 0.08 - 0.98 * k, -0.05 * (1 - k)) };
}
/** Debout, qui marche sur la pointe des pieds en regardant autour (il se glisse dans la mairie). */
export function poseFurtif(T: number, g = 0): Pose {
  return { y: -0.1, torse: 0.18, tete: [Math.sin(T * 1.6 + g) * 0.5, 0.1], jambeG: mb(-0.12, 0.07, 0.3), jambeD: mb(0.1, 0.07, 0.3), brasG: mb(-0.35, 0.08, -0.5), brasD: mb(-0.35, 0.08, -0.5) };
}
/** Debout, la tête levée vers l'horloge. */
export function poseLeveLaTete(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: -0.05 * k, tete: [0.05 * Math.sin(T * 0.7 + g), -0.4 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}
/** Madame Lopez : mains sur les hanches, elle soupire (poitrine qui monte et retombe, tête qui secoue doucement). */
export function poseSoupire(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 1.3 + g);
  return { y: -0.02, torse: 0.02 + 0.05 * s * k, tete: [0.08 * Math.sin(T * 1.1), 0.15 + 0.1 * s * k], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(0.15, 0.7 * k + 0.09 * (1 - k), -0.95 * k), brasD: mb(0.15, 0.7 * k + 0.09 * (1 - k), -0.95 * k) };
}
/** Madame Lopez : le doigt levé qui gronde doucement (« Théo, tu as oublié quelqu'un »), l'autre main sur la hanche. */
export function poseGronde(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 6 + g) * 0.1 * k;
  return { y: -0.02, torse: 0.08 * k, tete: [0.05, 0.1], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(0.15, 0.7 * k + 0.09 * (1 - k), -0.95 * k), brasD: mb(0.03 - 1.5 * k + s, 0.08 + 0.2 * k, -0.35 * k) };
}
/** Debout, la main en cornet à l'oreille (statique, pour le fantôme doré de maman), un léger balancement. */
export function poseOreille(T: number, g = 0, cote: 1 | -1 = -1): Pose {
  const sw = Math.sin(T * 1.6 + g) * 0.03;
  const A = mb(-1.9, -0.45, -1.9);
  const R = mb(0.03, 0.09, -0.05);
  return { y: -0.02, torse: 0.02, tete: [0.1, 0.06], roulisTete: -0.16 * cote + sw, jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: cote === 1 ? A : R, brasD: cote === -1 ? A : R };
}
/** Maman qui tend la main (elle est derrière lui, ses doigts effleurent son épaule) : bras vers le haut et l'avant. */
export function poseEffleure(T: number, g = 0): Pose {
  return { y: 0, torse: 0.02, tete: [-0.2, 0.18], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.75 + Math.sin(T * 1.3 + g) * 0.03, 0.55, -0.35), brasD: mb(0.03, 0.09, -0.05) };
}
/** Bébé : debout, il se tient à la main de maman et gesticule. */
export function poseBebe(T: number, g = 0): Pose {
  const s = Math.sin(T * 5 + g);
  return { y: -0.04, torse: 0.02, tete: [0.1 * s, -0.1], jambeG: mb(-0.1 + 0.2 * s, 0.14, 0.15), jambeD: mb(-0.1 - 0.2 * s, 0.14, 0.15), brasG: mb(-0.5, 0.45, -0.3), brasD: mb(-1.2, 0.35, -0.4) };
}

/** Passe de la pose assise à la pose debout (Théo se lève) : mélange k de `a` (assis) vers `b` (debout). */
export const melP = melPose;
