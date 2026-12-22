/**
 * « Règle n°19 » (rires) — les personnages, en blocs (squelette des mondes « maisons » / « chaise », ≈ 2,9 u ; visages en texture expressive).
 * Apparence IDENTIQUE d'un plan à l'autre :
 *   - NINA (13 ans, × 0,86) : carré BRUN et frange ; la nuit, robe de chambre BLEU NUIT à étoiles dorées sur pyjama blanc, chaussons roses ;
 *     le jour, pull CORAIL et jupe-salopette en jean ;
 *   - TOM (6 ans, × 0,5) : pyjama VERT à dinosaures, cheveux BLONDS en pétard, une dent en moins, chaussettes rayées bien trop grandes ;
 *   - PAPI : gilet MOUTARDE, nœud papillon rouge, crâne rond, grosses lunettes ; PAPA : chemise bleue, épaules basses, barbe de trois jours ;
 *   - la BOULANGÈRE (chignon roux, tablier rose), son MARI (marinière, toque), les JUMEAUX (roux, jaune et turquoise), monsieur FERNAND
 *     (chapeau et manteau noirs, moustache tombante), habitants et enfants.
 */
import type { Act, Objet } from "./histoire";
import { sqDe } from "./histoire";
import { bx, cy, pq, sp, type Fam, type ListeO } from "./objets";
import { PI, alea, tr, type M4, type V3 } from "./poses";
import { texDino, texEtoiles, texVisage } from "./toile";

const HAUTS = ["#D85A4A", "#3E8EA8", "#D89A2E", "#6C9A3E", "#9A5AA8", "#2E8A8A", "#C85A7A", "#4A6AB8", "#B8743A"];
const BAS = ["#33405E", "#4A3E56", "#2E3A5A", "#5A4A4A", "#3A3A50"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];
const POILS = ["#2A1E1A", "#6A3A22", "#C4562A", "#D8A642", "#4A3A30", "#9A9AA0", "#1E1C22"];

type Sq = ReturnType<typeof sqDe>;
type Coupe = "carre" | "petard" | "papi" | "court" | "chignon" | "long" | "jumeau";
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; poil: string; coupe: Coupe; jupe?: string; iris?: string };
function style(a: Act): Style {
  const v = a.v;
  const bas = BAS[v % BAS.length];
  const haut = HAUTS[v % HAUTS.length];
  const base: Style = { peau: PEAUX[v % PEAUX.length], haut, manche: haut, cuisse: bas, mollet: bas, pied: "#3A2A30", poil: POILS[v % POILS.length], coupe: "court" };
  switch (a.role) {
    case "nina":
      return a.nuit
        ? { peau: "#F0C8A4", haut: "#34449C", manche: "#34449C", cuisse: "#34449C", mollet: "#F4F2EA", pied: "#E88AA8", poil: "#4A2A1A", coupe: "carre", jupe: "#34449C", iris: "#4A6A3A" }
        : { peau: "#F0C8A4", haut: "#F0705A", manche: "#F0705A", cuisse: "#F4F2EA", mollet: "#F4F2EA", pied: "#8A3A30", poil: "#4A2A1A", coupe: "carre", jupe: "#3E5E96", iris: "#4A6A3A" };
    case "tom":
      return { peau: "#F6D2B0", haut: "#4DB35C", manche: "#4DB35C", cuisse: "#4DB35C", mollet: "#4DB35C", pied: "#F4F0E6", poil: "#F2C23C", coupe: "petard", iris: "#3E7AB0" };
    case "papi":
      return { peau: "#F0C49C", haut: "#D9A21E", manche: "#F4F0E6", cuisse: "#5A4A5E", mollet: "#5A4A5E", pied: "#7A3A2A", poil: "#F4F0EA", coupe: "papi", iris: "#4A6A8A" };
    case "papa":
      return { peau: "#E8B890", haut: "#4A86C8", manche: "#4A86C8", cuisse: "#3A4058", mollet: "#3A4058", pied: "#4A3A34", poil: "#5A3A26", coupe: "court", iris: "#5A3A26" };
    case "boul":
      return { peau: "#F4CBA8", haut: "#F6F0E6", manche: "#F6F0E6", cuisse: "#7A4A6A", mollet: "#F4CBA8", pied: "#A33A34", poil: "#C8502A", coupe: "chignon", jupe: "#C86A86", iris: "#3E7A6A" };
    case "mari":
      return { peau: "#E8B890", haut: "#F4F2EA", manche: "#F4F2EA", cuisse: "#33405E", mollet: "#33405E", pied: "#3A2A20", poil: "#3A2A20", coupe: "court" };
    case "jum":
      return { peau: "#F4CBA8", haut: v ? "#28B4B0" : "#F6C21C", manche: v ? "#28B4B0" : "#F6C21C", cuisse: "#4A5A8A", mollet: "#F4CBA8", pied: "#D0402E", poil: "#E0702A", coupe: "jumeau", iris: "#3E7A4A" };
    case "fernand":
      return { peau: "#E0C0A4", haut: "#2A2632", manche: "#2A2632", cuisse: "#24222C", mollet: "#24222C", pied: "#17151C", poil: "#5E5A62", coupe: "court", jupe: "#2A2632" };
    case "habF":
      return { ...base, coupe: v % 2 ? "long" : "chignon", jupe: BAS[(v + 1) % BAS.length] };
    default:
      return base;
  }
}

