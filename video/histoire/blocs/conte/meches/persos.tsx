/**
 * « Règle n°15 » (meches) — les personnages, en blocs (boîtes, cylindres, sphères ; visages en texture expressive), sur le squelette du
 * monde « fleurs » (≈ 2,9 u). Apparence IDENTIQUE d'un plan à l'autre :
 *   - le NARRATEUR (12 ans, × 0,8) : blouson en jean ouvert sur un sweat rouge à capuche, jean gris foncé déchiré au genou droit (pansement),
 *     baskets blanches, cheveux NOIRS épais en bataille (aucune mèche blanche avant le miroir ; ensuite UNE, nette, sur le devant) ;
 *   - SACHA (12 ans, × 0,8) : gilet beige sur une chemise à carreaux bleus, écharpe vert sapin, pantalon de velours brun, lunettes rondes,
 *     cheveux presque ENTIÈREMENT blancs, coiffés sur le côté, avec des mèches brunes ;
 *   - la MESUREUSE (× 1,1) : long manteau blanc cassé jusqu'aux chevilles, boutons d'argent, gants blancs, chignon gris argent ; peigne
 *     d'argent géant (main droite), petit appareil à cadran (main gauche), carnet à pince ;
 *   - habitants : cheveux de couleurs vives et MÈCHES BLANCHES nettes (les adultes plusieurs, les enfants presque aucune) ; le vieux
 *     monsieur à la tête toute blanche (canne) ; le chauffeur du bus blanc (casquette).
 * Les MÈCHES : bandes posées sur le dessus de la tête, qui tombent sur le front et dans la nuque — lisibles de face, de profil et de loin.
 * Aucun logo, aucune marque.
 */
