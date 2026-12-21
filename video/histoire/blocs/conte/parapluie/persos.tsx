/**
 * « Règle n°17 » (parapluie) — les personnages et les parapluies, en blocs (boîtes, cylindres, sphères ; visages en texture expressive),
 * sur le squelette du monde « fleurs » (≈ 2,9 u). Apparence IDENTIQUE d'un plan à l'autre :
 *   - LILA (12 ans, × 0,8 ; à 5 ans × 0,5 ; à 9 ans × 0,66) : ciré ROUGE CERISE (boutons-bûchettes jaunes, capuche rabattue dans le dos),
 *     bottes de pluie BLEU MARINE, collants gris, cartable VERT, deux COUETTES brunes ;
 *   - NOÉ (17 ans, × 1 ; à 10 ans × 0,64 ; à 14 ans × 0,86) : sweat à capuche GRIS ANTHRACITE trempé (capuche baissée), jean foncé,
 *     baskets blanches boueuses, cheveux NOIRS COLLÉS sur le front, des gouttes qui tombent de lui, les mains bleues de froid ; son vieux
 *     parapluie NOIR fermé pendu au poignet gauche ;
 *   - le BOULANGER (tablier blanc, toque, moustache), la FLEURISTE (robe verte, chignon roux, bouquet), les JUMEAUX du numéro 8 (même pull
 *     à rayures rouges et blanches, bottes jaunes), le PASSANT (trench beige, chapeau de feutre) et la PASSANTE (manteau prune), élèves en
 *     k-ways de couleur, habitants en manteaux de pluie.
 * Les parapluies : une toile de dix pans (deux couleurs alternées), des baleines, une tige, une poignée en crosse ; le parapluie JAUNE porte,
 * SOUS la toile, le PANSEMENT beige au petit cœur dessiné. Aucun logo, aucune marque.
 */
import * as THREE from "three";
import type { Act, Para } from "./histoire";
import { teteDe } from "./histoire";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../maisons/objets";
import { PI, alea, pt, squelette, tr, type M4, type V3 } from "../maisons/poses";
import { texPansement, texVisage } from "./toile";

export const C = {
  cire: "#C8203A",
  cireF: "#9A1428",
  bouton: "#F2C230",
  botte: "#1E2A4A",
  collant: "#4A4650",
  cartable: "#3A8A4A",
  cartableF: "#2A6A36",
  couettes: "#5A3420",
  peauL: "#F0C8A4",
  sweat: "#33363D",
  sweatF: "#26282E",
  jeanN: "#232C40",
  basket: "#E4E0D6",
  boue: "#6E5236",
  cheveuxN: "#121216",
  peauN: "#E6BC98",
  froid: "#A9B6D6",
};
const HAUTS = ["#3E6EA8", "#B8463E", "#6C8A3E", "#7A5AA0", "#C88A2E", "#2E8A8A", "#9A4A6A", "#4A5A8A", "#8A6A3A", "#5A7A5A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A", "#3A3A40"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];
const CHEVEUX = ["#2A1E1A", "#6A3A22", "#C4562A", "#D8A642", "#4A3A30", "#9A9AA0", "#1E1C22"];

