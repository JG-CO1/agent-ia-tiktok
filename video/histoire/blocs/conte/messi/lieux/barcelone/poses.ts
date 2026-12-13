/**
 * Poses de football du lieu « barcelone » (vidéo Messi) : conduite de balle, frappe, bras croisés (entraîneurs qui hésitent), joie,
 * à genoux, porté en triomphe, assis qui écrit, valise à la main, regard à la fenêtre.
 * Conventions de l'avatar : bras x < 0 = vers l'avant, x ≈ −π = levés ; z > 0 = écarté ; pli < 0 = coude fléchi ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié.
 */
import { poseAssise, type Membre, type Pose } from "../../../../avatar";
import { mel } from "../../../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const lisse = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};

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
/** Course de joueur (sans ballon), plus ample que la marche. */
export function poseCourseJ(ph: number): Pose {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  return {
    y: Math.abs(c) * 0.12 - 0.05,
    torse: 0.24,
    tete: [0, 0.05],
    jambeG: mb(-s * 1.0, 0, Math.max(0, -c) * 1.25),
    jambeD: mb(s * 1.0, 0, Math.max(0, c) * 1.25),
    brasG: mb(s * 0.95, 0.1, -1.0),
    brasD: mb(-s * 0.95, 0.1, -1.0),
  };
}
/** Frappe du pied droit (k : 0 → 1) : armé, impact à k ≈ 0,5, accompagnement. */
export function poseFrappe(k: number): Pose {
  const arme = lisse(k / 0.42);
  const coup = lisse((k - 0.42) / 0.16);
  const suite = lisse((k - 0.58) / 0.42);
  const jd = mel(mel(0, 0.95, arme), -1.25, coup) + 0.35 * suite;
  return {
    y: -0.08,
    torse: mel(0.1, -0.12, coup),
    tete: [0, 0.3],
    jambeG: mb(-0.15, 0.06, 0.35),
    jambeD: mb(jd, -0.02, mel(mel(0.1, 1.4, arme), 0.15, coup)),
    brasG: mb(mel(0.3, -0.5, coup), 1.1, -0.3),
    brasD: mb(mel(-0.6, 0.6, coup), 0.7, -0.3),
  };
}
/** Bras croisés (entraîneur sceptique) : poids sur une jambe, tête qui penche ou fait « non ». */
export function poseBrasCroises(T: number, g = 0, non = 0): Pose {
  const r = Math.sin(T * 0.7 + g) * 0.04;
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 5.5 + g) * 0.22 * non + Math.sin(T * 0.4 + g) * 0.12, 0.12 + r], jambeG: mb(-0.05, 0.1), jambeD: mb(0.08, 0.04), brasG: mb(-1.25, -0.55, -1.35), brasD: mb(-1.15, -0.45, -1.45) };
}
/** Une main au menton (perplexe). */
export function poseMenton(T: number, g = 0): Pose {
  const r = Math.sin(T * 0.9 + g) * 0.03;
  return { y: 0, torse: 0.06, tete: [Math.sin(T * 0.5 + g) * 0.15, 0.1], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.06), brasG: mb(-1.1, -0.45, -1.45), brasD: mb(-1.95 + r, -0.35, -2.15) };
}
/** Mains sur les hanches. */
export function poseHanches(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.03;
  return { y: -0.01, torse: 0.08, tete: [Math.sin(T * 0.4 + g) * 0.25, 0.08], jambeG: mb(-0.05, 0.12, 0.1), jambeD: mb(-0.05, 0.0, 0.1), brasG: mb(0.15 + r, 0.65, -0.95), brasD: mb(0.15 - r, 0.65, -0.95) };
}
/** Inquiet, assis : mains jointes devant la bouche. */
export function poseAssisInquiet(T: number, h: number, g = 0): Pose {
  const p = poseAssise(T, h);
  const r = Math.sin(T * 1.2 + g) * 0.04;
  return { ...p, torse: 0.25, tete: [Math.sin(T * 0.6 + g) * 0.12, 0.05], brasG: mb(-1.75 + r, -0.3, -1.6), brasD: mb(-1.7 - r, -0.3, -1.65) };
}
/** Assis à table, bras droit qui écrit (petits mouvements), bras gauche posé. */
export function poseEcrit(T: number, h: number): Pose {
  const p = poseAssise(T, h);
  return { ...p, torse: 0.32, tete: [0.05, 0.42], brasG: mb(-1.0, -0.05, -0.75), brasD: mb(-1.05 + Math.sin(T * 9) * 0.04, 0.05 + Math.sin(T * 6.3) * 0.08, -0.85) };
}
/** Assis à table, attentif (mains sur la table). */
export function poseAttable(T: number, h: number, g = 0): Pose {
  const p = poseAssise(T, h);
  return { ...p, torse: 0.18, tete: [Math.sin(T * 0.5 + g) * 0.2, 0.15], brasG: mb(-1.1, 0.0, -0.55), brasD: mb(-1.1, 0.0, -0.55) };
}
/** Debout, une valise tenue au bout du bras droit (bras tendu le long du corps). */
export function poseValise(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.5 + g) * 0.02;
  return { y: 0, torse: 0, tete: [Math.sin(T * 0.4 + g) * 0.2, 0], jambeG: mb(0), jambeD: mb(0), brasG: mb(r, 0.06), brasD: mb(0.02, -0.08, 0) };
}
/** À la fenêtre : mains posées sur l'appui, tête levée vers la lune. */
export function poseFenetre(T: number): Pose {
  const r = Math.sin(T * 0.8) * 0.02;
  return { y: 0, torse: 0.12, tete: [Math.sin(T * 0.3) * 0.08, -0.22 + r], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-1.0, 0.1, -0.55), brasD: mb(-1.0, -0.02, -0.55) };
}
/** Jongle : genou qui monte en rythme (`ph`). */
export function poseJongle(ph: number): Pose {
  const s = Math.max(0, Math.sin(ph));
  return { y: -0.04, torse: 0.18, tete: [0, 0.4], jambeG: mb(-0.05, 0.06, 0.1), jambeD: mb(-1.2 * s, 0, 1.3 * s), brasG: mb(-0.2, 0.55, -0.4), brasD: mb(-0.2, 0.55, -0.4) };
}
/** Joie : bras levés, petits sauts. */
export function poseJoie(T: number, g = 0): Pose {
  const s = Math.sin(T * 7 + g * 6);
  return { y: Math.abs(s) * 0.12, torse: -0.12, tete: [0, -0.3], jambeG: mb(-0.1 + s * 0.1, 0.1, 0.35), jambeD: mb(-0.1 - s * 0.1, 0.0, 0.35), brasG: mb(-2.8 + s * 0.2, 0.4, -0.2), brasD: mb(-2.8 - s * 0.2, 0.4, -0.2) };
}
/** Applaudit (mains qui se rejoignent devant la poitrine, 4 Hz). */
export function poseApplaudit(T: number, g = 0): Pose {
  const k = (Math.sin(T * 25 + g * 3) + 1) / 2;
  return { y: 0, torse: 0.02, tete: [0, -0.05], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.35, mel(-0.15, 0.25, k), -1.2), brasD: mb(-1.35, mel(-0.15, 0.25, k), -1.2) };
}
/** Prêt à entrer : petits sauts sur place, bras qui se secouent. */
export function poseEchauffe(T: number): Pose {
  const s = Math.sin(T * 9);
  return { y: Math.abs(s) * 0.07, torse: 0.08, tete: [0, 0.05], jambeG: mb(-0.1 + s * 0.12, 0.06, 0.25), jambeD: mb(-0.1 - s * 0.12, 0.06, 0.25), brasG: mb(s * 0.25, 0.25, -0.2), brasD: mb(-s * 0.25, 0.25, -0.2) };
}
