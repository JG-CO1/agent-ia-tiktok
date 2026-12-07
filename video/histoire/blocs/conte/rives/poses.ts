/**
 * « Règle n°4 de la ville » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ; z > 0 = vers l'extérieur ;
 * pli < 0 = coude plié vers l'avant ; torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant ; tête [lacet, tangage], tangage > 0 = regard baissé).
 * T = temps d'animation du personnage (respiration, gestes).
 */
import { melPose, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose };

/** Debout, détendu : respiration, tête qui bouge un peu. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.1, resp(T, g, 0.02)] };
}
/** Debout, raide, mains le long du corps (l'attente). */
export function poseAttend(T: number, g = 0): Pose {
  return { y: 0, torse: 0, tete: [Math.sin(T * 0.5 + g) * 0.08, 0.05 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.05), jambeD: mb(0.02, 0.05), brasG: mb(0.03, 0.06, -0.04), brasD: mb(0.03, 0.06, -0.04) };
}
/** Maman qui supplie : les deux mains jointes, tendues vers lui (elles attrapent son bras). */
export function poseSupplie(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 3.2 + g) * 0.04;
  return { y: 0, torse: 0.1 * k, tete: [0, 0.18 * k], jambeG: mb(-0.06 * k, 0.07), jambeD: mb(0.04 * k, 0.07), brasG: mb(-1.15 * k + s, 0.28 * k, -0.55 * k), brasD: mb(-1.2 * k - s, -0.1 * k, -0.6 * k) };
}
/** Le garçon dont on retient le bras gauche : il se laisse tirer, l'autre bras ballant. */
export function poseRetenu(T: number, g = 0, k = 1): Pose {
  return { y: 0, torse: -0.05 * k, tete: [0.35 * k, 0.1], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.95 * k, 0.55 * k, -0.2), brasD: mb(0.05, 0.08, -0.08) };
}
/** Main droite à plat sur le mur, à hauteur d'épaule, bras tendu (k : 0 → 1). */
export function poseMainMur(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.12 * k, tete: [0, 0.04 + resp(T, g, 0.02)], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-1.52 * k + 0.05 * (1 - k), -0.04, -0.06 * k - 0.08 * (1 - k)) };
}
/** Montre sa paume : bras plié, avant-bras levé, paume vers l'avant (k : 0 → 1). */
export function poseMontrePaume(T: number, k = 1, g = 0): Pose {
  const w = Math.sin(T * 5 + g) * 0.04 * k;
  return { y: 0, torse: -0.03 * k, tete: [0, -0.02 + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.05, 0.08, -0.08), brasD: mb(-1.4 * k + 0.05 * (1 - k) + w, -0.12 * k, -1.72 * k - 0.08 * (1 - k)) };
}
/** Se frotte la paume (elle brûle un peu) : main gauche sur la droite, regard baissé. */
export function poseFrottePaume(T: number, g = 0): Pose {
  const s = Math.sin(T * 9 + g) * 0.07;
  return { y: 0, torse: 0.16, tete: [0, 0.5], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.15 + s, 0.1, -1.0), brasD: mb(-1.15 - s, -0.1, -1.0) };
}
/** Crie, bras écartés, tête levée (k : intensité). */
export function poseCrie(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 9 + g * 3) * 0.12 * k;
  return { y: Math.abs(Math.sin(T * 9 + g * 3)) * 0.02 * k, torse: -0.1 * k, tete: [Math.sin(T * 1.7 + g) * 0.2, -0.28 * k], jambeG: mb(0, 0.14 * k), jambeD: mb(0, 0.14 * k), brasG: mb(-0.35 * k + s, 1.2 * k, -0.25), brasD: mb(-0.35 * k - s, 1.2 * k, -0.25) };
}
/** Crie, poings levés au ciel. */
export function poseCriePoings(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 10 + g * 3) * 0.12 * k;
  return { y: 0, torse: -0.12 * k, tete: [0, -0.35 * k], jambeG: mb(0, 0.12 * k), jambeD: mb(0, 0.12 * k), brasG: mb(-2.5 * k + s, 0.5 * k, -0.55 * k), brasD: mb(-2.5 * k - s, 0.5 * k, -0.55 * k) };
}
/** Debout, mains jointes, secoue la tête (non, non). */
export function poseNon(T: number, g = 0): Pose {
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 7.5 + g) * 0.5, 0.18], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.85, 0.12, -1.25), brasD: mb(-0.85, -0.12, -1.25) };
}
/** Range des affaires : penchée, les bras qui font le geste (alternés). */
export function poseRange(T: number, g = 0): Pose {
  const s = Math.sin(T * 3.4 + g);
  return { y: -0.02, torse: 0.24, tete: [Math.sin(T * 1.1) * 0.4, 0.35], jambeG: mb(-0.1, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.0 - s * 0.35, 0.12, -0.8 - s * 0.2), brasD: mb(-1.0 + s * 0.35, -0.12, -0.8 + s * 0.2) };
}
/** Plie un tissu, la tête baissée (aucune parole) : mains devant, petits gestes. */
export function poseRamasse(T: number, g = 0): Pose {
  const s = Math.sin(T * 4.1 + g) * 0.1;
  return { y: -0.1, torse: 0.34, tete: [0.1, 0.5], jambeG: mb(-0.35, 0.08, 0.5), jambeD: mb(-0.1, 0.08, 0.2), brasG: mb(-1.3 + s, 0.12, -0.5), brasD: mb(-1.3 - s, -0.12, -0.5) };
}
/** Assise dans la barque, elle rame (cycle T). k : intensité. */
export function poseRame(T: number, g = 0, k = 1): Pose {
  const c = Math.sin(T * 4.2 + g);
  return { y: -0.5, torse: 0.1 + 0.16 * c * k, tete: [0, 0.12], jambeG: mb(-1.45, 0.1, 1.4), jambeD: mb(-1.45, -0.1, 1.4), brasG: mb(-1.1 - 0.5 * c * k, 0.2, -0.35 - 0.35 * c * k), brasD: mb(-1.1 - 0.5 * c * k, -0.2, -0.35 - 0.35 * c * k) };
}
/** Assise dans la barque, tend le bras gauche vers la boîte (+x local) pour glisser une lettre (k : 0 → 1). */
export function poseDeposeG(T: number, k = 1, g = 0): Pose {
  const base = poseRame(T * 0.2, g, 0);
  return { ...base, torse: 0.1 - 0.12 * k, tete: [0.5 * k, 0.1], brasG: mb(-0.3 - 0.3 * k, 1.35 * k, -0.2 * k), brasD: mb(-0.95, -0.2, -0.4) };
}
/** Idem, bras droit (-x local). */
export function poseDeposeD(T: number, k = 1, g = 0): Pose {
  const base = poseRame(T * 0.2, g, 0);
  return { ...base, torse: 0.1 - 0.12 * k, tete: [-0.5 * k, 0.1], brasD: mb(-0.3 - 0.3 * k, 1.35 * k, -0.2 * k), brasG: mb(-0.95, 0.2, -0.4) };
}
/** Se tient derrière un obstacle, penché pour épier (accroupi à demi). */
export function poseEpie(T: number, g = 0): Pose {
  return { y: -0.45, torse: 0.34, tete: [0.2, 0.0], jambeG: mb(-1.15, 0.05, 1.5), jambeD: mb(-0.95, -0.05, 1.5), brasG: mb(-0.5, 0.15, -0.5), brasD: mb(-0.8, -0.1, -0.9 + Math.sin(T * 1.4 + g) * 0.03) };
}
/** Penché sur une caisse, les deux mains plongées dedans. */
export function poseFouille(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 5 + g) * 0.1;
  return { y: -0.04, torse: 0.42 * k, tete: [0, 0.25], jambeG: mb(-0.2, 0.08, 0.2), jambeD: mb(0.1, 0.08, 0.1), brasG: mb(-1.35 * k + s, 0.12, -0.45), brasD: mb(-1.35 * k - s, -0.12, -0.45) };
}
/** Tient une photo à deux mains devant le torse, tête baissée (k : 0 → 1). */
export function poseTientPhoto(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.06 * k, tete: [0, 0.3 * k + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0 * k, 0.1, -1.15 * k), brasD: mb(-1.0 * k, -0.1, -1.15 * k) };
}
/** Retourne la photo : les mains tournent, le regard suit. */
export function poseRetourne(T: number, g = 0): Pose {
  const s = Math.sin(T * 2.5 + g);
  return { y: 0, torse: 0.06, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0 + s * 0.06, 0.1, -1.15), brasD: mb(-1.0 - s * 0.06, -0.1, -1.15) };
}
/** Tend la main (gauche, côté +x) pour prendre celle de l'autre. */
export function poseTendMainG(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.05 * k, tete: [0.2 * k, 0.12], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.55 * k + 0.05 * (1 - k), 0.75 * k + 0.08 * (1 - k), -0.3 * k - 0.08 * (1 - k)), brasD: mb(0.05, 0.08, -0.08 + resp(T, g, 0.02)) };
}
/** Idem avec la main droite (côté -x). */
export function poseTendMainD(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.05 * k, tete: [-0.2 * k, 0.12], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasD: mb(-0.55 * k + 0.05 * (1 - k), 0.75 * k + 0.08 * (1 - k), -0.3 * k - 0.08 * (1 - k)), brasG: mb(0.05, 0.08, -0.08 + resp(T, g, 0.02) * 0) };
}
/** Maman immobile, les bras ballants, le regard baissé : « le milieu ». */
export function poseMilieu(T: number, g = 0): Pose {
  return { y: 0, torse: 0.03, tete: [0, 0.22 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.05), jambeD: mb(0.02, 0.05), brasG: mb(0.03, 0.06, -0.04), brasD: mb(0.03, 0.06, -0.04) };
}
/** Comprend : les deux mains devant lui, ouvertes, qu'il regarde. */
export function poseMains(T: number, k = 1, g = 0): Pose {
  const s = Math.sin(T * 1.8 + g) * 0.03;
  return { y: 0, torse: 0.1 * k, tete: [0, 0.45 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.05 * k + s, 0.2 * k, -0.95 * k), brasD: mb(-1.05 * k - s, -0.2 * k, -0.95 * k) };
}
/** La petite fille tirée des deux côtés : bras écartés et tendus, penchée, les pieds qui glissent. */
export function poseTiree(T: number, k = 1, g = 0): Pose {
  const s = Math.sin(T * 6 + g) * 0.07 * k;
  return { y: 0, torse: -0.04 * k, tete: [Math.sin(T * 2) * 0.35 * k, 0.28 * k], jambeG: mb(0.04 * k, 0.16 * k), jambeD: mb(-0.04 * k, 0.16 * k), brasG: mb(0.1 * k + s, 1.9 * k + 0.08 * (1 - k), -0.05), brasD: mb(0.1 * k - s, 1.9 * k + 0.08 * (1 - k), -0.05) };
}
/** Le parent qui tire : bras tendu vers la fillette (côté +x local pour g = 1, -x pour g = -1), corps penché en arrière. */
export function poseTire(T: number, cote: 1 | -1, k = 1, g = 0): Pose {
  const s = Math.sin(T * 6 + g) * 0.05 * k;
  const bras = mb(0.05 * (1 - k) + 0.05 * k, 1.0 * k + 0.08 * (1 - k) + s, 0);
  const libre = mb(0.2 * k, 0.4 * k, -0.4 * k);
  return { y: 0, torse: -0.2 * k, tete: [0, 0.18 * k], jambeG: mb(0.12 * k, 0.12 * k), jambeD: mb(-0.12 * k, 0.12 * k), brasG: cote === 1 ? bras : libre, brasD: cote === -1 ? bras : libre };
}
/** Le parent qui lâche et recule, les mains vides, atterré. */
export function poseLache(T: number, g = 0): Pose {
  return { y: 0, torse: 0.1, tete: [0, 0.4 + resp(T, g, 0.02)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.5, 0.45, -0.3), brasD: mb(-0.5, 0.45, -0.3) };
}
/** Soulagement : les bras retombent, un grand souffle (le dernier plan). */
export function poseSouffle(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.03;
  return { y: 0, torse: -0.04, tete: [0.12, -0.12 + r], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.04, 0.12, -0.1), brasD: mb(0.04, 0.12, -0.1) };
}
/** Porte un sac de toile sur l'épaule : une main sur la bretelle. */
export function poseSac(T: number, g = 0): Pose {
  return { y: 0, torse: 0.04, tete: [0, 0.14 + resp(T, g, 0.01)], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.04, 0.1, -0.1), brasD: mb(-0.55, -0.1, -1.7) };
}
