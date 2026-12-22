/**
 * Physique des mondes en blocs — la GÉOMÉTRIE : boîtes orientées, interpénétration, sol sous un point, volumes d'un corps.
 * Fichier PUR (maths seulement, aucun DOM) : partagé par la mise en scène (mouvement.ts), le dessin et le détecteur
 * (`npx tsx scripts/controle-physique.ts <id>`). Règles et seuils : docs/PHYSIQUE-3D.md. Unités : 1 u ≈ 0,6 m, adulte ≈ 2,9 u.
 */
import type { M4, Sq, V3 } from "../fleurs/poses";

/** Boîte orientée : centre, trois axes unitaires, trois demi-tailles. */
export type Boite = { c: V3; ax: [V3, V3, V3]; h: V3; r: number; nom?: string };
/** Objet solide d'un monde. `souple` : on peut le toucher sans alerte (rideau, coussin, feuillage, eau). */
export type Solide = Boite & { souple?: boolean };

/** Boîte orientée d'une matrice qui transforme le cube unité (celle des listes `bx` du dessin). */
export function boiteDe(m: M4, nom?: string): Boite {
  const e = m.elements;
  const ax: V3[] = [];
  const h: V3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const x = e[i * 4], y = e[i * 4 + 1], z = e[i * 4 + 2];
    const l = Math.hypot(x, y, z) || 1e-6;
    ax.push([x / l, y / l, z / l]);
    h[i] = l / 2;
  }
  return { c: [e[12], e[13], e[14]], ax: ax as [V3, V3, V3], h, r: Math.hypot(h[0], h[1], h[2]), nom };
}
/** Solide droit posé au sol : centre (x, z), base `y`, taille [l, h, p], lacet. */
export function bloc(x: number, y: number, z: number, s: V3, ry = 0, nom?: string, souple = false): Solide {
  const c = Math.cos(ry), k = Math.sin(ry);
  const h: V3 = [s[0] / 2, s[1] / 2, s[2] / 2];
  return { c: [x, y + s[1] / 2, z], ax: [[c, 0, -k], [0, 1, 0], [k, 0, c]], h, r: Math.hypot(h[0], h[1], h[2]), nom, souple };
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Profondeur d'interpénétration de deux boîtes orientées (0 = séparées) : plus petit écart à parcourir pour les séparer. */
export function penetre(a: Boite, b: Boite): number {
  const d: V3 = [b.c[0] - a.c[0], b.c[1] - a.c[1], b.c[2] - a.c[2]];
  if (dot(d, d) > (a.r + b.r) * (a.r + b.r)) return 0;
  let min = Infinity;
  const test = (x: number, y: number, z: number): boolean => {
    const l = Math.hypot(x, y, z);
    if (l < 1e-4) return true;
    const n: V3 = [x / l, y / l, z / l];
    let ra = 0, rb = 0;
    for (let i = 0; i < 3; i++) {
      ra += a.h[i] * Math.abs(dot(a.ax[i], n));
      rb += b.h[i] * Math.abs(dot(b.ax[i], n));
    }
    const p = ra + rb - Math.abs(dot(d, n));
    if (p <= 0) return false;
    if (p < min) min = p;
    return true;
  };
  for (let i = 0; i < 3; i++) if (!test(...a.ax[i]) || !test(...b.ax[i])) return 0;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const u = a.ax[i], v = b.ax[j];
      if (!test(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])) return 0;
    }
  return min === Infinity ? 0 : min;
}
/** Hauteur de la face touchée par une verticale en (x, z) : intervalle [bas, haut] de la boîte, ou null. */
export function colonne(b: Boite, x: number, z: number): [number, number] | null {
  const ox = x - b.c[0], oz = z - b.c[2];
  if (ox * ox + oz * oz > b.r * b.r) return null;
  let t0 = -Infinity, t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    const n = b.ax[i];
    const o = ox * n[0] + oz * n[2] - b.c[1] * n[1];
    const v = n[1];
    if (Math.abs(v) < 1e-6) {
      if (Math.abs(o) > b.h[i]) return null;
      continue;
    }
    const p = (-b.h[i] - o) / v, q = (b.h[i] - o) / v;
    t0 = Math.max(t0, Math.min(p, q));
    t1 = Math.min(t1, Math.max(p, q));
  }
  return t0 <= t1 ? [t0, t1] : null;
}
/** Hauteur du sol sous un point : la plus haute face au-dessous de `y + marge` (−Infinity s'il n'y a rien). */
export function solSous(S: Boite[], x: number, y: number, z: number, marge = 0.45): number {
  let r = -Infinity;
  for (const b of S) {
    if (b.c[1] - b.r > y + marge) continue;
    const c = colonne(b, x, z);
    if (c && c[1] <= y + marge && c[1] > r) r = c[1];
  }
  return r;
}

