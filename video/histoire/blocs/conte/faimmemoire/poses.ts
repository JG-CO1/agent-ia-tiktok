/**
 * « Faim-mémoire » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard baissé) et géométrie du bout de la main (pour poser
 * un objet libre exactement dans la main d'un personnage : cloche, gélule, pomme, verre, serpillière).
 */
import { HANCHE, poseAssise, poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";
import type { V3 } from "../../geo";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Géométrie de la main d'un avatar
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
/** Bout de la main (monde) et direction du prolongement d'un avatar (bras droit : cote = -1 ; gauche : +1). */
export function mainFin(p: V3, ry: number, e: number, pose: Pose, cote: 1 | -1 = -1): { o: V3; dir: V3 } {
  const arm = cote === -1 ? pose.brasD : pose.brasG;
  const pli = arm.pli ?? 0;
  const tr = (v: V3, trans: boolean): V3 => {
    let w = rotX(rotZ(v, cote * (arm.z ?? 0)), arm.x);
    if (trans) w = [w[0] + cote * 0.68, w[1] + 0.9, w[2]];
    w = rotX(w, pose.torse ?? 0);
    if (trans) w = [w[0], w[1] + HANCHE + (pose.y ?? 0), w[2]];
    return rotY([w[0] * e, w[1] * e, w[2] * e], ry);
  };
  const fore = rotX([0, -0.5, 0], pli);
  const o = tr([fore[0], -0.4 + fore[1], fore[2]], true);
  const d = tr(rotX([0, -1, 0], pli), false);
  return { o: [o[0] + p[0], o[1] + p[1], o[2] + p[2]], dir: d };
}
export const prolonge = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ------------------------------------------------------------------ Cantine : agents et habitants
/** Agent qui tient la cloche au-dessus d'une assiette (k = 0 : posée sur l'assiette, k = 1 : soulevée et ramenée vers lui). */
export function poseCloche(T: number, k = 0): Pose {
  const r = Math.sin(T * 1.3) * 0.015;
  return { y: 0, torse: -0.02 - 0.04 * k, tete: [0, 0.06 - 0.1 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.1, 0.45, -0.7), brasD: mb(mel(-2.28, -2.72, k) + r, -0.06, mel(-0.12, -0.45, k)) };
}
/** Agent qui scanne : détecteur tendu devant lui, l'autre main à la ceinture. */
export function poseDetecte(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.2) * 0.02;
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.5) * 0.25, 0.02], jambeG: mb(-0.06, 0.1), jambeD: mb(0.06, 0.1), brasG: mb(0.15, 0.55, -0.9), brasD: mb(mel(0, -1.3, k) + r, -0.1, mel(-0.1, -0.85, k)) };
}
/** Agent au garde-à-vous, mains dans le dos. */
export function poseGarde(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.012;
  return { y: 0, torse: 0, tete: [0, 0], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(0.35 + r, 0.12, -0.2), brasD: mb(0.35 - r, -0.12, -0.2) };
}
/** Habitant qui fixe son assiette vide : tête baissée, mains jointes devant le ventre, légère inspiration affamée. */
export function poseAssiette(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.5 + g) * 0.02;
  return { y: -0.01, torse: 0.1, tete: [0, 0.3 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.85, 0.3, -1.2), brasD: mb(-0.85, -0.3, -1.2) };
}
/** Habitant résigné : épaules tombantes, bras ballants. */
export function poseResigne(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.02;
  return { y: -0.02, torse: 0.06, tete: [Math.sin(T * 0.3 + g) * 0.1, 0.16 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.06, 0.08, -0.05), brasD: mb(0.06, -0.08, -0.05) };
}
/** Habitant qui tend la main sous le plateau du distributeur (prend la gélule). */
export function poseTend(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.015;
  return { y: -0.01, torse: 0.05 * k, tete: [0, 0.18 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.1), brasD: mb(mel(0, -1.05, k) + r, -0.12, mel(-0.1, -0.5, k)) };
}
/** Main à la bouche (avale la gélule, croque le pain, boit) : k = 0 → bras au repos, k = 1 → main devant la bouche. */
export function poseBouche(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.015;
  return { y: -0.01, torse: 0.04 * k, tete: [0, mel(0.02, -0.06, k) + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.04, 0.08, -0.08), brasD: mb(mel(0, -1.05, k), -0.1 * k, mel(-0.1, -2.2, k)) };
}
/** Habitant qui détourne le regard : tête tournée de côté et baissée, bras croisés sur le ventre. */
export function poseDetourne(T: number, k = 1, cote = 1): Pose {
  const r = Math.sin(T * 1.3) * 0.015;
  return { y: -0.02 * k, torse: 0.08 * k, tete: [cote * 0.95 * k, 0.3 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -0.8, k), 0.3 * k, mel(-0.1, -1.4, k)), brasD: mb(mel(0.05, -0.8, k), -0.3 * k, mel(-0.1, -1.4, k)) };
}
/** Habitant qui lève la tête vers le toit (regarde en l'air, mains serrées). */
export function poseRegardeHaut(T: number, g = 0, haut = -0.55): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.02;
  return { y: 0, torse: -0.05, tete: [Math.sin(T * 0.3 + g) * 0.05, haut + r], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.8, 0.2, -1.5), brasD: mb(-0.8, -0.2, -1.5) };
}

