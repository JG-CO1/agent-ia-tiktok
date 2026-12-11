/**
 * Lieu « akron » (vidéo LeBron) — géométrie FIXE, fusionnée par zones teintées (module sans React).
 *
 * Repère : x vers l'est (la rue est l'axe x, chaussée z ∈ [-5, 5]), z vers le sud, y vers le haut.
 *  - côté NORD (façades à z = -14, tournées vers +z) : maisons de bois à pignon sur rue et grand porche (la première maison de Gloria, bleu passé, en x = -20),
 *    le terrain vague de la « table partagée » (x ∈ [-46, -30]), l'immeuble de briques de l'appartement stable (x ∈ [-88, -64], porte en x = -76),
 *    puis le terrain de basket du quartier (x ∈ [42, 76], z ∈ [-36, -16], grillage) et le terrain de football (x ∈ [86, 152]).
 *  - côté SUD (façades à z = +14, tournées vers -z) : une rangée de logements tous différents (le « défilé » des déménagements, x ∈ [-92, 26]), l'arrêt de bus (x = -8),
 *    la vieille école primaire de briques (x ∈ [-146, -100], façade z = 30), et en face du terrain (x ∈ [44, 108], façade z = 34) : un entrepôt fermé (années 1990)
 *    OU l'école I PROMISE (2018) — deux zones distinctes, l'une ou l'autre selon l'ambiance du plan.
 *  - INTÉRIEURS loin du reste (le brouillard les isole) : la salle de classe (centre CLASSE) et le couloir d'école qui s'ouvre sur le gymnase (centre COULOIR).
 *  - LOINTAIN : quartiers en blocs (toits, fenêtres) jusqu'à ±260 m, collines d'arbres, silhouette du centre-ville au nord-est.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./pure";

export const PI = Math.PI;
/** centre de la salle de classe (sol) ; la classe fait 20 × 15 m, tableau au nord (z = CLASSE.z - 7.5) */
export const CLASSE: V3 = [0, 0, -700];
/** début du couloir (sol) ; il file vers -z sur 44 m jusqu'aux portes du gymnase */
export const COULOIR: V3 = [0, 0, -820];
export const COULOIR_L = 44;
/** panier du terrain du quartier (anneau, côté est), panier ouest */
export const HOOP_E: V3 = [72.6, 5.0, -26];
export const HOOP_O: V3 = [45.4, 5.0, -26];
/** petit panier en plastique devant la première maison */
export const HOOP_JOUET: V3 = [-15.6, 1.55, -11.2];
/** porte de l'appartement (charnière côté ouest), façade de l'immeuble */
export const PORTE_APPART: V3 = [-77.25, 0.2, -19.82];
/** école I PROMISE : centre de l'entrée (sol), façade à z = 34 */
export const ENTREE_ECOLE: V3 = [76, 0, 33.6];
/** bureau vide (centre du plateau) dans la classe */
export const BUREAU_VIDE: V3 = [CLASSE[0] + 3.4, 0, CLASSE[2] + 1.4];
/** lampadaires (pied) : rue et terrain */
export const LAMPES: V3[] = [];
/** fenêtres éclairables lointaines (pour les lumières de la ville la nuit) */
export const LUMIERES_VILLE: V3[] = [];

export type ZonesAkron = {
  /** rue, maisons, terrain, football, vieille école (bois, briques, asphalte) */
  rue: THREE.BufferGeometry;
  /** vitres (teinte sombre le jour, chaude la nuit) */
  vitres: THREE.BufferGeometry;
  /** feuillages d'automne (scène 1) */
  veg: THREE.BufferGeometry;
  /** feuillages d'été (scène 6) */
  vegEte: THREE.BufferGeometry;
  /** entrepôt fermé (années 1990) en face du terrain */
  entrepot: THREE.BufferGeometry;
  /** école I PROMISE (2018) en face du terrain */
  ecole: THREE.BufferGeometry;
  ecoleVitres: THREE.BufferGeometry;
  /** cour de l'école pleine d'enfants (silhouettes en blocs) */
  cour: THREE.BufferGeometry;
  /** intérieurs : classe et couloir */
  interieur: THREE.BufferGeometry;
  /** bureaux de la classe occupés par des élèves (scène 1 : tous sauf un ; scène 6 : variante pleine) */
  eleves: THREE.BufferGeometry;
  /** lointain */
  loin: THREE.BufferGeometry;
  loinVitres: THREE.BufferGeometry;
};

const BARDAGE = ["#C9B48A", "#A9B7A0", "#D8C7A0", "#B9806A", "#E0D3B8", "#9C8E74", "#C79A5B", "#B7A890", "#8E9C86"];
const TOITS = ["#4A3F3A", "#5A4A42", "#3E4248", "#6A4E3E", "#54473C"];
const TRIM = "#EFE8D8";
const FEUILLES = ["#C8752E", "#D99A3A", "#A9482C", "#8A9A4A", "#6E8A3E", "#B8862E"];

/** Quadrilatère horizontal tourné vers le haut (x0 < x1, z0 < z1). */
function sol(G: Batisseur, x0: number, z0: number, x1: number, z1: number, y: number, c: string) {
  G.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
}
/** Exécute `f` dans le même repère local pour plusieurs bâtisseurs. */
function dansTous(Gs: Batisseur[], p: V3, ry: number, f: () => void) {
  const go = (i: number) => (i >= Gs.length ? f() : Gs[i].dans(p, ry, () => go(i + 1)));
  go(0);
}

/** Fenêtre à guillotine : cadre clair, vitre (zone « vitres »), traverse. Plan de façade local z = 0, vers +z. */
function fenetre(G: Batisseur, F: Batisseur, x: number, y: number, w = 2.2, h = 3.0, z = 0) {
  G.boite([x, y, z + 0.12], [w + 0.5, h + 0.5, 0.24], TRIM);
  F.boite([x, y, z + 0.27], [w, h, 0.08], "#FFD890");
  G.boite([x, y, z + 0.33], [w, 0.16, 0.06], TRIM);
  G.boite([x, y - h / 2 - 0.35, z + 0.4], [w + 0.9, 0.22, 0.5], TRIM);
}

