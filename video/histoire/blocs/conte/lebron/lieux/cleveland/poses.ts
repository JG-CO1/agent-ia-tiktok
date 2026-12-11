/**
 * Lieu « cleveland » (vidéo LeBron) — poses de basket (dribble, tir en suspension, dunk, défense, passe, béquilles, célébration, dépose du ballon…).
 * Convention de l'avatar (voir avatar.tsx) : x de bras / jambe négatif = vers l'avant ; z positif = vers l'extérieur ; pli négatif = coude plié vers l'avant ;
 * tête [lacet, tangage] : tangage positif = regarde vers le bas.
 */
import type { Membre, Pose } from "../../../../avatar";
import { poseAssise, poseDebout } from "../../../../avatar";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const lis = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

/** Phase d'un rebond (0 = ballon au sol, 0,5 = ballon à la main) pour une fréquence donnée. */
export const phaseDribble = (T: number, freq = 2.6) => ((T * freq) % 1 + 1) % 1;

/** Dribble sur place (ou en course : on ne remplace alors que les bras). */
export function brasDribble(T: number, freq = 2.6): { brasD: Membre; brasG: Membre } {
  const v = phaseDribble(T, freq);
  const c = Math.cos(2 * Math.PI * v); // +1 : main en haut (ballon contre la main), -1 : main basse (ballon au sol)
  return { brasD: mb(-0.85 + 0.28 * c, -0.12, -0.55 + 0.32 * c), brasG: mb(-0.55, 0.85, -0.7) };
}
export function poseDribble(T: number, freq = 2.6): Pose {
  const b = brasDribble(T, freq);
  return { y: -0.2, torse: 0.32, tete: [0, 0.05], jambeG: mb(-0.5, 0.15, 0.85), jambeD: mb(0.1, 0.1, 0.55), brasG: b.brasG, brasD: b.brasD };
}
/** Tir en suspension : k de 0 (flexion) à 1 (fin de geste). Le saut vertical est donné par `sautY`. */
export function poseTir(k: number): Pose {
  const charge = lis(k / 0.35);
  const lacher = lis((k - 0.45) / 0.2);
  const accomp = lis((k - 0.7) / 0.3);
  return {
    y: mel(-0.35, 0.06, charge) - 0.1 * accomp,
    torse: mel(0.25, -0.12, charge),
    tete: [0, mel(0.1, -0.35, charge)],
    jambeG: mb(mel(-0.7, -0.35, charge), 0.1, mel(1.2, 0.45, charge)),
    jambeD: mb(mel(-0.55, -0.2, charge), 0.1, mel(1.0, 0.35, charge)),
    brasD: mb(mel(-1.5, -2.55, charge) - 0.55 * lacher, 0.0, mel(-1.5, -0.45, charge) + 0.45 * lacher),
    brasG: mb(mel(-1.2, -2.3, charge) + 0.3 * accomp, 0.25, mel(-1.4, -0.3, charge)),
  };
}
/** Hauteur de saut (en unités du monde) d'un tir ou d'un dunk, pour k de 0 à 1. */
export const sautY = (k: number, haut: number) => (k <= 0 || k >= 1 ? 0 : haut * Math.sin(Math.PI * k) ** 0.85);