type Sq = ReturnType<typeof squelette>;
type Coupe = "couettes" | "colle" | "court" | "chignon" | "long" | "queue";
type Chapeau = "toque" | "feutre" | "bonnet" | "capuche" | null;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; main: string; poil: string; coupe: Coupe; chapeau: Chapeau; jupe?: string; longue?: boolean; rayures?: string; tablier?: boolean; fam: Fam };
function style(a: Act): Style {
  const v = a.v;
  const peau = PEAUX[v % PEAUX.length];
  const haut = HAUTS[v % HAUTS.length];
  const bas = BAS[v % BAS.length];
  const s: Style = { peau, haut, manche: haut, cuisse: bas, mollet: bas, pied: "#2A2622", main: peau, poil: CHEVEUX[v % CHEVEUX.length], coupe: v % 2 ? "court" : "court", chapeau: v % 4 === 0 ? "bonnet" : null, fam: "mat" };
  switch (a.role) {
    case "lila":
      return { peau: C.peauL, haut: C.cire, manche: C.cire, cuisse: C.collant, mollet: C.botte, pied: C.botte, main: C.peauL, poil: C.couettes, coupe: "couettes", chapeau: null, jupe: C.cire, fam: "lisse" };
    case "noe": {
      const froid = (a.trempe ?? 0) >= 1;
      return { peau: C.peauN, haut: C.sweat, manche: C.sweat, cuisse: C.jeanN, mollet: C.jeanN, pied: C.basket, main: froid ? C.froid : C.peauN, poil: C.cheveuxN, coupe: "colle", chapeau: null, fam: (a.trempe ?? 0) > 0.5 ? "lisse" : "mat" };
    }
    case "boul":
      return { peau: "#F0C6A0", haut: "#F6F4EE", manche: "#F6F4EE", cuisse: "#5A5A62", mollet: "#5A5A62", pied: "#2A2622", main: "#F0C6A0", poil: "#4A3A30", coupe: "court", chapeau: "toque", tablier: true, fam: "mat" };
    case "fleur":
      return { peau: "#F4D2B4", haut: "#3A8A5A", manche: "#3A8A5A", cuisse: "#3A8A5A", mollet: "#F4D2B4", pied: "#7A3A2A", main: "#F4D2B4", poil: "#C4562A", coupe: "chignon", chapeau: null, jupe: "#3A8A5A", fam: "mat" };
    case "jum":
      return { peau: "#F2CCA8", haut: "#F4F0E6", manche: "#F4F0E6", cuisse: "#2E4A7A", mollet: "#F2C230", pied: "#F2C230", main: "#F2CCA8", poil: "#7A4A2A", coupe: "court", chapeau: null, rayures: "#C8303A", fam: "mat" };
    case "passant":
      return { peau: "#E8C0A0", haut: "#B89A6A", manche: "#B89A6A", cuisse: "#3A3A40", mollet: "#3A3A40", pied: "#2A2220", main: "#E8C0A0", poil: "#5A4A40", coupe: "court", chapeau: "feutre", jupe: "#B89A6A", longue: false, fam: "mat" };
    case "passante":
      return { peau: "#D9A27A", haut: "#7A3A5A", manche: "#7A3A5A", cuisse: "#7A3A5A", mollet: "#2E2A30", pied: "#2A2220", main: "#D9A27A", poil: "#2A1E1A", coupe: "chignon", chapeau: null, jupe: "#7A3A5A", longue: true, fam: "mat" };
    case "eleve":
      return { ...s, haut: ["#E8C030", "#2E8AC8", "#E85A3A", "#5AB85A", "#B85AC8"][v % 5], manche: ["#E8C030", "#2E8AC8", "#E85A3A", "#5AB85A", "#B85AC8"][v % 5], fam: "lisse", chapeau: null, coupe: v % 2 ? "queue" : "court" };
    case "habF":
      return { ...s, jupe: BAS[(v + 1) % BAS.length], longue: v % 2 === 0, mollet: "#4A3E3A", coupe: v % 2 ? "long" : "queue", chapeau: null };
    default:
      return s;
  }
}

