/**
 * « Règle n°18 » (chaise) — les personnages, en blocs (squelette des mondes « maisons » / « fleurs », ≈ 2,9 u ; visages en texture expressive).
 * Apparence IDENTIQUE d'un plan à l'autre :
 *   - SACHA (13 ans, × 0,86) : sweat VERT BOUTEILLE, jean, baskets blanches, cheveux châtains BOUCLÉS en bataille, taches de rousseur ;
 *     à TROIS ANS (« petit », × 0,52) : combinaison de neige JAUNE, bonnet à oreilles, mêmes boucles ;
 *   - BASILE (× 1,06, large) : barbe POIVRE ET SEL, bretelles marron sur chemise à carreaux bleus et blancs, crayon sur l'oreille, mains
 *     tachées de peinture ; dans le souvenir, même tenue, barbe et cheveux BRUNS ;
 *   - la BOULANGÈRE (tablier rose, chignon), le FACTEUR (veste bleue, sacoche, moustache, casquette), le VOYAGEUR (manteau sarcelle, bonnet
 *     rouge, valise), habitants, enfants, élèves. À Noël, la boulangère et le facteur portent des pulls assortis.
 */
import type { Act, Objet } from "./histoire";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { alea, pt, squelette, tr, type M4, type V3 } from "./poses";
import { couleurPull, texPull, texVisage } from "./toile";

const HAUTS = ["#B8463E", "#3E6EA8", "#C88A2E", "#6C8A3E", "#7A5AA0", "#2E8A8A", "#9A4A6A", "#8A6A3A", "#4A5A8A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A", "#3A3A40"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];
const POILS = ["#2A1E1A", "#6A3A22", "#C4562A", "#D8A642", "#4A3A30", "#9A9AA0", "#1E1C22"];
const CHATAIN = "#7A4A26";

type Sq = ReturnType<typeof squelette>;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; main: string; poil: string; coupe: "boucles" | "court" | "chignon" | "long"; large?: number; jupe?: string; iris?: string };
function style(a: Act): Style {
  const v = a.v;
  const bas = BAS[v % BAS.length];
  const haut = HAUTS[v % HAUTS.length];
  const base: Style = { peau: PEAUX[v % PEAUX.length], haut, manche: haut, cuisse: bas, mollet: bas, pied: "#3A2A20", main: PEAUX[v % PEAUX.length], poil: POILS[v % POILS.length], coupe: "court" };
  const pull = a.noel !== undefined ? couleurPull(a.noel) : null;
  switch (a.role) {
    case "sacha":
      return { peau: "#F2CBA6", haut: "#1C6B45", manche: "#1C6B45", cuisse: "#35507E", mollet: "#35507E", pied: "#F2F0EA", main: "#F2CBA6", poil: CHATAIN, coupe: "boucles", iris: "#3E7A4A" };
    case "petit":
      return { peau: "#F4D0AE", haut: "#F6C21C", manche: "#F6C21C", cuisse: "#F6C21C", mollet: "#F6C21C", pied: "#B4532A", main: "#D0402E", poil: CHATAIN, coupe: "boucles", iris: "#3E7A4A" };
    case "basile":
      return { peau: "#E2B08A", haut: "#4A7CC0", manche: "#4A7CC0", cuisse: "#4A4038", mollet: "#4A4038", pied: "#3A2418", main: "#E2B08A", poil: a.jeune ? "#4A2E1C" : "#8E8A86", coupe: "court", large: 1.18, iris: "#4A6A8A" };
    case "boul":
      return { ...base, peau: "#F0C6A0", main: "#F0C6A0", haut: pull ?? "#F6F0E6", manche: pull ?? "#F6F0E6", cuisse: "#7A4A5A", mollet: "#F0C6A0", pied: "#A33A34", poil: "#A8522A", coupe: "chignon", jupe: "#C86A86" };
    case "facteur":
      return { ...base, peau: "#E8B890", main: "#E8B890", haut: pull ?? "#2350A0", manche: pull ?? "#2350A0", cuisse: "#26304A", mollet: "#26304A", pied: "#241C18", poil: "#4A3A30" };
    case "voy":
      return { ...base, peau: "#D9A27A", main: "#D9A27A", haut: "#1E8A86", manche: "#1E8A86", cuisse: "#5A4A3A", mollet: "#5A4A3A", poil: "#2A1E1A", jupe: "#1E8A86" };
    case "habF":
      return { ...base, coupe: v % 2 ? "long" : "chignon", jupe: BAS[(v + 1) % BAS.length] };
    default:
      return base;
  }
}

