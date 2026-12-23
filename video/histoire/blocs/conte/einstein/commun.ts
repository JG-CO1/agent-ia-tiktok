/**
 * ALBERT EINSTEIN — boîte à outils commune aux six lieux : le même Albert à tous les âges, ses proches, et les deux fils rouges du film :
 * la BOUSSOLE (la même, du cadeau de papa à la dernière image) et le RAYON DE LUMIÈRE (or très pâle, toujours pareil).
 * Personnages en blocs stylisés, aucune ressemblance recherchée. Échelle : adulte 1 (≈ 2,9 u), 5 ans 0,58, 16 ans 0,9. PUR (textures : toile.ts).
 */
import { acteur, F, personnage, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { barbe, femme, jupeLongue, point } from "../curie/commun";
import { texCadran, texHorloge } from "./toile";

export { acteur, F, personnage, barbe, femme, jupeLongue, point };
export type { ActeurM, Face };
/** Couleur de SA lumière, partout dans le film : or très pâle, cœur blanc. */
export const RAYON = "#FFE9A8", RAYON2 = "#FFC95A";

// ------------------------------------------------------------------ Albert à tous les âges
const m = { peau: "#EFC8A4", iris: "#5A3E28", poil: "#2E2420" } as const;
export const ALBERT = {
  /** 2 à 6 ans : tablier de petit garçon bleu, col blanc */ petit: { ...m, coupe: "meche", tenue: "chemise", haut: "#4E78B0", bas: "#3A4E78", pied: "#3A2A20", c2: "#FFFFFF", c3: "#C8463C" } as Style,
  /** 10 à 15 ans : veste d'écolier brune */ ecolier: { ...m, coupe: "meche", tenue: "veste", haut: "#7A5A3A", bas: "#4A3E38", pied: "#2A201A", c2: "#F2EADC", c3: "#3A2E24" } as Style,
  /** 16 à 21 ans : costume gris un peu grand, pas de moustache */ jeune: { ...m, coupe: "petard", tenue: "costume", haut: "#6E7078", bas: "#5A5C64", pied: "#2A201A", c2: "#FFFFFF", c3: "#3A3A44", acc: ["noeud"] } as Style,
  /** 23 à 36 ans, Berne puis Berlin : costume à carreaux brun, moustache */ bureau: { ...m, coupe: "petard", tenue: "costume", haut: "#8A6E4A", bas: "#6A563E", pied: "#2A201A", c2: "#FFFFFF", c3: "#4A2E24", acc: ["cravate"] } as Style,
  /** 40 à 50 ans, la star : manteau sombre, tempes grises */ star: { ...m, poil: "#5E564E", coupe: "petard", tenue: "manteau", haut: "#3E3A40", bas: "#2E2C32", pied: "#1A1A1E", c2: "#E8E0D0", c3: "#2A2830" } as Style,
  /** en costume, 40 à 54 ans */ quarante: { ...m, poil: "#6A625A", coupe: "petard", tenue: "costume", haut: "#3A4458", bas: "#323A4A", pied: "#1A1A1E", c2: "#FFFFFF", c3: "#6A2A2E", acc: ["cravate"] } as Style,
  /** 54 ans et après, Princeton : grand pull gris-bleu, cheveux blancs en pétard */ papy: { ...m, poil: "#F2EEE6", coupe: "petard", tenue: "pull", haut: "#8E9AA8", bas: "#5E564C", pied: "#6A4A30", c2: "#A8B4C0", c3: "#6E7A88" } as Style,
  /** 72 ans, sortie de fête : manteau à col */ fete: { ...m, poil: "#F6F2EA", coupe: "petard", tenue: "manteau", haut: "#5A5048", bas: "#3E3832", pied: "#2A201A", c2: "#D8CCB4", c3: "#4A4038" } as Style,
  /** au lit, 1955 */ pyjama: { ...m, poil: "#F6F2EA", coupe: "petard", tenue: "pyjama", haut: "#B8C8DC", bas: "#B8C8DC", pied: "#EFC8A4", c2: "#8AA0BC" } as Style,
};
export const ECH = { bebe: 0.34, deux: 0.44, cinq: 0.58, dix: 0.72, seize: 0.92, adulte: 1 };
export const GENS = {
  papa: { peau: "#EBC29C", iris: "#4A3626", poil: "#4A3A2C", coupe: "court", tenue: "costume", haut: "#4E5A48", bas: "#3E4A3A", pied: "#231C18", c2: "#FFFFFF", c3: "#8A6A2A", acc: ["noeud"] } as Style,
  /** à dessiner avec `femme()` */ maman: { peau: "#F2D0B0", iris: "#5A3E28", poil: "#3A2A20", coupe: "chignon", tenue: "chemise", haut: "#8A3E4A", bas: "#7A3440", pied: "#2E241C", c2: "#F6EFE2", c3: "#5E2A34" } as Style,
  /** `femme()` */ maja: { peau: "#F2D0B0", iris: "#5A3E28", poil: "#4A3424", coupe: "tresses", tenue: "chemise", haut: "#D8A0A8", bas: "#C88A94", pied: "#5A3A2A", c2: "#FFFFFF", c3: "#C8463C" } as Style,
  /** la dame qui travaille à la maison, `femme()` */ bonne: { peau: "#F0C8A6", iris: "#4A6A8A", poil: "#B08A50", coupe: "chignon", tenue: "tablier", haut: "#3E4E6A", bas: "#36445E", pied: "#1E1A18", c2: "#FFFFFF" } as Style,
  docteur: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#A8A098", coupe: "couronne", tenue: "costume", haut: "#2E2E36", bas: "#2A2A32", pied: "#16161A", c2: "#FFFFFF", c3: "#3A3A44", acc: ["lunettes"] } as Style,
  oncle: { peau: "#EBC29C", iris: "#4A3626", poil: "#6A4A2C", coupe: "court", tenue: "tablier", haut: "#D8C8A8", bas: "#5A4A3A", pied: "#2A201A", c2: "#7A5A3A" } as Style,
  /** l'étudiant qui apporte les livres */ etudiant: { peau: "#F2D0B0", iris: "#4E7256", poil: "#8A5A2E", coupe: "meche", tenue: "manteau", haut: "#4A5A7A", bas: "#3A3A44", pied: "#2A201A", c2: "#D8D0C0", c3: "#2E3A52", acc: ["lunettes"] } as Style,
  prof: { peau: "#EBC09A", iris: "#4A4A52", poil: "#7A7268", coupe: "degrade", tenue: "costume", haut: "#26262E", bas: "#22222A", pied: "#121216", c2: "#FFFFFF", c3: "#5A1E22", acc: ["lunettes", "noeud"] } as Style,
  /** Mileva, étudiante en physique, `femme()` */ mileva: { peau: "#EBC29C", iris: "#3A2A1E", poil: "#241C1A", coupe: "chignon", tenue: "chemise", haut: "#3E5A6E", bas: "#33495A", pied: "#1E1A18", c2: "#F2EADC", c3: "#24343E" } as Style,
  /** l'ami Leo Szilard : rond, joues roses, manteau bleu, chapeau */ szilard: { peau: "#F2C8A4", iris: "#3A2A1E", poil: "#2A221E", coupe: "court", tenue: "manteau", haut: "#33507A", bas: "#2A3A56", pied: "#1A1A1E", c2: "#D8D0C0", c3: "#22365A", acc: ["chapeau"], carrure: 1.12 } as Style,
  /** l'astronome Edwin Hubble */ hubble: { peau: "#F0C8A6", iris: "#4A6A8A", poil: "#7A6A58", coupe: "degrade", tenue: "costume", haut: "#7A6E58", bas: "#6A5E4A", pied: "#2A201A", c2: "#FFFFFF", c3: "#2E4A3A", acc: ["cravate"] } as Style,
  astronome: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#8A7A5A", coupe: "court", tenue: "veste", haut: "#C8B48A", bas: "#A8946A", pied: "#4A3424", c2: "#FFFFFF", c3: "#8A744A", acc: ["chapeau"] } as Style,
  savant: { peau: "#EBC09A", iris: "#4A4A52", poil: "#6A6058", coupe: "court", tenue: "costume", haut: "#2E2E36", bas: "#2A2A32", pied: "#16161A", c2: "#FFFFFF", c3: "#3A3A44", acc: ["noeud"] } as Style,
  photographe: { peau: "#E8BC94", iris: "#4A3626", poil: "#3A2A20", coupe: "court", tenue: "manteau", haut: "#5E5A52", bas: "#3A3832", pied: "#1A1A1E", c2: "#D8D0C0", c3: "#46423C", acc: ["chapeau"] } as Style,
  /** infirmière de 1955, `femme()` */ infirmiere: { peau: "#F2D2B4", iris: "#5A7A8A", poil: "#8A5A34", coupe: "chignon", tenue: "blouse", haut: "#F2F4F6", bas: "#DCE2E8", pied: "#E8E8EC", c2: "#FFFFFF", c3: "#8AA0B4" } as Style,
};
/** Costumes d'époque pour les figurants, à piocher avec `alea`. */
export { FOULE } from "../curie/commun";

/** Albert : `acteur()`, plus sa moustache dès 23 ans (automatique : styles bureau, star, quarante, papy, fete, pyjama). `yeux`/`bouche` restent lisibles. */
const AVEC = new Set<Style>([ALBERT.bureau, ALBERT.star, ALBERT.quarante, ALBERT.papy, ALBERT.fete, ALBERT.pyjama]);
export function albert(id: string, p: V3, ry: number, ech: number, pose: Pose, style: Style, face: Face, o: Partial<ActeurM> & { rx?: number } = {}): ActeurM {
  if (!AVEC.has(style)) return acteur(id, p, ry, ech, pose, style, face, o);
  const { plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, style, face, { ...r, plus: (L, sq, T) => { barbe(L, sq as never, style.poil, "moustache"); plus?.(L, sq, T); } });
}
/** Tirer la langue : petit bloc rose qui sort de la bouche, `k` 0..1. À appeler dans `plus` (bouche « o » ou grande ouverte). */
export function langue(L: ListeO, sq: { tete: M4 }, k = 1): void {
  if (k < 0.02) return;
  const H = tr(sq.tete, [0, 0.15, 0.41], [0.5, 0, 0.06]);
  bx(L, [0, -0.09 * k, 0.03], [0.17, 0.2 * k, 0.06], "#E8697A", "lisse", undefined, H, undefined, false); sp(L, [0, -0.19 * k, 0.03], [0.17, 0.12 * k, 0.06], "#E8697A", "lisse", undefined, H); bx(L, [0, -0.09 * k, 0.064], [0.02, 0.15 * k, 0.008], "#C84A5E", "mat", undefined, H, undefined, false);
}

// ------------------------------------------------------------------ Fil rouge n°1 : LA BOUSSOLE
/** Oscillation d'aiguille qui se cale sur `cap` après une secousse à t0 (radians). */
export const aiguille = (T: number, t0: number, cap: number, d = 2.4): number => cap + (T < t0 ? 0 : d * Math.exp(-(T - t0) / 0.9) * Math.cos((T - t0) * 7)) + 0.03 * Math.sin(T * 2.6);
/**
 * La boussole de laiton, toujours la même. `M` = centre du boîtier, cadran vers +y (repère local). `a` = angle de l'aiguille DANS le repère du boîtier :
 * pour qu'elle garde le nord quand on tourne la boîte de `r`, passer `a = nord - r`. `ouvert` 0..1 = couvercle. `e` = 1 ≈ 0,6 u de diamètre.
 */
export function boussole(L: ListeO, M: M4, a: number, e = 1, ouvert = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e);
  cy(L, [0, -0.03, 0], [0.6, 0.12, 0.6], "#B8842E", "metal", undefined, N, undefined, false); cy(L, [0, 0.035, 0], [0.62, 0.03, 0.62], "#E8B84A", "metal", undefined, N, undefined, false);
  cy(L, [0, 0.036, 0], [0.55, 0.032, 0.55], "#FBF4E0", "papier", undefined, N, undefined, false); // fond rond : le papier carré du cadran s'y perd
  pq(L, [0, 0.054, 0], [0.4, 0.4], texCadran(), { r: [-PI / 2, 0, 0], M: N });
  for (let i = 0; i < 24; i++) { const u = (i * PI) / 12; bx(L, [Math.sin(u) * 0.285, 0.06, Math.cos(u) * 0.285], [0.078, 0.05, 0.035], "#F2CC6A", "metal", [0, u, 0], N, undefined, false); }
  const A = tr(N, [0, 0.085, 0], [0, -a, 0]);
  for (const s of [-1, 1]) { bx(L, [0, 0, s * 0.1], [0.045, 0.016, 0.2], s < 0 ? "#D83A34" : "#3A4048", "lisse", undefined, A, s < 0 ? 0.5 : undefined, false); bx(L, [0, 0, s * 0.2], [0.032, 0.016, 0.032], s < 0 ? "#D83A34" : "#3A4048", "lisse", [0, PI / 4, 0], A, undefined, false); }
  sp(L, [0, 0.012, 0], [0.06, 0.04, 0.06], "#F2CC6A", "metal", undefined, A);
  if (ouvert > 0.01) { const C = tr(N, [0, 0.05, -0.31], [-PI * 0.62 * ouvert, 0, 0]); cy(L, [0, 0.02, 0.31], [0.6, 0.05, 0.6], "#C8923A", "metal", undefined, C, undefined, false); }
  else cy(L, [0, 0.1, 0], [0.6, 0.05, 0.6], "#C8923A", "metal", undefined, N, undefined, false);
  tube(L, pt(N, [0, 0, 0.3]), pt(N, [0, 0.0, 0.38]), 0.05 * e, "#E8B84A", "metal");
}

