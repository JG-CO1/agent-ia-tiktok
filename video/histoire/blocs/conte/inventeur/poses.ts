/**
 * « Dans cette ville, TOUT existait déjà » (humour) — poses des personnages : enthousiasme du héros (bras grands ouverts, trépignement), appui sur le bouton, présentation d'un objet,
 * parapluie, mains dans le dos des habitants très sérieux, sandwich à deux mains, téléphone à l'oreille, bisou, tremblement, lancer de banc, cri, fou rire, épuisement, salut du joueur.
 * Les angles suivent la convention de l'avatar : bras `x` négatif = vers l'avant/le haut, `z` = écart latéral (positif = vers l'extérieur), `pli` = coude.
 * Fonctions de fenêtre (`fen`, `imp`, `saut`) importées de « Je reviens » pour caler les gestes sur les mots.
 */
import { type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../avatar";
import { fen, imp, k01, saut, trembl, poseAuPas, poseCoursePanique, poseCroise, poseDoigtHaut, poseEssouffle, poseFurie, posePoches, poseQuoi, poseShrug, poseSprint, poseCourse, poseHausse, posePanique } from "../jereviens/poses";

export { fen, imp, k01, saut, trembl, melPose, poseDebout, poseMarche, poseAuPas, poseCoursePanique, poseCroise, poseDoigtHaut, poseEssouffle, poseFurie, posePoches, poseQuoi, poseShrug, poseSprint, poseCourse, poseHausse, posePanique };
export const PI = Math.PI;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const mix = (a: Pose, b: Pose, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : melPose(a, b, k));

/** Enthousiasme : bras grands ouverts qui s'agitent, petits sauts sur place. */
export function poseEnthou(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 7 + g);
  return { ...poseDebout(T, g), y: Math.abs(Math.sin(T * 5.5 + g)) * 0.07 * k, torse: -0.06 * k, tete: [0, -0.06 * k], brasG: mb(-1.0 * k + s * 0.2, 1.05 * k, -0.35 * k), brasD: mb(-1.0 * k - s * 0.2, 1.05 * k, -0.35 * k), jambeG: mb(0, 0.1 * k, 0), jambeD: mb(0, 0.1 * k, 0) };
}
/** Présente un objet de la main droite tendue (côté +x de l'écran si le personnage regarde la caméra), l'autre main sur la hanche. */
export function posePresente(T: number, g = 0, k = 1, cote: "D" | "G" = "G"): Pose {
  const w = Math.sin(T * 3 + g) * 0.06 * k;
  const bras = mb(-0.9 * k + w, 1.05 * k, -0.25 * k);
  const hanche = mb(0.2 * k, 0.6 * k, -1.7 * k);
  return { ...poseDebout(T, g), torse: 0.05 * k, brasG: cote === "G" ? bras : hanche, brasD: cote === "D" ? bras : hanche };
}
/** Appuie sur un gros bouton : le bras tendu vers l'avant-bas, buste penché ; `k` = enfoncement (0 = approche, 1 = appuyé). */
export function poseAppuie(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), torse: 0.28 + 0.12 * k, tete: [0, 0.1], y: -0.1 * k, brasD: mb(-1.55 + 0.25 * k, -0.1, -0.4 + 0.3 * k), brasG: mb(0.3, 0.55, -0.7), jambeG: mb(-0.1, 0.05, 0.2), jambeD: mb(0.3, 0.0, 0.2) };
}
/** Mains dans le dos, buste droit : l'habitant très sérieux. */
export function poseDos(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.015;
  return { ...poseDebout(T, g), torse: -0.03 * k, brasG: mb(0.55 * k + r, 0.12 * k, -0.15), brasD: mb(0.55 * k - r, 0.12 * k, -0.15), tete: [0, 0] };
}
/** Tient un parapluie levé à bout de bras (main droite), l'autre bras le long du corps. */
export function poseParapluie(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.02;
  return { ...poseDebout(T, g), torse: -0.02, brasD: mb(-0.55 * k, 0.45 * k + r, -1.8 * k), brasG: mb(0.1, 0.12, -0.15), tete: [0, 0] };
}
/** Un sandwich tenu à deux mains devant soi. */
export function poseSandwich(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 6 + g) * 0.03 * k;
  return { ...poseDebout(T, g), torse: -0.04 * k, brasG: mb(-1.15 * k + r, 0.1, -1.3 * k), brasD: mb(-1.15 * k - r, 0.1, -1.3 * k) };
}
/** Téléphone collé à l'oreille (main droite), l'autre main qui gesticule. */
export function poseTelephone(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 5 + g) * 0.18 * k;
  return { ...poseDebout(T, g), tete: [0, 0], brasD: mb(-0.55 * k, 0.55 * k, -2.55 * k), brasG: mb(-0.8 * k + w, 0.8 * k, -0.7 * k) };
}
/** Bisou : la mère sur la pointe des pieds, bras qui enlacent, buste penché vers sa gauche. */
export function poseBisou(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 9 + g) * 0.03 * k;
  return { ...poseDebout(T, g), y: 0.14 * k, torse: 0.16 * k, tete: [0, 0], roulisTete: 0.25 * k, jambeG: mb(0.05, 0.05, 0.1), jambeD: mb(-0.2 * k, 0.05, 0.5 * k), brasG: mb(-1.2 * k + r, -0.3 * k, -0.6 * k), brasD: mb(-1.5 * k - r, 0.2 * k, -0.4 * k) };
}
/** Sac à main au creux du coude (la mère calme). */
export function poseSac(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return { ...poseDebout(T, g), brasD: mb(-0.55 * k, 0.12, -1.35 * k + r), brasG: mb(0.05, 0.08, -0.1), tete: [0, 0] };
}
/** Tremblement de peur / de rage : tout vibre, genoux pliés, bras raides. */
export function poseTremble(T: number, g = 0, k = 1): Pose {
  const f = Math.sin(T * 41 + g) * 0.1 * k;
  const h = Math.sin(T * 33 + 1) * 0.1 * k;
  return { ...poseDebout(T, g), y: -0.12 * k + Math.sin(T * 47) * 0.03 * k, torse: 0.12 * k + f * 0.5, tete: [h, 0.08 * k], jambeG: mb(0.0, 0.1, 0.35 * k + h), jambeD: mb(0.0, 0.1, 0.35 * k - h), brasG: mb(-0.5 * k + f, 0.35 * k, -1.7 * k), brasD: mb(-0.5 * k - f, 0.35 * k, -1.7 * k) };
}
/** Le craquage : poings crispés levés, buste en arrière, tête rejetée, tremblements violents. */
export function poseCrie(T: number, g = 0, k = 1): Pose {
  const f = Math.sin(T * 37 + g) * 0.18 * k;
  return { ...poseDebout(T, g), y: Math.abs(Math.sin(T * 14)) * 0.12 * k - 0.08 * k, torse: -0.28 * k + f * 0.3, tete: [Math.sin(T * 29) * 0.2 * k, -0.35 * k], jambeG: mb(0, 0.18 * k, 0.3 * k), jambeD: mb(0, 0.18 * k, 0.3 * k), brasG: mb(-2.7 * k + f, 0.95 * k, -0.6 * k), brasD: mb(-2.7 * k - f, 0.95 * k, -0.6 * k) };
}
/** Attrape un banc à deux mains (penché, bras vers le bas-avant), puis le lève au-dessus de la tête ; `k` = 0 : à terre, 1 : au-dessus de la tête. */
export function poseBanc(T: number, g = 0, k = 0): Pose {
  const f = Math.sin(T * 40 + g) * 0.08;
  return { ...poseDebout(T, g), y: -0.1 + 0.1 * k, torse: 0.5 * (1 - k) - 0.2 * k, tete: [f, 0.15 * (1 - k)], jambeG: mb(-0.1, 0.12, 0.3 * (1 - k)), jambeD: mb(0.1, 0.12, 0.3 * (1 - k)), brasG: mb(-0.95 - 1.55 * k, 0.2, -0.3 - 0.3 * k), brasD: mb(-0.95 - 1.55 * k, 0.2, -0.3 - 0.3 * k) };
}
/** Lancer : bras vers l'avant, buste qui bascule (k = 0 : armé, 1 : lancé). */
export function poseLance(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), torse: -0.35 + 0.8 * k, tete: [0, 0.1 * k], y: -0.08, jambeG: mb(0.3 * k, 0.1, 0.4 * (1 - k)), jambeD: mb(-0.4 * (1 - k), 0.1, 0.3), brasG: mb(-2.9 + 1.7 * k, 0.4, -0.3), brasD: mb(-2.9 + 1.7 * k, 0.4, -0.3) };
}
/** Fou rire : plié en deux, mains sur le ventre, secousses. */
export function poseRit(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 22 + g);
  return { ...poseDebout(T, g), y: -0.06 * k + Math.abs(s) * 0.06 * k, torse: 0.34 * k + s * 0.08 * k, tete: [0, -0.3 * k + s * 0.1 * k], brasG: mb(-0.6 * k, 0.1, -1.2 * k), brasD: mb(-0.6 * k, 0.1, -1.2 * k), jambeG: mb(0, 0.05, 0.2 * k), jambeD: mb(0, 0.05, 0.2 * k) };
}
/** Épuisé, mécanique : épaules tombantes, bras ballants, tête basse, léger balancement. */
export function poseEpuise(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.04;
  return { ...poseDebout(T, g), y: -0.1 * k, torse: 0.3 * k + r, tete: [0, 0.22 * k], brasG: mb(0.15 * k, 0.12, -0.15), brasD: mb(0.15 * k, 0.12, -0.15), jambeG: mb(0, 0.05, 0.1 * k), jambeD: mb(0, 0.05, 0.1 * k) };
}
/** Salut joyeux (le joueur) : un bras qui salue en l'air, l'autre qui tient la manette. */
export function poseSalut(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 9 + g) * 0.3 * k;
  return { ...poseDebout(T, g), brasD: mb(-2.5 * k, 0.55 * k + w, -0.25 * k), brasG: mb(-0.7 * k, 0.12, -1.2 * k) };
}
/** Manette à deux mains devant la poitrine (joueur). */
export function poseManette(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 8 + g) * 0.03 * k;
  return { ...poseDebout(T, g), torse: 0.04 * k, tete: [0, 0], brasG: mb(-1.0 * k + r, 0.15, -1.55 * k), brasD: mb(-1.0 * k - r, 0.15, -1.55 * k) };
}
/** Montre du doigt (bras tendu horizontalement). */
export function poseMontre(T: number, g = 0, k = 1, cote: "D" | "G" = "D"): Pose {
  const bras = mb(-1.55 * k, 0.05, -0.05);
  return { ...poseDebout(T, g), brasD: cote === "D" ? bras : mb(0.1, 0.1, -0.1), brasG: cote === "G" ? bras : mb(0.1, 0.1, -0.1) };
}
/** Course de la mère avec son sac : bras droit plié qui serre le sac, jupe qui vole. */
export function poseCourseSac(phase: number): Pose {
  const p = poseCourse(phase);
  return { ...p, torse: 0.2, brasD: mb(-0.55, 0.12, -1.45), brasG: mb(Math.sin(phase) * 1.0, 0.1, -0.95) };
}
/** Bras en croix, vers le ciel (invoque la pluie, le soleil). */
export function poseCiel(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 6 + g) * 0.12 * k;
  return { ...poseDebout(T, g), torse: -0.12 * k, tete: [0, -0.35 * k], brasG: mb(-2.75 * k + w, 0.55 * k, -0.2), brasD: mb(-2.75 * k - w, 0.55 * k, -0.2) };
}
/** Ravi, mais crispé : le sourire nerveux (épaules remontées, mains jointes). */
export function poseNerveux(T: number, g = 0, k = 1): Pose {
  const f = Math.sin(T * 16 + g) * 0.04 * k;
  return { ...poseDebout(T, g), y: 0.04 * k, torse: 0.04 * k, brasG: mb(-0.8 * k + f, 0.1, -1.55 * k), brasD: mb(-0.8 * k - f, 0.1, -1.55 * k), tete: [0, 0] };
}
/** Choc : projeté vers l'avant, bras écartés (coup de porte dans les fesses). */
export function poseChoc(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), y: 0.1 * k, torse: 0.5 * k, tete: [0, -0.2 * k], brasG: mb(-1.5 * k, 0.9 * k, -0.1), brasD: mb(-1.5 * k, 0.9 * k, -0.1), jambeG: mb(0.5 * k, 0.1, 0.1), jambeD: mb(-0.6 * k, 0.1, 0.3) };
}
/** Bouche pleine : mâche en tenant le sandwich d'une main. */
export function poseMange(T: number, g = 0, k = 1): Pose {
  const c = Math.sin(T * 12 + g) * 0.05 * k;
  return { ...poseDebout(T, g), tete: [0, 0.05 + c], brasD: mb(-1.1 * k, -0.1, -1.7 * k), brasG: mb(0.1, 0.12, -0.15) };
}
/** Se frotte les fesses (l'habitant qui a pris la porte). */
export function poseFrotte(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 10 + g) * 0.12 * k;
  return { ...poseDebout(T, g), torse: 0.06 * k, brasG: mb(0.75 * k + w, 0.3, -0.15), brasD: mb(0.1, 0.1, -0.1) };
}