// ------------------------------------------------------------------ Nina
/** Nina qui lève la main droite vers la pomme (sur la pointe des pieds) ; k = 0 → bras le long du corps, 1 → bras tendu en haut. */
export function poseCueille(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.2) * 0.02;
  return { y: 0.24 * k, torse: -0.06 * k, tete: [0, -0.4 * k], jambeG: mb(0, 0.05), jambeD: mb(0, 0.05), brasG: mb(mel(0.05, -0.5, k), 0.4 * k, mel(-0.1, -0.5, k)), brasD: mb(mel(0.05, -2.78, k) + r, -0.05, mel(-0.1, -0.1, k)) };
}
/** Nina qui admire la pomme tenue devant elle dans la main droite. */
export function poseAdmire(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.8) * 0.02;
  return { y: 0, torse: 0.1 * k, tete: [0, 0.22 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.1, -0.1), brasD: mb(mel(0.05, -1.35, k), -0.12 * k, mel(-0.1, -1.1, k)) };
}
/** Nina coincée, dos au vide : la pomme serrée contre la poitrine, épaules rentrées. */
export function poseCoince(T: number): Pose {
  const r = Math.sin(T * 7) * 0.012;
  return { y: -0.04, torse: 0.08, tete: [0, 0.04], jambeG: mb(-0.12, 0.1, 0.25), jambeD: mb(0.08, 0.1, 0.1), brasG: mb(-0.9 + r, 0.25, -1.7), brasD: mb(-1.05 - r, -0.18, -1.75) };
}
/** Nina qui lève les yeux vers sa bulle : tête en arrière, une main écartée, la pomme croquée dans l'autre. */
export function poseBulle(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.7) * 0.02;
  return { y: 0, torse: -0.1 * k, tete: [0, -0.52 * k + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(mel(0.05, -0.6, k), 0.55 * k, -0.35 * k), brasD: mb(mel(0.05, -0.85, k), -0.2 * k, mel(-0.1, -1.0, k)) };
}
/** Nina sonnée : bras ballants, regard perdu, la pomme croquée qui pend au bout du bras. */
export function poseSonnee(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.02;
  return { y: -0.02, torse: 0.03, tete: [Math.sin(T * 0.7) * 0.08, 0.06 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.06, 0.1, -0.1), brasD: mb(-0.45, -0.1, -0.5) };
}
/** Nina qui appelle « Maman ? » : mains jointes sous le menton, tête en avant. */
export function poseAppelle(T: number, k = 1): Pose {
  const r = Math.sin(T * 5) * 0.012;
  return { y: -0.01, torse: 0.07 * k, tete: [0, 0.08 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -1.15, k) + r, 0.2 * k, mel(-0.1, -1.95, k)), brasD: mb(mel(0.05, -1.15, k) - r, -0.2 * k, mel(-0.1, -1.95, k)) };
}
/** Nina qui prend le verre d'eau à deux mains. */
export function poseVerre(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.5) * 0.015;
  return { y: 0, torse: 0.04 * k, tete: [0, 0.08 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -1.05, k), 0.12 * k, mel(-0.1, -0.7, k)), brasD: mb(mel(0.05, -1.05, k), -0.12 * k, mel(-0.1, -0.7, k)) };
}
/** Nina qui court (bras serrés, torse penché) : surcharge pour la poursuite sur le toit. */
export function poseSerreChoc(T: number): Pose {
  return poseCoince(T);
}

