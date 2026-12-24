/**
 * « Règle n°28 : si t'es sur aucune photo, tu t'effaces » (regle-floue) — le TEMPS : découpage calé sur les mots, événements nommés, places de chacun,
 * et SURTOUT le degré de flou de chaque personnage (`flouMere`). PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts regle-floue`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { k01, mel, type V3 } from "../fleurs/poses";
export { dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 5],
  ["s2p1", 1, 0], ["s2p2", 1, 7], ["s2p3", 1, 14],
  ["s3p1", 2, 0], ["s3p2", 2, 7],
  ["s4p1", 3, 0], ["s4p2", 3, 5], ["s4p3", 3, 8], ["s4p4", 3, 19],
  ["s5p1", 4, 0], ["s5p2", 4, 6], ["s5p3", 4, 11],
  ["s6p1", 5, 0], ["s6p2", 5, 5], ["s6p3", 5, 10], ["s6p4", 5, 13],
  ["s7p1", 6, 0], ["s7p2", 6, 6],
  ["s8p1", 7, 0], ["s8p2", 7, 5],
  ["s9p1", 8, 0], ["s9p2", 8, 5], ["s9p3", 8, 13],
  ["s10p1", 9, 0], ["s10p2", 9, 1], ["s10p3", 9, 6], ["s10p4", 9, 14],
  ["s11p1", 10, 0], ["s11p2", 10, 14], ["s11p3", 10, 21],
  ["s12p1", 11, 0], ["s12p2", 11, 5], ["s12p3", 11, 8],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cuisine = chez Sacha ; ecran = la pellicule du téléphone, plein cadre ; plage = DANS la photo ; facade = six fenêtres et un balcon ; ville = des milliers de fenêtres */
export type Lieu = "cuisine" | "rue" | "palier" | "ecran" | "plage" | "facade" | "ville";
export const scene = (p: Plan): string => p.slice(0, p.indexOf("p"));
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T), s = scene(p);
  if (s === "s2" || p === "s12p2") return "rue";
  if (s === "s3") return "palier";
  if (p === "s4p2" || p === "s4p3") return "ecran";
  if (p === "s6p2" || p === "s6p3" || p === "s6p4" || s === "s7") return "plage";
  if (p === "s10p3") return "facade";
  if (p === "s10p2" || p === "s10p4") return "ville";
  return "cuisine";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const flash = t(d, 9, 0) - 0.03;
  return {
    c, fc, fin: d.fin,
    /** la tartine lui glisse des doigts, s'écrase côté confiture */ lache: f(d, 0, 4) - 0.12, splat: f(d, 0, 4) + 0.24,
    /** il se frotte les yeux ; elle est toujours floue */ frotte: c("s1p2") + 0.12, regarde: t(d, 0, 7) - 0.05,
    /** l'homme au cadre vide devient flou */ efface: t(d, 1, 12) - 0.05,
    /** plus personne : le chapeau retombe */ plus: t(d, 1, 21) - 0.02,
    /** l'ascenseur */ ding: t(d, 2, 3) - 0.1, ouvre: t(d, 2, 4) - 0.02, sort: c("s3p2") - 0.12,
    /** le téléphone ; la pellicule ; une photo par mot */ prend: t(d, 3, 2) - 0.08, defile: c("s4p2"),
    vues: [c("s4p3"), t(d, 3, 11) - 0.12, t(d, 3, 12) - 0.12, t(d, 3, 13) - 0.08, t(d, 3, 16) - 0.1, t(d, 3, 18) + 0.02, t(d, 3, 18) + 0.32],
    stop: t(d, 3, 19) - 0.02,
    /** il comprend */ compris: t(d, 4, 13) - 0.02,
    /** l'ombre s'allume d'or, puis le reflet, puis toutes les photos */ ombre: t(d, 5, 12) - 0.12, reflet: t(d, 5, 17) - 0.12, or: [t(d, 6, 1) - 0.05, t(d, 6, 2), t(d, 6, 4) - 0.1, t(d, 6, 4) + 0.12, t(d, 6, 5) + 0.02],
    /** il grimpe ; le bol vole */ grimpe: c("s9p1") - 0.15, bol: c("s9p1") + 0.42,
    cache: t(d, 8, 6) - 0.12, recule: t(d, 8, 8) - 0.05, appuie: flash - 0.16, flash,
    /** l'onde franchit la vitre */ vitre: flash + 0.95,
    /** elle se penche sur la photo ; il la colle */ supprime: c("s11p3") + 0.35, colle: f(d, 10, 23) + 0.02,
    /** le chien ; la photo se fige */ chien: t(d, 11, 2) - 0.1, clic: f(d, 11, 4) + 0.05,
    n29: t(d, 11, 6) - 0.05, leve: t(d, 11, 13) - 0.05,
  };
}