// ------------------------------------------------------------------ Têtes
function cheveux(L: ListeO, Hm: M4, st: Style, T: number): void {
  const c = st.poil;
  const B = (p: V3, s: V3, r?: V3) => bx(L, p, s, c, "mat", r, Hm);
  switch (st.coupe) {
    case "couettes": {
      // frange, calotte, raie au milieu ; deux couettes attachées par des élastiques jaunes, qui se balancent
      B([0, 0.86, -0.02], [0.88, 0.16, 0.88]);
      B([0, 0.52, -0.43], [0.86, 0.66, 0.1]);
      for (const s of [-1, 1]) B([s * 0.43, 0.62, -0.1], [0.06, 0.4, 0.58]);
      B([0, 0.79, 0.41], [0.8, 0.12, 0.07]);
      for (const s of [-1, 1]) {
        const bal = 0.12 * Math.sin(T * 3.1 + s);
        sp(L, [s * 0.5, 0.62, -0.18], [0.14, 0.14, 0.14], "#F2C230", "mat", undefined, Hm);
        const M = tr(Hm, [s * 0.55, 0.6, -0.2], [bal, 0, s * 0.55]);
        bx(L, [0, -0.28, 0], [0.22, 0.56, 0.22], c, "mat", undefined, M);
        sp(L, [0, -0.6, 0], [0.24, 0.26, 0.24], c, "mat", undefined, M);
      }
      break;
    }
    case "colle": {
      // cheveux noirs mouillés, collés au crâne ; des mèches pointues sur le front
      B([0, 0.83, -0.02], [0.86, 0.1, 0.86]);
      B([0, 0.5, -0.43], [0.86, 0.66, 0.08]);
      for (const s of [-1, 1]) B([s * 0.43, 0.6, -0.08], [0.05, 0.42, 0.6]);
      for (let k = 0; k < 5; k++) bx(L, [-0.3 + k * 0.15, 0.7 - (k % 2) * 0.06, 0.415], [0.1, 0.28 + (k % 2) * 0.1, 0.04], c, "lisse", [0, 0, (k - 2) * 0.12], Hm);
      break;
    }
    case "chignon": {
      B([0, 0.86, -0.02], [0.88, 0.16, 0.88]);
      B([0, 0.56, -0.43], [0.86, 0.6, 0.1]);
      for (const s of [-1, 1]) B([s * 0.43, 0.66, -0.1], [0.06, 0.32, 0.56]);
      sp(L, [0, 0.82, -0.52], [0.42, 0.38, 0.36], c, "mat", undefined, Hm);
      B([0, 0.79, 0.41], [0.82, 0.08, 0.06]);
      break;
    }
    case "long": {
      B([0, 0.86, -0.02], [0.9, 0.16, 0.9]);
      B([0, 0.38, -0.45], [0.92, 1.0, 0.14]);
      for (const s of [-1, 1]) B([s * 0.45, 0.5, -0.12], [0.1, 0.8, 0.6]);
      B([0, 0.78, 0.42], [0.84, 0.12, 0.07]);
      break;
    }
    case "queue": {
      B([0, 0.86, -0.02], [0.9, 0.16, 0.9]);
      B([0, 0.56, -0.44], [0.88, 0.62, 0.1]);
      for (const s of [-1, 1]) B([s * 0.44, 0.66, -0.08], [0.06, 0.32, 0.58]);
      B([0, 0.6, -0.62], [0.22, 0.5, 0.2], [0.3, 0, 0]);
      B([0, 0.78, 0.41], [0.82, 0.1, 0.07]);
      break;
    }
    default: {
      B([0, 0.86, -0.02], [0.9, 0.18, 0.9]);
      B([0, 0.54, -0.44], [0.88, 0.64, 0.1]);
      for (const s of [-1, 1]) B([s * 0.44, 0.64, -0.1], [0.06, 0.32, 0.56]);
      B([0, 0.78, 0.41], [0.8, 0.1, 0.07]);
    }
  }
  switch (st.chapeau) {
    case "toque":
      cy(L, [0, 1.12, 0], [0.9, 0.62, 0.9], "#FBFBF8", "mat", undefined, Hm);
      sp(L, [0, 1.48, 0], [1.05, 0.42, 1.05], "#FBFBF8", "mat", undefined, Hm);
      break;
    case "feutre":
      cy(L, [0, 0.84, 0], [1.3, 0.06, 1.3], "#3A3430", "mat", undefined, Hm);
      cy(L, [0, 1.02, 0], [0.86, 0.36, 0.86], "#3A3430", "mat", undefined, Hm);
      cy(L, [0, 0.9, 0], [0.88, 0.08, 0.88], "#7A2E2A", "mat", undefined, Hm);
      break;
    case "bonnet":
      bx(L, [0, 0.9, -0.02], [0.94, 0.34, 0.94], "#8A3A3A", "mat", undefined, Hm);
      bx(L, [0, 0.74, -0.02], [0.98, 0.14, 0.98], "#8A3A3A", "mat", undefined, Hm);
      break;
  }
}

