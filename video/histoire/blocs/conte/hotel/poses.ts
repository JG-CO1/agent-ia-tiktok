/**
 * « Chambre 31 » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers l'extérieur ;
 * pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], tangage > 0 = regard
 * baissé, lacet > 0 = vers sa gauche). Gabriel : réception, attente, caché, surpris, mains à la bouche, sanglots, clé, lettre. Monsieur Paul : voûté, regard sur
 * le panneau, geste vers la porte, décroche la clé, pleure, appuie sur un bouton, tend la fiche, fredonne.
 */
import { HANCHE, melPose, poseAssise, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne, mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const PI = Math.PI;
const jam = (): Pick<Pose, "jambeG" | "jambeD"> => ({ jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07) });
const resp = (T: number, g = 0, a = 0.03) => Math.sin(T * 1.7 + g) * a;
const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};

// ------------------------------------------------------------------ Gabriel
/** Debout, aux aguets : respiration, tête qui balance un peu (jamais figé). */
export function poseAttente(T: number, g = 0, tete: [number, number] = [0, 0.05]): Pose {
  const r = resp(T, g);
  return { y: 0, torse: 0.02, tete: [tete[0] + Math.sin(T * 0.6 + g) * 0.14, tete[1] + Math.sin(T * 0.9 + g) * 0.03], ...jam(), brasG: mb(0.05 + r, 0.08, -0.1), brasD: mb(0.05 - r, 0.08, -0.1) };
}
/** Derrière le comptoir : bras sur le comptoir (mains à hauteur d'épaule), tête penchée sur le registre ; `ecrit` > 0 : la main droite écrit. */
export function poseComptoir(T: number, g = 0, ecrit = 0, regard = 0.28): Pose {
  const r = resp(T, g, 0.02);
  const w = Math.sin(T * 9) * 0.05 * ecrit;
  return { y: 0, torse: 0.12, tete: [Math.sin(T * 0.5 + g) * 0.1, regard], ...jam(), brasG: mb(-1.78 + r, 0.12, -0.28), brasD: mb(-1.82 + w, -0.1, -0.3 + w) };
}
/** Montre du doigt (ligne du registre) : bras droit tendu vers l'avant, un peu levé. */
export function poseMontreLigne(T: number, g = 0): Pose {
  const base = poseComptoir(T, g, 0, 0.35);
  return { ...base, brasD: mb(-1.95 + Math.sin(T * 2) * 0.03, -0.12, -0.12) };
}
/** Regarde derrière lui (tête tournée), mains sur le comptoir. */
export function poseRegardeArriere(T: number, g = 0, k = 1): Pose {
  const base = poseComptoir(T, g, 0, 0.05);
  return { ...base, torse: 0.02, tete: [mel(base.tete![0], 1.0, k), mel(0.1, -0.12, k)] };
}
/** Triste : épaules tombantes, tête basse, bras ballants. */
export function poseTriste(T: number, g = 0, k = 1): Pose {
  const r = resp(T, g, 0.015);
  return { y: -0.03 * k, torse: 0.14 * k, tete: [Math.sin(T * 0.4 + g) * 0.08, 0.34 * k], ...jam(), brasG: mb(0.1 + r, 0.04, -0.06), brasD: mb(0.1 - r, 0.04, -0.06) };
}
/** Résolu : torse droit, menton levé, poings serrés le long du corps. */
export function poseResolu(T: number, g = 0): Pose {
  const r = resp(T, g, 0.02);
  return { y: 0, torse: -0.03, tete: [0, -0.06], ...jam(), brasG: mb(0.04 + r, 0.12, -0.32), brasD: mb(0.04 - r, 0.12, -0.32) };
}
/** Surpris : recule d'un souffle, bras légèrement ouverts, tête en arrière. */
export function poseSurpris(T: number, g = 0): Pose {
  const r = Math.sin(T * 6) * 0.02;
  return { y: 0.03, torse: -0.12, tete: [0, -0.2], jambeG: mb(0.08, 0.1), jambeD: mb(-0.08, 0.1), brasG: mb(-0.5 + r, 0.55, -0.35), brasD: mb(-0.5 - r, 0.55, -0.35) };
}
/** Main devant la bouche (stupeur, émotion) ; l'autre bras serre le coude. */
export function poseBouche(T: number, g = 0): Pose {
  const r = Math.sin(T * 5 + g) * 0.015;
  return { y: -0.02, torse: 0.1, tete: [0, 0.12], ...jam(), brasD: mb(-2.35 + r, -0.18, -2.0), brasG: mb(-1.0, 0.2, -1.6) };
}
/** Sanglots : épaules qui sursautent, torse penché, main près des yeux. */
export function poseSanglot(T: number, g = 0): Pose {
  const s = Math.sin(T * 8.5 + g);
  return { y: -0.04 + s * 0.025, torse: 0.2 + s * 0.04, tete: [0, 0.3 + s * 0.03], ...jam(), brasD: mb(-2.3 + s * 0.04, -0.15, -2.05), brasG: mb(-0.7, 0.25, -1.3) };
}
/** Reçoit : main droite ouverte tendue, attentif ; k : bras de 0 à tendu. */
export function poseRecoit(T: number, g = 0, k = 1): Pose {
  const r = resp(T, g, 0.02);
  return { y: 0, torse: 0.08 * k, tete: [0, 0.14 * k], ...jam(), brasG: mb(0.05 + r, 0.08, -0.1), brasD: mb(mel(0.05, -1.45, k), -0.12, mel(-0.1, -0.45, k)) };
}
/** Lit une feuille tenue des deux mains devant la poitrine. */
export function poseLitFeuille(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.02;
  return { y: 0, torse: 0.1 * k, tete: [0, 0.3 * k], ...jam(), brasG: mb(mel(0.05, -1.05 + r, k), 0.22, mel(-0.1, -1.75, k)), brasD: mb(mel(0.05, -1.05 - r, k), -0.22, mel(-0.1, -1.75, k)) };
}
/** Tourne la clé dans la serrure : bras droit tendu devant, poignet qui tourne. */
export function poseSerrure(T: number, t0: number): Pose {
  const k = sm((T - t0) / 0.35);
  const tour = Math.sin(Math.min(1, Math.max(0, (T - t0 - 0.2) / 0.4)) * PI) * 0.12;
  return { y: 0, torse: 0.06, tete: [0, 0.08], ...jam(), brasG: mb(0.05, 0.08, -0.1), brasD: mb(mel(0.05, -1.7 - tour, k), -0.1, mel(-0.1, -0.15, k)) };
}
/** Assis au bord du lit, lettre en mains puis serrée contre la poitrine ; `serre` de 0 à 1. */
export function poseLettreAssis(T: number, h: number, g = 0, serre = 0): Pose {
  const base = poseAssise(T, h);
  const r = Math.sin(T * 1.3 + g) * 0.02;
  const lit = { brasG: mb(-0.78 + r, 0.2, -1.35), brasD: mb(-0.78 - r, -0.2, -1.35) };
  const cur = { brasG: mb(-0.32, 0.28, -0.85), brasD: mb(-0.32, -0.28, -0.85) };
  return { ...base, torse: 0.12 - 0.12 * serre, tete: [0, mel(0.34, -0.08, serre)], brasG: mel2(lit.brasG, cur.brasG, serre), brasD: mel2(lit.brasD, cur.brasD, serre) };
}
const mel2 = (a: Membre, b: Membre, k: number): Membre => ({ x: mel(a.x, b.x, k), z: mel(a.z ?? 0, b.z ?? 0, k), pli: mel(a.pli ?? 0, b.pli ?? 0, k) });