/** Degré de flou de la mère : 0 = nette. Elle s'efface un peu plus à chaque retour dans la cuisine ; l'éclair la rend au monde. */
export function flouMere(d: Donnees, T: number): number {
  const p = H.seg(d, T), e = E(d), s = scene(p);
  if (s === "s1") return 0.62; if (s === "s4" || s === "s5") return 0.66; if (p === "s6p1") return 0.66; if (s === "s7" || s === "s6") return 0.42;
  if (s === "s8") return p === "s8p1" ? mel(0.66, 0.95, k01(T, e.c("s8p1") + 0.3, e.fc("s8p1"))) : 0.9;
  if (s === "s9") return 0.6; if (p === "s10p1") return mel(0.6, 0.3, k01(T, e.flash + 0.5, e.fc("s10p1")));
  return 0;
}

// ------------------------------------------------------------------ Places
export const ECH = { sacha: 0.84, mere: 1.0, petit: 0.56 } as const;
/** La table du petit déjeuner : centre, taille (dessus à `H_TABLE`) ; la chaise où il grimpe */
export const TABLE: V3 = [-1.05, 0, 0.3], S_TABLE: V3 = [1.7, 1.1, 0.95], H_TABLE = 1.1, CHAISE: V3 = [-0.95, 0, 1.62], H_CH = 0.5;
export const BOL: V3 = [-0.5, H_TABLE, 0.42], TACHE: V3 = [-1.02, H_TABLE, 0.12];
export const M1: V3 = [-1.0, 0, -0.95], S1: V3 = [0.66, 0, 1.0];
/** elle fait la vaisselle, dos à nous */
export const EVIER: V3 = [-1.2, 0, -1.4], S4: V3 = [0.72, 0, 0.7], S5: V3 = [0.86, 0, 0.75];
/** elle s'efface, tasse en main ; il s'avance */
export const M8: V3 = [0.8, 0, -0.55], S8: V3 = [-0.62, 0, 1.55], M8B: V3 = [0.42, 0, -1.3];
/** « Bouge pas ! » : lui sur la chaise, elle en face */
export const S9: V3 = [CHAISE[0], H_CH, CHAISE[2]], M9: V3 = [0.74, 0, 1.55], M9B: V3 = [1.0, 0, 1.5];
/** devant le frigo */
export const FRIGO: V3 = [1.85, 0, -2.36], S_FRIGO: V3 = [1.6, 3.55, 0.95], S11: V3 = [2.72, 0, -1.3], M11: V3 = [0.5, 0, -0.95], S13: V3 = [0.62, 0, 0.15], M13: V3 = [-1.0, 0, -0.95];
/** devant le téléphone tenu à bout de bras */
export const S12: V3 = [-0.42, 0, 1.25], M12: V3 = [0.5, 0, 0.55];
/** rue */
export const PANO: V3 = [-0.78, 0, -0.75], PANO2: V3 = [-1.42, 0, -0.98], S2: V3 = [1.2, 0, 0.12], CADRE2: V3 = [0, 0, 0], BANC: V3 = [0, 0, 0], ASSIS: V3[] = [[-1.78, 0, -0.02], [0, 0, -0.02], [1.78, 0, -0.02]], H_BANC = 0.48;
/** palier */
export const ASC: V3 = [-0.72, 0, -1.3], S3: V3 = [0.88, 0, 0.35];
/** plage : le petit Sacha au centre, sa mère à contre-jour, 5 u plus près du soleil ; le grand qui regarde */
export const PETIT: V3 = [0, 0, 0], MP: V3 = [0.35, 0, 5.6], GRAND: V3 = [-1.5, 0, 1.35], GRAND7: V3 = [-1.35, 0, 1.6];
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