function cheveux(L: ListeO, Hm: M4, st: Style): void {
  const c = st.poil;
  const B = (p: V3, s: V3, r?: V3, k = c) => bx(L, p, s, k, "mat", r, Hm);
  switch (st.coupe) {
    case "carre":
      B([0, 0.87, -0.02], [0.96, 0.18, 0.94]);
      B([0, 0.46, -0.45], [0.96, 0.9, 0.14]);
      for (const s of [-1, 1]) {
        B([s * 0.47, 0.42, -0.08], [0.13, 0.84, 0.72]);
        B([s * 0.47, 0.06, -0.06], [0.16, 0.13, 0.78], undefined, "#5E3622");
      }
      for (let i = 0; i < 5; i++) B([-0.33 + i * 0.165, 0.765, 0.44], [0.17, 0.18 + 0.03 * (i % 2), 0.09], [0, 0, 0.05 * (i - 2)], i % 2 ? "#5E3622" : c);
      return;
    case "petard":
      B([0, 0.85, -0.03], [0.88, 0.15, 0.88]);
      B([0, 0.56, -0.43], [0.88, 0.6, 0.1]);
      for (const s of [-1, 1]) B([s * 0.43, 0.68, -0.1], [0.08, 0.28, 0.6]);
      for (let i = 0; i < 17; i++) {
        const x = -0.38 + 0.19 * (i % 5);
        const z = 0.34 - 0.23 * Math.floor(i / 5) + 0.05 * alea(i);
        B([x, 1.02 + 0.07 * alea(i * 3), z], [0.15, 0.4 + 0.18 * alea(i * 5), 0.15], [(z - 0.05) * 1.3 + 0.2 * (alea(i * 7) - 0.5), 0.4, -x * 1.5 + 0.4 * (alea(i * 9) - 0.5)], i % 3 ? c : "#FFDC6A");
      }
      for (let i = 0; i < 4; i++) B([-0.3 + i * 0.2, 0.83, 0.43], [0.15, 0.17, 0.09], [0, 0, 0.35 * (i % 2 ? 1 : -1)]);
      return;
    case "papi":
      // crâne rond et couronne blanche
      sp(L, [0, 0.8, -0.02], [0.84, 0.5, 0.84], st.peau, "mat", undefined, Hm);
      B([0, 0.4, -0.43], [0.86, 0.42, 0.13]);
      for (const s of [-1, 1]) {
        B([s * 0.45, 0.46, -0.12], [0.14, 0.42, 0.56]);
        sp(L, [s * 0.5, 0.52, -0.02], [0.22, 0.3, 0.34], c, "mat", undefined, Hm);
      }
      return;
    case "jumeau":
      B([0, 0.86, -0.02], [0.9, 0.17, 0.9]);
      B([0, 0.55, -0.44], [0.88, 0.62, 0.1]);
      for (const s of [-1, 1]) B([s * 0.44, 0.64, -0.1], [0.08, 0.34, 0.6]);
      B([0.12, 0.82, 0.43], [0.6, 0.13, 0.09], [0, 0, 0.12]);
      B([0.02, 1.04, -0.12], [0.14, 0.32, 0.12], [-0.3, 0, 0.3]);
      return;
    default:
      B([0, 0.86, -0.02], [0.9, 0.17, 0.9]);
      B([0, 0.54, -0.44], [0.88, st.coupe === "long" ? 0.95 : 0.62, 0.1]);
      for (const s of [-1, 1]) B([s * 0.44, st.coupe === "long" ? 0.45 : 0.66, -0.1], [0.07, st.coupe === "long" ? 0.75 : 0.32, 0.56]);
      B([0, 0.79, 0.42], [0.84, 0.1, 0.07]);
      if (st.coupe === "chignon") sp(L, [0, 1.02, -0.3], [0.5, 0.46, 0.46], c, "mat", undefined, Hm);
  }
}