import type { Act, Cheveux } from "./histoire";
import { MECHE_X, teteDe } from "./histoire";
import { bx, cy, face, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { PI, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texCadran, texCarreaux, texCouverture, texEtoile, texVisage, RATIO_CARNET } from "./toile";

export const C = {
  jean: "#4C6FA0",
  jeanF: "#3E5C88",
  rouge: "#C8342C",
  rougeF: "#A82A24",
  pantalon: "#3A3F4A",
  basket: "#F2F2EE",
  semelle: "#B8BCC4",
  pansement: "#E8CBA6",
  peauN: "#EDBE98",
  peauS: "#F2D0B4",
  beige: "#D6BE92",
  beigeF: "#C2A87C",
  velours: "#6A4E36",
  sapin: "#2E5E4A",
  monture: "#24242A",
  manteau: "#ECE6D8",
  manteauF: "#D8D0BE",
  gant: "#F6F6F0",
  argent: "#D8DCE4",
};
const HAUTS = ["#3E6EA8", "#B8463E", "#6C8A3E", "#7A5AA0", "#C88A2E", "#2E8A8A", "#9A4A6A", "#4A5A8A", "#8A6A3A", "#5A7A5A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A", "#3A3A40"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

type Sq = ReturnType<typeof squelette>;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; main: string; jupe?: string; longue?: boolean };
function style(a: Act): Style {
  const v = a.v;
  const peau = PEAUX[v % PEAUX.length];
  const haut = HAUTS[v % HAUTS.length];
  const bas = BAS[v % BAS.length];
  const s: Style = { peau, haut, manche: haut, cuisse: bas, mollet: bas, pied: "#2A2622", main: peau };
  switch (a.role) {
    case "narr":
      return { peau: C.peauN, haut: C.jean, manche: C.jean, cuisse: C.pantalon, mollet: C.pantalon, pied: C.basket, main: C.peauN };
    case "sacha":
      return { peau: C.peauS, haut: C.beige, manche: C.beige, cuisse: C.velours, mollet: C.velours, pied: "#5A3A24", main: C.peauS };
    case "mes":
      return { peau: "#EED4BE", haut: C.manteau, manche: C.manteau, cuisse: C.manteau, mollet: "#8A8E96", pied: "#3A3A40", main: C.gant, jupe: C.manteau, longue: true };
    case "adulteF":
      return { ...s, jupe: BAS[(v + 1) % BAS.length], longue: v % 3 === 0, mollet: "#4A3E3A" };
    case "enfant":
      return { ...s, haut: ["#E8B83A", "#3E8AC8", "#C8506A", "#5AA05A"][v % 4], manche: ["#E8B83A", "#3E8AC8", "#C8506A", "#5AA05A"][v % 4], cuisse: "#3E4E7A", mollet: "#3E4E7A" };
    case "vieux":
      return { ...s, peau: "#E8C4A4", haut: "#6A5240", manche: "#6A5240", cuisse: "#5A5A60", mollet: "#5A5A60", pied: "#2A2220" };
    case "chauffeur":
      return { ...s, haut: "#5A6474", manche: "#5A6474" };
    default:
      return s;
  }
}

// ------------------------------------------------------------------ Cheveux et mèches
/** Dessine la coiffure (repère de la tête H : cube de 0,8 centré en y = 0,4) et les mèches. */
function cheveux(L: ListeO, H: M4, ch: Cheveux, fam: Fam): void {
  const c = ch.base;
  const B = (p: V3, s: V3, col: string, r?: V3) => bx(L, p, s, col, fam, r, H);
  switch (ch.coupe) {
    case "bataille": {
      B([0, 0.86, -0.02], [0.9, 0.18, 0.9], c);
      B([0, 0.5, -0.44], [0.9, 0.76, 0.12], c);
      for (const s of [-1, 1]) B([s * 0.44, 0.64, -0.1], [0.08, 0.4, 0.58], c);
      const pics: Array<[V3, V3]> = [
        [[-0.24, 0.99, 0.14], [0.35, 0.2, -0.5]],
        [[0.2, 1.0, 0.06], [-0.45, 0.3, 0.45]],
        [[0.0, 1.03, -0.2], [0.5, 0, 0.25]],
        [[-0.32, 0.95, -0.32], [0.2, 0.5, -0.6]],
        [[0.33, 0.94, -0.24], [-0.3, -0.4, 0.6]],
        [[0.06, 1.02, 0.28], [-0.5, 0.2, -0.2]],
      ];
      for (const [p, r] of pics) B(p, [0.36, 0.17, 0.32], c, r);
      for (const [x, r] of [[-0.26, 0.3], [0.0, -0.18], [0.26, 0.26]] as Array<[number, number]>) B([x, 0.76, 0.41], [0.28, 0.15, 0.08], c, [0.25, 0, r]);
      break;
    }
    case "sage": {
      // raie sur le côté, frange balayée, nuque courte
      B([0, 0.87, -0.02], [0.9, 0.16, 0.9], c);
      B([0, 0.52, -0.44], [0.9, 0.72, 0.12], c);
      for (const s of [-1, 1]) B([s * 0.44, 0.62, -0.08], [0.08, 0.36, 0.6], c);
      B([0.08, 0.79, 0.41], [0.7, 0.12, 0.08], c, [0, 0, -0.12]);
      B([0.3, 0.95, 0.12], [0.36, 0.1, 0.62], c, [0, 0, -0.25]);
      break;
    }
    case "chignon": {
      B([0, 0.86, -0.02], [0.88, 0.16, 0.88], c);
      B([0, 0.56, -0.43], [0.86, 0.6, 0.1], c);
      for (const s of [-1, 1]) B([s * 0.43, 0.66, -0.1], [0.06, 0.32, 0.56], c);
      sp(L, [0, 0.82, -0.52], [0.42, 0.38, 0.36], c, fam, undefined, H);
      B([0, 0.79, 0.41], [0.82, 0.08, 0.06], c);
      break;
    }
    case "long": {
      B([0, 0.86, -0.02], [0.92, 0.17, 0.92], c);
      B([0, 0.3, -0.45], [0.94, 1.2, 0.14], c);
      for (const s of [-1, 1]) B([s * 0.46, 0.4, -0.06], [0.1, 0.96, 0.66], c);
      B([0, 0.78, 0.42], [0.86, 0.12, 0.07], c);
      break;
    }
    case "queue": {
      B([0, 0.86, -0.02], [0.9, 0.16, 0.9], c);
      B([0, 0.56, -0.44], [0.88, 0.62, 0.1], c);
      for (const s of [-1, 1]) B([s * 0.44, 0.66, -0.08], [0.06, 0.32, 0.58], c);
      B([0, 0.62, -0.62], [0.22, 0.5, 0.2], c, [0.3, 0, 0]);
      B([0, 0.78, 0.41], [0.82, 0.1, 0.07], c);
      break;
    }
    case "vieux": {
      // couronne de cheveux blancs (dessus clairsemé mais blanc), sourcils broussailleux sur la texture
      B([0, 0.83, -0.06], [0.86, 0.12, 0.8], c);
      B([0, 0.5, -0.44], [0.9, 0.64, 0.12], c);
      for (const s of [-1, 1]) B([s * 0.45, 0.58, -0.06], [0.1, 0.34, 0.6], c);
      for (const x of [-0.25, 0, 0.25]) B([x, 0.92, 0.0], [0.2, 0.1, 0.5], c, [0, 0, x * 0.6]);
      break;
    }
    default: {
      B([0, 0.86, -0.02], [0.9, 0.18, 0.9], c);
      B([0, 0.54, -0.44], [0.88, 0.64, 0.1], c);
      for (const s of [-1, 1]) B([s * 0.44, 0.64, -0.1], [0.06, 0.32, 0.56], c);
      B([0, 0.78, 0.41], [0.8, 0.1, 0.07], c);
    }
  }
  // les MÈCHES : une bande sur le dessus (du front à la nuque), qui tombe sur le front et dans le dos ; un peu en relief
  const largeur = ch.coupe === "bataille" ? 0.17 : 0.14;
  for (const m of ch.m) {
    const x = MECHE_X[m.i] ?? 0;
    const col = m.c;
    const lum = m.eclat && m.eclat > 0.05 ? 1.2 + 1.4 * Math.min(1, m.eclat) : undefined;
    const k: Fam = lum ? "lum" : fam;
    const haut = ch.coupe === "bataille" ? 1.06 : 0.97;
    bx(L, [x, haut, 0.02], [largeur, 0.07, 0.9], col, k, undefined, H, lum);
    bx(L, [x, 0.76, 0.455], [largeur, 0.3, 0.06], col, k, [0.15, 0, 0], H, lum);
    bx(L, [x, ch.coupe === "long" ? 0.3 : 0.52, -0.52], [largeur, ch.coupe === "long" ? 1.1 : 0.62, 0.05], col, k, undefined, H, lum);
    if (ch.coupe === "bataille") bx(L, [x, 1.1, 0.18], [largeur + 0.02, 0.12, 0.34], col, k, [-0.5, 0, 0.2], H, lum);
  }
}

/** Lunettes rondes de Sacha (deux anneaux à 8 segments, pont, branches). */
function lunettes(L: ListeO, H: M4, fam: Fam): void {
  for (const ox of [-0.156, 0.156]) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      bx(L, [ox + Math.cos(a) * 0.125, 0.42 + Math.sin(a) * 0.125, 0.43], [0.1, 0.028, 0.03], C.monture, fam, [0, 0, a + PI / 2], H);
    }
    bx(L, [ox, 0.42, 0.418], [0.2, 0.2, 0.01], "#DDEEFF", "pale", undefined, H);
  }
  bx(L, [0, 0.44, 0.43], [0.08, 0.025, 0.03], C.monture, fam, undefined, H);
  for (const s of [-1, 1]) bx(L, [s * 0.41, 0.44, 0.22], [0.02, 0.025, 0.42], C.monture, fam, undefined, H);
}