// ------------------------------------------------------------------ Fil rouge n°2 : LE RAYON DE LUMIÈRE
/**
 * Le rayon : cœur blanc, gaine d'or, petites vagues qui courent dessus, étincelles. De `a` vers `b` ; `k` 0..1 = part déjà parcourue (la tête avance).
 * `courbe` = points intermédiaires (lumière déviée par le Soleil). Renvoie la position de la tête. Éclairer avec `lampeRayon(tête)`.
 */
export function rayon(L: ListeO, T: number, a: V3, b: V3, k = 1, o: { ep?: number; courbe?: V3[]; vagues?: number; n?: number } = {}): V3 {
  const P = [a, ...(o.courbe ?? []), b], n = o.n ?? 28, ep = o.ep ?? 0.09;
  const en = (u: number): V3 => {
    if (P.length === 2) return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const x = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), t = x - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    return [0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t)) as V3;
  };
  const fin = borne(k), v = o.vagues ?? 0;
  let avant = en(0);
  for (let i = 1; i <= n; i++) {
    const u = (i / n) * fin, p = en(u), w = v * Math.sin(u * 40 - T * 14) * Math.min(1, (1 - u / Math.max(0.01, fin)) * 6 + 0.2);
    const q: V3 = [p[0], p[1] + w, p[2]];
    tube(L, avant, q, ep, "#FFFFFF", "lum", 1.7); tube(L, avant, q, ep * 2.1, RAYON, "verre", 0.9);
    avant = q;
  }
  const t = avant;
  sp(L, t, [ep * 3.4, ep * 3.4, ep * 3.4], "#FFFDF2", "lum", undefined, null, 1.9);
  for (let i = 0; i < 16; i++) {
    const u = (T * (0.8 + 0.5 * alea(i)) + alea(i * 3)) % 1, c = en(Math.max(0, fin - u * 0.35)), r = 0.35 * u, g = alea(i * 7) * 2 * PI, e = 0.045 * (1 - u);
    if (e > 0.004) sp(L, [c[0] + Math.cos(g) * r, c[1] + Math.sin(g) * r, c[2] + Math.sin(g * 2.3) * r], [e, e, e], i % 3 ? RAYON : "#FFFFFF", "lum", undefined, null, 1.5);
  }
  return t;
}
export const lampeRayon = (p: V3, k = 1): { p: V3; c: string; i: number; dd: number } => ({ p, c: "#FFDF98", i: 5 * k, dd: 14 });