function cheveux(L: ListeO, Hm: M4, st: Style, a: Act): void {
  const c = st.poil;
  const B = (p: V3, s: V3, r?: V3) => bx(L, p, s, c, "mat", r, Hm);
  if (st.coupe === "boucles") {
    B([0, 0.84, -0.04], [0.86, 0.14, 0.84]);
    B([0, 0.55, -0.43], [0.86, 0.6, 0.08]);
    if (a.bonnet) {
      // seules des boucles dépassent du bonnet
      for (let i = 0; i < 5; i++) sp(L, [-0.32 + i * 0.16, 0.75, 0.4], [0.2, 0.18, 0.16], c, "mat", undefined, Hm);
      return;
    }
    // boucles en bataille : calotte de petites boules, frange, côtés, nuque
    for (let i = 0; i < 34; i++) {
      const u = alea(i * 2.7);
      const w = alea(i * 5.3);
      const x = -0.4 + 0.8 * u;
      const z = -0.42 + 0.84 * w;
      const s = 0.24 + 0.12 * alea(i * 9.1);
      sp(L, [x, 0.92 + 0.09 * alea(i * 3.3) - 0.12 * Math.max(Math.abs(x), Math.abs(z)), z], [s, s, s], i % 4 === 0 ? "#8E5A30" : c, "mat", undefined, Hm);
    }
    for (let i = 0; i < 6; i++) sp(L, [-0.38 + i * 0.152, 0.8 - 0.05 * (i % 2), 0.43], [0.21, 0.2, 0.15], i % 3 ? c : "#8E5A30", "mat", undefined, Hm);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sp(L, [s * 0.44, 0.76 - 0.17 * (i % 3), -0.32 + 0.3 * Math.floor(i / 3)], [0.2, 0.22, 0.24], c, "mat", undefined, Hm);
    for (let i = 0; i < 8; i++) sp(L, [-0.36 + 0.24 * (i % 4), 0.62 - 0.24 * Math.floor(i / 4), -0.47], [0.26, 0.26, 0.2], c, "mat", undefined, Hm);
    return;
  }
  B([0, 0.86, -0.02], [0.9, 0.17, 0.9]);
  B([0, 0.54, -0.44], [0.88, st.coupe === "long" ? 0.95 : 0.62, 0.1]);
  for (const s of [-1, 1]) B([s * 0.44, st.coupe === "long" ? 0.45 : 0.66, -0.1], [0.07, st.coupe === "long" ? 0.75 : 0.32, 0.56]);
  B([0, 0.79, 0.42], [0.84, 0.1, 0.07]);
  if (st.coupe === "chignon") sp(L, [0, 0.95, -0.42], [0.46, 0.42, 0.42], c, "mat", undefined, Hm);
}