function corps(L: ListeO, sq: Sq, a: Act, st: Style, T: number): void {
  const role = a.role;
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3, k: Fam = "mat") => bx(L, p, s, col, k, r, M);
  const assis = a.pose.jg[0] < -0.9;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.43, 0.475, 0.43], st.cuisse, j);
    B([0, -0.1675, 0], [0.42, 0.335, 0.42], st.mollet, g);
    if (role === "tom") {
      // chaussettes rayées, beaucoup trop grandes
      for (let i = 0; i < 3; i++) B([0, -0.17 - i * 0.075, 0], [0.5 + 0.02 * i, 0.076, 0.5 + 0.02 * i], i % 2 ? "#F4F0E6" : "#E0404E", g);
      for (let i = 0; i < 4; i++) B([0, -0.41 - 0.012 * i, 0.02 + i * 0.22], [0.52 - 0.05 * i, 0.17 - 0.025 * i, 0.225], i % 2 ? "#E0404E" : "#F4F0E6", g);
    } else B([0, -0.41, 0.07], [0.48, 0.13, 0.68], st.pied, g);
    if (role === "jum") B([0, -0.3, 0], [0.45, 0.09, 0.45], "#F4F0E6", g);
  }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    B([0, -0.15, 0], [0.43, 0.52, 0.43], st.manche, b);
    B([0, -0.17, 0], [0.42, 0.34, 0.42], st.manche, k);
    if (role === "nina" && a.nuit) {
      B([0, -0.31, 0], [0.47, 0.11, 0.47], "#F4F2EA", k);
      for (const [y, M] of [[-0.1, b], [-0.3, b], [-0.1, k]] as Array<[number, M4]>) for (const s of [-1, 1]) B([s * 0.217, y, 0.05 * s], [0.02, 0.1, 0.1], "#FFD85A", M, [0.78, 0, 0]);
    }
    if (role === "mari") for (const y of [-0.05, -0.25]) B([0, y, 0], [0.44, 0.07, 0.44], "#2E4A9A", b);
    if (role === "papa") B([0, -0.3, 0], [0.45, 0.1, 0.45], "#7AAEE0", k);
    B([0, -0.435, 0], [0.36, 0.15, 0.38], st.peau, k);
  }
  const T0 = sq.torse;
  B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, T0);
  B([0, -0.04, 0], [0.93, 0.2, 0.49], st.cuisse, sq.bassin);
  if (role === "nina" && a.nuit) {
    pq(L, [0, 0.5, 0.262], [0.94, 1.0], texEtoiles(), { M: T0, rug: 0.95 });
    pq(L, [0, 0.5, -0.262], [0.94, 1.0], texEtoiles(), { M: T0, r: [0, PI, 0], rug: 0.95 });
    for (const s of [-1, 1]) B([s * 0.13, 0.76, 0.275], [0.1, 0.52, 0.05], "#F4F2EA", T0, [0, 0, s * -0.42]);
    B([0, 0.9, 0.02], [0.5, 0.16, 0.54], "#F4F2EA", T0);
    B([0, 0.14, 0], [1.0, 0.13, 0.57], "#FFD85A", T0);
    B([0.12, -0.02, 0.3], [0.09, 0.3, 0.05], "#FFD85A", T0, [0, 0, 0.15]);
    if (!assis) {
      B([0, -0.36, 0], [1.02, 0.72, 0.62], st.haut, sq.bassin);
      pq(L, [0, -0.36, 0.322], [1.0, 0.7], texEtoiles(), { M: sq.bassin, rug: 0.95 });
      B([0, -0.72, 0], [1.04, 0.05, 0.64], "#FFD85A", sq.bassin);
    } else for (const j of [sq.jambeG, sq.jambeD]) B([0, -0.22, 0], [0.49, 0.5, 0.48], st.haut, j);
  } else if (role === "nina") {
    B([0, 0.95, 0.0], [0.6, 0.15, 0.55], "#D8563F", T0);
    B([0, 0.42, 0.27], [0.62, 0.62, 0.05], "#3E5E96", T0);
    for (const s of [-1, 1]) {
      B([s * 0.25, 0.82, 0], [0.11, 0.42, 0.57], "#3E5E96", T0);
      sp(L, [s * 0.25, 0.68, 0.3], [0.1, 0.1, 0.05], "#E8C050", "metal", undefined, T0);
    }
    B([0, 0.36, 0.3], [0.3, 0.2, 0.03], "#5578B4", T0);
    if (!assis) B([0, -0.24, 0], [1.02, 0.46, 0.62], "#3E5E96", sq.bassin);
    else for (const j of [sq.jambeG, sq.jambeD]) B([0, -0.18, 0], [0.49, 0.4, 0.48], "#3E5E96", j);
  } else if (role === "tom") {
    B([0, 0.44, 0], [0.98, 0.98, 0.56], st.haut, T0);
    pq(L, [0, 0.46, 0.292], [0.94, 0.94], texDino(), { M: T0, rug: 0.95 });
    pq(L, [0, 0.46, -0.292], [0.94, 0.94], texDino(), { M: T0, r: [0, PI, 0], rug: 0.95 });
    B([0, 0.95, 0], [0.7, 0.1, 0.6], "#A6E07A", T0);
  } else if (role === "papi") {
    B([0, 0.5, 0], [1.0, 0.98, 0.58], "#D9A21E", T0);
    for (const s of [-1, 1]) B([s * 0.13, 0.82, 0.295], [0.13, 0.36, 0.03], "#F4F0E6", T0, [0, 0, -s * 0.4]);
    for (let i = 0; i < 3; i++) sp(L, [0, 0.52 - i * 0.18, 0.3], [0.08, 0.08, 0.05], "#7A4A1A", "lisse", undefined, T0);
    for (const s of [-1, 1]) B([s * 0.16, 0.94, 0.33], [0.26, 0.2, 0.09], "#D0263A", T0, [0, 0, s * 0.18]);
    B([0, 0.94, 0.35], [0.1, 0.12, 0.1], "#A01A2C", T0);
  } else if (role === "papa") {
    B([0, 0.95, 0.0], [0.66, 0.13, 0.55], "#7AAEE0", T0);
    B([0, 0.46, 0.255], [0.09, 0.9, 0.03], "#7AAEE0", T0);
    for (let i = 0; i < 4; i++) sp(L, [0, 0.8 - i * 0.22, 0.28], [0.06, 0.06, 0.03], "#F4F0E6", "lisse", undefined, T0);
  } else if (role === "mari") {
    for (const y of [0.12, 0.34, 0.56, 0.78]) B([0, y, 0], [0.955, 0.09, 0.515], "#2E4A9A", T0);
    B([0, 0.95, 0], [0.7, 0.13, 0.56], "#D0402E", T0);
  } else if (role === "fernand") {
    for (const s of [-1, 1]) B([s * 0.17, 0.72, 0.27], [0.18, 0.5, 0.05], "#3E3A48", T0, [0, 0, -s * 0.24]);
    B([0, 0.66, 0.265], [0.16, 0.6, 0.03], "#8A8494", T0);
    if (!assis) B([0, -0.36, 0], [1.02, 0.7, 0.6], st.haut, sq.bassin);
  } else {
    if (role === "jum") {
      B([0, 0.5, 0], [0.955, 0.16, 0.515], "#FFFFFF", T0);
      B([0, 0.95, 0], [0.6, 0.12, 0.54], "#FFFFFF", T0);
    } else if (role !== "boul") B([0, 0.95, 0.02], [0.78, 0.14, 0.54], BAS[(a.v + 1) % BAS.length], T0);
    if (st.jupe && !assis) B([0, -0.3, 0], [1.04, 0.5, 0.6], st.jupe, sq.bassin);
    if (role === "boul") {
      B([0, 0.42, 0.265], [0.74, 0.84, 0.04], "#EE7FA0", T0);
      for (const s of [-1, 1]) B([s * 0.3, 0.9, 0.0], [0.09, 0.22, 0.55], "#EE7FA0", T0);
      B([0, -0.28, 0.32], [0.84, 0.56, 0.04], "#EE7FA0", sq.bassin);
    }
  }
  // tête
  const Hm = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, Hm);
  cheveux(L, Hm, st);
  if (role === "fernand") {
    B([0, 0.86, 0.02], [1.3, 0.08, 1.3], "#17151C", Hm);
    B([0, 1.14, 0], [0.86, 0.54, 0.86], "#201D28", Hm);
    B([0, 0.96, 0], [0.89, 0.13, 0.89], "#6A2A3A", Hm);
    B([0, 0.3, 0.45], [0.16, 0.34, 0.16], "#D8B498", Hm);
  }
  if (role === "mari") {
    B([0, 0.98, 0], [0.88, 0.2, 0.88], "#FFFFFF", Hm);
    sp(L, [0, 1.24, 0], [1.06, 0.5, 1.06], "#FFFFFF", "mat", undefined, Hm);
  }
  if (role !== "fernand") B([0, 0.3, 0.42], [0.11, 0.1, 0.07], st.peau, Hm);
  const f = a.face;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: f.yeux, regard: f.regard ? [Math.round(f.regard[0] * 5) / 5, Math.round(f.regard[1] * 5) / 5] : undefined, sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, traits: f.traits, poil: role === "papi" ? "#E4DED6" : st.poil, iris: st.iris, larmes: f.larmes, ph: Math.floor(T * 8) % 8 }), { M: Hm });
}