/** Le CORPS d'un personnage. */
function corps(L: ListeO, sq: Sq, a: Act, st: Style, T: number): void {
  const f = st.fam;
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3, k: Fam = f) => bx(L, p, s, col, k, r, M);
  const role = a.role;
  // jambes
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.42, 0.475, 0.42], st.cuisse, j, undefined, "mat");
    if (role === "lila") {
      // bottes de pluie hautes (bleu marine, revers clair), semelle crantée
      B([0, -0.18, 0], [0.46, 0.38, 0.46], C.botte, g, undefined, "lisse");
      B([0, 0.0, 0], [0.5, 0.06, 0.5], "#3A4A7A", g, undefined, "lisse");
      B([0, -0.38, 0.07], [0.5, 0.12, 0.68], C.botte, g, undefined, "lisse");
      B([0, -0.45, 0.07], [0.52, 0.04, 0.7], "#141820", g, undefined, "mat");
    } else if (role === "noe") {
      B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g, undefined, "mat");
      B([0, -0.38, 0.06], [0.48, 0.14, 0.66], C.basket, g, undefined, "mat");
      B([0, -0.44, 0.06], [0.5, 0.05, 0.68], C.boue, g, undefined, "mat");
      B([0, -0.36, 0.3], [0.46, 0.08, 0.12], C.boue, g, undefined, "mat");
    } else if (role === "jum") {
      B([0, -0.18, 0], [0.46, 0.36, 0.46], "#F2C230", g, undefined, "lisse");
      B([0, -0.4, 0.07], [0.5, 0.12, 0.66], "#F2C230", g, undefined, "lisse");
    } else {
      B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g, undefined, "mat");
      B([0, -0.42, 0.07], [0.48, 0.12, 0.7], st.pied, g, undefined, "mat");
    }
  }
  // bras
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    const ep = role === "lila" ? 0.48 : 0.44;
    B([0, -0.15, 0], [ep, 0.52, ep], st.haut, b);
    B([0, -0.17, 0], [ep - 0.02, 0.34, ep - 0.02], st.manche, k);
    if (role === "lila") B([0, -0.34, 0], [0.48, 0.06, 0.48], C.cireF, k);
    if (role === "noe") B([0, -0.33, 0], [0.45, 0.08, 0.45], C.sweatF, k);
    if (role === "jum") for (const y of [-0.05, -0.25]) B([0, y, 0], [0.45, 0.07, 0.45], st.rayures!, k);
    B([0, -0.435, 0], [0.36, 0.15, 0.38], st.main, k, undefined, "mat");
  }
  const T0 = sq.torse;
  if (role === "lila") {
    // ciré : torse, coutures, boutons-bûchettes jaunes, col et capuche rabattue ; pans du ciré sur le bassin ; cartable vert
    B([0, 0.5, 0], [1.0, 1.0, 0.6], C.cire, T0);
    B([0, 0.5, 0.305], [0.04, 0.96, 0.02], C.cireF, T0);
    for (let i = 0; i < 3; i++) B([0.14, 0.78 - i * 0.24, 0.32], [0.16, 0.06, 0.05], C.bouton, T0);
    B([0, 0.98, 0], [0.84, 0.14, 0.62], C.cireF, T0);
    B([0, 0.86, -0.36], [0.7, 0.36, 0.16], C.cire, T0);
    B([0, -0.12, 0], [1.06, 0.44, 0.66], C.cire, sq.bassin);
    B([0, -0.36, 0], [1.1, 0.06, 0.68], C.cireF, sq.bassin);
    if (a.sac) {
      B([0, 0.5, -0.48], [0.82, 0.86, 0.34], C.cartable, T0, undefined, "mat");
      B([0, 0.62, -0.66], [0.84, 0.36, 0.06], C.cartableF, T0, undefined, "mat");
      sp(L, [0, 0.5, -0.69], [0.12, 0.12, 0.06], "#F2C230", "metal", undefined, T0);
      for (const s of [-1, 1]) B([s * 0.3, 0.55, 0.0], [0.08, 0.9, 0.64], C.cartableF, T0, undefined, "mat");
    }
  } else if (role === "noe") {
    // sweat à capuche gris anthracite : poche kangourou, cordons, capuche baissée dans le dos ; bas du sweat
    B([0, 0.5, 0], [0.98, 1.02, 0.54], st.haut, T0);
    B([0, 0.26, 0.27], [0.66, 0.3, 0.04], C.sweatF, T0);
    for (const s of [-1, 1]) B([s * 0.1, 0.72, 0.29], [0.04, 0.36, 0.03], "#C8CCD4", T0, undefined, "mat");
    B([0, 0.96, -0.08], [0.9, 0.16, 0.6], C.sweatF, T0);
    B([0, 0.82, -0.36], [0.78, 0.42, 0.18], st.haut, T0);
    B([0, 0.06, 0], [1.0, 0.12, 0.56], C.sweatF, T0);
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin, undefined, "mat");
  } else if (role === "jum") {
    B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, T0);
    for (const y of [0.15, 0.4, 0.65, 0.9]) B([0, y, 0], [0.97, 0.1, 0.53], st.rayures!, T0);
    B([0, -0.06, 0], [0.98, 0.26, 0.54], st.cuisse, sq.bassin);
  } else if (st.jupe) {
    B([0, 0.5, 0], [0.92, 1.0, 0.5], st.haut, T0);
    if (st.longue) {
      B([0, -0.16, 0], [1.02, 0.42, 0.58], st.jupe, sq.bassin);
      B([0, -0.5, 0], [1.12, 0.36, 0.64], st.jupe, sq.bassin);
      B([0, -0.82, 0], [1.2, 0.3, 0.68], st.jupe, sq.bassin);
    } else {
      B([0, -0.24, 0], [1.02, 0.5, 0.58], st.jupe, sq.bassin);
      B([0, -0.48, 0], [1.1, 0.12, 0.62], st.jupe, sq.bassin);
    }
    if (role === "passant") {
      B([0, 0.98, 0.02], [0.86, 0.18, 0.56], "#9A7E52", T0);
      B([0, 0.12, 0], [0.96, 0.1, 0.54], "#9A7E52", T0);
    }
  } else {
    B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, T0);
    if (st.tablier) {
      B([0, 0.36, 0.26], [0.74, 0.72, 0.04], "#FFFFFF", T0);
      B([0, -0.3, 0.3], [0.86, 0.66, 0.04], "#FFFFFF", sq.bassin);
    } else {
      // manteau de pluie : col, ceinture
      B([0, 0.98, 0.02], [0.82, 0.18, 0.56], BAS[a.v % BAS.length], T0);
      B([0, 0.12, 0], [0.98, 0.1, 0.54], BAS[(a.v + 2) % BAS.length], T0);
    }
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
    if (!st.tablier) B([0, -0.24, 0], [1.0, 0.36, 0.56], st.haut, sq.bassin);
  }
  // tête
  const Hm = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, Hm, undefined, "mat");
  cheveux(L, Hm, st, T);
  if (role === "boul") {
    bx(L, [0, 0.27, 0.42], [0.42, 0.08, 0.06], "#4A3A30", "mat", undefined, Hm);
  }
}

