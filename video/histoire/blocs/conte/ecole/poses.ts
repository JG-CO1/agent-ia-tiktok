/**
 * « École / Diapason » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard baissé ; z > 0 = écarte le bras ; pli < 0 = coude plié).
 */
import { HANCHE, poseAssise, poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const jambes = (g = 0.07): Pick<Pose, "jambeG" | "jambeD"> => ({ jambeG: mb(-0.03, g), jambeD: mb(0.03, g) });

/** Le narrateur à l'arrêt : épaules rentrées, regard bas, souffle lent (la honte de son zéro). */
export function poseHonte(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return { y: -0.02, torse: 0.07, tete: [Math.sin(T * 0.4 + g) * 0.06, 0.3 + r], ...jambes(), brasG: mb(0.08, 0.06, -0.12), brasD: mb(0.08, -0.06, -0.12) };
}
/** Tient bon : menton relevé, poings serrés le long du corps (détermination). */
export function poseDetermine(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.6) * 0.012;
  return { y: 0, torse: -0.03 * k, tete: [0, mel(0.2, -0.1, k) + r], ...jambes(0.1), brasG: mb(mel(0.08, -0.15, k), 0.12, mel(-0.12, -0.6, k)), brasD: mb(mel(0.08, -0.15, k), -0.12, mel(-0.12, -0.6, k)) };
}
/** « Présent ! » : la main droite levée droit (appel du matin), tête haute. */
export function poseLeveMain(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 5 + g) * 0.04;
  return { y: 0, torse: -0.04 * k, tete: [0, -0.1 * k], ...jambes(), brasG: mb(0.06, 0.08, -0.1), brasD: mb(mel(0.06, -2.95 + r, k), -0.1, mel(-0.1, -0.15, k)) };
}
/** « Présent » du narrateur à la machine : sur la pointe de la voix, poitrine ouverte, poings fermés, tête haute. */
export function posePresent(T: number, k = 1): Pose {
  const r = Math.sin(T * 9) * 0.01;
  return { y: 0.0, torse: -0.07 * k, tete: [0, mel(0.1, -0.18, k)], ...jambes(0.1), brasG: mb(mel(0.06, -0.25, k) + r, 0.2 * k, mel(-0.1, -0.7, k)), brasD: mb(mel(0.06, -0.25, k) - r, -0.2 * k, mel(-0.1, -0.7, k)) };
}
/** Chante : tête rejetée en arrière, poitrine gonflée, mains jointes sur le cœur (k = ouverture progressive). */
export function poseChante(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.4) * 0.015;
  return { y: 0.02 * k, torse: -0.1 * k, tete: [0, mel(0.05, -0.32, k) + r], ...jambes(0.1), brasG: mb(mel(0.06, -0.85, k), mel(0.1, 0.3, k), mel(-0.1, -2.1, k)), brasD: mb(mel(0.06, -0.85, k), mel(-0.1, -0.3, k), mel(-0.1, -2.1, k)) };
}
/** Frotte un tableau avec une éponge : bras droit levé qui va et vient, torse penché vers le tableau. */
export function poseFrotte(T: number, g = 0): Pose {
  const s = Math.sin(T * 6.5 + g);
  return { y: -0.02, torse: 0.12, tete: [0, -0.1], jambeG: mb(-0.1 * s, 0.07, 0.05), jambeD: mb(0.1 * s, 0.07, 0.05), brasG: mb(-0.35, 0.12, -0.5), brasD: mb(-2.05 + 0.18 * s, -0.12, -0.3 + 0.2 * s) };
}
/** Tire une planche : bras tendus vers l'avant, tout le corps en arrière par à-coups. */
export function poseTire(T: number, k = 1): Pose {
  const s = Math.max(0, Math.sin(T * 7));
  return { y: -0.04 * k, torse: mel(0.05, -0.18, k * s), tete: [0, 0.05], jambeG: mb(-0.35 * k, 0.1, 0.3 * k), jambeD: mb(0.3 * k, 0.1, 0.2 * k), brasG: mb(mel(0.06, -1.55, k), 0.14, -0.15), brasD: mb(mel(0.06, -1.55, k), -0.14, -0.15) };
}
/** Pousse la porte du plat de la main. */
export function posePousseMain(T: number, k = 1): Pose {
  const s = Math.sin(T * 3) * 0.02;
  return { y: -0.02 * k, torse: 0.14 * k, tete: [0, 0.05], jambeG: mb(-0.3 * k, 0.1, 0.2 * k), jambeD: mb(0.35 * k, 0.1, 0.1), brasG: mb(0.1, 0.1, -0.2), brasD: mb(mel(0.06, -1.5 + s, k), -0.1, -0.1) };
}
/** Touche la pierre du bout des doigts (initiales gravées) : bras droit tendu, tête penchée. */
export function poseTouche(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.2) * 0.012;
  return { y: -0.01, torse: 0.1 * k, tete: [0, mel(0.1, 0.12, k)], ...jambes(0.08), brasG: mb(mel(0.06, -0.5, k), 0.15, mel(-0.1, -0.9, k)), brasD: mb(mel(0.06, -1.55, k) + r, -0.06, mel(-0.1, -0.2, k)) };
}
/** Regarde en l'air (corde, cloche) : tête en arrière, bras ballants un peu écartés. */
export function poseRegardeHaut(T: number, g = 0, haut = -0.6): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.02;
  return { y: 0, torse: -0.07, tete: [Math.sin(T * 0.3 + g) * 0.05, haut + r], ...jambes(0.08), brasG: mb(0.1, 0.2, -0.1), brasD: mb(0.1, -0.2, -0.1) };
}
/** Stupeur : bras ballants, bouche ouverte (visage « surpris » par ailleurs), léger recul. */
export function poseStupeur(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.015;
  return { y: 0, torse: -0.1, tete: [0, -0.35 + r], jambeG: mb(0.1, 0.1), jambeD: mb(-0.05, 0.1), brasG: mb(0.15, 0.25, -0.3), brasD: mb(0.15, -0.25, -0.3) };
}
/** Mains sur les oreilles (le vacarme). */
export function poseOreilles(T: number, g = 0): Pose {
  const r = Math.sin(T * 40 + g) * 0.012;
  return { y: -0.04, torse: 0.12, tete: [0, 0.18], jambeG: mb(-0.15, 0.1, 0.25), jambeD: mb(0.1, 0.1, 0.2), brasG: mb(-2.5 + r, 0.55, -2.35), brasD: mb(-2.5 - r, -0.55, -2.35) };
}
/** Ricane : une main devant la bouche, épaules secouées. */
export function poseRicane(T: number, g = 0): Pose {
  const s = Math.sin(T * 17 + g * 3);
  return { y: s * 0.03, torse: 0.1 + s * 0.04, tete: [0.2 * Math.sin(T * 0.7 + g), -0.05], ...jambes(), brasG: mb(0.05, 0.12, -0.1), brasD: mb(-1.1, -0.1, -2.15) };
}
/** Se détourne, mains dans le dos (indifférence ou gêne). */
export function poseDetourne(T: number, k = 1, cote = 1): Pose {
  return { y: 0, torse: 0.05 * k, tete: [cote * 0.8 * k, 0.15 * k], ...jambes(), brasG: mb(mel(0.05, 0.35, k), 0.12, -0.2), brasD: mb(mel(0.05, 0.35, k), -0.12, -0.2) };
}
/** Fixe l'écran (« ils fixent mon zéro ») : tête bien droite, légère inclinaison, mains jointes devant. */
export function poseFixe(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.01;
  return { y: 0, torse: 0.02, tete: [0.04 * Math.sin(T * 0.4 + g), -0.04 + r], ...jambes(), brasG: mb(-0.85, 0.28, -1.3), brasD: mb(-0.85, -0.28, -1.3) };
}
/** Assis par terre, un plateau-repas devant lui : dos rond, tête baissée, mains vers le plateau. */
export function poseSol(T: number, g = 0): Pose {
  const s = Math.sin(T * 1.8 + g);
  const m = Math.max(0, Math.sin(T * 0.7 + g * 2));
  return { y: -0.66, torse: 0.22, tete: [0, 0.34 + 0.03 * s], jambeG: mb(-1.5, 0.28, 0.12), jambeD: mb(-1.5, 0.28, 0.12), brasG: mb(-0.95, 0.1, -0.9), brasD: mb(mel(-0.95, -1.5, m), -0.1, mel(-0.9, -2.0, m)) };
}
/** Assis par terre, le dos contre le mur, regarde au loin (résignation). */
export function poseSolRegard(T: number, g = 0): Pose {
  return { y: -0.66, torse: 0.02, tete: [Math.sin(T * 0.4 + g) * 0.3, 0.08], jambeG: mb(-1.45, 0.2, 0.1), jambeD: mb(-1.45, 0.2, 0.1), brasG: mb(-0.5, 0.1, -1.0), brasD: mb(-0.5, -0.1, -1.0) };
}
/** Assis à un pupitre lumineux, tête levée vers le soleil, une main levée (élève aigu, ravi). */
export function poseEleve(T: number, h = 1.3, g = 0, main = false): Pose {
  const p = poseAssise(T, h);
  p.tete = [Math.sin(T * 0.5 + g) * 0.1, -0.22];
  if (main) p.brasD = mb(-2.9 + Math.sin(T * 4 + g) * 0.05, -0.1, -0.15);
  return p;
}
/** Monte l'escalier (à pas pressés) ou le descend : marche par ailleurs, ici une tête haute de fierté. */
export function poseFier(T: number): Pose {
  return { ...poseDebout(T), tete: [0, -0.15], torse: -0.04 };
}

