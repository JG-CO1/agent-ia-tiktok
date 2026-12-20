/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret) — squelettes en blocs et poses. Fichier PUR (maths seulement).
 * Squelette et poses de base des mondes « projection », « musée », « piscine » et « ferry » (≈ 2,9 u, bassin à 0,95), plus ceux de la
 * forêt : poser l'oreille contre une écorce (les deux mains sur le tronc, la tête tournée, la joue collée), crier les mains en porte-voix,
 * chuchoter (main au coin de la bouche), éternuer, compter les mains sur les yeux, la demande en mariage (un genou à terre, l'écrin
 * tendu), la bombe de peinture, la tronçonneuse tenue à deux mains, la canne, la chaise à bascule, la valise tirée, la main tenue,
 * le chiffon qui efface, s'asseoir par terre la main sur l'écorce.
 * Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, centreTete, course, croise, debout, fen, k01, leveYeux, lisse, mainsBouche, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../ferry/poses";
import { accable, accroupi, aGenoux, assisY, salue } from "../piscine/poses";
import { mainCoeur, tientMainD, tientMainG, torche, torcheHaute } from "../musee/poses";
import { parTerre } from "../ferry/poses";

export { G, HANCHE, PI, accable, accroupi, aGenoux, alea, assis, assisY, borne, centreTete, course, croise, debout, fen, k01, leveYeux, lisse, mainCoeur, mainsBouche, marche, mel, mixM, mixP, parTerre, pt, salue, squelette, sursaut, tientMainD, tientMainG, torche, torcheHaute, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** L'oreille contre l'écorce (face au tronc) : les deux mains à plat sur le tronc, buste penché, tête tournée vers sa DROITE (la joue
 *  gauche collée au tronc, le visage vers la droite du personnage) ; `k` 0..1. */
export function oreille(p: Pose, k: number, T = 0): Pose {
  if (k <= 0.001) return p;
  const r = Math.sin(T * 1.1) * 0.015;
  return {
    ...p,
    torse: mel(p.torse ?? 0, 0.16, k),
    tete: [mel(p.tete?.[0] ?? 0, -1.32, k), mel(p.tete?.[1] ?? 0, 0.06 + r, k), mel(p.tete?.[2] ?? 0, -0.12, k)],
    bg: mixM(p.bg, [-1.62, 0.42, -0.55], k),
    bd: mixM(p.bd, [-1.75, 0.2, -0.7], k),
  };
}
/** Crier, les mains en porte-voix autour de la bouche. */
export function crie(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, torse: mel(p.torse ?? 0, -0.12, k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.22, k), 0], bg: mixM(p.bg, [-1.75, -0.32, -1.95], k), bd: mixM(p.bd, [-1.75, -0.32, -1.95], k) };
}
/** Une main plaquée sur la bouche (il se tait). */
export function mainBouche(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, G.bouche(), k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.05, k), 0] };
}
/** Chuchoter : la main gauche au coin de la bouche, la tête penchée vers l'autre. */
export function chuchote(p: Pose, k: number, cote = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.7, -0.62, -2.0], k), torse: mel(p.torse ?? 0, 0.08, k), tete: [mel(p.tete?.[0] ?? 0, 0.45 * cote, k), mel(p.tete?.[1] ?? 0, 0.1, k), mel(p.tete?.[2] ?? 0, 0.12 * cote, k)] };
}
/** Écouter un chuchotement : tête penchée vers l'autre, main en cornet derrière l'oreille. */
export function ecoute(p: Pose, k: number, cote = -1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-2.4, 0.5, -2.2], k), tete: [mel(p.tete?.[0] ?? 0, 0.4 * cote, k), mel(p.tete?.[1] ?? 0, 0.08, k), mel(p.tete?.[2] ?? 0, -0.15 * cote, k)] };
}
/** Éternuement : la tête part en arrière (`k` monte), puis se jette en avant (`k` > 1 → après le « tchoum »). */
export function eternue(p: Pose, u: number): Pose {
  // u : 0..1 = préparation (tête en arrière, main levée), 1..2 = l'éternuement (en avant), retour
  const avant = u < 1 ? 0 : Math.exp(-(u - 1) * 3) * Math.min(1, (u - 1) * 8);
  const prep = u < 1 ? lisse(u) : Math.max(0, 1 - (u - 1) * 6);
  return {
    ...p,
    torse: mel(p.torse ?? 0, -0.15, prep) + 0.45 * avant,
    tete: [0, -0.4 * prep + 0.5 * avant, 0],
    bd: mixM(p.bd, G.bouche(), Math.max(prep * 0.6, avant)),
  };
}
/** Compter les mains sur les yeux (front contre le tronc). */
export function compte(p: Pose, k: number, T = 0): Pose {
  if (k <= 0.001) return p;
  const r = Math.sin(T * 6) * 0.02;
  return { ...p, torse: mel(p.torse ?? 0, 0.22, k), tete: [0, mel(p.tete?.[1] ?? 0, 0.3, k), 0], bg: mixM(p.bg, [-2.05 + r, -0.5, -2.2], k), bd: mixM(p.bd, [-2.05 - r, -0.5, -2.2], k) };
}
/** La demande en mariage : un genou à terre, l'écrin tendu (main droite). */
export function demande(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.6) * 0.02;
  return {
    y: -0.5,
    torse: 0.02,
    tete: [0, -0.18, 0],
    jg: [-1.55, 0.05, 1.5],
    jd: [0.1, 0.05, 1.55],
    bg: [-0.4 + r, 0.1, -0.6],
    bd: mixM([-0.2, 0.06, -0.3], [-1.45, -0.1, -0.35], k),
  };
}
/** La bombe de peinture : bras droit tendu vers le tronc, à hauteur `haut` (0 = épaule), qui trace (`trace` : décalage latéral). */
export function bombe(p: Pose, k: number, haut = 0, trace = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.6 - haut, -0.2 + trace, -0.2], k), torse: mel(p.torse ?? 0, 0.05, k) };
}
/** La tronçonneuse tenue à deux mains, devant, à hauteur de hanche. */
export function scie(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.7, -0.35, -0.95], k), bd: mixM(p.bd, [-0.5, 0.15, -0.75], k) };
}
/** La canne (main droite, un peu devant). */
export function canne(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-0.32, 0.12, -0.35], k) };
}
/** Tirer une valise à roulettes (main droite derrière soi). */
export function valise(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [0.42, 0.18, -0.1], k) };
}
/** Toquer contre le tronc (poing droit qui frappe : `u` = phase). */
export function toque(p: Pose, k: number, u: number): Pose {
  if (k <= 0.001) return p;
  const f = Math.max(0, Math.sin(u)) ** 2;
  return { ...p, bd: mixM(p.bd, [-1.35 - 0.1 * f, -0.25, -1.2 + 0.55 * f], k) };
}
/** Effacer avec un chiffon (main droite qui frotte en cercles sur le tronc). */
export function frotte(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.75 + 0.18 * Math.sin(T * 9), -0.15 + 0.2 * Math.cos(T * 9), -0.35], k) };
}
/** Assise sur la chaise à bascule : balancement (le dossier recule) ; `rx` à appliquer au personnage. */
export function bascule(T: number, k = 1): { pose: Pose; rx: number } {
  const pose = assis(T, 0.55, 0.7);
  pose.torse = -0.12;
  pose.bg = [-0.6, 0.1, -0.9];
  pose.bd = [-0.6, 0.1, -0.9];
  return { pose, rx: -0.06 * k * Math.sin(T * 1.5) };
}
/** Assise par terre au pied de l'arbre, une main posée sur l'écorce (sur le côté `cote`, en hauteur) ; `k` 0..1. */
export function parTerreMain(T: number, k = 1, cote: "g" | "d" = "g"): Pose {
  const p = parTerre(T, 0.32, 0.4);
  if (cote === "g") p.bg = mixM(p.bg, [-0.55, 1.35, -0.35], k);
  else p.bd = mixM(p.bd, [-0.55, 1.35, -0.35], k);
  return p;
}
/** Main tenue (bras droit vers le bas, un peu devant et sur le côté). */
export const tientD = (p: Pose, k = 1) => tientMainD(p, k);
export const tientG = (p: Pose, k = 1) => tientMainG(p, k);
/** Lampe torche tenue devant soi (main droite), faisceau vers l'avant et le bas. */
export function lampe(p: Pose, k = 1, haut = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.05 - haut, -0.12, -0.4], k) };
}
/** Pleurer à la fenêtre : une main sur le rebord, l'autre devant la bouche, la tête baissée. */
export function pleureFenetre(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  const s = Math.sin(T * 5.5) * 0.03;
  return { ...p, torse: mel(p.torse ?? 0, 0.12 + s, k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.22 + s, k), 0], bg: mixM(p.bg, [-1.15, 0.2, -0.45], k), bd: mixM(p.bd, G.bouche(), k) };
}
void HANCHE;
void borne;
void alea;
void accroupi;
void PI;
