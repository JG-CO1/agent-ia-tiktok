/**
 * « Règle n°5 » — poses propres au récit (conventions de conte/poses.ts : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ;
 * torse > 0 = penché en avant ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; tête [lacet, tangage], lacet > 0 = vers sa gauche, tangage > 0 = regard baissé).
 * La poignée de main : le bras DROIT (brasD) se tend vers l'avant, le coude plié, et pompe doucement ; les deux partenaires pompent en phase, leurs mains restent jointes.
 * T = temps d'animation du personnage (respiration, gestes).
 */
import { HANCHE, melPose, poseDebout, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";
import { H_BANC } from "./monde";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const resp = (T: number, g: number, a = 0.012) => Math.sin(T * 1.5 + g) * a;
export { melPose };

/** Décalage vertical du bassin d'un personnage d'échelle `e` assis sur le banc (les pieds touchent presque le sol). */
export const yAssis = (e: number) => H_BANC / e + 0.23 - HANCHE;
/** Portée d'une main tendue pour la poignée de main (depuis l'axe du corps, à l'échelle 1). */
export const PORTEE = 0.88;
/** Décalage latéral de l'épaule droite (axe du corps → épaule). */
export const EPAULE = 0.68;

/** Debout, au repos, qui regarde autour de lui. */
export function poseRepos(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.45 + g) * 0.12, resp(T, g, 0.02)] };
}
/** Debout, les bras le long du corps, qui regarde fixement. */
export function poseRegarde(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.02, tete: [Math.sin(T * 0.5 + g) * 0.04, 0.04 + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}

/** Debout, la poignée de main : `k` = bras tendu (0 → 1), `pompe` = va-et-vient (-1 → 1). Le bras gauche reste le long du corps, le buste se penche un peu (salut). */
export function poseSerre(T: number, g = 0, k = 1, pompe = 0): Pose {
  const b = poseDebout(T, g);
  return {
    ...b,
    torse: 0.03 + 0.07 * k,
    tete: [0, 0.05 + 0.1 * k + resp(T, g, 0.01)],
    brasD: mb(0.03 - 1.05 * k + 0.17 * pompe * k, 0.08 - 0.02 * k, -0.05 - 0.5 * k + 0.12 * pompe * k),
    brasG: mb(0.04, 0.12, -0.06),
  };
}

// ------------------------------------------------------------------ Hugo
/** Debout, la valise tenue au bout du bras gauche, la mine fatiguée. */
export function poseValise(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.03, tete: [Math.sin(T * 0.6 + g) * 0.2, 0.08], jambeG: mb(-0.02, 0.06), jambeD: mb(0.02, 0.06), brasG: mb(0.0, 0.05, -0.04), brasD: mb(0.04, 0.1, -0.05) };
}
/** « Je craque » : épaules qui retombent, poings serrés devant soi, tête basse, légers tremblements. */
export function poseCraque(T: number, g = 0, k = 1): Pose {
  const tr = Math.sin(T * 30 + g) * 0.012 * k;
  return {
    y: -0.03 * k,
    torse: 0.14 * k + tr,
    tete: [0, 0.35 * k],
    jambeG: mb(-0.03, 0.09),
    jambeD: mb(0.03, 0.09),
    brasG: mb(0.03 - 0.45 * k, 0.08 + 0.1 * k, -0.05 - 0.5 * k),
    brasD: mb(0.03 - 0.45 * k, 0.08 + 0.1 * k, -0.05 - 0.5 * k),
  };
}
/** « Je crie » : buste redressé, tête levée, les deux bras écartés, poings. `k` : 0 → 1 ; l'excès (`k` > 1) = bras plus hauts. */
export function poseCri(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 20 + g) * 0.02;
  return {
    y: 0,
    torse: -0.1 * k,
    tete: [0, -0.25 * k],
    jambeG: mb(-0.05, 0.16),
    jambeD: mb(0.05, 0.16),
    brasG: mb(-0.4 * k + s, 0.85 * k, -0.5 * k),
    brasD: mb(-0.4 * k - s, 0.85 * k, -0.5 * k),
  };
}
/** Debout, bras tombés, abattu, regard vers le sol puis levé (après le cri, devant maman). */
export function poseAbattu(T: number, g = 0, k = 1): Pose {
  return { y: -0.03 * k, torse: 0.1 * k, tete: [0, 0.16 * k + resp(T, g, 0.01)], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.08), brasD: mb(0.03, 0.09, -0.08) };
}
/** Debout, la main sur la bouche (il comprend). */
export function poseBouche(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.04 * k, tete: [0, 0.1 * k], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 2.18 * k, 0.08 - 0.93 * k, -0.05 * (1 - k) + 0.1 * k + Math.sin(T * 3 + g) * 0.01) };
}
/** Debout, le doigt sur les lèvres (Odile : « pas si fort »). */
export function poseChut(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.03 * k, tete: [0.1 * k, 0.05 * k], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 2.2 * k, 0.08 - 0.85 * k, -0.05 * (1 - k) + 0.1 * k + Math.sin(T * 2 + g) * 0.01) };
}