/** Dunk : un bras tendu vers le cercle, l'autre en équilibre, jambes en ciseaux. */
export function poseDunk(k: number): Pose {
  const m = lis(k / 0.25);
  return {
    y: 0.02,
    torse: -0.08 * m,
    tete: [0, -0.4 * m],
    jambeG: mb(mel(-0.3, -0.95, m), 0.18, mel(0.4, 1.0, m)),
    jambeD: mb(mel(-0.2, 0.55, m), 0.18, mel(0.3, 0.55, m)),
    brasD: mb(mel(-1.5, -3.05, m), 0.05, mel(-0.6, 0, m)),
    brasG: mb(mel(-1.0, -0.6, m), 0.95, -0.5),
  };
}
/** Défense : appui bas, bras écartés. `g` désynchronise les personnages. */
export function poseDefense(T: number, g = 0): Pose {
  const s = Math.sin(T * 5.2 + g) * 0.12;
  return { y: -0.3, torse: 0.18, tete: [0, 0.0], jambeG: mb(-0.5, 0.5 + s, 0.95), jambeD: mb(-0.5, 0.5 - s, 0.95), brasG: mb(-0.55 + s, 1.05, -0.35), brasD: mb(-0.55 - s, 1.05, -0.35) };
}
/** Défenseur qui saute pour contrer : bras levés. */
export function poseContre(): Pose {
  return { y: 0.04, torse: -0.05, tete: [0, -0.25], jambeG: mb(-0.35, 0.2, 0.7), jambeD: mb(-0.2, 0.2, 0.5), brasG: mb(-2.9, 0.3, 0), brasD: mb(-2.9, 0.3, 0) };
}
/** Attente en jeu : genoux légèrement fléchis, mains ouvertes. */
export function poseAttente(T: number, g = 0): Pose {
  const s = Math.sin(T * 3.1 + g) * 0.05;
  return { y: -0.14, torse: 0.14, tete: [0, 0.02], jambeG: mb(-0.3, 0.2, 0.6), jambeD: mb(-0.3, 0.2, 0.6), brasG: mb(-0.55 + s, 0.55, -0.7), brasD: mb(-0.55 - s, 0.55, -0.7) };
}
/** Passe : les deux bras poussent le ballon devant la poitrine. */
export function posePasse(k: number): Pose {
  const m = lis(k / 0.6);
  return { y: -0.1, torse: 0.1, tete: [0, 0.05], jambeG: mb(-0.4, 0.12, 0.7), jambeD: mb(0.0, 0.12, 0.4), brasG: mb(mel(-1.2, -1.55, m), 0.18, mel(-1.5, -0.1, m)), brasD: mb(mel(-1.2, -1.55, m), 0.18, mel(-1.5, -0.1, m)) };
}
/** Ballon tenu sur le côté, marche ou arrêt. */
export function brasBallonSous(): { brasD: Membre } {
  return { brasD: mb(-0.55, 0.15, -1.35) };
}
/** Tête basse, bras ballants (défaite, fatigue). */
export function poseTeteBasse(T: number): Pose {
  const r = Math.sin(T * 1.3) * 0.02;
  return { y: -0.12, torse: 0.3, tete: [0, 0.55], jambeG: mb(-0.1, 0.12, 0.3), jambeD: mb(-0.1, 0.12, 0.3), brasG: mb(0.15 + r, 0.2, -0.2), brasD: mb(0.15 - r, 0.2, -0.2) };
}
/** Mains sur les genoux, penché (souffle après l'effort). */
export function poseMainsGenoux(T: number): Pose {
  const r = Math.sin(T * 2.4) * 0.03;
  return { y: -0.28, torse: 0.75 + r, tete: [0, -0.1], jambeG: mb(-0.5, 0.1, 0.9), jambeD: mb(-0.5, 0.1, 0.9), brasG: mb(-0.8, 0.05, -0.15), brasD: mb(-0.8, 0.05, -0.15) };
}
/** Regard levé (vers le tableau, les bannières, le cercle). */
export function poseRegardeHaut(T: number, g = 0, ballonSous = false): Pose {
  const p = poseDebout(T, g);
  return { ...p, torse: -0.04, tete: [0, -0.5], ...(ballonSous ? brasBallonSous() : {}) };
}
/** Célébration : bras levés, sauts. */
export function poseCelebre(T: number, g = 0): Pose {
  const s = Math.sin(T * 9 + g);
  return { y: 0.08 + Math.abs(s) * 0.12, torse: -0.1, tete: [0, -0.3], jambeG: mb(-0.2 + s * 0.15, 0.15, 0.4), jambeD: mb(-0.2 - s * 0.15, 0.15, 0.4), brasG: mb(-2.85 + s * 0.2, 0.55, -0.1), brasD: mb(-2.85 - s * 0.2, 0.55, -0.1) };
}
/** Un bras levé (porte une coupe), l'autre le long du corps. */
export function poseCoupeHaut(T: number): Pose {
  const s = Math.sin(T * 6);
  return { y: 0.05 + Math.abs(s) * 0.05, torse: -0.08, tete: [0, -0.35], jambeG: mb(-0.1, 0.15, 0.25), jambeD: mb(-0.1, 0.15, 0.25), brasD: mb(-3.0, 0.15, 0), brasG: mb(-0.2, 0.8, -0.2) };
}
/** Groupe en cercle : les bras tendus vers le centre. */
export function poseGroupe(T: number, g = 0): Pose {
  const s = Math.sin(T * 6 + g) * 0.1;
  return { y: -0.1 + Math.abs(s) * 0.4, torse: 0.2, tete: [0, 0.2], jambeG: mb(-0.3, 0.2, 0.55), jambeD: mb(-0.3, 0.2, 0.55), brasG: mb(-1.55 + s, 0.25, -0.1), brasD: mb(-1.55 - s, 0.25, -0.1) };
}
/** Assis sur le banc (hanches à `h`), jambe gauche (blessée) allongée vers l'avant si `blessure`. */
export function poseBanc(T: number, h: number, blessure: boolean, tete = 0.5): Pose {
  const p = poseAssise(T, h);
  return { ...p, torse: tete > 0.2 ? 0.4 : 0.08, tete: [0, tete], brasG: mb(-0.5, 0.15, -0.9), brasD: mb(-0.5, 0.15, -0.9), ...(blessure ? { jambeG: mb(-1.5, 0.05, 0) } : {}) };
}
/** Assis par terre, la main sur le pied gauche (chute). */
export function poseAssisSol(T: number): Pose {
  const r = Math.sin(T * 8) * 0.03;
  return { y: -0.78, torse: 0.55, tete: [0.1, 0.55], jambeG: mb(-1.5, 0.12, 0.05), jambeD: mb(-1.2, 0.35, 0.5), brasG: mb(-1.45 + r, 0.0, -0.1), brasD: mb(-0.3, 0.7, -0.4) };
}
/** Béquilles : marche lente, jambe gauche relevée ; `ph` = phase de marche. */
export function poseBequilles(ph: number, avance: boolean): Pose {
  const s = avance ? Math.sin(ph) : 0;
  return { y: 0.0, torse: 0.18, tete: [0, 0.3], jambeG: mb(-0.55, 0.05, 0.9), jambeD: mb(s * 0.25, 0.04, 0.1), brasG: mb(-0.5 - s * 0.25, 0.42, -0.1), brasD: mb(-0.5 - s * 0.25, 0.42, -0.1) };
}
/** Dépose du ballon : le joueur se penche (k de 0 à 1). */
export function poseDepose(k: number): Pose {
  const m = Math.sin(Math.PI * lis(k)) ** 0.7;
  return { y: -0.5 * m, torse: 0.95 * m, tete: [0, 0.35 * m], jambeG: mb(-0.9 * m, 0.1, 1.4 * m), jambeD: mb(-0.5 * m, 0.1, 0.9 * m), brasD: mb(-1.7 * m - 0.55 * (1 - m), 0.1, -0.4 * m - 1.35 * (1 - m)), brasG: mb(-1.3 * m, 0.3, -0.3 * m) };
}
/** Salut / fête : un bras levé qui s'agite. */
export function poseSalut(T: number): Pose {
  const s = Math.sin(T * 7);
  return { y: 0, torse: 0, tete: [0, -0.1], jambeG: mb(0, 0.08, 0.1), jambeD: mb(0, 0.08, 0.1), brasD: mb(-2.6, 0.35 + s * 0.2, -0.2), brasG: mb(0.05, 0.12, -0.1) };
}
/** Bras croisés devant la poitrine (adversaires menaçants). */
export function poseBrasCroises(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.015;
  return { y: -0.02, torse: 0.03, tete: [0, 0.04], jambeG: mb(-0.02, 0.18 + r, 0.06), jambeD: mb(-0.02, 0.18 - r, 0.06), brasG: mb(-0.9, -0.55, -1.8), brasD: mb(-0.9, -0.55, -1.8) };
}
/** Arbitre : bras levé tenant le ballon. */
export function poseArbitre(): Pose {
  return { y: -0.05, torse: 0.05, tete: [0, -0.15], jambeG: mb(-0.1, 0.12, 0.2), jambeD: mb(-0.1, 0.12, 0.2), brasD: mb(-2.4, 0.1, -0.5), brasG: mb(-0.3, 0.3, -0.3) };
}
/** Saut à la balle (entre-deux) : bras tendu vers le haut. */
export function poseSautBalle(): Pose {
  return { y: 0.06, torse: -0.1, tete: [0, -0.45], jambeG: mb(-0.3, 0.15, 0.6), jambeD: mb(-0.2, 0.15, 0.5), brasD: mb(-3.0, 0.1, 0), brasG: mb(-0.3, 0.7, -0.3) };
}