// ------------------------------------------------------------------ Falsetto (directeur)
/** Directeur au repos : raide, menton levé, canne-diapason plantée devant lui (main droite), main gauche dans le dos. */
export function poseFalsetto(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.012;
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.35 + g) * 0.12, -0.14 + r], ...jambes(0.05), brasG: mb(0.32, 0.12, -0.35), brasD: mb(-0.3, -0.14, -0.2) };
}
/** Directeur qui tend le micro (bras droit vers l'avant) : dédain, l'autre main sur la canne. */
export function poseFalsettoTend(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.4) * 0.012;
  return { y: 0, torse: 0.02 * k, tete: [0, -0.12], ...jambes(0.05), brasG: mb(0.3, 0.12, -0.4), brasD: mb(mel(-0.3, -1.45 + r, k), -0.08, mel(-0.2, -0.25, k)) };
}
/** Directeur qui lâche le micro, bras jetés en l'air, bouche ouverte. */
export function poseFalsettoLache(T: number, k = 1): Pose {
  const r = Math.sin(T * 24) * 0.02;
  return { y: 0.05 * k, torse: -0.15 * k, tete: [0, mel(-0.14, -0.4, k)], jambeG: mb(0.15 * k, 0.12), jambeD: mb(-0.1 * k, 0.12), brasG: mb(mel(0.32, -2.1, k) + r, 0.4 * k, -0.2), brasD: mb(mel(-0.3, -2.3, k) - r, -0.4 * k, -0.2) };
}
/** Directeur qui déclame (un doigt levé, tête en arrière) : « Une voix qu'on n'entend pas ne vaut rien ». */
export function poseFalsettoDeclame(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.2) * 0.04;
  return { y: 0, torse: -0.05 * k, tete: [0, mel(-0.14, -0.22, k)], ...jambes(0.05), brasG: mb(0.32, 0.12, -0.35), brasD: mb(mel(-0.3, -2.3 + r, k), -0.25 * k, mel(-0.2, -0.6, k)) };
}
/** Directeur assis dans un fauteuil, doigts joints (bureau). */
export function poseFalsettoBureau(T: number): Pose {
  return { y: -0.04, torse: 0.1, tete: [0, 0.06], ...jambes(0.05), brasG: mb(-0.95, 0.2, -1.2), brasD: mb(-0.95, -0.2, -1.2) };
}