/** Objets tenus (hors parapluies ouverts) : le parapluie noir fermé de Noé, le bouquet de la fleuriste, le cartable des élèves. */
function objets(L: ListeO, sq: Sq, a: Act, T: number): void {
  if (a.noir) {
    // pendu au poignet gauche par la crosse : toile roulée, pointe vers le bas
    const m = pt(sq.coudeG, [0, -0.5, 0.04]);
    const bal = 0.08 * Math.sin(T * 2.3);
    const bas: V3 = [m[0] + bal, m[1] - 1.05, m[2] + 0.05];
    tube(L, m, bas, 0.05, "#2A2A30", "metal");
    const M = tr(null, [(m[0] + bas[0]) / 2, (m[1] + bas[1]) / 2 - 0.1, (m[2] + bas[2]) / 2], [0, 0, -bal]);
    cy(L, [0, 0, 0], [0.2, 0.62, 0.2], "#1C1E24", "lisse", undefined, M);
    cy(L, [0, 0.12, 0], [0.24, 0.06, 0.24], "#2E3038", "lisse", undefined, M);
    tube(L, [m[0], m[1] + 0.02, m[2]], [m[0], m[1] + 0.16, m[2] + 0.1], 0.06, "#3A2A20", "mat");
  }
  if (a.role === "fleur") {
    const m = pt(sq.coudeD, [0, -0.55, 0.12]);
    const cols = ["#E8404A", "#F2C230", "#F4F0E6", "#E870A8", "#8A5AC8"];
    for (let i = 0; i < 7; i++) sp(L, [m[0] + (alea(i) - 0.5) * 0.3, m[1] + 0.25 + alea(i * 3) * 0.2, m[2] + (alea(i * 7) - 0.5) * 0.3], [0.16, 0.16, 0.16], cols[i % cols.length], "mat");
    tube(L, [m[0], m[1] - 0.2, m[2]], [m[0], m[1] + 0.25, m[2]], 0.14, "#3A7A3A", "mat");
  }
  if (a.sac && a.role === "eleve") {
    bx(L, [0, 0.5, -0.42], [0.72, 0.8, 0.3], ["#2E5A9A", "#C8303A", "#E8C030", "#3A8A4A"][a.v % 4], "mat", undefined, sq.torse);
  }
}