/** Le CORPS d'un personnage (famille `fam`). */
function corps(L: ListeO, sq: Sq, a: Act, fam: Fam): void {
  const st = style(a);
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3) => bx(L, p, s, col, fam, r, M);
  const role = a.role;
  // jambes
  for (const [j, g, droite] of [[sq.jambeG, sq.genouG, false], [sq.jambeD, sq.genouD, true]] as Array<[M4, M4, boolean]>) {
    B([0, -0.2375, 0], [0.44, 0.475, 0.44], st.cuisse, j);
    B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g);
    if (role === "narr") {
      // jean déchiré au genou droit : le pansement
      if (droite) {
        B([0, -0.02, 0.215], [0.3, 0.2, 0.04], C.pansement, g);
        B([0, -0.02, 0.23], [0.1, 0.2, 0.02], "#D4B08A", g);
      }
      B([0, -0.36, 0.04], [0.48, 0.14, 0.62], C.basket, g);
      B([0, -0.43, 0.06], [0.5, 0.05, 0.66], C.semelle, g);
      B([0, -0.28, 0.0], [0.46, 0.12, 0.46], C.basket, g);
    } else {
      B([0, -0.42, 0.07], [0.48, 0.12, 0.7], st.pied, g);
      if (role === "mes" || role === "sacha") B([0, -0.33, 0.02], [0.46, 0.14, 0.48], st.pied, g);
    }
  }
  // bras
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    B([0, -0.15, 0], [0.44, 0.52, 0.44], st.haut, b);
    B([0, -0.17, 0], [0.43, 0.34, 0.43], st.manche, k);
    if (role === "narr") B([0, -0.34, 0], [0.45, 0.06, 0.45], C.rouge, k);
    if (role === "sacha") B([0, -0.34, 0], [0.45, 0.06, 0.45], "#DCE6F2", k);
    B([0, -0.435, 0], [0.36, 0.15, 0.38], st.main, k);
  }
  // torse et bassin
  if (role === "narr") {
    // sweat rouge (devant visible entre les pans du blouson), blouson en jean ouvert, capuche dans le dos
    B([0, 0.5, 0], [0.92, 1.0, 0.48], C.rouge, sq.torse);
    for (const s of [-1, 1]) {
      B([s * 0.33, 0.52, 0.03], [0.3, 0.98, 0.5], C.jean, sq.torse);
      B([s * 0.33, 0.06, 0.03], [0.3, 0.1, 0.5], C.jeanF, sq.torse);
      B([s * 0.33, 0.62, 0.27], [0.16, 0.12, 0.02], C.jeanF, sq.torse);
    }
    B([0, 0.5, -0.23], [0.94, 0.98, 0.06], C.jean, sq.torse);
    B([0, 0.9, -0.33], [0.7, 0.34, 0.16], C.rouge, sq.torse);
    for (const s of [-1, 1]) B([s * 0.1, 0.62, 0.25], [0.03, 0.3, 0.02], "#F2F2EE", sq.torse);
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  } else if (role === "sacha") {
    // chemise à carreaux (devant, col), gilet beige ouvert, écharpe
    B([0, 0.5, 0], [0.92, 1.0, 0.48], "#DCE6F2", sq.torse);
    pq(L, [0, 0.55, 0.245], [0.34, 0.86], texCarreaux([1, 2]), { M: sq.torse, rug: 0.9 });
    for (const s of [-1, 1]) {
      B([s * 0.32, 0.5, 0.03], [0.3, 1.0, 0.5], C.beige, sq.torse);
      for (let i = 0; i < 3; i++) sp(L, [s * 0.18, 0.72 - i * 0.24, 0.28], [0.06, 0.06, 0.03], "#8A6A4A", fam, undefined, sq.torse);
    }
    B([0, 0.5, -0.23], [0.94, 1.0, 0.06], C.beige, sq.torse);
    B([0, 0.02, 0], [0.96, 0.14, 0.52], C.beigeF, sq.torse);
    B([0, 1.0, 0], [0.98, 0.2, 0.6], C.sapin, sq.torse);
    B([-0.22, 0.66, 0.29], [0.2, 0.56, 0.06], C.sapin, sq.torse, [0, 0, 0.05]);
    B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  } else if (role === "mes") {
    B([0, 0.5, 0], [0.88, 1.0, 0.48], C.manteau, sq.torse);
    B([0, 0.98, 0.02], [0.8, 0.16, 0.54], C.manteauF, sq.torse);
    for (let i = 0; i < 5; i++) sp(L, [0.0, 0.84 - i * 0.2, 0.25], [0.08, 0.08, 0.04], C.argent, "metal", undefined, sq.torse);
    B([0, 0.06, 0.0], [0.92, 0.1, 0.52], C.manteauF, sq.torse);
    B([0, -0.16, 0], [1.0, 0.42, 0.56], C.manteau, sq.bassin);
    B([0, -0.5, 0], [1.1, 0.36, 0.62], C.manteau, sq.bassin);
    B([0, -0.8, 0], [1.2, 0.3, 0.68], C.manteauF, sq.bassin);
  } else {
    B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, sq.torse);
    if (st.jupe) {
      if (st.longue) {
        B([0, -0.16, 0], [1.02, 0.42, 0.58], st.jupe, sq.bassin);
        B([0, -0.5, 0], [1.14, 0.36, 0.64], st.jupe, sq.bassin);
      } else {
        B([0, -0.24, 0], [1.02, 0.5, 0.58], st.jupe, sq.bassin);
        B([0, -0.48, 0], [1.1, 0.12, 0.62], st.jupe, sq.bassin);
      }
    } else B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
    if (role === "adulte" || role === "vieux") B([0, 0.98, 0.0], [0.6, 0.12, 0.52], role === "vieux" ? "#E8E2D6" : HAUTS[(a.v + 3) % HAUTS.length], sq.torse);
  }
  // tête, cheveux
  const H = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, H);
  cheveux(L, H, a.ch, fam);
  if (role === "sacha") lunettes(L, H, fam);
  if (role === "chauffeur") {
    cy(L, [0, 0.9, 0.02], [0.92, 0.2, 0.92], "#4A5262", fam, undefined, H);
    bx(L, [0, 0.82, 0.48], [0.8, 0.05, 0.3], "#2A2E36", fam, undefined, H);
  }
}

