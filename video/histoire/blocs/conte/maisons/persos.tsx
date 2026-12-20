/**
 * « Règle n°16 » (maisons) — les personnages, en blocs (boîtes, cylindres, sphères ; visages en texture expressive), sur le squelette du
 * monde « fleurs » (≈ 2,9 u). Apparence IDENTIQUE d'un plan à l'autre :
 *   - le NARRATEUR (12 ans, × 0,8) : doudoune ORANGE matelassée, bonnet gris à pompon, écharpe rayée (rouge, blanc, bleu), jean, baskets
 *     blanches, cheveux bruns bouclés qui dépassent du bonnet, sac à dos bleu avec un casque de vélo blanc accroché ; petit (souvenir,
 *     × 0,58) : la même doudoune et le même bonnet, sans le sac ;
 *   - PAPA (× 1,1) : grand, barbe courte brune, pull marron, jean foncé, bottines ;
 *   - l'ONCLE JO (× 1,08) : même nez, même barbe que papa, cheveux plus longs (sur la nuque), pull vert, veste de travail kaki ouverte ;
 *   - l'INSPECTRICE du cadastre : long manteau gris strict, chapeau cloche gris foncé, lunettes rectangulaires, chignon gris ; mètre ruban
 *     jaune, carnet, appareil à écran ;
 *   - MONSIEUR JOSEPH : vieux, chapeau de feutre, long manteau brun, moustache blanche, canne, une fleur rouge ;
 *   - la BOULANGÈRE (robe rose, tablier blanc, chignon blond), le FACTEUR (veste et casquette bleues, sacoche, vélo jaune), le MAIRE
 *     (costume sombre, écharpe ROUGE ET OR en bandoulière, crâne dégarni, moustache), la PÂTISSIÈRE (blouse et toque blanches) ;
 *   - habitants en manteaux d'hiver, écharpes, bonnets.
 * Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { teteDe } from "./histoire";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { PI, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texCarte, texPhoto, texVisage } from "./toile";

export const C = {
  orange: "#F07A1E",
  orangeF: "#C85E14",
  jean: "#3E5A8A",
  basket: "#F2F2EE",
  semelle: "#B8BCC4",
  bonnet: "#8A8E96",
  pompon: "#E6E8EC",
  sac: "#2E4A6A",
  casque: "#F0F0EA",
  bouclesN: "#5A3A22",
  peauN: "#EDBE98",
  barbe: "#3A2618",
  peauP: "#E2AE88",
  pull: "#7A4E2E",
  jeanF: "#2E3A54",
  botte: "#3A2A20",
  vert: "#3E7A4A",
  kaki: "#A89060",
  kakiF: "#8A7448",
  gris: "#6A6E76",
  grisF: "#50545C",
  chapeau: "#33363E",
  monture: "#1E1E24",
  or: "#E8B830",
  rougeE: "#C8202E",
};
const HAUTS = ["#3E6EA8", "#B8463E", "#6C8A3E", "#7A5AA0", "#C88A2E", "#2E8A8A", "#9A4A6A", "#4A5A8A", "#8A6A3A", "#5A7A5A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A", "#3A3A40"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];
const CHEVEUX = ["#2A1E1A", "#6A3A22", "#C4562A", "#D8A642", "#4A3A30", "#9A9AA0", "#1E1C22"];

type Sq = ReturnType<typeof squelette>;
type Coupe = "boucles" | "court" | "long" | "chignon" | "vieux" | "chauve" | "queue";
type Chapeau = "bonnet" | "feutre" | "cloche" | "casquette" | "toque" | "bonnetH" | null;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; main: string; poil: string; coupe: Coupe; chapeau: Chapeau; jupe?: string; longue?: boolean; manteau?: string; echarpe?: string; barbe?: boolean };
function style(a: Act): Style {
  const v = a.v;
  const peau = PEAUX[v % PEAUX.length];
  const haut = HAUTS[v % HAUTS.length];
  const bas = BAS[v % BAS.length];
  const s: Style = { peau, haut, manche: haut, cuisse: bas, mollet: bas, pied: "#2A2622", main: peau, poil: CHEVEUX[v % CHEVEUX.length], coupe: "court", chapeau: v % 3 === 0 ? "bonnetH" : null, echarpe: HAUTS[(v + 4) % HAUTS.length] };
  switch (a.role) {
    case "narr":
    case "petit":
      return { peau: C.peauN, haut: C.orange, manche: C.orange, cuisse: C.jean, mollet: C.jean, pied: C.basket, main: C.peauN, poil: C.bouclesN, coupe: "boucles", chapeau: "bonnet" };
    case "papa":
      return { peau: C.peauP, haut: C.pull, manche: C.pull, cuisse: C.jeanF, mollet: C.jeanF, pied: C.botte, main: C.peauP, poil: C.barbe, coupe: "court", chapeau: null, barbe: true };
    case "oncle":
      return { peau: C.peauP, haut: C.vert, manche: C.kaki, cuisse: "#4A4436", mollet: "#4A4436", pied: C.botte, main: C.peauP, poil: C.barbe, coupe: "long", chapeau: null, barbe: true, manteau: C.kaki };
    case "insp":
      return { peau: "#EED4BE", haut: C.gris, manche: C.gris, cuisse: C.gris, mollet: "#3A3A40", pied: "#1E1E22", main: "#2A2A30", poil: "#9A9AA2", coupe: "chignon", chapeau: "cloche", jupe: C.gris, longue: true };
    case "joseph":
      return { peau: "#E8C4A4", haut: "#5A4030", manche: "#5A4030", cuisse: "#5A4030", mollet: "#3A3A40", pied: "#2A2220", main: "#E8C4A4", poil: "#EEEEE8", coupe: "vieux", chapeau: "feutre", jupe: "#5A4030", longue: true, echarpe: "#8A2E2A" };
    case "boul":
      return { peau: "#F4D2B4", haut: "#E89AAE", manche: "#E89AAE", cuisse: "#E89AAE", mollet: "#F4D2B4", pied: "#5A3A2A", main: "#F4D2B4", poil: "#E8C060", coupe: "chignon", chapeau: null, jupe: "#E89AAE" };
    case "facteur":
      return { peau: "#D9A27A", haut: "#2E5A9A", manche: "#2E5A9A", cuisse: "#2E3A4A", mollet: "#2E3A4A", pied: "#1E1E22", main: "#D9A27A", poil: "#4A3A30", coupe: "court", chapeau: "casquette" };
    case "maire":
      return { peau: "#F0C6A0", haut: "#2E3240", manche: "#2E3240", cuisse: "#2E3240", mollet: "#2E3240", pied: "#1E1E22", main: "#F0C6A0", poil: "#B8B8B0", coupe: "chauve", chapeau: null };
    case "patiss":
      return { peau: "#F4D2B4", haut: "#F6F4EE", manche: "#F6F4EE", cuisse: "#F6F4EE", mollet: "#F4D2B4", pied: "#3A3A40", main: "#F4D2B4", poil: "#C4562A", coupe: "court", chapeau: "toque", jupe: "#F6F4EE" };
    case "habF":
      return { ...s, jupe: BAS[(v + 1) % BAS.length], longue: v % 2 === 0, mollet: "#4A3E3A", coupe: v % 2 ? "long" : "queue", manteau: haut };
    default:
      return { ...s, manteau: haut };
  }
}

// ------------------------------------------------------------------ Têtes : cheveux, chapeaux, barbe, lunettes
function cheveux(L: ListeO, Hm: M4, st: Style, fam: Fam): void {
  const c = st.poil;
  const B = (p: V3, s: V3, r?: V3) => bx(L, p, s, c, fam, r, Hm);
  switch (st.coupe) {
    case "boucles": {
      // boucles brunes qui dépassent du bonnet : sur les tempes, la nuque, une mèche sur le front
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sp(L, [s * 0.43, 0.52 - k * 0.14, -0.05 - k * 0.12], [0.2, 0.2, 0.2], c, fam, undefined, Hm);
      for (let k = 0; k < 4; k++) sp(L, [-0.3 + k * 0.2, 0.44, -0.44], [0.22, 0.22, 0.2], c, fam, undefined, Hm);
      sp(L, [0.16, 0.74, 0.42], [0.2, 0.14, 0.1], c, fam, undefined, Hm);
      sp(L, [-0.1, 0.76, 0.42], [0.18, 0.13, 0.1], c, fam, undefined, Hm);
      break;
    }
    case "long": {
      B([0, 0.86, -0.02], [0.9, 0.16, 0.9]);
      B([0, 0.38, -0.45], [0.92, 1.0, 0.14]);
      for (const s of [-1, 1]) B([s * 0.45, 0.5, -0.12], [0.1, 0.8, 0.6]);
      B([0, 0.78, 0.42], [0.84, 0.12, 0.07]);
      break;
    }
    case "chignon": {
      B([0, 0.86, -0.02], [0.88, 0.16, 0.88]);
      B([0, 0.56, -0.43], [0.86, 0.6, 0.1]);
      for (const s of [-1, 1]) B([s * 0.43, 0.66, -0.1], [0.06, 0.32, 0.56]);
      sp(L, [0, 0.82, -0.52], [0.42, 0.38, 0.36], c, fam, undefined, Hm);
      B([0, 0.79, 0.41], [0.82, 0.08, 0.06]);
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
    case "vieux": {
      B([0, 0.5, -0.44], [0.9, 0.5, 0.12]);
      for (const s of [-1, 1]) B([s * 0.45, 0.5, -0.06], [0.1, 0.3, 0.6]);
      break;
    }
    case "chauve": {
      // couronne grise autour d'un crâne dégarni
      B([0, 0.5, -0.44], [0.9, 0.42, 0.12]);
      for (const s of [-1, 1]) B([s * 0.45, 0.52, -0.08], [0.1, 0.32, 0.62]);
      break;
    }
    default: {
      B([0, 0.86, -0.02], [0.9, 0.18, 0.9]);
      B([0, 0.54, -0.44], [0.88, 0.64, 0.1]);
      for (const s of [-1, 1]) B([s * 0.44, 0.64, -0.1], [0.06, 0.32, 0.56]);
      B([0, 0.78, 0.41], [0.8, 0.1, 0.07]);
    }
  }
  // chapeaux
  switch (st.chapeau) {
    case "bonnet":
    case "bonnetH": {
      const col = st.chapeau === "bonnet" ? C.bonnet : st.echarpe ?? "#8A3A3A";
      bx(L, [0, 0.9, -0.02], [0.94, 0.34, 0.94], col, fam, undefined, Hm);
      bx(L, [0, 0.74, -0.02], [0.98, 0.14, 0.98], col, fam, undefined, Hm);
      bx(L, [0, 1.1, -0.04], [0.7, 0.12, 0.7], col, fam, undefined, Hm);
      if (st.chapeau === "bonnet") sp(L, [0, 1.26, -0.04], [0.32, 0.3, 0.32], C.pompon, fam, undefined, Hm);
      break;
    }
    case "feutre": {
      cy(L, [0, 0.84, 0], [1.3, 0.06, 1.3], C.chapeau, fam, undefined, Hm);
      cy(L, [0, 1.02, 0], [0.86, 0.36, 0.86], C.chapeau, fam, undefined, Hm);
      cy(L, [0, 0.9, 0], [0.88, 0.08, 0.88], "#7A2E2A", fam, undefined, Hm);
      break;
    }
    case "cloche": {
      cy(L, [0, 0.84, 0], [1.1, 0.08, 1.1], C.chapeau, fam, undefined, Hm);
      cy(L, [0, 1.0, 0], [0.92, 0.34, 0.92], C.chapeau, fam, undefined, Hm);
      bx(L, [0.3, 0.92, 0.3], [0.1, 0.12, 0.12], "#8A2E3A", fam, undefined, Hm);
      break;
    }
    case "casquette": {
      cy(L, [0, 0.92, 0], [0.96, 0.22, 0.96], "#2E5A9A", fam, undefined, Hm);
      bx(L, [0, 0.84, 0.52], [0.8, 0.05, 0.36], "#1E2E4A", fam, undefined, Hm);
      bx(L, [0, 0.95, 0.48], [0.24, 0.12, 0.02], C.or, fam, undefined, Hm);
      break;
    }
    case "toque": {
      cy(L, [0, 1.12, 0], [0.9, 0.62, 0.9], "#FBFBF8", fam, undefined, Hm);
      sp(L, [0, 1.48, 0], [1.05, 0.42, 1.05], "#FBFBF8", fam, undefined, Hm);
      break;
    }
  }
  if (st.barbe) {
    // barbe courte : menton et mâchoires (la bouche reste visible)
    bx(L, [0, 0.06, 0.4], [0.56, 0.14, 0.06], c, fam, undefined, Hm);
    for (const s of [-1, 1]) bx(L, [s * 0.33, 0.18, 0.39], [0.16, 0.32, 0.06], c, fam, undefined, Hm);
    for (const s of [-1, 1]) bx(L, [s * 0.4, 0.3, 0.2], [0.04, 0.44, 0.36], c, fam, undefined, Hm);
  }
}
function lunettes(L: ListeO, Hm: M4, fam: Fam): void {
  for (const ox of [-0.16, 0.16]) {
    bx(L, [ox, 0.53, 0.43], [0.26, 0.03, 0.03], C.monture, fam, undefined, Hm);
    bx(L, [ox, 0.4, 0.43], [0.26, 0.03, 0.03], C.monture, fam, undefined, Hm);
    for (const s of [-1, 1]) bx(L, [ox + s * 0.13, 0.465, 0.43], [0.03, 0.16, 0.03], C.monture, fam, undefined, Hm);
  }
  bx(L, [0, 0.47, 0.43], [0.08, 0.025, 0.03], C.monture, fam, undefined, Hm);
  for (const s of [-1, 1]) bx(L, [s * 0.41, 0.47, 0.22], [0.02, 0.025, 0.42], C.monture, fam, undefined, Hm);
}

/** Le CORPS d'un personnage. */
function corps(L: ListeO, sq: Sq, a: Act, st: Style, fam: Fam): void {
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3) => bx(L, p, s, col, fam, r, M);
  const role = a.role;
  const enfant = role === "narr" || role === "petit";
  // jambes
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.44, 0.475, 0.44], st.cuisse, j);
    B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g);
    if (enfant) {
      B([0, -0.36, 0.04], [0.48, 0.14, 0.62], C.basket, g);
      B([0, -0.43, 0.06], [0.5, 0.05, 0.66], C.semelle, g);
    } else {
      B([0, -0.42, 0.07], [0.48, 0.12, 0.7], st.pied, g);
      if (role === "papa" || role === "oncle" || role === "insp") B([0, -0.3, 0.02], [0.47, 0.18, 0.48], st.pied, g);
    }
  }
  // bras
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    const ep = enfant ? 0.52 : 0.44;
    B([0, -0.15, 0], [ep, 0.52, ep], enfant ? C.orange : st.manteau ?? st.haut, b);
    B([0, -0.17, 0], [ep - 0.02, 0.34, ep - 0.02], st.manche, k);
    if (enfant) B([0, -0.34, 0], [0.5, 0.06, 0.5], C.orangeF, k);
    B([0, -0.435, 0], [0.36, 0.15, 0.38], st.main, k);
  }
  const T0 = sq.torse;
  if (enfant) {
    // doudoune matelassée : torse gonflé, coutures horizontales, col montant ; écharpe rayée ; sac à dos + casque (le grand seulement)
    B([0, 0.5, 0], [1.04, 1.02, 0.62], C.orange, T0);
    for (const y of [0.22, 0.5, 0.78]) B([0, y, 0], [1.07, 0.04, 0.65], C.orangeF, T0);
    B([0, 0.5, 0.315], [0.04, 0.98, 0.02], "#A84A10", T0);
    const R = ["#C8202E", "#F4F2EC", "#2E5A9A", "#F4F2EC"];
    for (let i = 0; i < 4; i++) B([0, 1.02 - i * 0.0, 0], [0.92 - i * 0.0, 0.0, 0.0], R[i], T0);
    for (let i = 0; i < 4; i++) B([-0.32 + i * 0.21, 1.0, 0.02], [0.21, 0.2, 0.7], R[i], T0);
    for (let i = 0; i < 3; i++) B([0.22, 0.78 - i * 0.16, 0.36], [0.18, 0.16, 0.06], R[i], T0);
    if (role === "narr") {
      B([0, 0.5, -0.46], [0.74, 0.84, 0.3], C.sac, T0);
      B([0, 0.78, -0.62], [0.6, 0.08, 0.04], "#22384E", T0);
      sp(L, [0.12, 0.28, -0.7], [0.5, 0.34, 0.56], C.casque, fam, undefined, T0);
      for (const s of [-1, 1]) B([s * 0.3, 0.5, 0.0], [0.08, 0.9, 0.66], "#22384E", T0);
    }
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  } else if (st.jupe) {
    B([0, 0.5, 0], [0.92, 1.0, 0.5], st.haut, T0);
    if (role === "boul") {
      B([0, 0.4, 0.26], [0.7, 0.8, 0.04], "#F6F4EE", T0);
      B([0, -0.3, 0.32], [0.86, 0.7, 0.04], "#F6F4EE", sq.bassin);
    }
    if (st.longue) {
      B([0, -0.16, 0], [1.02, 0.42, 0.58], st.jupe, sq.bassin);
      B([0, -0.5, 0], [1.12, 0.36, 0.64], st.jupe, sq.bassin);
      B([0, -0.82, 0], [1.2, 0.3, 0.68], st.jupe, sq.bassin);
    } else {
      B([0, -0.24, 0], [1.02, 0.5, 0.58], st.jupe, sq.bassin);
      B([0, -0.48, 0], [1.1, 0.12, 0.62], st.jupe, sq.bassin);
    }
    if (role === "insp") {
      // col et boutons du manteau, ceinture
      B([0, 0.98, 0.02], [0.82, 0.16, 0.56], C.grisF, T0);
      for (let i = 0; i < 4; i++) sp(L, [0.12, 0.82 - i * 0.22, 0.26], [0.07, 0.07, 0.04], "#1E1E22", fam, undefined, T0);
      B([0, 0.12, 0], [0.96, 0.1, 0.54], C.grisF, T0);
    }
    if (role === "joseph" && st.echarpe) B([0, 0.98, 0.02], [0.86, 0.2, 0.58], st.echarpe, T0);
  } else {
    B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, T0);
    if (st.manteau && st.manteau !== st.haut) {
      // veste ouverte (l'oncle : veste de travail kaki sur le pull vert)
      for (const s of [-1, 1]) B([s * 0.34, 0.48, 0.03], [0.28, 1.04, 0.54], st.manteau, T0);
      B([0, 0.48, -0.24], [0.98, 1.04, 0.06], st.manteau, T0);
      for (const s of [-1, 1]) B([s * 0.34, 0.3, 0.29], [0.2, 0.2, 0.02], C.kakiF, T0);
      B([0, 0.96, 0.0], [0.94, 0.14, 0.56], C.kakiF, T0);
    } else if (role === "papa") {
      // pull marron à côtes, col roulé
      for (let i = 0; i < 4; i++) B([-0.3 + i * 0.2, 0.5, 0.255], [0.04, 0.9, 0.02], "#6A4226", T0);
      B([0, 0.98, 0], [0.62, 0.16, 0.54], "#6A4226", T0);
    } else if (role === "maire") {
      // ventre rond, chemise blanche, écharpe ROUGE ET OR en bandoulière
      B([0, 0.38, 0.12], [0.96, 0.66, 0.5], st.haut, T0);
      B([0, 0.7, 0.26], [0.26, 0.5, 0.02], "#F4F2EC", T0);
      B([0, 0.5, 0.33], [0.22, 1.3, 0.04], C.rougeE, T0, [0, 0, 0.75]);
      B([0, 0.5, 0.35], [0.05, 1.3, 0.02], C.or, T0, [0, 0, 0.75]);
      sp(L, [0.42, 0.08, 0.32], [0.18, 0.18, 0.08], C.or, "metal", undefined, T0);
    } else if (role === "facteur") {
      B([0, 0.98, 0], [0.7, 0.14, 0.54], "#1E3A6A", T0);
      B([0, 0.5, 0], [0.2, 1.1, 0.56], "#6A4226", T0, [0, 0, -0.6]);
    } else {
      // manteau d'hiver + écharpe
      B([0, 0.06, 0], [0.98, 0.14, 0.54], st.haut, T0);
      B([0, 0.98, 0.02], [0.8, 0.2, 0.58], st.echarpe ?? "#8A3A3A", T0);
    }
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
    if (st.manteau) B([0, -0.24, 0], [1.0, 0.36, 0.56], st.manteau, sq.bassin);
  }
  // tête
  const Hm = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, Hm);
  cheveux(L, Hm, st, fam);
  if (role === "insp") lunettes(L, Hm, fam);
}

