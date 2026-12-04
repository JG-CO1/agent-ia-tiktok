/**
 * « Règle n°1 » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers
 * l'extérieur ; pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage],
 * tangage > 0 = regard baissé) : le garçon voûté, à genoux, en boule ; la mère à la cuisine, avec ses robes, qui retire ses talons, qui dort ;
 * le Toiseur (lever, registre, tampon, règle tendue).
 */
import { HANCHE, melPose, poseDebout, poseMarche, type Membre, type Pose } from "../../avatar";
import { borne, mel } from "../../maths";
import type { V3 } from "../../geo";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
export const PI = Math.PI;

// ------------------------------------------------------------------ Le garçon (12 ans)
/** Droit, tendu, les yeux sur l'avenir (devant la Toise). */
export function poseGarcon(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: 0, torse: -0.02, tete: [0, 0.02], jambeG: mb(-0.02, 0.06), jambeD: mb(0.02, 0.06), brasG: mb(0.06 + r, 0.08, -0.06), brasD: mb(0.06 - r, 0.08, -0.06) };
}
/** Voûté : dos rond, épaules rentrées, tête relevée pour voir devant, genoux pliés. k = 0 debout, 1 voûté. */
export function poseVoute(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return {
    y: -0.17 * k,
    torse: 0.58 * k,
    tete: [Math.sin(T * 0.5 + g) * 0.08, mel(0.02, -0.52, k)],
    jambeG: mb(-0.22 * k, 0.07, 0.36 * k),
    jambeD: mb(-0.12 * k, 0.07, 0.26 * k),
    brasG: mb(mel(0.06, -0.38, k) + r, 0.1, mel(-0.06, -0.2, k)),
    brasD: mb(mel(0.06, -0.34, k) - r, 0.1, mel(-0.06, -0.2, k)),
  };
}
/** Voûte une pose existante (marche) : torse penché, tête relevée, bassin abaissé. */
export function voute(p: Pose, k = 1): Pose {
  return { ...p, y: (p.y ?? 0) - 0.17 * k, torse: (p.torse ?? 0) + 0.58 * k, tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.5, k)], brasG: { ...p.brasG, x: p.brasG.x * (1 - 0.5 * k) - 0.18 * k }, brasD: { ...p.brasD, x: p.brasD.x * (1 - 0.5 * k) - 0.18 * k } };
}
/** S'étire d'un coup (il grandit) : sur la pointe, bras levés, tête haute. k : 0 → 1. */
export function poseEtire(T: number, k = 1): Pose {
  const r = Math.sin(T * 9) * 0.02;
  return { y: 0.16 * k, torse: -0.12 * k, tete: [0, -0.4 * k], jambeG: mb(0, 0.05), jambeD: mb(0, 0.05), brasG: mb(mel(0.06, -2.9, k) + r, 0.35 * k, -0.08 * k), brasD: mb(mel(0.06, -2.9, k) - r, 0.35 * k, -0.08 * k) };
}
/** Presse sur sa tête : la tête s'enfonce dans les épaules (sous la main de la mère). */
export function poseEcrase(T: number, k = 1): Pose {
  const r = Math.sin(T * 7) * 0.012;
  return { y: -0.14 * k, torse: 0.4 * k, tete: [0, mel(0, 0.2, k) + r], jambeG: mb(-0.2 * k, 0.08, 0.3 * k), jambeD: mb(-0.1 * k, 0.08, 0.25 * k), brasG: mb(0.08, 0.1, -0.1), brasD: mb(0.08, 0.1, -0.1) };
}
/** À genoux à la table : cuisses à la verticale, jambes repliées derrière, il porte sa cuillère à la bouche (cycle 1,1 Hz). */
export function poseAgenouille(T: number, g = 0): Pose {
  const c = (Math.sin(T * 5.4 + g) + 1) / 2; // 0 = cuillère dans le bol, 1 = à la bouche
  return {
    y: -0.25,
    torse: 0.1 + 0.12 * (1 - c),
    tete: [0, 0.16 + 0.1 * (1 - c)],
    jambeG: mb(0.02, 0.1, 1.6),
    jambeD: mb(0.02, 0.1, 1.6),
    brasG: mb(-1.15, 0.28, -0.95),
    brasD: mb(mel(-1.05, -1.75, c), -0.12, mel(-0.55, -1.9, c)),
  };
}
/** Couché en boule (à poser sur le côté : le décor tourne l'avatar d'un quart de tour) : genoux sur la poitrine, bras autour. */
export function poseBoule(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.015;
  return { y: -0.28, torse: 1.35, tete: [0, 0.55], jambeG: mb(-1.95 + r, 0.12, 2.5), jambeD: mb(-1.85 - r, -0.12, 2.4), brasG: mb(-1.5, -0.25, -1.9), brasD: mb(-1.45, 0.25, -1.9) };
}
/** Tire un pan de papier peint : accroupi, bras gauche tendu vers le mur, la lanterne dans la main droite. k : 0 → 1. */
export function poseArrache(T: number, k = 1): Pose {
  const r = Math.sin(T * 14) * 0.05 * k;
  return { y: -0.4 * k, torse: 0.42 * k, tete: [0, 0.18 * k], jambeG: mb(-1.55 * k, 0.1, 2.0 * k), jambeD: mb(-1.55 * k, -0.1, 2.0 * k), brasG: mb(mel(0.06, -1.75, k) + r, -0.05, mel(-0.06, -0.1, k)), brasD: mb(mel(0.06, -0.55, k), -0.12, mel(-0.06, -0.6, k)) };
}
/** Sidéré : debout, les bras ballants, la lanterne au bout du bras droit, la tête rejetée en arrière (il regarde en haut). */
export function poseSidere(T: number, haut = -0.45): Pose {
  const r = Math.sin(T * 1.2) * 0.012;
  return { y: -0.02, torse: -0.06, tete: [0, haut + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.04, 0.08, -0.1), brasD: mb(-0.5, -0.12, -0.7) };
}
/** Debout, la lanterne levée devant lui (éclaire le mur). */
export function poseLampe(T: number, haut = 0, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.6 + g) * 0.25, haut + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.05, 0.08, -0.1), brasD: mb(-1.25, -0.2, -1.0) };
}
/** Retourné, stupéfait : tête tournée par-dessus l'épaule, bras ballants. */
export function poseSurpris(T: number): Pose {
  return { y: 0, torse: 0, tete: [0.6, 0], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.1, 0.12, -0.15), brasD: mb(-0.4, -0.12, -0.7 + Math.sin(T * 8) * 0.01) };
}