/** Objets tenus. */
function objets(L: ListeO, Lh: ListeO, sq: Sq, a: Act, fam: Fam, cam: V3 | null, T: number): void {
  const t = a.tient;
  if (!t) return;
  const mD = pt(sq.coudeD, [0, -0.5, 0.04]);
  if (t.peigne) {
    // peigne d'argent géant : dos épais, dents fines (dans la main droite, dents vers l'avant)
    const M = tr(sq.coudeD, [0, -0.52, 0.06], [0, 0, 0]);
    bx(L, [0, 0, 0.3], [0.1, 0.16, 0.62], C.argent, "metal", undefined, M);
    for (let i = 0; i < 9; i++) bx(L, [0, -0.15, 0.06 + i * 0.065], [0.04, 0.16, 0.025], C.argent, "metal", undefined, M);
    if (cam) face(Lh, pt(M, [0, 0.05, 0.5]), 0.5, 0.25 + 0.15 * Math.max(0, Math.sin(T * 5)), cam, texEtoile());
  }
  if (t.cadran !== undefined) {
    // l'appareil : boîtier gris foncé, cadran rond tourné vers l'avant, petite antenne, voyant
    // orienté dans le monde : cadran face à la personne mesurée (devant la mesureuse), légèrement levé
    const M = tr(null, pt(sq.coudeG, [0, -0.58, 0.1]), [-0.25, a.ry, 0], undefined, "YXZ");
    bx(L, [0, 0, 0], [0.5, 0.56, 0.16], "#2A2E36", "lisse", undefined, M);
    cy(L, [0, 0.0, 0.085], [0.44, 0.02, 0.44], "#C8CCD4", "metal", [PI / 2, 0, 0], M);
    pq(L, [0, 0.0, 0.1], [0.4, 0.4], texCadran(Math.round(t.cadran)), { M, brut: 1.0 });
    cy(L, [0.18, 0.4, 0], [0.03, 0.3, 0.03], "#8A8E96", "metal", undefined, M);
    sp(L, [0.18, 0.56, 0], [0.07, 0.07, 0.07], t.cadran >= 99 ? "#FF3A3A" : "#FFC83A", "lum", undefined, M, 2.0);
  } else if (t.pince) {
    // carnet à pince contre la poitrine (main gauche)
    const M = tr(sq.coudeG, [0.06, -0.5, 0.24], [-1.0, 0, 0]);
    bx(L, [0, 0, 0], [0.46, 0.04, 0.62], "#7A5A3A", fam, undefined, M);
    bx(L, [0, 0.03, 0.02], [0.4, 0.02, 0.52], "#F2EEE4", fam, undefined, M);
    bx(L, [0, 0.05, -0.26], [0.18, 0.04, 0.06], "#B8BCC4", "metal", undefined, M);
  }
  if (t.carnet) {
    // le carnet bleu de Sacha, tenu à deux mains devant la poitrine (ouvert)
    const mG = pt(sq.coudeG, [0, -0.5, 0.04]);
    const c: V3 = [(mD[0] + mG[0]) / 2, (mD[1] + mG[1]) / 2 - 0.04, (mD[2] + mG[2]) / 2];
    const M = tr(null, c, [-1.05, a.ry, 0], undefined, "YXZ");
    bx(L, [0, 0, 0], [0.62, 0.42, 0.03], "#2A4E8E", fam, undefined, M);
    bx(L, [0, 0, 0.02], [0.58, 0.38, 0.02], "#F6F0DE", fam, undefined, M);
    void RATIO_CARNET;
  }
  if (t.valise) {
    const M = tr(null, [mD[0], mD[1] - 0.26, mD[2]], [0, a.ry, 0]);
    bx(L, [0, 0, 0], [0.22, 0.42, 0.56], "#B8403A", fam, undefined, M);
    bx(L, [0, 0, 0], [0.24, 0.44, 0.06], "#8A2E2A", fam, undefined, M);
    bx(L, [0, 0.24, 0], [0.06, 0.06, 0.18], "#2A2220", fam, undefined, M);
  }
  if (t.canne) {
    const b = pt(sq.coudeD, [0, -0.5, 0.06]);
    tube(L, b, [b[0] + Math.sin(a.ry) * 0.25, a.p[1], b[2] + Math.cos(a.ry) * 0.25], 0.06, "#4A2E1E", fam);
    tube(L, b, pt(sq.coudeD, [0, -0.5, 0.22]), 0.06, "#4A2E1E", fam);
  }
  if (t.panier) {
    const M = tr(sq.coudeG, [0, -0.62, 0.05]);
    bx(L, [0, -0.12, 0], [0.5, 0.3, 0.34], "#A87A3A", fam, undefined, M);
    tube(L, pt(M, [-0.22, 0.03, 0]), pt(M, [0, 0.22, 0]), 0.03, "#8A5A2A", fam);
    tube(L, pt(M, [0, 0.22, 0]), pt(M, [0.22, 0.03, 0]), 0.03, "#8A5A2A", fam);
    sp(L, [0.1, 0.05, 0.05], [0.16, 0.16, 0.16], "#D83A2A", fam, undefined, M);
    sp(L, [-0.1, 0.04, -0.04], [0.14, 0.14, 0.14], "#E8A23A", fam, undefined, M);
  }
  if (t.livre) {
    const M = tr(sq.coudeG, [0.05, -0.5, 0.22], [-1.1, 0, 0]);
    bx(L, [0, 0, 0], [0.42, 0.08, 0.56], "#8A3A2A", fam, undefined, M);
    bx(L, [0, 0.0, 0.0], [0.38, 0.09, 0.5], "#F2EEE0", fam, undefined, M);
  }
}

