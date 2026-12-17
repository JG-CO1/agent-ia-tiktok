/**
 * « Règle n°12 » (ombres) — les personnages (boîtes, cylindres, sphères ; visages en texture expressive) et leurs OMBRES VIVANTES :
 * la même silhouette, construite sur le même squelette et la même pose, aplatie sur le sol (ou un toit, l'eau, une vitrine) et dessinée en noir
 * mat sans éclairage. La LAISSE est un tube rouge vif du poignet droit au cou de l'ombre. Les personnages ne projettent aucune autre ombre
 * (famille `sans`) ; la mère « à moitié effacée » et le passant qu'on efface sont translucides (famille `pale`).
 * Silhouettes lisibles en ombre chinoise : la MÈRE a de longs cheveux détachés qui débordent des épaules et une robe évasée jusqu'aux chevilles ;
 * le NARRATEUR, cheveux courts, ciré jaune à capuche ; le vieux monsieur, un chapeau ; la fleuriste, un foulard noué. Aucun logo, aucune marque.
 */
import * as THREE from "three";
import type { Act, Laisse, Ombre, Role } from "./histoire";
import { projette } from "./histoire";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { PI, alea, pt, squelette, tr, type M4, type Pose, type V3 } from "./poses";
import { texEtoile, texVisage } from "./toile";

export const C = {
  cire: "#F2C230",
  cireF: "#D29E16",
  pantalon: "#646A74",
  bottes: "#2F7A4A",
  roux: "#C4542A",
  peauF: "#F2C8A6",
  robe: "#1C2A5A",
  robeF: "#141F46",
  chale: "#EFE4CC",
  brun: "#5A3624",
  peauM: "#EEC6A4",
  laisse: "#E0242C",
  noir: "#07070B",
};
const HAUTS = ["#4F8FC8", "#D86A7A", "#6CB27A", "#9A84D8", "#E8A23C", "#3EA8A0", "#C9624B", "#5C7FD0", "#B86DC8", "#E07C4A"];
const BAS = ["#33405E", "#5A4A3A", "#2E3A4A", "#6A5A4A", "#4A3E5E"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#C99A4A", "#5A3A2A", "#8A8A8A", "#B8562E"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

type Sq = ReturnType<typeof squelette>;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; jupe?: string; longue?: boolean; poil: string };
function style(role: Role, v: number): Style {
  const peau = PEAUX[v % PEAUX.length];
  const haut = HAUTS[v % HAUTS.length];
  const bas = BAS[v % BAS.length];
  const s: Style = { peau, haut, manche: haut, cuisse: bas, mollet: bas, pied: "#2A2622", poil: CHEVEUX[v % CHEVEUX.length] };
  switch (role) {
    case "fils":
      return { peau: C.peauF, haut: C.cire, manche: C.cire, cuisse: C.pantalon, mollet: C.pantalon, pied: C.bottes, poil: C.roux };
    case "mere":
      return { peau: C.peauM, haut: C.robe, manche: C.robe, cuisse: C.robe, mollet: C.peauM, pied: "#3A2A24", jupe: C.robe, longue: true, poil: C.brun };
    case "vieux":
      return { ...s, peau: "#EAC0A0", haut: "#7A5A3E", manche: "#7A5A3E", cuisse: "#4A4A52", mollet: "#4A4A52", poil: "#CFCAC4" };
    case "vieille":
      return { ...s, peau: "#F0CDB0", haut: "#8A6AA0", manche: "#8A6AA0", cuisse: "#8A6AA0", mollet: "#E8C4A8", jupe: "#6E5288", longue: true, poil: "#D8D4D0" };
    case "fleuriste":
      return { ...s, peau: "#E2B08A", haut: "#E8E2D2", manche: "#E8E2D2", cuisse: "#3E7A4E", mollet: "#E2B08A", jupe: "#3E7A4E", poil: "#3A2A20" };
    case "musicien":
      return { ...s, haut: v % 2 ? "#C83A3A" : "#2E5A9A", manche: "#F2EEE4", cuisse: "#2E3A4A", mollet: "#2E3A4A", poil: "#2A1E18" };
    case "enfant": {
      const h = ["#FF5A6E", "#4FC3F7", "#FFC93C", "#7FD6A0", "#B08AF0", "#FF8A50"][v % 6];
      return { ...s, peau: PEAUX[(v * 2 + 1) % PEAUX.length], haut: h, manche: h, cuisse: ["#3E5EA8", "#5A4A3A", "#3A3A44"][v % 3], mollet: ["#3E5EA8", "#5A4A3A", "#3A3A44"][v % 3], poil: CHEVEUX[(v + 3) % CHEVEUX.length] };
    }
    case "bebe":
      return { peau: "#F6D6BC", haut: "#FFF8EE", manche: "#FFF8EE", cuisse: "#FFF8EE", mollet: "#FFF8EE", pied: "#FFF8EE", poil: "#C8562A" };
    default:
      return v % 3 === 1 ? { ...s, jupe: BAS[(v + 2) % BAS.length] } : s;
  }
}