/** Maison de bois à deux niveaux, pignon sur rue, grand porche (repère local : façade z = 0 vers +z). */
function maisonPignon(G: Batisseur, F: Batisseur, w: number, d: number, h: number, mur: string, toit: string, i: number, o: { porche?: boolean; deuxPortes?: boolean } = {}) {
  G.boite([0, h / 2, -d / 2], [w, h, d], mur);
  // pignon (triangle de façade) + deux pans de toit
  const rh = w * 0.42;
  G.pignon([0, h, -d / 2], w + 0.3, rh, d + 0.3, mur);
  const a = Math.atan2(rh, w / 2);
  const L = Math.hypot(rh, w / 2) + 0.9;
  for (const s of [-1, 1]) G.boite([s * (w / 4 + 0.05), h + rh / 2 + 0.35, -d / 2 + 0.3], [L, 0.4, d + 1.6], toit, [0, 0, -s * a]);
  // planches de rive
  G.boite([0, h + 0.15, 0.22], [w + 0.4, 0.3, 0.3], TRIM);
  // fenêtres : étage (2) + petite fenêtre du pignon ; rez : 1 ou 2 (porte)
  fenetre(G, F, -w * 0.24, h * 0.72, 2.0, 2.8);
  fenetre(G, F, w * 0.24, h * 0.72, 2.0, 2.8);
  fenetre(G, F, 0, h + rh * 0.38, 1.4, 1.4);
  fenetre(G, F, w * 0.24, h * 0.27, 2.2, 3.0);
  if (o.deuxPortes) fenetre(G, F, -w * 0.1, h * 0.27, 1.6, 3.0);
  // fenêtres latérales
  for (const s of [-1, 1])
    for (const zz of [-d * 0.3, -d * 0.7]) {
      G.boite([s * (w / 2 + 0.1), h * 0.3, zz], [0.24, 3.2, 2.4], TRIM);
      F.boite([s * (w / 2 + 0.2), h * 0.3, zz], [0.08, 2.8, 2.0], "#FFD890");
      G.boite([s * (w / 2 + 0.1), h * 0.72, zz], [0.24, 3.0, 2.2], TRIM);
      F.boite([s * (w / 2 + 0.2), h * 0.72, zz], [0.08, 2.6, 1.8], "#FFD890");
    }
  // porte
  const px = -w * 0.26;
  G.boite([px, 1.2 + 2.1, 0.1], [2.2, 4.3, 0.3], i % 3 === 0 ? "#6E3A2E" : i % 3 === 1 ? "#3E5A4A" : "#F0E8D8");
  if (o.deuxPortes) G.boite([w * 0.02, 1.2 + 2.1, 0.1], [2.0, 4.3, 0.3], "#6E3A2E");
  if (o.porche !== false) {
    // porche : plancher, marches, poteaux, garde-corps, toit
    G.boite([0, 0.6, 2.1], [w + 0.4, 1.2, 4.2], "#8E8272");
    G.boite([0, 1.22, 2.1], [w + 0.2, 0.06, 4.0], "#B2A48E");
    for (let k = 0; k < 3; k++) G.boite([px, 0.2 + k * 0.4 - 0.0, 4.6 + (2 - k) * 0.55], [3.0, 0.4 + k * 0.8, 0.6], "#9A8E7C");
    for (const x of [-w / 2 + 0.3, px + 1.8, w / 2 - 0.3]) G.boite([x, 3.4, 3.9], [0.45, 4.4, 0.45], TRIM);
    G.boite([0, 5.75, 2.2], [w + 1.0, 0.35, 4.8], toit);
    G.boite([0, 5.5, 4.4], [w + 0.6, 0.35, 0.3], TRIM);
    // garde-corps (de part et d'autre des marches)
    G.boite([(px + 1.6 + w / 2) / 2, 2.25, 4.0], [w / 2 - px - 1.6, 0.2, 0.16], TRIM);
    G.boite([(px + 1.6 + w / 2) / 2, 1.45, 4.0], [w / 2 - px - 1.6, 0.16, 0.16], TRIM);
    for (let x = px + 1.9; x < w / 2 - 0.3; x += 0.55) G.boite([x, 1.85, 4.0], [0.1, 0.8, 0.1], TRIM);
    if (px - 1.6 > -w / 2 + 0.3) G.boite([(px - 1.6 - w / 2) / 2, 2.25, 4.0], [-px - 1.6 + w / 2, 0.2, 0.16], TRIM);
  }
  // cheminée
  G.boite([w * 0.22, h + rh * 0.7, -d * 0.7], [1.2, rh * 0.9, 1.2], "#7E5040");
}

/** Petit pavillon de plain-pied (toit à deux pans parallèle à la rue). */
function bungalow(G: Batisseur, F: Batisseur, w: number, d: number, mur: string, toit: string) {
  const h = 6.4;
  G.boite([0, h / 2, -d / 2], [w, h, d], mur);
  G.dans([0, h, -d / 2], PI / 2, () => G.pignon([0, 0, 0], d + 1.4, 3.6, w + 1.2, toit));
  fenetre(G, F, -w * 0.28, 3.4, 2.2, 2.6);
  fenetre(G, F, w * 0.28, 3.4, 2.2, 2.6);
  G.boite([0, 2.3, 0.1], [2.0, 4.2, 0.3], "#7A5A3A");
  G.boite([0, 0.25, 1.2], [3.4, 0.5, 2.2], "#9A8E7C");
  G.boite([0, 4.7, 1.3], [3.8, 0.25, 2.6], toit);
}
/** Petit immeuble de briques à toit plat (deux niveaux). */
function petitImmeuble(G: Batisseur, F: Batisseur, w: number, d: number, brique: string) {
  const h = 10.5;
  G.boite([0, h / 2, -d / 2], [w, h, d], brique);
  G.boite([0, h + 0.3, -d / 2], [w + 0.6, 0.6, d + 0.6], "#8A7A6A");
  for (const y of [3.0, 7.6]) for (const x of [-w * 0.32, w * 0.32]) fenetre(G, F, x, y, 2.0, 2.6);
  G.boite([0, 2.3, 0.1], [2.4, 4.4, 0.3], "#3A4A5A");
  G.boite([0, 4.9, 1.0], [4.0, 0.3, 2.0], "#5A5048");
  G.boite([0, 0.25, 1.0], [3.4, 0.5, 2.0], "#9A8E7C");
}
/** Maison mobile (longue boîte basse, bardage métallique). */
function mobile(G: Batisseur, F: Batisseur, w: number, mur: string) {
  G.boite([0, 1.0, -3.4], [w, 1.4, 6.6], "#6A6460");
  G.boite([0, 3.6, -3.4], [w, 3.8, 6.6], mur);
  G.boite([0, 5.6, -3.4], [w + 0.3, 0.3, 6.9], "#9A948A");
  for (const x of [-w * 0.32, w * 0.05, w * 0.34]) fenetre(G, F, x, 3.9, 1.8, 1.6);
  G.boite([-w * 0.18, 3.3, 0.1], [1.6, 3.4, 0.2], "#B8B0A0");
  for (let k = 0; k < 3; k++) G.boite([-w * 0.18, 0.25 + k * 0.45, 1.6 - k * 0.5], [2.2, 0.5 + k * 0.9, 0.5], "#8A8070");
}

