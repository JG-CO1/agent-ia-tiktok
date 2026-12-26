/**
 * ATELIER — un personnage en blocs, détaillé : chevilles articulées (pieds à plat), pouces, oreilles, coutures, cols, poches, cheveux par mèches,
 * accessoires. Visage en texture expressive (../rires/toile, 512 px). Fonction pure : `personnage(L, a, T)` ajoute les pièces à la liste.
 * Repères : squelette de physique/mouvement.ts (tête 0,8 u, torse 1 u de haut, épaules à ± 0,68, main à −0,5 du coude). Corps ≈ 2,9 u × `ech`.
 */
import type { Acteur } from "../physique/corps";
import { squelette } from "../physique/mouvement";
import type { Face } from "../rires/histoire";
import { texVisage } from "../rires/toile";
import { PI, alea, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, type Fam, type ListeO } from "./dessin";

export { F } from "../rires/histoire";
export type { Face } from "../rires/histoire";
export type Coupe = "court" | "degrade" | "carre" | "petard" | "long" | "chignon" | "queue" | "couettes" | "tresses" | "afro" | "boucles" | "couronne" | /** crâne lisse, côtés et nuque rasés court */ "tonsure" | "chauve" | "meche";
export type Tenue = "tshirt" | "hoodie" | "pull" | "chemise" | "costume" | "veste" | "manteau" | "robe" | "salopette" | "tablier" | "maillot" | "blouse" | "pyjama" | /** torse nu, short large, chaussures montantes */ "boxe" | /** peignoir de boxeur */ "peignoir";
export type Acc = "lunettes" | "casquette" | "bonnet" | "echarpe" | "sac" | "casque" | "chapeau" | "beret" | "toque" | "boucles" | "noeud" | "cravate" | "montre" | "bandeau" | /** gants de boxe (couleur c3) */ "gants" | /** ruban et médaille d'or */ "medaille";
export type Style = {
  peau: string; poil: string; coupe: Coupe; iris?: string;
  tenue: Tenue; haut: string; bas: string; pied: string;
  /** seconde et troisième couleurs (col, bandes, tablier ; accessoires) */ c2?: string; c3?: string;
  mhaut?: Fam; mbas?: Fam; /** jambes nues sous le genou */ court?: boolean; /** bras nus sous le coude */ bras?: boolean; jupe?: string;
  acc?: Acc[]; semelle?: string; /** dos plus large, ventre… */ carrure?: number;
};
/** Acteur dessiné : celui du contrôle physique + son apparence. `sq` est calculé par `acteur()`. */
export type ActeurM = Acteur & { pose: Pose; /** corps penché d'un bloc (rad), déjà compté dans `sq` */ rx?: number; style: Style; face: Face; /** ouverture de la bouche 0..2 */ ouv?: number; /** figurant : jamais grave, caché s'il bouche l'objectif */ figurant?: boolean; /** dessin en plus (objet tenu) dans le repère des mains */ plus?: (L: ListeO, sq: ReturnType<typeof squelette>, T: number) => void };
export function acteur(id: string, p: V3, ry: number, ech: number, pose: Pose, style: Style, face: Face, o: Partial<ActeurM> & { rx?: number } = {}): ActeurM {
  const { rx, ...r } = o;
  return { id, p, ry, ech, pose, style, face, sq: squelette(p, ry, pose, ech, rx ?? 0), ...(rx ? { rx } : {}), ...r, etat: { ...(r.etat ?? {}), fond: r.figurant ?? r.etat?.fond } };
}