/** Vélo (rouge : celui de l'oncle ; jaune : celui du facteur). `M` : repère du vélo (sol, avant +z), `k` : échelle. */
export function velo(L: ListeO, M: M4, k: number, couleur: string, roue = 0): void {
  const S = tr(M, [0, 0, 0], [0, 0, 0], k);
  for (const z of [-0.62, 0.62]) {
    const R = tr(S, [0, 0.48, z], [roue, 0, 0]);
    cy(L, [0, 0, 0], [0.96, 0.1, 0.96], "#1E1E22", "mat", [0, 0, PI / 2], R);
    cy(L, [0, 0, 0], [0.76, 0.11, 0.76], "#B8BCC4", "metal", [0, 0, PI / 2], R);
    for (let q = 0; q < 3; q++) bx(L, [0, 0, 0], [0.04, 0.74, 0.04], "#C8CCD4", "metal", [q * (PI / 3), 0, 0], R);
  }
  const P = (p: V3) => pt(S, p);
  const e = 0.08 * k;
  tube(L, P([0, 0.48, -0.62]), P([0, 0.95, -0.12]), e, couleur, "lisse");
  tube(L, P([0, 0.95, -0.12]), P([0, 1.0, 0.42]), e, couleur, "lisse");
  tube(L, P([0, 0.48, -0.62]), P([0, 0.5, 0.0]), e, couleur, "lisse");
  tube(L, P([0, 0.5, 0.0]), P([0, 1.0, 0.42]), e, couleur, "lisse");
  tube(L, P([0, 1.0, 0.42]), P([0, 0.48, 0.62]), e, couleur, "lisse");
  tube(L, P([0, 1.0, 0.42]), P([0, 1.25, 0.36]), 0.06 * k, "#2A2A30", "metal");
  tube(L, P([-0.36, 1.25, 0.36]), P([0.36, 1.25, 0.36]), 0.06 * k, "#2A2A30", "metal");
  bx(L, [0, 1.04, -0.16], [0.2, 0.08, 0.42], "#1E1E22", "mat", undefined, S);
  if (couleur === "#E8C030") bx(L, [0, 0.95, 0.75], [0.6, 0.3, 0.42], "#6A4226", "mat", undefined, S);
}

