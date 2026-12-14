/**
 * « Règle n°11 » (plomb) — les personnages, en boîtes, cylindres, sphères et plaques (cf. objets.tsx), ≈ 2,8 u de haut, visages en texture
 * expressive (toile.ts), et leurs accessoires : CHAUSSURES DE PLOMB grises (tout le monde), SABOTS DE FONTE noirs à rivets (la mère), chaussettes
 * rayées rouge et blanc (pieds nus), boucles noires, chignon auburn, gilet crème, robe de mariée et voile, nœud papillon, marcel et moustache,
 * accordéon, ballons, cordes, et les ÉTINCELLES DORÉES sous les pieds de ceux qui décollent. Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, sp, type ListeP } from "./objets";
import { PI, alea, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texEtoile, texVisage } from "./toile";

export const C = {
  sweat: "#FF8A2A",
  sweatF: "#E06A12",
  short: "#2F5FB0",
  boucles: "#17141A",
  peauF: "#E6B48E",
  robe: "#1F5A3E",
  robeF: "#174630",
  gilet: "#F3E6C8",
  giletF: "#DCCBA6",
  auburn: "#A0461E",
  peauM: "#F0C6A2",
  plomb: "#A4ABB4",
  plombF: "#5A6068",
  fonte: "#1C1D21",
  rivet: "#7A7E86",
};
const HAUTS = ["#4FA3E0", "#E86A8A", "#6CC28A", "#A88AE8", "#F2B03C", "#3EB8B0", "#E2725B", "#5C8FE0", "#C77DD8", "#F28C5A", "#7FC8E8", "#9CCB5A"];
const BAS = ["#3A4A6E", "#5A4A3A", "#2E3A4A", "#6A5A4A", "#4A3E5E"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#C99A4A", "#5A3A2A", "#8A8A8A", "#B8562E"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

type Sq = ReturnType<typeof squelette>;
/** Segment fin (corde, ficelle) de a à b. */
export function seg(L: ListeP, a: V3, b: V3, ep: number, c: string): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const l = Math.hypot(dx, dy, dz);
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  L.b.push({ m: tr(null, m, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], [ep, ep, l], "YXZ"), c, k: "mat" });
}
/** Chaussure (repère : bas de jambe) : plomb gris, fonte noire à rivets, ou pied nu en chaussette rayée. */
function chaussure(L: ListeP, g: M4, pieds: "plomb" | "fonte" | "nus"): void {
  if (pieds === "plomb") {
    bx(L, [0, -0.44, 0.07], [0.62, 0.07, 0.8], C.plombF, "lisse", undefined, g);
    bx(L, [0, -0.31, 0.06], [0.56, 0.2, 0.72], C.plomb, "metal", undefined, g);
    bx(L, [0, -0.2, -0.02], [0.5, 0.06, 0.5], C.plombF, "lisse", undefined, g);
    for (const z of [0.12, 0.26]) bx(L, [0, -0.205, z], [0.34, 0.03, 0.04], "#EDEAE4", "mat", undefined, g);
  } else if (pieds === "fonte") {
    bx(L, [0, -0.43, 0.08], [0.72, 0.09, 0.94], "#0E0F12", "lisse", undefined, g);
    bx(L, [0, -0.29, 0.07], [0.68, 0.22, 0.86], C.fonte, "metal", undefined, g);
    bx(L, [0, -0.16, -0.02], [0.6, 0.06, 0.56], "#2A2B30", "lisse", undefined, g);
    // sangle et rivets
    bx(L, [0, -0.19, 0.2], [0.62, 0.05, 0.12], "#3A2A20", "mat", undefined, g);
    for (const s of [-1, 1]) for (const z of [-0.15, 0.1, 0.35]) sp(L, [s * 0.35, -0.3, z], [0.07, 0.07, 0.07], C.rivet, "metal", undefined, g);
  } else {
    // chaussette rayée rouge et blanc (pied et cheville)
    bx(L, [0, -0.405, 0.05], [0.44, 0.14, 0.54], "#F4F0EA", "mat", undefined, g);
    for (const z of [-0.1, 0.08, 0.24]) bx(L, [0, -0.402, z], [0.452, 0.148, 0.06], "#D8333A", "mat", undefined, g);
    for (const y of [-0.3, -0.22]) bx(L, [0, y, 0], [0.47, 0.05, 0.47], "#D8333A", "mat", undefined, g);
    bx(L, [0, -0.26, 0], [0.465, 0.03, 0.465], "#F4F0EA", "mat", undefined, g);
  }
}
function membres(L: ListeP, sq: Sq, haut: string, cuisse: string, mollet: string, pieds: "plomb" | "fonte" | "nus", peau: string, manche = haut, mains = peau): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], cuisse, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], mollet, "mat", undefined, g);
    chaussure(L, g, pieds);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], mains, "mat", undefined, c);
  }
}
function cheveux(L: ListeP, H: M4, c: string, long = 0, frange = true): void {
  bx(L, [0, 0.85, -0.02], [0.9, 0.16, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.55 - long / 2, -0.43], [0.9, 0.58 + long, 0.1], c, "mat", undefined, H);
  bx(L, [0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  bx(L, [-0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  if (frange) bx(L, [0.06, 0.76, 0.42], [0.82, 0.14, 0.07], c, "mat", [0, 0, -0.06], H);
}

// ================================================================== Personnage
export function figure(L: ListeP, a: Act, T = 0, cam?: V3): void {
  const ech = a.ech ?? 1;
  const sq = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0);
  const To = sq.torse;
  const H = sq.tete;
  const v = a.v;
  let peau = PEAUX[v % PEAUX.length];
  let haut = HAUTS[v % HAUTS.length];
  let manche = haut;
  let cuisse = BAS[v % BAS.length];
  let mollet = cuisse;
  let jupe: string | undefined;
  let longue = false;
  let poil = CHEVEUX[v % CHEVEUX.length];
  const pieds = a.pieds ?? (a.role === "mere" ? "fonte" : "plomb");
  // une femme sur trois parmi les figurants porte une jupe
  if ((a.role === "passant" || a.role === "maman") && v % 3 === 1) jupe = BAS[(v + 2) % BAS.length];
  switch (a.role) {
    case "fils":
      peau = C.peauF;
      haut = C.sweat;
      manche = C.sweat;
      cuisse = C.short;
      mollet = C.peauF;
      poil = C.boucles;
      break;
    case "mere":
      peau = C.peauM;
      haut = C.gilet;
      manche = C.gilet;
      cuisse = C.robe;
      mollet = C.peauM;
      jupe = C.robe;
      poil = C.auburn;
      break;
    case "maman":
      peau = "#E8B88E";
      haut = "#F2C230";
      manche = "#F2C230";
      cuisse = "#F2C230";
      mollet = "#E8B88E";
      jupe = "#E8A820";
      poil = "#5A3A2A";
      break;
    case "enfant":
      peau = PEAUX[(v * 2 + 1) % PEAUX.length];
      haut = ["#FF5A6E", "#4FC3F7", "#FFC93C", "#7FD6A0", "#B08AF0", "#FF8A50"][v % 6];
      manche = haut;
      cuisse = ["#3E5EA8", "#5A4A3A", "#3A3A44"][v % 3];
      mollet = v % 2 ? peau : cuisse;
      poil = CHEVEUX[(v + 3) % CHEVEUX.length];
      break;
    case "marie":
      peau = "#D9A27A";
      haut = "#2A2A36";
      manche = "#2A2A36";
      cuisse = "#2A2A36";
      mollet = "#2A2A36";
      poil = "#1E1E22";
      break;
    case "mariee":
      peau = "#F4D2B4";
      haut = "#FBF8F2";
      manche = "#FBF8F2";
      cuisse = "#FBF8F2";
      mollet = "#FBF8F2";
      jupe = "#FBF8F2";
      longue = true;
      poil = "#C99A4A";
      break;
    case "voisin":
      peau = "#EAB890";
      haut = "#F4F2EA";
      manche = "#EAB890";
      cuisse = "#6A4A2E";
      mollet = "#6A4A2E";
      poil = "#4A3A30";
      break;
    case "accordeon":
      peau = "#D9A27A";
      haut = "#C83A3A";
      manche = "#F2EEE4";
      cuisse = "#2E3A4A";
      mollet = "#2E3A4A";
      poil = "#2A1E18";
      break;
    case "cordonnier":
      peau = "#E8B88E";
      haut = "#5A6A7A";
      manche = "#5A6A7A";
      cuisse = "#3A3A44";
      mollet = "#3A3A44";
      poil = "#BDB8B2";
      break;
    default:
      break;
  }
  membres(L, sq, haut, longue ? (jupe ?? cuisse) : cuisse, longue ? (jupe ?? mollet) : mollet, pieds, peau, manche);
  // ---------------------------------------------------------------- torse, bassin, jupe
  bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], haut, "mat", undefined, To);
  if (jupe) {
    const lg = longue ? 0.86 : 0.58;
    bx(L, [0, -lg / 2 + 0.04, 0], [1.02, lg, 0.56], jupe, "mat", undefined, sq.bassin);
    bx(L, [0, -lg + 0.1, 0], [1.12, 0.14, 0.64], jupe, "mat", undefined, sq.bassin);
  } else bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], cuisse, "mat", undefined, sq.bassin);
  // ---------------------------------------------------------------- tête, visage
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil, iris: a.role === "mere" ? "#4A7A4A" : a.role === "fils" ? "#3A2A20" : undefined }), { M: H });
  switch (a.role) {
    case "fils": {
      // boucles noires : calotte + petites sphères ; sweat orange (capuche, poche ventrale, cordons)
      cheveux(L, H, C.boucles, 0, false);
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * PI * 2;
        sp(L, [Math.sin(ang) * 0.36, 0.9 + 0.05 * Math.sin(i * 2.3), Math.cos(ang) * 0.36 - 0.02], [0.3, 0.24, 0.3], C.boucles, "mat", undefined, H);
      }
      sp(L, [0, 0.98, 0], [0.42, 0.26, 0.42], C.boucles, "mat", undefined, H);
      for (const x of [-0.24, 0, 0.24]) sp(L, [x, 0.8, 0.38], [0.24, 0.2, 0.16], C.boucles, "mat", undefined, H);
      bx(L, [0, 0.98, -0.3], [0.82, 0.26, 0.28], C.sweatF, "mat", [-0.3, 0, 0], To);
      bx(L, [0, 0.2, 0.24], [0.6, 0.26, 0.03], C.sweatF, "mat", undefined, To);
      for (const s of [-1, 1]) bx(L, [s * 0.12, 0.72, 0.245], [0.035, 0.3, 0.03], "#F4F0EA", "mat", undefined, To);
      bx(L, [0, -0.06, 0], [0.97, 0.22, 0.5], C.sweat, "mat", undefined, sq.bassin);
      break;
    }
    case "mere": {
      // chignon auburn ; gilet crème ouvert sur la robe vert sapin (bande verte au milieu), boutons
      cheveux(L, H, C.auburn, 0.05, false);
      bx(L, [0, 0.78, 0.38], [0.84, 0.12, 0.08], C.auburn, "mat", [0.15, 0, 0], H);
      sp(L, [0, 0.92, -0.38], [0.52, 0.48, 0.48], C.auburn, "mat", undefined, H);
      bx(L, [0, 0.5, 0.236], [0.3, 0.98, 0.02], C.robe, "mat", undefined, To);
      for (let i = 0; i < 4; i++) sp(L, [-0.21, 0.78 - i * 0.2, 0.25], [0.06, 0.06, 0.03], "#B89A6A", "lisse", undefined, To);
      bx(L, [0, -0.02, 0], [0.98, 0.18, 0.52], C.giletF, "mat", undefined, sq.bassin);
      break;
    }
    case "maman": {
      cheveux(L, H, "#5A3A2A", 0.3, true);
      break;
    }
    case "marie": {
      cheveux(L, H, "#1E1E22", 0, true);
      // chemise blanche, nœud papillon, fleur à la boutonnière
      bx(L, [0, 0.62, 0.236], [0.26, 0.76, 0.02], "#F6F4EE", "mat", undefined, To);
      bx(L, [0, 0.94, 0.25], [0.26, 0.1, 0.05], "#16161E", "mat", undefined, To);
      sp(L, [0.26, 0.82, 0.25], [0.1, 0.1, 0.05], "#FF6A8A", "mat", undefined, To);
      break;
    }
    case "mariee": {
      cheveux(L, H, "#C99A4A", 0.4, true);
      // voile et couronne de fleurs
      bx(L, [0, 0.6, -0.52], [0.96, 1.2, 0.04], "#FFFFFF", "mat", [0.12, 0, 0], H);
      for (let i = 0; i < 7; i++) sp(L, [-0.42 + i * 0.14, 0.88, 0.2 - Math.abs(i - 3) * 0.07], [0.12, 0.12, 0.12], i % 2 ? "#FFB3C8" : "#FFFFFF", "mat", undefined, H);
      // bouquet
      sp(L, [0, -0.55, 0.12], [0.3, 0.3, 0.3], "#FF7A9A", "mat", undefined, sq.coudeG);
      break;
    }
    case "voisin": {
      // crâne dégarni, couronne de cheveux, grosse moustache 3D ; marcel (bretelles)
      bx(L, [0, 0.55, -0.43], [0.9, 0.5, 0.1], "#4A3A30", "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.43, 0.5, -0.1], [0.08, 0.36, 0.66], "#4A3A30", "mat", undefined, H);
      bx(L, [0, 0.27, 0.43], [0.56, 0.12, 0.08], "#3A2A20", "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.3, 0.22, 0.43], [0.16, 0.1, 0.08], "#3A2A20", "mat", [0, 0, s * 0.5], H);
      for (const s of [-1, 1]) bx(L, [s * 0.3, 0.7, 0.0], [0.24, 0.62, 0.48], "#EAB890", "mat", undefined, To);
      break;
    }
    case "accordeon": {
      cheveux(L, H, "#2A1E18", 0, true);
      // béret et gilet rouge sur chemise blanche
      cy(L, [0, 0.92, 0], [0.98, 0.14, 0.98], "#2A2A36", "mat", [0.15, 0, 0], H);
      bx(L, [0, 0.55, 0.238], [0.26, 0.86, 0.02], "#F2EEE4", "mat", undefined, To);
      break;
    }
    case "cordonnier": {
      cheveux(L, H, "#BDB8B2", 0, false);
      bx(L, [0, 0.36, 0.245], [0.8, 0.86, 0.03], "#6A4A2E", "mat", undefined, To);
      break;
    }
    default: {
      cheveux(L, H, poil, v % 4 === 1 ? 0.24 : 0, v % 3 !== 2);
      if (v % 4 === 0) cy(L, [0, 0.95, 0], [0.96, 0.12, 0.96], HAUTS[(v + 5) % HAUTS.length], "mat", undefined, H);
      bx(L, [0, 0.98, 0.12], [0.7, 0.1, 0.28], HAUTS[(v + 5) % HAUTS.length], "mat", undefined, To);
    }
  }
  // ---------------------------------------------------------------- objets tenus
  const mainD = tr(sq.coudeD, [0, -0.5, 0.04]);
  const mainG = tr(sq.coudeG, [0, -0.5, 0.04]);
  if (a.tient === "ballon") {
    const m = pt(mainG, [0, 0, 0]);
    const b: V3 = [m[0] + 0.3 * Math.sin(T * 0.9 + v), m[1] + 1.7 * ech + 0.4, m[2] + 0.2 * Math.cos(T * 0.8 + v)];
    seg(L, m, [b[0], b[1] - 0.35, b[2]], 0.025, "#F4F0EA");
    sp(L, b, [0.62, 0.74, 0.62], a.ballon ?? "#FF5A6E", "lisse");
    sp(L, [b[0], b[1] - 0.4, b[2]], [0.1, 0.1, 0.1], a.ballon ?? "#FF5A6E", "lisse");
  }
  if (a.tient === "accordeon") {
    // accordéon devant le ventre : deux caisses et un soufflet plissé (largeur suivant l'écart des mains)
    const g = pt(mainG, [0, 0, 0]);
    const dd = pt(mainD, [0, 0, 0]);
    const w = Math.max(0.3, Math.hypot(g[0] - dd[0], g[1] - dd[1], g[2] - dd[2]));
    const A = tr(To, [0, 0.35, 0.5]);
    for (const s of [-1, 1]) bx(L, [s * (w / 2 + 0.05), 0, 0], [0.16, 0.6, 0.34], s > 0 ? "#2A2A36" : "#C83A3A", "lisse", undefined, A);
    const n = 6;
    for (let i = 0; i < n; i++) bx(L, [-w / 2 + (w * (i + 0.5)) / n, 0, 0], [w / n - 0.02, 0.56, 0.3], i % 2 ? "#F2EEE4" : "#8A2A2A", "mat", undefined, A);
  }
  // ---------------------------------------------------------------- corde : de l'attache jusqu'à la taille
  if (a.corde) seg(L, a.corde, pt(sq.bassin, [0, 0.05, 0]), 0.045, "#C8A878");
  // ---------------------------------------------------------------- étincelles dorées sous les pieds
  const eti = a.eti ?? 0;
  if (eti > 0.02 && cam) {
    const n = eti >= 2 ? 16 : Math.round(6 + 6 * eti);
    for (const [g, gi] of [[sq.genouG, 0], [sq.genouD, 1]] as Array<[M4, number]>) {
      const f = pt(g, [0, -0.47, 0.05]);
      for (let i = 0; i < n; i++) {
        const s0 = alea(i * 3.7 + gi * 11 + v * 5);
        const u = (T * (eti >= 2 ? 2.6 : 1.4) + s0) % 1;
        const ang = alea(i * 5.3 + gi) * PI * 2;
        const r = (0.12 + 0.35 * u) * ech * (eti >= 2 ? 1.6 : 1);
        const p: V3 = [f[0] + Math.cos(ang) * r, f[1] - u * (eti >= 2 ? 1.8 : 0.9) * ech, f[2] + Math.sin(ang) * r];
        etincelle(L, p, (eti >= 2 ? 0.5 : 0.32) * (1 - u * 0.7) * ech, Math.min(1.6, (eti >= 2 ? 1.6 : 1.1) * (1 - u)), cam);
      }
    }
  }
}
/** Une étincelle dorée (plaque additive tournée vers la caméra). */
export function etincelle(L: ListeP, p: V3, s: number, f: number, cam: V3): void {
  const q = Math.round(f * 10) / 10;
  if (q <= 0 || s <= 0.01) return;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  pq(L, p, [s, s], texEtoile(), { r: [rx, ry, 0], brut: q, additif: true });
}
/** Tête (monde) d'un acteur. */
export function teteDe(a: Act): V3 {
  return pt(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete, [0, 0.4, 0]);
}
/** Pieds (monde, milieu des deux chaussures) d'un acteur. */
export function piedsDe(a: Act): V3 {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const g = pt(sq.genouG, [0, -0.47, 0]);
  const d = pt(sq.genouD, [0, -0.47, 0]);
  return [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2, (g[2] + d[2]) / 2];
}
/** Une chaussure posée au sol (plomb ou fonte) : repère au sol, `ry`. */
export function chaussurePosee(L: ListeP, p: V3, ry: number, fonte: boolean, rx = 0): void {
  const g = tr(null, [p[0], p[1] + (fonte ? 0.475 : 0.475), p[2]], [rx, ry, 0]);
  chaussure(L, g, fonte ? "fonte" : "plomb");
}