const ombre = (c: string, k = 0.78): string => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
function cheveux(L: ListeO, H: M4, st: Style): void {
  const c = st.poil, d = ombre(c, 0.74), l = ombre(c, 1.22);
  const B = (p: V3, s: V3, r?: V3, k = c) => bx(L, p, s, k, "mat", r, H, undefined, false);
  const casque = (bas: number, cotes = 0.32) => {
    B([0, 0.855, -0.03], [0.9, 0.17, 0.9]);
    B([0, 0.82 - bas / 2, -0.435], [0.88, bas, 0.11], undefined, d);
    for (const s of [-1, 1]) B([s * 0.435, 0.82 - cotes / 2, -0.1], [0.08, cotes, 0.62], undefined, d);
  };
  const frange = (n: number, h: number, pente = 0) => {
    for (let i = 0; i < n; i++) B([-0.36 + (i * 0.72) / (n - 1), 0.79 - h / 2 + 0.03 * alea(i), 0.435], [0.8 / n + 0.03, h + 0.05 * alea(i * 3), 0.09], [0, 0, pente + 0.12 * (alea(i * 7) - 0.5)], i % 3 === 1 ? l : c);
  };
  switch (st.coupe) {
    case "chauve": return;
    case "couronne":
      sp(L, [0, 0.78, -0.02], [0.8, 0.26, 0.8], st.peau, "peau", undefined, H);
      B([0, 0.42, -0.43], [0.86, 0.38, 0.12]);
      for (const s of [-1, 1]) sp(L, [s * 0.46, 0.5, -0.06], [0.2, 0.34, 0.44], c, "laine", undefined, H);
      return;
    case "tonsure":
      sp(L, [0, 0.78, -0.02], [0.8, 0.22, 0.8], st.peau, "peau", undefined, H);
      B([0, 0.46, -0.412], [0.83, 0.4, 0.04], undefined, d);
      for (const s of [-1, 1]) { B([s * 0.411, 0.5, -0.2], [0.03, 0.3, 0.42], undefined, d); B([s * 0.411, 0.44, 0.03], [0.026, 0.16, 0.1], undefined, d); }
      return;
    case "degrade":
      B([0, 0.87, -0.02], [0.84, 0.16, 0.86]);
      B([0, 0.93, 0.06], [0.7, 0.14, 0.7], [-0.08, 0, 0], l);
      B([0, 0.6, -0.41], [0.82, 0.42, 0.04], undefined, d);
      for (const s of [-1, 1]) B([s * 0.41, 0.66, -0.08], [0.035, 0.28, 0.62], undefined, d);
      frange(4, 0.1);
      return;
    case "meche":
      casque(0.6);
      for (let i = 0; i < 5; i++) B([-0.3 + i * 0.13, 0.86 - i * 0.025, 0.42], [0.2, 0.2, 0.12], [0.1, 0, -0.5 + i * 0.05], i % 2 ? l : c);
      return;
    case "petard":
      casque(0.6);
      for (let i = 0; i < 17; i++) {
        const x = -0.38 + 0.19 * (i % 5), z = 0.34 - 0.23 * Math.floor(i / 5) + 0.05 * alea(i);
        B([x, 0.99 + 0.06 * alea(i * 3), z], [0.15, 0.36 + 0.16 * alea(i * 5), 0.15], [(z - 0.05) * 1.3, 0.4, -x * 1.5], i % 3 ? c : l);
      }
      return;
    case "afro":
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4, y = 0.5 + 0.55 * (i / 25), r = 0.5 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.62) / 0.55) ** 2));
        const z = Math.cos(a) * r - 0.12;
        if (z > 0.3 && y < 0.8) continue;
        sp(L, [Math.sin(a) * r, y + 0.08, z], [0.36, 0.36, 0.36], i % 4 ? c : l, "laine", undefined, H);
      }
      B([0, 0.86, 0], [0.84, 0.16, 0.84]);
      return;
    case "boucles":
      casque(0.62, 0.4);
      for (let i = 0; i < 20; i++) sp(L, [-0.4 + 0.2 * (i % 5), 0.94 + 0.05 * alea(i), 0.4 - 0.27 * Math.floor(i / 5)], [0.25, 0.24, 0.25], i % 3 ? c : l, "laine", undefined, H);
      return;
    case "carre":
      casque(0.86, 0.8);
      for (const s of [-1, 1]) B([s * 0.46, 0.07, -0.06], [0.13, 0.13, 0.74], undefined, d);
      frange(5, 0.17);
      return;
    case "long":
      casque(1.15, 0.82);
      B([0, -0.32, -0.45], [0.8, 0.5, 0.1], [0.06, 0, 0], d);
      for (const s of [-1, 1]) B([s * 0.44, -0.1, 0.1], [0.1, 0.62, 0.22], [0, 0, s * 0.05]);
      frange(4, 0.12, 0.1);
      return;
    case "chignon":
      casque(0.6);
      sp(L, [0, 1.04, -0.26], [0.46, 0.42, 0.44], c, "mat", undefined, H);
      cy(L, [0, 0.93, -0.24], [0.34, 0.08, 0.34], st.c3 ?? "#E0506A", "tissu", [0.3, 0, 0], H, undefined, false);
      frange(4, 0.1);
      return;
    case "queue":
      casque(0.5);
      cy(L, [0, 0.72, -0.53], [0.2, 0.09, 0.2], st.c3 ?? "#E0506A", "tissu", [1.2, 0, 0], H, undefined, false);
      B([0, 0.46, -0.64], [0.24, 0.62, 0.22], [0.22, 0, 0]);
      B([0, 0.14, -0.7], [0.17, 0.3, 0.16], [0.1, 0, 0], l);
      frange(4, 0.1, 0.15);
      return;
    case "couettes":
    case "tresses":
      casque(0.55, 0.36);
      for (const s of [-1, 1]) {
        cy(L, [s * 0.5, 0.52, -0.16], [0.17, 0.09, 0.17], st.c3 ?? "#E0506A", "tissu", [0, 0, PI / 2 - s * 0.3], H, undefined, false);
        if (st.coupe === "couettes") { sp(L, [s * 0.64, 0.4, -0.18], [0.3, 0.46, 0.3], c, "mat", [0, 0, s * 0.3], H); continue; }
        for (let i = 0; i < 4; i++) sp(L, [s * (0.55 + 0.01 * i), 0.36 - i * 0.17, -0.12 + 0.03 * i], [0.2 - 0.02 * i, 0.21, 0.2 - 0.02 * i], i % 2 ? l : c, "mat", undefined, H);
      }
      frange(5, 0.15);
      return;
    default:
      casque(0.6);
      frange(4, 0.1);
  }
}