/** Objets tenus. */
function objets(L: ListeO, sq: Sq, a: Act, fam: Fam, T: number): void {
  const t = a.tient;
  if (!t) return;
  const mD = pt(sq.coudeD, [0, -0.5, 0.04]);
  const mG = pt(sq.coudeG, [0, -0.5, 0.04]);
  if (t.marteau) {
    const M = tr(sq.coudeD, [0, -0.52, 0.06], [PI / 2, 0, 0]);
    bx(L, [0, 0.28, 0], [0.08, 0.6, 0.08], "#8A5A3A", fam, undefined, M);
    bx(L, [0, 0.6, 0], [0.34, 0.12, 0.12], "#4A4E56", "metal", undefined, M);
  }
  if (t.planche) {
    const c: V3 = [(mD[0] + mG[0]) / 2, (mD[1] + mG[1]) / 2, (mD[2] + mG[2]) / 2];
    const M = tr(null, c, [0, a.ry, 0.4]);
    bx(L, [0, 0, 0.12], [2.0, 0.3, 0.08], "#B89060", fam, undefined, M);
  }
  if (t.metre) {
    const M = tr(sq.coudeD, [0, -0.6, 0.08]);
    bx(L, [0, 0, 0], [0.26, 0.34, 0.34], "#F2C230", "lisse", undefined, M);
    cy(L, [0.14, 0, 0], [0.24, 0.02, 0.24], "#2A2A30", "mat", [0, 0, PI / 2], M);
  }
  if (t.carnet) {
    const M = tr(sq.coudeG, [0.06, -0.5, 0.22], [-1.0, 0, 0]);
    bx(L, [0, 0, 0], [0.42, 0.06, 0.56], "#2A2A30", fam, undefined, M);
    bx(L, [0, 0.04, 0.02], [0.38, 0.02, 0.48], "#F2EEE4", fam, undefined, M);
  }
  if (t.appareil) {
    // appareil d'arpenteur à écran (vert) tenu à bout de bras
    const M = tr(null, pt(sq.coudeD, [0, -0.6, 0.1]), [-0.3, a.ry, 0], undefined, "YXZ");
    bx(L, [0, 0, 0], [0.42, 0.5, 0.14], "#2A2E36", "lisse", undefined, M);
    bx(L, [0, 0.05, 0.075], [0.32, 0.26, 0.01], "#5AE08A", "lum", undefined, M, 1.6);
    sp(L, [0.14, -0.16, 0.08], [0.07, 0.07, 0.04], Math.sin(T * 9) > 0 ? "#FF4A3A" : "#6A1E1A", "lum", undefined, M, 2.0);
    cy(L, [-0.12, 0.38, 0], [0.04, 0.3, 0.04], "#8A8E96", "metal", undefined, M);
  }
  if (t.fleur) {
    const M = tr(sq.coudeD, [0, -0.55, 0.08], [0.6, 0, 0]);
    bx(L, [0, 0.25, 0], [0.04, 0.6, 0.04], "#3A7A3A", fam, undefined, M);
    sp(L, [0, 0.58, 0], [0.24, 0.2, 0.24], "#D8202E", fam, undefined, M);
    sp(L, [0, 0.62, 0], [0.1, 0.1, 0.1], "#F2C230", fam, undefined, M);
  }
  if (t.carte || t.photo) {
    const c: V3 = [(mD[0] + mG[0]) / 2, (mD[1] + mG[1]) / 2 + 0.05, (mD[2] + mG[2]) / 2];
    const M = tr(null, c, [-0.35, a.ry, 0], undefined, "YXZ");
    if (t.carte) pq(L, [0, 0, 0.05], [0.66, 0.5], texCarte(3), { M, brut: 0.95 });
    else pq(L, [0, 0, 0.05], [0.5, 0.42], texPhoto(), { M, brut: 0.95 });
  }
  if (t.canne) {
    const b = pt(sq.coudeG, [0, -0.5, 0.06]);
    tube(L, b, [b[0] + Math.sin(a.ry) * 0.25, a.p[1], b[2] + Math.cos(a.ry) * 0.25], 0.06, "#4A2E1E", fam);
  }
  if (t.sac && a.role === "oncle") {
    bx(L, [0, 0.5, -0.42], [0.7, 0.8, 0.32], "#5A4A2E", fam, undefined, sq.torse);
    sp(L, [0, 1.0, -0.42], [0.5, 0.3, 0.3], "#3A5A84", fam, undefined, sq.torse);
  }
  if (t.velo !== undefined) {
    const ry = a.ry;
    if (t.velo === 0) {
      // le vélo jaune du facteur, debout à côté de lui (béquille)
      const p: V3 = [a.p[0] - Math.cos(ry) * 0.9, 0, a.p[2] + Math.sin(ry) * 0.9];
      velo(L, tr(null, p, [0, ry + PI / 2, 0.08]), 1.0, "#E8C030");
    } else if (t.velo === 1) {
      // l'oncle pousse son vélo rouge à sa droite
      const p: V3 = [a.p[0] - Math.cos(ry) * 0.75, 0, a.p[2] + Math.sin(ry) * 0.75];
      velo(L, tr(null, p, [0, ry, 0]), 1.0, "#C8202E", T * 4);
    } else {
      // le petit sur son vélo rouge (plus petit)
      velo(L, tr(null, [a.p[0], 0, a.p[2]], [0, ry, 0]), 0.72, "#C8202E", T * 9);
    }
  }
}

// ================================================================== Personnage
/** Dessine un personnage. */
export function figure(L: ListeO, a: Act, T: number): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const st = style(a);
  corps(L, sq, a, st, "mat");
  objets(L, sq, a, "mat", T);
  const iris = a.role === "narr" || a.role === "petit" ? "#5A3A20" : a.role === "papa" || a.role === "oncle" ? "#4A6A3A" : undefined;
  const traits = a.role === "joseph" ? [...(a.face.traits ?? []), "rides" as const] : a.face.traits;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits, poil: st.poil === "#EEEEE8" ? "#C8C8C0" : st.poil, iris }), { M: sq.tete });
}
export { teteDe };