/** Arbre feuillu (automne), tronc + trois boules. */
const ETE = ["#5E8A3E", "#6E9A44", "#4F7E3A", "#7AA24A"];
function arbre(G: Batisseur, V: Batisseur, x: number, z: number, s: number, i: number, VE?: Batisseur) {
  G.cylindre([x, 0, z], 0.55 * s, 6.5 * s, "#5E4632", 6);
  const boules = (B: Batisseur, c: string, c2: string) => {
    B.boule([x, 8.6 * s, z], [4.2 * s, 3.8 * s, 4.2 * s], c, 0, i);
    B.boule([x + 2.1 * s, 7.6 * s, z + 0.9 * s], [2.9 * s, 2.7 * s, 2.9 * s], c2, 0, i + 1);
    B.boule([x - 1.9 * s, 7.9 * s, z - 0.7 * s], [2.8 * s, 2.6 * s, 2.8 * s], c, 0, i + 2);
  };
  boules(V, FEUILLES[i % FEUILLES.length], FEUILLES[(i + 2) % FEUILLES.length]);
  if (VE) boules(VE, ETE[i % ETE.length], ETE[(i + 1) % ETE.length]);
}

/** Poteau électrique en bois (traverse, isolateurs). */
function poteau(G: Batisseur, x: number, z: number) {
  G.boite([x, 7.5, z], [0.45, 15, 0.45], "#5A4636");
  G.boite([x, 14.0, z], [0.25, 0.3, 4.6], "#5A4636");
  G.boite([x, 12.8, z], [0.25, 0.3, 3.2], "#5A4636");
  for (const dz of [-2.0, -0.7, 0.7, 2.0]) G.boite([x, 14.35, z + dz], [0.18, 0.4, 0.18], "#2A3A3A");
}
/** Fil électrique entre deux poteaux : quatre segments qui pendent. */
function fil(G: Batisseur, a: V3, b: V3, fleche = 0.9) {
  const n = 6;
  for (let k = 0; k < n; k++) {
    const u0 = k / n;
    const u1 = (k + 1) / n;
    const p = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - fleche * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    const A = p(u0);
    const B = p(u1);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const ang = Math.atan2(B[1] - A[1], Math.hypot(B[0] - A[0], B[2] - A[2]));
    const ry = Math.atan2(B[2] - A[2], B[0] - A[0]);
    G.boite([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], [L, 0.07, 0.07], "#1C1C20", [0, -ry, ang]);
  }
}
/** Lampadaire de rue (bras courbé) : `dir` = côté où pend la lampe (+1/-1 en z). */
function lampadaire(G: Batisseur, F: Batisseur, x: number, z: number, dir: number, h = 9) {
  G.boite([x, h / 2, z], [0.3, h, 0.3], "#3A3A40");
  G.boite([x, h, z + dir * 1.1], [0.25, 0.25, 2.4], "#3A3A40");
  G.boite([x, h - 0.25, z + dir * 2.2], [0.8, 0.35, 1.1], "#2E2E34");
  F.boite([x, h - 0.45, z + dir * 2.2], [0.6, 0.08, 0.8], "#FFE6A8");
  LAMPES.push([x, h - 0.6, z + dir * 2.2]);
}

/** Petit enfant en blocs (silhouette fusionnée) : pieds en p, lacet ry, taille e. */
function enfantBloc(G: Batisseur, p: V3, ry: number, e: number, haut: string, bas: string, peau: string, cheveux: string, sac?: string, brasLeve = false) {
  G.dans(p, ry, () => {
    G.boite([0, 0.5 * e, 0], [0.7 * e, 1.0 * e, 0.42 * e], bas);
    G.boite([0, 1.45 * e, 0], [0.92 * e, 1.0 * e, 0.46 * e], haut);
    G.boite([0, 2.35 * e, 0], [0.8 * e, 0.8 * e, 0.8 * e], peau);
    G.boite([0, 2.78 * e, -0.04 * e], [0.86 * e, 0.2 * e, 0.86 * e], cheveux);
    if (sac) G.boite([0, 1.5 * e, -0.42 * e], [0.7 * e, 0.8 * e, 0.38 * e], sac);
    if (brasLeve) G.boite([0.62 * e, 2.4 * e, 0], [0.3 * e, 1.0 * e, 0.3 * e], haut);
  });
}
const PEAUX = ["#7A4E34", "#8A5A3C", "#5E3A28", "#C99873", "#A8714E", "#E6B98F", "#6E4632"];
const HAUTS = ["#E8754A", "#4A8AC8", "#F2C94C", "#6BAA5A", "#C8485A", "#8A6AC8", "#F0F0F0", "#3AA8A0", "#E89AB0"];
const BAS = ["#2F3A55", "#4A4048", "#3E5C86", "#5A4A3A", "#2A2A30", "#7A6A5A"];
const SACS = ["#C8352B", "#2D78D6", "#F2A93C", "#3A9A5A", "#7A3AA8", "#222228"];