// ------------------------------------------------------------------ Brisk
/** Brisk au garde-à-vous grave, une main dans le dos, le carnet dans l'autre. */
export function poseCapitaine(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.015;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.35 + g) * 0.1, 0.02], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(0.3 + r, 0.12, -0.2), brasD: mb(-0.55, -0.1, -1.3) };
}
/** Brisk qui pose la main sur son képi pour le baisser (k : main qui monte ; l'inclinaison du képi vient d'ailleurs). */
export function poseKepi(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.012;
  return { y: -0.01 * k, torse: 0.06 * k, tete: [0, 0.1 * k + r], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(0.3, 0.12, -0.2), brasD: mb(mel(-0.55, -2.55, k), -0.12 * k, mel(-1.3, -1.45, k)) };
}
/** Brisk, bras le long du corps, tête basse (il parle, grave). */
export function poseGrave(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.012;
  return { y: -0.01, torse: 0.05, tete: [0, 0.14 + r], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(0.08, 0.1, -0.1), brasD: mb(0.08, -0.1, -0.1) };
}
/** Brisk qui guide Nina : la main droite sur son épaule (en marchant, bras tendu vers sa droite et vers l'avant). */
export function poseGuide(pose: Pose): Pose {
  return { ...pose, brasD: mb(-0.62, -0.62, -0.18) };
}
/** Brisk qui écrit dans son carnet (au bureau). */
export function poseEcrit(T: number): Pose {
  const r = Math.sin(T * 6) * 0.03;
  return { y: 0, torse: 0.18, tete: [0, 0.42], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(-0.95, 0.15, -0.9), brasD: mb(-0.95 + r, -0.1, -0.95) };
}
/** Brisk qui montre / désigne devant lui (bras tendu). */
export function poseDesigne(T: number): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return { y: 0, torse: 0.04, tete: [0, 0.02], jambeG: mb(-0.05, 0.09), jambeD: mb(0.05, 0.09), brasG: mb(0.3, 0.12, -0.2), brasD: mb(-1.5 + r, -0.12, -0.12) };
}

// ------------------------------------------------------------------ La mère
/** Mère qui passe la serpillière : deux mains sur le manche, balancement lent. */
export function poseSerpillere(T: number, g = 0): Pose {
  const s = Math.sin(T * 2.6 + g);
  return { y: -0.02, torse: 0.2, tete: [0.08 * s, 0.26], jambeG: mb(-0.08 * s, 0.08, 0.05), jambeD: mb(0.08 * s, 0.08, 0.05), brasG: mb(-0.85 - 0.12 * s, 0.1, -0.4), brasD: mb(-0.95 - 0.12 * s, -0.1, -0.4) };
}
/** Mère qui tend le verre d'eau devant elle, poliment, un sourire figé. */
export function poseServir(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.012;
  return { y: 0, torse: 0.05 * k, tete: [0, 0.04 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -0.7, k), 0.2 * k, mel(-0.1, -1.35, k)), brasD: mb(mel(0.05, -1.25, k) + r, -0.12 * k, mel(-0.1, -0.6, k)) };
}
/** Mère debout, polie et absente : mains croisées contre le tablier, tête légèrement inclinée. */
export function posePolie(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.012;
  return { y: 0, torse: 0.02, tete: [0.05 * Math.sin(T * 0.4), 0.05 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.75, 0.3, -1.45), brasD: mb(-0.75, -0.3, -1.45) };
}
/** Mère qui se retourne lentement (k : tête et buste tournés vers la caméra). */
export function poseSeTourne(T: number, k = 0): Pose {
  return { ...poseSerpillere(T), tete: [0.1 * k, 0.15] };
}

// ------------------------------------------------------------------ Souvenir de la famine
/** Mère (souvenir) qui rompt et tend le pain à deux mains, penchée vers l'enfant. */
export function poseDonne(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.5) * 0.015;
  return { y: -0.02 * k, torse: 0.18 * k, tete: [0, 0.16 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -1.25, k), 0.18 * k, mel(-0.1, -0.5, k)), brasD: mb(mel(0.05, -1.25, k), -0.18 * k, mel(-0.1, -0.5, k)) };
}
/** Enfant qui reçoit le pain : bras tendus, tête levée. */
export function poseRecoit(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.7) * 0.02;
  return { y: 0, torse: -0.04 * k, tete: [0, -0.28 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(0.05, -1.3, k), 0.1 * k, mel(-0.1, -0.35, k)), brasD: mb(mel(0.05, -1.3, k), -0.1 * k, mel(-0.1, -0.35, k)) };
}
/** Assis à une table (le haut du corps seulement compte). */
export function poseTable(T: number, h: number, g = 0): Pose {
  const p = poseAssise(T, h);
  p.tete = [Math.sin(T * 0.4 + g) * 0.08, 0.04];
  return p;
}
export { poseDebout };