// ------------------------------------------------------------------ La mère
/** Droite et chaleureuse, les mains jointes contre le tablier. */
export function poseMere(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.4 + g) * 0.06, 0.04 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.75, 0.3, -1.45), brasD: mb(-0.75, -0.3, -1.45) };
}
/** Fière : mains aux hanches, menton levé (elle mesure « un mètre soixante »). */
export function poseFiere(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return { y: 0, torse: -0.03, tete: [Math.sin(T * 0.5 + g) * 0.05, -0.1 + r], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(0.25, 0.6, -1.5), brasD: mb(0.25, 0.6, -1.5) };
}
/** Remue la casserole (elle regarde le plan de travail devant elle). */
export function poseCuisine(T: number): Pose {
  const s = Math.sin(T * 5);
  const c = Math.cos(T * 5);
  return { y: -0.02, torse: 0.1, tete: [0, 0.1], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.95, 0.22, -0.9), brasD: mb(-1.22 + 0.1 * s, -0.12 + 0.07 * c, -0.85) };
}
/** Penchée en avant vers la casserole du fond de l'étagère haute : bras tendu en l'air. */
export function poseAtteint(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.5) * 0.02;
  return { y: 0.1 * k, torse: -0.05 * k, tete: [0, -0.4 * k], jambeG: mb(0, 0.05), jambeD: mb(0, 0.05), brasG: mb(0.05, 0.1, -0.1), brasD: mb(mel(0.06, -2.7, k) + r, -0.1, 0) };
}
/** Tient une robe devant elle (manches pendantes) : bras levés, coudes pliés. */
export function poseRobe(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.04;
  return { y: 0, torse: -0.02, tete: [Math.sin(T * 0.5) * 0.12, 0.05], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.45 + r, 0.3, -1.1), brasD: mb(-1.45 - r, -0.3, -1.1) };
}
/** Secoue ses manches trop longues : avant-bras levés, poignets qui ballottent. */
export function poseManches(T: number): Pose {
  const s = Math.sin(T * 6);
  return { y: 0, torse: 0, tete: [0, 0.08], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.1, 0.35, -1.5 - 0.35 * s), brasD: mb(-1.1, -0.35, -1.5 + 0.35 * s) };
}
/** Retire ses talons : penchée, une jambe repliée après l'autre, les mains qui défont les brides. k = progression (0 → 2). */
export function poseTalons(T: number, k: number): Pose {
  const a = sm(k); // 0 → 1 : premier soulier
  const b = sm(k - 1); // 0 → 1 : second soulier
  const pen = sm(k * 3) * (1 - sm(k - 1.55));
  const r = Math.sin(T * 9) * 0.03;
  return {
    y: -0.28 * pen,
    torse: 0.95 * pen,
    tete: [0, 0.3 * pen],
    jambeG: mb(-1.25 * a * (1 - b), 0.05, 1.5 * a * (1 - b)),
    jambeD: mb(-1.25 * b * (1 - sm(k - 1.6)), 0.05, 1.5 * b * (1 - sm(k - 1.6))),
    brasG: mb(-0.95 * pen + r, 0.1, -0.35 * pen),
    brasD: mb(-0.95 * pen - r, -0.1, -0.35 * pen),
  };
}
/** Relève le bas de sa robe à deux mains (pieds nus visibles). k : 0 → 1. */
export function poseRelevee(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.012;
  return { y: 0, torse: 0.08 * k, tete: [0, 0.14 * k + r], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(mel(0.05, -0.55, k), mel(0.08, 0.5, k), mel(-0.06, -0.55, k)), brasD: mb(mel(0.05, -0.55, k), mel(0.08, -0.5, k) * -1, mel(-0.06, -0.55, k)) };
}
/** Couchée sur le dos dans son lit, endormie (à poser avec rx = -π/2) : bras le long du corps. */
export function poseDort(T: number): Pose {
  const r = Math.sin(T * 0.9) * 0.01;
  return { y: 0, torse: 0, tete: [0, 0], jambeG: mb(0.02 + r, 0.04), jambeD: mb(0.02 - r, 0.04), brasG: mb(-0.1, 0.12, -0.25), brasD: mb(-0.1, 0.12, -0.25) };
}
/** Mère géante qui se penche sur son bébé : tête baissée, mains jointes. */
export function poseGeante(T: number): Pose {
  const r = Math.sin(T * 0.9) * 0.015;
  return { y: 0, torse: 0.1, tete: [0.05, 0.42 + r], jambeG: mb(-0.03, 0.09), jambeD: mb(0.03, 0.09), brasG: mb(-0.6, 0.32, -1.1), brasD: mb(-0.6, -0.32, -1.1) };
}
/** Marche en tenant sa jupe (petits pas). */
export const poseMarcheMere = (phase: number): Pose => poseMarche(phase, 0.72);