export function construireAkron(): ZonesAkron {
  LAMPES.length = 0;
  LUMIERES_VILLE.length = 0;
  const G = new Batisseur(false); // rue
  const F = new Batisseur(false); // vitres
  const V = new Batisseur(false); // végétation (automne)
  const VE = new Batisseur(false); // végétation (été)
  const W = new Batisseur(false); // entrepôt
  const E = new Batisseur(false); // école 2018
  const EF = new Batisseur(false);
  const C = new Batisseur(false); // cour pleine
  const I = new Batisseur(true); // intérieurs
  const EL = new Batisseur(true); // élèves de la classe
  const L = new Batisseur(false); // lointain
  const LF = new Batisseur(false);

  // =================================================================== SOL, RUE
  sol(G, -420, -420, 420, 420, 0, "#7E9A4E");
  sol(G, -260, -5, 260, 5, 0.04, "#55565C");
  for (let x = -250; x < 250; x += 9) G.boite([x, 0.07, 0], [3.4, 0.03, 0.24], "#E2C468");
  for (const s of [-1, 1]) {
    const z0 = s < 0 ? -8 : 5;
    sol(G, -260, z0, 260, z0 + 3, 0.18, "#BDB6A6");
    G.boite([0, 0.1, s * 5.1], [520, 0.24, 0.3], "#9A958A");
    for (let x = -255; x < 255; x += 3) G.boite([x, 0.19, s * 6.5], [0.06, 0.02, 3], "#A39C8E");
  }
  // rue transversale (vers le sud, entre l'arrêt de bus et le terrain)
  sol(G, 32, 5, 40, 160, 0.045, "#55565C");

  // =================================================================== CÔTÉ NORD
  const nord = (x: number, f: () => void) => dansTous([G, F], [x, 0, -20], 0, f);
  let ii = 0;
  for (const x of [-182, -166, -150, -134, -118, -102]) {
    const i = ii++;
    nord(x, () => maisonPignon(G, F, 12, 15, 10 + (i % 2) * 1.2, BARDAGE[(i * 2) % BARDAGE.length], TOITS[i % TOITS.length], i));
  }
  // immeuble de l'appartement stable (briques, trois niveaux, entrée au centre en x = -76)
  nord(-76, () => {
    const w = 24;
    const d = 16;
    const h = 15.5;
    G.boite([0, h / 2, -d / 2], [w, h, d], "#9A5A44");
    G.boite([0, h + 0.4, -d / 2], [w + 0.8, 0.8, d + 0.8], "#7A6A5E");
    G.boite([0, 1.0, 0.05], [w + 0.2, 2.0, 0.3], "#7A4A3A");
    for (const y of [3.2, 7.8, 12.4])
      for (const x of [-9, -5, 5, 9]) {
        G.boite([x, y, 0.12], [2.4, 3.0, 0.24], "#E6D9BE");
        F.boite([x, y, 0.27], [1.9, 2.5, 0.08], "#FFD890");
        G.boite([x, y - 1.7, 0.35], [2.8, 0.25, 0.5], "#C9BA98");
      }
    for (const y of [7.8, 12.4]) {
      G.boite([0, y, 0.12], [2.4, 3.0, 0.24], "#E6D9BE");
      F.boite([0, y, 0.27], [1.9, 2.5, 0.08], "#FFD890");
    }
    // entrée : encadrement, auvent, marches ; la porte elle-même est dynamique (Decor)
    G.boite([0, 2.6, 0.15], [3.6, 5.4, 0.3], "#E6D9BE");
    G.boite([0, 2.4, 0.02], [2.5, 4.4, 0.1], "#3A2A22"); // ouverture (sombre ; la lumière intérieure est dynamique)
    G.boite([0, 5.6, 1.4], [5.0, 0.35, 2.8], "#3E4A52");
    for (const s of [-1, 1]) G.boite([s * 2.3, 2.8, 2.6], [0.2, 5.6, 0.2], "#2E3438");
    for (let k = 0; k < 2; k++) G.boite([0, 0.2 + k * 0.2, 1.3 + (1 - k) * 0.7], [3.6, 0.4 + k * 0.4, 0.8 + k * 0.0 + (1 - k) * 0.7], "#A89E8E");
    // boîtes aux lettres et lampe d'entrée
    G.boite([-3.4, 3.2, 0.35], [1.4, 1.2, 0.4], "#5A5E66");
    F.boite([2.4, 4.4, 0.35], [0.5, 0.7, 0.3], "#FFE3A0");
  });
  nord(-56, () => maisonPignon(G, F, 12, 15, 10.6, "#C9B48A", "#4A3F3A", 7));
  // terrain vague de la table partagée : herbe, clôture basse au fond, deux mâts pour les guirlandes
  sol(G, -46, -36, -30, -8.1, 0.03, "#86A055");
  G.boite([-38, 1.4, -36.2], [16, 2.8, 0.3], "#9A7A54");
  for (let x = -45.5; x <= -30.5; x += 1.2) G.boite([x, 1.4, -36.2], [0.2, 2.9, 0.4], "#8A6A48");
  for (const x of [-45, -31]) G.boite([x, 3.8, -22], [0.3, 7.6, 0.3], "#6A5240");
  // la longue table et ses bancs (repas partagé)
  G.boite([-38, 1.75, -20], [10, 0.25, 2.6], "#C8A06A");
  for (const sx of [-4.4, 4.4]) for (const sz of [-1, 1]) G.boite([-38 + sx, 0.85, -20 + sz], [0.25, 1.7, 0.25], "#7A5A3A");
  for (const sz of [-2.4, 2.4]) G.boite([-38, 1.0, -20 + sz], [9, 0.2, 0.9], "#A8845A");
  G.boite([-38, 1.89, -20], [10.2, 0.03, 2.8], "#F2EEE4"); // nappe
  for (let k = 0; k < 8; k++) {
    const x = -42.2 + k * 1.2;
    G.boite([x, 1.95, -20.7], [0.7, 0.06, 0.7], "#FFFFFF");
    G.boite([x + 0.6, 1.95, -19.3], [0.7, 0.06, 0.7], "#FFFFFF");
  }
  G.boite([-38.5, 2.25, -20], [1.4, 0.6, 1.0], "#B8642E"); // plat
  G.boite([-36.0, 2.2, -20], [0.9, 0.5, 0.9], "#E0C060");
  G.boite([-40.5, 2.25, -20.1], [0.5, 0.7, 0.5], "#C83A2B"); // pichet
  // première maison de Gloria (bleu passé, porche affaissé) et les autres
  nord(-20, () => maisonPignon(G, F, 12, 14, 9.8, "#8FA6B8", "#3E4248", 3));
  ii = 20;
  for (const x of [-4, 12, 28]) {
    const i = ii++;
    nord(x, () => maisonPignon(G, F, 12, 15, 10 + (i % 2) * 1.1, BARDAGE[(i * 3) % BARDAGE.length], TOITS[i % TOITS.length], i));
  }
  // jardins avant (allées), clôtures basses
  for (const x of [-182, -166, -150, -134, -118, -102, -56, -20, -4, 12, 28]) {
    sol(G, x - 3.1 - 1.4, -15.2, x - 3.1 + 1.4, -8.0, 0.1, "#C2BAA8");
  }
  // le petit panier en plastique du jardin de Gloria (poteau rouge, panneau bleu, cercle orange)
  G.boite([HOOP_JOUET[0], 0.3, HOOP_JOUET[2] - 0.6], [1.2, 0.6, 1.2], "#C8352B");
  G.boite([HOOP_JOUET[0], 1.0, HOOP_JOUET[2] - 0.6], [0.18, 1.6, 0.18], "#E8E8E8");
  G.boite([HOOP_JOUET[0], 1.85, HOOP_JOUET[2] - 0.5], [1.0, 0.8, 0.1], "#2D78D6");

  // =================================================================== TERRAIN DE BASKET DU QUARTIER
  sol(G, 40, -38, 76, -13, 0.06, "#5E6068");
  sol(G, 42, -36, 74, -16, 0.08, "#6A6C74");
  const ligne = (x: number, z: number, sx: number, sz: number) => G.boite([x, 0.1, z], [sx, 0.02, sz], "#E8E2D2");
  ligne(58, -36, 32, 0.22);
  ligne(58, -16, 32, 0.22);
  ligne(42, -26, 0.22, 20);
  ligne(74, -26, 0.22, 20);
  ligne(58, -26, 0.22, 20);
  G.anneau([58, 0, -26], 2.6, 2.84, 0.1, "#E8E2D2", "#6A6C74");
  for (const s of [-1, 1]) {
    const xb = 58 + s * 16;
    ligne(xb - s * 4.2, -26, 0.22, 4.6);
    ligne(xb - s * 2.1, -28.3, 4.2, 0.22);
    ligne(xb - s * 2.1, -23.7, 4.2, 0.22);
    // poteau, potence, panneau (le cercle et le filet sont dynamiques)
    G.boite([xb + s * 1.6, 3.2, -26], [0.45, 6.4, 0.45], "#3E4450");
    G.boite([xb + s * 1.0, 6.3, -26], [1.4, 0.3, 0.3], "#3E4450");
    G.boite([xb + s * 0.35, 5.9, -26], [0.18, 2.6, 4.0], "#E8E8E8");
    G.boite([xb + s * 0.25, 5.6, -26], [0.05, 1.0, 1.6], "#C8552B");
  }
  // grillage : poteaux et lisses (le grillage translucide est dynamique)
  for (let x = 40; x <= 76; x += 4) for (const z of [-38, -13]) if (!(z === -13 && x > 54 && x < 62)) G.boite([x, 2.0, z], [0.16, 4.0, 0.16], "#8A9098");
  for (let z = -38; z <= -13; z += 5) for (const x of [40, 76]) G.boite([x, 2.0, z], [0.16, 4.0, 0.16], "#8A9098");
  G.boite([58, 4.0, -38], [36, 0.12, 0.12], "#8A9098");
  for (const x of [40, 76]) G.boite([x, 4.0, -25.5], [0.12, 0.12, 25], "#8A9098");
  G.boite([47, 4.0, -13], [14, 0.12, 0.12], "#8A9098");
  G.boite([69, 4.0, -13], [14, 0.12, 0.12], "#8A9098");
  // bancs au bord
  for (const x of [50, 66]) {
    G.boite([x, 0.9, -39.4], [4.4, 0.2, 0.9], "#8A5A33");
    G.boite([x, 1.6, -39.9], [4.4, 0.8, 0.16], "#8A5A33");
  }
  // lampadaires du terrain (et de la rue, un sur deux poteaux)
  for (const x of [40, 76]) for (const z of [-38, -13]) lampadaire(G, F, x + (x < 50 ? -0.8 : 0.8), z + (z < -20 ? -0.8 : 0.8), z < -20 ? 1 : -1, 10);
  for (const x of [-150, -110, -70, -30, 10, 90, 130]) lampadaire(G, F, x, 6.9, -1, 9);

  // =================================================================== TERRAIN DE FOOTBALL (herbe, lignes, poteaux en H)
  sol(G, 84, -52, 156, -12, 0.05, "#6E9E44");
  for (let x = 88; x <= 152; x += 8) G.boite([x, 0.08, -32], [0.22, 0.02, 38], "#F2F2EA");
  G.boite([120, 0.08, -13.5], [64, 0.02, 0.22], "#F2F2EA");
  G.boite([120, 0.08, -50.5], [64, 0.02, 0.22], "#F2F2EA");
  for (const x of [86, 154]) {
    G.boite([x, 2.4, -32], [0.35, 4.8, 0.35], "#E8C83A");
    G.boite([x, 4.8, -32], [0.3, 0.3, 7.0], "#E8C83A");
    for (const s of [-1, 1]) G.boite([x, 7.6, -32 + s * 3.4], [0.25, 5.6, 0.25], "#E8C83A");
  }
  // petites gradins de bois
  for (let k = 0; k < 3; k++) G.boite([120, 0.5 + k * 0.6, -55 - k * 1.2], [30, 0.3, 1.1], "#9A7A54");

  // =================================================================== CÔTÉ SUD : le défilé des logements (tous différents)
  const sud = (x: number, f: () => void) => dansTous([G, F], [x, 0, 20], PI, f);
  sud(-92, () => petitImmeuble(G, F, 13, 13, "#A8604A"));
  sud(-76, () => bungalow(G, F, 12, 11, "#D9C9A6", "#5A4A42"));
  sud(-60, () => maisonPignon(G, F, 11, 14, 9.6, "#B9806A", "#4A3F3A", 4, { deuxPortes: true }));
  sud(-44, () => mobile(G, F, 13, "#C8C4B4"));
  sud(-28, () => maisonPignon(G, F, 12, 14, 10.2, "#C7A86A", "#54473C", 5));
  sud(10, () => bungalow(G, F, 12, 11, "#A9B7A0", "#3E4248"));
  sud(26, () => maisonPignon(G, F, 11, 14, 10, "#E0D3B8", "#6A4E3E", 6));
  for (const x of [-92, -76, -60, -44, -28, 10, 26]) sol(G, x + 3.1 - 1.4, 8.0, x + 3.1 + 1.4, 15.2, 0.1, "#C2BAA8");
  // arrêt de bus (abri, banc, poteau ; aucun texte)
  G.boite([-8, 0.22, 9.4], [8, 0.1, 3.2], "#B4AEA2");
  G.boite([-8, 4.6, 9.6], [7.6, 0.25, 3.0], "#3E4A52");
  for (const x of [-11.6, -4.4]) G.boite([x, 2.3, 10.8], [0.2, 4.6, 0.2], "#3E4A52");
  G.boite([-8, 2.3, 11.0], [7.2, 4.4, 0.1], "#9FB4C0");
  G.boite([-8, 1.05, 10.3], [5.2, 0.2, 1.0], "#7A5A3A");
  G.boite([-8, 1.7, 10.75], [5.2, 1.0, 0.16], "#7A5A3A");
  G.boite([-13.5, 3.6, 7.0], [0.16, 7.2, 0.16], "#4A4E56");
  G.boite([-13.5, 6.8, 7.0], [1.4, 1.4, 0.12], "#2E5A8A");
  // vieille école primaire de briques (façade z = 30, vers -z), cour devant, mât sans drapeau
  dansTous([G, F], [-123, 0, 30], PI, () => {
    const w = 46;
    G.boite([0, 7, -10], [w, 14, 20], "#9E5640");
    G.boite([0, 14.4, -10], [w + 0.8, 0.8, 20.8], "#C9BA98");
    G.boite([0, 1.0, 0.05], [w + 0.2, 2.0, 0.3], "#7A4636");
    for (const y of [4.2, 10.0]) for (let x = -20; x <= 20; x += 4.4) if (Math.abs(x) > 3) fenetre(G, F, x, y, 2.6, 3.2);
    // avant-corps d'entrée : fronton, portes doubles, marches
    G.boite([0, 8.0, 1.2], [8.6, 16, 2.4], "#A85E46");
    G.dans([0, 16, 1.2], 0, () => G.pignon([0, 0, 0], 9.2, 2.6, 2.6, "#C9BA98"));
    G.boite([0, 2.6, 2.5], [4.0, 4.6, 0.3], "#4A2E22");
    G.boite([0, 2.6, 2.6], [0.12, 4.4, 0.1], "#2A1A14");
    fenetre(G, F, 0, 9.4, 3.0, 3.4, 2.4);
    for (let k = 0; k < 3; k++) G.boite([0, 0.2 + k * 0.2, 3.4 + (2 - k) * 0.6], [6.0, 0.4 + k * 0.4, 0.6], "#B4AA98");
  });
  sol(G, -146, 8.1, -100, 29.8, 0.05, "#A8A294");
  G.boite([-112, 6, 20], [0.25, 12, 0.25], "#C8C8C8");

  // =================================================================== EN FACE DU TERRAIN : entrepôt (1990) OU école I PROMISE (2018)
  // entrepôt fermé : grand volume de tôle, quais, portes roulantes
  W.boite([76, 6.5, 46], [60, 13, 26], "#8A8478");
  W.boite([76, 13.3, 46], [61, 0.6, 27], "#5E5A54");
  for (let x = 52; x <= 100; x += 12) {
    W.boite([x, 3.0, 32.9], [6, 6, 0.3], "#6E6A62");
    for (let y = 0.6; y < 6; y += 0.6) W.boite([x, y, 32.7], [6, 0.06, 0.1], "#5E5A54");
  }
  sol(W, 44, 8.1, 108, 32.8, 0.04, "#7A7A72");
  for (let x = 46; x <= 106; x += 2.2) W.boite([x, 1.8, 9.0], [0.12, 3.6, 0.12], "#8A9098");
  W.boite([76, 3.6, 9.0], [62, 0.1, 0.1], "#8A9098");
  // école I PROMISE : façade claire (panneaux crème et blanc, grandes baies), avant-corps d'entrée vitré, auvent, cour pavée, arbres jeunes
  {
    const z0 = 34;
    E.boite([76, 6, z0 + 11], [64, 12, 22], "#EDE6D6");
    E.boite([76, 12.4, z0 + 11], [65, 0.8, 23], "#C9C2B2");
    // bandeaux de couleur chaude (aucun logo)
    E.boite([76, 6.0, z0 - 0.05], [64.2, 0.5, 0.3], "#E2B33C");
    for (let x = 48; x <= 104; x += 5.2) {
      if (Math.abs(x - 76) < 8) continue;
      for (const y of [3.0, 9.0]) {
        E.boite([x, y, z0 - 0.1], [4.0, 3.6, 0.2], "#B8BCC2");
        EF.boite([x, y, z0 - 0.22], [3.6, 3.2, 0.08], "#FFE3B0");
      }
    }
    // avant-corps d'entrée (vitré), auvent
    E.boite([76, 6.5, z0 - 1.5], [14, 13, 3], "#F6F2EA");
    EF.boite([76, 3.0, z0 - 3.05], [10.4, 4.8, 0.1], "#FFE3B0");
    EF.boite([76, 9.2, z0 - 3.05], [10.4, 3.4, 0.1], "#FFE3B0");
    for (const x of [71, 76, 81]) E.boite([x, 3.0, z0 - 3.12], [0.2, 4.8, 0.1], "#9AA0A8");
    E.boite([76, 5.9, z0 - 5.4], [16, 0.4, 5], "#55307E");
    for (const x of [68.6, 83.4]) E.boite([x, 2.9, z0 - 7.6], [0.35, 5.8, 0.35], "#C9C2B2");
    // cour pavée, bordures, jardinières, jeunes arbres
    sol(E, 44, 8.1, 108, z0 - 0.1, 0.05, "#D2CBBC");
    for (let x = 46; x < 108; x += 4) E.boite([x, 0.07, (8.1 + z0) / 2], [0.08, 0.02, z0 - 8.2], "#C2BBAC");
    for (const x of [52, 64, 88, 100]) {
      E.boite([x, 0.5, 13], [3, 1.0, 3], "#B4AA98");
      E.cylindre([x, 1.0, 13], 0.22, 3.2, "#6A5240", 6);
      E.boule([x, 5.2, 13], [1.9, 1.8, 1.9], "#6E9A44", 0);
    }
  }
  // cour pleine d'enfants (≈ 240 suggérés : silhouettes en blocs alignées par groupes, sacs à dos)
  {
    let k = 0;
    for (let r = 0; r < 11; r++)
      for (let c = 0; c < 22; c++) {
        k++;
        const x = 50 + c * 2.35 + (alea(k * 3) - 0.5) * 1.0;
        const z = 13.5 + r * 1.65 + (alea(k * 7) - 0.5) * 0.6;
        if (Math.abs(x - 76) < 3.6) continue; // l'allée centrale reste libre (la file y entre)
        const e = 0.6 + alea(k * 11) * 0.14;
        enfantBloc(C, [x, 0.05, z], PI + (alea(k * 13) - 0.5) * 0.9, e, HAUTS[k % HAUTS.length], BAS[(k * 3) % BAS.length], PEAUX[(k * 5) % PEAUX.length], "#17120F", SACS[(k * 7) % SACS.length], alea(k * 17) > 0.86);
      }
  }

  // =================================================================== ARBRES DE RUE, POTEAUX ÉLECTRIQUES, BOÎTES AUX LETTRES
  ii = 0;
  for (let x = -190; x <= 34; x += 15) {
    const i = ii++;
    if (Math.abs(x + 38) < 9 || Math.abs(x + 19) < 8 || Math.abs(x + 76) < 6) continue;
    arbre(G, V, x + alea(i) * 3, -10.4 - alea(i + 3) * 0.8, 0.95 + alea(i + 5) * 0.3, i, VE);
  }
  for (let x = -186; x <= 30; x += 17) {
    const i = ii++;
    if (Math.abs(x + 8) < 8 || Math.abs(x + 118) < 4) continue;
    arbre(G, V, x + alea(i) * 3, 10.6 + alea(i + 3) * 0.8, 0.9 + alea(i + 5) * 0.3, i, VE);
  }
  for (const [x, z, s] of [[80, -10, 1.2], [160, -40, 1.3], [-148, 40, 1.2], [112, 12, 1.1], [130, 30, 1.3], [-200, -40, 1.3], [-30, -40, 1.4], [10, -42, 1.2], [-90, -40, 1.3]] as Array<[number, number, number]>) arbre(G, V, x, z, s, ii++, VE);
  const xp = [-190, -166, -142, -118, -94, -70, -46, -22, 2, 26, 50, 74, 98, 122, 146];
  for (const x of xp) poteau(G, x, -7.2);
  for (let k = 0; k < xp.length - 1; k++) for (const dz of [-2.0, -0.7, 0.7, 2.0]) fil(G, [xp[k], 14.5, -7.2 + dz], [xp[k + 1], 14.5, -7.2 + dz], 0.9);

  // =================================================================== LOINTAIN : quartiers en blocs, collines, centre-ville
  {
    let k = 0;
    for (let gx = -260; gx <= 260; gx += 20)
      for (const gz of [-66, -96, -126, -156, 66, 96, 126, 156, -196, 196]) {
        k++;
        const x = gx + (alea(k) - 0.5) * 6;
        const z = gz + (alea(k + 9) - 0.5) * 6;
        // pas au-dessus du terrain de foot ni de l'école
        if (x > 30 && x < 170 && z < 0 && z > -100) continue;
        if (x > 36 && x < 116 && z > 0 && z < 80) continue;
        if (x > -150 && x < -96 && z > 0 && z < 80) continue;
        const w = 10 + alea(k + 2) * 4;
        const h = 8 + alea(k + 4) * 4;
        L.boite([x, h / 2, z], [w, h, 12], BARDAGE[k % BARDAGE.length]);
        L.dans([x, h, z], alea(k + 6) > 0.5 ? 0 : PI / 2, () => L.pignon([0, 0, 0], 12.6, 4.4, w + 0.8, TOITS[k % TOITS.length]));
        const fx = x + (alea(k + 1) - 0.5) * w * 0.5;
        LF.boite([fx, h * 0.45, z + (gz > 0 ? -6.1 : 6.1)], [2.0, 2.4, 0.2], "#FFD890");
        if (alea(k + 13) > 0.45) LUMIERES_VILLE.push([fx, h * 0.45, z + (gz > 0 ? -6.3 : 6.3)]);
        if (alea(k + 15) > 0.6) arbre(L, L, x + w / 2 + 3, z + 4, 0.8, k);
      }
    for (let j = 0; j < 46; j++) {
      const a = (j / 46) * PI * 2;
      const r = 300 + alea(j) * 40;
      L.boule([Math.cos(a) * r, 6, Math.sin(a) * r], [36 + alea(j + 4) * 20, 18 + alea(j + 7) * 14, 30], j % 3 === 0 ? "#7A6A3E" : j % 3 === 1 ? "#8A5A34" : "#6A7440", 0);
    }
    // centre-ville d'Akron au loin (nord-est) : quelques tours génériques
    for (let j = 0; j < 14; j++) {
      const x = 170 + j * 13 + alea(j) * 6;
      const z = -250 - alea(j + 3) * 30;
      const h = 26 + alea(j + 5) * 60;
      L.boite([x, h / 2, z], [10 + alea(j + 1) * 6, h, 12], j % 2 ? "#9A8C84" : "#A89A8C");
      for (let y = 6; y < h - 4; y += 7) {
        LF.boite([x, y, z + 6.1], [6, 1.6, 0.2], "#FFD890");
        if (alea(j * 7 + y) > 0.5) LUMIERES_VILLE.push([x, y, z + 6.4]);
      }
    }
  }

  // =================================================================== INTÉRIEUR : SALLE DE CLASSE (années 1990)
  {
    const [cx, , cz] = CLASSE;
    const W2 = 10; // demi-largeur (x)
    const D2 = 7.5; // demi-profondeur (z)
    const H = 6.4;
    sol(I, cx - W2, cz - D2, cx + W2, cz + D2, 0, "#B8A27E");
    for (let x = cx - W2 + 1; x < cx + W2; x += 2) I.boite([x, 0.01, cz], [0.05, 0.02, 2 * D2], "#A8926E");
    I.boite([cx, H + 0.2, cz], [2 * W2 + 1, 0.4, 2 * D2 + 1], "#E8E2D4");
    // murs (épais : visibles des deux côtés)
    I.boite([cx, H / 2, cz - D2 - 0.2], [2 * W2 + 0.8, H, 0.4], "#D9C9A0");
    I.boite([cx, H / 2, cz + D2 + 0.2], [2 * W2 + 0.8, H, 0.4], "#D9C9A0");
    I.boite([cx - W2 - 0.2, H / 2, cz], [0.4, H, 2 * D2 + 0.8], "#D9C9A0");
    I.boite([cx + W2 + 0.2, 1.1, cz], [0.4, 2.2, 2 * D2 + 0.8], "#D9C9A0");
    I.boite([cx + W2 + 0.2, H - 0.5, cz], [0.4, 1.0, 2 * D2 + 0.8], "#D9C9A0");
    for (let z = cz - D2; z <= cz + D2 + 0.1; z += 3.75) I.boite([cx + W2 + 0.2, H / 2, z], [0.5, H, 0.5], "#D9C9A0");
    // soubassement
    for (const s of [-1, 1]) I.boite([cx, 0.6, cz + s * (D2 - 0.02)], [2 * W2, 1.2, 0.1], "#8A6A4A");
    I.boite([cx - W2 + 0.02, 0.6, cz], [0.1, 1.2, 2 * D2], "#8A6A4A");
    // tableau vert (le texte « 83 JOURS » est dynamique), rebord à craie, bureau du maître
    I.boite([cx, 3.4, cz - D2 + 0.05], [11, 3.4, 0.2], "#4A3A2A");
    I.boite([cx, 3.4, cz - D2 + 0.12], [10.4, 2.9, 0.12], "#2E5A44");
    I.boite([cx, 1.65, cz - D2 + 0.3], [10.6, 0.12, 0.4], "#6A5A4A");
    I.boite([cx - 8.3, 1.3, cz - D2 + 2.2], [2.6, 0.2, 1.8], "#8A5A33");
    I.boite([cx - 8.3, 0.65, cz - D2 + 2.2], [2.4, 1.3, 1.6], "#7A4E2E");
    // lumière du jour derrière les fenêtres (à l'est)
    I.boite([cx + W2 + 1.6, 3.8, cz], [0.2, 3.6, 2 * D2 + 2], "#FFE8C0", undefined, 1.5);
    // horloge, calendrier, étagère de livres
    I.boite([cx + 7, 5.4, cz - D2 + 0.1], [1.0, 1.0, 0.1], "#F4F0E6");
    I.boite([cx + 7, 5.4, cz - D2 + 0.16], [0.08, 0.4, 0.05], "#202020");
    I.boite([cx - W2 + 0.15, 2.4, cz + 3], [0.3, 2.2, 6], "#7A5A3A");
    for (let k = 0; k < 14; k++) I.boite([cx - W2 + 0.4, 2.0 + (k % 2) * 0.9, cz + 0.4 + (k >> 1) * 0.8], [0.4, 0.75, 0.25], ["#C8352B", "#2D78D6", "#E2B33C", "#3A9A5A"][k % 4]);
    // pupitres : 4 rangs × 5 (le bureau vide est en BUREAU_VIDE)
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 5; c++) {
        const x = cx - 5.6 + c * 3.0;
        const z = cz - 4.4 + r * 2.9;
        I.boite([x, 1.35, z], [1.9, 0.14, 1.3], "#C8A06A");
        I.boite([x, 0.65, z], [1.7, 1.3, 1.1], "#6E7480");
        I.boite([x, 0.9, z + 1.15], [1.1, 0.12, 0.9], "#6E7480");
        I.boite([x, 1.5, z + 1.6], [1.1, 1.1, 0.12], "#7A8090");
      }
  }
  // élèves assis aux pupitres (silhouettes fusionnées, de dos, en mode intérieur)
  {
    const [cx, , cz] = CLASSE;
    let k = 100;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 5; c++) {
        const x = cx - 5.6 + c * 3.0;
        const z = cz - 4.4 + r * 2.9;
        k++;
        if (Math.abs(x - BUREAU_VIDE[0]) < 0.5 && Math.abs(z - BUREAU_VIDE[2]) < 0.5) continue;
        const e = 0.68;
        EL.dans([x, 0.42, z + 1.05], PI, () => {
          EL.boite([0, 1.45 * e, 0], [0.92 * e, 1.0 * e, 0.46 * e], HAUTS[k % HAUTS.length]);
          EL.boite([0, 2.35 * e, 0], [0.8 * e, 0.8 * e, 0.8 * e], PEAUX[k % PEAUX.length]);
          EL.boite([0, 2.78 * e, -0.04 * e], [0.86 * e, 0.2 * e, 0.86 * e], "#17120F");
          EL.boite([0, 0.85 * e, 0.45 * e], [0.7 * e, 0.4 * e, 0.9 * e], BAS[k % BAS.length]);
        });
      }
  }

  // =================================================================== INTÉRIEUR : COULOIR (casiers) → portes du gymnase
  {
    const [x0, , z0] = COULOIR;
    const w2 = 3.6;
    const H = 6.0;
    sol(I, x0 - w2, z0 - COULOIR_L - 2, x0 + w2, z0 + 2, 0, "#C8C2B4");
    for (let z = z0; z > z0 - COULOIR_L; z -= 2.4) for (let x = x0 - w2; x < x0 + w2; x += 2.4) I.boite([x + 1.2, 0.01, z - 1.2], [2.3, 0.02, 2.3], (Math.round((x + z) / 2.4) % 2) === 0 ? "#D6D0C2" : "#B8B2A4");
    I.boite([x0, H + 0.2, z0 - COULOIR_L / 2], [2 * w2 + 1, 0.4, COULOIR_L + 4], "#E4E0D6");
    for (const s of [-1, 1]) {
      I.boite([x0 + s * (w2 + 0.2), H / 2, z0 - COULOIR_L / 2], [0.4, H, COULOIR_L + 4], "#D8D0BC");
      // casiers bleus
      for (let z = z0 - 1; z > z0 - COULOIR_L + 3; z -= 1.1) {
        I.boite([x0 + s * (w2 - 0.35), 2.0, z], [0.7, 3.6, 1.0], "#3E6A9A");
        I.boite([x0 + s * (w2 - 0.72), 2.6, z + 0.25], [0.05, 0.6, 0.1], "#2A4A6A");
        for (const y of [1.0, 1.3, 3.0, 3.3]) I.boite([x0 + s * (w2 - 0.72), y, z], [0.04, 0.06, 0.7], "#2E5A86");
      }
    }
    // néons
    for (let z = z0 - 3; z > z0 - COULOIR_L; z -= 6) I.boite([x0, H - 0.05, z], [0.5, 0.1, 2.6], "#FFFFFF", undefined, 1.4);
    // mur du fond percé de la porte du gymnase (ouverture 4,8 × 4,8 ; les vantaux sont dynamiques)
    const zf = z0 - COULOIR_L - 0.2;
    for (const s of [-1, 1]) I.boite([x0 + s * (2.4 + (w2 + 0.2 - 2.4) / 2), H / 2, zf], [w2 + 0.2 - 2.4, H, 0.4], "#D8D0BC");
    I.boite([x0, 4.8 + (H - 4.8) / 2, zf], [4.8, H - 4.8, 0.4], "#D8D0BC");
    I.boite([x0, 4.95, zf + 0.3], [5.4, 0.4, 0.3], "#6A5A4A");
    for (const s of [-1, 1]) I.boite([x0 + s * 2.6, 2.4, zf + 0.3], [0.4, 4.8, 0.3], "#6A5A4A");
    // le gymnase derrière : parquet clair, mur du fond très lumineux, gradins
    sol(I, x0 - 16, zf - 26, x0 + 16, zf - 0.2, 0.0, "#E2B878");
    for (let x = x0 - 15; x < x0 + 16; x += 1.6) I.boite([x, 0.01, zf - 13], [0.04, 0.02, 25.6], "#CFA466");
    I.boite([x0, 7, zf - 26.2], [32, 14, 0.4], "#FFF4DC", undefined, 1.7);
    for (const s of [-1, 1]) I.boite([x0 + s * 16.2, 7, zf - 13], [0.4, 14, 26], "#F2E6C8", undefined, 1.4);
    for (let k = 0; k < 4; k++) I.boite([x0 - 11, 0.4 + k * 0.8, zf - 6 - k * 1.2], [6, 0.8, 1.2], "#B8B0A0");
    I.boite([x0, 13.8, zf - 13], [32.4, 0.4, 26.4], "#F6EEDA", undefined, 1.5);
    // mur derrière la caméra (début du couloir)
    I.boite([x0, H / 2, z0 + 2.2], [2 * w2 + 0.4, H, 0.4], "#D8D0BC");
  }

  return {
    rue: G.construire(),
    vitres: F.construire(),
    veg: V.construire(),
    vegEte: VE.construire(),
    entrepot: W.construire(),
    ecole: E.construire(),
    ecoleVitres: EF.construire(),
    cour: C.construire(),
    interieur: I.construire(),
    eleves: EL.construire(),
    loin: L.construire(),
    loinVitres: LF.construire(),
  };
}

/** Repères de la rue et des séquences (positions des personnages). */
export const R = {
  /** porche de la première maison (marches, devant la porte en x = -23.1) */
  porche: [-23.1, 1.2, -17.6] as V3,
  marchesBas: [-23.1, 0, -14.2] as V3,
  arret: [-8, 0.27, 9.0] as V3,
  appart: [-76, 0, -15.6] as V3,
  table: [-38, 0, -20] as V3,
  terrain: [58, 0, -26] as V3,
  foot: [120, 0, -32] as V3,
};
