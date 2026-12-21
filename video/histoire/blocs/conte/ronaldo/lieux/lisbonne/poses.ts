/**
 * Lieu « lisbonne » (vidéo Ronaldo) — poses de football (copie adaptée des lieux Messi) : conduite de balle, frappe, passe, célébration sobre
 * bras levés, gardien, applaudissements, bras croisés, regard à la fenêtre, bras ouverts (impressionné), doigt tendu (désigne), arbitre qui
 * siffle, penché pour fermer une valise.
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

/** Conduite de balle (course courte, buste penché, bras écartés pour l'équilibre) : `ph` = phase de course (rad). */
export function poseConduite(ph: number): Pose {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  return {
    y: Math.abs(c) * 0.08 - 0.06,
    torse: 0.32,
    tete: [0, 0.28],
    jambeG: mb(-s * 0.8, 0.04, Math.max(0, -c) * 1.1 + 0.15),
    jambeD: mb(s * 0.8, 0.04, Math.max(0, c) * 1.1 + 0.15),
    brasG: mb(s * 0.55, 0.45, -0.6),
    brasD: mb(-s * 0.55, 0.45, -0.6),
  };
}
/** Bras croisés (entraîneur qui observe) ; `non` fait balancer la tête. */
export function poseBrasCroises(T: number, g = 0): Pose {
  const r = Math.sin(T * 0.7 + g) * 0.04;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.4 + g) * 0.12, 0.12 + r], jambeG: mb(-0.05, 0.1), jambeD: mb(0.08, 0.04), brasG: mb(-1.25, -0.55, -1.35), brasD: mb(-1.15, -0.45, -1.45) };
}
/** À la fenêtre : mains posées sur l'appui, tête levée vers la lune. */
export function poseFenetre(T: number): Pose {
  const r = Math.sin(T * 0.8) * 0.02;
  return { y: 0, torse: 0.12, tete: [Math.sin(T * 0.3) * 0.08, -0.22 + r], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-1.0, 0.1, -0.55), brasD: mb(-1.0, -0.02, -0.55) };
}
/** Bras ouverts, paumes vers le haut : impressionné (aucune parole). */
export function poseBrasOuverts(T: number, k: number, g = 0): Pose {
  const s = Math.sin(T * 1.6 + g) * 0.06;
  const a = mel(0.05, 1.15, lis(k));
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.8 + g) * 0.25, -0.05], jambeG: mb(-0.05, 0.12, 0.1), jambeD: mb(0.05, 0.12, 0.1), brasG: mb(-0.5 * lis(k), a + s, -0.35), brasD: mb(-0.5 * lis(k), a - s, -0.35) };
}
/** Désigne quelqu'un du bras droit tendu (sans parole). */
export function poseDesigne(T: number, k = 1): Pose {
  const p = poseDebout(T, 0.3);
  const s = Math.sin(T * 2.2) * 0.05;
  return { ...p, tete: [0, 0.02], brasD: mb(mel(0.05, -1.55, lis(k)) + s, mel(0.1, 0.25, lis(k)), -0.05) };
}
/** Arbitre qui siffle : main droite à la bouche, bras gauche tendu vers le haut. */
export function poseSiffle(T: number): Pose {
  const s = Math.sin(T * 6) * 0.04;
  return { y: 0, torse: -0.05, tete: [0, -0.1], jambeG: mb(0, 0.08), jambeD: mb(0, 0.08), brasD: mb(-1.7, -0.45, -2.2), brasG: mb(-2.8 + s, 0.35, 0) };
}
/** Penché sur un banc pour fermer une valise (k : 0 → 1 = le couvercle se rabat). */
export function poseFermeValise(T: number, k: number): Pose {
  const s = Math.sin(T * 1.3) * 0.02;
  return { y: -0.12, torse: mel(0.45, 0.62, k), tete: [0, 0.45], jambeG: mb(-0.25, 0.12, 0.45), jambeD: mb(0.1, 0.12, 0.3), brasG: mb(mel(-1.6, -1.05, k) + s, 0.15, -0.2), brasD: mb(mel(-1.6, -1.05, k) - s, 0.15, -0.2) };
}
/** Petits sauts sur place, bras qui se secouent (prêt à entrer). */
export function poseEchauffe(T: number): Pose {
  const s = Math.sin(T * 9);
  return { y: Math.abs(s) * 0.07, torse: 0.08, tete: [0, 0.05], jambeG: mb(-0.1 + s * 0.12, 0.06, 0.25), jambeD: mb(-0.1 - s * 0.12, 0.06, 0.25), brasG: mb(s * 0.25, 0.25, -0.2), brasD: mb(-s * 0.25, 0.25, -0.2) };
}