// ------------------------------------------------------------------ Assis sur le banc
function assis(T: number, e: number, g: number): Pose {
  const b = Math.sin(T * 2.1 + g) * 0.04;
  return { y: yAssis(e), torse: 0.0, tete: [0, 0.04], jambeG: mb(-1.45, 0.05, 1.35 + b), jambeD: mb(-1.45, -0.05, 1.35 - b), brasG: mb(0.03, 0.08, -0.05), brasD: mb(0.03, 0.08, -0.05) };
}
/** Assis, les mains posées sur les genoux. */
export function poseAssisMains(T: number, e: number, g = 0): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.05, tete: [Math.sin(T * 0.5 + g) * 0.12, 0.05 + resp(T, g, 0.01)], brasG: mb(-0.7, 0.05, -0.8), brasD: mb(-0.7, 0.05, -0.8) };
}
/** Maman : assise, elle plie et déplie un foulard (les deux mains devant le ventre, qui s'écartent et se rapprochent ; `u` : 0 → 1 = plié → déplié). */
export function poseFoulard(T: number, e: number, g = 0, u = 0.5): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.08, tete: [0.1 * Math.sin(T * 0.7), 0.3 + resp(T, g, 0.01)], brasG: mb(-0.95 - 0.1 * u, -0.15 - 0.2 * u, -1.05 + 0.3 * u), brasD: mb(-0.95 - 0.1 * u, -0.15 - 0.2 * u, -1.05 + 0.3 * u) };
}
/** Assis, les deux mains tenant un paquet de lettres devant soi (`k` : 0 → 1). */
export function poseTientLettres(T: number, e: number, g = 0, k = 1): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.06 * k, tete: [0, 0.3 * k + resp(T, g, 0.01)], brasG: mb(0.03 - 0.98 * k, 0.08 - 0.28 * k, -0.05 - 1.0 * k), brasD: mb(0.03 - 0.98 * k, 0.08 - 0.28 * k, -0.05 - 1.0 * k) };
}
/** Assis, une lettre dans les deux mains, à hauteur de poitrine : elle la lit (`k` : 0 → 1). */
export function poseLitLettre(T: number, e: number, g = 0, k = 1): Pose {
  const a = assis(T, e, g);
  return { ...a, torse: 0.05 * k, tete: [0, 0.34 * k + resp(T, g, 0.015)], brasG: mb(0.03 - 1.6 * k, 0.08 - 0.3 * k, -0.05 - 1.05 * k), brasD: mb(0.03 - 1.6 * k, 0.08 - 0.3 * k, -0.05 - 1.05 * k) };
}
/**
 * Assis, tourné vers son voisin de banc, la main tendue pour la poignée de main.
 * `cote` = −1 : c'est le bras droit (Hugo, maman est à sa droite) ; +1 : le bras gauche (maman, Hugo est à sa gauche). `pompe` : va-et-vient.
 */
export function poseTendAssis(T: number, e: number, g = 0, k = 1, pompe = 0, cote: 1 | -1 = -1): Pose {
  const a = assis(T, e, g);
  const bras = mb(0.03 - 1.25 * k + 0.12 * pompe * k, 0.08 + 0.2 * k, -0.05 - 0.4 * k + 0.1 * pompe * k);
  const repos = mb(-0.7, 0.05, -0.8);
  return { ...a, torse: 0.06 * k, tete: [cote === -1 ? -0.7 * k : 0.7 * k, 0.1 * k], brasD: cote === -1 ? bras : repos, brasG: cote === 1 ? bras : repos };
}
/** Assis, main dans la main (leur bras vers l'autre, doucement posés devant eux). */
export function poseMainDansLaMain(T: number, e: number, g = 0, cote: 1 | -1 = -1): Pose {
  const a = assis(T, e, g);
  const bras = mb(-1.05, 0.12, -0.55);
  const repos = mb(-0.7, 0.05, -0.8);
  return { ...a, torse: 0.04, tete: [cote === -1 ? -0.6 : 0.6, 0.12 + resp(T, g, 0.01)], brasD: cote === -1 ? bras : repos, brasG: cote === 1 ? bras : repos };
}
/** Assise (adulte) qui s'installe : mélange de debout (k = 0) à assis (k = 1) selon `poseAssisMains`. */
export const poseAssisse = poseAssisMains;

