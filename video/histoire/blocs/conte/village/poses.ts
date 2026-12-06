/**
 * « Dans ce village… » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers l'extérieur ;
 * pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 * Le paramètre T est le TEMPS D'ANIMATION du personnage : figé par le gel, donc la pose (respiration comprise) s'arrête avec lui.
 */
import { melPose, poseDebout, poseMarche, type Membre, type Pose } from "../../avatar";
import { borne, mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;

/** Debout, détendu : respiration, tête qui bouge un peu. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.1, resp(T, g, 0.02)] };
}
/** Regarde vers le haut, bras ballants. */
export function poseRegardeHaut(T: number, g = 0): Pose {
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.4 + g) * 0.06, -0.3 + resp(T, g)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(0.05, 0.08, -0.08) };
}
/** Verse du lait : carafe tenue à deux mains devant lui, penchée vers un bol posé plus bas, torse incliné. */
export function poseVerse(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.2 + g) * 0.02;
  return { y: -0.04, torse: 0.28, tete: [0.05, 0.45], jambeG: mb(-0.2, 0.08, 0.1), jambeD: mb(0.1, 0.08, 0.05), brasG: mb(-0.75, 0.18, -0.75), brasD: mb(-1.0 + r, -0.12, -1.2) };
}
/** Tricote : assise, mains devant, doigts qui s'activent. */
export function poseTricote(T: number, g = 0): Pose {
  const s = Math.sin(T * 6 + g) * 0.08;
  return { y: 0, torse: 0.14, tete: [0, 0.38], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.95 + s, 0.12, -1.25), brasD: mb(-0.95 - s, -0.12, -1.25) };
}
/** Salue de la main haute : bras droit levé devant, poignet qui balaie (la main reste en l'air quand le temps s'arrête). */
export function poseSalueHaut(T: number, g = 0): Pose {
  const w = Math.sin(T * 7 + g);
  return { y: 0, torse: -0.04, tete: [0.15, -0.08], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-2.7 + w * 0.05, -0.35 + w * 0.22, -0.4 + w * 0.12) };
}
/** Main sur le cœur (ému). */
export function poseCoeur(T: number, g = 0): Pose {
  return { y: 0, torse: 0.05, tete: [0, 0.2 + resp(T, g, 0.02)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-0.75, -0.08, -2.35) };
}
/** Marche en lisant un papier tenu à deux mains. */
export function poseMarcheLit(phase: number): Pose {
  const p = poseMarche(phase, 0.8);
  p.brasG = mb(-1.15, 0.3, -1.3);
  p.brasD = mb(-1.15, -0.3, -1.3);
  p.tete = [0, 0.38];
  return p;
}
/** Marche en portant quelque chose devant elle (caisse, panier). */
export function poseMarchePorte(phase: number): Pose {
  const p = poseMarche(phase, 0.8);
  p.brasG = mb(-1.15, 0.2, -1.2);
  p.brasD = mb(-1.15, -0.2, -1.2);
  p.tete = [0, 0.1];
  return p;
}
/** Bambin qui hurle : jambes écartées, poings serrés le long du corps, torse en arrière, tête levée, secousses. */
export function poseBebe(T: number, g = 0): Pose {
  const s = Math.sin(T * 15 + g);
  return { y: Math.abs(s) * 0.03, torse: -0.12, tete: [0.1 * Math.sin(T * 3), -0.42 + s * 0.05], jambeG: mb(0, 0.28), jambeD: mb(0, 0.28), brasG: mb(-0.2 + s * 0.15, 0.55, -0.9), brasD: mb(-0.2 - s * 0.15, 0.55, -0.9) };
}
/** Enfant assis par terre, genou écorché serré dans les mains, sanglote. */
export function poseGenou(T: number, g = 0): Pose {
  const s = Math.sin(T * 9 + g);
  return { y: -0.93 + s * 0.012, torse: 0.34, tete: [0.1, 0.55], jambeG: mb(-1.3, 0.1, 1.55), jambeD: mb(-1.55, -0.2, 0.0), brasG: mb(-0.9, 0.25, -0.9), brasD: mb(-0.9, -0.25, -0.9) };
}
/** À table, la cuillère de soupe levée à mi-chemin de la bouche, l'autre main sur la table. */
export function poseCuillere(T: number, g = 0): Pose {
  return { y: 0, torse: 0.1, tete: [0, 0.22 + resp(T, g, 0.02)], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.85, 0.12, -0.95), brasD: mb(-1.5, -0.1, -1.55) };
}
/** Debout, raide, bras collés au corps, tête droite : l'enfant des obsèques (rien ne bouge). */
export function poseRaide(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [0, 0.05 + Math.sin(T * 0.7 + g) * 0.01], jambeG: mb(-0.02, 0.05), jambeD: mb(0.02, 0.05), brasG: mb(0.03, 0.06, -0.04), brasD: mb(0.03, 0.06, -0.04) };
}
/** Tend la main pour serrer celle d'un autre (poignée de main), un petit hochement. */
export function poseSerreMain(T: number, g = 0): Pose {
  const s = Math.sin(T * 5 + g) * 0.05;
  return { y: 0, torse: 0.1, tete: [0.1, 0.2], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-1.35 + s, -0.1, -0.25) };
}
/** Accueille une main tendue sans la serrer vraiment : la main reste molle devant lui. */
export function poseMolle(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [0, 0.06], jambeG: mb(-0.02, 0.05), jambeD: mb(0.02, 0.05), brasG: mb(0.03, 0.06, -0.04), brasD: mb(-1.2 + Math.sin(T * 3 + g) * 0.02, -0.1, -0.2) };
}
/** À genoux, le dos droit, les bras ballants (juste après la chute). k : 0 → 1 */
export function poseGenoux(T: number, k = 1, g = 0): Pose {
  return { y: -0.47 * k, torse: 0.12 * k, tete: [0, 0.3 * k + resp(T, g, 0.02)], jambeG: mb(-0.05 * k, 0.1, 1.5 * k), jambeD: mb(0.05 * k, 0.1, 1.5 * k), brasG: mb(0.2 * k, 0.15, -0.3 * k), brasD: mb(0.2 * k, 0.15, -0.3 * k) };
}
/** À genoux, les épaules secouées de sanglots, les mains sur le visage. */
export function poseSanglote(T: number, k = 1, g = 0): Pose {
  const s = Math.sin(T * 17 + g);
  const c = Math.sin(T * 8.5 + g * 2);
  return { y: -0.47 * k + s * 0.018, torse: 0.3 * k + c * 0.03, tete: [0, 0.65 * k + s * 0.04], jambeG: mb(-0.05 * k, 0.1, 1.5 * k), jambeD: mb(0.05 * k, 0.1, 1.5 * k), brasG: mb(-1.55 * k + s * 0.04, 0.3, -2.0 * k), brasD: mb(-1.55 * k - s * 0.04, -0.3, -2.0 * k) };
}
/** Main sur sa joue mouillée : il vient de sentir quelque chose de chaud. */
export function poseJoue(T: number, k = 1, g = 0): Pose {
  const r = resp(T, g, 0.012);
  return { y: 0, torse: 0.02, tete: [0.05 * k, 0.1 * k + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(mel(0.05, -2.0, k), mel(0.08, -0.25, k), mel(-0.08, -2.1, k)) };
}
/** Regarde autour de lui, tête qui balaie (le seul qui bouge). */
export function poseAutour(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [Math.sin(T * 1.1 + g) * 0.7, Math.sin(T * 0.8) * 0.06], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.04 + Math.sin(T * 1.3) * 0.02, 0.1, -0.12), brasD: mb(0.04, 0.1, -0.12) };
}
/** Penché en avant, regarde de très près un visage (l'enquête). */
export function poseExamine(T: number, g = 0): Pose {
  return { y: -0.02, torse: 0.28, tete: [0, 0.12 + resp(T, g, 0.02)], jambeG: mb(-0.2, 0.06, 0.1), jambeD: mb(0.1, 0.06, 0.05), brasG: mb(0.2, 0.1, -0.15), brasD: mb(0.15, 0.1, -0.15) };
}
/** Debout à une fenêtre : une main sur le rebord, l'autre sur la bouche / le cœur, immobile. */
export function poseFenetre(T: number, g = 0): Pose {
  return { y: 0, torse: 0.06, tete: [0, 0.05 + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.15, 0.2, -0.45), brasD: mb(-0.95, -0.08, -2.2) };
}
/** Bras ouverts en grand (elle court, accueille). */
export function poseOuvre(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 2.4 + g) * 0.03;
  return { y: 0, torse: -0.04 * k, tete: [0, -0.06 * k + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(mel(0.05, -0.55, k), mel(0.08, 1.5, k), mel(-0.08, -0.25, k)), brasD: mb(mel(0.05, -0.55, k), mel(0.08, 1.5, k), mel(-0.08, -0.25, k)) };
}
/** Étreinte : bras refermés, tête posée (k : 0 → 1). */
export function poseEtreint(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: -0.02, torse: 0.1 * k, tete: [0.15 * (g > 1 ? -1 : 1), 0.12 * k + r], jambeG: mb(-0.05), jambeD: mb(0.05), brasG: mb(mel(0.05, -1.2, k), mel(0.08, -0.3, k), mel(-0.08, -1.3, k)), brasD: mb(mel(0.05, -1.2, k), mel(0.08, 0.3, k) * -1, mel(-0.08, -1.3, k)) };
}
/** Assis sur un banc, immobile, un peu voûté. */
export function poseBancAssis(T: number, g = 0): Pose {
  return { y: 0, torse: 0.08, tete: [Math.sin(T * 0.3 + g) * 0.05, 0.12], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.62, 0.08, -0.75), brasD: mb(-0.62, -0.08, -0.75) };
}
/** Assis à table, regard fixe (le narrateur à la cuisine). */
export function poseTable(T: number, g = 0, regard = 0.14): Pose {
  return { y: 0, torse: 0.08, tete: [Math.sin(T * 0.4 + g) * 0.03, regard], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.85, 0.12, -1.0), brasD: mb(-0.85, -0.12, -1.0) };
}
/** À l'évier : de dos, les deux mains dans l'eau, les épaules tendues. */
export function poseEvier(T: number, g = 0): Pose {
  const s = Math.sin(T * 3 + g) * 0.05;
  return { y: 0, torse: 0.16, tete: [0, 0.3], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(-1.0 + s, 0.15, -0.55), brasD: mb(-1.0 - s, -0.15, -0.55) };
}
/** Hausse les épaules, mains jointes devant (cérémonie). */
export function poseCeremonie(T: number, g = 0): Pose {
  return { y: 0, torse: 0.06, tete: [0, 0.3 + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.75, 0.06, -1.05), brasD: mb(-0.75, -0.06, -1.05) };
}
/** Enfant qui tient la main d'un adulte, l'autre bras ballant. */
export function poseEnfantMain(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [Math.sin(T * 0.5 + g) * 0.1, 0.1], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-0.3, -0.5, -0.1) };
}
/** Un pas figé en pleine foulée (marcheur arrêté par le gel) : phase fixe. */
export function poseFoulee(phase = 0.9, haut: "porte" | "lit" | "libre" = "libre"): Pose {
  if (haut === "porte") return poseMarchePorte(phase);
  if (haut === "lit") return poseMarcheLit(phase);
  return poseMarche(phase, 0.9);
}
export { melPose };
