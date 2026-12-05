/**
 * « Règle n°2 : une seule photo par maison » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * z > 0 = vers l'extérieur ; pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage],
 * tangage > 0 = regard baissé). Aucune pose n'est figée : respiration, léger balancement.
 */
import { melPose, poseDebout, type Membre, type Pose } from "../../avatar";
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
/** Regarde vers le haut, bras ballants (admire la photo). */
export function poseAdmire(T: number, g = 0): Pose {
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.4 + g) * 0.06, -0.28 + resp(T, g)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05 + resp(T, g, 0.03), 0.08, -0.08), brasD: mb(0.05 - resp(T, g, 0.03), 0.08, -0.08) };
}
/** Bras levés devant elle : tient un cadre contre le mur (ou le décroche). */
export function poseLeve(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 3 + g) * 0.03;
  return { y: 0.04 * k, torse: -0.06 * k, tete: [0, mel(0, -0.3, k)], jambeG: mb(0, 0.05), jambeD: mb(0, 0.05), brasG: mb(mel(0.05, -2.55, k) + r, 0.12 * k, mel(-0.08, -0.25, k)), brasD: mb(mel(0.05, -2.55, k) - r, -0.12 * k, mel(-0.08, -0.25, k)) };
}
/** Porte un objet devant elle (cadre, assiette) à deux mains, coudes pliés. */
export function poseTient(T: number, g = 0, haut = 0): Pose {
  const r = resp(T, g, 0.02);
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.5 + g) * 0.08, 0.1 + r], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.05 - haut * 0.4, 0.18, -1.2 + haut * 0.3), brasD: mb(-1.05 - haut * 0.4, -0.18, -1.2 + haut * 0.3) };
}
/** Pose un objet devant lui : penché, les deux bras tendus vers le bas-avant (cake, appareil, assiette). k : 0 → 1. */
export function poseDepose(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 4 + g) * 0.02;
  return { y: -0.1 * k, torse: 0.35 * k, tete: [0, 0.3 * k], jambeG: mb(-0.25 * k, 0.07, 0.25 * k), jambeD: mb(-0.1 * k, 0.07, 0.15 * k), brasG: mb(mel(0.05, -1.25, k) + r, 0.12, mel(-0.08, -0.5, k)), brasD: mb(mel(0.05, -1.25, k) - r, -0.12, mel(-0.08, -0.5, k)) };
}
/** Hésite : le bras droit tient une assiette en l'air, tremble, la main n'ose pas la poser. */
export function poseHesite(T: number, g = 0): Pose {
  const t = Math.sin(T * 17 + g) * 0.035;
  return { y: 0, torse: 0.1, tete: [0.05, 0.3 + Math.sin(T * 2.2) * 0.04], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.55, 0.25, -1.0), brasD: mb(-1.2 + t, -0.1, -0.9 + t) };
}
/** Sur l'échelle : une main tient l'échelle, l'autre marteau en haut (cycle ~2 Hz). */
export function poseMarteau(T: number, g = 0): Pose {
  const s = (Math.sin(T * 12 + g) + 1) / 2;
  return { y: 0, torse: -0.12, tete: [0, -0.5], jambeG: mb(-0.55, 0.1, 0.5), jambeD: mb(-0.1, 0.1, 0.2), brasG: mb(-2.55, 0.2, -0.1), brasD: mb(mel(-2.1, -2.95, s), -0.15, mel(-0.9, -0.15, s)) };
}
/** Marche en tenant quelque chose près de la poitrine (les gâteaux) : bras repliés, pas calmes. */
export function poseBoite(phase: number): Pose {
  const s = Math.sin(phase);
  return { y: Math.abs(Math.cos(phase)) * 0.04 - 0.02, torse: 0.04, tete: [0, 0.15], jambeG: mb(-s * 0.55, 0, Math.max(0, -Math.cos(phase)) * 0.5), jambeD: mb(s * 0.55, 0, Math.max(0, Math.cos(phase)) * 0.5), brasG: mb(-1.15, 0.2, -1.2), brasD: mb(-1.15, -0.2, -1.2) };
}
/** Bras ouverts en grand (accueille l'étreinte). k : 0 → 1. */
export function poseOuvre(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 2.4 + g) * 0.03;
  return { y: 0, torse: -0.04 * k, tete: [0, -0.06 * k + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(mel(0.05, -0.55, k), mel(0.08, 1.5, k), mel(-0.08, -0.25, k)), brasD: mb(mel(0.05, -0.55, k), mel(0.08, -1.5, k) * -1, mel(-0.08, -0.25, k)) };
}
/** Main sur le cœur (ému). */
export function poseCoeur(T: number, g = 0): Pose {
  return { y: 0, torse: 0.04, tete: [0, 0.2 + resp(T, g, 0.02)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-0.7, -0.1, -2.3) };
}
/** Bras devant la bouche / mains jointes devant (stupeur, murmure). */
export function poseMains(T: number, g = 0): Pose {
  return { y: 0, torse: 0.02, tete: [0, 0.05 + resp(T, g, 0.02)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.35, 0.3, -2.3), brasD: mb(-1.35, -0.3, -2.3) };
}
/** Tire quelqu'un par la manche : corps penché en arrière, bras droit tendu derrière. */
export function poseTire(T: number): Pose {
  const s = Math.sin(T * 9) * 0.05;
  return { y: -0.04, torse: -0.22, tete: [0.4, -0.05], jambeG: mb(-0.5, 0.05, 0.4), jambeD: mb(0.45, 0.05, 0.1), brasG: mb(0.5 + s, 0.1, -0.3), brasD: mb(-1.35 + s, -0.05, -0.15) };
}
/** Se laisse tirer, déséquilibré : courbé, un bras tendu vers l'avant (traîné par la manche). */
export function poseTraine(T: number): Pose {
  const s = Math.sin(T * 9) * 0.05;
  return { y: -0.02, torse: 0.2, tete: [0, 0.08], jambeG: mb(-0.5, 0.05, 0.4), jambeD: mb(0.45, 0.05, 0.1), brasG: mb(-1.2 + s, 0.1, -0.15), brasD: mb(0.3, 0.1, -0.3) };
}
/** Prend une photo : appareil devant le visage à deux mains. */
export function poseVise(T: number, g = 0): Pose {
  return { y: 0, torse: 0.02, tete: [0, 0.02 + resp(T, g, 0.01)], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-1.55, 0.2, -2.0), brasD: mb(-1.55, -0.2, -2.0) };
}
/** Étreinte à trois : bras refermés, tête posée (k : 0 → 1). */
export function poseEtreint(T: number, k = 1, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: -0.02, torse: 0.1 * k, tete: [0.15 * (g > 1 ? -1 : 1), 0.12 * k + r], jambeG: mb(-0.05), jambeD: mb(0.05), brasG: mb(mel(0.05, -1.2, k), mel(0.08, -0.3, k), mel(-0.08, -1.3, k)), brasD: mb(mel(0.05, -1.2, k), mel(0.08, 0.3, k) * -1, mel(-0.08, -1.3, k)) };
}
/** Ouvre une porte : un bras tendu devant (poignée), l'autre le long du corps. */
export function poseOuvrePorte(T: number): Pose {
  return { y: 0, torse: 0.08, tete: [0.1, 0.05], jambeG: mb(-0.15, 0.07), jambeD: mb(0.1, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-1.35 + Math.sin(T * 5) * 0.03, -0.1, -0.2) };
}
/** Fait un petit signe de la main (salue). */
export function poseSalue(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [0, 0.02], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-2.5, -0.3, -0.4 + Math.sin(T * 6 + g) * 0.3) };
}
/** Assis, regarde au loin, une main qui tapote le genou (Étienne sur son banc). */
export function poseBanc(T: number, g = 0): Pose {
  const s = Math.sin(T * 3 + g);
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 0.3 + g) * 0.05, 0.02], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.62, 0.08, -0.75), brasD: mb(-0.55 + s * 0.04, -0.05, -0.9) };
}
/** Assis à table : mains posées, tête qui oscille ; `tete` ajuste le regard. */
export function poseTable(T: number, g = 0, regard = 0.1): Pose {
  return { y: 0, torse: 0.08, tete: [Math.sin(T * 0.4 + g) * 0.06, regard], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.85, 0.12, -1.0), brasD: mb(-0.85, -0.12, -1.0) };
}
/** Enfant qui trépigne / sautille d'impatience (petite fille de la voisine). */
export function poseEnfantJoue(T: number, g = 0): Pose {
  const s = Math.sin(T * 5 + g);
  return { y: Math.abs(s) * 0.05, torse: 0, tete: [Math.sin(T * 1.3 + g) * 0.15, 0], jambeG: mb(0.02, 0.06), jambeD: mb(0.02, 0.06), brasG: mb(0.2 * s, 0.25, -0.1), brasD: mb(-0.2 * s, 0.25, -0.1) };
}
/** Bras croisés, se tient en retrait (père effacé qui essaie de se faire voir) : un bras tendu vers les autres. */
export function poseTend(T: number, g = 0): Pose {
  return { y: 0, torse: 0.05, tete: [0.2, 0.0], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-1.5 + Math.sin(T * 2.5 + g) * 0.1, -0.2, -0.3) };
}
/** Fond en larmes joyeuses : épaules qui tressaillent, mains au visage. */
export function poseEmu(T: number, g = 0): Pose {
  const s = Math.sin(T * 8 + g) * 0.02;
  return { y: s, torse: 0.08, tete: [0, 0.2], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(-1.3, 0.25, -2.1), brasD: mb(-1.4, -0.25, -2.2) };
}
export { melPose };