export function personnage(L: ListeO, a: ActeurM, T: number): void {
  const sq = a.sq as ReturnType<typeof squelette>;
  const st = a.style;
  const acc = st.acc ?? [];
  const B = (p: V3, s: V3, c: string, M: M4, r?: V3, k: Fam = "tissu") => bx(L, p, s, c, k, r, M, undefined, false);
  const assis = a.pose.jg[0] < -0.9 && a.pose.jd[0] < -0.9;
  const te = st.tenue;
  const boxe = te === "boxe", torseNu = boxe ? st.peau : st.haut; // `haut` = couleur du short quand le torse est nu
  const mh: Fam = boxe ? "peau" : st.mhaut ?? (te === "pull" ? "laine" : te === "veste" ? "cuir" : "tissu");
  const mb: Fam = st.mbas ?? "tissu";
  const c2 = st.c2 ?? ombre(st.haut, 1.35);
  const w = st.carrure ?? 1;
  // jambes et chaussures
  for (const [j, g, p] of [[sq.jambeG, sq.genouG, sq.piedG], [sq.jambeD, sq.genouD, sq.piedD]] as Array<[M4, M4, M4]>) {
    B([0, -0.2375, 0], [0.42, 0.5, 0.43], st.bas, j, undefined, mb);
    if (boxe || te === "peignoir") {
      if (boxe) { B([0, -0.17, 0], [0.5, 0.46, 0.53], st.bas, j, undefined, "lisse"); for (const s of [-1, 1]) B([s * 0.225, -0.17, 0], [0.07, 0.465, 0.2], c2, j, undefined, "lisse"); }
      B([0, -0.08, 0], [0.36, 0.3, 0.36], st.peau, g, undefined, "peau");
      B([0, -0.24, 0.005], [0.39, 0.24, 0.41], st.pied, g, undefined, "cuir");
      for (let i = 0; i < 3; i++) B([0, -0.17 - i * 0.07, 0.212], [0.2, 0.025, 0.02], "#F6F2EA", g, undefined, "mat");
    } else if (st.court || te === "robe") {
      B([0, -0.14, 0], [0.37, 0.42, 0.37], st.peau, g, undefined, "peau");
      B([0, -0.28, 0], [0.4, 0.12, 0.4], "#F4F0E8", g, undefined, "laine");
    } else {
      B([0, -0.15, 0], [0.405, 0.37, 0.41], st.bas, g, undefined, mb);
      B([0, -0.31, 0.005], [0.43, 0.06, 0.44], ombre(st.bas, 0.85), g, undefined, mb); // ourlet
    }
    B([0, -0.112, 0.06], [0.47, 0.05, 0.7], st.semelle ?? "#F2EEE6", p, undefined, "mat");
    B([0, -0.035, 0.0], [0.44, 0.13, 0.54], st.pied, p, undefined, "cuir");
    B([0, -0.055, 0.29], [0.42, 0.09, 0.2], st.pied, p, [0.12, 0, 0], "cuir");
    for (let i = 0; i < 3; i++) B([0, 0.026 - i * 0.012, 0.09 + i * 0.075], [0.22, 0.025, 0.03], "#F6F2EA", p, [0.1, 0, 0], "mat");
  }
  // bras et mains
  for (const [b, k, s] of [[sq.brasG, sq.coudeG, 1], [sq.brasD, sq.coudeD, -1]] as Array<[M4, M4, number]>) {
    B([0, -0.14, 0], [0.42, 0.54, 0.44], torseNu, b, undefined, mh);
    if (boxe) B([0, -0.13, 0], [0.35, 0.42, 0.36], st.peau, k, undefined, "peau");
    else if (st.bras || te === "tshirt" || te === "maillot") {
      B([0, -0.13, 0], [0.34, 0.42, 0.35], st.peau, k, undefined, "peau");
      B([0, -0.36, 0], [0.435, 0.06, 0.455], c2, b, undefined, mh);
    } else {
      B([0, -0.15, 0], [0.4, 0.38, 0.41], st.haut, k, undefined, mh);
      B([0, -0.33, 0], [0.42, 0.08, 0.43], te === "costume" ? "#F6F4EE" : c2, k, undefined, mh); // poignet
    }
    if (acc.includes("gants")) {
      const cg = st.c3 ?? "#B8262E";
      sp(L, [0, -0.52, 0.03], [0.52, 0.5, 0.56], cg, "lisse", undefined, k); // une seule boule lisse : une boîte à l'intérieur en ressortait en pointes
      sp(L, [-s * 0.2, -0.42, 0.16], [0.2, 0.32, 0.24], ombre(cg, 1.12), "lisse", [0.35, 0, 0], k);
      B([0, -0.29, 0], [0.42, 0.16, 0.43], "#F4F0E8", k, undefined, "cuir"); B([0, -0.29, 0.0], [0.43, 0.05, 0.44], cg, k, undefined, "cuir");
      continue;
    }
    B([0, -0.43, 0.01], [0.32, 0.17, 0.33], st.peau, k, undefined, "peau");
    B([-s * 0.13, -0.4, 0.19], [0.11, 0.13, 0.13], st.peau, k, [0.3, 0, 0], "peau"); // pouce
    if (acc.includes("montre") && s > 0) B([0, -0.33, 0], [0.44, 0.07, 0.45], "#2A2A30", k, undefined, "lisse");
  }
  // buste
  const T0 = sq.torse, N0 = sq.bassin;
  B([0, 0.5, 0], [0.94 * w, 1.0, 0.52 * w], torseNu, T0, undefined, mh);
  B([0, -0.05, 0], [0.92 * w, 0.24, 0.5 * w], st.bas, N0, undefined, boxe ? "lisse" : mb);
  B([0, 1.0, 0.0], [0.3, 0.1, 0.3], st.peau, T0, undefined, "peau"); // cou
  const zf = 0.26 * w;
  const bord = () => B([0, 0.03, 0], [0.96 * w, 0.09, 0.54 * w], c2, T0, undefined, mh);
  switch (te) {
    case "boxe": // pectoraux, sternum, abdominaux, large ceinture du short
      for (const s of [-1, 1]) { B([s * 0.215 * w, 0.73, zf + 0.005], [0.38 * w, 0.3, 0.05], ombre(st.peau, 1.06), T0, [-0.06, 0, 0], "peau"); for (let i = 0; i < 2; i++) B([s * 0.12, 0.47 - i * 0.14, zf + 0.002], [0.2, 0.115, 0.03], ombre(st.peau, 1.04), T0, undefined, "peau"); }
      B([0, 0.1, 0], [0.97 * w, 0.24, 0.56 * w], c2, T0, undefined, "tissu");
      break;
    case "peignoir":
      for (const s of [-1, 1]) B([s * 0.15, 0.62, zf + 0.02], [0.15, 0.78, 0.05], c2, T0, [0, 0, -s * 0.24], "lisse");
      B([0, 0.8, zf + 0.004], [0.22, 0.3, 0.03], st.peau, T0, undefined, "peau");
      B([0, 0.13, 0], [0.98 * w, 0.13, 0.57 * w], c2, T0, undefined, "lisse");
      B([0.12, -0.06, zf + 0.05], [0.09, 0.34, 0.04], c2, T0, [0, 0, 0.12], "lisse");
      if (!assis) { B([0, -0.3, 0], [1.0 * w, 0.6, 0.6 * w], st.haut, N0, undefined, mh); B([0, -0.6, 0], [1.02 * w, 0.08, 0.62 * w], c2, N0, undefined, "lisse"); }
      break;
    case "hoodie":
      bord();
      B([0, 0.95, -0.2], [0.72, 0.26, 0.3], ombre(st.haut, 0.9), T0, [0.25, 0, 0], mh);
      B([0, 0.93, 0.05], [0.58, 0.16, 0.5], ombre(st.haut, 0.88), T0, undefined, mh);
      B([0, 0.27, zf + 0.02], [0.58, 0.3, 0.07], ombre(st.haut, 0.92), T0, undefined, mh);
      for (const s of [-1, 1]) { B([s * 0.1, 0.76, zf + 0.03], [0.03, 0.24, 0.03], "#F4F0E6", T0, [0, 0, s * 0.06], "mat"); B([s * 0.107, 0.63, zf + 0.03], [0.045, 0.05, 0.04], c2, T0, undefined, "metal"); }
      break;
    case "tshirt":
    case "maillot":
      B([0, 0.95, 0.02], [0.52, 0.1, 0.54 * w], c2, T0, undefined, mh);
      if (te === "maillot") for (const s of [-1, 1]) B([s * 0.36, 0.5, 0], [0.1, 1.01, 0.535 * w], c2, T0, undefined, mh);
      break;
    case "pull":
      bord();
      B([0, 0.97, 0.01], [0.56, 0.15, 0.5], c2, T0, undefined, "laine");
      if (st.c3) for (const y of [0.42, 0.6]) B([0, y, 0], [0.955 * w, 0.09, 0.535 * w], st.c3, T0, undefined, "laine");
      break;
    case "pyjama":
    case "chemise":
    case "blouse":
      B([0, 0.5, zf + 0.005], [0.09, 0.98, 0.03], ombre(st.haut, 0.92), T0);
      for (let i = 0; i < 4; i++) sp(L, [0, 0.84 - i * 0.22, zf + 0.025], [0.055, 0.055, 0.03], c2, "lisse", undefined, T0);
      for (const s of [-1, 1]) B([s * 0.15, 0.95, zf - 0.02], [0.26, 0.13, 0.09], c2, T0, [0.2, 0, s * -0.35]);
      B([0.24, 0.66, zf + 0.01], [0.24, 0.24, 0.03], ombre(st.haut, 0.94), T0);
      if (te === "blouse" && !assis) B([0, -0.3, 0], [0.99 * w, 0.62, 0.58 * w], st.haut, N0);
      break;
    case "costume":
      B([0, 0.68, zf + 0.005], [0.34, 0.62, 0.03], "#F6F4EE", T0);
      for (const s of [-1, 1]) { B([s * 0.2, 0.64, zf + 0.02], [0.17, 0.66, 0.05], ombre(st.haut, 1.2), T0, [0, 0, -s * 0.24]); B([s * 0.11, 0.97, zf - 0.02], [0.18, 0.1, 0.09], "#FFFFFF", T0, [0.2, 0, s * -0.4]); }
      sp(L, [0, 0.3, zf + 0.03], [0.06, 0.06, 0.03], "#1A1A20", "lisse", undefined, T0);
      break;
    case "veste":
    case "manteau":
      B([0, 0.5, zf + 0.005], [0.2, 0.98, 0.03], c2, T0);
      for (const s of [-1, 1]) { B([s * 0.12, 0.5, zf + 0.02], [0.05, 0.98, 0.03], "#C8CCD4", T0, undefined, "metal"); B([s * 0.23, 0.9, zf + 0.01], [0.24, 0.24, 0.07], ombre(st.haut, 1.18), T0, [0.1, 0, s * 0.4], mh); B([s * 0.29, 0.26, zf + 0.015], [0.22, 0.05, 0.03], ombre(st.haut, 0.7), T0, [0, 0, s * 0.2], mh); }
      if (te === "manteau" && !assis) B([0, -0.34, 0], [1.0 * w, 0.7, 0.6 * w], st.haut, N0, undefined, mh);
      else bord();
      break;
    case "salopette":
      for (const s of [-1, 1]) { B([s * 0.26, 0.82, 0], [0.11, 0.42, 0.56 * w], st.bas, T0, undefined, mb); sp(L, [s * 0.26, 0.68, zf + 0.04], [0.09, 0.09, 0.05], "#E8C050", "metal", undefined, T0); }
      B([0, 0.4, 0], [0.96 * w, 0.52, 0.54 * w], st.bas, T0, undefined, mb);
      B([0, 0.44, zf + 0.03], [0.34, 0.26, 0.03], ombre(st.bas, 1.2), T0, undefined, mb);
      B([0, 0.96, 0.01], [0.54, 0.12, 0.5], c2, T0, undefined, mh);
      break;
    case "tablier":
      B([0, 0.42, zf + 0.015], [0.74, 0.84, 0.04], c2, T0);
      for (const s of [-1, 1]) B([s * 0.29, 0.9, 0], [0.08, 0.22, 0.56 * w], c2, T0);
      B([0, 0.16, 0], [0.96 * w, 0.07, 0.545 * w], ombre(c2, 0.85), T0);
      if (!assis) B([0, -0.26, 0.3 * w], [0.82, 0.56, 0.04], c2, N0);
      break;
    case "robe":
      B([0, 0.95, 0.02], [0.5, 0.1, 0.5], c2, T0);
      B([0, 0.12, 0], [0.97 * w, 0.11, 0.55 * w], c2, T0);
      break;
  }
  const jupe = st.jupe ?? (te === "robe" ? st.haut : undefined);
  if (jupe) {
    if (!assis) { B([0, -0.17, 0], [1.0, 0.3, 0.6], jupe, N0, undefined, mh); B([0, -0.4, 0], [1.12, 0.26, 0.72], jupe, N0, undefined, mh); B([0, -0.52, 0], [1.14, 0.04, 0.74], c2, N0, undefined, mh); }
    else for (const j of [sq.jambeG, sq.jambeD]) B([0, -0.2, 0], [0.5, 0.46, 0.5], jupe, j, undefined, mh);
  }
  if (acc.includes("sac")) {
    B([0, 0.52, -0.42 * w], [0.76, 0.84, 0.32], st.c3 ?? "#C84A3A", T0);
    B([0, 0.36, -0.6 * w], [0.54, 0.4, 0.1], ombre(st.c3 ?? "#C84A3A", 0.85), T0);
    for (const s of [-1, 1]) B([s * 0.3, 0.6, 0.0], [0.11, 0.82, 0.57 * w], ombre(st.c3 ?? "#C84A3A", 0.7), T0);
  }
  if (acc.includes("cravate")) { B([0, 0.9, zf + 0.03], [0.12, 0.1, 0.05], st.c3 ?? "#B02A3A", T0); B([0, 0.62, zf + 0.03], [0.14, 0.5, 0.04], st.c3 ?? "#B02A3A", T0); }
  if (acc.includes("noeud")) { for (const s of [-1, 1]) B([s * 0.13, 0.92, zf + 0.05], [0.22, 0.18, 0.08], st.c3 ?? "#D0263A", T0, [0, 0, s * 0.2]); B([0, 0.92, zf + 0.06], [0.09, 0.11, 0.09], ombre(st.c3 ?? "#D0263A", 0.8), T0); }
  if (acc.includes("medaille")) { for (const s of [-1, 1]) B([s * 0.13, 0.74, zf + 0.045], [0.07, 0.5, 0.025], "#2E5AA8", T0, [0, 0, s * -0.27], "tissu"); cy(L, [0, 0.45, zf + 0.075], [0.25, 0.045, 0.25], "#F2C040", "metal", [PI / 2, 0, 0], T0, undefined, false); }
  if (acc.includes("echarpe")) { B([0, 1.0, 0.0], [0.72, 0.22, 0.68], st.c3 ?? "#D85A3A", T0, undefined, "laine"); B([0.2, 0.66, zf + 0.06], [0.24, 0.62, 0.08], st.c3 ?? "#D85A3A", T0, [0, 0, 0.06], "laine"); }
  // tête
  const H = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, H, undefined, "peau");
  for (const s of [-1, 1]) B([s * 0.42, 0.4, -0.02], [0.08, 0.2, 0.17], ombre(st.peau, 0.95), H, undefined, "peau");
  B([0, 0.31, 0.42], [0.12, 0.12, 0.09], ombre(st.peau, 1.02), H, undefined, "peau");
  const chapeau = acc.some((x) => ["casquette", "bonnet", "toque", "chapeau", "beret"].includes(x));
  cheveux(L, H, st.coupe === "petard" && chapeau ? { ...st, coupe: "court" } : st);
  const cc = st.c3 ?? "#2E4A9A";
  if (acc.includes("casquette")) { B([0, 0.93, -0.02], [0.94, 0.26, 0.94], cc, H); B([0, 0.83, 0.62], [0.78, 0.06, 0.46], ombre(cc, 0.8), H, [0.12, 0, 0]); sp(L, [0, 1.07, -0.02], [0.1, 0.05, 0.1], ombre(cc, 0.7), "mat", undefined, H); }
  if (acc.includes("bonnet")) { B([0, 0.96, -0.02], [0.96, 0.34, 0.96], cc, H, undefined, "laine"); B([0, 0.79, -0.02], [1.0, 0.16, 1.0], c2, H, undefined, "laine"); sp(L, [0, 1.24, -0.02], [0.3, 0.3, 0.3], c2, "laine", undefined, H); }
  if (acc.includes("chapeau")) { B([0, 0.87, 0.02], [1.24, 0.07, 1.24], cc, H); B([0, 1.12, 0], [0.86, 0.46, 0.86], cc, H); B([0, 0.97, 0], [0.88, 0.12, 0.88], c2, H); }
  if (acc.includes("beret")) { sp(L, [0.08, 0.93, -0.02], [1.12, 0.32, 1.1], cc, "tissu", [0, 0, -0.12], H); cy(L, [0.06, 1.1, -0.02], [0.05, 0.1, 0.05], cc, "tissu", undefined, H, undefined, false); }
  if (acc.includes("toque")) { B([0, 0.95, 0], [0.88, 0.24, 0.88], "#FFFFFF", H); sp(L, [0, 1.22, 0], [1.06, 0.5, 1.06], "#FFFFFF", "tissu", undefined, H); }
  if (acc.includes("bandeau")) B([0, 0.74, 0], [0.92, 0.11, 0.94], cc, H, undefined, "laine");
  if (acc.includes("casque")) { for (const s of [-1, 1]) { cy(L, [s * 0.48, 0.42, 0], [0.36, 0.13, 0.36], cc, "lisse", [0, 0, PI / 2], H, undefined, false); } B([0, 0.98, 0], [1.0, 0.07, 0.16], ombre(cc, 0.7), H, undefined, "lisse"); for (const s of [-1, 1]) B([s * 0.49, 0.74, 0], [0.06, 0.5, 0.13], ombre(cc, 0.7), H, undefined, "lisse"); }
  if (acc.includes("boucles")) for (const s of [-1, 1]) sp(L, [s * 0.46, 0.27, 0.02], [0.08, 0.12, 0.08], "#F0C850", "metal", undefined, H);
  const f = a.face;
  const traits = acc.includes("lunettes") && !(f.traits ?? []).includes("lunettes") ? [...(f.traits ?? []), "lunettes" as const] : f.traits;
  pq(L, [0, 0.4, 0.4025], [0.79, 0.79], texVisage({ peau: st.peau, yeux: f.yeux, regard: f.regard ? [Math.round(f.regard[0] * 5) / 5, Math.round(f.regard[1] * 5) / 5] : undefined, sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, traits, poil: st.poil, iris: st.iris, larmes: f.larmes, ph: f.larmes ? Math.floor(T * 8) % 8 : undefined }), { M: H, rug: 0.62 });
  a.plus?.(L, sq, T);
}
/** Repère de la main (paume) : pour poser un objet tenu. */
export const paume = (sq: ReturnType<typeof squelette>, cote: "g" | "d", p: V3 = [0, 0, 0], r?: V3): M4 => tr(cote === "g" ? sq.coudeG : sq.coudeD, [p[0], -0.5 + p[1], 0.06 + p[2]], r);