// ------------------------------------------------------------------ L'espace tordu, les astres
export type Masse = { x: number; z: number; /** profondeur du creux */ prof: number; /** largeur du creux */ r: number };
/** Hauteur de la toile de l'espace au point (x, z). */
export const creux = (x: number, z: number, M: Masse[]): number => M.reduce((y, m) => y - m.prof / (1 + ((x - m.x) ** 2 + (z - m.z) ** 2) / (m.r * m.r)), 0);
/** La toile de l'espace : un quadrillage lumineux qui se creuse sous les masses. `c` = centre [x, y, z] ; `taille` = côté ; `n` = nombre de fils. Couleur bleu nuit doux. */
export function toileEspace(L: ListeO, c: V3, taille: number, masses: Masse[], o: { n?: number; ep?: number; couleur?: string; lum?: number } = {}): void {
  const n = o.n ?? 17, s = 26, ep = o.ep ?? 0.035, k = o.couleur ?? "#8FB4F2", lum = o.lum ?? 0.9;
  const at = (x: number, z: number): V3 => [c[0] + x, c[1] + creux(x, z, masses), c[2] + z];
  for (let i = 0; i < n; i++) {
    const u = -taille / 2 + (i * taille) / (n - 1);
    for (let j = 0; j < s; j++) { const v = -taille / 2 + (j * taille) / s, w = v + taille / s; tube(L, at(u, v), at(u, w), ep, k, "lum", lum); tube(L, at(v, u), at(w, u), ep, k, "lum", lum); }
  }
}
/** Le Soleil vu de l'espace (boule d'or qui bouillonne doucement). Éclairer à part. */
export function soleil(L: ListeO, p: V3, r: number, T: number): void {
  sp(L, p, [2 * r, 2 * r, 2 * r], "#FFD25A", "lum", undefined, null, 1.35);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 1 - (2 * (i + 0.5)) / 22, q = Math.sqrt(1 - y * y), e = r * (0.32 + 0.1 * Math.sin(T * 1.3 + i * 1.7)); sp(L, [p[0] + Math.cos(a + T * 0.1) * q * r * 0.87, p[1] + y * r * 0.87, p[2] + Math.sin(a + T * 0.1) * q * r * 0.87], [e, e, e], i % 2 ? "#FFB03A" : "#FFE28A", "lum", undefined, null, 1.3); }
}
/**
 * Éclipse vue du sol, face à la caméra. `M` = centre du disque du Soleil (plan xy local) ; `r` = rayon ; `k` = -1 (la Lune arrive) … 0 (totalité) … 1 (elle repart).
 * Couronne blanche seulement près de la totalité.
 */