function corps(L: ListeO, sq: Sq, a: Act, st: Style): void {
  const role = a.role;
  const lg = st.large ?? 1;
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3, k: Fam = "mat") => bx(L, p, s, col, k, r, M);
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    const e = role === "petit" ? 0.5 : 0.43;
    B([0, -0.2375, 0], [e, 0.475, e], st.cuisse, j);
    B([0, -0.1675, 0], [e + 0.01, 0.335, e + 0.01], st.mollet, g);
    B([0, -0.41, 0.07], [0.48, 0.13, 0.68], st.pied, g, undefined, role === "petit" ? "lisse" : "mat");
    if (role === "sacha") {
      B([0, -0.46, 0.07], [0.5, 0.04, 0.7], "#C8C4BA", g);
      B([0, -0.3, 0], [0.46, 0.07, 0.46], "#4A6AA0", g);
    }
    if (role === "boul") for (let i = 0; i < 3; i++) B([0, -0.335, 0.18 + i * 0.08], [0.3, 0.02, 0.035], "#FFFFFF", g);
  }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    const e = role === "petit" ? 0.5 : 0.43;
    B([0, -0.15, 0], [e, 0.52, e], st.haut, b);
    B([0, -0.17, 0], [e - 0.01, 0.34, e - 0.01], st.manche, k);
    if (role === "basile") {
      // carreaux bleus et blancs, manches retroussées
      B([0, -0.12, 0], [e + 0.02, 0.07, e + 0.02], "#F2F0EA", b);
      B([0, -0.32, 0], [e + 0.02, 0.07, e + 0.02], "#F2F0EA", b);
      B([0, -0.1, 0], [e + 0.02, 0.07, e + 0.02], "#F2F0EA", k);
      B([0, -0.3, 0], [e + 0.04, 0.12, e + 0.04], "#35609C", k);
    }
    if (role === "sacha") B([0, -0.33, 0], [e + 0.02, 0.09, e + 0.02], "#124A30", k);
    B([0, -0.435, 0], [0.36, 0.15, 0.38], st.main, k, undefined, "mat");
    if (role === "basile") for (let i = 0; i < 3; i++) sp(L, [-0.1 + 0.1 * i, -0.42 - 0.03 * (i % 2), 0.19], [0.09, 0.07, 0.03], ["#F2F0EA", "#D08A2E", "#5A9A5A"][i], "mat", undefined, k);
  }
  const T0 = sq.torse;
  B([0, 0.5, 0], [0.94 * lg, 1.0, 0.5 * lg], st.haut, T0);
  if (a.noel !== undefined) pq(L, [0, 0.5, 0.262], [0.9, 0.96], texPull(a.noel), { M: T0, rug: 0.95 });
  if (role === "sacha") {
    B([0, 0.96, 0], [0.8, 0.14, 0.56], "#124A30", T0);
    B([0, 0.26, 0.26], [0.62, 0.28, 0.04], "#175A3A", T0);
    B([0, 0.86, -0.3], [0.7, 0.36, 0.16], "#175A3A", T0);
    for (const s of [-1, 1]) B([s * 0.1, 0.74, 0.27], [0.035, 0.3, 0.03], "#F2F0EA", T0);
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  } else if (role === "petit") {
    B([0, 0.4, 0], [1.02, 1.0, 0.66], st.haut, T0, undefined, "lisse");
    B([0, 0.5, 0.34], [0.06, 0.8, 0.03], "#D0402E", T0);
    B([0, 0.95, 0], [0.84, 0.18, 0.7], "#D0402E", T0);
    B([0, -0.06, 0], [1.0, 0.3, 0.62], st.haut, sq.bassin, undefined, "lisse");
  } else if (role === "basile") {
    const w = 0.94 * lg;
    const p = 0.5 * lg;
    for (const y of [0.14, 0.38, 0.62, 0.86]) B([0, y, 0], [w + 0.02, 0.07, p + 0.02], "#F2F0EA", T0);
    for (const x of [-0.42, -0.14, 0.14, 0.42]) B([x, 0.5, 0], [0.06, 0.99, p + 0.03], "#D8E2F0", T0);
    for (const s of [-1, 1]) B([s * 0.29, 0.52, 0], [0.13, 1.03, p + 0.07], "#6A3A1E", T0);
    for (const s of [-1, 1]) sp(L, [s * 0.29, 0.1, p / 2 + 0.05], [0.12, 0.12, 0.05], "#E0B050", "metal", undefined, T0);
    B([0, -0.02, 0], [w, 0.2, p], st.cuisse, sq.bassin);
    B([0, 0.06, 0], [w + 0.03, 0.09, p + 0.03], "#2E1C12", sq.bassin);
  } else {
    if (role === "voy") {
      B([0, 0.95, 0], [0.86, 0.2, 0.6], "#C8303A", T0);
      B([-0.2, 0.62, 0.28], [0.2, 0.56, 0.06], "#C8303A", T0);
      for (let i = 0; i < 3; i++) B([0.08, 0.7 - i * 0.24, 0.265], [0.09, 0.09, 0.03], "#F2E0B0", T0);
    } else if (role === "facteur" && a.noel === undefined) {
      for (let i = 0; i < 3; i++) sp(L, [0, 0.75 - i * 0.25, 0.26], [0.09, 0.09, 0.05], "#E8C050", "metal", undefined, T0);
      B([0, 0.52, 0.0], [0.13, 1.24, 0.55], "#6A4226", T0, [0, 0, -0.72]);
      B([0.56, -0.02, 0.02], [0.24, 0.52, 0.62], "#7A4C2A", T0);
      B([0.69, 0.1, 0.02], [0.04, 0.26, 0.64], "#5E3A1E", T0);
      B([0, 0.95, 0.02], [0.82, 0.14, 0.54], "#1A3E80", T0);
    } else if (a.noel === undefined) B([0, 0.95, 0.02], [0.78, 0.14, 0.54], BAS[(a.v + 1) % BAS.length], T0);
    B([0, -0.04, 0], [0.95, 0.2, 0.5], st.cuisse, sq.bassin);
    const assis = a.pose.jg[0] < -0.9;
    if (st.jupe && !assis) B([0, -0.3, 0], [1.04, 0.5, 0.6], st.jupe, sq.bassin);
    else if (st.jupe) for (const j of [sq.jambeG, sq.jambeD]) B([0, -0.2, 0], [0.5, 0.42, 0.48], st.jupe, j);
    if (role === "boul") {
      if (a.noel === undefined) {
        B([0, 0.42, 0.265], [0.74, 0.84, 0.04], "#EE7FA0", T0);
        for (const s of [-1, 1]) B([s * 0.3, 0.9, 0.0], [0.09, 0.22, 0.55], "#EE7FA0", T0);
      }
      if (!assis) B([0, -0.28, 0.32], [0.84, 0.56, 0.04], "#EE7FA0", sq.bassin);
    }
    if (role === "eleve") {
      B([0, 0.5, -0.4], [0.72, 0.8, 0.28], ["#2E5A9A", "#C8303A", "#E8C030", "#3A8A4A"][a.v % 4], T0);
      B([0, 0.95, 0], [0.84, 0.18, 0.58], ["#E8C030", "#F4F0E6", "#C8303A", "#5AB8C8"][a.v % 4], T0);
    }
  }
  // tête
  const Hm = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, Hm);
  cheveux(L, Hm, st, a);
  if (role === "basile") {
    const c = st.poil;
    const c2 = a.jeune ? "#3A2214" : "#B8B4B0";
    B([0, -0.03, 0.12], [0.9, 0.22, 0.66], c, Hm);
    B([0, -0.12, 0.28], [0.6, 0.2, 0.34], c2, Hm);
    B([0, 0.075, 0.41], [0.56, 0.07, 0.07], c, Hm);
    for (const s of [-1, 1]) {
      B([s * 0.43, 0.26, 0.1], [0.08, 0.5, 0.5], c, Hm);
      B([s * 0.335, 0.17, 0.42], [0.15, 0.24, 0.06], s > 0 ? c2 : c, Hm);
      B([s * 0.12, 0.285, 0.43], [0.27, 0.085, 0.08], s > 0 ? c : c2, Hm, [0, 0, -s * 0.16]);
    }
    // le crayon sur l'oreille
    tube(L, pt(Hm, [-0.5, 0.52, 0.42]), pt(Hm, [-0.5, 0.62, -0.28]), 0.07 * a.ech, "#F2B020", "lisse");
  }
  if (role === "facteur" && a.noel === undefined) {
    B([0, 0.98, 0], [0.92, 0.2, 0.92], "#2350A0", Hm);
    B([0, 0.9, 0.56], [0.76, 0.06, 0.32], "#16294E", Hm);
  }
  if (role === "facteur") for (const s of [-1, 1]) B([s * 0.13, 0.27, 0.43], [0.3, 0.09, 0.07], "#4A3A30", Hm, [0, 0, -s * 0.2]);
  if (a.noel !== undefined) {
    // bonnets de fête assortis
    const c = couleurPull(a.noel);
    B([0, 0.94, 0], [0.96, 0.18, 0.96], "#FFFFFF", Hm);
    B([0, 1.12, -0.04], [0.7, 0.24, 0.7], c, Hm);
    B([0.12, 1.3, -0.08], [0.44, 0.2, 0.44], c, Hm, [0, 0, -0.25]);
    sp(L, [0.34, 1.36, -0.08], [0.24, 0.24, 0.24], "#FFFFFF", "mat", undefined, Hm);
  }
  if (role === "voy") {
    B([0, 0.92, -0.02], [0.94, 0.28, 0.94], "#C8303A", Hm);
    B([0, 0.78, -0.02], [0.98, 0.12, 0.98], "#A82028", Hm);
    sp(L, [0, 1.14, 0], [0.26, 0.26, 0.26], "#F4F0E6", "mat", undefined, Hm);
  }
  if (role === "petit" && a.bonnet) {
    // bonnet à oreilles (deux oreilles rondes) et rabats
    B([0, 0.9, -0.02], [0.96, 0.26, 0.96], "#B4532A", Hm);
    B([0, 0.8, -0.02], [1.0, 0.12, 1.0], "#F4E6CC", Hm);
    for (const s of [-1, 1]) {
      sp(L, [s * 0.34, 1.1, 0], [0.34, 0.34, 0.2], "#B4532A", "mat", undefined, Hm);
      sp(L, [s * 0.34, 1.1, 0.07], [0.19, 0.19, 0.12], "#F4C8A0", "mat", undefined, Hm);
      B([s * 0.47, 0.44, -0.04], [0.1, 0.5, 0.46], "#B4532A", Hm);
    }
  }
  if (a.bonnet && (role === "hab" || role === "habF")) {
    const c = HAUTS[(a.v + 3) % HAUTS.length];
    B([0, 0.92, -0.02], [0.96, 0.28, 0.96], c, Hm);
    B([0, 0.78, -0.02], [1.0, 0.12, 1.0], "#F4F0E6", Hm);
  }
  // du bleu sur le nez
  if (a.bleuNez) {
    bx(L, [0, 0.29, 0.42], [0.17, 0.13, 0.05], "#1668F2", "lisse", [0, 0, 0.2], Hm);
    bx(L, [0.25, 0.24, 0.415], [0.13, 0.05, 0.03], "#1668F2", "lisse", [0, 0, -0.4], Hm);
  }
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard ? [Math.round(a.face.regard[0] * 5) / 5, Math.round(a.face.regard[1] * 5) / 5] : undefined, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil: st.poil, iris: st.iris }), { M: Hm });
}