/** Gouttes qui tombent d'un personnage trempé (fonction de l'image, graine fixe). */
function gouttes(L: ListeO, sq: Sq, a: Act, T: number): void {
  const k = a.trempe ?? 0;
  if (k <= 0.01) return;
  const sources: V3[] = [pt(sq.tete, [0.3, 0.55, 0.3]), pt(sq.tete, [-0.3, 0.5, 0.25]), pt(sq.coudeD, [0, -0.5, 0]), pt(sq.coudeG, [0, -0.5, 0]), pt(sq.torse, [0.4, 0.0, 0.2]), pt(sq.torse, [-0.4, 0.0, 0.1]), pt(sq.tete, [0, 0.0, 0.42])];
  const n = Math.round(10 * k);
  for (let i = 0; i < n; i++) {
    const per = 0.55 + alea(i * 3.1) * 0.4;
    const u = (((T + alea(i * 1.7) * per) % per) + per) % per;
    const s = sources[i % sources.length];
    const y = s[1] - 4.9 * u * u;
    if (y < 0.05) continue;
    sp(L, [s[0], y, s[2]], [0.05, 0.08, 0.05], "#D8E8FF", "lum", undefined, null, 0.9);
  }
}

// ================================================================== Personnage
export function figure(L: ListeO, a: Act, T: number): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
  const st = style(a);
  corps(L, sq, a, st, T);
  objets(L, sq, a, T);
  gouttes(L, sq, a, T);
  const iris = a.role === "lila" ? "#5A3A20" : a.role === "noe" ? "#3A4A5A" : undefined;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil: st.poil, iris }), { M: sq.tete });
}
export { teteDe };

