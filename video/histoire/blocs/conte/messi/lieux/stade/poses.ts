/**
 * Lieu « stade » (vidéo Messi) — poses de football : frappe (et lob), passe, célébration bras levés, course bras écartés, trophée levé,
 * salut, gardien en garde, gardien qui saute, tête basse, mains sur les hanches, applaudissements.
 * Convention de l'avatar : x de bras / jambe négatif = vers l'avant ; z positif = vers l'extérieur ; pli de genou positif = jambe repliée
 * vers l'arrière, pli de coude négatif = coude plié vers l'avant ; tête [lacet, tangage] : tangage positif = regarde vers le bas.
 */
import type { Membre, Pose } from "../../../../avatar";
import { poseDebout } from "../../../../avatar";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const lis = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

/** Frappe du pied droit (k de 0 à 1) : armé (jambe en arrière), frappe, accompagnement. `lob` : geste plus doux et plus haut. */
export function poseFrappe(k: number, lob = false): Pose {
  const arme = lis(k / 0.4);
  const frappe = lis((k - 0.4) / 0.2);
  const fin = lis((k - 0.62) / 0.38);
  const jx = mel(mel(0, 0.95, arme), lob ? -1.15 : -1.45, frappe) * (1 - 0.5 * fin);
  return {
    y: -0.12,
    torse: mel(0.15, lob ? -0.12 : 0.05, frappe),
    tete: [0, 0.3 - 0.4 * frappe],
    jambeD: mb(jx, 0.05, mel(mel(0.2, 1.4, arme), 0.15, frappe)),
    jambeG: mb(-0.15, 0.08, 0.35),
    brasG: mb(mel(-0.4, -0.9, frappe), 0.9, -0.3),
    brasD: mb(mel(0.3, 0.6, frappe), 0.75, -0.2),
  };
}
/** Passe intérieur du pied (courte). */
export const posePasse = (k: number): Pose => {
  const p = poseFrappe(Math.min(1, k * 1.15), true);
  return { ...p, jambeD: { ...p.jambeD, x: p.jambeD.x * 0.6, z: 0.35 } };
};
/** Célébration : bras levés, petits sauts (`g` désynchronise). */
export function poseCelebre(T: number, g = 0): Pose {
  const s = Math.sin(T * 9 + g);
  return { y: 0.08 + Math.abs(s) * 0.14, torse: -0.12, tete: [0, -0.3], jambeG: mb(-0.2 + s * 0.15, 0.15, 0.4), jambeD: mb(-0.2 - s * 0.15, 0.15, 0.4), brasG: mb(-2.85 + s * 0.2, 0.5, -0.1), brasD: mb(-2.85 - s * 0.2, 0.5, -0.1) };
}
/** Bras écartés (avion) : ne remplace que les bras d'une course. */
export function brasEcartes(T: number): { brasG: Membre; brasD: Membre } {
  const s = Math.sin(T * 3) * 0.12;
  return { brasG: mb(-0.2, 1.35 + s, 0), brasD: mb(-0.2, 1.35 - s, 0) };
}
/** Trophée levé à deux mains au-dessus de la tête. */
export function poseTropheeHaut(T: number): Pose {
  const s = Math.sin(T * 5);
  return { y: 0.04 + Math.abs(s) * 0.05, torse: -0.1, tete: [0, -0.4], jambeG: mb(-0.1, 0.15, 0.25), jambeD: mb(-0.1, 0.15, 0.25), brasD: mb(-2.95, -0.2, 0), brasG: mb(-2.95, -0.2, 0) };
}
/** Un bras levé (salut au public), l'autre le long du corps ; `amp` = ampleur du geste. */
export function poseSalut(T: number, amp = 1): Pose {
  const s = Math.sin(T * 3.2);
  return { y: 0, torse: -0.04, tete: [0, -0.12], jambeG: mb(0, 0.08, 0.1), jambeD: mb(0, 0.08, 0.1), brasD: mb(mel(-0.2, -2.7, amp), 0.3 + s * 0.15 * amp, -0.2), brasG: mb(0.05, 0.12, -0.1) };
}
/** Deux bras qui s'ouvrent lentement vers le ciel (ovation). */
export function poseOvation(T: number, k: number): Pose {
  const a = mel(-0.2, -2.5, lis(k));
  const s = Math.sin(T * 2) * 0.05;
  return { y: 0, torse: -0.1 * k, tete: [0, -0.35 * k], jambeG: mb(0, 0.12, 0.1), jambeD: mb(0, 0.12, 0.1), brasD: mb(a + s, 0.55, -0.1), brasG: mb(a - s, 0.55, -0.1) };
}
/** Gardien en garde (appui bas, bras écartés). */
export function poseGarde(T: number): Pose {
  const s = Math.sin(T * 4.5) * 0.08;
  return { y: -0.35, torse: 0.25, tete: [0, -0.05], jambeG: mb(-0.6, 0.35 + s, 1.0), jambeD: mb(-0.6, 0.35 - s, 1.0), brasG: mb(-0.6, 0.9, -0.4), brasD: mb(-0.6, 0.9, -0.4) };
}
/** Gardien qui saute bras tendus vers le haut. */
export function poseSautGardien(): Pose {
  return { y: 0.05, torse: -0.08, tete: [0, -0.45], jambeG: mb(-0.4, 0.2, 0.8), jambeD: mb(-0.1, 0.2, 0.4), brasG: mb(-2.95, 0.25, 0), brasD: mb(-2.95, 0.25, 0) };
}
/** Plongeon (avec une bascule de tout le corps rx donnée à côté) : bras tendus dans l'axe. */
export function posePlongeon(): Pose {
  return { y: 0.1, torse: 0, tete: [0, -0.3], jambeG: mb(0.3, 0.1, 0.3), jambeD: mb(0.1, 0.1, 0.5), brasG: mb(-3.0, 0.15, 0), brasD: mb(-3.0, 0.15, 0) };
}
/** Assis au sol, déçu (gardien battu). */
export function poseAssisSol(T: number): Pose {
  const r = Math.sin(T * 1.5) * 0.02;
  return { y: -0.78, torse: 0.35, tete: [0, 0.4], jambeG: mb(-1.45, 0.12, 0.05), jambeD: mb(-1.25, 0.3, 0.4), brasG: mb(-0.4 + r, 0.5, -0.2), brasD: mb(-0.4 - r, 0.5, -0.2) };
}
/** Tête basse, bras ballants. */
export function poseTeteBasse(T: number): Pose {
  const r = Math.sin(T * 1.3) * 0.02;
  return { y: -0.1, torse: 0.28, tete: [0, 0.55], jambeG: mb(-0.1, 0.12, 0.3), jambeD: mb(-0.1, 0.12, 0.3), brasG: mb(0.15 + r, 0.2, -0.2), brasD: mb(0.15 - r, 0.2, -0.2) };
}
/** Mains sur les hanches. */
export function poseHanches(T: number): Pose {
  const p = poseDebout(T, 0);
  return { ...p, tete: [0, 0.25], brasG: mb(-0.15, 0.75, -1.6), brasD: mb(-0.15, 0.75, -1.6) };
}
/** Applaudit (mains qui se rejoignent devant la poitrine). */
export function poseApplaudit(T: number): Pose {
  const s = (Math.sin(T * 16) + 1) / 2;
  return { y: 0, torse: 0, tete: [0, -0.15], jambeG: mb(0, 0.1, 0.1), jambeD: mb(0, 0.1, 0.1), brasG: mb(-1.25, -0.15 + 0.25 * s, -1.0), brasD: mb(-1.25, -0.15 + 0.25 * s, -1.0) };
}
/** Regard levé vers un trophée / le ciel. */
export function poseRegarde(T: number, g = 0): Pose {
  const p = poseDebout(T, g);
  return { ...p, torse: -0.05, tete: [0, -0.45] };
}
/** Saut de joie (hauteur en unités pour k de 0 à 1). */
export const sautY = (k: number, haut: number) => (k <= 0 || k >= 1 ? 0 : haut * Math.sin(Math.PI * k) ** 0.85);