// ------------------------------------------------------------------ Volumes d'un corps
export type Partie = "tete" | "torse" | "bassin" | "brasG" | "avantG" | "mainG" | "brasD" | "avantD" | "mainD" | "cuisseG" | "tibiaG" | "piedG" | "cuisseD" | "tibiaD" | "piedD";
const FORMES: Array<[Partie, keyof Sq, V3, V3]> = [
  ["tete", "tete", [0, 0.42, 0], [0.82, 0.84, 0.84]],
  ["torse", "torse", [0, 0.5, 0], [0.92, 1.0, 0.46]],
  ["bassin", "bassin", [0, -0.02, 0], [0.9, 0.2, 0.46]],
  ["brasG", "brasG", [0, -0.15, 0], [0.42, 0.5, 0.42]],
  ["avantG", "coudeG", [0, -0.17, 0], [0.4, 0.34, 0.4]],
  ["mainG", "coudeG", [0, -0.435, 0], [0.36, 0.15, 0.36]],
  ["brasD", "brasD", [0, -0.15, 0], [0.42, 0.5, 0.42]],
  ["avantD", "coudeD", [0, -0.17, 0], [0.4, 0.34, 0.4]],
  ["mainD", "coudeD", [0, -0.435, 0], [0.36, 0.15, 0.36]],
  ["cuisseG", "jambeG", [0, -0.24, 0], [0.42, 0.46, 0.42]],
  ["tibiaG", "genouG", [0, -0.17, 0], [0.4, 0.34, 0.4]],
  ["piedG", "genouG", [0, -0.41, 0.06], [0.44, 0.13, 0.6]],
  ["cuisseD", "jambeD", [0, -0.24, 0], [0.42, 0.46, 0.42]],
  ["tibiaD", "genouD", [0, -0.17, 0], [0.4, 0.34, 0.4]],
  ["piedD", "genouD", [0, -0.41, 0.06], [0.44, 0.13, 0.6]],
];
/** Pied articulé : centre de la chaussure dans le repère de la cheville. */
const PIED_C: V3 = [0, -0.07, 0.06];
export type Corps = Record<Partie, Boite>;
/** Les quinze boîtes d'un corps à partir de son squelette. */
export function corpsDe(sq: Sq): Corps {
  const r = {} as Corps;
  for (const [nom, os, p0, s] of FORMES) {
    const pied = nom === "piedG" ? sq.piedG : nom === "piedD" ? sq.piedD : undefined;
    const p = pied ? PIED_C : p0;
    const e = (pied ?? (sq[os] as M4)).elements;
    const k = Math.hypot(e[0], e[1], e[2]) || 1;
    const c: V3 = [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]];
    const h: V3 = [(s[0] * k) / 2, (s[1] * k) / 2, (s[2] * k) / 2];
    r[nom] = { c, ax: [[e[0] / k, e[1] / k, e[2] / k], [e[4] / k, e[5] / k, e[6] / k], [e[8] / k, e[9] / k, e[10] / k]], h, r: Math.hypot(h[0], h[1], h[2]), nom };
  }
  return r;
}
/** Point le plus bas d'un pied (dessous de la semelle), au centre du pied. */
export function semelle(b: Boite): V3 {
  let y = b.c[1];
  for (let i = 0; i < 3; i++) y -= b.h[i] * Math.abs(b.ax[i][1]);
  return [b.c[0], y, b.c[2]];
}
/** Capsule d'un corps : segment pieds (ou bassin s'il est assis) → tête, rayon 0,45 u × échelle. */
export type Capsule = { a: V3; b: V3; r: number };
export const RAYON = 0.45;
export function capsuleDe(c: Corps, ech: number, assis: boolean): Capsule {
  const bas: V3 = assis ? c.bassin.c : [(c.piedG.c[0] + c.piedD.c[0]) / 2, Math.min(c.piedG.c[1], c.piedD.c[1]) + RAYON * ech, (c.piedG.c[2] + c.piedD.c[2]) / 2];
  // debout, le bas de la capsule suit le bassin (une jambe tendue ne déplace pas le corps)
  if (!assis) {
    bas[0] = (bas[0] + c.bassin.c[0]) / 2;
    bas[2] = (bas[2] + c.bassin.c[2]) / 2;
  }
  return { a: bas, b: c.tete.c, r: RAYON * ech };
}
/** Interpénétration de deux capsules (> 0 si elles se recouvrent). */
export function chevauche(A: Capsule, B: Capsule): number {
  const u: V3 = [A.b[0] - A.a[0], A.b[1] - A.a[1], A.b[2] - A.a[2]];
  const v: V3 = [B.b[0] - B.a[0], B.b[1] - B.a[1], B.b[2] - B.a[2]];
  const w: V3 = [A.a[0] - B.a[0], A.a[1] - B.a[1], A.a[2] - B.a[2]];
  const a = dot(u, u), b = dot(u, v), c = dot(v, v), d = dot(u, w), e = dot(v, w);
  const D = a * c - b * b;
  const k01 = (x: number) => Math.min(1, Math.max(0, x));
  let s = D > 1e-6 ? k01((b * e - c * d) / D) : 0;
  let t = c > 1e-6 ? k01((b * s + e) / c) : 0;
  s = a > 1e-6 ? k01((b * t - d) / a) : 0;
  t = c > 1e-6 ? k01((b * s + e) / c) : 0;
  const q: V3 = [w[0] + s * u[0] - t * v[0], w[1] + s * u[1] - t * v[1], w[2] + s * u[2] - t * v[2]];
  return Math.max(0, A.r + B.r - Math.hypot(q[0], q[1], q[2]));
}