/**
 * Le CORPS (personnage ou silhouette) : `noir` = couleur unique de la silhouette (ombre), sinon les couleurs du rôle. `fam` = famille de
 * matériau. Les volumes qui comptent pour l'ombre chinoise (cheveux longs, robe évasée, chapeau, foulard) sont les mêmes dans les deux cas.
 */
function corps(L: ListeO, sq: Sq, role: Role, v: number, fam: Fam, noir?: string): void {
  const st = style(role, v);
  const c = (x: string) => noir ?? x;
  const lum = noir ? 1 : undefined;
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3) => bx(L, p, s, c(col), fam, r, M, lum);
  const longue = !!st.longue;
  // jambes (bottes / chaussures) et bras
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.44, 0.475, 0.44], st.cuisse, j);
    B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g);
    if (role === "fils") {
      B([0, -0.2, 0.0], [0.5, 0.42, 0.5], st.pied, g);
      B([0, -0.43, 0.08], [0.52, 0.1, 0.72], "#215A36", g);
    } else B([0, -0.42, 0.07], [0.46, 0.12, 0.66], st.pied, g);
  }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    B([0, -0.15, 0], [0.42, 0.5, 0.42], st.haut, b);
    B([0, -0.17, 0], [0.41, 0.34, 0.41], st.manche, k);
    B([0, -0.435, 0], [0.38, 0.15, 0.38], st.peau, k);
  }
  // torse, bassin, jupe / robe évasée
  B([0, 0.5, 0], [0.9, 1.0, 0.46], st.haut, sq.torse);
  if (st.jupe) {
    if (longue) {
      B([0, -0.16, 0], [1.0, 0.4, 0.56], st.jupe, sq.bassin);
      B([0, -0.5, 0], [1.22, 0.36, 0.64], st.jupe, sq.bassin);
      B([0, -0.8, 0], [1.62, 0.28, 0.76], role === "mere" ? C.robeF : st.jupe, sq.bassin);
    } else {
      B([0, -0.24, 0], [1.02, 0.5, 0.56], st.jupe, sq.bassin);
      B([0, -0.48, 0], [1.14, 0.12, 0.62], st.jupe, sq.bassin);
    }
  } else B([0, -0.02, 0], [0.93, 0.12, 0.48], st.cuisse, sq.bassin);
  // tête
  const H = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, H);
  switch (role) {
    case "fils": {
      // cheveux roux courts en épis ; ciré jaune : capuche rabattue dans le dos, boutons, rabat
      B([0, 0.84, -0.02], [0.88, 0.16, 0.88], st.poil, H);
      B([0, 0.6, -0.43], [0.88, 0.5, 0.08], st.poil, H);
      for (const s of [-1, 1]) B([s * 0.43, 0.66, -0.08], [0.06, 0.34, 0.6], st.poil, H);
      for (let i = 0; i < 5; i++) B([-0.3 + i * 0.15, 0.95, 0.12 - (i % 2) * 0.2], [0.16, 0.16, 0.16], st.poil, H, [0.3, 0, (i - 2) * 0.2]);
      B([0, 0.98, -0.3], [0.8, 0.26, 0.28], C.cireF, sq.torse, [-0.3, 0, 0]);
      if (!noir) for (let i = 0; i < 3; i++) sp(L, [0.12, 0.78 - i * 0.24, 0.245], [0.07, 0.07, 0.03], "#2A2A2E", fam, undefined, sq.torse);
      B([0, -0.08, 0], [0.96, 0.24, 0.5], C.cire, sq.bassin);
      break;
    }
    case "mere": {
      // longs cheveux bruns détachés, soulevés par le vent du canal : une longue mèche qui s'envole sur le côté (lisible en ombre chinoise)
      B([0, 0.85, -0.02], [0.9, 0.16, 0.9], st.poil, H);
      B([0, 0.28, -0.46], [0.92, 1.0, 0.12], st.poil, H);
      for (const s of [-1, 1]) B([s * 0.47, 0.4, -0.08], [0.12, 0.8, 0.62], st.poil, H);
      if (noir) {
        // en ombre chinoise : la mèche s'envole franchement (la silhouette se lit au premier coup d'œil)
        B([0.66, 0.34, -0.2], [0.44, 0.5, 0.32], st.poil, H, [0, 0, -0.45]);
        B([1.0, 0.08, -0.26], [0.5, 0.36, 0.26], st.poil, H, [0, 0, -0.65]);
        B([1.32, -0.2, -0.3], [0.42, 0.24, 0.2], st.poil, H, [0, 0, -0.85]);
      } else {
        // en volume : les longues mèches retombent sur l'épaule, à peine soulevées
        B([0.56, -0.12, -0.18], [0.24, 0.8, 0.44], st.poil, H, [0, 0, -0.18]);
      }
      B([-0.54, -0.02, -0.14], [0.22, 0.72, 0.42], st.poil, H, [0, 0, -0.1]);
      B([0.12, 0.78, 0.42], [0.58, 0.14, 0.07], st.poil, H, [0, 0, -0.12]);
      // châle crème sur les épaules
      B([0, 0.86, -0.02], [1.02, 0.26, 0.54], C.chale, sq.torse);
      for (const s of [-1, 1]) B([s * 0.3, 0.55, 0.22], [0.3, 0.5, 0.06], C.chale, sq.torse, [0, 0, s * 0.25]);
      break;
    }
    case "vieux": {
      // chapeau à bord (lisible en silhouette), moustache
      B([0, 0.58, -0.43], [0.86, 0.34, 0.08], st.poil, H);
      cy(L, [0, 0.86, 0], [1.3, 0.06, 1.3], c("#2E2A28"), fam, undefined, H, lum);
      cy(L, [0, 1.08, 0], [0.82, 0.42, 0.82], c("#2E2A28"), fam, undefined, H, lum);
      if (!noir) B([0, 0.27, 0.43], [0.5, 0.1, 0.06], "#D8D2CC", H);
      break;
    }
    case "vieille": {
      // chignon gris
      B([0, 0.85, -0.02], [0.9, 0.16, 0.9], st.poil, H);
      B([0, 0.55, -0.43], [0.9, 0.62, 0.1], st.poil, H);
      sp(L, [0, 0.95, -0.36], [0.5, 0.46, 0.46], c(st.poil), fam, undefined, H, lum);
      break;
    }
    case "fleuriste": {
      // foulard noué (pointe derrière), tablier
      B([0, 0.86, -0.02], [0.94, 0.2, 0.94], "#D8504A", H);
      B([0, 0.6, -0.46], [0.9, 0.5, 0.1], "#D8504A", H);
      B([0, 0.3, -0.56], [0.24, 0.3, 0.14], "#D8504A", H, [0.4, 0, PI / 4]);
      if (!noir) B([0, 0.25, 0.25], [0.7, 0.7, 0.03], "#3E7A4E", sq.torse);
      break;
    }
    case "musicien": {
      B([0, 0.6, -0.43], [0.88, 0.42, 0.08], st.poil, H);
      cy(L, [0.06, 0.9, 0], [0.98, 0.16, 0.98], c("#2A2A36"), fam, [0.12, 0, 0.1], H, lum);
      break;
    }
    case "bebe": {
      B([0, 0.84, 0], [0.84, 0.14, 0.84], st.poil, H);
      break;
    }
    default: {
      const lng = v % 4 === 1 ? 0.3 : 0;
      B([0, 0.84, -0.02], [0.88, 0.16, 0.88], st.poil, H);
      B([0, 0.55 - lng / 2, -0.43], [0.88, 0.58 + lng, 0.1], st.poil, H);
      for (const s of [-1, 1]) B([s * 0.43, 0.6 - lng / 2, -0.1], [0.08, 0.46 + lng, 0.62], st.poil, H);
      if (v % 4 === 0) cy(L, [0, 0.95, 0], [0.96, 0.14, 0.96], c(HAUTS[(v + 5) % HAUTS.length]), fam, undefined, H, lum);
      if (v % 4 === 2) cy(L, [0, 0.92, 0], [1.0, 0.18, 1.0], c("#2E3A4A"), fam, [0.15, 0, 0], H, lum);
    }
  }
}
/** Objets tenus (accordéon, tambour, bouquet, canne) : aussi dans l'ombre. */
function objets(L: ListeO, sq: Sq, tient: Act["tient"], fam: Fam, noir?: string): void {
  const c = (x: string) => noir ?? x;
  const lum = noir ? 1 : undefined;
  const mainD = tr(sq.coudeD, [0, -0.5, 0.04]);
  const mainG = tr(sq.coudeG, [0, -0.5, 0.04]);
  if (tient === "accordeon") {
    const g = pt(mainG, [0, 0, 0]);
    const d = pt(mainD, [0, 0, 0]);
    const w = Math.max(0.3, Math.min(1.2, Math.hypot(g[0] - d[0], g[1] - d[1], g[2] - d[2]) - 0.1));
    const A = tr(sq.torse, [0, 0.35, 0.5]);
    for (const s of [-1, 1]) bx(L, [s * (w / 2 + 0.05), 0, 0], [0.16, 0.6, 0.34], c(s > 0 ? "#2A2A36" : "#C83A3A"), noir ? fam : "lisse", undefined, A, lum);
    for (let i = 0; i < 6; i++) bx(L, [-w / 2 + (w * (i + 0.5)) / 6, 0, 0], [w / 6 - 0.02, 0.56, 0.3], c(i % 2 ? "#F2EEE4" : "#8A2A2A"), fam, undefined, A, lum);
  } else if (tient === "tambour") {
    const A = tr(sq.torse, [0, -0.1, 0.62]);
    cy(L, [0, 0, 0], [0.9, 0.5, 0.9], c("#C8402E"), noir ? fam : "lisse", undefined, A, lum);
    if (!noir) for (const y of [-0.26, 0.26]) cy(L, [0, y, 0], [0.94, 0.04, 0.94], "#F2E6C8", "lisse", undefined, A);
  } else if (tient === "fleurs") {
    const A = tr(mainG, [0, 0.1, 0.05]);
    cy(L, [0, -0.05, 0], [0.12, 0.4, 0.12], c("#4A8A3A"), fam, undefined, A, lum);
    for (let i = 0; i < 5; i++) sp(L, [Math.sin(i * 1.3) * 0.14, 0.2 + 0.04 * (i % 2), Math.cos(i * 1.3) * 0.14], [0.18, 0.18, 0.18], c(["#FF5A7A", "#FFD24A", "#FF8AC8", "#FFFFFF", "#E8402E"][i]), fam, undefined, A, lum);
  } else if (tient === "canne") {
    const a = pt(mainG, [0, 0, 0]);
    tube(L, a, [a[0], 0.02, a[2] + 0.12], 0.07, c("#5A3A22"), fam, lum);
  }
}