export function eclipse(L: ListeO, M: M4, r: number, k: number, T: number): void {
  const tot = borne(1 - Math.abs(k) * 9);
  cy(L, [0, 0, 0], [2 * r, 0.05 * r, 2 * r], "#FFF4CC", "lum", [PI / 2, 0, 0], M, 2.2, false);
  if (tot > 0) for (let i = 0; i < 30; i++) { const a = (i * PI) / 15 + 0.04 * Math.sin(T + i), l = r * (0.5 + 0.75 * alea(i * 3) + 0.08 * Math.sin(T * 1.7 + i)) * tot; bx(L, [Math.sin(a) * (r + l / 2 - 0.05 * r), Math.cos(a) * (r + l / 2 - 0.05 * r), -0.04 * r], [0.16 * r, l, 0.02 * r], "#F4F6FF", "verre", [0, 0, -a], M, 1.2, false); }
  cy(L, [k * 2.3 * r, k * 0.5 * r, 0.08 * r], [2.04 * r, 0.05 * r, 2.04 * r], "#080A12", "mat", [PI / 2, 0, 0], M, undefined, false);
  if (tot > 0.2) sp(L, [r * 0.72, r * 0.72, 0.12 * r], [0.2 * r * tot, 0.2 * r * tot, 0.1 * r], "#FFFFFF", "lum", undefined, M, 2.4);
}
/** Champ d'étoiles fixe sur une grande sphère autour de `c` (moitié haute seulement si `sol`). */
export function etoiles(L: ListeO, T: number, c: V3, r = 60, n = 220, sol = false): void {
  for (let i = 0; i < n; i++) {
    const y = sol ? 0.06 + 0.94 * alea(i * 3) : 2 * alea(i * 3) - 1, q = Math.sqrt(1 - y * y), a = alea(i * 7) * 2 * PI, e = r * (0.0022 + 0.004 * alea(i * 11) ** 3) * (1 + 0.25 * Math.sin(T * (1 + alea(i)) * 2 + i));
    sp(L, [c[0] + Math.cos(a) * q * r, c[1] + y * r, c[2] + Math.sin(a) * q * r], [e, e, e], i % 7 === 0 ? "#FFE8B8" : i % 5 === 0 ? "#BCD4FF" : "#FFFFFF", "lum", undefined, null, 1.3);
  }
}

