/**
 * « Règle n°3 » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers l'extérieur ; pli < 0 = coude plié
 * vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], tangage > 0 = regard baissé). Aucune pose n'est figée.
 */
import { melPose, poseAccroupi, poseAssise, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne, mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;

/** Debout, détendu. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.1, resp(T, g, 0.02)] };
}
/** Debout, le regard levé vers la statue, bras ballants (saisi). */
export function poseSaisi(T: number, g = 0, haut = -0.42): Pose {
  return { y: 0, torse: -0.05, tete: [Math.sin(T * 0.5 + g) * 0.04, haut + resp(T, g, 0.02)], jambeG: mb(-0.02, 0.06), jambeD: mb(0.02, 0.06), brasG: mb(0.04 + resp(T, g, 0.03), 0.1, -0.1), brasD: mb(0.04 - resp(T, g, 0.03), 0.1, -0.1) };
}
/** Assis sur le banc : mains sur les genoux, jambes qui se balancent un peu ; `haut` : regard (< 0 = vers le haut, vers la statue). */
export function poseBancGar(T: number, h: number, g = 0, haut = -0.34, lacet = 0): Pose {
  const p = poseAssise(T, h);
  const b = Math.sin(T * 1.1 + g) * 0.06;
  return { ...p, torse: 0.04, tete: [lacet + Math.sin(T * 0.3 + g) * 0.04, haut + resp(T, g, 0.02)], jambeG: mb(-1.45 + b, 0, 1.3 - b), jambeD: mb(-1.45 - b, 0, 1.3 + b), brasG: mb(-0.62, 0.08, -0.8), brasD: mb(-0.62, 0.08, -0.8) };
}
/** Assis, la main de pierre sur l'épaule : regard vers le haut puis apaisé, mains sur les genoux. */
export function poseMarche(T: number, h: number, g = 0): Pose {
  const p = poseAssise(T, h);
  return { ...p, torse: 0.02, tete: [0, -0.04 + resp(T, g, 0.02)], jambeG: mb(-1.5, 0.05, 1.35), jambeD: mb(-1.5, 0.05, 1.35), brasG: mb(-0.55, 0.1, -0.85), brasD: mb(-0.5, 0.1, -0.9) };
}
/** Marche la tête basse, une main plaquée sur la bouche (ceux qui passent devant la statue). Mélange de la pose de marche `a` et de l'attitude. */
export function poseBouche(a: Pose, T: number, g = 0): Pose {
  return { ...a, torse: 0.1, tete: [0, 0.5 + resp(T, g, 0.02)], brasG: mb(0.2, 0.1, -0.15), brasD: mb(-1.5, -0.3, -2.4) };
}
/** Arrêté, le doigt sur les lèvres (« tais-toi ! ») et l'autre bras tendu vers le garçon. */
export function poseChut(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 9 + g) * 0.04;
  return { y: 0, torse: mel(0, 0.1, k), tete: [0, 0.1], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(mel(0.04, -1.3, k) + s, mel(0.1, 0.2, k), mel(-0.1, -0.3, k)), brasD: mb(mel(0.04, -1.95, k), mel(0.1, -0.15, k), mel(-0.1, -2.35, k)) };
}
/** Accroupie « pour son lacet » : une main au pied, l'autre sur le genou, le visage penché. k : 0 → 1. */
export function poseLacet(T: number, k = 1, g = 0): Pose {
  const a = poseAccroupi();
  const r = Math.sin(T * 5 + g) * 0.04;
  const arret: Pose = { ...a, y: a.y! + 0.0, torse: 0.4, tete: [0.15, 0.35 + resp(T, g, 0.03)], brasG: mb(-0.5, 0.2, -0.9), brasD: mb(-1.15 + r, -0.05, -0.55 + r) };
  const debout: Pose = poseDebout(T, g);
  return melPose(debout, arret, k);
}
/** Mains jointes / tient le parchemin à deux mains contre elle. */
export function poseTient(T: number, g = 0, haut = 0): Pose {
  const r = resp(T, g, 0.02);
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.5 + g) * 0.06, 0.08 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.05 - haut * 0.4, 0.18, -1.2 + haut * 0.3), brasD: mb(-1.05 - haut * 0.4, -0.18, -1.2 + haut * 0.3) };
}
/** Tousse : voûtée, le poing devant la bouche, secousses. */
export function poseToux(T: number, g = 0, k = 1): Pose {
  const s = Math.max(0, Math.sin(T * 13 + g)) * k;
  return { y: -0.03 * s, torse: 0.2 * k + 0.06 * s, tete: [0.05, 0.3 * k], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.04, 0.1, -0.1), brasD: mb(mel(0.04, -1.55, k), -0.2 * k, mel(-0.1, -2.2, k)) };
}
/** Assis, un bras levé pour voter (conseillers du souvenir). */
export function poseVote(T: number, h: number, k = 1, g = 0): Pose {
  const p = poseAssise(T, h);
  const r = Math.sin(T * 3 + g) * 0.04;
  return { ...p, torse: 0.02, tete: [0, 0.02], brasG: mb(-0.62, 0.08, -0.8), brasD: mb(mel(-0.62, -2.9, k) + r, mel(0.08, -0.12, k), mel(-0.8, -0.1, k)) };
}
/** Assis, immobile, de dos (conseillers au repos). */
export function poseAssisCalme(T: number, h: number, g = 0): Pose {
  return { ...poseAssise(T, h), tete: [Math.sin(T * 0.3 + g) * 0.05, 0.04] };
}
/** Bras tendus vers l'avant et le haut pour se jeter dans des bras géants (k : 0 → 1). */
export function poseJette(T: number, k = 1, g = 0): Pose {
  const s = Math.sin(T * 9 + g) * 0.04;
  return { y: 0.06 * Math.sin(k * Math.PI), torse: -0.08 * k, tete: [0, -0.45 * k], jambeG: mb(-0.35 * k, 0.07, 0.3 * k), jambeD: mb(0.1 * k, 0.07, 0.1 * k), brasG: mb(mel(0.04, -2.7, k) + s, mel(0.1, 0.5, k), mel(-0.1, -0.25, k)), brasD: mb(mel(0.04, -2.7, k) - s, -mel(0.1, 0.5, k) * 1, mel(-0.1, -0.25, k)) };
}
/** Serré contre la statue : tête contre elle, bras refermés autour de ce qu'il peut atteindre. */
export function poseSerre(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: -0.02, torse: 0.05, tete: [0, -0.3 + r], jambeG: mb(-0.05), jambeD: mb(0.05), brasG: mb(-2.3, 0.35, -0.5), brasD: mb(-2.3, -0.35, -0.5) };
}
/** Debout, la tête sous la main : lève les yeux vers elle (émotion portée par le visage). */
export function poseSousMain(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.012;
  return { y: -0.015 + r, torse: -0.02, tete: [0, -0.5 + r], jambeG: mb(-0.02, 0.06), jambeD: mb(0.02, 0.06), brasG: mb(0.05, 0.1, -0.12), brasD: mb(0.05, 0.1, -0.12) };
}
export { melPose };