function objet(L: ListeO, sq: Sq, a: Act, o: Objet, gauche: boolean): void {
  const M = tr(gauche ? sq.coudeG : sq.coudeD, [0, -0.5, 0.06]);
  switch (o) {
    case "valise": {
      const p = pt(M, [0, 0, 0]);
      const Mv = tr(null, [p[0], p[1] - 0.42, p[2]], [0, a.ry + 0.1, 0]);
      bx(L, [0, 0, 0], [0.28, 0.62, 0.9], "#9A5A2E", "mat", undefined, Mv);
      for (const z of [-0.28, 0.28]) bx(L, [0, 0, z], [0.31, 0.65, 0.08], "#5E3418", "mat", undefined, Mv);
      bx(L, [0, 0.37, 0], [0.08, 0.08, 0.34], "#5E3418", "mat", undefined, Mv);
      break;
    }
    case "sac":
      bx(L, [0, 0.5, -0.42], [0.76, 0.86, 0.32], "#B4632E", "mat", undefined, sq.torse);
      bx(L, [0, 0.36, -0.6], [0.52, 0.36, 0.08], "#94501F", "mat", undefined, sq.torse);
      for (const s of [-1, 1]) bx(L, [s * 0.32, 0.55, 0.0], [0.1, 0.9, 0.6], "#94501F", "mat", undefined, sq.torse);
      break;
    case "louche":
      cy(L, [0, -0.1, 0.35], [0.07, 1.0, 0.07], "#C8CCD4", "metal", [1.2, 0, 0], M);
      sp(L, [0, -0.32, 0.86], [0.36, 0.24, 0.36], "#C8CCD4", "metal", undefined, M);
      sp(L, [0, -0.24, 0.86], [0.28, 0.1, 0.28], "#E0803A", "lisse", undefined, M);
      break;
    case "cuillere":
      bx(L, [0, -0.02, 0.2], [0.05, 0.05, 0.42], "#D8DCE4", "metal", [0.3, 0, 0], M);
      sp(L, [0, -0.08, 0.42], [0.16, 0.06, 0.2], "#D8DCE4", "metal", undefined, M);
      break;
    case "tournevis":
      cy(L, [0, -0.02, 0.06], [0.12, 0.26, 0.12], "#D0402E", "lisse", [1.3, 0, 0], M);
      cy(L, [0, -0.1, 0.32], [0.05, 0.34, 0.05], "#D8DCE4", "metal", [1.3, 0, 0], M);
      break;
    default: {
      const c = o === "pinceauB" ? "#1668F2" : "#8E5528";
      bx(L, [0, 0, 0.12], [0.1, 0.09, 0.44], "#D9AE74", "lisse", [0.25, 0, 0], M);
      bx(L, [0, -0.09, 0.4], [0.2, 0.1, 0.12], "#C8CCD4", "metal", [0.25, 0, 0], M);
      bx(L, [0, -0.14, 0.54], [0.22, 0.12, 0.22], c, "lisse", [0.25, 0, 0], M);
    }
  }
}

export function figure(L: ListeO, a: Act, _T: number): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech, 0);
  corps(L, sq, a, style(a));
  if (a.mainD) objet(L, sq, a, a.mainD, false);
  if (a.mainG) objet(L, sq, a, a.mainG, true);
}