// ------------------------------------------------------------------ Gilbert, le facteur, le maire
/** Debout, qui explique avec une main ouverte (Gilbert à l'écart avec Hugo). */
export function poseExplique(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 2.4 + g);
  return { y: 0, torse: 0.04, tete: [0.12 * Math.sin(T * 0.8), 0.06], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasD: mb(0.03 - 0.9 * k + s * 0.12 * k, 0.1 + 0.25 * k, -0.9 * k), brasG: mb(0.03, 0.09, -0.05) };
}
/** Debout, la main à la casquette (le facteur salue). */
export function poseSalue(T: number, k = 1, g = 0): Pose {
  return { y: 0, torse: 0.02, tete: [0, 0.0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03 - 2.45 * k, 0.1 - 0.5 * k, -0.05 - 0.4 * k + Math.sin(T * 2 + g) * 0.02) };
}
/** Debout, qui pousse un vélo à la main (deux mains en avant sur le guidon). */
export function posePousseVelo(phase: number): Pose {
  const s = Math.sin(phase);
  const a = 0.5;
  return { y: Math.abs(Math.cos(phase)) * 0.04 - 0.02, torse: 0.1, tete: [0, 0.05], jambeG: mb(-s * a, 0, Math.max(0, -Math.cos(phase)) * 0.5), jambeD: mb(s * a, 0, Math.max(0, Math.cos(phase)) * 0.5), brasG: mb(-1.0, 0.1, -0.35), brasD: mb(-1.0, -0.1, -0.35) };
}
/** À vélo : assis sur la selle (bassin à `selle`), les pieds sur les pédales (jambes en opposition), les mains au guidon. */
export function poseVelo(phase: number, selle = 0.5): Pose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    y: selle - HANCHE + 0.02,
    torse: 0.28,
    tete: [0, -0.05],
    jambeG: mb(-0.95 + 0.55 * s, 0.1, 1.05 + 0.5 * Math.max(0, -c)),
    jambeD: mb(-0.95 - 0.55 * s, -0.1, 1.05 + 0.5 * Math.max(0, c)),
    brasG: mb(-1.15, 0.12, -0.25),
    brasD: mb(-1.15, -0.12, -0.25),
  };
}
/** Debout, les mains tendues vers l'avant tenant la selle d'un vélo d'enfant (Gilbert qui court derrière lui). */
export function poseTientSelle(phase: number): Pose {
  const s = Math.sin(phase);
  return { y: Math.abs(Math.cos(phase)) * 0.1 - 0.04, torse: 0.3, tete: [0, 0.0], jambeG: mb(-s * 1.0, 0, Math.max(0, -Math.cos(phase)) * 1.2), jambeD: mb(s * 1.0, 0, Math.max(0, Math.cos(phase)) * 1.2), brasG: mb(-1.2, 0.1, -0.35), brasD: mb(-1.2, -0.1, -0.35) };
}
/** Debout, les deux bras levés de joie (Gilbert : « il a réussi ! »). */
export function poseJoie(T: number, k = 1, g = 0): Pose {
  const s = Math.sin(T * 9 + g) * 0.1;
  return { y: Math.abs(Math.sin(T * 9 + g)) * 0.08 * k, torse: -0.05 * k, tete: [0, -0.15 * k], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-2.7 * k + s, 0.4 * k, -0.2), brasD: mb(-2.7 * k - s, 0.4 * k, -0.2) };
}
/** Debout, tient un bouquet contre elle (Madame le maire). */
export function poseBouquet(T: number, g = 0): Pose {
  return { y: -0.01, torse: 0.03, tete: [Math.sin(T * 0.6 + g) * 0.1, 0.05], jambeG: mb(-0.02, 0.07), jambeD: mb(0.02, 0.07), brasG: mb(0.03, 0.09, -0.05), brasD: mb(0.03, 0.09, -0.05) };
}
/** Debout, la main tendue vers un inconnu mais figé (Gilbert que Hugo ne prend pas la main) : bras tendu, un peu moins haut. */
export const poseTend = (T: number, g = 0, k = 1) => poseSerre(T, g, k, 0);

/** Passe de la pose assise à la pose debout (se lever, s'asseoir). */
export const melP = melPose;