// ------------------------------------------------------------------ Monsieur Paul
/** Voûté, mains jointes devant lui, un peu tassé (65 ans). */
export function posePaul(T: number, g = 0, tete: [number, number] = [0, 0.06]): Pose {
  const r = resp(T, g, 0.018);
  return { y: -0.02, torse: 0.1, tete: [tete[0] + Math.sin(T * 0.45 + g) * 0.08, tete[1]], ...jam(), brasG: mb(-0.55 + r, 0.18, -1.0), brasD: mb(-0.55 - r, -0.18, -1.0) };
}
/** Indique la porte d'un bras tendu (vers l'avant), l'autre dans le dos. */
export function posePaulIndique(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.2 + g) * 0.03;
  return { y: -0.01, torse: 0.04, tete: [0, 0.02], ...jam(), brasG: mb(0.2, 0.08, -0.3), brasD: mb(-1.62 + r, -0.12, -0.08) };
}
/** Tend le bras vers le haut, vers un crochet : k de 0 (bras le long du corps) à 1 (tendu, sur la pointe des pieds). */
export function posePaulAtteint(T: number, k: number, hauteur = -2.6): Pose {
  const r = Math.sin(T * 7) * 0.01;
  return { y: 0.1 * k, torse: -0.08 * k, tete: [0, mel(0.06, -0.3, k)], ...jam(), brasG: mb(-0.55, 0.18, -1.0), brasD: mb(mel(-0.55, hauteur, k) + r, -0.1 * k, mel(-1.0, -0.06, k)) };
}
/** Tient la clé devant lui à hauteur de poitrine (il la regarde). */
export function posePaulCle(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.5 + g) * 0.02;
  return { y: -0.03, torse: 0.14, tete: [0, 0.34], ...jam(), brasG: mb(-0.6, 0.2, -1.2), brasD: mb(-1.25 + r, -0.12, -1.35) };
}
/** Pleure : épaules qui tremblent, une main (mouchoir) devant les yeux. */
export function posePaulPleure(T: number, g = 0): Pose {
  const s = Math.sin(T * 7.4 + g);
  return { y: -0.05 + s * 0.02, torse: 0.22 + s * 0.03, tete: [0, 0.36 + s * 0.02], ...jam(), brasG: mb(-2.28 + s * 0.04, 0.12, -2.1), brasD: mb(-0.9, -0.1, -1.4) };
}
/** Appuie sur un bouton (mur de droite de la cabine) : bras droit tendu, `x` = tangage du bras. */
export function posePaulBouton(T: number, x: number): Pose {
  const r = Math.sin(T * 1.5) * 0.015;
  return { y: 0, torse: 0.04, tete: [0.15, 0.05], ...jam(), brasG: mb(-0.55 + r, 0.18, -0.9), brasD: mb(x, -0.1, -0.06) };
}
/** Fouille un tiroir, penché en avant (bras tendus vers le bas et l'avant). */
export function posePaulFouille(T: number, k = 1): Pose {
  const a = Math.sin(T * 5) * 0.06 * k;
  return { y: -0.05 * k, torse: 0.34 * k, tete: [0, 0.3 * k], jambeG: mb(-0.1 * k, 0.07), jambeD: mb(0.08 * k, 0.07), brasG: mb(-1.05 * k, 0.1, -0.5 * k), brasD: mb(-1.15 * k + a, -0.1, -0.4 * k) };
}
/** Tend la fiche à Gabriel (deux mains, un peu relevées). */
export function posePaulTend(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return { y: 0, torse: 0.08 * k, tete: [0, 0.1 * k], ...jam(), brasG: mb(mel(-0.55, -1.35, k) + r, 0.14, mel(-1.0, -0.5, k)), brasD: mb(mel(-0.55, -1.35, k) - r, -0.14, mel(-1.0, -0.5, k)) };
}
/** Tend la clé (bras droit, paume ouverte). */
export function posePaulDonne(T: number, k = 1): Pose {
  return { y: 0, torse: 0.06 * k, tete: [0, 0.08], ...jam(), brasG: mb(-0.2, 0.15, -0.5), brasD: mb(mel(-0.55, -1.55, k), -0.1, mel(-1.0, -0.4, k)) };
}
/** Fredonne : mains jointes, menton légèrement levé, léger balancement de gauche à droite. */
export function posePaulFredonne(T: number, g = 0): Pose {
  const b = Math.sin(T * 2.4 + g);
  return { y: 0, torse: 0.05 + b * 0.02, tete: [b * 0.12, -0.02], ...jam(), brasG: mb(-0.6, 0.15, -1.15), brasD: mb(-0.6, -0.15, -1.15) };
}
/** Main sur la poitrine (ému), l'autre le long du corps. */
export function posePaulEmu(T: number, g = 0): Pose {
  const r = resp(T, g, 0.02);
  return { y: -0.02, torse: 0.08, tete: [0.05, 0.12], ...jam(), brasG: mb(-0.1 + r, 0.12, -0.15), brasD: mb(-0.85, -0.2, -2.0) };
}

// ------------------------------------------------------------------ Figurants
/** Serveur : plateau tenu à deux mains à hauteur de ceinture (marche). */
export function posePlateau(T: number, g = 0): Pose {
  const r = Math.sin(T * 6 + g) * 0.01;
  return { y: -0.02, torse: 0.04, tete: [0, 0.04], ...jam(), brasG: mb(-1.15, 0.2, -1.05), brasD: mb(-1.15 + r, -0.2, -1.05) };
}
export const reposHanche = HANCHE;
void [melPose, poseDebout];