/** Le BMX vert (posé, roulé) : cadre, roues, guidon, selle. `M` : repère du vélo (sol, avant +z). */
export function bmx(L: ListeO, M: M4, roue: number): void {
  const V = "#3AB04A";
  for (const z of [-0.62, 0.62]) {
    const R = tr(M, [0, 0.48, z], [roue, 0, 0]);
    cy(L, [0, 0, 0], [0.96, 0.1, 0.96], "#1E1E22", "mat", [0, 0, PI / 2], R);
    cy(L, [0, 0, 0], [0.7, 0.11, 0.7], "#B8BCC4", "metal", [0, 0, PI / 2], R);
    for (let k = 0; k < 3; k++) bx(L, [0, 0, 0], [0.04, 0.7, 0.04], "#C8CCD4", "metal", [k * (PI / 3), 0, 0], R);
  }
  tube(L, pt(M, [0, 0.48, -0.62]), pt(M, [0, 0.92, -0.05]), 0.09, V, "lisse");
  tube(L, pt(M, [0, 0.92, -0.05]), pt(M, [0, 0.98, 0.42]), 0.09, V, "lisse");
  tube(L, pt(M, [0, 0.48, -0.62]), pt(M, [0, 0.55, 0.0]), 0.08, V, "lisse");
  tube(L, pt(M, [0, 0.55, 0.0]), pt(M, [0, 0.98, 0.42]), 0.08, V, "lisse");
  tube(L, pt(M, [0, 0.98, 0.42]), pt(M, [0, 0.48, 0.62]), 0.08, V, "lisse");
  tube(L, pt(M, [0, 0.98, 0.42]), pt(M, [0, 1.25, 0.36]), 0.06, "#2A2A30", "metal");
  tube(L, pt(M, [-0.38, 1.25, 0.36]), pt(M, [0.38, 1.25, 0.36]), 0.06, "#2A2A30", "metal");
  bx(L, [0, 1.0, -0.12], [0.18, 0.08, 0.4], "#1E1E22", "mat", undefined, M);
}

