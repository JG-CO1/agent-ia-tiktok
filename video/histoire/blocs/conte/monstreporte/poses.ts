/**
 * « Le monstre à la porte » — poses locales. Conventions du moteur : bras x < 0 = vers l'avant, x ≈ -π = levés ; torse > 0 =
 * penché en avant ; tête [lacet, tangage] (tangage > 0 = regarde vers le bas) ; bras z > 0 = écarté sur le côté.
 */
import { poseAssise, poseDebout, poseMarche, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const tremble = (T: number, amp: number, ph = 0) => Math.sin(T * 41 + ph) * amp + Math.sin(T * 27.3 + ph * 2) * amp * 0.6;

/** La visiteuse debout, voûtée, tête basse, mains qui tremblent le long du corps. */
export function poseVoutee(T: number, tete = 0.5, torse = 0.2): Pose {
  return { y: -0.02, torse, tete: [Math.sin(T * 0.7) * 0.05, tete], jambeG: mb(0.04, 0.05), jambeD: mb(-0.04, 0.05), brasG: mb(0.08 + tremble(T, 0.03), 0.1, -0.18 + tremble(T, 0.03, 2)), brasD: mb(0.04 + tremble(T, 0.03, 1), 0.1, -0.18 + tremble(T, 0.03, 3)) };
}
/** Marche lente, tête basse, bras ballants qui tremblent. */
export function poseMarcheVoutee(phase: number, T: number, torse = 0.2): Pose {
  const p = poseMarche(phase, 0.72);
  p.torse = torse;
  p.tete = [0, 0.5];
  p.brasG = mb(p.brasG.x * 0.5 + tremble(T, 0.02), 0.08, -0.22);
  p.brasD = mb(p.brasD.x * 0.5 + tremble(T, 0.02, 1), 0.08, -0.22);
  return p;
}
/** Le poing levé vers le bois de la porte ; `k` (0..1) = amplitude du coup (0 = bras armé, 1 = contact). */
export function poseFrappe(T: number, k: number, tete = 0.45): Pose {
  return { y: -0.02, torse: 0.18, tete: [0, tete], jambeG: mb(0.04, 0.05), jambeD: mb(-0.04, 0.05), brasG: mb(0.06 + tremble(T, 0.02), 0.1, -0.2), brasD: mb(mel(-1.1, -1.5, k), -0.05, mel(-0.55, -0.12, k)) };
}
/** La main posée sur le bois, tremblante (bras tendu devant, à hauteur d'épaule). */
export function poseMainBois(T: number, tete = 0.5): Pose {
  return { y: -0.02, torse: 0.2, tete: [0, tete], jambeG: mb(0.04, 0.05), jambeD: mb(-0.04, 0.05), brasG: mb(0.06 + tremble(T, 0.02), 0.1, -0.2), brasD: mb(-1.52 + tremble(T, 0.045), -0.05, -0.1 + tremble(T, 0.05, 1)) };
}
/** Penchée pour passer sous le linteau, puis qui se redresse (k = 1 : très courbée). */
export function poseCourbee(T: number, k: number): Pose {
  const p = poseVoutee(T, mel(0.5, 0.6, k), mel(0.2, 0.62, k));
  return p;
}
/** Regarde la pièce : debout, tête qui balaye lentement de gauche à droite, mains jointes sur la poitrine. */
export function poseRegarde(T: number, t0: number, t1: number): Pose {
  const u = Math.min(1, Math.max(0, (T - t0) / (t1 - t0)));
  const lacet = Math.sin(u * Math.PI * 1.5) * 0.9 * (1 - 0.2 * u);
  return { y: -0.02, torse: 0.1, tete: [lacet, 0.08], jambeG: mb(0.03, 0.05), jambeD: mb(-0.03, 0.05), brasG: mb(-0.85, -0.3, -1.2 + tremble(T, 0.02)), brasD: mb(-0.85, 0.3, -1.2 + tremble(T, 0.02, 1)) };
}
/** Assise, mains qui tremblent sur la table, tête qui se relève (tête 0 = droite). */
export function poseAssiseDame(T: number, h: number, tete = 0.15): Pose {
  const p = poseAssise(T, h);
  p.torse = 0.12;
  p.tete = [Math.sin(T * 0.5) * 0.08, tete];
  p.brasG = mb(-1.1 + tremble(T, 0.015), 0.1, -0.7);
  p.brasD = mb(-1.1 + tremble(T, 0.015, 1), -0.1, -0.7);
  return p;
}
/** Assise, un bras écarté vers le mur d'à côté (le gauche, vers l'ouest) : caresse le papier peint. `k` : 0 = repos, 1 = bras tendu. */
export function poseCaresse(T: number, h: number, k: number, tete = 0.12): Pose {
  const p = poseAssiseDame(T, h, tete);
  p.brasG = mb(mel(-1.1, -0.15, k), mel(0.1, 1.5, k) + Math.sin(T * 2.4) * 0.05 * k, mel(-0.7, -0.05, k));
  p.torse = mel(0.12, 0.05, k);
  p.tete = [mel(0, 0.7, k), tete];
  return p;
}
/** Debout face au mur, bras tendu vers lui, caresse lente. `cote` +1 = bras gauche. */
export function poseCaresseDebout(T: number, k: number): Pose {
  return { y: 0, torse: 0.08, tete: [0.35 * k, 0.12], jambeG: mb(0.03, 0.05), jambeD: mb(-0.03, 0.05), brasG: mb(mel(0.06, -1.55, k), mel(0.1, 0.12, k) + Math.sin(T * 2.2) * 0.04 * k, mel(-0.2, -0.12, k)), brasD: mb(0.05, 0.08, -0.2) };
}
/** Inès l'œil au trou de la serrure : penchée en avant, genoux pliés, une main contre la porte. */
export function poseJudas(T: number, k = 1): Pose {
  return { y: mel(0, -0.22, k), torse: mel(0, 0.62, k), tete: [0.0, mel(0, -0.22, k)], jambeG: mb(mel(0, -0.5, k), 0.08, mel(0, 0.7, k)), jambeD: mb(mel(0, 0.2, k), 0.08, mel(0, 0.25, k)), brasG: mb(mel(0.04, -1.25, k), 0.1, mel(-0.1, -0.2, k)), brasD: mb(mel(-0.04, -0.4, k) + Math.sin(T * 1.7) * 0.02, -0.12, mel(-0.1, -0.7, k)) };
}
/** Effroi : mains devant la poitrine, épaules rentrées, recule un peu. */
export function poseEffroi(T: number): Pose {
  const r = Math.sin(T * 9) * 0.02;
  return { y: -0.04, torse: -0.1, tete: [0, -0.1], jambeG: mb(0.2, 0.08, 0.1), jambeD: mb(-0.12, 0.08, 0.05), brasG: mb(-1.15 + r, 0.28, -1.65), brasD: mb(-1.15 - r, -0.28, -1.65) };
}
/** Agite la main devant un visage (Inès qui tente de se faire voir) : bras levé, balancement du poignet. */
export function poseAgite(T: number, k = 1): Pose {
  const s = Math.sin(T * 8);
  return { y: 0, torse: 0.05, tete: [0, 0.02], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(0.05, 0.08, -0.15), brasD: mb(mel(-0.05, -2.0, k), mel(-0.1, -0.2, k) + s * 0.3 * k, mel(-0.2, -0.6, k)) };
}
/** Debout, abattu, les bras ballants, tête basse (père qui attend). */
export function poseAbattu(T: number): Pose {
  return { ...poseDebout(T), torse: 0.12, tete: [Math.sin(T * 0.5) * 0.1, 0.25], brasG: mb(0.06, 0.1, -0.12), brasD: mb(0.06, -0.1, -0.12) };
}
/** Debout, bras écartés en protection (père devant Inès). */
export function poseProtege(T: number): Pose {
  return { y: -0.02, torse: 0.05, tete: [0, 0.02], jambeG: mb(-0.06, 0.12), jambeD: mb(0.1, 0.1), brasG: mb(-0.5, 1.0, -0.2), brasD: mb(-0.5, -1.0, -0.2) };
}
/** Regarde vers le bas, perdue (Inès, mains écartées devant elle, qui regarde ses mains). */
export function poseRegardeMains(T: number): Pose {
  return { y: -0.02, torse: 0.18, tete: [0, 0.5], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.05 + Math.sin(T * 1.3) * 0.03, 0.25, -1.1), brasD: mb(-1.05, -0.25, -1.1) };
}

/** Tire une porte à deux mains (Inès) : bras tendus vers la poignée, corps en arrière. */
export function poseTire(T: number): Pose {
  return { y: -0.04, torse: -0.12, tete: [0, 0.02], jambeG: mb(0.35, 0.05, 0.1), jambeD: mb(-0.25, 0.05, 0.25), brasG: mb(-1.25 + Math.sin(T * 14) * 0.02, 0.05, -0.15), brasD: mb(-1.25, -0.05, -0.15) };
}
