/**
 * « Dans cet hôpital… » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers l'extérieur ;
 * pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], lacet > 0 = vers sa gauche,
 * tangage > 0 = regard baissé). Chaque pose est une fonction du temps (jamais figée : respiration, léger balancement de la tête).
 */
import { melPose, poseDebout, poseMarche, type Membre, type Pose } from "../../avatar";
import { borne, mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
const pose = (o: Partial<Pose>): Pose => ({ y: 0, torse: 0, tete: [0, 0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(0.05, 0.08, -0.08), ...o });
const bord = (a: number) => Math.max(-1.15, Math.min(1.15, a));

/** Angle (lacet de tête) pour regarder un point depuis (pos, ry) : > 0 = à sa gauche. */
export function yawVers(pos: [number, number, number], ry: number, cible: [number, number, number]): number {
  let d = Math.atan2(cible[0] - pos[0], cible[2] - pos[2]) - ry;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return bord(d);
}

/** Debout, détendu : respiration, tête qui bouge un peu. */
export function repos(T: number, g = 0, yaw = 0, tang = 0): Pose {
  const p = poseDebout(T, g);
  return { ...p, tete: [yaw + Math.sin(T * 0.45 + g) * 0.06, tang + resp(T, g, 0.02)] };
}
/** Marche normale (phase = distance parcourue × cadence). */
export const marche = (phase: number): Pose => poseMarche(phase, 0.95);
/** Marche tête basse, mains jointes devant (les infirmières qui évitent son regard). */
export function marcheBas(phase: number): Pose {
  const p = poseMarche(phase, 0.7);
  p.tete = [0, 0.55];
  p.torse = 0.14;
  p.brasG = mb(-0.75, -0.1, -1.1);
  p.brasD = mb(-0.75, 0.1, -1.1);
  return p;
}
/** Marche furtive : petits pas, torse penché, tête qui guette, bras près du corps. */
export function marcheFurtive(phase: number): Pose {
  const p = poseMarche(phase, 0.55);
  p.torse = 0.22;
  p.y = -0.1;
  p.tete = [Math.sin(phase * 0.5) * 0.35, 0.05];
  p.brasG = mb(-0.3 + (p.brasG.x ?? 0) * 0.3, 0.08, -0.5);
  p.brasD = mb(-0.5, 0.08, -0.6);
  return p;
}
/** Marche en tenant un plateau devant soi à deux mains. */
export function marchePlateau(phase: number): Pose {
  const p = poseMarche(phase, 0.7);
  p.brasG = mb(-1.15, 0.1, -1.0);
  p.brasD = mb(-1.15, -0.1, -1.0);
  p.tete = [0, 0.3];
  return p;
}
/** Marche en fauteuil... non : marche d'adulte pressé, mallette sous le bras. */
export function marcheDoc(phase: number): Pose {
  const p = poseMarche(phase, 0.9);
  p.brasD = mb(-0.5, 0.1, -1.4);
  p.tete = [0, 0.1];
  return p;
}
/** Course joyeuse : bras qui s'ouvrent. */
export function courseOuverte(phase: number): Pose {
  const s = Math.sin(phase);
  return {
    y: Math.abs(Math.cos(phase)) * 0.06 - 0.03,
    torse: 0.12,
    tete: [0, -0.05],
    jambeG: mb(-s * 0.95, 0, Math.max(0, -Math.cos(phase)) * 1.1),
    jambeD: mb(s * 0.95, 0, Math.max(0, Math.cos(phase)) * 1.1),
    brasG: mb(-0.9 + s * 0.3, 0.9, -0.5),
    brasD: mb(-0.9 - s * 0.3, 0.9, -0.5),
  };
}
/** Course affolée (le narrateur qui court vers l'aile B) : bras fouettés, torse penché. */
export function courseAffolee(phase: number): Pose {
  const s = Math.sin(phase);
  return {
    y: Math.abs(Math.cos(phase)) * 0.07 - 0.04,
    torse: 0.3,
    tete: [0, 0.05],
    jambeG: mb(-s * 1.05, 0, Math.max(0, -Math.cos(phase)) * 1.3),
    jambeD: mb(s * 1.05, 0, Math.max(0, Math.cos(phase)) * 1.3),
    brasG: mb(s * 1.1, 0.12, -1.0),
    brasD: mb(-s * 1.1, 0.12, -1.0),
  };
}

/** Bras croisés, tête tournée (dédain). */
export function croise(T: number, g = 0, yaw = 0, tang = -0.05): Pose {
  return pose({ torse: -0.03, tete: [yaw + Math.sin(T * 0.5 + g) * 0.04, tang + resp(T, g, 0.02)], brasG: mb(-0.95, -0.7, -2.15), brasD: mb(-0.95, -0.7, -2.15) });
}
/** Montre du doigt (bras droit tendu devant, le doigt vers la caméra), l'autre main sur la hanche. */
export function pointe(T: number, g = 0, yaw = 0, k = 1): Pose {
  const r = Math.sin(T * 6 + g) * 0.04;
  return pose({ torse: 0.06 * k, tete: [yaw, -0.05], brasD: mb(mel(0.05, -1.5 + r, k), mel(0.08, -0.05, k), mel(-0.08, -0.05, k)), brasG: mb(-0.3, 0.55, -1.1) });
}
/** Montre son bracelet (poignet gauche levé, face à la caméra, avant-bras vertical). */
export function montreBracelet(T: number, g = 0, k = 1, yaw = 0): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.03;
  return pose({ torse: 0.0, tete: [yaw, 0.18 + resp(T, g, 0.02)], brasG: mb(mel(0.05, -0.85, k) + r, mel(0.08, 0.08, k), mel(-0.08, -1.75, k)) });
}
/** Poignet levé près du visage, tête penchée vers lui (il lit son bracelet) ; `poing` : l'autre poing serré contre le ventre. */
export function litBracelet(T: number, g = 0, k = 1): Pose {
  return pose({ torse: 0.1 * k, tete: [0.1 * k, mel(0, 0.5, k) + resp(T, g, 0.015)], brasG: mb(mel(0.05, -1.05, k), mel(0.08, -0.05, k), mel(-0.08, -1.9, k)), brasD: mb(mel(0.05, -0.8, k), -0.05, mel(-0.08, -1.6, k)) });
}
/** Poing serré le long du corps, regard au sol (le bracelet noir serré dans sa main). */
export function poingSerre(T: number, g = 0, k = 1): Pose {
  const tr = Math.sin(T * 13) * 0.012 * k;
  return pose({ torse: 0.1 * k, tete: [0.05, 0.5 * k + resp(T, g, 0.02)], brasG: mb(mel(0.05, -0.55, k) + tr, mel(0.08, -0.1, k), mel(-0.08, -1.45, k)), brasD: mb(0.1, 0.1, -0.1) });
}
/** Bras ouverts en grand (accueille, court vers). */
export function ouvre(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 2.4 + g) * 0.03;
  return pose({ torse: -0.04 * k, tete: [0, -0.06 * k + r], brasG: mb(mel(0.05, -0.55, k), mel(0.08, 1.5, k), mel(-0.08, -0.25, k)), brasD: mb(mel(0.05, -0.55, k), mel(0.08, 1.5, k), mel(-0.08, -0.25, k)) });
}
/** Étreinte : bras refermés autour de l'autre, tête posée sur le côté (`cote` = ±1). */
export function etreint(T: number, g = 0, k = 1, cote = 1, haut = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return pose({ y: -0.02, torse: 0.1 * k, tete: [0.2 * cote * k, 0.12 * k + r], brasG: mb(mel(0.05, -1.25 - haut, k), mel(0.08, -0.45, k), mel(-0.08, -1.1, k)), brasD: mb(mel(0.05, -1.25 - haut, k), mel(0.08, -0.45, k), mel(-0.08, -1.1, k)) });
}
/** Assis, mains sur les cuisses (banc, chaise) ; `h` = hauteur du bassin (unités de l'avatar). */
export function assis(T: number, g = 0, h = 1.3, yaw = 0, tang = 0.05): Pose {
  return pose({ y: h - 0.95, torse: 0.04, tete: [yaw + Math.sin(T * 0.4 + g) * 0.05, tang + resp(T, g, 0.02)], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.62, 0.08, -0.75), brasD: mb(-0.62, -0.08, -0.75) });
}
/** Assis à table, penché sur son plateau : mange (cuillère qui monte et descend) ; `k` = 0 immobile. */
export function mange(T: number, g = 0, h = 1.3, yaw = 0, k = 1): Pose {
  const c = (Math.sin(T * 3.2 + g) + 1) / 2;
  return pose({ y: h - 0.95, torse: 0.16, tete: [yaw, 0.2 + c * 0.1 * k], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.85, 0.12, -0.9), brasD: mb(-1.0 - c * 0.5 * k, -0.1, -1.1 - c * 0.5 * k) });
}
/** Assis, regard dans le vide, le plateau devant lui, la cuillère reposée (seul). */
export function assisTriste(T: number, g = 0, h = 1.3, yaw = 0): Pose {
  return pose({ y: h - 0.95, torse: 0.2, tete: [yaw, 0.4 + resp(T, g, 0.02)], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.8, 0.1, -0.95), brasD: mb(-0.8, -0.1, -0.95) });
}
/** Assis, serré contre les autres, qui chuchote / regarde de côté. */
export function assisCommere(T: number, g = 0, h = 1.3, yaw = 0): Pose {
  return pose({ y: h - 0.95, torse: 0.06, tete: [yaw, -0.02 + resp(T, g, 0.03)], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.62, 0.08, -0.75), brasD: mb(-0.95, -0.1, -2.1) });
}
/** Dans un fauteuil roulant : mains sur les roues. */
export function fauteuil(T: number, g = 0, h = 1.3, yaw = 0, tang = 0): Pose {
  return pose({ y: h - 0.95, torse: 0.03, tete: [yaw + Math.sin(T * 0.4 + g) * 0.05, tang + resp(T, g, 0.02)], jambeG: mb(-1.5, 0.04, 0.35), jambeD: mb(-1.5, -0.04, 0.35), brasG: mb(-0.55, 0.22, -0.5), brasD: mb(-0.55, -0.22, -0.5) });
}
/** Tête baissée, mains jointes devant (infirmière gênée). */
export function teteBasse(T: number, g = 0, yaw = 0): Pose {
  return pose({ torse: 0.1, tete: [yaw * 0.5, 0.6 + resp(T, g, 0.03)], brasG: mb(-0.75, -0.12, -1.15), brasD: mb(-0.75, 0.12, -1.15) });
}
/** Parle avec des gestes de la main (infirmière qui ment doucement / docteur qui explique). */
export function parle(T: number, g = 0, yaw = 0, tang = 0.12): Pose {
  const s = Math.sin(T * 2.6 + g);
  return pose({ torse: 0.05, tete: [yaw, tang + Math.max(0, s) * 0.06], brasD: mb(-0.85 + s * 0.2, -0.2, -1.25 + s * 0.15), brasG: mb(-0.4, 0.15, -1.3) });
}
/** Dort sur le bureau : buste couché sur les bras croisés, tête de côté (assise). */
export function sommeil(T: number, g = 0, h = 1.3): Pose {
  return pose({ y: h - 0.95 + Math.sin(T * 1.1 + g) * 0.012, torse: 1.15, tete: [0.9, 0.1], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-1.3, 0.2, -0.3), brasD: mb(-1.3, -0.2, -0.3) });
}
/** Allongé sur le dos (à poser avec rx = -π/2) : dort (respiration), bras le long du corps. */
export function allongeDort(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return pose({ y: r, tete: [0, 0], brasG: mb(0.05, 0.1, 0), brasD: mb(0.05 + r, 0.1, 0) });
}
/** Allongé, éveillé : la tête se tourne (`yaw`), la main du bracelet repose sur la couverture (visible). */
export function allongeEveille(T: number, g = 0, yaw = 0, k = 1): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.012;
  return pose({ y: r, tete: [yaw, 0], brasG: mb(0.05, 0.1, 0), brasD: mb(mel(0.05, -0.4, k), mel(0.1, 0.35, k), mel(0, -0.2, k)) });
}
/** Assise sur le bord d'un lit (jambes qui pendent), dos droit. */
export function assiseLit(T: number, g = 0, h = 1.3, yaw = 0): Pose {
  return pose({ y: h - 0.95, torse: 0.06, tete: [yaw, 0.04 + resp(T, g, 0.02)], jambeG: mb(-1.5, 0, 0.3), jambeD: mb(-1.5, 0, 0.3), brasG: mb(-0.4, 0.15, -0.4), brasD: mb(-0.4, -0.15, -0.4) });
}
/** Se penche pour ouvrir un tiroir du bas : accroupi, bras tendus. */
export function tiroir(T: number, g = 0, k = 1): Pose {
  return pose({ y: -0.5 * k, torse: 0.45 * k, tete: [0, 0.4 * k + resp(T, g, 0.02)], jambeG: mb(-1.7 * k, 0, 2.2 * k), jambeD: mb(-1.7 * k, 0, 2.2 * k), brasG: mb(-1.3 * k, 0.1, -0.3 * k), brasD: mb(-1.3 * k, -0.1, -0.3 * k) });
}
/** Lit une feuille tenue à deux mains devant la poitrine, tête baissée (émotion qui monte : le bras tremble). */
export function litNote(T: number, g = 0, k = 1): Pose {
  const tr = Math.sin(T * 11) * 0.008 * k;
  return pose({ torse: 0.1, tete: [0, mel(0.1, 0.45, k) + resp(T, g, 0.02)], brasG: mb(-1.05 + tr, 0.16, -1.35), brasD: mb(-1.05 - tr, -0.16, -1.35) });
}
/** Lampe torche en main droite, bras en avant et un peu baissé ; la tête guette. */
export function lampe(T: number, g = 0, yaw = 0): Pose {
  return pose({ torse: 0.12, tete: [yaw + Math.sin(T * 0.9 + g) * 0.25, 0.05], brasD: mb(-1.15, -0.1, -0.35), brasG: mb(-0.3, 0.1, -0.5) });
}
/** Tend le bras en l'air vers un crochet et attrape (clé), `k` = avancement. */
export function attrape(T: number, g = 0, k = 1): Pose {
  return pose({ torse: -0.04 * k, tete: [0.1, -0.35 * k], brasD: mb(mel(0.05, -2.5, k), mel(0.08, -0.12, k), mel(-0.08, -0.1, k)), brasG: mb(-0.3, 0.2, -0.5) });
}
/** Épingle un dessin au mur : bras droit levé devant, la main contre le panneau. */
export function epingle(T: number, g = 0, k = 1): Pose {
  const t = Math.sin(T * 9) * 0.03 * k;
  return pose({ torse: 0.04, tete: [0.1, -0.1], brasD: mb(mel(0.05, -1.95, k) + t, mel(0.08, -0.1, k), mel(-0.08, -0.2, k)), brasG: mb(mel(0.05, -1.15, k), 0.15, mel(-0.08, -1.2, k)) });
}
/** Écrit au stylo sur son bracelet : poignet gauche tendu devant lui, main droite qui trace. */
export function ecrit(T: number, g = 0): Pose {
  const s = Math.sin(T * 8) * 0.04;
  return pose({ torse: 0.2, tete: [0.0, 0.55], brasG: mb(-1.2, -0.1, -0.7), brasD: mb(-1.25 + s, 0.25, -1.45) });
}
/** Se tourne vers quelqu'un, bras ballants, immobile (stupeur) ; `yaw` = direction du regard. */
export function fige(T: number, g = 0, yaw = 0, tang = 0): Pose {
  return pose({ tete: [yaw, tang + resp(T, g, 0.01)], brasG: mb(0.04, 0.1, -0.12), brasD: mb(0.04, 0.1, -0.12) });
}
/** Mains sur la bouche (surprise, émotion). */
export function mainsBouche(T: number, g = 0, yaw = 0): Pose {
  return pose({ torse: 0.04, tete: [yaw, 0.08 + resp(T, g, 0.02)], brasG: mb(-0.95, -0.15, -2.2), brasD: mb(-0.95, 0.15, -2.2) });
}
/** Main sur le cœur. */
export function coeur(T: number, g = 0, yaw = 0): Pose {
  return pose({ torse: 0.05, tete: [yaw, 0.2 + resp(T, g, 0.02)], brasD: mb(-0.75, -0.08, -2.35) });
}
/** Penché en avant, une main sur le matelas, l'autre sur le bras du patient (docteur qui examine). */
export function examine(T: number, g = 0, yaw = 0): Pose {
  return pose({ y: -0.02, torse: 0.34, tete: [yaw, 0.2 + resp(T, g, 0.02)], jambeG: mb(-0.2, 0.06, 0.1), jambeD: mb(0.1, 0.06, 0.05), brasG: mb(-0.9, 0.1, -0.2), brasD: mb(-0.8, -0.1, -0.3) });
}
/** Tête qui se tourne progressivement (de `a` à `b`) pendant que les bras restent le long du corps. */
export function tourne(T: number, g: number, t0: number, dur: number, a: number, b: number, tang = 0): Pose {
  return pose({ tete: [mel(a, b, sm((T - t0) / dur)), tang + resp(T, g, 0.01)], brasG: mb(0.04, 0.1, -0.12), brasD: mb(0.04, 0.1, -0.12) });
}
export { melPose, pose };