// ------------------------------------------------------------------ Souvenir du père
/** Le père, assis au bord du lit, penché sur son fils : une main sur la couverture, la tête basse, il chante. */
export function poseBerce(T: number, k = 1): Pose {
  const p = poseAssise(T, 0.56);
  const r = Math.sin(T * 2.2) * 0.02;
  return { ...p, torse: mel(0.08, 0.5, k), tete: [0, mel(0.0, 0.28, k) + r], brasG: mb(mel(-0.4, -1.15, k), 0.25, mel(-0.3, -0.55, k)), brasD: mb(mel(-0.4, -0.95, k), -0.15, mel(-0.3, -0.7, k)) };
}
/** Le père debout, grand et large, bras ballants, regard doux vers le lit. */
export function poseDouxDebout(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.012;
  return { y: 0, torse: 0.1, tete: [0.1, 0.18 + r], ...jambes(0.1), brasG: mb(0.1, 0.12, -0.25), brasD: mb(0.1, -0.12, -0.25) };
}
/** Le garçon assis au bord du lit, mains sur les genoux, tête basse (le narrateur seul, aujourd'hui). */
export function poseAssisTriste(T: number, h = 1.3): Pose {
  const p = poseAssise(T, h);
  const r = Math.sin(T * 1.2) * 0.012;
  p.torse = 0.12;
  p.tete = [0, 0.38 + r];
  p.brasG = mb(-0.85, 0.12, -0.55);
  p.brasD = mb(-0.85, -0.12, -0.55);
  return p;
}
/** Main sur le cœur : la note qui reste. */
export function poseCoeur(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.6) * 0.012;
  return { y: 0, torse: 0.03 * k, tete: [0, mel(0.1, -0.12, k) + r], ...jambes(0.08), brasG: mb(0.06, 0.1, -0.1), brasD: mb(mel(0.06, -1.15, k), mel(-0.1, -0.5, k), mel(-0.1, -2.15, k)) };
}
export { poseDebout, poseAssise, HANCHE };
