/** Lieu « paris » : la table des plans [id, scène, mot] et les instants clés, partagés par le jeu, les plans et le son. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // la Sorbonne
  ["SOR-01", 2, 0], ["SOR-02", 2, 7], ["SOR-03", 2, 11],
  // la mansarde
  ["MAN-01", 2, 14], ["MAN-02", 2, 20], ["MAN-03", 2, 31], ["MAN-04", 2, 37], ["MAN-05", 2, 40], ["MAN-06", 2, 42], ["MAN-07", 2, 44],
  // les diplômes
  ["DIP-01", 2, 47], ["DIP-02", 2, 55], ["DIP-03", 2, 62],
  // Pierre
  ["PIE-01", 2, 63], ["PIE-02", 2, 73], ["PIE-03", 2, 80], ["PIE-04", 2, 87], ["PIE-05", 2, 91], ["PIE-06", 2, 93],
  // mariage, Irène
  ["MAR-01", 2, 97], ["MAR-02", 2, 101], ["IRE-01", 2, 104], ["IRE-02", 2, 110],
  // les rayons
  ["RAY-01", 2, 116], ["RAY-02", 2, 123], ["RAY-03", 2, 129],
  // les mesures
  ["MES-01", 2, 136], ["MES-02", 2, 145], ["MES-03", 2, 152], ["MES-04", 2, 161],
  // l'atome
  ["ATO-01", 2, 169], ["ATO-02", 2, 177], ["ATO-03", 2, 184], ["ATO-04", 2, 188],
  // le mot
  ["MOT-01", 2, 190], ["MOT-02", 2, 202], ["MOT-03", 2, 204],
  // l'aide de Pierre
  ["AID-01", 2, 210], ["AID-02", 2, 223], ["AID-03", 2, 230],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin d'un plan (le tout dernier s'arrête au chapitre 3). */
export const fin = (d: Donnees, s: Seg): number => (s === "AID-03" ? t(d, 3, 0) - 0.06 : H.bornes(d, s)[1]);
export type Decor = "cour" | "mansarde" | "aimants" | "rue" | "jardin" | "chambre" | "cabinet" | "labo" | "caillou" | "atome";
const OU: Record<string, Decor> = { SOR: "cour", MAN: "mansarde", PIE: "aimants", MAR: "jardin", IRE: "chambre", RAY: "cabinet", MES: "labo", MOT: "labo", AID: "labo" };
/** Décor de chaque plan. */
export const decorDe = (s: Seg): Decor => (s === "DIP-01" ? "cour" : s === "DIP-02" || s === "DIP-03" || s === "PIE-02" ? "mansarde" : s === "PIE-06" ? "rue" : s === "ATO-01" ? "labo" : s === "ATO-02" ? "caillou" : s === "ATO-03" || s === "ATO-04" ? "atome" : OU[s.slice(0, 3)]);

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const m = (k: number) => t(d, 2, k), D = (s: Seg) => deb(d, s);
  return {
    raye: m(11) + 0.3, ecritE: m(13) - 0.1,
    piece: m(17) - 0.05, mord: m(23), boit: m(28), frissons: [m(33), m(35)], allume: m(37) + 0.22,
    bosse: [D("MAN-05"), D("MAN-06"), D("MAN-07")],
    deroule: m(50) + 0.05, chapeaux: m(54), clou: m(58) + 0.1, clin: m(62) + 0.34,
    aimantBas: m(69) + 0.1, aimant: m(72), bouilloire: m(78) - 0.12, presente: m(84), pierre: m(89) - 0.1, clac: m(91) + 0.26, mainRetire: m(92) + 0.2,
    signe: m(98) + 0.2, petales: m(103) - 0.12, irene: m(111) - 0.05, retiens: m(112),
    pose: m(119) + 0.3, bizarre: m(127), tache: m(130), seul: m(134),
    dingue: m(141), mesure: [m(146), m(148), m(150)] as const, ecrase: m(153) + 0.12, chauffe: m(157) + 0.1, mouille: m(160) - 0.05, tape: m(165) - 0.1,
    idee: m(175), dedans: m(177), craque: m(177) + 0.42, atome: m(185), enorme: m(189),
    trouve: m(200), ecrit0: D("MOT-02") + 0.04, ecrit1: m(203) + 0.62, sien: m(207), etiquette: m(209) - 0.1,
    voit: m(214), ferme: m(224) + 0.25, pousse: m(229) - 0.3, assoit: m(232), elle: m(234),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);

// ------------------------------------------------------------------ Le mot au tableau : une case par lettre (le I est plus étroit), la craie sait où elle est
export const MOT = "RADIOACTIVITÉ".split("");
const POIDS = MOT.map((l) => (l === "I" ? 0.56 : 1)), TOTAL = POIDS.reduce((a, b) => a + b, 0);
/** Centre de la lettre `i` sur la largeur du mot, 0..1. */
export const lettreU = (i: number): number => (POIDS.slice(0, i).reduce((a, b) => a + b, 0) + POIDS[i] / 2) / TOTAL;
/** Lettres déjà écrites (nombre réel : la partie décimale = lettre en cours). */
export const lettres = (d: Donnees, T: number): number => { const k = K(d); return Math.min(13, Math.max(0, (13 * (T - k.ecrit0)) / (k.ecrit1 - k.ecrit0))); };