function baguette(L: ListeO, M: M4, l: number): void {
  sp(L, [0, 0, 0], [0.24, l, 0.22], "#D8933E", "mat", undefined, M);
  for (let i = -2; i <= 2; i++) bx(L, [0, i * l * 0.15, 0.09], [0.17, 0.05, 0.05], "#F6D49A", "mat", [0, 0, 0.5], M);
}
function objet(L: ListeO, sq: Sq, a: Act, o: Objet, gauche: boolean): void {
  const M = tr(gauche ? sq.coudeG : sq.coudeD, [0, -0.5, 0.06]);
  switch (o) {
    case "baguette":
      baguette(L, tr(M, [0, 0.1, 0.1], [1.4, 0, 0]), 2.1);
      break;
    case "moustacheBaguette":
      // la baguette en guise de moustache
      baguette(L, tr(sq.tete, [0, 0.21, 0.55], [0, 0, PI / 2]), 1.9);
      break;
    case "cuillere":
      bx(L, [0, -0.02, 0.26], [0.07, 0.06, 0.56], "#E4E8F0", "metal", [0.2, 0, 0], M);
      sp(L, [0, -0.09, 0.62], [0.26, 0.1, 0.34], "#E4E8F0", "metal", undefined, M);
      sp(L, [0, -0.06, 0.62], [0.2, 0.07, 0.27], "#E08A3A", "lisse", undefined, M);
      break;
    case "crayon":
      cy(L, [0, 0, 0.18], [0.09, 0.62, 0.09], "#F2B020", "lisse", [0.9, 0, 0], M);
      break;
    case "plume":
      bx(L, [0, 0, 0.34], [0.05, 0.05, 0.6], "#F4F4FF", "mat", undefined, M);
      sp(L, [0, 0.02, 0.72], [0.24, 0.06, 0.72], "#FFFFFF", "mat", undefined, M);
      sp(L, [0, 0.04, 0.76], [0.14, 0.06, 0.5], "#FFB0D0", "mat", undefined, M);
      break;
    case "savon":
      bx(L, [0, -0.02, 0.24], [0.44, 0.2, 0.34], "#F49AC0", "lisse", undefined, M);
      sp(L, [0.2, 0.04, 0.36], [0.2, 0.18, 0.2], "#FFFFFF", "lisse", undefined, M);
      sp(L, [-0.16, 0.1, 0.3], [0.13, 0.13, 0.13], "#FFFFFF", "lisse", undefined, M);
      break;
  }
}

export function figure(L: ListeO, a: Act, T: number): void {
  const sq = sqDe(a);
  corps(L, sq, a, style(a), T);
  if (a.mainD) objet(L, sq, a, a.mainD, false);
  if (a.mainG) objet(L, sq, a, a.mainG, true);
}