// ------------------------------------------------------------------ Objets récurrents
/** Horloge ronde face à +z. `h` = heure décimale (0..12). `mou` 0..1 = le cadran penche et s'étire (le temps élastique). */
export function horloge(L: ListeO, M: M4, h: number, e = 1, mou = 0, bord = "#4A3222"): void {
  const N = tr(M, [0, 0, 0], [0, 0, 0.12 * mou], [e * (1 + 0.35 * mou), e * (1 - 0.2 * mou), e]);
  cy(L, [0, 0, -0.03], [1.12, 0.12, 1.12], bord, "bois", [PI / 2, 0, 0], N, undefined, false); cy(L, [0, 0, 0.01], [1.0, 0.09, 1.0], "#FBF6E8", "lisse", [PI / 2, 0, 0], N, undefined, false);
  pq(L, [0, 0, 0.062], [0.68, 0.68], texHorloge(), { M: N });
  const A = tr(N, [0, 0, 0.08], [0, 0, -(h / 12) * 2 * PI]), B = tr(N, [0, 0, 0.1], [0, 0, -(h % 1) * 2 * PI]);
  bx(L, [0, 0.12, 0], [0.05, 0.28, 0.02], "#1E1A18", "mat", undefined, A, undefined, false); bx(L, [0, 0.18, 0], [0.032, 0.4, 0.02], "#1E1A18", "mat", undefined, B, undefined, false); cy(L, [0, 0, 0.12], [0.07, 0.03, 0.07], "#C8923A", "metal", [PI / 2, 0, 0], N, undefined, false);
}
/** Violon ; `M` = milieu de la caisse, manche vers +y, cordes vers +z. */
export function violon(L: ListeO, M: M4, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e), c = "#A8562A";
  cy(L, [0, 0.13, 0], [0.34, 0.1, 0.34], c, "bois", [PI / 2, 0, 0], N, undefined, false); cy(L, [0, -0.13, 0], [0.42, 0.1, 0.42], c, "bois", [PI / 2, 0, 0], N, undefined, false); bx(L, [0, 0, 0], [0.24, 0.24, 0.098], c, "bois", undefined, N, undefined, false);
  bx(L, [0, 0.44, 0.045], [0.06, 0.52, 0.04], "#2A1E18", "bois", undefined, N, undefined, false); bx(L, [0, 0.73, 0.02], [0.07, 0.12, 0.07], c, "bois", [0.4, 0, 0], N, undefined, false); bx(L, [0, -0.06, 0.08], [0.14, 0.05, 0.03], "#E8C890", "bois", undefined, N, undefined, false);
  for (let i = 0; i < 4; i++) bx(L, [-0.021 + i * 0.014, 0.24, 0.075], [0.004, 0.84, 0.004], "#F2EADC", "metal", undefined, N, undefined, false);
}
/** Archet ; `M` = main qui tient (talon), baguette vers +x. */
export function archet(L: ListeO, M: M4, e = 1): void {
  bx(L, [0.42 * e, 0.02 * e, 0], [0.92 * e, 0.022 * e, 0.022 * e], "#6A3A20", "bois", undefined, M, undefined, false); bx(L, [0.42 * e, -0.02 * e, 0], [0.84 * e, 0.012 * e, 0.03 * e], "#FBF4E0", "mat", undefined, M, undefined, false); bx(L, [0.02 * e, 0, 0], [0.07 * e, 0.06 * e, 0.035 * e], "#2A1E18", "bois", undefined, M, undefined, false);
}
/** Ancien appareil photo de presse, flash rond ; `M` = milieu du boîtier, objectif vers +z ; `flash` 0..1. */
export function appareil(L: ListeO, M: M4, flash = 0, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e);
  bx(L, [0, 0, 0], [0.42, 0.34, 0.2], "#2A2A30", "cuir", undefined, N, undefined, false); cy(L, [0, 0, 0.16], [0.2, 0.16, 0.2], "#4A4A52", "metal", [PI / 2, 0, 0], N, undefined, false); cy(L, [0, 0, 0.245], [0.14, 0.02, 0.14], "#8AB4E8", "verre", [PI / 2, 0, 0], N, undefined, false);
  cy(L, [0.31, 0.1, 0], [0.05, 0.5, 0.05], "#8A8A92", "metal", undefined, N, undefined, false); cy(L, [0.31, 0.38, 0.05], [0.32, 0.07, 0.32], "#D8DCE2", "metal", [PI / 2 - 0.15, 0, 0], N, undefined, false); sp(L, [0.31, 0.38, 0.11], [0.1, 0.1, 0.1], "#FFFFFF", flash > 0.05 ? "lum" : "lisse", undefined, N, flash > 0.05 ? 1 + 1.6 * flash : undefined);
}