// ------------------------------------------------------------------ Poses propres au lieu « cleveland »
/** Organise le jeu : bras droit tendu qui désigne, bras gauche ouvert, appui stable. */
export function poseOrganise(T: number): Pose {
  const s = Math.sin(T * 4.2) * 0.12;
  return { y: -0.08, torse: 0.08, tete: [0.25, -0.05], jambeG: mb(-0.25, 0.25, 0.4), jambeD: mb(0.1, 0.22, 0.3), brasD: mb(-1.55 + s, 0.55, -0.05), brasG: mb(-0.4, 0.75, -0.5) };
}
/** Rebond : saut, les deux bras tendus vers le haut, mains rapprochées. */
export function poseRebond(): Pose {
  return { y: 0.04, torse: -0.08, tete: [0, -0.45], jambeG: mb(-0.4, 0.18, 0.8), jambeD: mb(-0.15, 0.18, 0.5), brasG: mb(-2.95, 0.12, 0), brasD: mb(-2.95, 0.12, 0) };
}
/** Fierté calme : buste droit, poings serrés le long du corps, menton levé. */
export function poseFier(T: number): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return { y: 0, torse: -0.05, tete: [0, -0.12], jambeG: mb(-0.05, 0.2, 0.08), jambeD: mb(-0.05, 0.2, 0.08), brasG: mb(0.05 + r, 0.22, -0.25), brasD: mb(0.05 - r, 0.22, -0.25) };
}
/** Les deux bras levés vers le ciel, regard qui suit (le trophée s'envole). */
export function poseBrasLeves(T: number): Pose {
  const s = Math.sin(T * 2.2) * 0.06;
  return { y: 0.02, torse: -0.12, tete: [0, -0.6], jambeG: mb(-0.1, 0.15, 0.2), jambeD: mb(-0.1, 0.15, 0.2), brasG: mb(-2.75 + s, 0.45, -0.1), brasD: mb(-2.75 - s, 0.45, -0.1) };
}