// ------------------------------------------------------------------ Contrat d'un monde
/** Ce qu'un personnage déclare au détecteur, en plus de sa position et de sa pose. */
export type Etat = {
  /** l'air est voulu : saut, chute, vol, nage, porté ; le sol n'est pas contrôlé */
  enLair?: boolean;
  /** glisse voulue : patins, luge, tapis roulant, traîné */
  glisse?: boolean;
  /** recule ou marche de côté volontairement */
  recule?: boolean;
  /** contact voulu avec ces personnages (accolade, main dans la main, porté) : seules les traversées franches sont signalées */
  touche?: string[];
  /** objets saisis ou touchés volontairement (noms des solides) */
  saisit?: string[];
  /** bond instantané voulu dans le plan (apparition magique, gag) : à justifier dans le code */
  apparait?: boolean;
  /** figurant de fond : les alertes le concernant ne bloquent jamais seules (elles restent listées) */
  fond?: boolean;
};
export type Acteur = { id: string; sq: Sq; ech: number; p: V3; ry: number; posture?: "debout" | "assis" | "genoux" | "couche"; etat?: Etat };
/** Un monde contrôlable : qui est là, et ce qui est solide, à l'instant T. `sol` complète les boîtes quand le terrain est une surface. */
export type MondePhysique = { acteurs: (T: number) => Acteur[]; solides: (T: number) => Solide[]; sol?: (x: number, z: number, y: number) => number; prises?: (T: number) => Prise[] };
/** Main qui doit toucher un point (monde) : le détecteur signale tout écart. */
export type Prise = { id: string; cote: "g" | "d"; p: V3; objet: string };