// ================================================================== Personnage
/** Dessine un personnage (famille `sans` ; `pale` s'il est en partie effacé). */
export function figure(L: ListeO, a: Act): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const fam: Fam = (a.opac ?? 1) < 0.98 ? "pale" : "sans";
  corps(L, sq, a.role, a.v, fam);
  objets(L, sq, a.tient, fam);
  const st = style(a.role, a.v);
  const iris = a.role === "mere" ? "#5A3A2A" : a.role === "fils" ? "#4A6A3A" : undefined;
  const traits = a.role === "mere" ? [...(a.face.traits ?? []), "cils" as const] : a.role === "fils" ? [...(a.face.traits ?? []), "taches" as const] : a.face.traits;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits, poil: st.poil, iris }), { M: sq.tete, ...(fam === "pale" ? { opac: Math.round((a.opac ?? 1) * 20) / 20 } : {}) });
}

// ================================================================== Ombres vivantes
const P = new THREE.Matrix4();
/** Matrice de projection d'une ombre : repère local du personnage (pieds à l'origine) → surface (x → Lat·w, y → U·s, z → normale écrasée). */
function matOmbre(o: Ombre): M4 {
  P.set(o.Lat[0] * o.w, o.U[0] * o.s, o.Nn[0] * 0.004, o.O[0], o.Lat[1] * o.w, o.U[1] * o.s, o.Nn[1] * 0.004, o.O[1], o.Lat[2] * o.w, o.U[2] * o.s, o.Nn[2] * 0.004, o.O[2], 0, 0, 0, 1);
  return P;
}
/** Dessine une ombre vivante : la silhouette de sa `forme`, noire, aplatie sur sa surface. */
export function ombre(L: ListeO, o: Ombre, T: number, cam?: V3): void {
  const sq0 = squelette([0, 0, 0], o.th, o.pose, o.ech, 0);
  const Pm = matOmbre(o).clone();
  const m = (x: M4) => x.clone().premultiply(Pm);
  const sq: Sq = { racine: m(sq0.racine), bassin: m(sq0.bassin), torse: m(sq0.torse), tete: m(sq0.tete), brasG: m(sq0.brasG), coudeG: m(sq0.coudeG), brasD: m(sq0.brasD), coudeD: m(sq0.coudeD), jambeG: m(sq0.jambeG), genouG: m(sq0.genouG), jambeD: m(sq0.jambeD), genouD: m(sq0.genouD) };
  corps(L, sq, o.forme, o.v, "lum", C.noir);
  // lueur dorée (l'ombre qui trouve sa place, l'ombre donnée) : étincelles sur le contour
  const lu = o.lueur ?? 0;
  if (lu > 0.04 && cam) {
    for (let i = 0; i < 14; i++) {
      const u = (T * 0.8 + alea(i * 3.1)) % 1;
      const q: V3 = [(alea(i * 5.3) - 0.5) * 1.6, 0.2 + alea(i * 7.7) * 2.7 + u * 0.4, 0.5];
      const p = projette(o, q);
      const n = o.Nn;
      etincelle(L, [p[0] + n[0] * (0.1 + 0.5 * u), p[1] + n[1] * (0.1 + 0.5 * u), p[2] + n[2] * (0.1 + 0.5 * u)], 0.34 * (1 - 0.5 * u), Math.min(1.6, 1.6 * lu * (1 - u)), cam);
    }
  }
}
/** Une laisse : tube rouge vif (polyligne). */
export function laisse(L: ListeO, l: Laisse): void {
  const ep = l.ep ?? 0.07;
  for (let i = 1; i < l.pts.length; i++) tube(L, l.pts[i - 1], l.pts[i], ep, C.laisse, "sans");
  // petite boucle au poignet
  if (l.pts.length > 1) sp(L, l.pts[0], [0.14, 0.14, 0.14], "#B81E24", "sans");
}
/** Une étincelle dorée (plaque additive tournée vers la caméra). */
export function etincelle(L: ListeO, p: V3, s: number, f: number, cam: V3): void {
  const q = Math.round(f * 10) / 10;
  if (q <= 0 || s <= 0.01) return;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  pq(L, p, [s, s], texEtoile(), { r: [rx, ry, 0], brut: q, additif: true });
}
export type { Pose };