// ================================================================== Personnage
/** Atténuation des halos additifs tout près de la caméra. */
const prox = (cam: V3, p: V3) => Math.min(1, Math.max(0.2, (Math.hypot(cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]) - 1) / 5));
/** Dessine un personnage ; `Lh` reçoit les halos additifs (peigne, étincelles). */
export function figure(L: ListeO, Lh: ListeO, a: Act, cam: V3 | null, T: number): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const st = style(a);
  if (a.buste) {
    const fam: Fam = "sans";
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, fam, undefined, sq.tete);
    cheveux(L, sq.tete, a.ch, fam);
    bx(L, [0, 0.72, 0], [1.1, 0.56, 0.44], st.haut, fam, undefined, sq.torse);
    if (a.role === "chauffeur") {
      cy(L, [0, 0.9, 0.02], [0.92, 0.2, 0.92], "#4A5262", fam, undefined, sq.tete);
      bx(L, [0, 0.82, 0.48], [0.8, 0.05, 0.3], "#2A2E36", fam, undefined, sq.tete);
    }
  } else {
    corps(L, sq, a, "mat");
    objets(L, Lh, sq, a, "mat", cam, T);
  }
  const iris = a.role === "narr" ? "#4A3020" : a.role === "sacha" ? "#4A6A8A" : a.role === "mes" ? "#7A8A9A" : undefined;
  const traits = a.role === "mes" || a.role === "vieux" ? [...(a.face.traits ?? []), "rides" as const] : a.face.traits;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits, poil: a.ch.base === "#F2F2EC" ? "#C8C8C0" : a.ch.base, iris }), { M: sq.tete });
  void prox;
}
/** Une étincelle (plaque additive tournée vers la caméra) ; teinte blanche ou chaude. */
export function etincelle(L: ListeO, p: V3, s: number, k: number, cam: V3): void {
  face(L, p, s, k, cam, texEtoile());
}
export { teteDe };
