/**
 * MARIE CURIE — boîte à outils commune aux six lieux : la même Marie à tous les âges, sa famille, les savants de l'époque, la JUPE LONGUE, et les deux
 * fils rouges du film : le TUBE qui luit (vert-bleu, toujours la même lumière) et le NOM (une étiquette où l'on écrit, ou pas, « Marie Curie »).
 * Personnages en blocs stylisés, aucune ressemblance recherchée. Échelle : adulte 1 (≈ 2,9 u), 11 ans 0,72. PUR (aucun DOM, sauf textures dans toile.ts).
 */
import { acteur, personnage, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";

export { acteur, personnage };
export type { ActeurM, Face };
/** La couleur du radium, partout dans le film : la seule lumière verte. */
export const LUEUR = "#7CFFC8", LUEUR2 = "#3FE0B0";

// ------------------------------------------------------------------ Marie à tous les âges (robes sombres et simples, chignon bouclé châtain-blond)
const PEAU = "#F2D2B4", IRIS = "#6E8290", POIL = "#A67C46";
const m = { peau: PEAU, iris: IRIS, poil: POIL } as const;
/** `jupe` n'est PAS utilisé ici : la jupe longue est ajoutée par `femme()`. */
export const MARIE = {
  /** 11 ans : robe d'écolière bleu nuit, col blanc, tresses */ enfant: { ...m, coupe: "tresses", tenue: "chemise", haut: "#2F3F66", bas: "#2F3F66", pied: "#2A2422", c2: "#F6F2E8", c3: "#8A2A3A" } as Style,
  /** 17-23 ans, Varsovie : robe gris-bleu */ jeune: { ...m, coupe: "chignon", tenue: "chemise", haut: "#56708A", bas: "#4A5F78", pied: "#3A2A20", c2: "#EFE8DA", c3: "#3A4A5E" } as Style,
  /** départ et Paris : manteau brun */ manteau: { ...m, coupe: "chignon", tenue: "manteau", haut: "#7A5638", bas: "#4A3A34", pied: "#2A201A", c2: "#D8C6A6", c3: "#4A3424" } as Style,
  /** étudiante à la Sorbonne, 24-28 ans : robe prune, col clair */ etudiante: { ...m, coupe: "chignon", tenue: "chemise", haut: "#6A3F5E", bas: "#5A3550", pied: "#2A201A", c2: "#F2EADC", c3: "#3E2438" } as Style,
  /** mariage, 1895 : simple robe bleu sombre, petit bouquet (aucune robe blanche) */ mariage: { ...m, coupe: "chignon", tenue: "chemise", haut: "#28406E", bas: "#28406E", pied: "#1E1A1C", c2: "#DCE6F2", c3: "#EFE6D4" } as Style,
  /** au labo : robe noire et grand tablier de toile tachée */ labo: { ...m, coupe: "chignon", tenue: "tablier", haut: "#33333C", bas: "#2A2A32", pied: "#221C1A", c2: "#C9BD9E", c3: "#22222A" } as Style,
  /** 1903-1911, la robe noire toute simple */ noire: { ...m, coupe: "chignon", tenue: "chemise", haut: "#26262E", bas: "#22222A", pied: "#16161A", c2: "#4A4A56", c3: "#15151A" } as Style,
  /** 1914-1918 : manteau de route kaki, chapeau */ route: { ...m, poil: "#9A7E58", coupe: "chignon", tenue: "manteau", haut: "#6A6648", bas: "#4A4636", pied: "#2A2218", c2: "#D8CFAE", c3: "#4A4630", acc: ["chapeau"] } as Style,
  /** après 1920 : cheveux gris, lunettes, robe noire */ age: { ...m, poil: "#B8B2A8", coupe: "chignon", tenue: "chemise", haut: "#2C2C36", bas: "#26262E", pied: "#16161A", c2: "#5A5A66", c3: "#6A6660", acc: ["lunettes"] } as Style,
  /** après 1920, au labo : blouse grise (la poche aux tubes) */ blouse: { ...m, poil: "#B8B2A8", coupe: "chignon", tenue: "blouse", haut: "#A9ACB2", bas: "#2A2A32", pied: "#16161A", c2: "#D8DADE", c3: "#6A6660" } as Style,
};
export const ECH = { bebe: 0.34, enfant: 0.72, jeune: 0.95, adulte: 1 };
export const GENS = {
  /** sa sœur Bronia : un peu plus grande, cheveux plus foncés, robe verte */ bronia: { peau: "#EFCBA8", iris: "#5A4634", poil: "#6E4A2C", coupe: "chignon", tenue: "chemise", haut: "#4E7256", bas: "#42604A", pied: "#2E241C", c2: "#EFE8DA", c3: "#2E4634" } as Style,
  papa: { peau: "#EBC29C", iris: "#5E6E7A", poil: "#6A5A48", coupe: "court", tenue: "costume", haut: "#4A4640", bas: "#3E3A36", pied: "#231C18", c2: "#FFFFFF", c3: "#5A2A2A", acc: ["noeud", "lunettes"] } as Style,
  maman: { peau: "#F4D6BC", iris: "#6E8290", poil: "#8A6236", coupe: "chignon", tenue: "chemise", haut: "#8A5A62", bas: "#7A4E56", pied: "#2E241C", c2: "#F6EFE2", c3: "#5E3A42" } as Style,
  /** Pierre : barbe à dessiner avec `barbe()`, cheveux en brosse, costume brun un peu fripé */ pierre: { peau: "#EFC8A4", iris: "#5A6A72", poil: "#5E4630", coupe: "degrade", tenue: "costume", haut: "#6A5640", bas: "#564634", pied: "#2A201A", c2: "#FFFFFF", c3: "#3A2E24", acc: ["noeud"] } as Style,
  /** Pierre au hangar : gilet et tablier */ pierreLabo: { peau: "#EFC8A4", iris: "#5A6A72", poil: "#5E4630", coupe: "degrade", tenue: "tablier", haut: "#E8E0D0", bas: "#564634", pied: "#2A201A", c2: "#A89A7C" } as Style,
  becquerel: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#8E8478", coupe: "degrade", tenue: "costume", haut: "#2E3A4E", bas: "#2A3444", pied: "#1A1A1E", c2: "#FFFFFF", c3: "#6A1E2A", acc: ["cravate"] } as Style,
  mittag: { peau: "#F0C8A6", iris: "#4A6A8A", poil: "#B89A62", coupe: "court", tenue: "costume", haut: "#3E4E3A", bas: "#364432", pied: "#231C18", c2: "#FFFFFF", c3: "#C8A040", acc: ["noeud"] } as Style,
  ostwald: { peau: "#F0C6A2", iris: "#5A7A8A", poil: "#C2803E", coupe: "court", tenue: "manteau", haut: "#3A3A44", bas: "#2E2E36", pied: "#1A1A1E", c2: "#D8D0C0", c3: "#2A2A32", acc: ["chapeau"] } as Style,
  /** Einstein à 32 ans : cheveux noirs ébouriffés, moustache, costume clair */ einstein: { peau: "#EBC29C", iris: "#4A3626", poil: "#2A2420", coupe: "petard", tenue: "costume", haut: "#8A7A62", bas: "#7A6C56", pied: "#2A201A", c2: "#FFFFFF", c3: "#3A2E24", acc: ["cravate"] } as Style,
  /** savant quelconque : varier poil, haut, barbe */ savant: { peau: "#EBC09A", iris: "#4A4A52", poil: "#6A6058", coupe: "court", tenue: "costume", haut: "#2E2E36", bas: "#2A2A32", pied: "#16161A", c2: "#FFFFFF", c3: "#3A3A44", acc: ["noeud"] } as Style,
  /** Irène à 17-18 ans, 1914-1918 */ irene: { peau: "#F2D0B0", iris: "#6E7E6A", poil: "#7E5A34", coupe: "carre", tenue: "manteau", haut: "#7A7454", bas: "#4A4636", pied: "#2A2218", c2: "#D8CFAE", c3: "#4A4630" } as Style,
  /** Irène à 38 ans, 1935 */ ireneNobel: { peau: "#F2D0B0", iris: "#6E7E6A", poil: "#6E5030", coupe: "carre", tenue: "chemise", haut: "#2A3A5E", bas: "#2A3A5E", pied: "#16161A", c2: "#E8E0D0" } as Style,
  frederic: { peau: "#EBC29C", iris: "#4A3626", poil: "#2E241E", coupe: "degrade", tenue: "costume", haut: "#1E1E26", bas: "#1E1E26", pied: "#121216", c2: "#FFFFFF", c3: "#F2EEE4", acc: ["noeud"] } as Style,
};
/** Costumes d'époque pour les figurants, à piocher avec `alea`. */
export const FOULE = { haut: ["#3A3A44", "#4E4438", "#2E3A4E", "#5A3A36", "#44503E", "#6A5A48", "#54466A"], poil: ["#2A2420", "#5E4630", "#8E8478", "#C2803E", "#3A2E24", "#B8B2A8"], peau: ["#F2D2B4", "#EBC09A", "#E2B08A", "#F4D6BC"] };

type Sq = ReturnType<typeof squelette>;
/**
 * Jupe longue de l'époque, jusqu'aux chevilles : trois volants qui suivent la marche. À passer dans `plus` de l'acteur, ou utiliser `femme()`.
 * `assise` = true quand le personnage est assis (le tissu couvre les cuisses et retombe devant les genoux).
 */
export function jupeLongue(L: ListeO, sq: Sq, T: number, c: string, assise = false, bord = "#00000000"): void {
  const N = sq.bassin, a = pt(sq.genouG, [0, 0, 0]), b = pt(sq.genouD, [0, 0, 0]);
  if (assise) {
    bx(L, [0, -0.03, 0.27], [1.04, 0.44, 0.78], c, "tissu", undefined, N, undefined, false);
    bx(L, [0, -0.42, 0.58], [1.06, 0.8, 0.3], c, "tissu", [0.04, 0, 0], N, undefined, false);
    return;
  }
  const pas = Math.min(0.5, Math.hypot(a[0] - b[0], a[2] - b[2]) * 0.5), v = 0.02 * Math.sin(T * 2.1 + a[0]);
  const R: Array<[number, number, number, number]> = [[-0.12, 0.34, 1.0, 0.62], [-0.42, 0.34, 1.12, 0.78 + pas * 0.3], [-0.72, 0.34, 1.24, 0.92 + pas * 0.7]];
  R.forEach(([y, h, l, p], i) => bx(L, [0, y, v * i], [l, h, p], c, "tissu", [v * i, 0, 0], N, undefined, false));
  if (!bord.endsWith("00")) bx(L, [0, -0.87, v * 2], [1.26, 0.05, 0.94 + pas * 0.7], bord, "tissu", [v * 2, 0, 0], N, undefined, false);
}
/** Un personnage en jupe longue (Marie, Bronia, maman, passantes) : même signature qu'`acteur`, plus `assise`. */
export function femme(id: string, p: V3, ry: number, ech: number, pose: Pose, style: Style, face: Face, o: Partial<ActeurM> & { rx?: number; assise?: boolean; bord?: string } = {}): ActeurM {
  const { assise, bord, plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, style, face, { ...r, plus: (L, sq, T) => { jupeLongue(L, sq as Sq, T, style.bas, assise, bord); plus?.(L, sq, T); } });
}
/** Barbe et moustache en blocs, à appeler dans `plus` (Pierre : barbe courte ; savants : longue ; Einstein : `moustache` seule). La bouche reste visible. */
export function barbe(L: ListeO, sq: Sq, c: string, genre: "courte" | "longue" | "moustache" = "courte"): void {
  const H = sq.tete, B = (p: V3, s: V3, r?: V3) => bx(L, p, s, c, "mat", r, H, undefined, false);
  for (const s of [-1, 1]) B([s * 0.1, 0.245, 0.425], [0.19, 0.06, 0.05], [0, 0, -s * 0.2]);
  if (genre === "moustache") return;
  for (const s of [-1, 1]) B([s * 0.385, 0.2, 0.2], [0.07, 0.42, 0.44]);
  B([0, 0.035, 0.39], [0.76, 0.13, 0.1]); B([0, 0.0, 0.2], [0.78, 0.09, 0.44]);
  if (genre === "longue") { B([0, -0.12, 0.38], [0.6, 0.3, 0.12], [0.1, 0, 0]); B([0, -0.28, 0.4], [0.36, 0.2, 0.1], [0.15, 0, 0]); }
}

// ------------------------------------------------------------------ Le radium : la même petite lumière du début à la fin
/** Tube de verre bouché, une pincée de poudre qui luit au fond. `M` = repère du milieu du tube (axe y). `on` 0..1. Ajouter la lampe avec `lampeRadium`. */
export function tubeRadium(L: ListeO, M: M4, T: number, on = 1, e = 1): V3 {
  const r = 1 + 0.06 * Math.sin(T * 2.3) + 0.03 * Math.sin(T * 5.1);
  cy(L, [0, 0, 0], [0.12 * e, 0.5 * e, 0.12 * e], "#D8F4EE", "verre", undefined, M, undefined, false);
  sp(L, [0, -0.25 * e, 0], [0.12 * e, 0.1 * e, 0.12 * e], "#D8F4EE", "verre", undefined, M);
  cy(L, [0, 0.28 * e, 0], [0.11 * e, 0.1 * e, 0.11 * e], "#8A5E36", "bois", undefined, M, undefined, false);
  cy(L, [0, -0.17 * e, 0], [0.085 * e, 0.16 * e, 0.085 * e], on > 0.05 ? LUEUR : "#E8E6DA", on > 0.05 ? "lum" : "mat", undefined, M, on > 0.05 ? 1.5 * on * r : undefined, false);
  return pt(M, [0, -0.17 * e, 0]);
}
/** Lampe à ajouter dans `lumiere` pour que le tube éclaire vraiment les visages (peu, joliment). */
export const lampeRadium = (p: V3, T: number, k = 1): { p: V3; c: string; i: number; dd: number } => ({ p, c: LUEUR, i: 2.2 * k * (1 + 0.06 * Math.sin(T * 2.3)), dd: 6 });
/** Petites étincelles vertes qui montent doucement autour d'un point (effets). */
export function poudre(L: ListeO, T: number, p: V3, n = 14, r = 0.5, k = 1): void {
  for (let i = 0; i < n; i++) {
    const u = (T * (0.12 + 0.1 * alea(i * 3)) + alea(i)) % 1, a = alea(i * 7) * 2 * PI + T * 0.3, e = 0.026 * Math.sin(u * PI) * k;
    if (e > 0.003) sp(L, [p[0] + Math.cos(a) * r * (0.3 + 0.7 * u), p[1] + u * r * 1.6, p[2] + Math.sin(a) * r * (0.3 + 0.7 * u)], [e, e, e], LUEUR, "lum", undefined, null, 1.6);
  }
}
/** Médaille d'or, sans effigie ni inscription (un simple cercle et une étoile à branches). `M` = centre, face vers +z. */
export function medailleOr(L: ListeO, M: M4, e = 1): void {
  cy(L, [0, 0, 0], [0.8 * e, 0.08 * e, 0.8 * e], "#E8B23A", "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0, 0.03 * e], [0.66 * e, 0.06 * e, 0.66 * e], "#FFD870", "metal", [PI / 2, 0, 0], M, undefined, false);
  // Couronne de laurier : deux branches de feuilles qui montent de chaque côté, nouées en bas.
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = -PI / 2 + s * (0.3 + i * 0.42), r = 0.235 * e; bx(L, [Math.cos(u) * r, Math.sin(u) * r, 0.07 * e], [0.13 * e, 0.055 * e, 0.03 * e], "#FFF0B8", "metal", [0, 0, u + PI / 2 + s * 0.45], M, undefined, false); }
  bx(L, [0, -0.235 * e, 0.075 * e], [0.07 * e, 0.07 * e, 0.03 * e], "#FFF0B8", "metal", [0, 0, PI / 4], M, undefined, false);
}
/** Cahier de laboratoire à couverture noire. `ouvert` 0..1. `M` = centre du dos, posé à plat (y = épaisseur). */
export function cahier(L: ListeO, M: M4, ouvert = 0, e = 1, c = "#2A2A30"): void {
  const a = PI * ouvert;
  bx(L, [0.34 * e, 0.03 * e, 0], [0.68 * e, 0.05 * e, 0.92 * e], c, "cuir", undefined, M, undefined, false); bx(L, [0.33 * e, 0.075 * e, 0], [0.62 * e, 0.05 * e, 0.86 * e], "#F2E8CE", "papier", undefined, M, undefined, false);
  const N = tr(M, [0, 0.1 * e, 0], [0, 0, a]);
  bx(L, [0.34 * e, 0.012 * e, 0], [0.68 * e, 0.03 * e, 0.92 * e], c, "cuir", undefined, N, undefined, false); if (ouvert > 0.05) bx(L, [0.33 * e, -0.02 * e, 0], [0.62 * e, 0.035 * e, 0.86 * e], "#F2E8CE", "papier", undefined, N, undefined, false);
}
/** Chaudron de fonte sur son trépied, plein de minerai brun ; la surface tourne. `p` = sol sous le chaudron. Renvoie le centre de la surface. */
export function chaudron(L: ListeO, p: V3, T: number, r = 0.75, feu = 1): V3 {
  const y = p[1] + 0.95;
  for (let i = 0; i < 10; i++) { const a = (i * 2 * PI) / 10; bx(L, [p[0] + Math.cos(a) * r * 0.9, y - 0.28, p[2] + Math.sin(a) * r * 0.9], [0.14, 0.66, 0.62 * r], "#2C2A2C", "metal", [0, -a, 0], null, undefined, false); }
  cy(L, [p[0], y - 0.55, p[2]], [r * 1.7, 0.16, r * 1.7], "#242224", "metal", undefined, null, undefined, "chaudron"); cy(L, [p[0], y - 0.02, p[2]], [r * 1.72, 0.06, r * 1.72], "#4A3A2A", "pierre", undefined, null, undefined, false);
  for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3; tube(L, [p[0] + Math.cos(a) * r * 0.7, y - 0.55, p[2] + Math.sin(a) * r * 0.7], [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r], 0.08, "#242224", "metal"); }
  for (let i = 0; i < 9; i++) { const u = (T * (0.7 + 0.5 * alea(i)) + alea(i * 3)) % 1, a = i * 2.4 + T * 0.8, e = 0.16 * Math.sin(u * PI); sp(L, [p[0] + Math.cos(a) * r * 0.6 * alea(i * 5), y + 0.01, p[2] + Math.sin(a) * r * 0.6 * alea(i * 5)], [e, e * 0.7, e], "#6A5238", "lisse"); }
  if (feu > 0.05) for (let i = 0; i < 8; i++) { const u = (T * 1.6 + alea(i)) % 1, a = i * 2.1, e = 0.2 * (1 - u) * feu; sp(L, [p[0] + Math.cos(a) * r * 0.45, p[1] + 0.06 + u * 0.34, p[2] + Math.sin(a) * r * 0.45], [e, e * 1.6, e], i % 2 ? "#FF9A3A" : "#FFD060", "lum", undefined, null, 1.4); }
  return [p[0], y + 0.02, p[2]];
}
/** Un caillou de pechblende (noir, éclats). */
export function pechblende(L: ListeO, p: V3, e = 0.4, g = 0): void {
  for (let i = 0; i < 4; i++) bx(L, [p[0] + (alea(g + i) - 0.5) * e * 0.5, p[1] + e * (0.3 + 0.16 * (i % 2)), p[2] + (alea(g + i * 3) - 0.5) * e * 0.5], [e * 0.7, e * 0.6, e * 0.7], i % 2 ? "#3A3834" : "#2A2826", "pierre", [alea(i + g), alea(i * 5 + g) * 3, alea(i * 7 + g)], null, undefined, false);
}
/** Point du monde d'une partie du corps (viser la caméra, poser un effet). */
export const point = (a: ActeurM, ou: "tete" | "mainG" | "mainD" | "torse"): V3 => (ou === "tete" ? pt(a.sq.tete, [0, 0.4, 0]) : ou === "torse" ? pt(a.sq.torse, [0, 0.55, 0]) : pt(ou === "mainG" ? a.sq.coudeG : a.sq.coudeD, [0, -0.45, 0.02]));