// ================================================================== Parapluie
const UP = new THREE.Vector3(0, 1, 0);
const Q = new THREE.Quaternion();
const VA = new THREE.Vector3();
/** Repère d'un parapluie : origine au sommet de la toile, axe y = axe du parapluie. */
export function repereParapluie(q: Para): M4 {
  Q.setFromUnitVectors(UP, VA.set(q.axe[0], q.axe[1], q.axe[2]).normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3(q.sommet[0], q.sommet[1], q.sommet[2]), Q, new THREE.Vector3(1, 1, 1));
}
/** Dessine un parapluie (ouvert, fermé ou retourné). `T` : battement de la toile quand il tremble. */
export function parapluie(L: ListeO, q: Para, T: number): void {
  const M = repereParapluie(q);
  const n = 10;
  const ouv = Math.max(0, Math.min(1, q.ouv));
  const inv = q.inv ?? 0;
  const l = q.R * (0.92 + 0.08 * ouv);
  // inclinaison des pans : presque verticale fermé, 0,42 rad ouvert, relevée quand le vent le retourne
  const a0 = 1.42 + (0.42 - 1.42) * ouv;
  const a = a0 + (-0.55 - a0) * inv;
  const larg = 2 * l * Math.cos(Math.min(a0, 1.2)) * Math.sin(PI / n) * 1.12;
  const largF = Math.max(0.06, larg * (0.25 + 0.75 * ouv));
  const fam: Fam = q.c[0] === "#1C1E24" ? "lisse" : "mat";
  for (let i = 0; i < n; i++) {
    const th = (i * 2 * PI) / n;
    const fl = (q.tremble ?? 0) * 0.09 * Math.sin(T * 27 + i * 1.9) + (q.vole ? 0.12 * Math.sin(T * 13 + i) : 0);
    const ai = a + fl;
    const ctr: V3 = [Math.sin(th) * (l / 2) * Math.cos(ai), -(l / 2) * Math.sin(ai), Math.cos(th) * (l / 2) * Math.cos(ai)];
    const Mp = tr(M, ctr, [ai, th, 0], undefined, "YXZ");
    bx(L, [0, 0, 0], [largF, 0.03, l], q.c[i % 2], fam, undefined, Mp);
    // pointe de baleine au bord
    if (ouv > 0.5) sp(L, [0, -0.01, l / 2], [0.05, 0.05, 0.05], "#2A2A30", "metal", undefined, Mp);
    // baleine sous la toile (couture)
    if (ouv > 0.5 && i % 1 === 0) {
      const Mb = tr(M, [Math.sin(th + PI / n) * (l / 2) * Math.cos(ai), -(l / 2) * Math.sin(ai) - 0.035, Math.cos(th + PI / n) * (l / 2) * Math.cos(ai)], [ai, th + PI / n, 0], undefined, "YXZ");
      bx(L, [0, 0, 0], [0.025, 0.02, l * 0.96], "#6A6A70", "metal", undefined, Mb);
    }
    // le pansement, SOUS la toile du pan 0 (vers l'avant), un peu de travers
    if (q.pansement && i === 0 && ouv > 0.3) pq(L, [0, -0.034, -l * 0.08], [0.4, 0.16], texPansement(), { M: Mp, r: [PI / 2, 0, 0.32], rug: 0.9, brut: 0.45 });
  }
  // embout au sommet
  cy(L, [0, 0.09, 0], [0.07, 0.2, 0.07], "#2A2A30", "metal", undefined, M);
  cy(L, [0, 0.0, 0], [0.16, 0.08, 0.16], q.c[0], fam, undefined, M);
  // tige et poignée en crosse (jaune foncé pour le jaune, bois pour les autres)
  tube(L, q.manche, q.sommet, 0.045, "#3A3A42", "metal");
  const poig = q.c[0] === "#F6C21C" ? "#D89A10" : q.c[0] === "#1C1E24" ? "#5A3A24" : "#6A4A30";
  const d = [q.sommet[0] - q.manche[0], q.sommet[1] - q.manche[1], q.sommet[2] - q.manche[2]];
  const ln = Math.hypot(d[0], d[1], d[2]) || 1;
  const u: V3 = [d[0] / ln, d[1] / ln, d[2] / ln];
  const b: V3 = [q.manche[0] - u[0] * 0.28, q.manche[1] - u[1] * 0.28, q.manche[2] - u[2] * 0.28];
  tube(L, [q.manche[0] + u[0] * 0.1, q.manche[1] + u[1] * 0.1, q.manche[2] + u[2] * 0.1], b, 0.11, poig, "lisse");
  // crosse : petit crochet
  const side: V3 = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cr: V3 = [b[0] + side[0] * 0.16, b[1] + side[1] * 0.16 - 0.06, b[2] + side[2] * 0.16];
  tube(L, b, cr, 0.1, poig, "lisse");
}