// ------------------------------------------------------------------ Le Toiseur
/** Droit comme un piquet, les mains dans le dos, regard de juge. */
export function poseToiseur(T: number): Pose {
  const r = Math.sin(T * 0.9) * 0.012;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.3) * 0.18, -0.04], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.35 + r, 0.12, -0.2), brasD: mb(0.35 - r, 0.12, -0.2) };
}
/** Tire le levier : bras droit levé qui s'abat (k : 0 → 1). */
export function poseLevier(T: number, k = 1): Pose {
  return { y: -0.04 * k, torse: 0.1 * k, tete: [0, 0.05], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(0.35, 0.12, -0.2), brasD: mb(mel(-2.6, -0.55, sm(k)), -0.1, mel(-0.1, -0.2, k)) };
}
/** Écrit dans le registre (penché sur son pupitre). */
export function poseRegistre(T: number): Pose {
  const r = Math.sin(T * 7) * 0.035;
  return { y: -0.01, torse: 0.2, tete: [0, 0.4], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(-0.95, 0.15, -0.9), brasD: mb(-0.95 + r, -0.1, -0.95) };
}
/** Pointe la règle de bois vers quelqu'un (bras tendu devant). */
export function poseRegle(T: number): Pose {
  const r = Math.sin(T * 1.7) * 0.02;
  return { y: 0, torse: 0.04, tete: [0, 0.0], jambeG: mb(-0.05, 0.09), jambeD: mb(0.05, 0.09), brasG: mb(0.3, 0.12, -0.2), brasD: mb(-1.5 + r, -0.12, -0.12) };
}
/** Abat le tampon sur le registre : bras qui monte puis s'abat (k : 0 → 1 → 0). */
export function poseTampon(T: number, k = 1): Pose {
  return { y: 0, torse: 0.14 * k, tete: [0, 0.2], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(0.3, 0.12, -0.2), brasD: mb(mel(-0.9, -2.2, k), -0.1, mel(-0.4, -0.5, k)) };
}

// ------------------------------------------------------------------ Foule
/** Enfant qui attend (mains devant), légèrement voûté s'il le faut. */
export function poseAttend(T: number, g = 0, vout = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.03;
  return melPose({ y: 0, torse: 0, tete: [Math.sin(T * 0.4 + g) * 0.15, 0.03], jambeG: mb(-0.03 + r * 0.3, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.5 + r, 0.12, -0.85), brasD: mb(-0.5 - r, -0.12, -0.85) }, poseVoute(T, 1, g), vout);
}
/** Main sur la bouche (stupeur), l'autre au coude. */
export function poseStupeur(T: number, g = 0): Pose {
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.6 + g) * 0.1, -0.05], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.7, 0.2, -1.2), brasD: mb(-1.1, -0.1, -2.0) };
}
/** Sanglote, les mains sur le visage. */
export function poseSanglot(T: number): Pose {
  const r = Math.sin(T * 12) * 0.02;
  return { y: -0.03, torse: 0.18 + r, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.15, 0.15, -2.2), brasD: mb(-1.15, -0.15, -2.2) };
}
export { poseDebout, poseMarche, HANCHE };
export const vers = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
